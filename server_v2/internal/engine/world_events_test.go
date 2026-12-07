package engine

import (
	"testing"
	"time"

	"dino-server-v2/internal/config"
	"dino-server-v2/internal/store"
	"dino-server-v2/internal/world"
)

func TestWorldEventsAndQuests(t *testing.T) {
	cfg := config.LoadServerConfig()
	reg := config.LoadRegistry(cfg.SharedDir)
	wld := world.NewWorld(reg.World)
	st := store.NewMemoryStore(nil, cfg.DefaultDay)
	eng := NewGameEngine(cfg, reg, wld, st, nil)

	eng.AddPlayer("p1", "Hunter", "trex")
	st.Lock()
	eng.stepWorldEventsLocked(1.0)
	if !st.MigrationZone.Active || st.MigrationZone.Radius != MigrationRadius {
		t.Fatalf("expected active migration zone, got %+v", st.MigrationZone)
	}

	p1 := st.Entities["p1"]
	eng.ensurePlayerQuestsLocked(p1, 0.1)
	if len(p1.Quests) != 3 {
		t.Fatalf("expected 3 quests, got %d", len(p1.Quests))
	}

	// Complete first quest directly
	q0 := p1.Quests[0]
	prevDNA := p1.GenePoints
	eng.advanceQuestLocked(p1, q0.Kind, q0.Target, time.Now())
	if !p1.Quests[0].Completed || p1.GenePoints != prevDNA+q0.RewardDNA {
		t.Fatalf("expected quest completed & DNA rewarded: q=%+v dna=%d", p1.Quests[0], p1.GenePoints)
	}

	// Test Boss spawn & death
	eng.spawnAncientBossLocked(time.Now())
	if st.WorldEvents.BossID == "" {
		t.Fatalf("expected boss spawned")
	}
	boss := st.Entities[st.WorldEvents.BossID]
	eng.bossDamagers["p1"] = time.Now().Unix()
	eng.handleBossDeathLocked(boss, time.Now())
	if st.WorldEvents.BossID != "" || p1.GenePoints < prevDNA+q0.RewardDNA+100 {
		t.Fatalf("expected boss cleared & 100 DNA reward, got bossID=%q dna=%d", st.WorldEvents.BossID, p1.GenePoints)
	}

	// Verify BloodMoon rolls at most once per night and RemovePlayer drops trophy
	st.WorldTime = 0.80
	eng.stepWorldEventsLocked(0.1)
	if !eng.bloodMoonRolledThisNight {
		t.Fatalf("expected bloodMoonRolledThisNight to be set at night")
	}
	st.WorldTime = 0.50
	eng.stepWorldEventsLocked(0.1)
	if eng.bloodMoonRolledThisNight || st.WorldEvents.BloodMoonActive {
		t.Fatalf("expected bloodMoon flags reset during daytime")
	}

	tr := eng.spawnWorldTrophyLocked("skull", "Test Skull", 45, 10, p1.X, p1.Z, p1.ID, 120)
	p1.CarryingTrophyID = tr.ID
	p1.CarryingKind = tr.Kind
	st.Unlock()

	eng.RemovePlayer("p1")
	if tr.CarrierID != "" {
		t.Fatalf("expected carried trophy dropped on RemovePlayer, got carrier=%q", tr.CarrierID)
	}
}
