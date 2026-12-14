package ai

import (
	"math"
	"math/rand"
	"strconv"
	"sync"
	"sync/atomic"
	"time"

	"dino-server-v2/internal/config"
	"dino-server-v2/internal/domain"
	"dino-server-v2/internal/engine"
	"dino-server-v2/internal/store"
	"dino-server-v2/internal/world"
)

const (
	StateIdle   = "IDLE"
	StateWander = "WANDER"
	StateGraze  = "GRAZE"
	StateEat    = "EAT"
	StateChase  = "CHASE"
	StateAttack = "ATTACK"
	StateFlee   = "FLEE"
)

var aiEventSeq atomic.Uint64

func nextAIEventID(prefix, botID string) string {
	seq := aiEventSeq.Add(1)
	var stack [64]byte
	b := append(stack[:0], prefix...)
	b = strconv.AppendUint(b, seq, 10)
	b = append(b, '-')
	b = append(b, botID...)
	return string(b)
}

type AITuningConfig struct {
	BotVsBot        bool
	AggroScale      float64
	FleeHpRatio     float64
	SeparationForce float64
}

type Controller struct {
	reg           *config.Registry
	world         *world.World
	spawnerAccum  float64
	wildNestAccum float64
	spawnSeq      uint64
	tuningMu         sync.RWMutex
	tuning           AITuningConfig
	entityGrid       *store.SpatialGrid[*domain.Entity]
	sharedEntityGrid bool
	humanGrid        *store.SpatialGrid[*domain.Entity]
	foodGrid      *store.SpatialGrid[*domain.WorldFood]
	foodGridReady bool
	speciesCache  map[string]domain.SpeciesSpec
	groundCache   map[int64]float64
	tickSeq       uint64
	lodAccumDt    map[string]float64
	lodBotX       float64
	lodBotZ       float64
	lodNearHuman  bool
	lodHumanCheck func(*domain.Entity)
}

func NewController(reg *config.Registry, wld *world.World) *Controller {
	c := &Controller{
		reg:          reg,
		world:        wld,
		entityGrid:   store.NewSpatialGrid[*domain.Entity](64.0, 128),
		humanGrid:    store.NewSpatialGrid[*domain.Entity](128.0, 64),
		foodGrid:     store.NewSpatialGrid[*domain.WorldFood](128.0, 128),
		speciesCache: make(map[string]domain.SpeciesSpec, 16),
		groundCache:  make(map[int64]float64, 1024),
		lodAccumDt:   make(map[string]float64, 64),
		tuning: AITuningConfig{
			BotVsBot:        true,
			AggroScale:      1.0,
			FleeHpRatio:     0.25,
			SeparationForce: 1.4,
		},
	}
	c.initLodCheck()
	return c
}

func (c *Controller) initLodCheck() {
	const lodDistSq = 90.0 * 90.0
	c.lodHumanCheck = func(h *domain.Entity) {
		if c.lodNearHuman || h.IsDead {
			return
		}
		dx := h.X - c.lodBotX
		dz := h.Z - c.lodBotZ
		if dx*dx+dz*dz <= lodDistSq {
			c.lodNearHuman = true
		}
	}
}

func (c *Controller) getSpeciesCached(model string) domain.SpeciesSpec {
	if c.speciesCache == nil {
		c.speciesCache = make(map[string]domain.SpeciesSpec, 16)
	}
	if spec, ok := c.speciesCache[model]; ok {
		return spec
	}
	spec := c.reg.GetSpecies(model)
	c.speciesCache[model] = spec
	return spec
}

func (c *Controller) sampleGroundHeightCached(x, z float64) float64 {
	if c.world == nil {
		return 0
	}
	if c.groundCache == nil {
		c.groundCache = make(map[int64]float64, 1024)
	} else if len(c.groundCache) >= 4096 {
		clear(c.groundCache)
	}
	qx := int64(math.Floor(x * 0.5))
	qz := int64(math.Floor(z * 0.5))
	key := (qx << 32) | (qz & 0xffffffff)
	if h, ok := c.groundCache[key]; ok {
		return h
	}
	h := c.world.GetEntityGroundHeight(x, z)
	c.groundCache[key] = h
	return h
}

