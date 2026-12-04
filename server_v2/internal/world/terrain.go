package world

import (
	"math"

	"dino-server-v2/internal/domain"
)

const infiniteWorldClamp = 1_000_000.0

type World struct {
	Cfg        domain.WorldConfig
	chunkCache *chunkLRUCache
}

func NewWorld(cfg domain.WorldConfig) *World {
	if cfg.ChunkSize <= 0 {
		cfg.ChunkSize = 64.0
	}
	if cfg.WorldSeed == 0 {
		cfg.WorldSeed = 20261130
	}
	return &World{
		Cfg:        cfg,
		chunkCache: newChunkLRUCache(defaultChunkCacheCap),
	}
}

func (w *World) WorldSeed() uint64 {
	return w.Cfg.WorldSeed
}

func (w *World) chunkSize() float64 {
	if w.Cfg.ChunkSize > 0 {
		return w.Cfg.ChunkSize
	}
	return 64.0
}

func (w *World) worldClampLimit() float64 {
	if w.Cfg.InfiniteWorld {
		return infiniteWorldClamp
	}
	if w.Cfg.IslandLimit > 0 {
		return w.Cfg.IslandLimit
	}
	return 450.0
}

func clamp(v, minV, maxV float64) float64 {
	return Clamp(v, minV, maxV)
}

func (w *World) GetTerrainHeight(x, z float64) float64 {
	return GetTerrainHeightSeeded(x, z, w.Cfg.WorldSeed, w.Cfg.WaterLevel)
}

// GetMeshTerrainHeight giữ tương thích API cũ, chuyển tiếp trực tiếp sang lõi địa hình Noise.
func (w *World) GetMeshTerrainHeight(x, z float64) float64 {
	return w.GetTerrainHeight(x, z)
}

func (w *World) SampleBiome(x, z float64) BiomeSample {
	return SampleBiomeSeeded(x, z, w.Cfg.WorldSeed)
}

func (w *World) IsUnderWater(x, z float64) bool {
	return IsUnderWaterSeeded(x, z, w.Cfg.WorldSeed, w.Cfg.WaterLevel)
}

func (w *World) IsInsideLake(x, z float64) bool {
	return w.IsUnderWater(x, z)
}

func (w *World) IsNearWater(x, z float64) bool {
	return IsNearWaterSeeded(x, z, w.Cfg.WorldSeed, w.Cfg.WaterLevel)
}

// GetEntityGroundHeight tính trực tiếp từ GetTerrainHeight và kẹp đáy nước ở waterLevel - 0.85.
func (w *World) GetEntityGroundHeight(x, z float64) float64 {
	h := w.GetTerrainHeight(x, z)
	if h < w.Cfg.WaterLevel {
		return math.Max(w.Cfg.WaterLevel-0.85, h)
	}
	return h
}
