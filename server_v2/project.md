# Project Dump

**Root:** `C:\Programing\Game\KhungLong\server_v2`

**Generated:** 2026-11-30 23:09:17.366202

**Files:** 27 | **Total size:** 89,192 bytes

---

### File: `cmd\server\main.go` | Size: 2604 bytes | Ext: `.go` | Mod: 2026-11-26 23:23:45
```go
package main
import (
	"context"
	"errors"
	"fmt"
	"log"
	"net"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"
	"dino-server-v2/internal/ai"
	"dino-server-v2/internal/config"
	"dino-server-v2/internal/engine"
	"dino-server-v2/internal/store"
	"dino-server-v2/internal/transport"
	"dino-server-v2/internal/world"
)
func getLocalLANIPs() []string {
	var ips []string
	addrs, err := net.InterfaceAddrs()
	if err != nil {
		return ips
	}
	for _, addr := range addrs {
		if ipNet, ok := addr.(*net.IPNet); ok && !ipNet.IP.IsLoopback() {
			if ip4 := ipNet.IP.To4(); ip4 != nil {
				ips = append(ips, ip4.String())
			}
		}
	}
	return ips
}
func main() {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	cfg := config.LoadServerConfig()
	reg := config.LoadRegistry(cfg.SharedDir)
	wld := world.NewWorld(reg.World)
	memStore := store.NewMemoryStore(wld.CreateInitialPlants(), cfg.DefaultDay)
	botCtrl := ai.NewController(reg, wld)
	gameEngine := engine.NewGameEngine(cfg, reg, wld, memStore, botCtrl)
	router := transport.NewWSRouter(gameEngine)
	hub := transport.NewHub(router)
	go hub.Run(ctx)
	gameEngine.Start(ctx, hub)
	mux := http.NewServeMux()
	mux.HandleFunc("/ws", func(w http.ResponseWriter, r *http.Request) {
		transport.ServeWs(hub, w, r)
	})
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		entitiesCount, foodsCount, worldTime, weather := gameEngine.StatusSummary()
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Access-Control-Allow-Origin", "*")
		fmt.Fprintf(
			w,
			`{"status":"ok","name":"Dino Isle Server v2","onlineClients":%d,"entitiesCount":%d,"foodsCount":%d,"worldTime":%.2f,"weather":"%s"}`,
			hub.ClientCount(),
			entitiesCount,
			foodsCount,
			worldTime,
			weather,
		)
	})
	srv := &http.Server{
		Addr:              cfg.Port,
		Handler:           mux,
		ReadHeaderTimeout: 5 * time.Second,
	}
	go func() {
		log.Printf("🦖 [DINO ISLE SERVER v2] Local: http://localhost%s\n", cfg.Port)
		for _, ip := range getLocalLANIPs() {
			log.Printf("🌐 [LAN MULTIPLAYER] Máy khác cùng Wi-Fi mở link: http://%s:5173\n", ip)
		}
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatalf("Fatal server error: %v", err)
		}
	}()
	<-ctx.Done()
	log.Println("[Main] Đang tắt server an toàn...")
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	_ = srv.Shutdown(shutdownCtx)
}
```

### File: `go.mod` | Size: 76 bytes | Ext: `.mod` | Mod: 2026-11-26 23:24:28
```mod
module dino-server-v2
go 1.22
require github.com/gorilla/websocket v1.5.3
```

### File: `internal\ai\bot_spawner.go` | Size: 1380 bytes | Ext: `.go` | Mod: 2026-11-26 23:22:32
```go
package ai
type botSpawnDef struct {
	id     string
	name   string
	model  string
	x      float64
	z      float64
	rot    float64
	growth float64
}
var initialBotRoster = []botSpawnDef{
	// 6 Bot Ăn Thịt
	{"bot-baby-rex", "Baby Rex [Nhỏ]", "tyranno", 26, 22, 0.4, 0.38},
	{"bot-juvie-hunter", "Juvie Stalker", "t-rex", -36, 30, 1.2, 0.58},
	{"bot-adult-vicious", "Vicious Hunter", "dino_hunter_deadly_shores_vicious", 95, -25, -0.7, 0.92},
	{"bot-apex-rex", "Gorgon-Rex [Khổng Lồ]", "trex", -75, -65, 1.5, 1.32},
	{"bot-roam-tyranno", "Swift Tyranno", "tyranno", 145, 95, 2.2, 0.78},
	{"bot-valley-rex", "Valley Tyrant", "trex", -155, -105, -1.1, 1.15},
	// 6 Bot Ăn Cỏ
	{"bot-baby-tricera", "Baby Tricera [Nhỏ]", "tricera", -24, -22, 0.8, 0.40},
	{"bot-juvie-stego", "Young Stego", "stego", 42, 48, -0.5, 0.65},
	{"bot-adult-stego", "Stego-Guardian", "stego", -95, 95, 1.9, 1.02},
	{"bot-adult-tricera", "Tricera-Bull", "tricera", 125, -125, 2.4, 1.08},
	{"bot-baby-mammoth", "Calf Mammoth [Nhỏ]", "mammoth", -55, 65, 0.2, 0.48},
	{"bot-titan-mammoth", "Titan Mammoth [Khổng Lồ]", "mammoth", -135, 165, -2.0, 1.30},
}
func (c *Controller) SpawnInitial(spawnFn func(id, name, model string, x, z, rot, growth float64)) {
	for _, b := range initialBotRoster {
		spawnFn(b.id, b.name, b.model, b.x, b.z, b.rot, b.growth)
	}
}
```

### File: `internal\ai\fsm.go` | Size: 8315 bytes | Ext: `.go` | Mod: 2026-11-30 01:12:35
```go
package ai
import (
	"fmt"
	"math"
	"math/rand"
	"time"
	"dino-server-v2/internal/config"
	"dino-server-v2/internal/domain"
	"dino-server-v2/internal/engine"
	"dino-server-v2/internal/world"
)
const (
	StateIdle   = "IDLE"
	StateWander = "WANDER"
	StateGraze  = "GRAZE"
	StateChase  = "CHASE"
	StateAttack = "ATTACK"
	StateFlee   = "FLEE"
)
type Controller struct {
	reg   *config.Registry
	world *world.World
}
func NewController(reg *config.Registry, wld *world.World) *Controller {
	return &Controller{
		reg:   reg,
		world: wld,
	}
}
func (c *Controller) Step(
	entities map[string]*domain.Entity,
	foods map[string]*domain.WorldFood,
	dt float64,
	onDeath engine.DeathCallback,
) []domain.CombatEvent {
	var events []domain.CombatEvent
	now := time.Now()
	humans := make([]*domain.Entity, 0, 8)
	for _, e := range entities {
		if !e.IsAI {
			humans = append(humans, e)
		}
	}
	for _, bot := range entities {
		if !bot.IsAI {
			continue
		}
		if bot.AI.State == "" {
			bot.AI.State = StateWander
			c.pickRandomWaypoint(bot)
		}
		if bot.MaxHP <= 0 {
			bot.MaxHP = 120
			bot.HP = 120
		}
		spec := c.reg.GetSpecies(bot.Model)
		bot.AI.StateTimer -= dt
		if bot.AI.ProvokedTimer > 0 {
			bot.AI.ProvokedTimer -= dt
			if bot.AI.ProvokedTimer <= 0 {
				bot.AI.ProvokedByID = ""
			}
		}
		nearestPlayer, nearestDist := findNearestHuman(bot, humans)
		c.evaluateTransitions(bot, spec, entities, nearestPlayer, nearestDist)
		if evt := c.executeState(bot, spec, entities, foods, nearestPlayer, dt, now, onDeath); evt != nil {
			events = append(events, *evt)
		}
		// Bot tự hồi +5 HP/s sau 30s ngoài giao chiến khi không truy đuổi
		if (bot.AI.State == StateIdle || bot.AI.State == StateWander || bot.AI.State == StateGraze) &&
			bot.HP < bot.MaxHP &&
			(bot.Timers.LastCombat.IsZero() || now.Sub(bot.Timers.LastCombat).Seconds() >= engine.OutOfCombatSeconds) {
			bot.Timers.RegenTickAccum += dt
			if bot.Timers.RegenTickAccum >= 1.0 {
				bot.Timers.RegenTickAccum -= 1.0
				bot.HP = int(math.Min(float64(bot.MaxHP), float64(bot.HP+engine.OutOfCombatHealPS)))
			}
		} else {
			bot.Timers.RegenTickAccum = 0
		}
	}
	return events
}
func (c *Controller) evaluateTransitions(
	bot *domain.Entity,
	spec domain.SpeciesSpec,
	entities map[string]*domain.Entity,
	nearestPlayer *domain.Entity,
	nearestDist float64,
) {
	hpRatio := float64(bot.HP) / float64(bot.MaxHP)
	isBaby := bot.Growth < 0.50
	if (hpRatio < 0.25 || (isBaby && nearestPlayer != nil && nearestPlayer.Growth > bot.Growth+0.2)) &&
		nearestPlayer != nil && nearestDist < 28.0 {
		if bot.AI.State != StateFlee {
			bot.AI.State = StateFlee
			bot.AI.StateTimer = 5.0
		}
		return
	}
	if bot.Diet == domain.DietHerbivore {
		if bot.AI.ProvokedByID != "" {
			if aggressor, ok := entities[bot.AI.ProvokedByID]; ok && !aggressor.IsDead {
				d := math.Hypot(aggressor.X-bot.X, aggressor.Z-bot.Z)
				if d <= 7.2 {
					bot.AI.State = StateAttack
					bot.AI.TargetPlayerID = aggressor.ID
				} else if d <= 28.0 {
					bot.AI.State = StateChase
					bot.AI.TargetPlayerID = aggressor.ID
				} else {
					bot.AI.ProvokedByID = ""
					bot.AI.TargetPlayerID = ""
					bot.AI.State = StateWander
					c.pickRandomWaypoint(bot)
				}
			} else {
				bot.AI.ProvokedByID = ""
				bot.AI.TargetPlayerID = ""
				bot.AI.State = StateWander
			}
		} else if bot.AI.State == StateChase || bot.AI.State == StateAttack {
			bot.AI.TargetPlayerID = ""
			bot.AI.State = StateWander
			c.pickRandomWaypoint(bot)
		}
		return
	}
	if bot.AI.State == StateFlee {
		return
	}
	aggroRange := spec.Bot.AggroRange
	if nearestPlayer != nil && nearestPlayer.IsCrouching {
		aggroRange *= 0.5
	}
	biteRange := 6.0 + bot.Growth*1.2
	if nearestPlayer != nil && nearestDist <= biteRange {
		bot.AI.State = StateAttack
		bot.AI.TargetPlayerID = nearestPlayer.ID
	} else if nearestPlayer != nil && nearestDist <= aggroRange {
		bot.AI.State = StateChase
		bot.AI.TargetPlayerID = nearestPlayer.ID
	} else if bot.AI.State == StateChase || bot.AI.State == StateAttack {
		bot.AI.TargetPlayerID = ""
		bot.AI.State = StateWander
		c.pickRandomWaypoint(bot)
	}
}
func (c *Controller) executeState(
	bot *domain.Entity,
	spec domain.SpeciesSpec,
	entities map[string]*domain.Entity,
	foods map[string]*domain.WorldFood,
	nearestPlayer *domain.Entity,
	dt float64,
	now time.Time,
	onDeath engine.DeathCallback,
) *domain.CombatEvent {
	switch bot.AI.State {
	case StateIdle:
		bot.AnimState = "idle"
		bot.Rotation += math.Sin(float64(now.UnixMilli())*0.001) * 0.2 * dt
		if bot.AI.StateTimer <= 0 {
			desiredFood := "plant"
			if bot.Diet == domain.DietCarnivore {
				desiredFood = "meat"
			}
			if rand.Float64() < 0.45 {
				if foodNode := findNearestFood(bot, foods, desiredFood); foodNode != nil {
					bot.AI.TargetX = foodNode.X + (rand.Float64()-0.5)*3.5
					bot.AI.TargetZ = foodNode.Z + (rand.Float64()-0.5)*3.5
					bot.AI.StateTimer = 14.0
					bot.AI.State = StateGraze
					return nil
				}
			}
			bot.AI.State = StateWander
			c.pickRandomWaypoint(bot)
		}
	case StateGraze:
		dx, dz := bot.AI.TargetX-bot.X, bot.AI.TargetZ-bot.Z
		if dx*dx+dz*dz < 12.25 || bot.AI.StateTimer <= 0 {
			bot.AI.State = StateIdle
			bot.AI.StateTimer = 3.0 + rand.Float64()*3.0
			bot.AnimState = "idle"
			if bot.HP < bot.MaxHP {
				bot.HP = int(math.Min(float64(bot.MaxHP), float64(bot.HP+15)))
			}
		} else {
			c.steerAndMove(bot, bot.AI.TargetX, bot.AI.TargetZ, 4.6, 2.0, dt)
			bot.AnimState = "walk"
		}
	case StateWander:
		dx, dz := bot.AI.TargetX-bot.X, bot.AI.TargetZ-bot.Z
		if dx*dx+dz*dz < 20.25 || bot.AI.StateTimer <= 0 {
			bot.AI.State = StateIdle
			bot.AI.StateTimer = 2.0 + rand.Float64()*3.0
			bot.AnimState = "idle"
		} else {
			c.steerAndMove(bot, bot.AI.TargetX, bot.AI.TargetZ, spec.Bot.WalkSpeed, 2.1, dt)
			bot.AnimState = "walk"
		}
	case StateChase:
		target, ok := entities[bot.AI.TargetPlayerID]
		if !ok || target.IsDead {
			bot.AI.TargetPlayerID = ""
			bot.AI.State = StateWander
			c.pickRandomWaypoint(bot)
			return nil
		}
		c.steerAndMove(bot, target.X, target.Z, spec.Bot.SprintSpeed, 3.5, dt)
		bot.AnimState = "run"
	case StateAttack:
		target, ok := entities[bot.AI.TargetPlayerID]
		if !ok || target.IsDead {
			bot.AI.TargetPlayerID = ""
			bot.AI.State = StateWander
			c.pickRandomWaypoint(bot)
			return nil
		}
		desiredYaw := math.Atan2(target.X-bot.X, target.Z-bot.Z)
		bot.Rotation = lerpAngle(bot.Rotation, desiredYaw, math.Min(1.0, dt*5.0))
		const cooldown = 1650 * time.Millisecond
		if now.Sub(bot.Timers.LastAttack) >= cooldown {
			bot.Timers.LastAttack = now
			bot.AnimState = "bite"
			dmgFloat := spec.Bot.BaseDamage * (0.55 + 0.55*bot.Growth)
			if target.IsResting {
				dmgFloat *= 1.4
			}
			dmg := int(math.Round(dmgFloat))
			hitX, hitY, hitZ := target.X, target.Y, target.Z
			target.Timers.LastCombat = now
			target.CombatTimerLeft = engine.OutOfCombatSeconds
			bot.Timers.LastCombat = now
			target.HP -= dmg
			if bot.Diet == domain.DietCarnivore {
				target.BleedTimer = math.Max(target.BleedTimer, 5.0)
			}
			isKill := false
			if target.HP <= 0 {
				isKill = true
				if onDeath != nil {
					onDeath(target, bot, bot.Name, now)
				}
				bot.AI.TargetPlayerID = ""
				bot.AI.State = StateWander
				c.pickRandomWaypoint(bot)
			}
			return &domain.CombatEvent{
				ID:         fmt.Sprintf("evt-%d-%s", now.UnixNano(), bot.ID),
				AttackerID: bot.ID,
				TargetID:   target.ID,
				Damage:     dmg,
				TargetHP:   target.HP,
				IsKill:     isKill,
				AttackType: "bite",
				X:          hitX,
				Y:          hitY + 2.8,
				Z:          hitZ,
			}
		} else if now.Sub(bot.Timers.LastAttack) > 550*time.Millisecond {
			bot.AnimState = "idle"
		}
	case StateFlee:
		if nearestPlayer != nil {
			awayX := bot.X + (bot.X - nearestPlayer.X)
			awayZ := bot.Z + (bot.Z - nearestPlayer.Z)
			c.steerAndMove(bot, awayX, awayZ, 11.2, 4.0, dt)
			bot.AnimState = "run"
		}
		if bot.AI.StateTimer <= 0 {
			bot.AI.State = StateWander
			c.pickRandomWaypoint(bot)
		}
	}
	return nil
}
```

