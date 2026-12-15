package engine

import (
	"bytes"
	"context"
	"fmt"
	"log"
	"runtime"
	"strings"
	"sync"
	"sync/atomic"
	"time"

	"dino-server-v2/internal/config"
	"dino-server-v2/internal/domain"
	"dino-server-v2/internal/protocol"
	"dino-server-v2/internal/store"
	"dino-server-v2/internal/world"
)

type Broadcaster interface {
	Broadcast(msg []byte)
	ForEachClient(fn func(clientID string, send func([]byte)))
	ClientCount() int
}

type SyncBroadcaster interface {
	Broadcaster
	ForEachSyncClient(fn func(clientID string, queueLen func() int, send func([]byte)))
}

type DeathCallback func(target, attacker *domain.Entity, cause string, now time.Time)

type BotController interface {
	SpawnInitial(spawnFn func(id, name, model string, x, z, rot, growth float64))
	Step(
		entities map[string]*domain.Entity,
		foods map[string]*domain.WorldFood,
		dt float64,
		onDeath DeathCallback,
	) []domain.CombatEvent
}

type AITuningSetter interface {
	SetTuning(botVsBot bool, aggroScale, fleeHpRatio, separationForce float64)
}

type WildNestController interface {
	StepWildNests(
		entities map[string]*domain.Entity,
		wildNests map[string]*domain.WildNest,
		dt float64,
	) bool
}

type SharedEntityGridSetter interface {
	SetEntityGrid(grid *store.SpatialGrid[*domain.Entity])
}

var syncBufPool = sync.Pool{
	New: func() any {
		return bytes.NewBuffer(make([]byte, 0, 4096))
	},
}

func encodeAndSendSync(item *queuedClientSync) {
	hasPriority := len(item.msg.Events) > 0 || len(item.msg.Chats) > 0
	if !hasPriority && item.queueLen != nil && item.queueLen() > 4 {
		return
	}
	buf := syncBufPool.Get().(*bytes.Buffer)
	buf.Reset()
	err := protocol.EncodeOutboundMessage(buf, item.msg)
	if err != nil {
		syncBufPool.Put(buf)
		return
	}
	raw := buf.Bytes()
	if n := len(raw); n > 0 && raw[n-1] == '\n' {
		raw = raw[:n-1]
	}
	payload := make([]byte, len(raw))
	copy(payload, raw)
	syncBufPool.Put(buf)
	item.send(payload)
}

func (e *GameEngine) SetProfileStore(ps *store.ProfileStore) {
	e.profiles = ps
}

func (e *GameEngine) SetAITuning(botVsBot bool, aggroScale, fleeHpRatio, separationForce float64) {
	if setter, ok := e.bots.(AITuningSetter); ok {
		setter.SetTuning(botVsBot, aggroScale, fleeHpRatio, separationForce)
	}
}

type GameEngine struct {
	cfg             config.ServerConfig
	reg             *config.Registry
	world           *world.World
	store           *store.MemoryStore
	profiles        *store.ProfileStore
	bots            BotController
	plantRegenAccum float64
	plantSpawnAccum float64
	nestMatAccum    float64
	bossTimerLeft   float64
	bossDespawnAt   int64
	bossDamagers    map[string]int64
	relicTimerLeft  float64
	relicDespawnAt  int64
	wasNightTime             bool
	bloodMoonRolledThisNight bool
	plantSeq                 uint64
	tickCount       uint64
}

func NewGameEngine(
	cfg config.ServerConfig,
	reg *config.Registry,
	wld *world.World,
	st *store.MemoryStore,
	bots BotController,
) *GameEngine {
	eng := &GameEngine{
		cfg:   cfg,
		reg:   reg,
		world: wld,
		store: st,
		bots:  bots,
	}
	if bots != nil {
		st.Lock()
		bots.SpawnInitial(eng.SpawnBotLocked)
		st.Unlock()
	}
	return eng
}

func (e *GameEngine) BuildClientInit(viewerID string) protocol.OutboundMessage {
	e.store.Lock()
	defer e.store.Unlock()
	return e.buildClientInitLocked(viewerID)
}

func (e *GameEngine) buildClientInitLocked(viewerID string) protocol.OutboundMessage {
	msg := e.store.BuildClientSyncLocked(viewerID, true)
	msg.Type = "INIT"
	msg.ID = viewerID
	msg.WorldSeed = e.world.WorldSeed()
	msg.Events = nil
	msg.Chats = nil
	return msg
}

func (e *GameEngine) GetFullSnapshot() (
	map[string]*protocol.PlayerDTO,
	map[string]*protocol.WorldFoodDTO,
	[]protocol.BloodTrailDTO,
	float64,
	string,
) {
	return e.store.GetFullSnapshot()
}

func (e *GameEngine) StatusSummary() (entitiesCount, foodsCount int, worldTime float64, weather string) {
	return e.store.StatusSummary()
}

func (e *GameEngine) WorldSeed() uint64 {
	return e.world.WorldSeed()
}

