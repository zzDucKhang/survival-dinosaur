package transport

import (
	"compress/gzip"
	"encoding/json"
	"fmt"
	"mime"
	"net/http"
	"os"
	"path"
	"strings"
)

const (
	immutableCacheControl = "public, max-age=31536000, immutable"
	maxGzipAssetSize      = 15 * 1024 * 1024
)

func init() {
	_ = mime.AddExtensionType(".wasm", "application/wasm")
	_ = mime.AddExtensionType(".glb", "model/gltf-binary")
	_ = mime.AddExtensionType(".ktx2", "image/ktx2")
	_ = mime.AddExtensionType(".js", "application/javascript; charset=utf-8")
	_ = mime.AddExtensionType(".mjs", "application/javascript; charset=utf-8")
}

// noDirFS wraps an http.FileSystem and blocks directory listing.
type noDirFS struct {
	root http.FileSystem
}

func (fs noDirFS) Open(name string) (http.File, error) {
	f, err := fs.root.Open(name)
	if err != nil {
		return nil, err
	}
	info, err := f.Stat()
	if err != nil {
		_ = f.Close()
		return nil, err
	}
	if info.IsDir() {
		_ = f.Close()
		return nil, os.ErrPermission
	}
	return f, nil
}

// RegisterStaticRoutes mounts public 3D assets (/models/, /textures/, /basis/)
// and the Vite frontend SPA (/) onto mux.
func RegisterStaticRoutes(mux *http.ServeMux, publicDir, webDistDir string) {
	publicHandler := newPublicAssetHandler(publicDir)
	mux.Handle("/models/", publicHandler)
	mux.Handle("/textures/", publicHandler)
	mux.Handle("/basis/", publicHandler)
	mux.Handle("/", newWebDistHandler(webDistDir))
}

func newPublicAssetHandler(publicDir string) http.Handler {
	if !dirExists(publicDir) {
		return http.NotFoundHandler()
	}
	fs := noDirFS{root: http.Dir(publicDir)}
	fileServer := http.FileServer(fs)

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		if r.Method == http.MethodOptions {
			w.Header().Set("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS")
			w.WriteHeader(http.StatusNoContent)
			return
		}
		cleanPath := sanitizeURLPath(r.URL.Path)
		var gzipSize int64
		if f, info, ok := openRegularFile(fs, cleanPath); ok {
			_ = f.Close()
			gzipSize = info.Size()
			w.Header().Set("Cache-Control", immutableCacheControl)
			w.Header().Set("ETag", buildETag(info))
		}
		if shouldGzipAsset(cleanPath, gzipSize, r) {
			gzw := &gzipAssetResponseWriter{ResponseWriter: w}
			defer gzw.Close()
			fileServer.ServeHTTP(gzw, r)
			return
		}
		fileServer.ServeHTTP(w, r)
	})
}

func shouldGzipAsset(cleanPath string, size int64, r *http.Request) bool {
	if r.Method != http.MethodGet || size <= 0 || size >= maxGzipAssetSize {
		return false
	}
	if r.Header.Get("Range") != "" {
		return false
	}
	if !strings.Contains(r.Header.Get("Accept-Encoding"), "gzip") {
		return false
	}
	ext := strings.ToLower(path.Ext(cleanPath))
	return ext == ".glb" || ext == ".wasm"
}

type gzipAssetResponseWriter struct {
	http.ResponseWriter
	gw          *gzip.Writer
	wroteHeader bool
	bypass      bool
}

func (g *gzipAssetResponseWriter) WriteHeader(statusCode int) {
	if g.wroteHeader {
		return
	}
	g.wroteHeader = true
	if statusCode != http.StatusOK {
		g.bypass = true
		g.ResponseWriter.WriteHeader(statusCode)
		return
	}
	g.Header().Del("Content-Length")
	g.Header().Set("Content-Encoding", "gzip")
	g.Header().Add("Vary", "Accept-Encoding")
	g.ResponseWriter.WriteHeader(statusCode)
}

func (g *gzipAssetResponseWriter) Write(p []byte) (int, error) {
	if !g.wroteHeader {
		g.WriteHeader(http.StatusOK)
	}
	if g.bypass {
		return g.ResponseWriter.Write(p)
	}
	if g.gw == nil {
		g.gw = gzip.NewWriter(g.ResponseWriter)
	}
	return g.gw.Write(p)
}

func (g *gzipAssetResponseWriter) Close() {
	if g.gw != nil {
		_ = g.gw.Close()
		g.gw = nil
	}
}

func newWebDistHandler(webDistDir string) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		cleanPath := sanitizeURLPath(r.URL.Path)
		if isReservedPrefix(cleanPath) {
			http.NotFound(w, r)
			return
		}
		if !dirExists(webDistDir) {
			writeDistNotBuiltJSON(w, webDistDir)
			return
		}

		distFS := noDirFS{root: http.Dir(webDistDir)}
		idxFile, idxInfo, hasIndex := openRegularFile(distFS, "/index.html")
		if !hasIndex {
			writeDistNotBuiltJSON(w, webDistDir)
			return
		}

		if cleanPath != "/" && cleanPath != "/index.html" {
			if f, info, ok := openRegularFile(distFS, cleanPath); ok {
				_ = idxFile.Close()
				cacheControl := "no-cache"
				if strings.HasPrefix(cleanPath, "/assets/") {
					cacheControl = immutableCacheControl
				}
				serveRegularFile(w, r, f, info, cacheControl)
				return
			}
		}

		serveRegularFile(w, r, idxFile, idxInfo, "no-cache")
	})
}

func serveRegularFile(w http.ResponseWriter, r *http.Request, f http.File, info os.FileInfo, cacheControl string) {
	defer f.Close()
	w.Header().Set("Cache-Control", cacheControl)
	w.Header().Set("ETag", buildETag(info))
	http.ServeContent(w, r, info.Name(), info.ModTime(), f)
}

func writeDistNotBuiltJSON(w http.ResponseWriter, webDistDir string) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.WriteHeader(http.StatusOK)
	_ = json.NewEncoder(w).Encode(map[string]string{
		"status":     "not_built",
		"message":    "Frontend production build (WebDistDir) not found.",
		"hint":       "Run: cd client_v2/web && npm run build",
		"webDistDir": webDistDir,
		"apiStatus":  "/api/status",
		"wsEndpoint": "/ws",
	})
}

func sanitizeURLPath(raw string) string {
	normalized := strings.ReplaceAll(raw, "\\", "/")
	if !strings.HasPrefix(normalized, "/") {
		normalized = "/" + normalized
	}
	return path.Clean(normalized)
}

func isReservedPrefix(cleanPath string) bool {
	for _, p := range []string{"/ws", "/api", "/models", "/textures", "/basis"} {
		if cleanPath == p || strings.HasPrefix(cleanPath, p+"/") {
			return true
		}
	}
	return false
}

func dirExists(dir string) bool {
	if dir == "" {
		return false
	}
	st, err := os.Stat(dir)
	return err == nil && st.IsDir()
}

func openRegularFile(fs http.FileSystem, cleanPath string) (http.File, os.FileInfo, bool) {
	f, err := fs.Open(cleanPath)
	if err != nil {
		return nil, nil, false
	}
	info, err := f.Stat()
	if err != nil || info.IsDir() {
		_ = f.Close()
		return nil, nil, false
	}
	return f, info, true
}

func buildETag(info os.FileInfo) string {
	return fmt.Sprintf(`"%x-%x"`, info.ModTime().UnixNano(), info.Size())
}