### File: `internal\ai\perception.go` | Size: 962 bytes | Ext: `.go` | Mod: 2026-11-29 23:35:59
```go
package ai
import (
	"math"
	"dino-server-v2/internal/domain"
)
func findNearestHuman(bot *domain.Entity, humans []*domain.Entity) (*domain.Entity, float64) {
	var closest *domain.Entity
	minDistSq := math.MaxFloat64
	for _, p := range humans {
		if p.IsDead {
			continue
		}
		dx := p.X - bot.X
		dz := p.Z - bot.Z
		dSq := dx*dx + dz*dz
		if dSq < minDistSq {
			minDistSq = dSq
			closest = p
		}
	}
	if closest == nil {
		return nil, math.MaxFloat64
	}
	return closest, math.Sqrt(minDistSq)
}
func findNearestFood(
	bot *domain.Entity,
	foods map[string]*domain.WorldFood,
	foodType string,
) *domain.WorldFood {
	var closest *domain.WorldFood
	minDistSq := math.MaxFloat64
	for _, f := range foods {
		if f.Type != foodType || f.Amount <= 0 {
			continue
		}
		dx := f.X - bot.X
		dz := f.Z - bot.Z
		dSq := dx*dx + dz*dz
		if dSq < minDistSq {
			minDistSq = dSq
			closest = f
		}
	}
	return closest
}
```

### File: `internal\ai\steering.go` | Size: 1768 bytes | Ext: `.go` | Mod: 2026-11-30 01:12:22
```go
package ai
import (
	"math"
	"math/rand"
	"dino-server-v2/internal/domain"
)
func (c *Controller) pickRandomWaypoint(bot *domain.Entity) {
	for i := 0; i < 10; i++ {
		angle := rand.Float64() * 2 * math.Pi
		step := 30.0 + rand.Float64()*85.0
		wx := bot.X + math.Cos(angle)*step
		wz := bot.Z + math.Sin(angle)*step
		if math.Abs(wx) < 350.0 && math.Abs(wz) < 350.0 &&
			!c.world.IsNearWater(wx, wz) &&
			c.world.GetEntityGroundHeight(wx, wz) < 22.0 {
			bot.AI.TargetX = wx
			bot.AI.TargetZ = wz
			bot.AI.StateTimer = 10.0 + rand.Float64()*10.0
			return
		}
	}
	bot.AI.TargetX = (rand.Float64() - 0.5) * 140.0
	bot.AI.TargetZ = (rand.Float64() - 0.5) * 140.0
	bot.AI.StateTimer = 12.0
}
func (c *Controller) steerAndMove(bot *domain.Entity, targetX, targetZ, speed, turnRate, dt float64) {
	if bot.BoneBreakTimer > 0 {
		speed *= 0.45
		turnRate *= 0.70
	}
	dx := targetX - bot.X
	dz := targetZ - bot.Z
	desiredYaw := math.Atan2(dx, dz)
	bot.Rotation = lerpAngle(bot.Rotation, desiredYaw, math.Min(1.0, dt*turnRate))
	nextX := bot.X + math.Sin(bot.Rotation)*speed*dt
	nextZ := bot.Z + math.Cos(bot.Rotation)*speed*dt
	if c.world.GetEntityGroundHeight(nextX, nextZ) > 26.0 {
		c.pickRandomWaypoint(bot)
		return
	}
	spec := c.reg.GetSpecies(bot.Model)
	radius, stepH := domain.CalcEntityBody(spec.Client.TargetSize, bot.Growth)
	bot.X, bot.Z, bot.Y = c.world.ResolveObstacleCollision3D(nextX, nextZ, radius, stepH)
	if math.Abs(bot.X) >= 380.0 || math.Abs(bot.Z) >= 380.0 {
		c.pickRandomWaypoint(bot)
	}
}
func lerpAngle(a, b, t float64) float64 {
	diff := math.Mod(b-a, 2*math.Pi)
	if diff > math.Pi {
		diff -= 2 * math.Pi
	}
	if diff < -math.Pi {
		diff += 2 * math.Pi
	}
	return a + diff*t
}
```

### File: `internal\config\config.go` | Size: 860 bytes | Ext: `.go` | Mod: 2026-11-26 23:07:34
```go
package config
import (
	"os"
	"path/filepath"
	"time"
)
type ServerConfig struct {
	Port       string
	TickRate   time.Duration
	SharedDir  string
	DefaultDay float64
}
func LoadServerConfig() ServerConfig {
	port := os.Getenv("DINO_PORT")
	if port == "" {
		port = ":8080"
	}
	sharedDir := os.Getenv("DINO_SHARED_DIR")
	if sharedDir == "" {
		candidates := []string{
			filepath.Join("..", "client_v2", "shared"),
			filepath.Join("client_v2", "shared"),
			filepath.Join("..", "..", "client_v2", "shared"),
		}
		for _, c := range candidates {
			if st, err := os.Stat(c); err == nil && st.IsDir() {
				sharedDir = c
				break
			}
		}
	}
	return ServerConfig{
		Port:       port,
		TickRate:   50 * time.Millisecond, // 20 Hz
		SharedDir:  sharedDir,
		DefaultDay: 0.36,                  // ~08:38 sáng
	}
}
```

### File: `internal\config\registry.go` | Size: 5568 bytes | Ext: `.go` | Mod: 2026-11-26 23:07:51
```go
package config
import (
	"encoding/json"
	"log"
	"os"
	"path/filepath"
	"strings"
	"dino-server-v2/internal/domain"
)
type Registry struct {
	Species     map[string]domain.SpeciesSpec
	DefaultSpec domain.SpeciesSpec
	World       domain.WorldConfig
}
func LoadRegistry(sharedDir string) *Registry {
	reg := &Registry{
		Species: make(map[string]domain.SpeciesSpec),
		World:   defaultWorldConfig(),
	}
	for _, spec := range defaultSpeciesList() {
		reg.Species[strings.ToLower(spec.ID)] = spec
	}
	if sharedDir != "" {
		reg.loadWorldJSON(filepath.Join(sharedDir, "world_config.json"))
		reg.loadSpeciesJSON(filepath.Join(sharedDir, "species.json"))
	}
	if def, ok := reg.Species["trex"]; ok {
		reg.DefaultSpec = def
	} else {
		reg.DefaultSpec = defaultSpeciesList()[0]
	}
	log.Printf("[Config] Loaded %d species (sharedDir=%q)", len(reg.Species), sharedDir)
	return reg
}
func (r *Registry) GetSpecies(modelID string) domain.SpeciesSpec {
	if spec, ok := r.Species[strings.ToLower(strings.TrimSpace(modelID))]; ok {
		return spec
	}
	return r.DefaultSpec
}
func (r *Registry) loadWorldJSON(path string) {
	raw, err := os.ReadFile(path)
	if err != nil {
		log.Printf("[Config] Using fallback world_config (%v)", err)
		return
	}
	var cfg domain.WorldConfig
	if err := json.Unmarshal(raw, &cfg); err != nil {
		log.Printf("[Config] Invalid world_config.json (%v), using fallback", err)
		return
	}
	if cfg.IslandLimit > 0 {
		r.World = cfg
	}
}
func (r *Registry) loadSpeciesJSON(path string) {
	raw, err := os.ReadFile(path)
	if err != nil {
		log.Printf("[Config] Using fallback species list (%v)", err)
		return
	}
	var list []domain.SpeciesSpec
	if err := json.Unmarshal(raw, &list); err != nil {
		log.Printf("[Config] Invalid species.json (%v), using fallback", err)
		return
	}
	if len(list) == 0 {
		return
	}
	loaded := make(map[string]domain.SpeciesSpec, len(list))
	for _, s := range list {
		if s.ID == "" {
			continue
		}
		if s.TailMult <= 0 {
			s.TailMult = 0.85
		}
		if s.Special.Cooldown <= 0 {
			s.Special.Cooldown = 8.0
		}
		if s.Bot.WalkSpeed <= 0 {
			s.Bot.WalkSpeed = 5.0
		}
		if s.Bot.SprintSpeed <= 0 {
			s.Bot.SprintSpeed = 9.0
		}
		if s.Bot.AggroRange <= 0 {
			s.Bot.AggroRange = 26.0
		}
		if s.Bot.BaseDamage <= 0 {
			s.Bot.BaseDamage = 14.0
		}
		loaded[strings.ToLower(s.ID)] = s
	}
	if len(loaded) > 0 {
		r.Species = loaded
	}
}
func defaultWorldConfig() domain.WorldConfig {
	return domain.WorldConfig{
		OasisX:             60.0,
		OasisZ:             -60.0,
		OasisRadius:        26.0,
		HighlandLakeX:      -160.0,
		HighlandLakeZ:      140.0,
		HighlandLakeRadius: 32.0,
		IslandLimit:        450.0,
		WaterLevel:         -0.35,
		TerrainSize:        1200.0,
		TerrainSegments:    128,
		RockCount:          140,
		InitialPlantCount:  24,
	}
}
func defaultSpeciesList() []domain.SpeciesSpec {
	return []domain.SpeciesSpec{
		{
			ID: "trex", Name: "T-Rex Apex", Diet: domain.DietCarnivore,
			BaseMaxHP: 150, BiteDamage: 26, BleedSec: 4.0, TailMult: 0.85,
			Special: domain.SpecialSkillSpec{Cooldown: 12, Damage: 38, BleedSec: 5, BoneBreakSec: 6, Anim: "bite"},
			Bot:     domain.BotBehaviorSpec{WalkSpeed: 5.0, SprintSpeed: 9.2, AggroRange: 32, BaseDamage: 21},
		},
		{
			ID: "t-rex", Name: "T-Rex Alpha", Diet: domain.DietCarnivore,
			BaseMaxHP: 135, BiteDamage: 24, BleedSec: 4.0, TailMult: 0.85,
			Special: domain.SpecialSkillSpec{Cooldown: 12, Damage: 38, BleedSec: 5, BoneBreakSec: 6, Anim: "bite"},
			Bot:     domain.BotBehaviorSpec{WalkSpeed: 5.2, SprintSpeed: 9.6, AggroRange: 28, BaseDamage: 18},
		},
		{
			ID: "tyranno", Name: "Tyranno Juvie", Diet: domain.DietCarnivore,
			BaseMaxHP: 110, BiteDamage: 17, BleedSec: 5.0, TailMult: 0.85,
			Special: domain.SpecialSkillSpec{Cooldown: 8, Damage: 29, BleedSec: 7.5, DashDist: 10, Anim: "bite"},
			Bot:     domain.BotBehaviorSpec{WalkSpeed: 6.2, SprintSpeed: 10.8, AggroRange: 26, BaseDamage: 14},
		},
		{
			ID: "dino_hunter_deadly_shores_vicious", Name: "Vicious Predator", Diet: domain.DietCarnivore,
			BaseMaxHP: 130, BiteDamage: 21, BleedSec: 6.5, TailMult: 0.85,
			Special: domain.SpecialSkillSpec{Cooldown: 8, Damage: 29, BleedSec: 7.5, DashDist: 10, Anim: "bite"},
			Bot:     domain.BotBehaviorSpec{WalkSpeed: 5.6, SprintSpeed: 10.0, AggroRange: 26, BaseDamage: 16},
		},
		{
			ID: "tricera", Name: "Triceratops", Diet: domain.DietHerbivore,
			BaseMaxHP: 175, BiteDamage: 25, TailMult: 0.85,
			Special: domain.SpecialSkillSpec{Cooldown: 10, Damage: 36, RangeBonus: 1.5, BoneBreakSec: 4.5, Knockback: 7.5, Anim: "bite"},
			Bot:     domain.BotBehaviorSpec{WalkSpeed: 5.0, SprintSpeed: 8.0, AggroRange: 26, BaseDamage: 17},
		},
		{
			ID: "stego", Name: "Stegosaurus", Diet: domain.DietHerbivore,
			BaseMaxHP: 165, BiteDamage: 23, TailMult: 1.25,
			Special: domain.SpecialSkillSpec{Cooldown: 9, Damage: 34, RangeBonus: 2.6, Is360: true, BleedSec: 10, Anim: "tail"},
			Bot:     domain.BotBehaviorSpec{WalkSpeed: 5.0, SprintSpeed: 8.0, AggroRange: 26, BaseDamage: 17},
		},
		{
			ID: "mammoth", Name: "Woolly Mammoth", Diet: domain.DietHerbivore,
			BaseMaxHP: 210, BiteDamage: 28, TailMult: 0.85,
			Special: domain.SpecialSkillSpec{Cooldown: 10, Damage: 36, RangeBonus: 1.5, Is360: true, BoneBreakSec: 4.5, Knockback: 7.5, Anim: "bite"},
			Bot:     domain.BotBehaviorSpec{WalkSpeed: 5.0, SprintSpeed: 8.0, AggroRange: 26, BaseDamage: 21},
		},
	}
}
```

