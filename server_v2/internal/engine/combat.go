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
	if attackType == "bite" {
		e.DropCarryingTrophyLocked(attacker, true)
	}

	mods := CalcEffectiveModifiers(attacker)
	spec := e.reg.GetSpecies(attacker.Model)
	aRad, _ := domain.CalcEntityBody(spec.Client.TargetSize, attacker.Growth)
	baseDamage := float64(spec.BiteDamage)
	attackRange := math.Max(0.70, aRad*1.30) + math.Max(1.85, aRad*1.15) + 1.0
	bleedSec := spec.BleedSec
	if bleedSec > 0 || mods.BleedBonusSec > 0 {
		bleedSec += mods.BleedBonusSec
	}
	if attackType == "tail" {
		baseDamage *= spec.TailMult
		attackRange = math.Max(0.85, aRad*1.25) + math.Max(2.10, aRad*1.35) + 1.0
	}

	growthScale := 0.55 + 0.55*math.Max(0.35, attacker.Growth)
	baseFinalDamage := baseDamage * growthScale * mods.DamageMult
	if e.store.WorldEvents.BloodMoonActive && attacker.Diet == domain.DietCarnivore {
		baseFinalDamage *= 1.12
	}
	attackRangeSq := attackRange * attackRange
	isTail := attackType == "tail"
	queryRadius := math.Max(16.0, attackRange+8.0)

	e.store.QueryEntitiesInRadius(attacker.X, attacker.Z, queryRadius, func(target *domain.Entity) {
		id := target.ID
		if id == attackerID || target.IsDead || IsSamePack(attacker, target) {
			return
		}
		targetSpec := e.reg.GetSpecies(target.Model)
		hit, _, _, _ := domain.CheckMouthMeleeHit(
			attacker,
			spec.Client.TargetSize,
			target,
			targetSpec.Client.TargetSize,
			isTail,
			0.0,
			0.0,
		)
		if !hit {
			return
		}

		attacker.Timers.LastCombat = now
		attacker.CombatTimerLeft = OutOfCombatSeconds
		target.Timers.LastCombat = now
		target.CombatTimerLeft = OutOfCombatSeconds

		dmgFloat := baseFinalDamage
		if target.IsResting {
			dmgFloat *= 1.4
		}
		if attacker.AmbushReady {
			dmgFloat *= 1.25
			attacker.AmbushReady = false
			attacker.AmbushGraceLeft = 0
			attacker.AmbushCDLeft = 15.0
		}
		finalDamage := int(math.Round(dmgFloat))
		_, tStepH := domain.CalcEntityBody(targetSpec.Client.TargetSize, target.Growth)
		hitX, hitY, hitZ := target.X, target.Y+math.Max(0.7, tStepH*1.15), target.Z
		target.HP -= finalDamage
		if target.IsBoss && !attacker.IsAI && e.bossDamagers != nil {
			e.bossDamagers[attacker.ID] = now.Unix()
		}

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
			Y:          hitY,
			Z:          hitZ,
		})
	})
	e.damageNearbyNestsLocked(attacker, attackRangeSq, baseFinalDamage, now)
	e.damageNearbyWildNestsLocked(attacker, attackRangeSq, baseFinalDamage, now)
}

