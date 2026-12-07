package engine

import (
	"fmt"
	"math"
	"time"

	"dino-server-v2/internal/domain"
)

const (
	CarryInteractSq = 7.0 * 7.0
	GuardAlertSq    = 16.0 * 16.0
	TrophyDeliverSq = 8.0 * 8.0
	PackRewardDistSq = 40.0 * 40.0
)

func (e *GameEngine) spawnWorldTrophyLocked(
	kind, label string,
	valueDNA int,
	growthBonus, x, z float64,
	carrierID string,
	ttlSec int64,
) *domain.WorldTrophy {
	e.plantSeq++
	id := fmt.Sprintf("trophy-%d", e.plantSeq)
	y := e.world.GetEntityGroundHeight(x, z)
	t := &domain.WorldTrophy{
		ID:          id,
		Kind:        kind,
		Label:       label,
		ValueDNA:    valueDNA,
		GrowthBonus: growthBonus,
		X:           math.Round(x*100) / 100,
		Y:           math.Round(y*100) / 100,
		Z:           math.Round(z*100) / 100,
		CarrierID:   carrierID,
		ExpiresAt:   time.Now().Unix() + ttlSec,
	}
	e.store.WorldTrophies[id] = t
	e.store.NestsDirty = true
	return t
}

func (e *GameEngine) DropCarryingTrophyLocked(p *domain.Entity, dropFront bool) {
	if p == nil || p.CarryingTrophyID == "" {
		return
	}
	if t := e.store.WorldTrophies[p.CarryingTrophyID]; t != nil {
		dx, dz := 0.0, 0.0
		if dropFront {
			dx = math.Sin(p.Rotation) * 2.5
			dz = math.Cos(p.Rotation) * 2.5
		}
		t.CarrierID = ""
		t.X = math.Round((p.X+dx)*100) / 100
		t.Z = math.Round((p.Z+dz)*100) / 100
		t.Y = math.Round(e.world.GetEntityGroundHeight(t.X, t.Z)*100) / 100
		e.store.NestsDirty = true
	}
	p.CarryingTrophyID = ""
	p.CarryingKind = ""
}

func (e *GameEngine) ProcessCarryToggle(playerID string) {
	e.store.Lock()
	defer e.store.Unlock()

	p, ok := e.store.Entities[playerID]
	if !ok || p.IsAI || p.IsDead || p.IsResting {
		return
	}

	if p.CarryingTrophyID != "" {
		e.DropCarryingTrophyLocked(p, true)
		return
	}

	// 1. Ưu tiên nhặt WorldTrophy chưa có ai cầm (< 7m)
	var bestTrophy *domain.WorldTrophy
	bestDistSq := CarryInteractSq
	for _, t := range e.store.WorldTrophies {
		if t.CarrierID != "" {
			continue
		}
		dSq := (t.X-p.X)*(t.X-p.X) + (t.Z-p.Z)*(t.Z-p.Z)
		if dSq < bestDistSq {
			bestDistSq = dSq
			bestTrophy = t
		}
	}
	if bestTrophy != nil {
		bestTrophy.CarrierID = p.ID
		p.CarryingTrophyID = bestTrophy.ID
		p.CarryingKind = bestTrophy.Kind
		e.store.NestsDirty = true
		return
	}

	// 2. Rón rén trộm trứng từ WildNest (< 7m)
	var bestNest *domain.WildNest
	bestNestSq := CarryInteractSq
	for _, wn := range e.store.WildNests {
		if wn.EggCount <= 0 {
			continue
		}
		dSq := (wn.X-p.X)*(wn.X-p.X) + (wn.Z-p.Z)*(wn.Z-p.Z)
		if dSq < bestNestSq {
			bestNestSq = dSq
			bestNest = wn
		}
	}
	if bestNest != nil {
		bestNest.EggCount--
		t := e.spawnWorldTrophyLocked(
			"stolen_egg",
			fmt.Sprintf("Trứng Trộm %s", bestNest.Species),
			bestNest.RewardDNA/2+25,
			10.0,
			p.X,
			p.Z,
			p.ID,
			180,
		)
		p.CarryingTrophyID = t.ID
		p.CarryingKind = t.Kind

		// Báo động lính gác gần < 16m
		for _, gID := range bestNest.GuardIDs {
			if g := e.store.Entities[gID]; g != nil && !g.IsDead {
				if (g.X-p.X)*(g.X-p.X)+(g.Z-p.Z)*(g.Z-p.Z) <= GuardAlertSq {
					g.AI.ProvokedByID = p.ID
					g.AI.ProvokedTimer = 16.0
					g.AI.TargetPlayerID = p.ID
					g.AI.State = "CHASE"
				}
			}
		}
		return
	}

	// 3. Xé 1 miếng thịt từ bãi xác thịt (Amount >= 25)
	var bestMeat *domain.WorldFood
	bestMeatSq := CarryInteractSq
	for _, f := range e.store.Foods {
		if f.Type != "meat" || f.Amount < 25 {
			continue
		}
		dSq := (f.X-p.X)*(f.X-p.X) + (f.Z-p.Z)*(f.Z-p.Z)
		if dSq < bestMeatSq {
			bestMeatSq = dSq
			bestMeat = f
		}
	}
	if bestMeat != nil {
		bestMeat.Amount -= 25
		e.store.FoodsDirty = true
		t := e.spawnWorldTrophyLocked(
			"meat_chunk",
			"Miếng Thịt Tươi",
			0,
			0,
			p.X,
			p.Z,
			p.ID,
			180,
		)
		p.CarryingTrophyID = t.ID
		p.CarryingKind = t.Kind
	}
}

