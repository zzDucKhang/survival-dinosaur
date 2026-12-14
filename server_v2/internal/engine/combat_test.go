package engine

import (
	"testing"
	"time"

	"dino-server-v2/internal/config"
	"dino-server-v2/internal/store"
	"dino-server-v2/internal/world"
)

func TestMouthCenteredBiteAndFlyingImmunity(t *testing.T) {
	cfg := config.LoadServerConfig()
	reg := config.LoadRegistry(cfg.SharedDir)
	wld := world.NewWorld(reg.World)
	st := store.NewMemoryStore(nil, cfg.DefaultDay)
	eng := NewGameEngine(cfg, reg, wld, st, nil)

	eng.AddPlayer("rex", "Rex", "trex")
	eng.AddPlayer("flyer", "Wyvern", "mega_wyvern")
	eng.AddPlayer("prey", "Trike", "tricera")

	st.Lock()
	rex := st.Entities["rex"]
	rex.X, rex.Y, rex.Z = 0, 0, 0
	rex.Rotation = 0 // Facing +Z
	rex.Growth = 1.0

	prey := st.Entities["prey"]
	prey.Growth = 1.0
	prey.MaxHP = 500
	prey.HP = 500

	flyer := st.Entities["flyer"]
	flyer.Growth = 1.0
	flyer.MaxHP = 1000
	flyer.HP = 1000
	flyer.CanFly = true
	flyer.IsFlying = true

	// 1. Prey right in front of Rex's mouth (non-clipping realistic gap ~3.2m ahead of center) -> HIT
	prey.X, prey.Y, prey.Z = 0, 0, 3.2
	st.Unlock()
	eng.ProcessPlayerAttack("rex", "bite")

	st.Lock()
	if prey.HP >= 500 {
		st.Unlock()
		t.Fatalf("expected mouth bite to hit prey in front of mouth, HP=%d", prey.HP)
	}
	hpAfterFrontHit := prey.HP

	// 2. Prey outside short mouth radius (6.5m ahead) -> MISS
	rex.Timers.LastAttack = time.Time{}
	prey.X, prey.Y, prey.Z = 0, 0, 6.5
	st.Unlock()
	eng.ProcessPlayerAttack("rex", "bite")

	st.Lock()
	if prey.HP != hpAfterFrontHit {
		st.Unlock()
		t.Fatalf("expected bite to miss prey outside short mouth radius, HP=%d -> %d", hpAfterFrontHit, prey.HP)
	}

	// 3. Prey behind Rex -> MISS
	rex.Timers.LastAttack = time.Time{}
	prey.X, prey.Y, prey.Z = 0, 0, -2.5
	st.Unlock()
	eng.ProcessPlayerAttack("rex", "bite")

	st.Lock()
	if prey.HP != hpAfterFrontHit {
		st.Unlock()
		t.Fatalf("expected bite to miss prey behind attacker, HP=%d -> %d", hpAfterFrontHit, prey.HP)
	}

	// 4. Flying Wyvern high in the air directly in front of Rex -> IMMUNE to ground bite
	rex.Timers.LastAttack = time.Time{}
	flyer.X, flyer.Y, flyer.Z = 0, 8.0, 2.5
	st.Unlock()
	eng.ProcessPlayerAttack("rex", "bite")

	st.Lock()
	if flyer.HP != 1000 {
		st.Unlock()
		t.Fatalf("expected flying dino at Y=8.0 to take 0 damage from ground bite, HP=%d", flyer.HP)
	}
	st.Unlock()

	// 5. Flying Wyvern high in the air -> IMMUNE to ground 360 special (Mammoth/Stego)
	eng.AddPlayer("stego", "Stego", "stego")
	st.Lock()
	stego := st.Entities["stego"]
	stego.X, stego.Y, stego.Z = 0, 0, 2.5
	stego.Growth = 1.0
	st.Unlock()
	eng.ProcessPlayerSpecial("stego")

	st.Lock()
	if flyer.HP != 1000 {
		st.Unlock()
		t.Fatalf("expected flying dino at Y=8.0 to take 0 damage from ground 360 special, HP=%d", flyer.HP)
	}
	st.Unlock()

	// 6. Low-flying Wyvern at Y=2.5 -> still IMMUNE to ground T-Rex bite
	st.Lock()
	rex.Timers.LastAttack = time.Time{}
	flyer.Y = 2.5
	st.Unlock()
	eng.ProcessPlayerAttack("rex", "bite")

	st.Lock()
	if flyer.HP != 1000 {
		st.Unlock()
		t.Fatalf("expected low-flying dino at Y=2.5 to remain immune to ground bite, HP=%d", flyer.HP)
	}
	flyer.Y = 8.0
	st.Unlock()

	// 7. Airborne dogfight at matching altitude -> HIT
	eng.AddPlayer("dragon", "Dragon", "tarisland_dragon")
	st.Lock()
	dragon := st.Entities["dragon"]
	dragon.X, dragon.Y, dragon.Z = 0, 8.0, -0.5
	dragon.Rotation = 0 // Facing +Z toward flyer at (0, 8.0, 2.5)
	dragon.Growth = 1.0
	dragon.IsFlying = true
	st.Unlock()
	eng.ProcessPlayerAttack("dragon", "bite")

	st.Lock()
	if flyer.HP >= 1000 {
		st.Unlock()
		t.Fatalf("expected airborne bite at matching altitude to hit flying dino, HP=%d", flyer.HP)
	}
	st.Unlock()
}

func TestFireBreathLongRangeConeAndVfxEvent(t *testing.T) {
	cfg := config.LoadServerConfig()
	reg := config.LoadRegistry(cfg.SharedDir)
	wld := world.NewWorld(reg.World)
	st := store.NewMemoryStore(nil, cfg.DefaultDay)
	eng := NewGameEngine(cfg, reg, wld, st, nil)

	eng.AddPlayer("wyvern", "Wyvern", "mega_wyvern")
	eng.AddPlayer("prey_front", "TrikeFront", "tricera")
	eng.AddPlayer("prey_back", "TrikeBack", "tricera")

	st.Lock()
	w := st.Entities["wyvern"]
	w.X, w.Y, w.Z = 0, 0, 0
	w.Rotation = 0 // Facing +Z
	w.Growth = 1.0

	pf := st.Entities["prey_front"]
	pf.X, pf.Y, pf.Z = 0, 0, 14.0
	pf.Growth = 1.0
	pf.MaxHP = 500
	pf.HP = 500

	pb := st.Entities["prey_back"]
	pb.X, pb.Y, pb.Z = 0, 0, -6.0
	pb.Growth = 1.0
	pb.MaxHP = 500
	pb.HP = 500
	st.Unlock()

	eng.ProcessPlayerSpecial("wyvern")

	st.Lock()
	if pf.HP >= 500 {
		st.Unlock()
		t.Fatalf("expected long-range fire breath to hit target at 14m ahead, HP=%d", pf.HP)
	}
	if pb.HP != 500 {
		st.Unlock()
		t.Fatalf("expected directional fire breath NOT to hit target behind dragon, HP=%d", pb.HP)
	}
	foundVfx := false
	for _, ev := range st.PendingCombatEvents {
		if ev.AttackType == "fire_breath" && ev.AttackerID == "wyvern" {
			foundVfx = true
			break
		}
	}
	st.Unlock()
	if !foundVfx {
		t.Fatalf("expected fire_breath VFX combat event to be emitted")
	}
}
