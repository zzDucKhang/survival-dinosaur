package engine

import (
	"math"
	"strconv"
	"sync/atomic"
	"time"

	"dino-server-v2/internal/domain"
)

var survivalEventSeq atomic.Uint64

func nextSurvivalEventID(prefix, entityID string) string {
	seq := survivalEventSeq.Add(1)
	var stack [64]byte
	b := append(stack[:0], prefix...)
	b = strconv.AppendUint(b, seq, 10)
	b = append(b, '-')
	b = append(b, entityID...)
	return string(b)
}

const (
	OutOfCombatSeconds = 30.0
	RestUnlockSeconds  = 3.0
	OutOfCombatHealPS  = 5
	RestHealPS         = 15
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

	// 2. Hồi phục bụi quả, dọn xác thịt hết hạn & duy trì bụi quả động quanh người chơi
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

	if e.world.Cfg.InfiniteWorld {
		e.plantSpawnAccum += dt
		if e.plantSpawnAccum >= 3.0 {
			e.plantSpawnAccum = 0
			e.maintainDynamicPlantsLocked()
		}
	}

	// Dọn WorldTrophy hết hạn
	for id, t := range e.store.WorldTrophies {
		if t.CarrierID == "" && t.ExpiresAt > 0 && nowUnix >= t.ExpiresAt {
			delete(e.store.WorldTrophies, id)
			e.store.NestsDirty = true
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
					ID:        nextSurvivalEventID("bld-", p.ID),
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
		p.IsFlying = false
		return
	}
	spec := e.reg.GetSpecies(p.Model)
	mods := CalcEffectiveModifiers(p)
	if p.AmbushCDLeft > 0 {
		p.AmbushCDLeft = math.Max(0, p.AmbushCDLeft-dt)
	}
	if p.RelicBuffLeft > 0 {
		p.RelicBuffLeft = math.Max(0, p.RelicBuffLeft-dt)
	}

	// Ẩn thân phục kích khi ngồi (crouch) gần bụi cây/dương xỉ
	inCover := false
	if p.IsCrouching && !p.IsFlying && !p.IsResting {
		e.store.QueryFoodsInRadius(p.X, p.Z, 3.0, func(f *domain.WorldFood) {
			if !inCover && f.Type == "plant" {
				dx, dz := f.X-p.X, f.Z-p.Z
				if dx*dx+dz*dz <= 9.0 {
					inCover = true
				}
			}
		})
	}
	if inCover {
		p.IsStealthed = true
		p.StealthHoldSec += dt
		if p.StealthHoldSec >= 1.5 && p.AmbushCDLeft <= 0 {
			p.AmbushReady = true
			p.AmbushGraceLeft = 2.5
		}
	} else {
		p.IsStealthed = false
		p.StealthHoldSec = 0
		if p.AmbushReady {
			p.AmbushGraceLeft -= dt
			if p.AmbushGraceLeft <= 0 {
				p.AmbushReady = false
				p.AmbushGraceLeft = 0
			}
		}
	}

	// Đồng bộ trạng thái bay 3D & tiêu hao thể lực khi bay
	if p.IsFlying {
		if !p.CanFly || p.IsResting {
			p.IsFlying = false
			p.Y = e.world.GetEntityGroundHeight(p.X, p.Z)
		} else {
			flyDrain := 1.8
			if p.AnimState == "run" {
				flyDrain = 5.5
			}
			capMult := 100.0 / math.Max(100.0, spec.MaxStamina)
			relicStamMult := 1.0
			if p.RelicBuffLeft > 0 {
				relicStamMult = 0.65
			}
			p.Stamina = math.Max(0, p.Stamina-dt*flyDrain*mods.StaminaDrainMult*capMult*relicStamMult)
			if p.Stamina <= 0 {
				p.IsFlying = false
				p.Y = e.world.GetEntityGroundHeight(p.X, p.Z)
			}
		}
	} else {
		staminaRegen := 16.0
		if p.IsResting {
			staminaRegen = 40.0
		}
		p.Stamina = math.Min(100.0, p.Stamina+dt*staminaRegen)
	}

	// Cooldown chiêu đặc trưng [V]
	if !p.Timers.LastSpecial.IsZero() {
		cd := spec.Special.Cooldown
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
	inMigration := e.isInMigrationZone(p.X, p.Z)
	bloodMoon := e.store.WorldEvents.BloodMoonActive
	drainMult := 1.0
	if p.IsResting {
		drainMult = 0.5
	} else if p.IsCrouching {
		drainMult = 0.8
	}
	if inMigration {
		drainMult *= 0.75
	}
	thirstWeatherMult := 1.0
	if isRaining {
		thirstWeatherMult = 0.45
	}
	// 1 phút (60 giây) chỉ giảm 1% Đói và 1% Khát
	const baseDrainPerSec = 1.0 / 60.0
	p.Hunger = math.Max(0, p.Hunger-dt*baseDrainPerSec*drainMult*mods.HungerDrainMult)
	p.Thirst = math.Max(0, p.Thirst-dt*baseDrainPerSec*drainMult*thirstWeatherMult*mods.HungerDrainMult)

	// Safe-Log 15s khi đang nghỉ và không giao chiến/chảy máu
	if p.IsResting && p.CombatTimerLeft <= 0 && p.BleedTimer <= 0 {
		p.SafeLogProgress = math.Min(15.0, math.Round((p.SafeLogProgress+dt)*10)/10)
	} else {
		p.SafeLogProgress = 0
	}

	e.checkTrophyDeliveryLocked(p, now)

	// Nhiệm vụ sinh tồn & khám phá biome
	e.ensurePlayerQuestsLocked(p, dt)
	if inMigration {
		e.advanceQuestLocked(p, "visit_migration", 1, now)
	}
	curBiome := uint8(e.world.SampleBiome(p.X, p.Z).ID)
	if p.LastBiomeID != curBiome {
		if p.LastBiomeID != 0 || curBiome != 0 {
			e.advanceQuestLocked(p, "explore_biome", 1, now)
		}
		p.LastBiomeID = curBiome
	}
	if p.IsResting {
		p.RestQuestAccum += dt
		if p.RestQuestAccum >= 1.0 {
			secs := int(p.RestQuestAccum)
			p.RestQuestAccum -= float64(secs)
			e.advanceQuestLocked(p, "rest_15", secs, now)
		}
	} else {
		p.RestQuestAccum = 0
	}

	// Tăng trưởng chỉ dựa vào ăn thịt/thức ăn (Level 1..10, mỗi miếng +1% XP)
	nearNestStorm := p.IsResting && e.store.Weather == domain.WeatherStorm && e.isNearOwnCompletedNestLocked(p)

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
			bleedDmg := 1
			if p.AnimState == "run" {
				bleedDmg = 2
			}
			hitX, hitY, hitZ := p.X, p.Y, p.Z
			p.HP -= bleedDmg
			isKill := p.HP <= 0
			if isKill {
				e.HandleDeathLocked(p, nil, "Mất máu", now)
			}
			e.store.AppendCombatEventLocked(domain.CombatEvent{
				ID:         nextSurvivalEventID("bleed-", p.ID),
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
		if nearNestStorm {
			healPerSec *= 2
		}
	} else if p.CombatTimerLeft <= 0 && p.BleedTimer <= 0 {
		healPerSec = OutOfCombatHealPS
	}
	if bloodMoon && p.Diet == domain.DietHerbivore && healPerSec > 0 {
		healPerSec = int(math.Round(float64(healPerSec) * 1.25))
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
					ID:         nextSurvivalEventID("heal-", p.ID),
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

func (e *GameEngine) maintainDynamicPlantsLocked() {
	if !e.world.Cfg.InfiniteWorld {
		return
	}
	humans := make([]*domain.Entity, 0, 8)
	livingHumans := make([]*domain.Entity, 0, 8)
	for _, ent := range e.store.Entities {
		if ent.IsAI {
			continue
		}
		humans = append(humans, ent)
		if !ent.IsDead {
			livingHumans = append(livingHumans, ent)
		}
	}
	foodGrid := e.store.EnsureFoodGridLocked()
	if e.world.MaintainDynamicPlants(e.store.Foods, foodGrid, humans, livingHumans, &e.plantSeq) {
		e.store.FoodsDirty = true
	}
}