func (c *Controller) SetTuning(botVsBot bool, aggroScale, fleeHpRatio, separationForce float64) {
	if aggroScale < 0.3 {
		aggroScale = 0.3
	} else if aggroScale > 2.5 {
		aggroScale = 2.5
	}
	if fleeHpRatio < 0.05 {
		fleeHpRatio = 0.05
	} else if fleeHpRatio > 0.75 {
		fleeHpRatio = 0.75
	}
	if separationForce < 0 {
		separationForce = 0
	} else if separationForce > 3.5 {
		separationForce = 3.5
	}
	c.tuningMu.Lock()
	c.tuning = AITuningConfig{
		BotVsBot:        botVsBot,
		AggroScale:      aggroScale,
		FleeHpRatio:     fleeHpRatio,
		SeparationForce: separationForce,
	}
	c.tuningMu.Unlock()
}

// SetEntityGrid shares an external SpatialGrid (e.g. MemoryStore's entityGrid) with the AI controller
// so Step does not need to rebuild its own entity grid every tick.
func (c *Controller) SetEntityGrid(grid *store.SpatialGrid[*domain.Entity]) {
	if grid != nil {
		c.entityGrid = grid
		c.sharedEntityGrid = true
		return
	}
	c.sharedEntityGrid = false
}

func (c *Controller) getTuning() AITuningConfig {
	c.tuningMu.RLock()
	cfg := c.tuning
	c.tuningMu.RUnlock()
	return cfg
}

