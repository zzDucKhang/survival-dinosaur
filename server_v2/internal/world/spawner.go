package world

import (
	"fmt"
	"math"
	"math/rand"
	"time"

	"dino-server-v2/internal/domain"
	"dino-server-v2/internal/store"
)

const (
	dynPlantLocalRadius     = 160.0
	dynPlantLocalRadiusSq   = dynPlantLocalRadius * dynPlantLocalRadius
	dynPlantSpawnMinR       = 40.0
	dynPlantSpawnMaxR       = 150.0
	dynPlantDespawnRadius   = 240.0
	dynPlantDespawnRadiusSq = dynPlantDespawnRadius * dynPlantDespawnRadius
	dynPlantMaxServer       = 120
	dynPlantMaxHeight       = 18.0
	dynPlantMinSpacing      = 6.0
	dynPlantMinSpacingSq    = dynPlantMinSpacing * dynPlantMinSpacing
)

func (w *World) CreateInitialPlants() map[string]*domain.WorldFood {
	if w.Cfg.InfiniteWorld {
		return make(map[string]*domain.WorldFood)
	}
	count := w.Cfg.InitialPlantCount
	if count <= 0 {
		count = 24
	}
	foods := make(map[string]*domain.WorldFood, count)
	for i := 0; i < count; i++ {
		angle := float64(i) * 2.3999632
		dist := 35.0 + math.Mod(float64(i)*31.7, 310.0)
		x := math.Cos(angle) * dist
		z := math.Sin(angle) * dist
		if w.IsNearWater(x, z) || w.GetTerrainHeight(x, z) > 20.0 {
			x = math.Cos(angle) * 48.0
			z = math.Sin(angle) * 48.0
		}
		id := fmt.Sprintf("plant-%d", i+1)
		foods[id] = &domain.WorldFood{
			ID:        id,
			Type:      "plant",
			X:         math.Round(x*100) / 100,
			Z:         math.Round(z*100) / 100,
			Amount:    100,
			MaxAmount: 100,
			ExpiresAt: 0,
		}
	}
	return foods
}

func (w *World) CreateCarcass(targetID string, x, z float64, now time.Time) *domain.WorldFood {
	return &domain.WorldFood{
		ID:        fmt.Sprintf("meat-%d-%s", now.UnixNano(), targetID),
		Type:      "meat",
		X:         math.Round(x*100) / 100,
		Z:         math.Round(z*100) / 100,
		Amount:    100,
		MaxAmount: 100,
		ExpiresAt: now.Add(120 * time.Second).Unix(),
	}
}

func (w *World) PickSafeRespawn(minR, maxR, entityRadius float64) (float64, float64, float64) {
	return w.PickSafeRespawnAround(0.0, 0.0, minR, maxR, entityRadius)
}

func (w *World) PickSafeRespawnAround(anchorX, anchorZ, minR, maxR, entityRadius float64) (float64, float64, float64) {
	if math.IsNaN(anchorX) || math.IsInf(anchorX, 0) || math.IsNaN(anchorZ) || math.IsInf(anchorZ, 0) {
		anchorX, anchorZ = 0.0, 0.0
	}
	span := maxR - minR
	if span <= 0 {
		span = 85.0
	}
	for attempt := 0; attempt < 24; attempt++ {
		angle := rand.Float64() * 2 * math.Pi
		r := minR + rand.Float64()*span
		rx, rz := w.ResolveObstacleCollision(anchorX+math.Cos(angle)*r, anchorZ+math.Sin(angle)*r, entityRadius)
		if w.IsUnderWater(rx, rz) || w.GetTerrainHeight(rx, rz) >= 22.0 {
			continue
		}
		if attempt < 14 && w.IsNearWater(rx, rz) {
			continue
		}
		return rx, w.GetEntityGroundHeight(rx, rz), rz
	}
	if anchorX != 0.0 || anchorZ != 0.0 {
		return w.PickSafeRespawnAround(0.0, 0.0, minR, maxR, entityRadius)
	}
	rx, rz := w.ResolveObstacleCollision(0.0, 0.0, entityRadius)
	return rx, w.GetEntityGroundHeight(rx, rz), rz
}

