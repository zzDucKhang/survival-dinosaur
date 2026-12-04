package engine

import (
	"encoding/json"
	"math"
	"sync"
	"testing"
	"time"

	"dino-server-v2/internal/config"
	"dino-server-v2/internal/protocol"
	"dino-server-v2/internal/store"
	"dino-server-v2/internal/world"
)

type mockBroadcaster struct {
	mu      sync.Mutex
	clients []string
	inbox   map[string][][]byte
}

func (m *mockBroadcaster) Broadcast(_ []byte) {}

func (m *mockBroadcaster) ClientCount() int {
	m.mu.Lock()
	defer m.mu.Unlock()
	return len(m.clients)
}

func (m *mockBroadcaster) ForEachClient(fn func(clientID string, send func([]byte))) {
	m.mu.Lock()
	ids := append([]string(nil), m.clients...)
	m.mu.Unlock()
	for _, id := range ids {
		cid := id
		fn(cid, func(b []byte) {
			m.mu.Lock()
			if m.inbox == nil {
				m.inbox = make(map[string][][]byte)
			}
			m.inbox[cid] = append(m.inbox[cid], append([]byte(nil), b...))
			m.mu.Unlock()
		})
	}
}

func TestInfiniteLifecycleRespawnAndAOIStepTick(t *testing.T) {
	cfg := config.ServerConfig{DefaultDay: 0.36}
	reg := config.LoadRegistry("")
	reg.World.InfiniteWorld = true
	wld := world.NewWorld(reg.World)
	st := store.NewMemoryStore(wld.CreateInitialPlants(), cfg.DefaultDay)
	eng := NewGameEngine(cfg, reg, wld, st, nil)

	eng.AddPlayer("p1", "RexOne", "trex")
	initMsg := eng.BuildClientInit("p1")
	if initMsg.Type != "INIT" || initMsg.Players["p1"] == nil {
		t.Fatalf("unexpected INIT: %+v", initMsg)
	}
	if len(initMsg.Foods) < 10 {
		t.Fatalf("expected dynamic initial plants in INIT for p1, got %d", len(initMsg.Foods))
	}

	farX, farZ := 700.0, 700.0
	for probe := 600.0; probe <= 2000.0; probe += 64.0 {
		if !wld.IsUnderWater(probe, probe) && wld.GetTerrainHeight(probe, probe) < 12.0 {
			farX, farZ = probe, probe
			break
		}
	}

	eng.store.Lock()
	eng.SpawnBotLocked("bot-prey", "Prey", "stego", 5, 5, 0, 0.8)
	eng.SpawnBotLocked("bot-far", "FarBot", "trex", farX-50, farZ-50, 0, 1.0)
	eng.HandleDeathLocked(eng.store.Entities["bot-prey"], eng.store.Entities["p1"], "RexOne", time.Now())
	if _, ok := eng.store.Entities["bot-prey"]; ok {
		eng.store.Unlock()
		t.Fatal("expected dead AI bot deleted in InfiniteWorld")
	}
	hasCarcass := false
	for _, f := range eng.store.Foods {
		if f.Type == "meat" {
			hasCarcass = true
			break
		}
	}
	eng.store.Unlock()
	if !hasCarcass {
		t.Fatal("expected carcass left behind after AI bot death")
	}

	eng.AddPlayer("p2", "FarPlayer", "trex")
	eng.store.Lock()
	p2 := eng.store.Entities["p2"]
	p2.X = farX
	p2.Z = farZ
	p2.IsDead = true
	eng.store.Unlock()

	eng.RespawnPlayer("p2")
	eng.store.RLock()
	respawnDist := math.Hypot(eng.store.Entities["p2"].X-farX, eng.store.Entities["p2"].Z-farZ)
	isWater := eng.world.IsUnderWater(eng.store.Entities["p2"].X, eng.store.Entities["p2"].Z)
	eng.store.RUnlock()
	if isWater {
		t.Fatal("expected respawn on dry land")
	}
	if respawnDist > 160.0 {
		t.Fatalf("expected respawn near death anchor, got dist=%.2f", respawnDist)
	}

	hub := &mockBroadcaster{clients: []string{"p1", "p2"}}
	eng.stepTick(hub, 0.05)

	if len(hub.inbox["p1"]) != 1 || len(hub.inbox["p2"]) != 1 {
		t.Fatalf("expected 1 SYNC per client, got p1=%d p2=%d", len(hub.inbox["p1"]), len(hub.inbox["p2"]))
	}

	var syncP1, syncP2 protocol.OutboundMessage
	if err := json.Unmarshal(hub.inbox["p1"][0], &syncP1); err != nil {
		t.Fatal(err)
	}
	if err := json.Unmarshal(hub.inbox["p2"][0], &syncP2); err != nil {
		t.Fatal(err)
	}
	if syncP1.Players["bot-far"] != nil {
		t.Fatal("expected p1 AOI to exclude bot-far")
	}
	if syncP2.Players["bot-far"] == nil {
		t.Fatalf("expected p2 AOI near (%.1f,%.1f) to include bot-far", farX, farZ)
	}
	if syncP1.Players["p2"] == nil || syncP2.Players["p1"] == nil {
		t.Fatal("expected both human players always visible in Players")
	}
}
