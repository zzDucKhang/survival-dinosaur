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
	e.DropCarryingTrophyLocked(p, true)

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
	if e.isInMigrationZone(p.X, p.Z) {
		e.advanceQuestLocked(p, "roar_migration", 1, now)
	}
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

	if e.ProcessNestInteractLocked(p, now) {
		return
	}

	// Thu thập Thiên Thạch Cổ Đại khi đứng gần trên mặt đất (<= 5m)
	if e.store.WorldEvents.RelicActive && !p.IsFlying {
		rdx := e.store.WorldEvents.RelicX - p.X
		rdz := e.store.WorldEvents.RelicZ - p.Z
		if rdx*rdx+rdz*rdz <= 25.0 {
			p.Timers.LastEat = now
			p.AnimState = "eat"
			p.GenePoints += 60
			if p.AccountKey != "" && e.profiles != nil {
				e.profiles.AddGenePoints(p.AccountKey, 60)
			}
			p.RelicBuffLeft = 60.0
			if p.AgePct < 100.0 {
				p.AgePct = math.Min(100.0, p.AgePct+12.0)
				p.Level, p.XpPct = domain.AgePctToLevelAndXP(p.AgePct)
				p.Growth = domain.AgePctToGrowth(p.AgePct)
				mods := CalcEffectiveModifiers(p)
				newMax := int(math.Round(float64(domain.ScaleMaxHP(p.BaseMaxHP, p.Growth)) * mods.MaxHPMult))
				if newMax > p.MaxHP {
					p.HP += newMax - p.MaxHP
					p.MaxHP = newMax
				}
				e.checkEvolutionMilestonesLocked(p)
			}
			e.store.WorldEvents.RelicActive = false
			e.store.WorldEvents.RelicLeft = 0
			e.store.WorldEventsDirty = true
			e.relicTimerLeft = RelicCycleSec
			e.store.AppendChatLocked(domain.ChatMessage{
				ID:        fmt.Sprintf("relic-claim-%d-%s", now.UnixNano(), p.ID),
				Sender:    "ISLE",
				Text:      fmt.Sprintf("✨ %s đã thu thập Thiên Thạch Cổ Đại (+60 DNA, +12%% Tăng trưởng, +20%% Tốc độ)!", p.Name),
				IsSystem:  true,
				Timestamp: now.UnixMilli(),
			})
			return
		}
	}

	// Con non (< 50%) ăn thịt dự trữ trong Tổ của mình/bầy
	if p.AgePct < 50.0 {
		for _, n := range e.store.Nests {
			if n.FoodStock >= 15 && (n.OwnerID == p.ID || (p.PackID != "" && e.store.Entities[n.OwnerID] != nil && e.store.Entities[n.OwnerID].PackID == p.PackID)) {
				if (n.X-p.X)*(n.X-p.X)+(n.Z-p.Z)*(n.Z-p.Z) <= 64.0 {
					n.FoodStock -= 15
					p.Timers.LastEat = now
					p.AnimState = "eat"
					p.Hunger = math.Min(100, p.Hunger+25)
					e.advanceQuestLocked(p, "eat_3", 1, now)
					e.store.NestsDirty = true
					return
				}
			}
		}
	}

	// Ưu tiên uống nước nếu đang ở gần hồ và còn khát
	if e.world.IsNearWater(p.X, p.Z) && p.Thirst < 99 {
		p.Timers.LastEat = now
		p.AnimState = "drink"
		p.Thirst = math.Min(100, p.Thirst+35)
		p.BleedTimer = math.Max(0, p.BleedTimer-2.5)
		e.advanceQuestLocked(p, "drink_2", 1, now)
		if e.isInMigrationZone(p.X, p.Z) {
			p.MutationLuck += 0.015
		}
		e.store.AppendCombatEventLocked(domain.CombatEvent{
			ID:         fmt.Sprintf("drink-%d-%s", now.UnixNano(), p.ID),
			AttackerID: p.ID,
			TargetID:   p.ID,
			TargetHP:   p.HP,
			AttackType: "drink",
			X:          p.X + math.Sin(p.Rotation)*1.5,
			Y:          p.Y + 0.8,
			Z:          p.Z + math.Cos(p.Rotation)*1.5,
		})
		return
	}

	desiredType := "meat"
	if p.Diet == domain.DietHerbivore {
		desiredType = "plant"
	}

	var bestFood *domain.WorldFood
	bestDistSq := 64.0 // bán kính 8m
	e.store.QueryFoodsInRadius(p.X, p.Z, 8.0, func(f *domain.WorldFood) {
		if f.Type != desiredType || f.Amount <= 0 {
			return
		}
		dx := f.X - p.X
		dz := f.Z - p.Z
		dSq := dx*dx + dz*dz
		if dSq < bestDistSq {
			bestDistSq = dSq
			bestFood = f
		}
	})

	if bestFood == nil {
		return
	}

	p.Timers.LastEat = now
	p.AnimState = "eat"
	biteAmount := 25
	if bestFood.Amount < biteAmount {
		biteAmount = bestFood.Amount
	}
	bestFood.Amount -= biteAmount
	e.store.FoodsDirty = true

	p.Hunger = math.Min(100, p.Hunger+float64(biteAmount)*1.4)
	p.HP = int(math.Min(float64(p.MaxHP), float64(p.HP+15)))
	e.advanceQuestLocked(p, "eat_3", 1, now)
	if e.isInMigrationZone(p.X, p.Z) {
		p.MutationLuck += 0.015
	}

	e.store.AppendCombatEventLocked(domain.CombatEvent{
		ID:         fmt.Sprintf("eat-%d-%s", now.UnixNano(), p.ID),
		AttackerID: p.ID,
		TargetID:   p.ID,
		TargetHP:   p.HP,
		AttackType: "eat",
		X:          p.X + math.Sin(p.Rotation)*1.5,
		Y:          p.Y + 1.0,
		Z:          p.Z + math.Cos(p.Rotation)*1.5,
	})

	if p.Level < 1 {
		p.Level = 1
	}
	if p.Level < domain.MaxDinoLevel {
		p.XpPct += domain.XPPerMeat
		leveledUp := false
		for p.XpPct >= domain.XPPerLevel && p.Level < domain.MaxDinoLevel {
			p.XpPct -= domain.XPPerLevel
			p.Level++
			leveledUp = true
		}
		if p.Level >= domain.MaxDinoLevel {
			p.Level = domain.MaxDinoLevel
			p.XpPct = domain.XPPerLevel
		}
		p.AgePct = domain.LevelAndXPToAgePct(p.Level, p.XpPct)
		p.Growth = domain.AgePctToGrowth(p.AgePct)
		mods := CalcEffectiveModifiers(p)
		newMax := int(math.Round(float64(domain.ScaleMaxHP(p.BaseMaxHP, p.Growth)) * mods.MaxHPMult))
		if newMax > p.MaxHP {
			p.HP += newMax - p.MaxHP
			p.MaxHP = newMax
		}
		e.checkEvolutionMilestonesLocked(p)
		if leveledUp {
			lvlText := fmt.Sprintf("⬆️ %s đã lên Cấp %d/%d!", p.Name, p.Level, domain.MaxDinoLevel)
			if p.Level >= domain.MaxDinoLevel {
				lvlText = fmt.Sprintf("🏆 %s đã đạt Cấp tối đa (%d/%d)!", p.Name, p.Level, domain.MaxDinoLevel)
			}
			e.store.AppendChatLocked(domain.ChatMessage{
				ID:        fmt.Sprintf("lvl-%d-%s", now.UnixNano(), p.ID),
				Sender:    "ISLE",
				Text:      lvlText,
				IsSystem:  true,
				Timestamp: now.UnixMilli(),
			})
		}
	}
}