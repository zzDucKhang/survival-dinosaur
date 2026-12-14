package ai

import (
	"math"
	"testing"

	"dino-server-v2/internal/domain"
	"dino-server-v2/internal/world"
)

func TestAIDistanceLOD(t *testing.T) {
	reg := testAIRegistry()
	reg.World.InfiniteWorld = false
	wld := world.NewWorld(reg.World)
	ctrl := NewController(reg, wld)

	entities := map[string]*domain.Entity{
		"human-near": {
			ID: "human-near", Name: "Player", Model: "trex", Diet: domain.DietCarnivore,
			IsAI: false, X: 0, Z: 0, HP: 100, MaxHP: 100,
		},
		"bot-near": {
			ID: "bot-near", Name: "NearBot", Model: "stego", Diet: domain.DietHerbivore,
			IsAI: true, X: 50, Z: 0, HP: 100, MaxHP: 100,
			AI: domain.AIControl{State: StateIdle, StateTimer: 10.0},
		},
		"bot-far": {
			ID: "bot-far", Name: "FarBot", Model: "stego", Diet: domain.DietHerbivore,
			IsAI: true, X: 200, Z: 0, HP: 100, MaxHP: 100,
			AI: domain.AIControl{State: StateIdle, StateTimer: 10.0},
		},
		"bot-far-boss": {
			ID: "bot-far-boss", Name: "BossBot", Model: "trex", Diet: domain.DietCarnivore,
			IsAI: true, IsBoss: true, X: 250, Z: 0, HP: 100, MaxHP: 100,
			AI: domain.AIControl{State: StateIdle, StateTimer: 10.0},
		},
		"bot-far-provoked": {
			ID: "bot-far-provoked", Name: "ProvokedBot", Model: "stego", Diet: domain.DietHerbivore,
			IsAI: true, X: 300, Z: 0, HP: 100, MaxHP: 100,
			AI: domain.AIControl{State: StateIdle, StateTimer: 10.0, ProvokedTimer: 5.0},
		},
		"bot-far-flee": {
			ID: "bot-far-flee", Name: "FleeBot", Model: "stego", Diet: domain.DietHerbivore,
			IsAI: true, X: 350, Z: 0, HP: 100, MaxHP: 100,
			AI: domain.AIControl{State: StateFlee, StateTimer: 10.0},
		},
	}

	foods := map[string]*domain.WorldFood{}
	const dt = 0.05

	farTicksStepped := 0
	prevFarTimer := entities["bot-far"].AI.StateTimer

	for tick := 0; tick < 8; tick++ {
		prevNear := entities["bot-near"].AI.StateTimer
		prevBoss := entities["bot-far-boss"].AI.StateTimer
		prevProvoked := entities["bot-far-provoked"].AI.StateTimer
		prevFlee := entities["bot-far-flee"].AI.StateTimer

		ctrl.Step(entities, foods, dt, nil)

		if math.Abs((prevNear-entities["bot-near"].AI.StateTimer)-dt) > 1e-9 {
			t.Fatalf("tick %d: expected near bot to step 20Hz (dt=%.3f), delta=%.6f", tick, dt, prevNear-entities["bot-near"].AI.StateTimer)
		}
		if math.Abs((prevBoss-entities["bot-far-boss"].AI.StateTimer)-dt) > 1e-9 {
			t.Fatalf("tick %d: expected far boss to step 20Hz", tick)
		}
		if math.Abs((prevProvoked-entities["bot-far-provoked"].AI.StateTimer)-dt) > 1e-9 {
			t.Fatalf("tick %d: expected far provoked bot to step 20Hz", tick)
		}
		if math.Abs((prevFlee-entities["bot-far-flee"].AI.StateTimer)-dt) > 1e-9 {
			t.Fatalf("tick %d: expected far flee bot to step 20Hz", tick)
		}

		if entities["bot-far"].AI.StateTimer != prevFarTimer {
			farTicksStepped++
			prevFarTimer = entities["bot-far"].AI.StateTimer
		}
	}

	if farTicksStepped != 2 {
		t.Fatalf("expected far passive bot to step 2 times in 8 ticks (5Hz), stepped %d times", farTicksStepped)
	}
	remainingAfterAccum := entities["bot-far"].AI.StateTimer - ctrl.lodAccumDt["bot-far"]
	if math.Abs(remainingAfterAccum-(10.0-8*dt)) > 1e-9 {
		t.Fatalf("expected far passive bot StateTimer - lodAccumDt = 9.60, got %.6f (StateTimer=%.6f, accum=%.6f)",
			remainingAfterAccum, entities["bot-far"].AI.StateTimer, ctrl.lodAccumDt["bot-far"])
	}

	// Verify dead/removed bots are swept from lodAccumDt without leaking.
	ctrl.lodAccumDt["removed-bot"] = 0.15
	ctrl.tickSeq = 63
	ctrl.Step(entities, foods, dt, nil) // tickSeq becomes 64 -> sweep runs
	if _, exists := ctrl.lodAccumDt["removed-bot"]; exists {
		t.Fatal("expected removed-bot to be swept from lodAccumDt")
	}
}