### File: `internal\domain\entity.go` | Size: 1979 bytes | Ext: `.go` | Mod: 2026-11-29 23:35:52
```go
package domain
import "time"
type Timers struct {
	LastAttack  time.Time
	LastSpecial time.Time
	LastEat     time.Time
	LastCombat  time.Time
	RestStarted time.Time
	LastRoar    time.Time
	BleedTickAccum  float64
	BloodTrailAccum float64
	StarveTickAccum float64
	RegenTickAccum  float64
}
type AIControl struct {
	State          string
	TargetX        float64
	TargetZ        float64
	TargetPlayerID string
	ProvokedByID   string
	ProvokedTimer  float64
	StateTimer     float64
}
type Entity struct {
	ID        string
	Name      string
	Model     string
	Diet      string
	IsAI      bool
	X         float64
	Y         float64
	Z         float64
	Rotation  float64
	AnimState string
	HP              int
	MaxHP           int
	BaseMaxHP       int
	Hunger          float64
	Thirst          float64
	Growth          float64
	BleedTimer      float64
	BoneBreakTimer  float64
	SpecialCDLeft   float64
	Kills           int
	IsResting       bool
	RestUnlockLeft  float64
	CombatTimerLeft float64
	RegenRate       int
	IsCrouching     bool
	PackID         string
	PackInviteFrom string
	PackInviteName string
	RespawnSeq   int
	LastKilledBy string
	IsDead       bool
	Timers Timers
	AI     AIControl
}
// ResetCombatAndStatus dọn sạch toàn bộ debuff/timer dùng chung cho cả AI & Player khi hồi sinh.
func (e *Entity) ResetCombatAndStatus() {
	e.IsResting = false
	e.RestUnlockLeft = 0
	e.IsCrouching = false
	e.CombatTimerLeft = 0
	e.RegenRate = 0
	e.BleedTimer = 0
	e.BoneBreakTimer = 0
	e.SpecialCDLeft = 0
	e.AnimState = "idle"
	e.Timers.LastCombat = time.Time{}
	e.Timers.LastSpecial = time.Time{}
	e.Timers.RestStarted = time.Time{}
	e.Timers.BleedTickAccum = 0
	e.Timers.BloodTrailAccum = 0
	e.Timers.StarveTickAccum = 0
	e.Timers.RegenTickAccum = 0
	e.AI.ProvokedByID = ""
	e.AI.ProvokedTimer = 0
	e.AI.TargetPlayerID = ""
	e.AI.TargetX = 0
	e.AI.TargetZ = 0
}
```

### File: `internal\domain\species.go` | Size: 2073 bytes | Ext: `.go` | Mod: 2026-11-30 01:11:41
```go
package domain
import "math"
const (
	DietCarnivore = "carnivore"
	DietHerbivore = "herbivore"
)
type SpecialSkillSpec struct {
	Name         string  `json:"name"`
	Desc         string  `json:"desc"`
	Cooldown     float64 `json:"cooldown"`
	Damage       float64 `json:"damage"`
	RangeBonus   float64 `json:"rangeBonus"`
	Is360        bool    `json:"is360"`
	BleedSec     float64 `json:"bleedSec"`
	BoneBreakSec float64 `json:"boneBreakSec"`
	Knockback    float64 `json:"knockback"`
	DashDist     float64 `json:"dashDist"`
	Anim         string  `json:"anim"`
}
type BotBehaviorSpec struct {
	WalkSpeed   float64 `json:"walkSpeed"`
	SprintSpeed float64 `json:"sprintSpeed"`
	AggroRange  float64 `json:"aggroRange"`
	BaseDamage  float64 `json:"baseDamage"`
}
type ClientRenderSpec struct {
	TargetSize float64 `json:"targetSize"`
}
type SpeciesSpec struct {
	ID         string           `json:"id"`
	Name       string           `json:"name"`
	Species    string           `json:"species"`
	Diet       string           `json:"diet"`
	BaseMaxHP  int              `json:"baseMaxHp"`
	BiteDamage int              `json:"biteDamage"`
	BleedSec   float64          `json:"bleedSec"`
	TailMult   float64          `json:"tailMult"`
	Special    SpecialSkillSpec `json:"special"`
	Bot        BotBehaviorSpec  `json:"bot"`
	Client     ClientRenderSpec `json:"client"`
}
func ScaleMaxHP(baseHP int, growth float64) int {
	if baseHP <= 0 {
		baseHP = 100
	}
	return int(math.Round(float64(baseHP) * (0.45 + 0.65*growth)))
}
// CalcEntityBody tính bán kính va chạm và chiều cao bước lên đá (stepHeight) khớp 100% với Client.
func CalcEntityBody(targetSize, growth float64) (radius, stepHeight float64) {
	if targetSize <= 0 {
		targetSize = 4.2
	}
	g := math.Max(0.3, math.Min(1.35, growth))
	visualScale := 0.17 + 1.15*g
	sizeFactor := math.Max(0.72, math.Min(1.25, targetSize/4.2))
	radius = 0.85 * visualScale * sizeFactor
	stepHeight = 1.15 * visualScale * sizeFactor
	return radius, stepHeight
}
```

### File: `internal\domain\world_state.go` | Size: 1475 bytes | Ext: `.go` | Mod: 2026-11-26 23:07:07
```go
package domain
const (
	WeatherClear = "clear"
	WeatherFog   = "fog"
	WeatherRain  = "rain"
	WeatherStorm = "storm"
)
type WorldConfig struct {
	OasisX             float64 `json:"oasisX"`
	OasisZ             float64 `json:"oasisZ"`
	OasisRadius        float64 `json:"oasisRadius"`
	HighlandLakeX      float64 `json:"highlandLakeX"`
	HighlandLakeZ      float64 `json:"highlandLakeZ"`
	HighlandLakeRadius float64 `json:"highlandLakeRadius"`
	IslandLimit        float64 `json:"islandLimit"`
	WaterLevel         float64 `json:"waterLevel"`
	TerrainSize        float64 `json:"terrainSize"`
	TerrainSegments    int     `json:"terrainSegments"`
	RockCount          int     `json:"rockCount"`
	InitialPlantCount  int     `json:"initialPlantCount"`
}
type WorldFood struct {
	ID        string
	Type      string // "meat" | "plant"
	X         float64
	Z         float64
	Amount    int
	MaxAmount int
	ExpiresAt int64
}
type BloodTrail struct {
	ID        string
	X         float64
	Z         float64
	ExpiresAt int64
}
type CombatEvent struct {
	ID         string
	AttackerID string
	TargetID   string
	Damage     int
	TargetHP   int
	IsKill     bool
	AttackType string // "bite" | "tail" | "special" | "bleed" | "heal" | "roar" | "bonebreak"
	X          float64
	Y          float64
	Z          float64
}
type ChatMessage struct {
	ID        string
	Sender    string
	Text      string
	IsSystem  bool
	Timestamp int64
}
```

### File: `internal\engine\combat.go` | Size: 6014 bytes | Ext: `.go` | Mod: 2026-11-29 23:42:17
```go
package engine
import (
	"fmt"
	"math"
	"time"
	"dino-server-v2/internal/domain"
)
func (e *GameEngine) ProcessPlayerAttack(attackerID, attackType string) {
	e.store.Lock()
	defer e.store.Unlock()
	attacker, exists := e.store.Entities[attackerID]
	if !exists || attacker.IsDead || attacker.IsResting {
		return
	}
	now := time.Now()
	if attackType != "tail" {
		attackType = "bite"
	}
	cooldown := 750 * time.Millisecond
	if attackType == "tail" {
		cooldown = 1100 * time.Millisecond
	}
	if now.Sub(attacker.Timers.LastAttack) < cooldown {
		return
	}
	attacker.Timers.LastAttack = now
	attacker.AnimState = attackType
	spec := e.reg.GetSpecies(attacker.Model)
	baseDamage := float64(spec.BiteDamage)
	attackRange := 7.2 + attacker.Growth*1.5
	bleedSec := spec.BleedSec
	if attackType == "tail" {
		baseDamage *= spec.TailMult
		attackRange += 1.5
	}
	growthScale := 0.55 + 0.55*math.Max(0.35, attacker.Growth)
	baseFinalDamage := baseDamage * growthScale
	attackRangeSq := attackRange * attackRange
	forwardX := math.Sin(attacker.Rotation)
	forwardZ := math.Cos(attacker.Rotation)
	for id, target := range e.store.Entities {
		if id == attackerID || target.IsDead || IsSamePack(attacker, target) {
			continue
		}
		dx := target.X - attacker.X
		dz := target.Z - attacker.Z
		distSq := dx*dx + dz*dz
		if distSq > attackRangeSq || distSq < 0.000001 {
			continue
		}
		if attackType != "tail" {
			dist := math.Sqrt(distSq)
			dot := forwardX*(dx/dist) + forwardZ*(dz/dist)
			if dot < 0.25 {
				continue
			}
		}
		attacker.Timers.LastCombat = now
		attacker.CombatTimerLeft = OutOfCombatSeconds
		target.Timers.LastCombat = now
		target.CombatTimerLeft = OutOfCombatSeconds
		dmgFloat := baseFinalDamage
		if target.IsResting {
			dmgFloat *= 1.4
		}
		finalDamage := int(math.Round(dmgFloat))
		hitX, hitY, hitZ := target.X, target.Y, target.Z
		target.HP -= finalDamage
		if bleedSec > 0 && attackType == "bite" {
			target.BleedTimer = math.Max(target.BleedTimer, bleedSec)
		}
		if target.IsAI && target.Diet == domain.DietHerbivore {
			target.AI.ProvokedByID = attacker.ID
			target.AI.ProvokedTimer = 12.0
		}
		isKill := false
		if target.HP <= 0 {
			isKill = true
			e.HandleDeathLocked(target, attacker, attacker.Name, now)
		}
		e.store.AppendCombatEventLocked(domain.CombatEvent{
			ID:         fmt.Sprintf("hit-%d-%s", now.UnixNano(), target.ID),
			AttackerID: attacker.ID,
			TargetID:   target.ID,
			Damage:     finalDamage,
			TargetHP:   target.HP,
			IsKill:     isKill,
			AttackType: attackType,
			X:          hitX,
			Y:          hitY + 3.0,
			Z:          hitZ,
		})
	}
}
// ProcessPlayerSpecial xử lý chiêu đặc trưng [V] hoàn toàn data-driven từ species.json.
func (e *GameEngine) ProcessPlayerSpecial(attackerID string) {
	e.store.Lock()
	defer e.store.Unlock()
	attacker, exists := e.store.Entities[attackerID]
	if !exists || attacker.IsDead || attacker.IsResting {
		return
	}
	spec := e.reg.GetSpecies(attacker.Model)
	sp := spec.Special
	now := time.Now()
	if !attacker.Timers.LastSpecial.IsZero() && now.Sub(attacker.Timers.LastSpecial).Seconds() < sp.Cooldown {
		return
	}
	attacker.Timers.LastSpecial = now
	attacker.SpecialCDLeft = sp.Cooldown
	forwardX := math.Sin(attacker.Rotation)
	forwardZ := math.Cos(attacker.Rotation)
	if sp.DashDist > 0 {
		dashX, dashZ := e.world.ResolveObstacleCollision(
			attacker.X+forwardX*sp.DashDist,
			attacker.Z+forwardZ*sp.DashDist,
			1.4,
		)
		attacker.X = dashX
		attacker.Z = dashZ
		attacker.Y = e.world.GetEntityGroundHeight(dashX, dashZ)
	}
	if sp.Anim != "" {
		attacker.AnimState = sp.Anim
	} else {
		attacker.AnimState = "bite"
	}
	attackRange := 8.5 + attacker.Growth*1.8 + sp.RangeBonus
	growthScale := 0.55 + 0.55*math.Max(0.35, attacker.Growth)
	baseFinalDamage := sp.Damage * growthScale
	rangeSq := attackRange * attackRange
	for id, target := range e.store.Entities {
		if id == attackerID || target.IsDead || IsSamePack(attacker, target) {
			continue
		}
		dx := target.X - attacker.X
		dz := target.Z - attacker.Z
		distSq := dx*dx + dz*dz
		if distSq > rangeSq || distSq < 0.000001 {
			continue
		}
		dist := math.Sqrt(distSq)
		if !sp.Is360 {
			dot := forwardX*(dx/dist) + forwardZ*(dz/dist)
			if dot < 0.15 {
				continue
			}
		}
		attacker.Timers.LastCombat = now
		attacker.CombatTimerLeft = OutOfCombatSeconds
		target.Timers.LastCombat = now
		target.CombatTimerLeft = OutOfCombatSeconds
		dmgFloat := baseFinalDamage
		if target.IsResting {
			dmgFloat *= 1.4
		}
		finalDamage := int(math.Round(dmgFloat))
		hitX, hitY, hitZ := target.X, target.Y, target.Z
		target.HP -= finalDamage
		if sp.BleedSec > 0 {
			target.BleedTimer = math.Max(target.BleedTimer, sp.BleedSec)
		}
		if sp.BoneBreakSec > 0 {
			target.BoneBreakTimer = math.Max(target.BoneBreakTimer, sp.BoneBreakSec)
		}
		if sp.Knockback > 0 {
			kx, kz := e.world.ResolveObstacleCollision(
				target.X+(dx/dist)*sp.Knockback,
				target.Z+(dz/dist)*sp.Knockback,
				1.6,
			)
			target.X = kx
			target.Z = kz
			target.Y = e.world.GetEntityGroundHeight(kx, kz)
		}
		if target.IsAI && target.Diet == domain.DietHerbivore {
			target.AI.ProvokedByID = attacker.ID
			target.AI.ProvokedTimer = 14.0
		}
		isKill := false
		if target.HP <= 0 {
			isKill = true
			e.HandleDeathLocked(target, attacker, attacker.Name, now)
		}
		evtType := "special"
		if sp.BoneBreakSec > 0 && !isKill {
			evtType = "bonebreak"
		}
		e.store.AppendCombatEventLocked(domain.CombatEvent{
			ID:         fmt.Sprintf("spec-%d-%s", now.UnixNano(), target.ID),
			AttackerID: attacker.ID,
			TargetID:   target.ID,
			Damage:     finalDamage,
			TargetHP:   target.HP,
			IsKill:     isKill,
			AttackType: evtType,
			X:          hitX,
			Y:          hitY + 3.2,
			Z:          hitZ,
		})
	}
}
```

