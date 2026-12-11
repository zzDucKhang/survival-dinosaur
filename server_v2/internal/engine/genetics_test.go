package engine

import (
	"testing"

	"dino-server-v2/internal/domain"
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
