package engine

import (
	"path/filepath"
	"testing"
	"time"

	"dino-server-v2/internal/config"
	"dino-server-v2/internal/domain"
	"dino-server-v2/internal/store"
	"dino-server-v2/internal/world"
)

func TestNestingLifecycleAndHeirSwitch(t *testing.T) {
	cfg := config.LoadServerConfig()
	reg := config.LoadRegistry(cfg.SharedDir)
	wld := world.NewWorld(reg.World)
	st := store.NewMemoryStore(nil, cfg.DefaultDay)
	eng := NewGameEngine(cfg, reg, wld, st, nil)
	ps := store.NewProfileStore(filepath.Join(t.TempDir(), "profiles.json"))
	eng.SetProfileStore(ps)

	eng.AddPlayer("p1", "Mom", "trex")
	st.Lock()
	p1 := st.Entities["p1"]
	p1.AgePct = 100.0
	p1.Growth = domain.AgePctToGrowth(100.0)
	p1.X, p1.Z = 10, 10
	p1.Y = wld.GetEntityGroundHeight(10, 10)
	st.Unlock()

	eng.ProcessNestCreate("p1")
	nest := eng.findOwnerNestLocked("p1")
	if nest == nil || nest.BuildPct != 20.0 {
		t.Fatalf("expected nest at 20%%, got %+v", nest)
	}

	// Build 4 times to 100%
	for i := 0; i < 4; i++ {
		st.Lock()
		p1.HoldingBuildMat = true
		eng.ProcessNestInteractLocked(p1, time.Now())
		st.Unlock()
	}
	if nest.BuildPct != 100.0 {
		t.Fatalf("expected nest 100%% built, got %v", nest.BuildPct)
	}

	eng.ProcessNestLayEgg("p1")
	if len(nest.Eggs) != 1 {
		t.Fatalf("expected 1 egg, got %d", len(nest.Eggs))
	}

	// Step incubation to 100%
	st.Lock()
	eng.stepNestsLocked(30.0)
	st.Unlock()

	egg := nest.Eggs[0]
	if !egg.IsReady || egg.Generation != 2 || len(egg.Traits) != 2 {
		t.Fatalf("unexpected ready egg: %+v", egg)
	}

	eng.ProcessNestSwitchHeir("p1", egg.ID)
	if p1.AgePct != 1.0 || p1.Generation != 2 {
		t.Fatalf("expected player switched to heir 1%% F2, got age=%v gen=%d", p1.AgePct, p1.Generation)
	}
}