// MaintainDynamicPlants sinh bụi quả quanh người chơi sống và dọn bụi quả vượt quá 240m.
func (w *World) MaintainDynamicPlants(
	foods map[string]*domain.WorldFood,
	foodGrid *store.SpatialGrid[*domain.WorldFood],
	humans []*domain.Entity,
	livingHumans []*domain.Entity,
	plantSeq *uint64,
) bool {
	if !w.Cfg.InfiniteWorld {
		return false
	}
	dirty := false
	totalPlants := 0

	for id, f := range foods {
		if f.Type != "plant" {
			continue
		}
		keep := false
		for _, h := range humans {
			dx := f.X - h.X
			dz := f.Z - h.Z
			if dx*dx+dz*dz <= dynPlantDespawnRadiusSq {
				keep = true
				break
			}
		}
		if !keep {
			delete(foods, id)
			dirty = true
			continue
		}
		totalPlants++
	}

	if len(livingHumans) == 0 || totalPlants >= dynPlantMaxServer {
		return dirty
	}

	if foodGrid == nil {
		foodGrid = store.NewSpatialGrid[*domain.WorldFood](128.0, len(foods)/2+8)
		for _, f := range foods {
			foodGrid.Insert(f.X, f.Z, f)
		}
	}

	for _, h := range livingHumans {
		if totalPlants >= dynPlantMaxServer {
			break
		}
		target := plantTargetForBiome(w.SampleBiome(h.X, h.Z).ID)
		nearCount := countPlantsNearGrid(foods, foodGrid, h.X, h.Z, dynPlantLocalRadius, dynPlantLocalRadiusSq)
		for nearCount < target && totalPlants < dynPlantMaxServer {
			plant := w.trySpawnDynamicPlantAround(h.X, h.Z, foods, foodGrid, plantSeq)
			if plant == nil {
				break
			}
			foods[plant.ID] = plant
			foodGrid.Insert(plant.X, plant.Z, plant)
			nearCount++
			totalPlants++
			dirty = true
		}
	}

	return dirty
}

func plantTargetForBiome(b BiomeId) int {
	switch b {
	case BiomeDesert, BiomeHighlands:
		return 10
	default:
		return 14
	}
}

func biomePlantAcceptChance(b BiomeId) float64 {
	switch b {
	case BiomePlains, BiomePineForest, BiomeSwamp:
		return 1.0
	case BiomeHighlands:
		return 0.40
	case BiomeDesert:
		return 0.25
	default:
		return 0.80
	}
}

func countPlantsNearGrid(foods map[string]*domain.WorldFood, foodGrid *store.SpatialGrid[*domain.WorldFood], x, z, radius, radiusSq float64) int {
	count := 0
	foodGrid.QueryRadius(x, z, radius, func(f *domain.WorldFood) {
		if f.Type != "plant" {
			return
		}
		if _, ok := foods[f.ID]; !ok {
			return
		}
		dx := f.X - x
		dz := f.Z - z
		if dx*dx+dz*dz <= radiusSq {
			count++
		}
	})
	return count
}

func hasNearbyFoodGrid(foods map[string]*domain.WorldFood, foodGrid *store.SpatialGrid[*domain.WorldFood], x, z, minDist, minSq float64) bool {
	found := false
	foodGrid.QueryRadius(x, z, minDist, func(f *domain.WorldFood) {
		if found {
			return
		}
		if _, ok := foods[f.ID]; !ok {
			return
		}
		dx := f.X - x
		dz := f.Z - z
		if dx*dx+dz*dz < minSq {
			found = true
		}
	})
	return found
}

func (w *World) trySpawnDynamicPlantAround(
	px, pz float64,
	foods map[string]*domain.WorldFood,
	foodGrid *store.SpatialGrid[*domain.WorldFood],
	plantSeq *uint64,
) *domain.WorldFood {
	var fallbackX, fallbackZ float64
	hasFallback := false

	for attempt := 0; attempt < 10; attempt++ {
		angle := rand.Float64() * 2 * math.Pi
		r := dynPlantSpawnMinR + rand.Float64()*(dynPlantSpawnMaxR-dynPlantSpawnMinR)
		cx := px + math.Cos(angle)*r
		cz := pz + math.Sin(angle)*r

		if w.IsUnderWater(cx, cz) || w.GetTerrainHeight(cx, cz) >= dynPlantMaxHeight {
			continue
		}
		rx, rz := w.ResolveObstacleCollision(cx, cz, 1.0)
		if w.IsUnderWater(rx, rz) || w.GetTerrainHeight(rx, rz) >= dynPlantMaxHeight {
			continue
		}
		if hasNearbyFoodGrid(foods, foodGrid, rx, rz, dynPlantMinSpacing, dynPlantMinSpacingSq) {
			continue
		}

		prob := biomePlantAcceptChance(w.SampleBiome(rx, rz).ID)
		if rand.Float64() <= prob {
			return createDynamicPlant(rx, rz, plantSeq)
		}
		if !hasFallback {
			fallbackX, fallbackZ = rx, rz
			hasFallback = true
		}
	}

	if hasFallback {
		return createDynamicPlant(fallbackX, fallbackZ, plantSeq)
	}
	return nil
}

func createDynamicPlant(x, z float64, plantSeq *uint64) *domain.WorldFood {
	*plantSeq++
	return &domain.WorldFood{
		ID:        fmt.Sprintf("plant-dyn-%d", *plantSeq),
		Type:      "plant",
		X:         math.Round(x*100) / 100,
		Z:         math.Round(z*100) / 100,
		Amount:    100,
		MaxAmount: 100,
		ExpiresAt: 0,
	}
}
