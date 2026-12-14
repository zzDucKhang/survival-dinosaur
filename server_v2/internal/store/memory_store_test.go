package store

import (
	"testing"

	"dino-server-v2/internal/domain"
)

func TestBuildClientSyncLockedAOIAndAuxTracking(t *testing.T) {
	st := NewMemoryStore(nil, 0.4)
	st.Entities["p1"] = &domain.Entity{ID: "p1", Name: "P1", Model: "trex", X: 0, Z: 0, IsAI: false}
	st.Entities["p2"] = &domain.Entity{ID: "p2", Name: "P2", Model: "trex", X: 800, Z: 800, IsAI: false}
	st.Entities["p3-pack"] = &domain.Entity{ID: "p3-pack", Name: "P3", Model: "trex", X: 900, Z: 900, IsAI: false, PackID: "pack-1"}
	st.Entities["p1"].PackID = "pack-1"
	st.Entities["bot-near"] = &domain.Entity{ID: "bot-near", X: 220, Z: 0, IsAI: true}
	st.Entities["bot-far"] = &domain.Entity{ID: "bot-far", X: 285, Z: 0, IsAI: true}

	st.Foods["f-near"] = &domain.WorldFood{ID: "f-near", Type: "plant", X: 200, Z: 0, Amount: 100, MaxAmount: 100}
	st.Foods["f-far"] = &domain.WorldFood{ID: "f-far", Type: "plant", X: 240, Z: 0, Amount: 100, MaxAmount: 100}
	st.BloodTrails = append(st.BloodTrails,
		domain.BloodTrail{ID: "b-near", X: 100, Z: 0, ExpiresAt: 9999999999},
		domain.BloodTrail{ID: "b-far", X: 300, Z: 0, ExpiresAt: 9999999999},
	)
	st.AppendCombatEventLocked(domain.CombatEvent{ID: "ev-far", AttackerID: "x", TargetID: "y", X: 170, Z: 0})
	st.AppendCombatEventLocked(domain.CombatEvent{ID: "ev-near", AttackerID: "x", TargetID: "y", X: 160, Z: 0})
	st.AppendCombatEventLocked(domain.CombatEvent{ID: "ev-kill", AttackerID: "x", TargetID: "y", X: 900, Z: 0, IsKill: true})
	st.AppendCombatEventLocked(domain.CombatEvent{ID: "ev-mine", AttackerID: "p1", TargetID: "y", X: 900, Z: 0})

	st.CommitAuxVersionsLocked()

	msg1 := st.BuildClientSyncLocked("p1", false)
	msg2 := st.BuildClientSyncLocked("p2", false)

	// Players: p1 + p3-pack (packmate) + bot-near; distant non-pack human p2 & bot-far excluded from 20Hz Players AOI
	if _, ok := msg1.Players["p1"]; !ok {
		t.Fatal("missing self")
	}
	if _, ok := msg1.Players["p3-pack"]; !ok {
		t.Fatal("missing distant packmate")
	}
	if _, ok := msg1.Players["p2"]; ok {
		t.Fatal("unexpected distant non-pack human in AOI Players")
	}
	if len(msg1.Roster) == 0 {
		t.Fatal("expected shared Roster on initial sync")
	}
	if _, ok := msg1.Players["bot-near"]; !ok {
		t.Fatal("missing bot within 225m")
	}
	if _, ok := msg1.Players["bot-far"]; ok {
		t.Fatal("unexpected bot outside 280m")
	}

	// Both viewers got initial Foods/BloodTrails on first sync even after CommitAuxVersionsLocked
	if msg1.Foods == nil || len(msg1.Foods) != 1 || msg1.Foods["f-near"] == nil {
		t.Fatalf("unexpected p1 foods: %+v", msg1.Foods)
	}
	if msg2.Foods == nil || len(msg2.Foods) != 0 {
		t.Fatalf("expected non-nil empty foods for p2 out of range, got %+v", msg2.Foods)
	}
	if len(msg1.BloodTrails) != 1 || msg1.BloodTrails[0].ID != "b-near" {
		t.Fatalf("unexpected p1 blood trails: %+v", msg1.BloodTrails)
	}
	if len(msg1.Events) != 3 {
		t.Fatalf("expected 3 combat events (near/kill/mine), got %+v", msg1.Events)
	}

	// No movement or dirty -> nil aux on next tick
	st.ClearPendingTickBuffersLocked()
	msg1Next := st.BuildClientSyncLocked("p1", false)
	if msg1Next.Foods != nil || msg1Next.BloodTrails != nil {
		t.Fatalf("expected omitted Foods/BloodTrails when clean and stationary, got foods=%+v blood=%+v", msg1Next.Foods, msg1Next.BloodTrails)
	}

	// Move > 24m -> triggers Foods & BloodTrails resend for p1 only
	st.Entities["p1"].X = 25.0
	msg1Moved := st.BuildClientSyncLocked("p1", false)
	if msg1Moved.Foods == nil || msg1Moved.BloodTrails == nil {
		t.Fatal("expected Foods/BloodTrails resend after moving >24m")
	}

	// Unjoined / already-removed viewer must NOT leak ViewerSync entry
	_ = st.BuildClientSyncLocked("ghost-unjoined", false)
	if _, leaked := st.ViewerSync["ghost-unjoined"]; leaked {
		t.Fatal("expected no ViewerSync allocation for unjoined/removed viewer")
	}

	// QuestsDirty: initial sync (forceAux=true) sends quests, clean tick omits, dirty tick resends & clears flag
	st.Entities["p1"].Quests = []domain.PlayerQuest{{ID: "q-1", Kind: "eat_3", Target: 3, Progress: 0}}
	st.Entities["p1"].QuestsDirty = true
	msgInit := st.BuildClientSyncLocked("p1", true)
	if len(msgInit.Quests) != 1 || st.Entities["p1"].QuestsDirty {
		t.Fatalf("expected quests sent on forceAux and QuestsDirty cleared, got quests=%+v dirty=%v", msgInit.Quests, st.Entities["p1"].QuestsDirty)
	}
	msgClean := st.BuildClientSyncLocked("p1", false)
	if msgClean.Quests != nil {
		t.Fatalf("expected nil Quests when QuestsDirty=false and forceAux=false, got %+v", msgClean.Quests)
	}
	st.Entities["p1"].Quests[0].Progress = 1
	st.Entities["p1"].QuestsDirty = true
	msgDirty := st.BuildClientSyncLocked("p1", false)
	if len(msgDirty.Quests) != 1 || msgDirty.Quests[0].Progress != 1 || st.Entities["p1"].QuestsDirty {
		t.Fatalf("expected updated quests sent when QuestsDirty=true and flag cleared, got quests=%+v dirty=%v", msgDirty.Quests, st.Entities["p1"].QuestsDirty)
	}
}
