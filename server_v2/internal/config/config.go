package config

import (
	"os"
	"path/filepath"
	"strings"
	"time"
)

type ServerConfig struct {
	Port       string
	TickRate   time.Duration
	SharedDir  string
	WebDistDir string
	PublicDir  string
	DefaultDay float64
}

func resolveDir(envKey string, candidates ...string) string {
	if v := strings.TrimSpace(os.Getenv(envKey)); v != "" {
		return v
	}
	for _, c := range candidates {
		if st, err := os.Stat(c); err == nil && st.IsDir() {
			return c
		}
	}
	return ""
}

func LoadServerConfig() ServerConfig {
	port := strings.TrimSpace(os.Getenv("DINO_PORT"))
	if port == "" {
		port = ":8080"
	} else if !strings.Contains(port, ":") {
		port = ":" + port
	}

	sharedDir := resolveDir(
		"DINO_SHARED_DIR",
		filepath.Join("..", "client_v2", "shared"),
		filepath.Join("client_v2", "shared"),
		filepath.Join("..", "..", "client_v2", "shared"),
	)

	webDistDir := resolveDir(
		"DINO_WEB_DIST_DIR",
		filepath.Join("..", "client_v2", "web", "dist"),
		filepath.Join("client_v2", "web", "dist"),
		filepath.Join("..", "..", "client_v2", "web", "dist"),
	)

	publicDir := resolveDir(
		"DINO_PUBLIC_DIR",
		filepath.Join("..", "public"),
		"public",
		filepath.Join("..", "client", "public"),
		filepath.Join("..", "..", "public"),
	)

	return ServerConfig{
		Port:       port,
		TickRate:   50 * time.Millisecond, // 20 Hz
		SharedDir:  sharedDir,
		WebDistDir: webDistDir,
		PublicDir:  publicDir,
		DefaultDay: 0.36, // ~08:38 sáng
	}
}