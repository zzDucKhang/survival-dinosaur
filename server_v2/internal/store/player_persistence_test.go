package store

import (
	"path/filepath"
	"testing"

	"dino-server-v2/internal/domain"
)

func TestProfileStorePersistenceAndShop(t *testing.T) {
	tmpFile := filepath.Join(t.TempDir(), "profiles.json")
	ps := NewProfileStore(tmpFile)

	prof := ps.GetOrCreateProfile("Tester")
	if prof.MaxSlots != DefaultMaxSlots {
		t.Fatalf("expected default %d slots, got %d", DefaultMaxSlots, prof.MaxSlots)
	}

	ps.SaveSlot("Tester", DinoSlotSnapshot{
		SlotIndex:  0,
		Model:      "trex",
		Name:       "Rexy",
		AgePct:     55.5,
		Generation: 2,
		Mutations:  []string{"glimmer"},
		Traits:     []domain.TraitSlot{{Key: "fang", Name: "Nanh Sắc", Tier: 2, Value: 0.09}},
		HP:         400,
		Hunger:     80,
		Thirst:     80,
	})

	// Flush dirty state to disk before reloading
	ps.Flush()

	// Reload from disk
	ps2 := NewProfileStore(tmpFile)
	slot, ok := ps2.FindSlot("Tester", 0)
	if !ok || slot.Name != "Rexy" || slot.Generation != 2 {
		t.Fatalf("failed to reload saved slot: ok=%v slot=%+v", ok, slot)
	}

	ps2.AddGenePoints("Tester", 250)
	prof2, err := ps2.BuyGeneShop("Tester", "slot", "")
	if err != nil || prof2.MaxSlots != 4 || prof2.GenePoints != 100 {
		t.Fatalf("unexpected slot shop result: err=%v prof=%+v", err, prof2)
	}
	prof3, err := ps2.BuyGeneShop("Tester", "skin", "obsidian")
	if err != nil || prof3.GenePoints != 20 || len(prof3.UnlockedSkins) != 1 {
		t.Fatalf("unexpected skin shop result: err=%v prof=%+v", err, prof3)
	}
}