func (c *Controller) Step(
	entities map[string]*domain.Entity,
	foods map[string]*domain.WorldFood,
	dt float64,
	onDeath engine.DeathCallback,
) []domain.CombatEvent {
	var events []domain.CombatEvent
	now := time.Now()
	if !c.sharedEntityGrid {
		if c.entityGrid == nil {
			c.entityGrid = store.NewSpatialGrid[*domain.Entity](64.0, 128)
		}
		c.entityGrid.Reset()
	}
	if c.humanGrid == nil {
		c.humanGrid = store.NewSpatialGrid[*domain.Entity](128.0, 64)
	}
	if c.foodGrid == nil {
		c.foodGrid = store.NewSpatialGrid[*domain.WorldFood](128.0, 128)
	}
	c.humanGrid.Reset()
	c.foodGridReady = false

	humans := make([]*domain.Entity, 0, 16)
	for _, e := range entities {
		if !c.sharedEntityGrid && !e.IsDead {
			c.entityGrid.Insert(e.X, e.Z, e)
		}
		if !e.IsAI {
			humans = append(humans, e)
			c.humanGrid.Insert(e.X, e.Z, e)
		}
	}
	if c.world != nil && c.world.Cfg.InfiniteWorld {
		c.spawnerAccum += dt
		if c.spawnerAccum >= dynamicSpawnerInterval {
			c.spawnerAccum = 0
			c.stepDynamicSpawner(entities, humans, now)
		}
	}
	tuning := c.getTuning()
	c.tickSeq++
	if c.lodAccumDt == nil {
		c.lodAccumDt = make(map[string]float64, 64)
	} else if len(c.lodAccumDt) > 0 && (c.tickSeq&63 == 0 || len(c.lodAccumDt) > len(entities)*2) {
		for id := range c.lodAccumDt {
			if e, ok := entities[id]; !ok || e.IsDead || !e.IsAI {
				delete(c.lodAccumDt, id)
			}
		}
	}
	hasHumans := len(humans) > 0
	if c.lodHumanCheck == nil {
		c.initLodCheck()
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

		// AI Distance LOD: step passive, unprovoked, non-boss bots >90m from any human at 5Hz (every 4 ticks).
		isPassive := bot.AI.State == StateIdle || bot.AI.State == StateWander || bot.AI.State == StateGraze || bot.AI.State == StateEat
		if isPassive && bot.AI.ProvokedTimer <= 0 && !bot.IsBoss {
			c.lodNearHuman = false
			if hasHumans {
				c.lodBotX = bot.X
				c.lodBotZ = bot.Z
				c.humanGrid.QueryRadius(bot.X, bot.Z, 90.0, c.lodHumanCheck)
			}
			if !c.lodNearHuman && (botLodSlot(bot.ID)+c.tickSeq)&3 != 0 {
				c.lodAccumDt[bot.ID] += dt
				continue
			}
		}

		stepDt := dt
		if prevDt, ok := c.lodAccumDt[bot.ID]; ok {
			stepDt += prevDt
			delete(c.lodAccumDt, bot.ID)
		}

		spec := c.getSpeciesCached(bot.Model)
		bot.AI.StateTimer -= stepDt
		if bot.AI.ProvokedTimer > 0 {
			bot.AI.ProvokedTimer -= stepDt
			if bot.AI.ProvokedTimer <= 0 {
				bot.AI.ProvokedByID = ""
			}
		}
		senseRange := math.Max(spec.Bot.AggroRange*tuning.AggroScale, 28.0)
		targetEntity, targetDist := findCombatTargets(bot, c.entityGrid, senseRange, tuning.BotVsBot)
		if roarEvt := c.evaluateTransitions(bot, spec, entities, targetEntity, targetDist, tuning, now); roarEvt != nil {
			events = append(events, *roarEvt)
		}
		if evt := c.executeState(bot, spec, entities, foods, targetEntity, tuning, stepDt, now, onDeath); evt != nil {
			events = append(events, *evt)
		}
		if bot.AI.State == StateIdle || bot.AI.State == StateWander || bot.AI.State == StateGraze || bot.AI.State == StateEat {
			bot.IsFlying = false
		}
		// Bot tự hồi +5 HP/s sau 30s ngoài giao chiến khi không truy đuổi
		if (bot.AI.State == StateIdle || bot.AI.State == StateWander || bot.AI.State == StateGraze || bot.AI.State == StateEat) &&
			bot.HP < bot.MaxHP &&
			(bot.Timers.LastCombat.IsZero() || now.Sub(bot.Timers.LastCombat).Seconds() >= engine.OutOfCombatSeconds) {
			bot.Timers.RegenTickAccum += stepDt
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

func botLodSlot(id string) uint64 {
	var h uint64 = 2166136261
	for i := 0; i < len(id); i++ {
		h ^= uint64(id[i])
		h *= 16777619
	}
	return h & 3
}

func (c *Controller) evaluateTransitions(
	bot *domain.Entity,
	spec domain.SpeciesSpec,
	entities map[string]*domain.Entity,
	targetEntity *domain.Entity,
	targetDist float64,
	tuning AITuningConfig,
	now time.Time,
) *domain.CombatEvent {
	hpRatio := float64(bot.HP) / float64(bot.MaxHP)

	if bot.Diet == domain.DietHerbivore {
		isTankAdult := (bot.Model == "tricera" || bot.Model == "stego" || bot.Model == "mammoth") && bot.Growth >= 0.72
		shouldFlee := bot.Growth < 0.72 || hpRatio < math.Max(0.35, tuning.FleeHpRatio)
		if shouldFlee && targetEntity != nil && targetDist < 28.0 && (!isTankAdult || bot.AI.ProvokedByID == "") {
			if bot.AI.State != StateFlee {
				bot.AI.State = StateFlee
				bot.AI.StateTimer = 5.0
			}
			bot.AI.TargetPlayerID = targetEntity.ID
			return nil
		}

		var aggressor *domain.Entity
		if bot.AI.ProvokedByID != "" {
			if agg, ok := entities[bot.AI.ProvokedByID]; ok && !agg.IsDead {
				aggressor = agg
			} else {
				bot.AI.ProvokedByID = ""
			}
		}
		if aggressor == nil && isTankAdult && targetEntity != nil && targetDist < 11.0 {
			aggressor = targetEntity
		}

		if aggressor != nil {
			aSpec := c.getSpeciesCached(aggressor.Model)
			d := math.Hypot(aggressor.X-bot.X, aggressor.Z-bot.Z)
			inVert := domain.IsWithinVerticalMeleeReach(bot, spec.Client.TargetSize, aggressor, aSpec.Client.TargetSize, 0.35)
			canHitNow, _, _, _ := domain.CheckMouthMeleeHit(bot, spec.Client.TargetSize, aggressor, aSpec.Client.TargetSize, bot.Model == "stego", 0.35, 0.35)
			if !inVert && !bot.CanFly && aggressor.IsFlying {
				bot.AI.ProvokedByID = ""
				bot.AI.TargetPlayerID = ""
				bot.AI.State = StateWander
				c.pickRandomWaypoint(bot)
			} else if canHitNow || (bot.AI.State == StateAttack && inVert && d <= 7.5) {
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
		} else if bot.AI.State == StateChase || bot.AI.State == StateAttack {
			bot.AI.TargetPlayerID = ""
			bot.AI.State = StateWander
			c.pickRandomWaypoint(bot)
		}
		return nil
	}

	isBaby := bot.Growth < 0.50
	if (hpRatio < tuning.FleeHpRatio || (isBaby && targetEntity != nil && targetEntity.Growth > bot.Growth+0.2)) &&
		targetEntity != nil && targetDist < 28.0 {
		if bot.AI.State != StateFlee {
			bot.AI.State = StateFlee
			bot.AI.StateTimer = 5.0
		}
		bot.AI.TargetPlayerID = targetEntity.ID
		return nil
	}
	if bot.AI.State == StateFlee {
		return nil
	}

	bRad, _ := domain.CalcEntityBody(spec.Client.TargetSize, bot.Growth)
	biteRange := math.Max(2.6, bRad*2.1)
	exitBiteRange := biteRange + 1.6

	if bot.AI.State == StateAttack && bot.AI.TargetPlayerID != "" {
		if curTarget, ok := entities[bot.AI.TargetPlayerID]; ok && !curTarget.IsDead {
			curSpec := c.reg.GetSpecies(curTarget.Model)
			if !bot.CanFly && curTarget.IsFlying && !domain.IsWithinVerticalMeleeReach(bot, spec.Client.TargetSize, curTarget, curSpec.Client.TargetSize, 0.35) {
				bot.AI.TargetPlayerID = ""
				bot.AI.State = StateWander
				c.pickRandomWaypoint(bot)
				return nil
			}
			curDist := math.Hypot(curTarget.X-bot.X, curTarget.Z-bot.Z)
			if curDist <= exitBiteRange {
				return nil
			}
		}
	}

	aggroRange := spec.Bot.AggroRange * tuning.AggroScale
	if targetEntity != nil && targetEntity.IsCrouching {
		aggroRange *= 0.5
	}
	targetHitNow := false
	if targetEntity != nil {
		tSpec := c.getSpeciesCached(targetEntity.Model)
		targetHitNow, _, _, _ = domain.CheckMouthMeleeHit(bot, spec.Client.TargetSize, targetEntity, tSpec.Client.TargetSize, bot.Model == "stego", 0.35, 0.35)
	}
	if targetEntity != nil && targetHitNow {
		bot.AI.State = StateAttack
		bot.AI.TargetPlayerID = targetEntity.ID
	} else if targetEntity != nil && targetDist <= aggroRange {
		wasPassive := bot.AI.State == StateIdle || bot.AI.State == StateWander || bot.AI.State == StateGraze || bot.AI.State == StateEat
		bot.AI.State = StateChase
		bot.AI.TargetPlayerID = targetEntity.ID
		if wasPassive && (bot.Timers.LastRoar.IsZero() || now.Sub(bot.Timers.LastRoar) >= 18*time.Second) {
			bot.Timers.LastRoar = now
			bot.AnimState = "roar"
			return &domain.CombatEvent{
				ID:         nextAIEventID("ai-roar-", bot.ID),
				AttackerID: bot.ID,
				TargetID:   bot.ID,
				Damage:     1,
				TargetHP:   bot.HP,
				AttackType: "roar",
				X:          bot.X,
				Y:          bot.Y + 2.5,
				Z:          bot.Z,
			}
		}
	} else if bot.AI.State == StateChase || bot.AI.State == StateAttack {
		bot.AI.TargetPlayerID = ""
		bot.AI.State = StateWander
		c.pickRandomWaypoint(bot)
	}
	return nil
}

func (c *Controller) executeState(
	bot *domain.Entity,
	spec domain.SpeciesSpec,
	entities map[string]*domain.Entity,
	foods map[string]*domain.WorldFood,
	threatEntity *domain.Entity,
	tuning AITuningConfig,
	dt float64,
	now time.Time,
	onDeath engine.DeathCallback,
) *domain.CombatEvent {
	switch bot.AI.State {
	case StateIdle:
		bot.AnimState = "idle"
		if bot.AI.StateTimer <= 0 {
			desiredFood := "plant"
			if bot.Diet == domain.DietCarnivore {
				desiredFood = "meat"
			}
			if rand.Float64() < 0.45 {
				if !c.foodGridReady {
					c.foodGrid.Reset()
					for _, f := range foods {
						if f.Amount > 0 {
							c.foodGrid.Insert(f.X, f.Z, f)
						}
					}
					c.foodGridReady = true
				}
				if foodNode := findNearestFood(bot, c.foodGrid, desiredFood); foodNode != nil {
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
		if dx*dx+dz*dz < 12.25 {
			bot.AI.State = StateEat
			bot.AI.StateTimer = 2.2
			bot.AnimState = "eat"
		} else if bot.AI.StateTimer <= 0 {
			bot.AI.State = StateIdle
			bot.AI.StateTimer = 3.0 + rand.Float64()*3.0
			bot.AnimState = "idle"
		} else {
			c.steerAndMove(bot, bot.AI.TargetX, bot.AI.TargetZ, 4.6, 2.0, entities, tuning.SeparationForce, dt)
			bot.AnimState = "walk"
		}
	case StateEat:
		bot.AnimState = "eat"
		desiredYaw := math.Atan2(bot.AI.TargetX-bot.X, bot.AI.TargetZ-bot.Z)
		bot.Rotation = lerpAngle(bot.Rotation, desiredYaw, math.Min(1.0, dt*4.0))
		if bot.AI.StateTimer <= 0 {
			bot.AI.State = StateIdle
			bot.AI.StateTimer = 3.0 + rand.Float64()*3.0
			bot.AnimState = "idle"
			desiredFood := "plant"
			if bot.Diet == domain.DietCarnivore {
				desiredFood = "meat"
			}
			if !c.foodGridReady {
				c.foodGrid.Reset()
				for _, f := range foods {
					if f.Amount > 0 {
						c.foodGrid.Insert(f.X, f.Z, f)
					}
				}
				c.foodGridReady = true
			}
			var eaten *domain.WorldFood
			bestDistSq := 64.0
			c.foodGrid.QueryRadius(bot.X, bot.Z, 8.0, func(f *domain.WorldFood) {
				if f.Type != desiredFood || f.Amount <= 0 {
					return
				}
				fdx, fdz := f.X-bot.X, f.Z-bot.Z
				dSq := fdx*fdx + fdz*fdz
				if dSq < bestDistSq {
					bestDistSq = dSq
					eaten = f
				}
			})
			if eaten != nil {
				bite := 20
				if eaten.Amount < bite {
					bite = eaten.Amount
				}
				eaten.Amount -= bite
				if bot.HP < bot.MaxHP {
					bot.HP = int(math.Min(float64(bot.MaxHP), float64(bot.HP+15)))
				}
			}
		}
	case StateWander:
		dx, dz := bot.AI.TargetX-bot.X, bot.AI.TargetZ-bot.Z
		if dx*dx+dz*dz < 20.25 || bot.AI.StateTimer <= 0 {
			bot.AI.State = StateIdle
			bot.AI.StateTimer = 2.0 + rand.Float64()*3.0
			bot.AnimState = "idle"
		} else {
			c.steerAndMove(bot, bot.AI.TargetX, bot.AI.TargetZ, spec.Bot.WalkSpeed, 2.1, entities, tuning.SeparationForce, dt)
			bot.AnimState = "walk"
		}
	case StateChase:
		target, ok := entities[bot.AI.TargetPlayerID]
		if !ok || target.IsDead {
			bot.AI.TargetPlayerID = ""
			bot.AI.State = StateWander
			bot.IsFlying = false
			c.pickRandomWaypoint(bot)
			return nil
		}
		distToChase := math.Hypot(target.X-bot.X, target.Z-bot.Z)
		if bot.CanFly && distToChase > 14.0 {
			bot.IsFlying = true
		} else if bot.CanFly && distToChase <= 10.0 {
			bot.IsFlying = true
		}
		c.steerAndMove(bot, target.X, target.Z, spec.Bot.SprintSpeed, 3.5, entities, tuning.SeparationForce, dt)
		if bot.CanFly && bot.IsFlying && c.world != nil {
			gy := c.world.GetEntityGroundHeight(bot.X, bot.Z)
			targetAlt := gy + 3.2
			if distToChase <= 14.0 {
				targetAlt = gy + 1.5
			}
			bot.Y += (targetAlt - bot.Y) * math.Min(1.0, dt*5.0)
		}
		if !bot.Timers.LastRoar.IsZero() && now.Sub(bot.Timers.LastRoar) < 600*time.Millisecond {
			bot.AnimState = "roar"
		} else {
			bot.AnimState = "run"
		}
	case StateAttack:
		target, ok := entities[bot.AI.TargetPlayerID]
		if !ok || target.IsDead {
			bot.AI.TargetPlayerID = ""
			bot.AI.State = StateWander
			bot.IsFlying = false
			c.pickRandomWaypoint(bot)
			return nil
		}
		if bot.CanFly {
			bot.IsFlying = true
			if c.world != nil {
				gy := c.world.GetEntityGroundHeight(bot.X, bot.Z)
				bot.Y += ((gy + 1.5) - bot.Y) * math.Min(1.0, dt*6.0)
			}
		}
		tSpec := c.getSpeciesCached(target.Model)
		bRad, _ := domain.CalcEntityBody(spec.Client.TargetSize, bot.Growth)
		tRad, _ := domain.CalcEntityBody(tSpec.Client.TargetSize, target.Growth)
		biteRange := math.Max(0.70, bRad*1.30) + math.Max(1.85, bRad*1.15) + 0.35
		if bot.Model == "stego" {
			biteRange = math.Max(0.85, bRad*1.25) + math.Max(2.10, bRad*1.35) + 0.35
		}
		enterRange := biteRange + tRad*0.95
		distToTarget := math.Hypot(target.X-bot.X, target.Z-bot.Z)
		if distToTarget > enterRange*0.78 {
			c.steerAndMove(bot, target.X, target.Z, spec.Bot.WalkSpeed*0.45, 5.0, entities, tuning.SeparationForce, dt)
		} else {
			desiredYaw := math.Atan2(target.X-bot.X, target.Z-bot.Z)
			bot.Rotation = lerpAngle(bot.Rotation, desiredYaw, math.Min(1.0, dt*5.0))
		}
		const cooldown = 1650 * time.Millisecond
		if now.Sub(bot.Timers.LastAttack) >= cooldown {
			canHit, _, _, _ := domain.CheckMouthMeleeHit(
				bot,
				spec.Client.TargetSize,
				target,
				tSpec.Client.TargetSize,
				bot.Model == "stego",
				0.35,
				0.35,
			)
			if !canHit {
				if !bot.CanFly && target.IsFlying && !domain.IsWithinVerticalMeleeReach(bot, spec.Client.TargetSize, target, tSpec.Client.TargetSize, 0.35) {
					bot.AI.TargetPlayerID = ""
					bot.AI.State = StateWander
					c.pickRandomWaypoint(bot)
				} else {
					bot.AI.State = StateChase
				}
				return nil
			}
			bot.Timers.LastAttack = now
			attackType := "bite"
			animName := "bite"
			dmgFloat := spec.Bot.BaseDamage * (0.55 + 0.55*bot.Growth)

			if bot.Model == "stego" {
				attackType = "tail"
				animName = "tail"
				target.BleedTimer = math.Max(target.BleedTimer, 4.0)
			} else if (bot.Model == "tricera" || bot.Model == "mammoth") &&
				bot.AI.ProvokedByID != "" &&
				bot.Growth >= 0.75 &&
				(bot.Timers.LastSpecial.IsZero() || now.Sub(bot.Timers.LastSpecial) >= 10*time.Second) {
				bot.Timers.LastSpecial = now
				attackType = "bonebreak"
				dmgFloat *= 1.35
				target.BoneBreakTimer = math.Max(target.BoneBreakTimer, 3.5)
				dx := target.X - bot.X
				dz := target.Z - bot.Z
				dist := math.Hypot(dx, dz)
				if dist > 0.01 && c.world != nil {
					tSpec := c.getSpeciesCached(target.Model)
					tRad, tStepH := domain.CalcEntityBody(tSpec.Client.TargetSize, target.Growth)
					kx, kz, ky := c.world.ResolveObstacleCollision3D(
						target.X+(dx/dist)*7.5,
						target.Z+(dz/dist)*7.5,
						tRad,
						tStepH,
					)
					target.X = kx
					target.Z = kz
					target.Y = ky
				}
			} else if (bot.Model == "trex" || bot.Model == "t-rex") &&
				bot.Growth >= 0.95 &&
				(bot.Timers.LastSpecial.IsZero() || now.Sub(bot.Timers.LastSpecial) >= 12*time.Second) {
				bot.Timers.LastSpecial = now
				attackType = "bonebreak"
				dmgFloat *= 1.35
				target.BoneBreakTimer = math.Max(target.BoneBreakTimer, 3.5)
			}

			bot.AnimState = animName
			if target.IsResting {
				dmgFloat *= 1.4
			}
			dmg := int(math.Round(dmgFloat))
			targetSpec := c.reg.GetSpecies(target.Model)
			_, tStepH := domain.CalcEntityBody(targetSpec.Client.TargetSize, target.Growth)
			hitX, hitY, hitZ := target.X, target.Y+math.Max(0.7, tStepH*1.15), target.Z
			target.Timers.LastCombat = now
			target.CombatTimerLeft = engine.OutOfCombatSeconds
			bot.Timers.LastCombat = now
			target.HP -= dmg
			if bot.Diet == domain.DietCarnivore {
				target.BleedTimer = math.Max(target.BleedTimer, 5.0)
			}
			if target.IsAI && target.Diet == domain.DietHerbivore {
				target.AI.ProvokedByID = bot.ID
				target.AI.ProvokedTimer = 12.0
			}
			isKill := false
			if target.HP <= 0 {
				isKill = true
				if attackType == "bonebreak" {
					attackType = "special"
				}
				if onDeath != nil {
					onDeath(target, bot, bot.Name, now)
				}
				bot.AI.TargetPlayerID = ""
				bot.AI.State = StateWander
				c.pickRandomWaypoint(bot)
			}
			return &domain.CombatEvent{
				ID:         nextAIEventID("evt-", bot.ID),
				AttackerID: bot.ID,
				TargetID:   target.ID,
				Damage:     dmg,
				TargetHP:   target.HP,
				IsKill:     isKill,
				AttackType: attackType,
				X:          hitX,
				Y:          hitY,
				Z:          hitZ,
			}
		} else if now.Sub(bot.Timers.LastAttack) > 550*time.Millisecond {
			bot.AnimState = "idle"
		}
	case StateFlee:
		fleeTarget := threatEntity
		if bot.AI.TargetPlayerID != "" {
			if t, ok := entities[bot.AI.TargetPlayerID]; ok && !t.IsDead {
				fleeTarget = t
			}
		}
		if fleeTarget != nil {
			awayX := bot.X + (bot.X - fleeTarget.X)
			awayZ := bot.Z + (bot.Z - fleeTarget.Z)
			c.steerAndMove(bot, awayX, awayZ, 11.2, 4.0, entities, tuning.SeparationForce, dt)
			bot.AnimState = "run"
		}
		if bot.AI.StateTimer <= 0 {
			bot.AI.State = StateWander
			c.pickRandomWaypoint(bot)
		}
	}
	return nil
}