### File: `internal\engine\interact.go` | Size: 2830 bytes | Ext: `.go` | Mod: 2026-11-29 23:42:17
```go
package engine
import (
	"fmt"
	"math"
	"time"
	"dino-server-v2/internal/domain"
)
func (e *GameEngine) ProcessRoar(playerID string, callType int) {
	e.store.Lock()
	defer e.store.Unlock()
	p, ok := e.store.Entities[playerID]
	if !ok || p.IsDead || p.IsResting {
		return
	}
	now := time.Now()
	if now.Sub(p.Timers.LastRoar) < 1200*time.Millisecond {
		return
	}
	if callType < 1 || callType > 4 {
		callType = 1
	}
	p.Timers.LastRoar = now
	p.AnimState = "roar"
	icon := "📢"
	desc := "gầm vang lãnh thổ"
	switch callType {
	case 2:
		icon = "💚"
		desc = "gọi bầy thân thiện"
	case 3:
		icon = "💢"
		desc = "gầm đe dọa"
	case 4:
		icon = "🆘"
		desc = "kêu cứu khẩn cấp"
	}
	e.store.AppendCombatEventLocked(domain.CombatEvent{
		ID:         fmt.Sprintf("roar-%d-%s", now.UnixNano(), p.ID),
		AttackerID: p.ID,
		TargetID:   p.ID,
		Damage:     callType,
		TargetHP:   p.HP,
		IsKill:     false,
		AttackType: "roar",
		X:          p.X,
		Y:          p.Y + 3.0,
		Z:          p.Z,
	})
	e.store.AppendChatLocked(domain.ChatMessage{
		ID:        fmt.Sprintf("roar-msg-%d-%s", now.UnixNano(), p.ID),
		Sender:    "ISLE",
		Text:      fmt.Sprintf("%s %s %s!", icon, p.Name, desc),
		IsSystem:  true,
		Timestamp: now.UnixMilli(),
	})
}
func (e *GameEngine) ProcessInteract(playerID string) {
	e.store.Lock()
	defer e.store.Unlock()
	p, exists := e.store.Entities[playerID]
	if !exists || p.IsDead || p.IsResting {
		return
	}
	now := time.Now()
	if now.Sub(p.Timers.LastEat) < 850*time.Millisecond {
		return
	}
	// Ưu tiên uống nước nếu đang ở gần hồ và còn khát
	if e.world.IsNearWater(p.X, p.Z) && p.Thirst < 99 {
		p.Timers.LastEat = now
		p.Thirst = math.Min(100, p.Thirst+35)
		p.BleedTimer = math.Max(0, p.BleedTimer-2.5)
		return
	}
	desiredType := "meat"
	if p.Diet == domain.DietHerbivore {
		desiredType = "plant"
	}
	var bestFood *domain.WorldFood
	bestDistSq := 64.0 // bán kính 8m
	for _, f := range e.store.Foods {
		if f.Type != desiredType || f.Amount <= 0 {
			continue
		}
		dx := f.X - p.X
		dz := f.Z - p.Z
		dSq := dx*dx + dz*dz
		if dSq < bestDistSq {
			bestDistSq = dSq
			bestFood = f
		}
	}
	if bestFood == nil {
		return
	}
	p.Timers.LastEat = now
	biteAmount := 25
	if bestFood.Amount < biteAmount {
		biteAmount = bestFood.Amount
	}
	bestFood.Amount -= biteAmount
	e.store.FoodsDirty = true
	p.Hunger = math.Min(100, p.Hunger+float64(biteAmount)*1.4)
	p.HP = int(math.Min(float64(p.MaxHP), float64(p.HP+16)))
	if p.Growth < 1.25 {
		p.Growth = math.Min(1.25, p.Growth+0.11)
		newMax := domain.ScaleMaxHP(p.BaseMaxHP, p.Growth)
		if newMax > p.MaxHP {
			p.HP += newMax - p.MaxHP
			p.MaxHP = newMax
		}
	}
}
```

### File: `internal\engine\lifecycle.go` | Size: 4693 bytes | Ext: `.go` | Mod: 2026-11-30 01:12:05
```go
package engine
import (
	"fmt"
	"time"
	"dino-server-v2/internal/domain"
)
func (e *GameEngine) SpawnBotLocked(id, name, model string, x, z, rot, growth float64) {
	spec := e.reg.GetSpecies(model)
	scaledHP := domain.ScaleMaxHP(spec.BaseMaxHP, growth)
	y := e.world.GetEntityGroundHeight(x, z)
	e.store.Entities[id] = &domain.Entity{
		ID:        id,
		Name:      name,
		Model:     spec.ID,
		Diet:      spec.Diet,
		IsAI:      true,
		X:         x,
		Y:         y,
		Z:         z,
		Rotation:  rot,
		AnimState: "idle",
		HP:        scaledHP,
		MaxHP:     scaledHP,
		BaseMaxHP: spec.BaseMaxHP,
		Hunger:    90.0,
		Thirst:    90.0,
		Growth:    growth,
		AI: domain.AIControl{
			State: "WANDER",
		},
	}
}
func (e *GameEngine) AddPlayer(id, name, model string) {
	e.store.Lock()
	defer e.store.Unlock()
	spec := e.reg.GetSpecies(model)
	const startGrowth = 0.45
	maxHP := domain.ScaleMaxHP(spec.BaseMaxHP, startGrowth)
	p := &domain.Entity{
		ID:        id,
		Name:      name,
		Model:     spec.ID,
		Diet:      spec.Diet,
		IsAI:      false,
		X:         0.0,
		Y:         e.world.GetEntityGroundHeight(0.0, 0.0),
		Z:         0.0,
		Rotation:  0.0,
		AnimState: "idle",
		HP:        maxHP,
		MaxHP:     maxHP,
		BaseMaxHP: spec.BaseMaxHP,
		Hunger:    90.0,
		Thirst:    90.0,
		Growth:    startGrowth,
	}
	e.store.Entities[p.ID] = p
	e.store.AppendChatLocked(domain.ChatMessage{
		ID:        fmt.Sprintf("join-%d-%s", time.Now().UnixNano(), p.ID),
		Sender:    "ISLE",
		Text:      fmt.Sprintf("🦖 %s vừa tiến vào hòn đảo!", p.Name),
		IsSystem:  true,
		Timestamp: time.Now().UnixMilli(),
	})
}
func (e *GameEngine) RemovePlayer(id string) {
	e.store.Lock()
	defer e.store.Unlock()
	p, ok := e.store.Entities[id]
	if !ok {
		return
	}
	delete(e.store.Entities, id)
	if !p.IsAI && p.Name != "" {
		e.store.AppendChatLocked(domain.ChatMessage{
			ID:        fmt.Sprintf("leave-%d-%s", time.Now().UnixNano(), id),
			Sender:    "ISLE",
			Text:      fmt.Sprintf("👋 %s đã rời khỏi hòn đảo.", p.Name),
			IsSystem:  true,
			Timestamp: time.Now().UnixMilli(),
		})
	}
}
func (e *GameEngine) UpdatePlayerMove(id string, x, z, rot float64, anim string) {
	e.store.Lock()
	defer e.store.Unlock()
	p, exists := e.store.Entities[id]
	if !exists || p.IsDead {
		return
	}
	if p.IsResting {
		p.AnimState = "rest"
		return
	}
	spec := e.reg.GetSpecies(p.Model)
	radius, stepH := domain.CalcEntityBody(spec.Client.TargetSize, p.Growth)
	cx, cz, cy := e.world.ResolveObstacleCollision3D(x, z, radius, stepH)
	p.X = cx
	p.Z = cz
	p.Y = cy
	p.Rotation = rot
	p.AnimState = anim
}
// HandleDeathLocked là điểm xử lý chết/hồi sinh duy nhất cho cả Player lẫn AI Bot.
func (e *GameEngine) HandleDeathLocked(target, attacker *domain.Entity, cause string, now time.Time) {
	carcass := e.world.CreateCarcass(target.ID, target.X, target.Z, now)
	e.store.Foods[carcass.ID] = carcass
	e.store.FoodsDirty = true
	killerName := cause
	if attacker != nil {
		attacker.Kills++
		killerName = attacker.Name
		prefix := "⚔️"
		verb := "đã hạ gục"
		if attacker.IsAI {
			prefix = "🦖"
			verb = "đã săn hạ"
		}
		e.store.AppendChatLocked(domain.ChatMessage{
			ID:        fmt.Sprintf("kill-%d-%s", now.UnixNano(), target.ID),
			Sender:    "ISLE",
			Text:      fmt.Sprintf("%s %s %s %s!", prefix, attacker.Name, verb, target.Name),
			IsSystem:  true,
			Timestamp: now.UnixMilli(),
		})
	} else {
		e.store.AppendChatLocked(domain.ChatMessage{
			ID:        fmt.Sprintf("death-%d-%s", now.UnixNano(), target.ID),
			Sender:    "ISLE",
			Text:      fmt.Sprintf("💀 %s đã gục ngã vì %s!", target.Name, cause),
			IsSystem:  true,
			Timestamp: now.UnixMilli(),
		})
	}
	if target.IsAI {
		target.HP = target.MaxHP
		target.ResetCombatAndStatus()
		target.X, target.Y, target.Z = e.world.PickSafeRespawn(55.0, 195.0, 2.0)
	} else {
		// Người chơi chờ bấm "Tiếp tục sinh tồn" mới hồi sinh
		target.IsDead = true
		target.HP = 0
		target.RespawnSeq++
		target.LastKilledBy = killerName
		target.ResetCombatAndStatus()
		target.AnimState = "rest"
	}
}
func (e *GameEngine) RespawnPlayer(id string) {
	e.store.Lock()
	defer e.store.Unlock()
	p, ok := e.store.Entities[id]
	if !ok || p.IsAI || !p.IsDead {
		return
	}
	p.IsDead = false
	p.Growth = 0.45
	p.MaxHP = domain.ScaleMaxHP(p.BaseMaxHP, p.Growth)
	p.HP = p.MaxHP
	p.Hunger = 85.0
	p.Thirst = 85.0
	p.RespawnSeq++
	p.ResetCombatAndStatus()
	p.X, p.Y, p.Z = e.world.PickSafeRespawn(55.0, 195.0, 2.0)
}
```

### File: `internal\engine\loop.go` | Size: 4005 bytes | Ext: `.go` | Mod: 2026-11-26 23:16:23
```go
package engine
import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"strings"
	"time"
	"dino-server-v2/internal/config"
	"dino-server-v2/internal/domain"
	"dino-server-v2/internal/protocol"
	"dino-server-v2/internal/store"
	"dino-server-v2/internal/world"
)
type Broadcaster interface {
	Broadcast(msg []byte)
	ClientCount() int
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
type GameEngine struct {
	cfg             config.ServerConfig
	reg             *config.Registry
	world           *world.World
	store           *store.MemoryStore
	bots            BotController
	plantRegenAccum float64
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
func (e *GameEngine) AddChatMessage(sender, text string, isSystem bool) {
	trimmed := strings.TrimSpace(text)
	if trimmed == "" {
		return
	}
	if len(trimmed) > 140 {
		trimmed = trimmed[:140]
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
func (e *GameEngine) stepTick(hub Broadcaster, dt float64) {
	hasClients := hub.ClientCount() > 0
	e.tickCount++
	e.store.Lock()
	e.store.WorldTime += dt / 600.0
	if e.store.WorldTime >= 1.0 {
		e.store.WorldTime -= 1.0
	}
	e.stepWeatherLocked(dt)
	e.stepSurvivalLocked(dt)
	if e.bots != nil {
		aiEvents := e.bots.Step(e.store.Entities, e.store.Foods, dt, e.HandleDeathLocked)
		for _, ev := range aiEvents {
			e.store.AppendCombatEventLocked(ev)
		}
	}
	if !hasClients {
		e.store.PendingCombatEvents = e.store.PendingCombatEvents[:0]
		e.store.PendingChats = e.store.PendingChats[:0]
		e.store.Unlock()
		return
	}
	forceAux := e.tickCount%100 == 0
	playersSnap, foodsSnap, bloodSnap, events, chats, worldTime, weather :=
		e.store.FlushTickSnapshotLocked(forceAux)
	e.store.Unlock()
	syncMsg := protocol.OutboundMessage{
		Type:        "SYNC",
		Players:     playersSnap,
		Foods:       foodsSnap,
		BloodTrails: bloodSnap,
		Events:      events,
		Chats:       chats,
		WorldTime:   worldTime,
		Weather:     weather,
	}
	payload, err := json.Marshal(syncMsg)
	if err != nil {
		return
	}
	hub.Broadcast(payload)
}
```

