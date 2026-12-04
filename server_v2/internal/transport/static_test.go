package transport

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func setupStaticTestDirs(t *testing.T) (string, string) {
	t.Helper()
	tmp := t.TempDir()
	pubDir := filepath.Join(tmp, "public")
	distDir := filepath.Join(tmp, "dist")

	files := map[string]string{
		filepath.Join(pubDir, "models", "dino", "trex.glb"):   "glTF-binary-payload-0123456789",
		filepath.Join(pubDir, "textures", "ground.ktx2"):      "ktx2-payload",
		filepath.Join(pubDir, "basis", "basis_transcoder.wasm"): "wasm-payload",
		filepath.Join(pubDir, "basis", "basis_transcoder.js"):   "console.log('basis');",
		filepath.Join(pubDir, "basis", "helper.mjs"):            "export const x = 1;",
		filepath.Join(distDir, "index.html"):                    "<!doctype html><html><body>Dino</body></html>",
		filepath.Join(distDir, "assets", "index-hash123.js"):    "console.log('app');",
	}
	for p, content := range files {
		if err := os.MkdirAll(filepath.Dir(p), 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(p, []byte(content), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	return pubDir, distDir
}

func TestStaticPublicAssetsHeadersRangeAndDirBlock(t *testing.T) {
	pubDir, distDir := setupStaticTestDirs(t)
	mux := http.NewServeMux()
	RegisterStaticRoutes(mux, pubDir, distDir)

	cases := []struct {
		path        string
		wantCT      string
		wantImmutable bool
	}{
		{"/models/dino/trex.glb", "model/gltf-binary", true},
		{"/textures/ground.ktx2", "image/ktx2", true},
		{"/basis/basis_transcoder.wasm", "application/wasm", true},
		{"/basis/basis_transcoder.js", "application/javascript; charset=utf-8", true},
		{"/basis/helper.mjs", "application/javascript; charset=utf-8", true},
	}

	for _, tc := range cases {
		req := httptest.NewRequest(http.MethodGet, tc.path, nil)
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, req)

		if rec.Code != http.StatusOK {
			t.Fatalf("%s: expected 200, got %d", tc.path, rec.Code)
		}
		if got := rec.Header().Get("Content-Type"); got != tc.wantCT {
			t.Fatalf("%s: expected Content-Type %q, got %q", tc.path, tc.wantCT, got)
		}
		if got := rec.Header().Get("Cache-Control"); tc.wantImmutable && got != immutableCacheControl {
			t.Fatalf("%s: expected Cache-Control %q, got %q", tc.path, immutableCacheControl, got)
		}
		if got := rec.Header().Get("Access-Control-Allow-Origin"); got != "*" {
			t.Fatalf("%s: expected ACAO *, got %q", tc.path, got)
		}
		if rec.Header().Get("ETag") == "" {
			t.Fatalf("%s: expected non-empty ETag", tc.path)
		}
	}

	// Range request test
	rangeReq := httptest.NewRequest(http.MethodGet, "/models/dino/trex.glb", nil)
	rangeReq.Header.Set("Range", "bytes=0-3")
	rangeRec := httptest.NewRecorder()
	mux.ServeHTTP(rangeRec, rangeReq)
	if rangeRec.Code != http.StatusPartialContent || rangeRec.Body.String() != "glTF" {
		t.Fatalf("range failed: code=%d body=%q", rangeRec.Code, rangeRec.Body.String())
	}

	// Block directory listing
	for _, dirPath := range []string{"/models/", "/models/dino/", "/textures/", "/basis/"} {
		req := httptest.NewRequest(http.MethodGet, dirPath, nil)
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, req)
		if rec.Code == http.StatusOK || strings.Contains(rec.Body.String(), "trex.glb") {
			t.Fatalf("%s: expected directory listing blocked, got code=%d", dirPath, rec.Code)
		}
	}
}

func TestStaticWebDistCacheSPAAndMissingDist(t *testing.T) {
	pubDir, distDir := setupStaticTestDirs(t)
	mux := http.NewServeMux()
	mux.HandleFunc("/api/status", func(w http.ResponseWriter, r *http.Request) {
		_, _ = w.Write([]byte(`{"status":"ok"}`))
	})
	RegisterStaticRoutes(mux, pubDir, distDir)

	// Root index.html -> no-cache
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/", nil))
	if rec.Code != http.StatusOK || rec.Header().Get("Cache-Control") != "no-cache" {
		t.Fatalf("/: code=%d cache=%q", rec.Code, rec.Header().Get("Cache-Control"))
	}

	// Hashed asset -> immutable
	assetRec := httptest.NewRecorder()
	mux.ServeHTTP(assetRec, httptest.NewRequest(http.MethodGet, "/assets/index-hash123.js", nil))
	if assetRec.Code != http.StatusOK || assetRec.Header().Get("Cache-Control") != immutableCacheControl {
		t.Fatalf("/assets: code=%d cache=%q", assetRec.Code, assetRec.Header().Get("Cache-Control"))
	}

	// SPA fallback
	spaRec := httptest.NewRecorder()
	mux.ServeHTTP(spaRec, httptest.NewRequest(http.MethodGet, "/lobby/room1", nil))
	if spaRec.Code != http.StatusOK || !strings.Contains(spaRec.Body.String(), "Dino") {
		t.Fatalf("SPA fallback failed: code=%d body=%q", spaRec.Code, spaRec.Body.String())
	}

	// Reserved paths must not fallback to index.html
	for _, p := range []string{"/ws", "/api/unknown", "/models/missing.glb"} {
		rRec := httptest.NewRecorder()
		mux.ServeHTTP(rRec, httptest.NewRequest(http.MethodGet, p, nil))
		if rRec.Code != http.StatusNotFound {
			t.Fatalf("%s: expected 404, got %d", p, rRec.Code)
		}
	}

	// Missing WebDistDir returns status JSON with npm run build hint
	missingMux := http.NewServeMux()
	RegisterStaticRoutes(missingMux, pubDir, filepath.Join(t.TempDir(), "does-not-exist"))
	mRec := httptest.NewRecorder()
	missingMux.ServeHTTP(mRec, httptest.NewRequest(http.MethodGet, "/", nil))
	if mRec.Code != http.StatusOK {
		t.Fatalf("missing dist expected 200 JSON, got %d", mRec.Code)
	}
	var payload map[string]string
	if err := json.Unmarshal(mRec.Body.Bytes(), &payload); err != nil {
		t.Fatalf("invalid JSON: %v", err)
	}
	if !strings.Contains(payload["hint"], "npm run build") {
		t.Fatalf("expected npm run build hint, got %+v", payload)
	}
}
