package world

import (
	"math"
	"testing"

	"dino-server-v2/internal/domain"
	"dino-server-v2/internal/store"
)

func TestMaintainDynamicPlantsAndSafeRespawnAround(t *testing.T) {
	cfg := testWorldConfig()
	w := NewWorld(cfg)

	if initFoods := w.CreateInitialPlants(); len(initFoods) != 0 {
		t.Fatalf("expected 0 static initial plants in InfiniteWorld, got %d", len(initFoods))
	}

	human := &domain.Entity{ID: "p1", IsAI: false, X: 0, Z: 0}
	foods := map[string]*domain.WorldFood{
		"plant-far": {ID: "plant-far", Type: "plant", X: 350, Z: 0, Amount: 100, MaxAmount: 100},
		"meat-keep": {ID: "meat-keep", Type: "meat", X: 350, Z: 0, Amount: 100, MaxAmount: 100},
	}
	foodGrid := store.NewSpatialGrid[*domain.WorldFood](128.0, 64)
	for _, f := range foods {
		foodGrid.Insert(f.X, f.Z, f)
	}
	var seq uint64
	dirty := w.MaintainDynamicPlants(foods, foodGrid, []*domain.Entity{human}, []*domain.Entity{human}, &seq)
	if !dirty {
		t.Fatal("expected dirty=true after pruning far plant and spawning near plants")
	}
	if _, ok := foods["plant-far"]; ok {
		t.Fatal("expected plant >240m from all players to be removed")
	}
	if _, ok := foods["meat-keep"]; !ok {
		t.Fatal("expected meat carcass not to be pruned by plant distance cleanup")
	}

	plantCount := 0
	for _, f := range foods {
		if f.Type == "plant" {
			plantCount++
			d := math.Hypot(f.X-human.X, f.Z-human.Z)
			if d > dynPlantDespawnRadius {
				t.Fatalf("plant %s spawned unexpectedly far: %.1fm", f.ID, d)
			}
		}
	}
	if plantCount < 10 || plantCount > 14 {
		t.Fatalf("expected 10..14 nearby plants, got %d", plantCount)
	}

	rx, ry, rz := w.PickSafeRespawnAround(0, 0, 45.0, 130.0, 1.5)
	if w.IsUnderWater(rx, rz) || ry >= 22.0 {
		t.Fatalf("expected safe dry respawn point, got (%.2f, %.2f, %.2f)", rx, ry, rz)
	}
}
