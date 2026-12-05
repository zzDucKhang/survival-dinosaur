package engine

import (
	"fmt"
	"math"
	"time"

	"dino-server-v2/internal/domain"
	"dino-server-v2/internal/protocol"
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

func (e *GameEngine) HasPlayer(id string) bool {
	e.store.Lock()
	defer e.store.Unlock()
	_, exists := e.store.Entities[id]
	return exists
}

func (e *GameEngine) AddPlayer(id, name, model string) {
	e.store.Lock()
	defer e.store.Unlock()
	e.addPlayerLocked(id, name, model)
}

func (e *GameEngine) AddPlayerAndBuildInit(id, name, model string) protocol.OutboundMessage {
	e.store.Lock()
	defer e.store.Unlock()
	e.addPlayerLocked(id, name, model)
	return e.buildClientInitLocked(id)
}

func (e *GameEngine) addPlayerLocked(id, name, model string) {
	if _, exists := e.store.Entities[id]; exists {
		return
	}
	spec := e.reg.GetSpecies(model)
	const startGrowth = 0.45
	maxHP := domain.ScaleMaxHP(spec.BaseMaxHP, startGrowth)
	radius, stepH := domain.CalcEntityBody(spec.Client.TargetSize, startGrowth)

	spawnX, spawnZ := 0.0, 0.0
	spawnY := e.world.GetEntityGroundHeight(0.0, 0.0)
	const minPlayerClearanceSq = 3.5 * 3.5
	for attempt := 0; attempt < 16; attempt++ {
		ang := float64(attempt) * (2.0 * math.Pi / 16.0)
		dist := 4.0 + float64(attempt%4)*5.5
		cx := math.Cos(ang) * dist
		cz := math.Sin(ang) * dist
		rx, rz, ry := e.world.ResolveObstacleCollision3D(cx, cz, radius, stepH)
		if e.world.IsUnderWater(rx, rz) {
			continue
		}
		tooClose := false
		for _, ent := range e.store.Entities {
			if ent.IsAI || ent.IsDead {
				continue
			}
			dx := rx - ent.X
			dz := rz - ent.Z
			if dx*dx+dz*dz < minPlayerClearanceSq {
				tooClose = true
				break
			}
		}
		if !tooClose {
			spawnX, spawnY, spawnZ = rx, ry, rz
			break
		}
	}

	p := &domain.Entity{
		ID:        id,
		Name:      name,
		Model:     spec.ID,
		Diet:      spec.Diet,
		IsAI:      false,
		X:         spawnX,
		Y:         spawnY,
		Z:         spawnZ,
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
	if e.world.Cfg.InfiniteWorld {
		e.maintainDynamicPlantsLocked()
	}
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
	e.store.DeleteViewerStateLocked(id)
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
	if math.IsNaN(x) || math.IsInf(x, 0) || math.IsNaN(z) || math.IsInf(z, 0) || math.IsNaN(rot) || math.IsInf(rot, 0) {
		return
	}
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
		if e.world.Cfg.InfiniteWorld {
			delete(e.store.Entities, target.ID)
		} else {
			target.HP = target.MaxHP
			target.ResetCombatAndStatus()
			target.X, target.Y, target.Z = e.world.PickSafeRespawn(55.0, 195.0, 2.0)
		}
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
	spec := e.reg.GetSpecies(p.Model)
	radius, _ := domain.CalcEntityBody(spec.Client.TargetSize, p.Growth)
	if e.world.Cfg.InfiniteWorld {
		p.X, p.Y, p.Z = e.world.PickSafeRespawnAround(p.X, p.Z, 45.0, 130.0, radius)
		e.maintainDynamicPlantsLocked()
	} else {
		p.X, p.Y, p.Z = e.world.PickSafeRespawn(55.0, 195.0, radius)
	}
}