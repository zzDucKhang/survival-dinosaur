package engine

import (
	"testing"
	"time"

	"dino-server-v2/internal/config"
	"dino-server-v2/internal/domain"
	"dino-server-v2/internal/store"
	"dino-server-v2/internal/world"
)

func TestCarryStealEggAndDeliverToNest(t *testing.T) {
	cfg := config.LoadServerConfig()
	reg := config.LoadRegistry(cfg.SharedDir)
	wld := world.NewWorld(reg.World)
	st := store.NewMemoryStore(nil, cfg.DefaultDay)
	eng := NewGameEngine(cfg, reg, wld, st, nil)

	eng.AddPlayer("p1", "Thief", "trex")
	st.Lock()
	p1 := st.Entities["p1"]
	p1.AgePct = 50.0
	p1.X, p1.Z = 20, 20
	st.Nests["n1"] = &domain.PlayerNest{
		ID:       "n1",
		OwnerID:  "p1",
		X:        100,
		Z:        100,
		BuildPct: 100,
		HP:       300,
		MaxHP:    300,
	}
	st.WildNests["wn1"] = &domain.WildNest{
		ID:        "wn1",
		Species:   "stego",
		Tier:      1,
		X:         22,
		Z:         22,
		HP:        450,
		MaxHP:     450,
		EggCount:  2,
		RewardDNA: 65,
	}
	st.Unlock()

	eng.ProcessCarryToggle("p1")
	if p1.CarryingKind != "stolen_egg" || st.WildNests["wn1"].EggCount != 1 {
		t.Fatalf("expected stolen_egg carried & EggCount=1, got kind=%q count=%d", p1.CarryingKind, st.WildNests["wn1"].EggCount)
	}

	// Move to own nest and deliver
	st.Lock()
	p1.X, p1.Z = 102, 102
	eng.checkTrophyDeliveryLocked(p1, time.Now())
	st.Unlock()

	if p1.CarryingKind != "" || p1.GenePoints <= 0 {
		t.Fatalf("expected trophy delivered and DNA awarded, got kind=%q dna=%d", p1.CarryingKind, p1.GenePoints)
	}
}
