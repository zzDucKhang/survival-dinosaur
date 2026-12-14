package engine

import (
	"encoding/binary"
	"encoding/json"
	"fmt"
	"math"
	"sync"
	"testing"
	"time"

	"dino-server-v2/internal/config"
	"dino-server-v2/internal/protocol"
	"dino-server-v2/internal/store"
	"dino-server-v2/internal/world"
)

func decodeSyncPacketForTest(t *testing.T, raw []byte) protocol.OutboundMessage {
	t.Helper()
	if len(raw) > 0 && raw[0] == '{' {
		var msg protocol.OutboundMessage
		if err := json.Unmarshal(raw, &msg); err != nil {
			t.Fatal(err)
		}
		return msg
	}
	if len(raw) < 9 || raw[0] != protocol.BinOpcodeSync {
		t.Fatalf("unexpected sync packet header: len=%d", len(raw))
	}
	flags := raw[1]
	entityCount := int(binary.LittleEndian.Uint16(raw[7:9]))
	off := 9
	if flags&protocol.BinSyncFlagHasSelfVitals != 0 {
		off += 58
	}
	shortMap := make(map[uint32]string)
	if flags&protocol.BinSyncFlagHasMappings != 0 {
		metaCount := int(binary.LittleEndian.Uint16(raw[off : off+2]))
		off += 2
		readShortStr := func() string {
			n := int(raw[off])
			off++
			s := string(raw[off : off+n])
			off += n
			return s
		}
		for i := 0; i < metaCount; i++ {
			sid := binary.LittleEndian.Uint32(raw[off : off+4])
			off += 4
			id := readShortStr()
			_ = readShortStr() // name
			_ = readShortStr() // model
			off++              // dietId
			_ = readShortStr() // skinId
			_ = readShortStr() // mutations
			shortMap[sid] = id
		}
	}
	players := make(map[string]json.RawMessage, entityCount)
	for i := 0; i < entityCount; i++ {
		sid := binary.LittleEndian.Uint32(raw[off : off+4])
		off += 26
		if id, ok := shortMap[sid]; ok {
			players[id] = json.RawMessage(`{}`)
		}
	}
	var msg protocol.OutboundMessage
	if flags&protocol.BinSyncFlagHasAux != 0 && off+4 <= len(raw) {
		jsonLen := int(binary.LittleEndian.Uint32(raw[off : off+4]))
		off += 4
		if err := json.Unmarshal(raw[off:off+jsonLen], &msg); err != nil {
			t.Fatal(err)
		}
	}
	if msg.Players == nil {
		msg.Players = players
	} else {
		for id, v := range players {
			if _, exists := msg.Players[id]; !exists {
				msg.Players[id] = v
			}
		}
	}
	return msg
}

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

	syncP1 := decodeSyncPacketForTest(t, hub.inbox["p1"][0])
	syncP2 := decodeSyncPacketForTest(t, hub.inbox["p2"][0])
	if syncP1.Players["bot-far"] != nil {
		t.Fatal("expected p1 AOI to exclude bot-far")
	}
	if syncP2.Players["bot-far"] == nil {
		t.Fatalf("expected p2 AOI near (%.1f,%.1f) to include bot-far", farX, farZ)
	}
	if syncP1.Players["p2"] != nil || syncP2.Players["p1"] != nil {
		t.Fatal("expected distant non-pack humans excluded from AOI Players")
	}
	if len(syncP1.Roster) == 0 || len(syncP2.Roster) == 0 {
		t.Fatal("expected shared Roster in initial tick SYNC")
	}
}

func TestStepTick200Players(t *testing.T) {
	cfg := config.ServerConfig{DefaultDay: 0.36}
	reg := config.LoadRegistry("")
	reg.World.InfiniteWorld = true
	wld := world.NewWorld(reg.World)
	st := store.NewMemoryStore(wld.CreateInitialPlants(), cfg.DefaultDay)
	eng := NewGameEngine(cfg, reg, wld, st, nil)

	const numPlayers = 200
	hub := &mockBroadcaster{clients: make([]string, 0, numPlayers)}
	for i := 0; i < numPlayers; i++ {
		id := fmt.Sprintf("stress-p-%d", i)
		eng.AddPlayer(id, fmt.Sprintf("Dino%d", i), "trex")
		eng.store.Lock()
		// Spread players across the infinite map so AOI culling is realistic
		eng.store.Entities[id].X = float64((i % 20) * 180)
		eng.store.Entities[id].Z = float64((i / 20) * 180)
		eng.store.Unlock()
		hub.clients = append(hub.clients, id)
	}
	eng.store.Lock()
	for i := 0; i < 60; i++ {
		eng.SpawnBotLocked(fmt.Sprintf("stress-bot-%d", i), "Bot", "stego", float64((i%12)*220), float64((i/12)*220), 0, 0.9)
	}
	eng.store.Unlock()

	start := time.Now()
	eng.stepTick(hub, 0.05)
	elapsed := time.Since(start)

	if len(hub.inbox) != numPlayers {
		t.Fatalf("expected %d clients synced, got %d", numPlayers, len(hub.inbox))
	}
	sample := decodeSyncPacketForTest(t, hub.inbox["stress-p-0"][0])
	if len(sample.Players) >= 40 {
		t.Fatalf("expected AOI culling to keep local Players compact, got %d", len(sample.Players))
	}
	if len(sample.Roster) == 0 {
		t.Fatal("expected Roster populated on tick 1")
	}
	t.Logf("200 players + 60 bots stepTick completed in %v (sample local Players=%d, rosterBytes=%d)", elapsed, len(sample.Players), len(sample.Roster))
}

func BenchmarkStepTick200Players(b *testing.B) {
	cfg := config.ServerConfig{DefaultDay: 0.36}
	reg := config.LoadRegistry("")
	reg.World.InfiniteWorld = true
	wld := world.NewWorld(reg.World)
	st := store.NewMemoryStore(wld.CreateInitialPlants(), cfg.DefaultDay)
	eng := NewGameEngine(cfg, reg, wld, st, nil)

	const numPlayers = 200
	hub := &mockBroadcaster{clients: make([]string, 0, numPlayers)}
	for i := 0; i < numPlayers; i++ {
		id := fmt.Sprintf("bench-p-%d", i)
		eng.AddPlayer(id, fmt.Sprintf("Dino%d", i), "trex")
		eng.store.Lock()
		eng.store.Entities[id].X = float64((i % 20) * 180)
		eng.store.Entities[id].Z = float64((i / 20) * 180)
		eng.store.Unlock()
		hub.clients = append(hub.clients, id)
	}
	eng.store.Lock()
	for i := 0; i < 60; i++ {
		eng.SpawnBotLocked(fmt.Sprintf("bench-bot-%d", i), "Bot", "stego", float64((i%12)*220), float64((i/12)*220), 0, 0.9)
	}
	eng.store.Unlock()

	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		hub.mu.Lock()
		hub.inbox = nil
		hub.mu.Unlock()
		eng.stepTick(hub, 0.05)
	}
}
