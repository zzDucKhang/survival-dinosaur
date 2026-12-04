package transport

import (
	"encoding/json"
	"testing"

	"dino-server-v2/internal/config"
	"dino-server-v2/internal/domain"
	"dino-server-v2/internal/engine"
	"dino-server-v2/internal/protocol"
	"dino-server-v2/internal/store"
	"dino-server-v2/internal/world"
)

func TestRouterJoinInitIncludesWorldSeed(t *testing.T) {
	cfg := config.ServerConfig{DefaultDay: 0.36}
	reg := &config.Registry{
		Species: map[string]domain.SpeciesSpec{
			"trex": {ID: "trex", Name: "T-Rex", Diet: domain.DietCarnivore, BaseMaxHP: 150},
		},
		DefaultSpec: domain.SpeciesSpec{ID: "trex", Name: "T-Rex", Diet: domain.DietCarnivore, BaseMaxHP: 150},
		World: domain.WorldConfig{
			WorldSeed:     4242424242,
			ChunkSize:     64.0,
			InfiniteWorld: true,
			WaterLevel:    -0.35,
		},
	}
	wld := world.NewWorld(reg.World)
	st := store.NewMemoryStore(nil, cfg.DefaultDay)
	eng := engine.NewGameEngine(cfg, reg, wld, st, nil)
	router := NewWSRouter(eng)

	clientName := ""
	var sent []byte
	joinMsg, err := json.Marshal(map[string]any{
		"type":    "JOIN",
		"payload": map[string]string{"name": "Tester", "model": "trex"},
	})
	if err != nil {
		t.Fatal(err)
	}

	router.HandleMessage(
		"cli-1",
		func(n string) { clientName = n },
		func() string { return clientName },
		func(b []byte) bool {
			sent = append([]byte(nil), b...)
			return true
		},
		joinMsg,
	)
	if clientName != "Tester" {
		t.Fatalf("expected setName Tester, got %q", clientName)
	}

	var out protocol.OutboundMessage
	if err := json.Unmarshal(sent, &out); err != nil {
		t.Fatalf("invalid INIT json: %v", err)
	}
	if out.Type != "INIT" || out.WorldSeed != 4242424242 {
		t.Fatalf("expected INIT with WorldSeed=4242424242, got type=%q worldSeed=%d", out.Type, out.WorldSeed)
	}
}
