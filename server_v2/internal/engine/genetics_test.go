package engine

import (
	"testing"
	"time"

	"dino-server-v2/internal/config"
	"dino-server-v2/internal/domain"
	"dino-server-v2/internal/store"
	"dino-server-v2/internal/world"
)

func TestRollVisualMutationAndDualMods(t *testing.T) {
	// With high luck, should eventually roll a valid mutation not in existing
	existing := []string{"albino"}
	seen := make(map[string]bool)
	for i := 0; i < 200; i++ {
		mut := RollVisualMutation(existing, 5, 50.0, true)
		if mut != "" {
			if mut == "albino" {
				t.Fatalf("rolled duplicate mutation %q", mut)
			}
			seen[mut] = true
		}
	}
	if len(seen) == 0 {
		t.Fatalf("expected at least one non-albino mutation with high luck")
	}

	// Max 2 mutations
	if mut := RollVisualMutation([]string{"albino", "glimmer"}, 5, 100.0, true); mut != "" {
		t.Fatalf("expected empty mutation when already at 2, got %q", mut)
	}
}

func TestCalcEffectiveModifiers(t *testing.T) {
	ent := &domain.Entity{
		Generation: 3, // +8% HP, -6% ST drain, +4% Speed
		Traits: []domain.TraitSlot{
			{Key: "fang", Name: "Nanh Sắc", Tier: 2, Value: 0.09},
			{Key: "thick_hide", Name: "Da Dày", Tier: 1, Value: 0.07},
		},
		DualMods: []string{"frenzy", "night_stalker"},
	}
	mods := CalcEffectiveModifiers(ent)
	// MaxHPMult: 1 + 0.08 + 0.07 - 0.10 = 1.05
	if mods.MaxHPMult < 1.04 || mods.MaxHPMult > 1.06 {
		t.Fatalf("unexpected MaxHPMult: %v", mods.MaxHPMult)
	}
	// DamageMult: 1 + 0.09 + 0.18 = 1.27
	if mods.DamageMult < 1.26 || mods.DamageMult > 1.28 {
		t.Fatalf("unexpected DamageMult: %v", mods.DamageMult)
	}
	if mods.NightVisionBonus < 0.39 {
		t.Fatalf("expected NightVisionBonus >= 0.40, got %v", mods.NightVisionBonus)
	}
}

func TestAgePctToGrowthMapping(t *testing.T) {
	if g := domain.AgePctToGrowth(1.0); g < 0.279 || g > 0.281 {
		t.Fatalf("unexpected growth at 1%%: %v", g)
	}
	if g := domain.AgePctToGrowth(100.0); g < 1.549 || g > 1.551 {
		t.Fatalf("unexpected growth at 100%%: %v", g)
	}
}

func TestLevelAndXPToAgePctAndCap(t *testing.T) {
	if age := domain.LevelAndXPToAgePct(1, 0); age != 10.0 {
		t.Fatalf("expected Level 1 0%% XP -> 10.0 AgePct, got %v", age)
	}
	if age := domain.LevelAndXPToAgePct(10, 0); age != 100.0 {
		t.Fatalf("expected Level 10 -> 100.0 AgePct, got %v", age)
	}
	lvl, xp := domain.AgePctToLevelAndXP(55.0)
	if lvl != 5 || xp != 50.0 {
		t.Fatalf("expected AgePct 55 -> Level 5 50%% XP, got Level %d XP %v", lvl, xp)
	}
}

func TestEatMeatGrantsOnePercentXPAndMaxLevel10(t *testing.T) {
	cfg := config.LoadServerConfig()
	reg := config.LoadRegistry(cfg.SharedDir)
	wld := world.NewWorld(reg.World)
	st := store.NewMemoryStore(nil, cfg.DefaultDay)
	eng := NewGameEngine(cfg, reg, wld, st, nil)

	eng.AddPlayer("p1", "Hunter", "trex")
	st.Lock()
	p1 := st.Entities["p1"]
	p1.X, p1.Z = 10, 10
	p1.Thirst = 100
	p1.Hunger = 50
	st.Foods["meat-1"] = &domain.WorldFood{
		ID:        "meat-1",
		Type:      "meat",
		X:         11,
		Z:         10,
		Amount:    500,
		MaxAmount: 500,
	}
	st.Unlock()

	eng.ProcessInteract("p1")
	st.Lock()
	if p1.Level != 1 || p1.XpPct != 1.0 {
		t.Fatalf("expected Level 1 with 1%% XP after 1 meat bite, got Level %d XP %v", p1.Level, p1.XpPct)
	}

	// Simulate reaching 99% XP at Level 9, then eating 2 more bites -> caps at Level 10 (100% XP)
	p1.Level = 9
	p1.XpPct = 99.0
	p1.Timers.LastEat = time.Time{}
	st.Foods["meat-1"].Amount = 500
	st.Unlock()

	eng.ProcessInteract("p1")
	st.Lock()
	if p1.Level != 10 || p1.XpPct != 100.0 || p1.AgePct != 100.0 {
		t.Fatalf("expected Level 10 MAX (100%% XP, 100%% AgePct), got Level %d XP %v AgePct %v", p1.Level, p1.XpPct, p1.AgePct)
	}
	p1.Timers.LastEat = time.Time{}
	st.Unlock()

	eng.ProcessInteract("p1")
	st.Lock()
	if p1.Level != 10 || p1.XpPct != 100.0 {
		t.Fatalf("expected Level to stay capped at 10, got Level %d XP %v", p1.Level, p1.XpPct)
	}
	st.Unlock()
}
