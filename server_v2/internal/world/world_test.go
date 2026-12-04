package world

import (
	"fmt"
	"math"
	"sync"
	"testing"

	"dino-server-v2/internal/domain"
)

func testWorldConfig() domain.WorldConfig {
	return domain.WorldConfig{
		WorldSeed:     20261130,
		ChunkSize:     64.0,
		InfiniteWorld: true,
		WaterLevel:    -0.35,
		IslandLimit:   450.0,
	}
}

func TestTerrainHeight5SyncPoints(t *testing.T) {
	w := NewWorld(testWorldConfig())
	points := [][2]float64{
		{0, 0},
		{123.4, -567.8},
		{-4096.2, 8192.5},
		{50000, -50000},
		{64, 64},
	}

	if h0 := w.GetTerrainHeight(0, 0); math.Abs(h0-0.8) > 1e-12 {
		t.Fatalf("expected spawn height (0,0) = 0.8, got %.15f", h0)
	}

	for _, pt := range points {
		h := w.GetTerrainHeight(pt[0], pt[1])
		b := w.SampleBiome(pt[0], pt[1])
		if math.IsNaN(h) || math.IsInf(h, 0) {
			t.Fatalf("invalid height at (%.1f, %.1f): %v", pt[0], pt[1], h)
		}
		wSum := b.Weights[0] + b.Weights[1] + b.Weights[2] + b.Weights[3]
		if math.Abs(float64(wSum)-1.0) > 1e-4 {
			t.Fatalf("biome weights sum != 1 at (%.1f, %.1f): %v", pt[0], pt[1], b.Weights)
		}
		t.Logf("POINT (%.1f, %.1f) => height=%.15f biome=%d weights=%v", pt[0], pt[1], h, b.ID, b.Weights)
	}
}

func TestInfiniteCollisionAndLRUCache(t *testing.T) {
	w := NewWorld(testWorldConfig())

	rx, rz, ry := w.ResolveObstacleCollision3D(50000.0, -50000.0, 1.2, 0.9)
	if math.Abs(rx-50000.0) > 25.0 || math.Abs(rz+50000.0) > 25.0 {
		t.Fatalf("expected infinite world position near (50000,-50000), got (%.2f, %.2f)", rx, rz)
	}
	if math.IsNaN(ry) || math.IsInf(ry, 0) {
		t.Fatalf("invalid resolved Y at infinite coords: %v", ry)
	}

	// Tạo > 512 chunk để kiểm chứng LRU không vượt trần 512
	var wg sync.WaitGroup
	for g := 0; g < 4; g++ {
		wg.Add(1)
		go func(worker int) {
			defer wg.Done()
			for i := 0; i < 160; i++ {
				cx := float64(worker*200+i) * 64.0
				cz := float64(i) * 64.0
				_, _, _ = w.ResolveObstacleCollision3D(cx, cz, 1.0, 0.5)
			}
		}(g)
	}
	wg.Wait()

	if got := w.chunkCache.len(); got > defaultChunkCacheCap {
		t.Fatalf("expected LRU cache len <= %d, got %d", defaultChunkCacheCap, got)
	}

	obsA := GenerateChunkObstacles(3, -4, w.Cfg)
	obsB := GenerateChunkObstacles(3, -4, w.Cfg)
	if len(obsA) != len(obsB) {
		t.Fatalf("chunk props non-deterministic: %d != %d", len(obsA), len(obsB))
	}
	for i := range obsA {
		if obsA[i] != obsB[i] {
			t.Fatalf("obstacle %d mismatch: %+v != %+v", i, obsA[i], obsB[i])
		}
	}
	_ = fmt.Sprintf("verified %d deterministic obstacles", len(obsA))
}