### File: `internal\engine\pack.go` | Size: 2486 bytes | Ext: `.go` | Mod: 2026-11-26 23:17:29
```go
package engine
import (
	"fmt"
	"time"
	"dino-server-v2/internal/domain"
)
func IsSamePack(a, b *domain.Entity) bool {
	return !a.IsAI && !b.IsAI && a.PackID != "" && a.PackID == b.PackID
}
func makePackID(leaderID string) string {
	if len(leaderID) > 8 {
		return fmt.Sprintf("pack-%s", leaderID[:8])
	}
	return fmt.Sprintf("pack-%s", leaderID)
}
func (e *GameEngine) InviteToPack(inviterID, targetID string) {
	e.store.Lock()
	defer e.store.Unlock()
	if inviterID == targetID {
		return
	}
	inviter, ok1 := e.store.Entities[inviterID]
	target, ok2 := e.store.Entities[targetID]
	if !ok1 || !ok2 || target.IsAI || inviter.Diet != target.Diet {
		return
	}
	if inviter.PackID == "" {
		inviter.PackID = makePackID(inviter.ID)
	}
	target.PackInviteFrom = inviter.ID
	target.PackInviteName = inviter.Name
	e.store.AppendChatLocked(domain.ChatMessage{
		ID:        fmt.Sprintf("pack-inv-%d", time.Now().UnixNano()),
		Sender:    "ISLE",
		Text:      fmt.Sprintf("🐾 %s đã mời %s gia nhập Bầy Đàn!", inviter.Name, target.Name),
		IsSystem:  true,
		Timestamp: time.Now().UnixMilli(),
	})
}
func (e *GameEngine) AcceptPackInvite(playerID string) {
	e.store.Lock()
	defer e.store.Unlock()
	p, ok := e.store.Entities[playerID]
	if !ok || p.PackInviteFrom == "" {
		return
	}
	inviter, okInv := e.store.Entities[p.PackInviteFrom]
	if !okInv || inviter.Diet != p.Diet {
		p.PackInviteFrom = ""
		p.PackInviteName = ""
		return
	}
	if inviter.PackID == "" {
		inviter.PackID = makePackID(inviter.ID)
	}
	p.PackID = inviter.PackID
	p.PackInviteFrom = ""
	p.PackInviteName = ""
	e.store.AppendChatLocked(domain.ChatMessage{
		ID:        fmt.Sprintf("pack-acc-%d", time.Now().UnixNano()),
		Sender:    "ISLE",
		Text:      fmt.Sprintf("🤝 %s đã gia nhập Bầy Đàn cùng %s!", p.Name, inviter.Name),
		IsSystem:  true,
		Timestamp: time.Now().UnixMilli(),
	})
}
func (e *GameEngine) LeavePack(playerID string) {
	e.store.Lock()
	defer e.store.Unlock()
	p, ok := e.store.Entities[playerID]
	if !ok {
		return
	}
	p.PackInviteFrom = ""
	p.PackInviteName = ""
	if p.PackID != "" {
		p.PackID = ""
		e.store.AppendChatLocked(domain.ChatMessage{
			ID:        fmt.Sprintf("pack-lv-%d", time.Now().UnixNano()),
			Sender:    "ISLE",
			Text:      fmt.Sprintf("🐾 %s đã rời khỏi Bầy Đàn.", p.Name),
			IsSystem:  true,
			Timestamp: time.Now().UnixMilli(),
		})
	}
}
```

### File: `internal\engine\survival.go` | Size: 7540 bytes | Ext: `.go` | Mod: 2026-11-29 23:42:17
```go
package engine
import (
	"fmt"
	"math"
	"time"
	"dino-server-v2/internal/domain"
)
const (
	OutOfCombatSeconds = 30.0
	RestUnlockSeconds  = 3.0
	OutOfCombatHealPS  = 5
	RestHealPS         = 20
)
func (e *GameEngine) ToggleRest(playerID string) {
	e.store.Lock()
	defer e.store.Unlock()
	p, ok := e.store.Entities[playerID]
	if !ok || p.IsDead {
		return
	}
	now := time.Now()
	if !p.IsResting {
		p.IsResting = true
		p.IsCrouching = false
		p.Timers.RestStarted = now
		p.RestUnlockLeft = RestUnlockSeconds
		p.Timers.RegenTickAccum = 0
		p.AnimState = "rest"
		return
	}
	if now.Sub(p.Timers.RestStarted).Seconds() < RestUnlockSeconds {
		return
	}
	p.IsResting = false
	p.RestUnlockLeft = 0
	p.Timers.RegenTickAccum = 0
	p.AnimState = "idle"
}
func (e *GameEngine) SetCrouch(playerID string, crouching bool) {
	e.store.Lock()
	defer e.store.Unlock()
	p, ok := e.store.Entities[playerID]
	if !ok || p.IsDead || p.IsResting {
		return
	}
	p.IsCrouching = crouching
}
func (e *GameEngine) stepSurvivalLocked(dt float64) {
	now := time.Now()
	nowUnix := now.Unix()
	// 1. Dọn vệt máu quá 45s
	if len(e.store.BloodTrails) > 0 {
		kept := e.store.BloodTrails[:0]
		for _, bt := range e.store.BloodTrails {
			if nowUnix < bt.ExpiresAt {
				kept = append(kept, bt)
			} else {
				e.store.BloodDirty = true
			}
		}
		e.store.BloodTrails = kept
	}
	// 2. Hồi phục bụi quả & dọn xác thịt hết hạn
	e.plantRegenAccum += dt
	shouldRegenPlants := false
	if e.plantRegenAccum >= 0.5 {
		e.plantRegenAccum -= 0.5
		shouldRegenPlants = true
	}
	for id, food := range e.store.Foods {
		if food.Type == "meat" && (food.Amount <= 0 || (food.ExpiresAt > 0 && nowUnix >= food.ExpiresAt)) {
			delete(e.store.Foods, id)
			e.store.FoodsDirty = true
		} else if food.Type == "plant" && shouldRegenPlants && food.Amount < food.MaxAmount {
			food.Amount++
			e.store.FoodsDirty = true
		}
	}
	isRaining := e.store.Weather == domain.WeatherRain || e.store.Weather == domain.WeatherStorm
	for _, p := range e.store.Entities {
		// Giảm hiệu ứng gãy xương & rải vệt máu cho cả AI và Người chơi
		if p.BoneBreakTimer > 0 {
			decay := dt
			if p.IsResting {
				decay = dt * 1.8
			}
			p.BoneBreakTimer = math.Max(0, p.BoneBreakTimer-decay)
		}
		if p.BleedTimer > 0 {
			p.Timers.BloodTrailAccum += dt
			if p.Timers.BloodTrailAccum >= 2.2 {
				p.Timers.BloodTrailAccum = 0
				e.store.AddBloodTrailLocked(domain.BloodTrail{
					ID:        fmt.Sprintf("bld-%d-%s", now.UnixNano(), p.ID),
					X:         math.Round(p.X*100) / 100,
					Z:         math.Round(p.Z*100) / 100,
					ExpiresAt: nowUnix + 45,
				})
			}
		} else {
			p.Timers.BloodTrailAccum = 0
		}
		if p.IsAI {
			if p.BleedTimer > 0 {
				p.BleedTimer = math.Max(0, p.BleedTimer-dt)
			}
			continue
		}
		e.stepPlayerSurvivalLocked(p, dt, now, isRaining)
	}
}
func (e *GameEngine) stepPlayerSurvivalLocked(p *domain.Entity, dt float64, now time.Time, isRaining bool) {
	if p.IsDead {
		return
	}
	// Cooldown chiêu đặc trưng [V]
	if !p.Timers.LastSpecial.IsZero() {
		cd := e.reg.GetSpecies(p.Model).Special.Cooldown
		elapsed := now.Sub(p.Timers.LastSpecial).Seconds()
		if elapsed < cd {
			p.SpecialCDLeft = math.Round((cd-elapsed)*10) / 10
		} else {
			p.SpecialCDLeft = 0
		}
	} else {
		p.SpecialCDLeft = 0
	}
	// Khóa đứng dậy 3s đầu khi nghỉ ngơi
	if p.IsResting {
		elapsedRest := now.Sub(p.Timers.RestStarted).Seconds()
		if elapsedRest < RestUnlockSeconds {
			p.RestUnlockLeft = math.Round((RestUnlockSeconds-elapsedRest)*10) / 10
		} else {
			p.RestUnlockLeft = 0
		}
		p.AnimState = "rest"
	} else {
		p.RestUnlockLeft = 0
	}
	// Đếm ngược 30s ngoài giao chiến
	if !p.Timers.LastCombat.IsZero() {
		sinceCombat := now.Sub(p.Timers.LastCombat).Seconds()
		if sinceCombat < OutOfCombatSeconds {
			p.CombatTimerLeft = math.Round((OutOfCombatSeconds-sinceCombat)*10) / 10
		} else {
			p.CombatTimerLeft = 0
		}
	} else {
		p.CombatTimerLeft = 0
	}
	// Tiêu hao Đói / Khát (mưa/bão giảm 55% tốc độ tụt khát)
	drainMult := 1.0
	if p.IsResting {
		drainMult = 0.5
	} else if p.IsCrouching {
		drainMult = 0.8
	}
	thirstWeatherMult := 1.0
	if isRaining {
		thirstWeatherMult = 0.45
	}
	// 1 phút (60 giây) chỉ giảm 1% Đói và 1% Khát
	const baseDrainPerSec = 0.01 / 60.0
	p.Hunger = math.Max(0, p.Hunger-dt*baseDrainPerSec*drainMult)
	p.Thirst = math.Max(0, p.Thirst-dt*baseDrainPerSec*drainMult*thirstWeatherMult)
	// Tăng trưởng tự nhiên tới Apex Titan (125%)
	if p.Growth < 1.25 && p.Hunger > 20 && p.Thirst > 20 {
		growRate := 0.0065
		if p.IsResting {
			growRate = 0.0105
		}
		p.Growth = math.Min(1.25, p.Growth+dt*growRate)
		newMax := domain.ScaleMaxHP(p.BaseMaxHP, p.Growth)
		if newMax > p.MaxHP {
			diff := newMax - p.MaxHP
			p.MaxHP = newMax
			p.HP = int(math.Min(float64(p.MaxHP), float64(p.HP+diff)))
		}
	}
	// Sát thương chảy máu
	if p.BleedTimer > 0 {
		bleedDecay := dt
		if p.IsResting {
			bleedDecay = dt * 3.0
		}
		p.BleedTimer = math.Max(0, p.BleedTimer-bleedDecay)
		p.Timers.BleedTickAccum += dt
		if p.Timers.BleedTickAccum >= 1.0 {
			p.Timers.BleedTickAccum -= 1.0
			bleedDmg := 3
			if p.AnimState == "run" {
				bleedDmg = 5
			} else if p.IsResting {
				bleedDmg = 1
			}
			hitX, hitY, hitZ := p.X, p.Y, p.Z
			p.HP -= bleedDmg
			isKill := p.HP <= 0
			if isKill {
				e.HandleDeathLocked(p, nil, "Mất máu", now)
			}
			e.store.AppendCombatEventLocked(domain.CombatEvent{
				ID:         fmt.Sprintf("bleed-%d-%s", now.UnixNano(), p.ID),
				AttackerID: "bleed",
				TargetID:   p.ID,
				Damage:     bleedDmg,
				TargetHP:   p.HP,
				IsKill:     isKill,
				AttackType: "bleed",
				X:          hitX,
				Y:          hitY + 2.6,
				Z:          hitZ,
			})
			if isKill {
				return
			}
		}
	} else {
		p.Timers.BleedTickAccum = 0
	}
	// Chết đói/khát hoặc Hồi máu (+20 HP/s nghỉ | +5 HP/s sau 30s không giao chiến)
	p.RegenRate = 0
	if p.Hunger <= 0 || p.Thirst <= 0 {
		p.Timers.RegenTickAccum = 0
		p.Timers.StarveTickAccum += dt
		if p.Timers.StarveTickAccum >= 2.0 {
			p.Timers.StarveTickAccum -= 2.0
			p.HP -= 4
			if p.HP <= 0 {
				cause := "Đói lả"
				if p.Thirst <= 0 {
					cause = "Khát nước"
				}
				e.HandleDeathLocked(p, nil, cause, now)
			}
		}
		return
	}
	p.Timers.StarveTickAccum = 0
	healPerSec := 0
	if p.IsResting {
		healPerSec = RestHealPS
	} else if p.CombatTimerLeft <= 0 && p.BleedTimer <= 0 {
		healPerSec = OutOfCombatHealPS
	}
	if healPerSec > 0 && p.HP < p.MaxHP {
		p.RegenRate = healPerSec
		p.Timers.RegenTickAccum += dt
		if p.Timers.RegenTickAccum >= 1.0 {
			p.Timers.RegenTickAccum -= 1.0
			actualHeal := healPerSec
			if p.HP+actualHeal > p.MaxHP {
				actualHeal = p.MaxHP - p.HP
			}
			p.HP += actualHeal
			if actualHeal > 0 {
				e.store.AppendCombatEventLocked(domain.CombatEvent{
					ID:         fmt.Sprintf("heal-%d-%s", now.UnixNano(), p.ID),
					AttackerID: p.ID,
					TargetID:   p.ID,
					Damage:     actualHeal,
					TargetHP:   p.HP,
					IsKill:     false,
					AttackType: "heal",
					X:          p.X,
					Y:          p.Y + 2.8,
					Z:          p.Z,
				})
			}
		}
	} else {
		p.Timers.RegenTickAccum = 0
	}
}
```

### File: `internal\engine\weather.go` | Size: 1796 bytes | Ext: `.go` | Mod: 2026-11-26 23:16:34
```go
package engine
import (
	"fmt"
	"math/rand"
	"time"
	"dino-server-v2/internal/domain"
)
func (e *GameEngine) stepWeatherLocked(dt float64) {
	e.store.WeatherTimer -= dt
	if e.store.WeatherTimer > 0 {
		return
	}
	prev := e.store.Weather
	r := rand.Float64()
	switch prev {
	case domain.WeatherClear:
		if r < 0.55 {
			e.store.Weather = domain.WeatherFog
			e.store.WeatherTimer = 65 + rand.Float64()*40
		} else {
			e.store.Weather = domain.WeatherRain
			e.store.WeatherTimer = 70 + rand.Float64()*45
		}
	case domain.WeatherFog:
		if r < 0.50 {
			e.store.Weather = domain.WeatherRain
			e.store.WeatherTimer = 70 + rand.Float64()*45
		} else {
			e.store.Weather = domain.WeatherClear
			e.store.WeatherTimer = 95 + rand.Float64()*50
		}
	case domain.WeatherRain:
		if r < 0.42 {
			e.store.Weather = domain.WeatherStorm
			e.store.WeatherTimer = 55 + rand.Float64()*35
		} else {
			e.store.Weather = domain.WeatherClear
			e.store.WeatherTimer = 95 + rand.Float64()*55
		}
	default:
		e.store.Weather = domain.WeatherFog
		e.store.WeatherTimer = 55 + rand.Float64()*35
	}
	if e.store.Weather == prev {
		return
	}
	msg := "☀️ Bầu trời đã quang đãng trở lại."
	switch e.store.Weather {
	case domain.WeatherFog:
		msg = "🌫️ Sương mù dày đặc đang bao phủ khu rừng..."
	case domain.WeatherRain:
		msg = "🌧️ Trời bắt đầu đổ mưa rào (giảm tụt khát)."
	case domain.WeatherStorm:
		msg = "⛈️ Bão giông tiền sử kéo đến kèm sấm chớp!"
	}
	e.store.AppendChatLocked(domain.ChatMessage{
		ID:        fmt.Sprintf("weather-%d", time.Now().UnixNano()),
		Sender:    "ISLE",
		Text:      msg,
		IsSystem:  true,
		Timestamp: time.Now().UnixMilli(),
	})
}
```

