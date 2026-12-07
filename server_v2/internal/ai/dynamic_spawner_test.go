package ai

import (
	"math"
	"testing"
	"time"

	"dino-server-v2/internal/config"
	"dino-server-v2/internal/domain"
	"dino-server-v2/internal/world"
)

func testAIRegistry() *config.Registry {
	return config.LoadRegistry("")
}

func TestDynamicMobSpawnerAndSteerInfiniteWorld(t *testing.T) {
	reg := testAIRegistry()
	reg.World.InfiniteWorld = true
	wld := world.NewWorld(reg.World)
	ctrl := NewController(reg, wld)

	spawnInitialCalled := 0
	ctrl.SpawnInitial(func(id, name, model string, x, z, rot, growth float64) {
		spawnInitialCalled++
	})
	if spawnInitialCalled != 0 {
		t.Fatalf("expected SpawnInitial to skip fixed bots in InfiniteWorld, got %d", spawnInitialCalled)
	}

	px, pz := 0.0, 0.0
	for probe := 800.0; probe <= 4000.0; probe += 64.0 {
		if !wld.IsUnderWater(probe, -probe) && wld.GetTerrainHeight(probe, -probe) < 12.0 {
			px, pz = probe, -probe
			break
		}
	}

	entities := map[string]*domain.Entity{
		"human-1": {ID: "human-1", Name: "Explorer", Model: "trex", Diet: domain.DietCarnivore, IsAI: false, X: px, Z: pz},
		"bot-far": {ID: "bot-far", Name: "Old Bot", Model: "trex", Diet: domain.DietCarnivore, IsAI: true, X: px + 500, Z: pz + 500},
		"bot-provoked": {
			ID: "bot-provoked", Name: "Fighting Bot", Model: "stego", Diet: domain.DietHerbivore, IsAI: true, X: px + 500, Z: pz + 510,
			AI: domain.AIControl{ProvokedTimer: 10.0},
		},
		"bot-recent-combat": {
			ID: "bot-recent-combat", Name: "Recent Combat Bot", Model: "trex", Diet: domain.DietCarnivore, IsAI: true, X: px + 520, Z: pz + 500,
			Timers: domain.Timers{LastCombat: time.Now().Add(-15 * time.Second)},
		},
		"bot-old-combat": {
			ID: "bot-old-combat", Name: "Expired Combat Bot", Model: "trex", Diet: domain.DietCarnivore, IsAI: true, X: px + 540, Z: pz + 500,
			Timers: domain.Timers{LastCombat: time.Now().Add(-35 * time.Second)},
		},
	}

	// Nhịp 1 (2.5s): bot xa ngoài combat & bot hết bảo vệ 30s bị hủy; bot provoked/trong 30s combat được giữ lại.
	ctrl.Step(entities, map[string]*domain.WorldFood{}, 2.5, nil)
	if _, exists := entities["bot-far"]; exists {
		t.Fatal("expected distant non-combat bot (>210m) to despawn")
	}
	if _, exists := entities["bot-old-combat"]; exists {
		t.Fatal("expected distant bot with combat >30s ago to despawn")
	}
	if _, exists := entities["bot-provoked"]; !exists {
		t.Fatal("expected provoked bot to be protected from despawn")
	}
	if _, exists := entities["bot-recent-combat"]; !exists {
		t.Fatal("expected bot within 30s combat to be protected from despawn")
	}

	// Kiểm tra trực tiếp trySpawnBotNearPlayer giữ vành đai 65..140m (cách mọi player >= 52m)
	sampleBot := ctrl.trySpawnBotNearPlayer(entities["human-1"], []*domain.Entity{entities["human-1"]})
	if sampleBot != nil {
		sd := math.Hypot(sampleBot.X-px, sampleBot.Z-pz)
		if sd < dynMinHumanClearance || sd > dynSpawnMaxR+12.0 {
			t.Fatalf("unexpected direct spawn distance %.2fm", sd)
		}
	}

	// Chạy thêm để đủ số lượng Bot quanh người chơi
	for step := 0; step < 5; step++ {
		ctrl.Step(entities, map[string]*domain.WorldFood{}, 2.5, nil)
	}

	nearCount := 0
	for _, e := range entities {
		if !e.IsAI || e.ID == "bot-provoked" || e.ID == "bot-recent-combat" {
			continue
		}
		d := math.Hypot(e.X-px, e.Z-pz)
		if d > 210.0 {
			t.Fatalf("unexpected bot outside 210m %.2fm around player: %+v", d, e)
		}
		if e.Growth < 0.42 || e.Growth > 1.28 {
			t.Fatalf("unexpected bot growth %.3f", e.Growth)
		}
		nearCount++
	}
	if nearCount == 0 || nearCount > dynMaxBotsNearPlayer {
		t.Fatalf("expected 1..%d spawned bots near player, got %d", dynMaxBotsNearPlayer, nearCount)
	}

	// Khi phòng trống (len(humans) == 0), dọn xuống <= 12 bots và dừng spawn mới
	delete(entities, "human-1")
	for i := 0; i < 15; i++ {
		id := "extra-bot-" + string(rune('a'+i))
		entities[id] = &domain.Entity{ID: id, IsAI: true, X: float64(i * 20), Z: 0, HP: 100, MaxHP: 100}
	}
	ctrl.stepDynamicSpawner(entities, nil, time.Now())
	aiTotal := 0
	for _, e := range entities {
		if e.IsAI {
			aiTotal++
		}
	}
	if aiTotal > dynIdleBotCap {
		t.Fatalf("expected <= %d idle bots when room is empty, got %d", dynIdleBotCap, aiTotal)
	}

	// Kiểm tra pickRandomWaypoint không ép bot ở xa về (0,0)
	farBot := &domain.Entity{ID: "far-wander", IsAI: true, X: 4000, Z: -4000}
	ctrl.pickRandomWaypoint(farBot)
	if math.Hypot(farBot.AI.TargetX-farBot.X, farBot.AI.TargetZ-farBot.Z) > 150.0 {
		t.Fatalf("expected local infinite waypoint near (4000,-4000), got (%.1f, %.1f)", farBot.AI.TargetX, farBot.AI.TargetZ)
	}

	// Kiểm tra StateFlee không bị steerAndMove ghi đè StateTimer
	fleeBot := &domain.Entity{
		ID: "flee-bot", IsAI: true, Model: "tricera", X: 0, Z: 0, Rotation: 0,
		AI: domain.AIControl{State: StateFlee, StateTimer: 3.0},
	}
	ctrl.steerAndMove(fleeBot, 0, 50000, 10.0, 4.0, nil, 0, 0.1)
	if fleeBot.AI.StateTimer != 3.0 {
		t.Fatalf("expected StateFlee StateTimer untouched by steerAndMove, got %.2f", fleeBot.AI.StateTimer)
	}
}
