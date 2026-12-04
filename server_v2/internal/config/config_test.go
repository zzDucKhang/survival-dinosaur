package config

import (
	"os"
	"path/filepath"
	"testing"
)

func TestLoadServerConfigEnvOverrides(t *testing.T) {
	t.Setenv("DINO_PORT", "9090")
	t.Setenv("DINO_SHARED_DIR", "/custom/shared")
	t.Setenv("DINO_WEB_DIST_DIR", "/custom/dist")
	t.Setenv("DINO_PUBLIC_DIR", "/custom/public")

	cfg := LoadServerConfig()
	if cfg.Port != ":9090" {
		t.Fatalf("expected :9090, got %q", cfg.Port)
	}
	if cfg.SharedDir != "/custom/shared" {
		t.Fatalf("expected /custom/shared, got %q", cfg.SharedDir)
	}
	if cfg.WebDistDir != "/custom/dist" {
		t.Fatalf("expected /custom/dist, got %q", cfg.WebDistDir)
	}
	if cfg.PublicDir != "/custom/public" {
		t.Fatalf("expected /custom/public, got %q", cfg.PublicDir)
	}
}

func TestLoadServerConfigAutoDetectsCandidates(t *testing.T) {
	tmp := t.TempDir()
	origWD, err := os.Getwd()
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = os.Chdir(origWD) })

	sub := filepath.Join(tmp, "server_v2")
	distDir := filepath.Join(tmp, "client_v2", "web", "dist")
	pubDir := filepath.Join(tmp, "client", "public")
	if err := os.MkdirAll(sub, 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.MkdirAll(distDir, 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.MkdirAll(pubDir, 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.Chdir(sub); err != nil {
		t.Fatal(err)
	}

	t.Setenv("DINO_WEB_DIST_DIR", "")
	t.Setenv("DINO_PUBLIC_DIR", "")
	cfg := LoadServerConfig()

	wantDist := filepath.Join("..", "client_v2", "web", "dist")
	if cfg.WebDistDir != wantDist {
		t.Fatalf("expected WebDistDir=%q, got %q", wantDist, cfg.WebDistDir)
	}
	wantPub := filepath.Join("..", "client", "public")
	if cfg.PublicDir != wantPub {
		t.Fatalf("expected PublicDir=%q, got %q", wantPub, cfg.PublicDir)
	}
}

func TestLoadRegistryWorldSeedEnvOverrideAndZeroRandom(t *testing.T) {
	t.Setenv("DINO_WORLD_SEED", "987654321")
	reg1 := LoadRegistry("")
	if reg1.World.WorldSeed != 987654321 {
		t.Fatalf("expected WorldSeed=987654321, got %d", reg1.World.WorldSeed)
	}
	if reg1.World.ChunkSize != 64.0 || !reg1.World.InfiniteWorld {
		t.Fatalf("expected ChunkSize=64.0 and InfiniteWorld=true, got %+v", reg1.World)
	}

	t.Setenv("DINO_WORLD_SEED", "0")
	reg2 := LoadRegistry("")
	if reg2.World.WorldSeed == 0 {
		t.Fatal("expected random non-zero WorldSeed when DINO_WORLD_SEED=0")
	}
	if reg2.World.WorldSeed > 0x001FFFFFFFFFFFFF {
		t.Fatalf("expected WorldSeed within 53-bit JS safe range, got %d", reg2.World.WorldSeed)
	}
}