### File: `internal\protocol\mapper.go` | Size: 3198 bytes | Ext: `.go` | Mod: 2026-11-29 23:35:56
```go
package protocol
import (
	"math"
	"dino-server-v2/internal/domain"
)
func round2(v float64) float64 { return math.Round(v*100) / 100 }
func round3(v float64) float64 { return math.Round(v*1000) / 1000 }
func EntityToDTO(src *domain.Entity) *PlayerDTO {
	return &PlayerDTO{
		ID:              src.ID,
		Name:            src.Name,
		Model:           src.Model,
		Diet:            src.Diet,
		X:               round2(src.X),
		Y:               round2(src.Y),
		Z:               round2(src.Z),
		Rotation:        round3(src.Rotation),
		AnimState:       src.AnimState,
		HP:              src.HP,
		MaxHP:           src.MaxHP,
		Hunger:          round2(src.Hunger),
		Thirst:          round2(src.Thirst),
		Growth:          round3(src.Growth),
		BleedTimer:      round2(src.BleedTimer),
		BoneBreakTimer:  round2(src.BoneBreakTimer),
		SpecialCDLeft:   round2(src.SpecialCDLeft),
		Kills:           src.Kills,
		IsResting:       src.IsResting,
		RestUnlockLeft:  src.RestUnlockLeft,
		CombatTimerLeft: src.CombatTimerLeft,
		RegenRate:       src.RegenRate,
		IsCrouching:     src.IsCrouching,
		PackID:          src.PackID,
		PackInviteFrom:  src.PackInviteFrom,
		PackInviteName:  src.PackInviteName,
		RespawnSeq:      src.RespawnSeq,
		LastKilledBy:    src.LastKilledBy,
		IsDead:          src.IsDead,
		IsAI:            src.IsAI,
		AIState:         src.AI.State,
	}
}
func MapPlayersToDTO(entities map[string]*domain.Entity) map[string]*PlayerDTO {
	out := make(map[string]*PlayerDTO, len(entities))
	for id, e := range entities {
		out[id] = EntityToDTO(e)
	}
	return out
}
func MapFoodsToDTO(foods map[string]*domain.WorldFood) map[string]*WorldFoodDTO {
	out := make(map[string]*WorldFoodDTO, len(foods))
	for id, f := range foods {
		out[id] = &WorldFoodDTO{
			ID:        f.ID,
			Type:      f.Type,
			X:         round2(f.X),
			Z:         round2(f.Z),
			Amount:    f.Amount,
			MaxAmount: f.MaxAmount,
		}
	}
	return out
}
func MapBloodTrailsToDTO(trails []domain.BloodTrail) []BloodTrailDTO {
	if len(trails) == 0 {
		return nil
	}
	out := make([]BloodTrailDTO, len(trails))
	for i, bt := range trails {
		out[i] = BloodTrailDTO{
			ID: bt.ID,
			X:  round2(bt.X),
			Z:  round2(bt.Z),
		}
	}
	return out
}
func MapCombatEventsToDTO(events []domain.CombatEvent) []CombatEventDTO {
	if len(events) == 0 {
		return nil
	}
	out := make([]CombatEventDTO, len(events))
	for i, ev := range events {
		out[i] = CombatEventDTO{
			ID:         ev.ID,
			AttackerID: ev.AttackerID,
			TargetID:   ev.TargetID,
			Damage:     ev.Damage,
			TargetHP:   ev.TargetHP,
			IsKill:     ev.IsKill,
			AttackType: ev.AttackType,
			X:          round2(ev.X),
			Y:          round2(ev.Y),
			Z:          round2(ev.Z),
		}
	}
	return out
}
func MapChatsToDTO(chats []domain.ChatMessage) []ChatMessageDTO {
	if len(chats) == 0 {
		return nil
	}
	out := make([]ChatMessageDTO, len(chats))
	for i, c := range chats {
		out[i] = ChatMessageDTO{
			ID:        c.ID,
			Sender:    c.Sender,
			Text:      c.Text,
			IsSystem:  c.IsSystem,
			Timestamp: c.Timestamp,
		}
	}
	return out
}
```

### File: `internal\protocol\messages.go` | Size: 3847 bytes | Ext: `.go` | Mod: 2026-11-29 23:35:54
```go
package protocol
import "encoding/json"
type PlayerDTO struct {
	ID              string  `json:"id"`
	Name            string  `json:"name"`
	Model           string  `json:"model"`
	Diet            string  `json:"diet"`
	X               float64 `json:"x"`
	Y               float64 `json:"y"`
	Z               float64 `json:"z"`
	Rotation        float64 `json:"rot"`
	AnimState       string  `json:"anim"`
	HP              int     `json:"hp"`
	MaxHP           int     `json:"maxHp"`
	Hunger          float64 `json:"hunger"`
	Thirst          float64 `json:"thirst"`
	Growth          float64 `json:"growth"`
	BleedTimer      float64 `json:"bleed"`
	BoneBreakTimer  float64 `json:"boneBreak"`
	SpecialCDLeft   float64 `json:"specialCd"`
	Kills           int     `json:"kills"`
	IsResting       bool    `json:"isResting"`
	RestUnlockLeft  float64 `json:"restUnlockLeft"`
	CombatTimerLeft float64 `json:"combatTimerLeft"`
	RegenRate       int     `json:"regenRate"`
	IsCrouching     bool    `json:"isCrouching"`
	PackID          string  `json:"packId,omitempty"`
	PackInviteFrom  string  `json:"packInviteFrom,omitempty"`
	PackInviteName  string  `json:"packInviteName,omitempty"`
	RespawnSeq      int     `json:"respawnSeq"`
	LastKilledBy    string  `json:"lastKilledBy,omitempty"`
	IsDead          bool    `json:"isDead,omitempty"`
	IsAI            bool    `json:"isAi"`
	AIState         string  `json:"aiState,omitempty"`
}
type WorldFoodDTO struct {
	ID        string  `json:"id"`
	Type      string  `json:"type"`
	X         float64 `json:"x"`
	Z         float64 `json:"z"`
	Amount    int     `json:"amount"`
	MaxAmount int     `json:"maxAmount"`
}
type BloodTrailDTO struct {
	ID string  `json:"id"`
	X  float64 `json:"x"`
	Z  float64 `json:"z"`
}
type CombatEventDTO struct {
	ID         string  `json:"id"`
	AttackerID string  `json:"attackerId"`
	TargetID   string  `json:"targetId"`
	Damage     int     `json:"damage"`
	TargetHP   int     `json:"targetHp"`
	IsKill     bool    `json:"isKill"`
	AttackType string  `json:"attackType"`
	X          float64 `json:"x"`
	Y          float64 `json:"y"`
	Z          float64 `json:"z"`
}
type ChatMessageDTO struct {
	ID        string `json:"id"`
	Sender    string `json:"sender"`
	Text      string `json:"text"`
	IsSystem  bool   `json:"isSystem,omitempty"`
	Timestamp int64  `json:"ts"`
}
type InboundMessage struct {
	Type    string          `json:"type"`
	Payload json.RawMessage `json:"payload"`
}
type JoinPayload struct {
	Name  string `json:"name"`
	Model string `json:"model,omitempty"`
}
type MovePayload struct {
	X         float64 `json:"x"`
	Y         float64 `json:"y,omitempty"`
	Z         float64 `json:"z"`
	Rotation  float64 `json:"rotation"`
	AnimState string  `json:"animState"`
}
type AttackPayload struct {
	AttackType string `json:"attackType"`
}
type ChatPayload struct {
	Text string `json:"text"`
}
type CrouchPayload struct {
	Crouching bool `json:"crouching"`
}
type RoarPayload struct {
	CallType int `json:"callType"`
}
type PackPayload struct {
	TargetID string `json:"targetId"`
}
type OutboundMessage struct {
	Type        string                   `json:"type"`
	ID          string                   `json:"id,omitempty"`
	Players     map[string]*PlayerDTO    `json:"players,omitempty"`
	Foods       map[string]*WorldFoodDTO `json:"foods,omitempty"`
	BloodTrails []BloodTrailDTO          `json:"bloodTrails,omitempty"`
	Events      []CombatEventDTO         `json:"events,omitempty"`
	Chats       []ChatMessageDTO         `json:"chats,omitempty"`
	WorldTime   float64                  `json:"worldTime"`
	Weather     string                   `json:"weather,omitempty"`
	Message     string                   `json:"message,omitempty"`
}
```

### File: `internal\store\memory_store.go` | Size: 3591 bytes | Ext: `.go` | Mod: 2026-11-26 23:13:55
```go
package store
import (
	"sync"
	"dino-server-v2/internal/domain"
	"dino-server-v2/internal/protocol"
)
const MaxBloodTrails = 44
type MemoryStore struct {
	mu                  sync.RWMutex
	Entities            map[string]*domain.Entity
	Foods               map[string]*domain.WorldFood
	BloodTrails         []domain.BloodTrail
	PendingCombatEvents []domain.CombatEvent
	PendingChats        []domain.ChatMessage
	WorldTime           float64
	Weather             string
	WeatherTimer        float64
	FoodsDirty          bool
	BloodDirty          bool
}
func NewMemoryStore(initialFoods map[string]*domain.WorldFood, defaultDay float64) *MemoryStore {
	if initialFoods == nil {
		initialFoods = make(map[string]*domain.WorldFood)
	}
	return &MemoryStore{
		Entities:            make(map[string]*domain.Entity, 32),
		Foods:               initialFoods,
		BloodTrails:         make([]domain.BloodTrail, 0, MaxBloodTrails+4),
		PendingCombatEvents: make([]domain.CombatEvent, 0, 16),
		PendingChats:        make([]domain.ChatMessage, 0, 8),
		WorldTime:           defaultDay,
		Weather:             domain.WeatherClear,
		WeatherTimer:        95.0,
		FoodsDirty:          true,
		BloodDirty:          true,
	}
}
func (s *MemoryStore) Lock()    { s.mu.Lock() }
func (s *MemoryStore) Unlock()  { s.mu.Unlock() }
func (s *MemoryStore) RLock()   { s.mu.RLock() }
func (s *MemoryStore) RUnlock() { s.mu.RUnlock() }
func (s *MemoryStore) AppendChatLocked(msg domain.ChatMessage) {
	s.PendingChats = append(s.PendingChats, msg)
}
func (s *MemoryStore) AppendCombatEventLocked(evt domain.CombatEvent) {
	s.PendingCombatEvents = append(s.PendingCombatEvents, evt)
}
func (s *MemoryStore) AddBloodTrailLocked(bt domain.BloodTrail) {
	s.BloodTrails = append(s.BloodTrails, bt)
	if len(s.BloodTrails) > MaxBloodTrails {
		s.BloodTrails = s.BloodTrails[len(s.BloodTrails)-MaxBloodTrails:]
	}
	s.BloodDirty = true
}
func (s *MemoryStore) StatusSummary() (entitiesCount, foodsCount int, worldTime float64, weather string) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return len(s.Entities), len(s.Foods), s.WorldTime, s.Weather
}
func (s *MemoryStore) GetFullSnapshot() (
	map[string]*protocol.PlayerDTO,
	map[string]*protocol.WorldFoodDTO,
	[]protocol.BloodTrailDTO,
	float64,
	string,
) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return protocol.MapPlayersToDTO(s.Entities),
		protocol.MapFoodsToDTO(s.Foods),
		protocol.MapBloodTrailsToDTO(s.BloodTrails),
		s.WorldTime,
		s.Weather
}
func (s *MemoryStore) FlushTickSnapshotLocked(forceAux bool) (
	map[string]*protocol.PlayerDTO,
	map[string]*protocol.WorldFoodDTO,
	[]protocol.BloodTrailDTO,
	[]protocol.CombatEventDTO,
	[]protocol.ChatMessageDTO,
	float64,
	string,
) {
	pSnap := protocol.MapPlayersToDTO(s.Entities)
	var fSnap map[string]*protocol.WorldFoodDTO
	if s.FoodsDirty || forceAux {
		fSnap = protocol.MapFoodsToDTO(s.Foods)
		s.FoodsDirty = false
	}
	var bSnap []protocol.BloodTrailDTO
	if s.BloodDirty || forceAux {
		bSnap = protocol.MapBloodTrailsToDTO(s.BloodTrails)
		s.BloodDirty = false
	}
	var events []protocol.CombatEventDTO
	if len(s.PendingCombatEvents) > 0 {
		events = protocol.MapCombatEventsToDTO(s.PendingCombatEvents)
		s.PendingCombatEvents = s.PendingCombatEvents[:0]
	}
	var chats []protocol.ChatMessageDTO
	if len(s.PendingChats) > 0 {
		chats = protocol.MapChatsToDTO(s.PendingChats)
		s.PendingChats = s.PendingChats[:0]
	}
	return pSnap, fSnap, bSnap, events, chats, s.WorldTime, s.Weather
}
```