func (e *GameEngine) AddChatMessage(sender, text string, isSystem bool) {
	trimmed := strings.TrimSpace(text)
	if trimmed == "" {
		return
	}
	if runes := []rune(trimmed); len(runes) > 140 {
		trimmed = string(runes[:140])
	}
	e.store.Lock()
	defer e.store.Unlock()
	e.store.AppendChatLocked(domain.ChatMessage{
		ID:        fmt.Sprintf("chat-%d", time.Now().UnixNano()),
		Sender:    sender,
		Text:      trimmed,
		IsSystem:  isSystem,
		Timestamp: time.Now().UnixMilli(),
	})
}

func (e *GameEngine) Start(ctx context.Context, hub Broadcaster) {
	tickRate := e.cfg.TickRate
	if tickRate <= 0 {
		tickRate = 50 * time.Millisecond
	}
	ticker := time.NewTicker(tickRate)
	lastTime := time.Now()
	log.Printf("[Engine] Loop started at %v/tick (Weather + Skills + BoneBreak + Pack + BloodTrails)", tickRate)

	go func() {
		defer ticker.Stop()
		for {
			select {
			case <-ctx.Done():
				log.Println("[Engine] Loop stopped gracefully")
				return
			case <-ticker.C:
				now := time.Now()
				dt := now.Sub(lastTime).Seconds()
				lastTime = now
				if dt > 0.15 {
					dt = 0.15
				}
				e.stepTick(hub, dt)
			}
		}
	}()
}

type clientSyncTarget struct {
	id       string
	queueLen func() int
	send     func([]byte)
}

type queuedClientSync struct {
	queueLen func() int
	send     func([]byte)
	msg      protocol.OutboundMessage
}

func (e *GameEngine) stepTick(hub Broadcaster, dt float64) {
	e.tickCount++

	var targets []clientSyncTarget
	if hub.ClientCount() > 0 {
		targets = make([]clientSyncTarget, 0, hub.ClientCount())
		if sb, ok := hub.(SyncBroadcaster); ok {
			sb.ForEachSyncClient(func(clientID string, queueLen func() int, send func([]byte)) {
				targets = append(targets, clientSyncTarget{id: clientID, queueLen: queueLen, send: send})
			})
		} else {
			hub.ForEachClient(func(clientID string, send func([]byte)) {
				targets = append(targets, clientSyncTarget{id: clientID, send: send})
			})
		}
	}

	e.store.Lock()
	e.store.WorldTime += dt / 600.0
	if e.store.WorldTime >= 1.0 {
		e.store.WorldTime -= 1.0
	}

	e.stepWeatherLocked(dt)
	e.stepWorldEventsLocked(dt)
	e.stepSurvivalLocked(dt)
	e.stepNestsLocked(dt)

	if e.bots != nil {
		if wnCtrl, ok := e.bots.(WildNestController); ok {
			if wnCtrl.StepWildNests(e.store.Entities, e.store.WildNests, dt) {
				e.store.NestsDirty = true
			}
		}
		if gridSetter, ok := e.bots.(SharedEntityGridSetter); ok {
			e.store.RebuildEntityGridLocked()
			gridSetter.SetEntityGrid(e.store.EntityGrid())
		}
		aiEvents := e.bots.Step(e.store.Entities, e.store.Foods, dt, e.HandleDeathLocked)
		for _, ev := range aiEvents {
			e.store.AppendCombatEventLocked(ev)
		}
	}

	if len(targets) == 0 {
		e.store.ClearPendingTickBuffersLocked()
		e.store.Unlock()
		return
	}

	forceAux := e.tickCount%100 == 0
	e.store.CommitAuxVersionsLocked()
	targetIDs := make([]string, len(targets))
	for i, t := range targets {
		targetIDs[i] = t.id
	}
	e.store.PrepareClientSyncLocked(targetIDs, forceAux)
	e.store.Unlock()

	e.store.RLock()
	sendBinarySync := func(t clientSyncTarget) {
		if t.queueLen != nil && t.queueLen() >= 32 {
			return
		}
		buf := syncBufPool.Get().(*bytes.Buffer)
		buf.Reset()
		err := e.store.BuildClientSyncBinary(buf, t.id, forceAux)
		if err == nil && buf.Len() > 0 {
			payload := make([]byte, buf.Len())
			copy(payload, buf.Bytes())
			syncBufPool.Put(buf)
			t.send(payload)
			return
		}
		syncBufPool.Put(buf)
	}

	if len(targets) < 8 {
		for _, t := range targets {
			sendBinarySync(t)
		}
	} else {
		workers := runtime.GOMAXPROCS(0)
		if workers < 2 {
			workers = 2
		}
		if workers > len(targets) {
			workers = len(targets)
		}
		var nextIdx atomic.Int64
		var wg sync.WaitGroup
		wg.Add(workers)
		for w := 0; w < workers; w++ {
			go func() {
				defer wg.Done()
				for {
					i := int(nextIdx.Add(1) - 1)
					if i >= len(targets) {
						return
					}
					sendBinarySync(targets[i])
				}
			}()
		}
		wg.Wait()
	}
	e.store.RUnlock()

	e.store.Lock()
	e.store.ClearPendingTickBuffersLocked()
	e.store.Unlock()
}