func (e *GameEngine) checkTrophyDeliveryLocked(p *domain.Entity, now time.Time) {
	if p.CarryingTrophyID == "" {
		return
	}
	nest := e.findOwnerNestLocked(p.ID)
	if nest == nil {
		return
	}
	dx := nest.X - p.X
	dz := nest.Z - p.Z
	if dx*dx+dz*dz > TrophyDeliverSq {
		return
	}

	t := e.store.WorldTrophies[p.CarryingTrophyID]
	delete(e.store.WorldTrophies, p.CarryingTrophyID)
	p.CarryingTrophyID = ""
	p.CarryingKind = ""
	e.store.NestsDirty = true
	if t == nil {
		return
	}

	if t.Kind == "meat_chunk" {
		nest.FoodStock += 40
		return
	}

	e.advanceQuestLocked(p, "deliver_trophy", 1, now)
	p.GenePoints += t.ValueDNA
	if p.AccountKey != "" && e.profiles != nil {
		e.profiles.AddGenePoints(p.AccountKey, t.ValueDNA)
	}
	p.MutationLuck += 0.03
	if t.GrowthBonus > 0 && p.AgePct < 100.0 {
		p.AgePct = math.Min(100.0, p.AgePct+t.GrowthBonus)
		p.Growth = domain.AgePctToGrowth(p.AgePct)
		mods := CalcEffectiveModifiers(p)
		newMax := int(math.Round(float64(domain.ScaleMaxHP(p.BaseMaxHP, p.Growth)) * mods.MaxHPMult))
		if newMax > p.MaxHP {
			p.HP += newMax - p.MaxHP
			p.MaxHP = newMax
		}
		e.checkEvolutionMilestonesLocked(p)
	}
	e.store.AppendChatLocked(domain.ChatMessage{
		ID:        fmt.Sprintf("trophy-%d-%s", now.UnixNano(), p.ID),
		Sender:    "ISLE",
		Text:      fmt.Sprintf("👑 %s vừa nộp [%s] về Tổ (+%d DNA, +%.0f%% Tuổi)!", p.Name, t.Label, t.ValueDNA, t.GrowthBonus),
		IsSystem:  true,
		Timestamp: now.UnixMilli(),
	})
}

func (e *GameEngine) damageNearbyWildNestsLocked(attacker *domain.Entity, rangeSq, damage float64, now time.Time) {
	dmg := int(math.Round(damage))
	if dmg <= 0 {
		return
	}
	for id, wn := range e.store.WildNests {
		dx := wn.X - attacker.X
		dz := wn.Z - attacker.Z
		if dx*dx+dz*dz > rangeSq {
			continue
		}
		wn.HP -= dmg
		e.store.NestsDirty = true

		// Lính gác tập trung phản công
		for _, gID := range wn.GuardIDs {
			if g := e.store.Entities[gID]; g != nil && !g.IsDead {
				g.AI.ProvokedByID = attacker.ID
				g.AI.ProvokedTimer = 18.0
				g.AI.TargetPlayerID = attacker.ID
				g.AI.State = "CHASE"
			}
		}

		e.store.AppendCombatEventLocked(domain.CombatEvent{
			ID:         fmt.Sprintf("wnest-hit-%d-%s", now.UnixNano(), id),
			AttackerID: attacker.ID,
			TargetID:   id,
			Damage:     dmg,
			TargetHP:   maxInt(0, wn.HP),
			IsKill:     wn.HP <= 0,
			AttackType: "bite",
			X:          wn.X,
			Y:          wn.Y + 0.8,
			Z:          wn.Z,
		})

		if wn.HP <= 0 {
			delete(e.store.WildNests, id)
			e.advanceQuestLocked(attacker, "destroy_wnest", 1, now)
			e.spawnWorldTrophyLocked(
				"skull",
				fmt.Sprintf("Hộp Sọ Thủ Lĩnh %s", wn.Species),
				wn.RewardDNA,
				15.0,
				wn.X,
				wn.Z,
				"",
				180,
			)
			for _, ent := range e.store.Entities {
				if ent.IsAI || ent.IsDead {
					continue
				}
				if ent.ID == attacker.ID || (IsSamePack(attacker, ent) && (ent.X-wn.X)*(ent.X-wn.X)+(ent.Z-wn.Z)*(ent.Z-wn.Z) <= PackRewardDistSq) {
					ent.GenePoints += wn.RewardDNA
					ent.MutationLuck += 0.04
					if ent.AccountKey != "" && e.profiles != nil {
						e.profiles.AddGenePoints(ent.AccountKey, wn.RewardDNA)
					}
				}
			}
			e.store.AppendChatLocked(domain.ChatMessage{
				ID:        fmt.Sprintf("wnest-brk-%d-%s", now.UnixNano(), id),
				Sender:    "ISLE",
				Text:      fmt.Sprintf("⚔️ %s đã phá hủy Tổ Hoang Dã %s (+%d DNA)!", attacker.Name, wn.Species, wn.RewardDNA),
				IsSystem:  true,
				Timestamp: now.UnixMilli(),
			})
		}
	}
}