### File: `internal\transport\client.go` | Size: 2054 bytes | Ext: `.go` | Mod: 2026-11-26 23:23:16
```go
package transport
import (
	"log"
	"sync"
	"time"
	"github.com/gorilla/websocket"
)
const (
	writeWait      = 10 * time.Second
	pongWait       = 60 * time.Second
	pingPeriod     = (pongWait * 9) / 10
	maxMessageSize = 4096
)
type Client struct {
	Hub    *Hub
	Conn   *websocket.Conn
	Send   chan []byte
	ID     string
	Name   string
	sendMu sync.Mutex
	closed bool
}
func (c *Client) TrySend(msg []byte) bool {
	c.sendMu.Lock()
	defer c.sendMu.Unlock()
	if c.closed {
		return false
	}
	select {
	case c.Send <- msg:
		return true
	default:
		return false
	}
}
func (c *Client) CloseSend() {
	c.sendMu.Lock()
	if !c.closed {
		c.closed = true
		close(c.Send)
	}
	c.sendMu.Unlock()
}
func (c *Client) ReadPump() {
	defer func() {
		c.Hub.Unregister(c)
		_ = c.Conn.Close()
	}()
	c.Conn.SetReadLimit(maxMessageSize)
	_ = c.Conn.SetReadDeadline(time.Now().Add(pongWait))
	c.Conn.SetPongHandler(func(string) error {
		_ = c.Conn.SetReadDeadline(time.Now().Add(pongWait))
		return nil
	})
	sendFn := func(b []byte) {
		c.TrySend(b)
	}
	for {
		_, message, err := c.Conn.ReadMessage()
		if err != nil {
			if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseAbnormalClosure) {
				log.Printf("[Client %s] Read error: %v", c.ID, err)
			}
			break
		}
		c.Hub.handler.HandleMessage(c.ID, &c.Name, sendFn, message)
	}
}
func (c *Client) WritePump() {
	ticker := time.NewTicker(pingPeriod)
	defer func() {
		ticker.Stop()
		_ = c.Conn.Close()
	}()
	for {
		select {
		case message, ok := <-c.Send:
			_ = c.Conn.SetWriteDeadline(time.Now().Add(writeWait))
			if !ok {
				_ = c.Conn.WriteMessage(websocket.CloseMessage, []byte{})
				return
			}
			if err := c.Conn.WriteMessage(websocket.TextMessage, message); err != nil {
				return
			}
		case <-ticker.C:
			_ = c.Conn.SetWriteDeadline(time.Now().Add(writeWait))
			if err := c.Conn.WriteMessage(websocket.PingMessage, nil); err != nil {
				return
			}
		}
	}
}
```

### File: `internal\transport\hub.go` | Size: 3361 bytes | Ext: `.go` | Mod: 2026-11-26 23:23:26
```go
package transport
import (
	"context"
	"crypto/rand"
	"fmt"
	"log"
	"net/http"
	"sync"
	"sync/atomic"
	"github.com/gorilla/websocket"
)
var upgrader = websocket.Upgrader{
	ReadBufferSize:  2048,
	WriteBufferSize: 4096,
	CheckOrigin: func(r *http.Request) bool {
		return true
	},
}
type MessageHandler interface {
	HandleMessage(clientID string, clientName *string, sendFn func([]byte), rawMsg []byte)
	HandleDisconnect(clientID string)
}
func GenerateUUID() string {
	b := make([]byte, 16)
	_, _ = rand.Read(b)
	b[6] = (b[6] & 0x0f) | 0x40
	b[8] = (b[8] & 0x3f) | 0x80
	return fmt.Sprintf("%x-%x-%x-%x-%x", b[0:4], b[4:6], b[6:8], b[8:10], b[10:])
}
type Hub struct {
	clients    map[*Client]bool
	broadcast  chan []byte
	register   chan *Client
	unregister chan *Client
	handler    MessageHandler
	mu         sync.Mutex
	count      atomic.Int32
}
func NewHub(handler MessageHandler) *Hub {
	return &Hub{
		clients:    make(map[*Client]bool),
		broadcast:  make(chan []byte, 256),
		register:   make(chan *Client, 64),
		unregister: make(chan *Client, 64),
		handler:    handler,
	}
}
func (h *Hub) ClientCount() int {
	return int(h.count.Load())
}
func (h *Hub) Broadcast(msg []byte) {
	if h.count.Load() == 0 {
		return
	}
	select {
	case h.broadcast <- msg:
	default:
	}
}
func (h *Hub) Unregister(c *Client) {
	select {
	case h.unregister <- c:
	default:
	}
}
func (h *Hub) Run(ctx context.Context) {
	for {
		select {
		case <-ctx.Done():
			h.closeAllClients()
			return
		case client := <-h.register:
			h.mu.Lock()
			h.clients[client] = true
			h.count.Store(int32(len(h.clients)))
			h.mu.Unlock()
			log.Printf("[Hub] Client connected: %s (online=%d)", client.ID, h.ClientCount())
		case client := <-h.unregister:
			removed := false
			h.mu.Lock()
			if _, ok := h.clients[client]; ok {
				delete(h.clients, client)
				h.count.Store(int32(len(h.clients)))
				removed = true
			}
			h.mu.Unlock()
			if removed {
				client.CloseSend()
				h.handler.HandleDisconnect(client.ID)
				log.Printf("[Hub] Client disconnected: %s (%s)", client.Name, client.ID)
			}
		case message := <-h.broadcast:
			var dropped []*Client
			h.mu.Lock()
			for client := range h.clients {
				if !client.TrySend(message) {
					delete(h.clients, client)
					dropped = append(dropped, client)
				}
			}
			if len(dropped) > 0 {
				h.count.Store(int32(len(h.clients)))
			}
			h.mu.Unlock()
			for _, client := range dropped {
				client.CloseSend()
				h.handler.HandleDisconnect(client.ID)
				log.Printf("[Hub] Dropped slow client: %s", client.ID)
			}
		}
	}
}
func (h *Hub) closeAllClients() {
	h.mu.Lock()
	all := make([]*Client, 0, len(h.clients))
	for c := range h.clients {
		all = append(all, c)
		delete(h.clients, c)
	}
	h.count.Store(0)
	h.mu.Unlock()
	for _, c := range all {
		c.CloseSend()
		_ = c.Conn.Close()
	}
}
func ServeWs(hub *Hub, w http.ResponseWriter, r *http.Request) {
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Println("[ServeWs] Upgrade error:", err)
		return
	}
	client := &Client{
		Hub:  hub,
		Conn: conn,
		Send: make(chan []byte, 256),
		ID:   GenerateUUID(),
	}
	hub.register <- client
	go client.WritePump()
	go client.ReadPump()
}
```

### File: `internal\transport\router.go` | Size: 3183 bytes | Ext: `.go` | Mod: 2026-11-29 23:35:57
```go
package transport
import (
	"encoding/json"
	"log"
	"strings"
	"dino-server-v2/internal/engine"
	"dino-server-v2/internal/protocol"
)
type WSRouter struct {
	engine *engine.GameEngine
}
func NewWSRouter(eng *engine.GameEngine) *WSRouter {
	return &WSRouter{engine: eng}
}
func (r *WSRouter) HandleMessage(
	clientID string,
	clientName *string,
	sendFn func([]byte),
	rawMsg []byte,
) {
	var inbound protocol.InboundMessage
	if err := json.Unmarshal(rawMsg, &inbound); err != nil {
		return
	}
	switch inbound.Type {
	case "JOIN":
		var payload protocol.JoinPayload
		if err := json.Unmarshal(inbound.Payload, &payload); err != nil {
			return
		}
		name := strings.TrimSpace(payload.Name)
		if name == "" {
			name = "Wild Raptor"
		}
		*clientName = name
		modelType := strings.TrimSpace(payload.Model)
		if modelType == "" {
			modelType = "trex"
		}
		r.engine.AddPlayer(clientID, name, modelType)
		playersSnap, foodsSnap, bloodSnap, worldTime, weather := r.engine.GetFullSnapshot()
		initResp := protocol.OutboundMessage{
			Type:        "INIT",
			ID:          clientID,
			Players:     playersSnap,
			Foods:       foodsSnap,
			BloodTrails: bloodSnap,
			WorldTime:   worldTime,
			Weather:     weather,
		}
		if respBytes, err := json.Marshal(initResp); err == nil {
			sendFn(respBytes)
		}
		log.Printf("[Router] Player joined: %s (%s) model=%s", name, clientID, modelType)
	case "LEAVE":
		r.engine.RemovePlayer(clientID)
	case "RESPAWN":
		r.engine.RespawnPlayer(clientID)
	case "MOVE":
		var payload protocol.MovePayload
		if err := json.Unmarshal(inbound.Payload, &payload); err == nil {
			r.engine.UpdatePlayerMove(clientID, payload.X, payload.Z, payload.Rotation, payload.AnimState)
		}
	case "ATTACK":
		var payload protocol.AttackPayload
		if err := json.Unmarshal(inbound.Payload, &payload); err == nil {
			r.engine.ProcessPlayerAttack(clientID, payload.AttackType)
		}
	case "SPECIAL":
		r.engine.ProcessPlayerSpecial(clientID)
	case "INTERACT":
		r.engine.ProcessInteract(clientID)
	case "CHAT":
		var payload protocol.ChatPayload
		if err := json.Unmarshal(inbound.Payload, &payload); err == nil {
			sender := *clientName
			if sender == "" {
				sender = "Dino"
			}
			r.engine.AddChatMessage(sender, payload.Text, false)
		}
	case "REST":
		r.engine.ToggleRest(clientID)
	case "CROUCH":
		var payload protocol.CrouchPayload
		if err := json.Unmarshal(inbound.Payload, &payload); err == nil {
			r.engine.SetCrouch(clientID, payload.Crouching)
		}
	case "ROAR":
		var payload protocol.RoarPayload
		if err := json.Unmarshal(inbound.Payload, &payload); err == nil {
			r.engine.ProcessRoar(clientID, payload.CallType)
		}
	case "PACK_INVITE":
		var payload protocol.PackPayload
		if err := json.Unmarshal(inbound.Payload, &payload); err == nil {
			r.engine.InviteToPack(clientID, payload.TargetID)
		}
	case "PACK_ACCEPT":
		r.engine.AcceptPackInvite(clientID)
	case "PACK_LEAVE":
		r.engine.LeavePack(clientID)
	}
}
func (r *WSRouter) HandleDisconnect(clientID string) {
	r.engine.RemovePlayer(clientID)
}
```

### File: `internal\world\obstacles.go` | Size: 7197 bytes | Ext: `.go` | Mod: 2026-11-30 01:11:52
```go
package world
import "math"
const collisionGridDim = 30
type RockObstacle struct {
	X      float64
	Z      float64
	Radius float64
	BaseY  float64
	TopY   float64
	IsTree bool
}
type footprintSample struct {
	hCenter float64
	hMin    float64
	hMax    float64
}
func (w *World) sampleFootprint(x, z, r float64) footprintSample {
	if r < 0.6 {
		r = 0.6
	}
	hc := w.GetMeshTerrainHeight(x, z)
	hl := w.GetMeshTerrainHeight(x-r, z)
	hr := w.GetMeshTerrainHeight(x+r, z)
	hd := w.GetMeshTerrainHeight(x, z-r)
	hu := w.GetMeshTerrainHeight(x, z+r)
	minH := math.Min(hc, math.Min(math.Min(hl, hr), math.Min(hd, hu)))
	maxH := math.Max(hc, math.Max(math.Max(hl, hr), math.Max(hd, hu)))
	return footprintSample{hCenter: hc, hMin: minH, hMax: maxH}
}
func (w *World) buildRocks() []RockObstacle {
	count := w.Cfg.RockCount
	if count <= 0 {
		count = 140
	}
	rocks := make([]RockObstacle, 0, count*2)
	// 1. 140 tảng đá chuẩn hóa 1:1 khớp 100% với client_v2/wasm-core/src/foliage.rs
	for i := 0; i < count; i++ {
		angle := float64(i)*2.3999632 + float64(i%5)*0.11
		dist := 30.0 + math.Mod(float64(i)*19.37, 360.0)
		x := math.Cos(angle) * dist
		z := math.Sin(angle) * dist
		if math.Hypot(x-w.Cfg.OasisX, z-w.Cfg.OasisZ) < w.Cfg.OasisRadius+10.0 {
			continue
		}
		if math.Hypot(x-w.Cfg.HighlandLakeX, z-w.Cfg.HighlandLakeZ) < w.Cfg.HighlandLakeRadius+10.0 {
			continue
		}
		if w.GetMeshTerrainHeight(x, z) > 24.0 {
			continue
		}
		rx := 1.15 + float64(i%4)*0.72
		ry := 0.75 + float64(i%5)*0.58
		rz := 1.15 + float64(i%3)*0.78
		maxXZ := math.Max(rx, rz)
		fp := w.sampleFootprint(x, z, maxXZ*0.65)
		if fp.hMax-fp.hMin > ry*0.55+0.25 {
			continue
		}
		baseY := math.Max(fp.hMin, fp.hCenter-ry*0.32) - ry*0.12
		topY := baseY + ry
		if topY-fp.hCenter < 0.35 {
			continue
		}
		rocks = append(rocks, RockObstacle{
			X:      x,
			Z:      z,
			Radius: maxXZ * 0.86,
			BaseY:  baseY,
			TopY:   topY,
			IsTree: false,
		})
	}
	// 2. Đồng bộ thân cây cổ thụ khớp với client_v2/wasm-core/src/foliage.rs
	type treeSpec struct {
		count          int
		minDist        float64
		distSpan       float64
		distStep       float64
		phase          float64
		minY           float64
		maxY           float64
		scales         []float64
		footprintMult  float64
		maxReliefBase  float64
		maxReliefScale float64
		solidMin       float64
		trunkMult      float64
	}
	treeSpecs := []treeSpec{
		{
			count: 135, minDist: 34.0, distSpan: 355.0, distStep: 27.3, phase: 0.0,
			minY: -14.0, maxY: 23.0, scales: []float64{0.95, 1.45, 2.25, 3.20, 4.25},
			footprintMult: 0.6, maxReliefBase: 2.8, maxReliefScale: 0.15,
			solidMin: 2.0, trunkMult: 0.34,
		},
		{
			count: 95, minDist: 28.0, distSpan: 345.0, distStep: 23.7, phase: 0.85,
			minY: -14.0, maxY: 22.0, scales: []float64{3.2, 5.8, 9.4, 13.0},
			footprintMult: 0.18, maxReliefBase: 2.6, maxReliefScale: 0.05,
			solidMin: 8.0, trunkMult: 0.12,
		},
	}
	for _, sp := range treeSpecs {
		for i := 0; i < sp.count; i++ {
			fi := float64(i)
			angle := fi*2.3999632 + sp.phase + float64(i%7)*0.13
			dist := sp.minDist + math.Mod(fi*sp.distStep, sp.distSpan)
			x := math.Cos(angle) * dist
			z := math.Sin(angle) * dist
			if w.IsNearWater(x, z) {
				continue
			}
			s := sp.scales[i%len(sp.scales)]
			fp := w.sampleFootprint(x, z, s*sp.footprintMult)
			if fp.hCenter < sp.minY || fp.hCenter > sp.maxY {
				continue
			}
			if fp.hMax-fp.hMin > sp.maxReliefBase+s*sp.maxReliefScale {
				continue
			}
			if s >= sp.solidMin {
				rocks = append(rocks, RockObstacle{
					X:      x,
					Z:      z,
					Radius: s * sp.trunkMult,
					BaseY:  fp.hMin,
					TopY:   fp.hMin + 25.0,
					IsTree: true,
				})
			}
		}
	}
	return rocks
}
func clampCell(v float64, limit, invCell float64, maxIdx int) int {
	c := int(math.Floor((v + limit) * invCell))
	if c < 0 {
		return 0
	}
	if c > maxIdx {
		return maxIdx
	}
	return c
}
func (w *World) buildRockGrid() {
	dim := collisionGridDim
	limit := w.Cfg.IslandLimit
	if limit <= 0 {
		limit = 450.0
	}
	invCell := float64(dim) / (2.0 * limit)
	maxIdx := dim - 1
	cells := make([][]uint16, dim*dim)
	maxR := 0.0
	for idx, rock := range w.Rocks {
		if rock.Radius > maxR {
			maxR = rock.Radius
		}
		gx0 := clampCell(rock.X-rock.Radius, limit, invCell, maxIdx)
		gx1 := clampCell(rock.X+rock.Radius, limit, invCell, maxIdx)
		gz0 := clampCell(rock.Z-rock.Radius, limit, invCell, maxIdx)
		gz1 := clampCell(rock.Z+rock.Radius, limit, invCell, maxIdx)
		idx16 := uint16(idx)
		for gz := gz0; gz <= gz1; gz++ {
			rowOff := gz * dim
			for gx := gx0; gx <= gx1; gx++ {
				cells[rowOff+gx] = append(cells[rowOff+gx], idx16)
			}
		}
	}
	w.rockGrid = cells
	w.rockGridDim = dim
	w.rockGridLimit = limit
	w.rockGridInvCell = invCell
	w.maxRockRadius = maxR
}
func (w *World) ResolveObstacleCollision(x, z, entityRadius float64) (float64, float64) {
	rx, rz, _ := w.ResolveObstacleCollision3D(x, z, entityRadius, 0.0)
	return rx, rz
}
// ResolveObstacleCollision3D dùng Spatial Hash Grid O(1) + cho phép bước lên vòm đá khi độ nhô <= stepHeight.
func (w *World) ResolveObstacleCollision3D(x, z, entityRadius, stepHeight float64) (float64, float64, float64) {
	limit := w.Cfg.IslandLimit
	if len(w.rockGrid) == 0 || w.rockGridDim == 0 {
		rx := clamp(x, -limit, limit)
		rz := clamp(z, -limit, limit)
		return rx, rz, w.GetEntityGroundHeight(rx, rz)
	}
	baseGround := w.GetEntityGroundHeight(x, z)
	dim := w.rockGridDim
	maxIdx := dim - 1
	searchR := entityRadius + w.maxRockRadius
	gx0 := clampCell(x-searchR, w.rockGridLimit, w.rockGridInvCell, maxIdx)
	gx1 := clampCell(x+searchR, w.rockGridLimit, w.rockGridInvCell, maxIdx)
	gz0 := clampCell(z-searchR, w.rockGridLimit, w.rockGridInvCell, maxIdx)
	gz1 := clampCell(z+searchR, w.rockGridLimit, w.rockGridInvCell, maxIdx)
	var visited [16]uint64
	supportY := math.Inf(-1)
	for gz := gz0; gz <= gz1; gz++ {
		rowOff := gz * dim
		for gx := gx0; gx <= gx1; gx++ {
			for _, idx16 := range w.rockGrid[rowOff+gx] {
				idx := int(idx16)
				if idx < 1024 {
					word := idx >> 6
					mask := uint64(1) << (idx & 63)
					if (visited[word] & mask) != 0 {
						continue
					}
					visited[word] |= mask
				}
				rock := &w.Rocks[idx]
				dx := x - rock.X
				dz := z - rock.Z
				distSq := dx*dx + dz*dz
				protrusion := math.Max(0.0, rock.TopY-baseGround)
				if !rock.IsTree && stepHeight > 0 && protrusion <= stepHeight {
					walkR := rock.Radius + entityRadius*0.35
					walkRSq := walkR * walkR
					if distSq < walkRSq {
						t := clamp(1.0-distSq/walkRSq, 0.0, 1.0)
						rockH := math.Max(0.0, rock.TopY-rock.BaseY)
						surfaceY := rock.BaseY + rockH*math.Sqrt(t)
						if surfaceY > supportY {
							supportY = surfaceY
						}
					}
					continue
				}
				minDist := rock.Radius + entityRadius
				if distSq < minDist*minDist {
					if distSq < 0.000001 {
						x += minDist
					} else {
						dist := math.Sqrt(distSq)
						push := minDist - dist
						x += (dx / dist) * push
						z += (dz / dist) * push
					}
				}
			}
		}
	}
	rx := clamp(x, -limit, limit)
	rz := clamp(z, -limit, limit)
	finalY := math.Max(w.GetEntityGroundHeight(rx, rz), supportY)
	return rx, rz, finalY
}
```