// ProcessPlayerSpecial xử lý chiêu đặc trưng [V] hoàn toàn data-driven từ species.json (va chạm đá 3D).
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
	e.DropCarryingTrophyLocked(attacker, true)

	forwardX := math.Sin(attacker.Rotation)
	forwardZ := math.Cos(attacker.Rotation)
	if sp.DashDist > 0 {
		aRad, aStepH := domain.CalcEntityBody(spec.Client.TargetSize, attacker.Growth)
		dashX, dashZ, dashY := e.world.ResolveObstacleCollision3D(
			attacker.X+forwardX*sp.DashDist,
			attacker.Z+forwardZ*sp.DashDist,
			aRad,
			aStepH,
		)
		attacker.X = dashX
		attacker.Z = dashZ
		attacker.Y = dashY
	}

	if sp.Anim != "" {
		attacker.AnimState = sp.Anim
	} else {
		attacker.AnimState = "bite"
	}

	mods := CalcEffectiveModifiers(attacker)
	aRad, aStepH := domain.CalcEntityBody(spec.Client.TargetSize, attacker.Growth)
	attackRange := aRad*1.45 + sp.RangeBonus
	if sp.IsBreath && sp.BreathRange > 0 {
		attackRange = sp.BreathRange*(0.65+0.35*math.Min(1.3, math.Max(0.25, attacker.Growth))) + aRad*1.35
	}
	growthScale := 0.55 + 0.55*math.Max(0.35, attacker.Growth)
	baseFinalDamage := sp.Damage * growthScale * mods.DamageMult
	if e.store.WorldEvents.BloodMoonActive && attacker.Diet == domain.DietCarnivore {
		baseFinalDamage *= 1.12
	}
	rangeSq := attackRange * attackRange
	queryRadius := math.Max(18.0, attackRange+8.0)

	if sp.IsBreath {
		mouthFwd := math.Max(1.0, aRad*1.35)
		e.store.AppendCombatEventLocked(domain.CombatEvent{
			ID:         fmt.Sprintf("breath-%d-%s", now.UnixNano(), attacker.ID),
			AttackerID: attacker.ID,
			TargetID:   attacker.ID,
			Damage:     0,
			TargetHP:   attacker.HP,
			IsKill:     false,
			AttackType: "fire_breath",
			X:          attacker.X + forwardX*mouthFwd,
			Y:          attacker.Y + aStepH*0.80,
			Z:          attacker.Z + forwardZ*mouthFwd,
		})
	}

	e.store.QueryEntitiesInRadius(attacker.X, attacker.Z, queryRadius, func(target *domain.Entity) {
		id := target.ID
		if id == attackerID || target.IsDead || IsSamePack(attacker, target) {
			return
		}
		targetSpec := e.reg.GetSpecies(target.Model)
		var dx, dz, dist float64
		if sp.IsBreath {
			var hit bool
			hit, dx, dz, dist = domain.CheckBreathConeHit(
				attacker,
				spec.Client.TargetSize,
				target,
				targetSpec.Client.TargetSize,
				sp.BreathRange,
				sp.BreathConeDeg,
				sp.BreathWidth,
			)
			if !hit {
				return
			}
			if dist < 0.001 {
				dx, dz, dist = forwardX, forwardZ, 1.0
			}
		} else if sp.Is360 {
			tRad, _ := domain.CalcEntityBody(targetSpec.Client.TargetSize, target.Growth)
			dx = target.X - attacker.X
			dz = target.Z - attacker.Z
			distSq := dx*dx + dz*dz
			maxR := math.Max(2.2, aRad*1.35) + sp.RangeBonus + tRad*0.85
			if distSq > maxR*maxR || distSq < 0.000001 {
				return
			}
			extraV := math.Max(0.5, aStepH*0.35+sp.RangeBonus*0.4)
			if !domain.IsWithinVerticalMeleeReach(attacker, spec.Client.TargetSize, target, targetSpec.Client.TargetSize, extraV) {
				return
			}
			dist = math.Sqrt(distSq)
		} else {
			var hit bool
			hit, dx, dz, dist = domain.CheckMouthMeleeHit(
				attacker,
				spec.Client.TargetSize,
				target,
				targetSpec.Client.TargetSize,
				false,
				sp.RangeBonus*0.65,
				0.35,
			)
			if !hit {
				return
			}
			if dist < 0.001 {
				dx, dz, dist = forwardX, forwardZ, 1.0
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
		if attacker.AmbushReady {
			dmgFloat *= 1.25
			attacker.AmbushReady = false
			attacker.AmbushGraceLeft = 0
			attacker.AmbushCDLeft = 15.0
		}
		finalDamage := int(math.Round(dmgFloat))
		_, tStepH := domain.CalcEntityBody(targetSpec.Client.TargetSize, target.Growth)
		hitX, hitY, hitZ := target.X, target.Y+math.Max(0.7, tStepH*1.15), target.Z
		target.HP -= finalDamage
		if target.IsBoss && !attacker.IsAI && e.bossDamagers != nil {
			e.bossDamagers[attacker.ID] = now.Unix()
		}

		if sp.BleedSec > 0 {
			target.BleedTimer = math.Max(target.BleedTimer, sp.BleedSec+mods.BleedBonusSec)
		}
		if sp.BoneBreakSec > 0 {
			target.BoneBreakTimer = math.Max(target.BoneBreakTimer, sp.BoneBreakSec+mods.BoneBreakBonusSec)
		}
		if sp.Knockback > 0 {
			e.DropCarryingTrophyLocked(target, false)
			tRad, _ := domain.CalcEntityBody(targetSpec.Client.TargetSize, target.Growth)
			kx, kz, ky := e.world.ResolveObstacleCollision3D(
				target.X+(dx/dist)*sp.Knockback,
				target.Z+(dz/dist)*sp.Knockback,
				tRad,
				tStepH,
			)
			target.X = kx
			target.Z = kz
			target.Y = ky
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
			Y:          hitY,
			Z:          hitZ,
		})
	})
	e.damageNearbyNestsLocked(attacker, rangeSq, baseFinalDamage, now)
	e.damageNearbyWildNestsLocked(attacker, rangeSq, baseFinalDamage, now)
}