### File: `internal\world\spawner.go` | Size: 1995 bytes | Ext: `.go` | Mod: 2026-11-26 23:13:45
```go
package world
import (
	"fmt"
	"math"
	"math/rand"
	"time"
	"dino-server-v2/internal/domain"
)
func (w *World) CreateInitialPlants() map[string]*domain.WorldFood {
	count := w.Cfg.InitialPlantCount
	if count <= 0 {
		count = 24
	}
	foods := make(map[string]*domain.WorldFood, count)
	for i := 0; i < count; i++ {
		angle := float64(i) * 2.3999632
		dist := 35.0 + math.Mod(float64(i)*31.7, 310.0)
		x := math.Cos(angle) * dist
		z := math.Sin(angle) * dist
		if w.IsNearWater(x, z) || w.GetTerrainHeight(x, z) > 20.0 {
			x = math.Cos(angle) * 48.0
			z = math.Sin(angle) * 48.0
		}
		id := fmt.Sprintf("plant-%d", i+1)
		foods[id] = &domain.WorldFood{
			ID:        id,
			Type:      "plant",
			X:         math.Round(x*100) / 100,
			Z:         math.Round(z*100) / 100,
			Amount:    100,
			MaxAmount: 100,
			ExpiresAt: 0,
		}
	}
	return foods
}
func (w *World) CreateCarcass(targetID string, x, z float64, now time.Time) *domain.WorldFood {
	return &domain.WorldFood{
		ID:        fmt.Sprintf("meat-%d-%s", now.UnixNano(), targetID),
		Type:      "meat",
		X:         math.Round(x*100) / 100,
		Z:         math.Round(z*100) / 100,
		Amount:    100,
		MaxAmount: 100,
		ExpiresAt: now.Add(120 * time.Second).Unix(),
	}
}
func (w *World) PickSafeRespawn(minR, maxR, entityRadius float64) (float64, float64, float64) {
	span := maxR - minR
	if span <= 0 {
		span = 100.0
	}
	for attempt := 0; attempt < 8; attempt++ {
		angle := rand.Float64() * 2 * math.Pi
		r := minR + rand.Float64()*span
		rx, rz := w.ResolveObstacleCollision(math.Cos(angle)*r, math.Sin(angle)*r, entityRadius)
		if !w.IsInsideLake(rx, rz) && w.GetTerrainHeight(rx, rz) < 22.0 {
			return rx, w.GetEntityGroundHeight(rx, rz), rz
		}
	}
	angle := rand.Float64() * 2 * math.Pi
	r := minR + rand.Float64()*span
	rx, rz := w.ResolveObstacleCollision(math.Cos(angle)*r, math.Sin(angle)*r, entityRadius)
	return rx, w.GetEntityGroundHeight(rx, rz), rz
}
```

### File: `internal\world\terrain.go` | Size: 4342 bytes | Ext: `.go` | Mod: 2026-11-30 00:21:09
```go
package world
import (
	"math"
	"dino-server-v2/internal/domain"
)
type World struct {
	Cfg   domain.WorldConfig
	Rocks []RockObstacle
	heightGrid  []float64
	gridSegs    int
	gridHalf    float64
	gridInvCell float64
	rockGrid        [][]uint16
	rockGridDim     int
	rockGridLimit   float64
	rockGridInvCell float64
	maxRockRadius   float64
}
func NewWorld(cfg domain.WorldConfig) *World {
	w := &World{Cfg: cfg}
	w.buildHeightGrid()
	w.Rocks = w.buildRocks()
	w.buildRockGrid()
	return w
}
func clamp(v, minV, maxV float64) float64 {
	if v < minV {
		return minV
	}
	if v > maxV {
		return maxV
	}
	return v
}
func (w *World) buildHeightGrid() {
	segs := w.Cfg.TerrainSegments
	if segs < 1 {
		segs = 128
	}
	size := w.Cfg.TerrainSize
	if size <= 0 {
		size = 1200.0
	}
	half := size * 0.5
	cell := size / float64(segs)
	w.gridSegs = segs
	w.gridHalf = half
	w.gridInvCell = 1.0 / cell
	row := segs + 1
	w.heightGrid = make([]float64, row*row)
	for iz := 0; iz <= segs; iz++ {
		z := float64(iz)*cell - half
		for ix := 0; ix <= segs; ix++ {
			x := float64(ix)*cell - half
			w.heightGrid[iz*row+ix] = w.GetTerrainHeight(x, z)
		}
	}
}
// GetMeshTerrainHeight tra cứu độ cao O(1) từ heightGrid trong RAM, khớp 100% đường chéo u+v<=1 của Rust WASM.
func (w *World) GetMeshTerrainHeight(x, z float64) float64 {
	if len(w.heightGrid) == 0 {
		return w.GetTerrainHeight(x, z)
	}
	maxG := float64(w.gridSegs) - 0.0001
	gx := clamp((x+w.gridHalf)*w.gridInvCell, 0.0, maxG)
	gz := clamp((z+w.gridHalf)*w.gridInvCell, 0.0, maxG)
	ix := int(math.Floor(gx))
	iz := int(math.Floor(gz))
	ix1 := ix + 1
	if ix1 > w.gridSegs {
		ix1 = w.gridSegs
	}
	iz1 := iz + 1
	if iz1 > w.gridSegs {
		iz1 = w.gridSegs
	}
	u := gx - float64(ix)
	v := gz - float64(iz)
	row := w.gridSegs + 1
	hD := w.heightGrid[iz*row+ix1]
	hB := w.heightGrid[iz1*row+ix]
	if u+v <= 1.0 {
		hA := w.heightGrid[iz*row+ix]
		return hA + u*(hD-hA) + v*(hB-hA)
	}
	hC := w.heightGrid[iz1*row+ix1]
	return hC + (1.0-u)*(hB-hC) + (1.0-v)*(hD-hC)
}
// GetTerrainHeight khớp 100% với công thức mặt đất ở Client Native (Rust) & HUD Map.
func (w *World) GetTerrainHeight(x, z float64) float64 {
	distOrigin := math.Hypot(x, z)
	hills := math.Sin(x*0.011)*math.Cos(z*0.011)*11.0 +
		math.Sin(x*0.024+z*0.017)*4.5 +
		math.Cos(x*0.0055-z*0.0065)*9.0
	dPeak1 := math.Hypot(x-210.0, z-170.0)
	if dPeak1 < 120.0 {
		t := 1.0 - dPeak1/120.0
		hills += t * t * 34.0
	}
	dPeak2 := math.Hypot(x+220.0, z+160.0)
	if dPeak2 < 130.0 {
		t := 1.0 - dPeak2/130.0
		hills += t * t * 38.0
	}
	dValley := math.Hypot(x+140.0, z-20.0)
	if dValley < 110.0 {
		t := 1.0 - dValley/110.0
		hills -= t * t * 8.0
	}
	spawnWeight := clamp((distOrigin-32.0)/55.0, 0.0, 1.0)
	h := 0.8 + hills*spawnWeight
	dOasis := math.Hypot(x-w.Cfg.OasisX, z-w.Cfg.OasisZ)
	if dOasis < w.Cfg.OasisRadius+18.0 {
		t := clamp((dOasis-w.Cfg.OasisRadius)/18.0, 0.0, 1.0)
		t = t * t * (3.0 - 2.0*t)
		h = -2.2*(1.0-t) + h*t
	}
	dLake2 := math.Hypot(x-w.Cfg.HighlandLakeX, z-w.Cfg.HighlandLakeZ)
	if dLake2 < w.Cfg.HighlandLakeRadius+22.0 {
		t := clamp((dLake2-w.Cfg.HighlandLakeRadius)/22.0, 0.0, 1.0)
		t = t * t * (3.0 - 2.0*t)
		h = -2.2*(1.0-t) + h*t
	}
	if distOrigin > 370.0 {
		angle := math.Atan2(z, x)
		edgeT := (distOrigin - 370.0) / 140.0
		ridge := 0.72 + 0.28*math.Sin(angle*7.0) + 0.14*math.Cos(angle*13.0)
		h += edgeT * edgeT * 62.0 * ridge
	}
	return h
}
func (w *World) IsInsideLake(x, z float64) bool {
	dx1, dz1 := x-w.Cfg.OasisX, z-w.Cfg.OasisZ
	r1 := w.Cfg.OasisRadius + 4.0
	if dx1*dx1+dz1*dz1 <= r1*r1 {
		return true
	}
	dx2, dz2 := x-w.Cfg.HighlandLakeX, z-w.Cfg.HighlandLakeZ
	r2 := w.Cfg.HighlandLakeRadius + 5.0
	return dx2*dx2+dz2*dz2 <= r2*r2
}
func (w *World) IsNearWater(x, z float64) bool {
	dx1, dz1 := x-w.Cfg.OasisX, z-w.Cfg.OasisZ
	r1 := w.Cfg.OasisRadius + 6.0
	if dx1*dx1+dz1*dz1 <= r1*r1 {
		return true
	}
	dx2, dz2 := x-w.Cfg.HighlandLakeX, z-w.Cfg.HighlandLakeZ
	r2 := w.Cfg.HighlandLakeRadius + 6.0
	return dx2*dx2+dz2*dz2 <= r2*r2
}
// GetEntityGroundHeight trả về độ cao chân chạm đất từ Heightfield Cache (khớp 100% với Client WASM).
func (w *World) GetEntityGroundHeight(x, z float64) float64 {
	h := w.GetMeshTerrainHeight(x, z)
	if w.IsInsideLake(x, z) {
		return math.Max(w.Cfg.WaterLevel-0.85, h)
	}
	return h
}
```

