package engine

import (
	"fmt"
	"math"
	"time"

	"dino-server-v2/internal/domain"
	"dino-server-v2/internal/protocol"
	"dino-server-v2/internal/store"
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
		Stamina:   100.0,
		Hunger:    90.0,
		Thirst:    90.0,
		Growth:    growth,
		CanFly:    spec.CanFly,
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
	e.addPlayerWithSlotLocked(id, name, model, "", 0, "")
}

func (e *GameEngine) AddPlayerAndBuildInit(id, name, model string) protocol.OutboundMessage {
	return e.AddPlayerAndBuildInitWithSlot(id, name, model, "", 0, "")
}

func (e *GameEngine) AddPlayerAndBuildInitWithSlot(id, name, model, accountKey string, slotIndex int, skinID string) protocol.OutboundMessage {
	e.store.Lock()
	defer e.store.Unlock()
	e.addPlayerWithSlotLocked(id, name, model, accountKey, slotIndex, skinID)
	msg := e.buildClientInitLocked(id)
	if e.profiles != nil {
		key := accountKey
		if key == "" {
			key = name
		}
		dto := profileToDTO(e.profiles.GetOrCreateProfile(key))
		msg.Profile = &dto
	}
	return msg
}

func (e *GameEngine) addPlayerWithSlotLocked(id, name, model, accountKey string, slotIndex int, skinID string) {
	if _, exists := e.store.Entities[id]; exists {
		return
	}
	effKey := accountKey
	if effKey == "" {
		effKey = name
	}

	var loadedSlot *store.DinoSlotSnapshot
	var prof store.AccountProfile
	if e.profiles != nil {
		prof = e.profiles.GetOrCreateProfile(effKey)
		if slot, ok := e.profiles.FindSlot(effKey, slotIndex); ok && slot.AgePct >= 1.0 {
			loadedSlot = &slot
			model = slot.Model
			if skinID == "" {
				skinID = slot.SkinID
			}
		}
	}

	if skinID != "" {
		allowed := false
		for _, s := range prof.UnlockedSkins {
			if s == skinID {
				allowed = true
				break
			}
		}
		if !allowed {
			skinID = ""
		}
	}

	spec := e.reg.GetSpecies(model)
	level := 1
	xpPct := 0.0
	agePct := domain.LevelAndXPToAgePct(level, xpPct)
	generation := 1
	var mutations []string
	var traits []domain.TraitSlot
	var dualMods []string
	hunger := 90.0
	thirst := 90.0
	kills := 0
	if loadedSlot != nil {
		if loadedSlot.Level >= 1 {
			level = minInt(domain.MaxDinoLevel, loadedSlot.Level)
			xpPct = loadedSlot.XpPct
			if level >= domain.MaxDinoLevel {
				xpPct = domain.XPPerLevel
			}
		} else {
			level, xpPct = domain.AgePctToLevelAndXP(loadedSlot.AgePct)
		}
		agePct = domain.LevelAndXPToAgePct(level, xpPct)
		generation = maxInt(1, loadedSlot.Generation)
		mutations = append([]string(nil), loadedSlot.Mutations...)
		traits = append([]domain.TraitSlot(nil), loadedSlot.Traits...)
		dualMods = append([]string(nil), loadedSlot.DualMods...)
		hunger = math.Max(10.0, loadedSlot.Hunger)
		thirst = math.Max(10.0, loadedSlot.Thirst)
		kills = loadedSlot.Kills
	} else {
		traits = []domain.TraitSlot{RollRandomTrait("", 0)}
	}

	startGrowth := domain.AgePctToGrowth(agePct)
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
		ID:           id,
		Name:         name,
		Model:        spec.ID,
		Diet:         spec.Diet,
		IsAI:         false,
		AccountKey:   effKey,
		SlotIndex:    slotIndex,
		SkinID:       skinID,
		LastBiomeID:  uint8(e.world.SampleBiome(spawnX, spawnZ).ID),
		Level:        level,
		XpPct:        xpPct,
		AgePct:       agePct,
		Generation:   generation,
		Mutations:    mutations,
		Traits:       traits,
		DualMods:     dualMods,
		GenePoints:   prof.GenePoints,
		MutationLuck: float64(maxInt(0, generation-1)) * 1.5,
		X:            spawnX,
		Y:            spawnY,
		Z:            spawnZ,
		Rotation:     0.0,
		AnimState:    "idle",
		BaseMaxHP:    spec.BaseMaxHP,
		Stamina:      100.0,
		Hunger:       hunger,
		Thirst:       thirst,
		Growth:       startGrowth,
		CanFly:       spec.CanFly,
		Kills:        kills,
	}
	if agePct >= 35.0 {
		p.DualModMilestones |= 1
	}
	if agePct >= 70.0 {
		p.DualModMilestones |= 2
	}
	if agePct >= 100.0 {
		p.DualModMilestones |= 4
		p.MutRollMilestones |= 3
	} else if agePct >= 66.0 {
		p.MutRollMilestones |= 1
	}
	mods := CalcEffectiveModifiers(p)
	p.MaxHP = int(math.Round(float64(domain.ScaleMaxHP(spec.BaseMaxHP, startGrowth)) * mods.MaxHPMult))
	if loadedSlot != nil && loadedSlot.HP > 0 {
		p.HP = minInt(p.MaxHP, loadedSlot.HP)
	} else {
		p.HP = p.MaxHP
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
	if p.CarryingTrophyID != "" {
		e.DropCarryingTrophyLocked(p, false)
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
	e.UpdatePlayerMoveFlight(id, x, 0, z, rot, anim, false)
}

func (e *GameEngine) UpdatePlayerMoveFlight(id string, x, y, z, rot float64, anim string, isFlying bool) {
	if math.IsNaN(x) || math.IsInf(x, 0) || math.IsNaN(y) || math.IsInf(y, 0) || math.IsNaN(z) || math.IsInf(z, 0) || math.IsNaN(rot) || math.IsInf(rot, 0) {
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
		p.IsFlying = false
		return
	}
	spec := e.reg.GetSpecies(p.Model)
	if !p.CanFly {
		isFlying = false
	}
	// Chống teleport phi lý từ client nhưng vẫn cho phép dash/knockback/jitter mạng
	dxMove, dzMove := x-p.X, z-p.Z
	distSqMove := dxMove*dxMove + dzMove*dzMove
	maxJump := math.Max(spec.Bot.SprintSpeed*2.5, 28.0)
	if distSqMove > maxJump*maxJump {
		distMove := math.Sqrt(distSqMove)
		scale := maxJump / distMove
		x = p.X + dxMove*scale
		z = p.Z + dzMove*scale
	}
	radius, stepH := domain.CalcEntityBody(spec.Client.TargetSize, p.Growth)
	if p.CanFly && isFlying && p.Stamina > 0 {
		p.IsFlying = true
		p.IsCrouching = false
		groundY := e.world.GetEntityGroundHeight(x, z)
		cx, cz := x, z
		if y < groundY+4.0 {
			cx, cz, groundY = e.world.ResolveObstacleCollision3D(x, z, radius, stepH)
		}
		cy := math.Max(groundY, math.Min(groundY+60.0, y))
		p.X = cx
		p.Z = cz
		p.Y = cy
	} else {
		p.IsFlying = false
		cx, cz, cy := e.world.ResolveObstacleCollision3D(x, z, radius, stepH)
		// Nếu khủng long bay đang hạ cánh/rơi từ trên cao, giữ độ cao rơi mượt thay vì kéo tụt tức thời
		if p.CanFly && y > cy+0.15 && p.Y > cy+0.15 {
			maxFallY := math.Min(p.Y+0.5, cy+60.0)
			cy = math.Max(cy, math.Min(maxFallY, y))
		}
		p.X = cx
		p.Z = cz
		p.Y = cy
	}
	p.Rotation = rot
	p.AnimState = anim
}

// HandleDeathLocked là điểm xử lý chết/hồi sinh duy nhất cho cả Player lẫn AI Bot.
func (e *GameEngine) HandleDeathLocked(target, attacker *domain.Entity, cause string, now time.Time) {
	carcass := e.world.CreateCarcass(target.ID, target.X, target.Z, now)
	e.store.Foods[carcass.ID] = carcass
	e.store.FoodsDirty = true
	if !target.IsAI && target.CarryingTrophyID != "" {
		e.DropCarryingTrophyLocked(target, false)
	}
	if target.AgePct >= 80.0 || (target.IsAI && target.Growth >= 0.95) {
		e.spawnWorldTrophyLocked(
			"skull",
			fmt.Sprintf("Hộp Sọ %s", target.Name),
			45,
			12.0,
			target.X+1.2,
			target.Z+1.2,
			"",
			180,
		)
	}
	killerName := cause
	if attacker != nil {
		attacker.Kills++
		if !attacker.IsAI {
			e.advanceQuestLocked(attacker, "kill_1", 1, now)
			attacker.GenePoints += 15
			if attacker.AccountKey != "" && e.profiles != nil {
				e.profiles.AddGenePoints(attacker.AccountKey, 15)
			}
			if !target.IsAI && attacker.ID != target.ID && !IsSamePack(attacker, target) {
				if target.BountyDNA > 0 {
					attacker.GenePoints += target.BountyDNA
					if attacker.AccountKey != "" && e.profiles != nil {
						e.profiles.AddGenePoints(attacker.AccountKey, target.BountyDNA)
					}
					e.store.AppendChatLocked(domain.ChatMessage{
						ID:        fmt.Sprintf("bounty-pay-%d-%s", now.UnixNano(), attacker.ID),
						Sender:    "ISLE",
						Text:      fmt.Sprintf("🏆 %s đã hạ gục %s và nhận thưởng Truy Nã +%d DNA!", attacker.Name, target.Name, target.BountyDNA),
						IsSystem:  true,
						Timestamp: now.UnixMilli(),
					})
				}
				attacker.KillStreak++
				newBounty := 0
				tierTitle := ""
				switch {
				case attacker.KillStreak >= 8:
					newBounty = 90
					tierTitle = "👑 Đế Vương Khát Máu"
				case attacker.KillStreak >= 5:
					newBounty = 50
					tierTitle = "🔥 Truy Nã Cấp II"
				case attacker.KillStreak >= 3:
					newBounty = 25
					tierTitle = "💀 Truy Nã Cấp I"
				}
				if newBounty > attacker.BountyDNA {
					attacker.BountyDNA = newBounty
					e.store.AppendChatLocked(domain.ChatMessage{
						ID:        fmt.Sprintf("bounty-up-%d-%s", now.UnixNano(), attacker.ID),
						Sender:    "ISLE",
						Text:      fmt.Sprintf("%s %s đạt chuỗi %d hạ gục! Lệnh Truy Nã: +%d DNA!", tierTitle, attacker.Name, attacker.KillStreak, newBounty),
						IsSystem:  true,
						Timestamp: now.UnixMilli(),
					})
				}
			}
		}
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
		if target.IsBoss {
			e.handleBossDeathLocked(target, now)
			delete(e.store.Entities, target.ID)
		} else if e.world.Cfg.InfiniteWorld {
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
		if target.AccountKey != "" && e.profiles != nil {
			e.profiles.DeleteSlot(target.AccountKey, target.SlotIndex)
		}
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
	p.Level = 1
	p.XpPct = 0.0
	p.AgePct = domain.LevelAndXPToAgePct(1, 0.0)
	p.Growth = domain.AgePctToGrowth(p.AgePct)
	p.Generation = 1
	p.Mutations = nil
	p.DualMods = nil
	p.PendingDualChoices = nil
	p.DualModMilestones = 0
	p.MutRollMilestones = 0
	p.MutationLuck = 0
	p.SafeLogProgress = 0
	p.Traits = []domain.TraitSlot{RollRandomTrait("", 0)}
	mods := CalcEffectiveModifiers(p)
	p.MaxHP = int(math.Round(float64(domain.ScaleMaxHP(p.BaseMaxHP, p.Growth)) * mods.MaxHPMult))
	p.HP = p.MaxHP
	p.Stamina = 100.0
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
	p.LastBiomeID = uint8(e.world.SampleBiome(p.X, p.Z).ID)
}

func (e *GameEngine) GetProfileDTO(accountKey string) protocol.ProfileDTO {
	if e.profiles == nil {
		return protocol.ProfileDTO{AccountKey: accountKey, MaxSlots: store.DefaultMaxSlots}
	}
	return profileToDTO(e.profiles.GetOrCreateProfile(accountKey))
}

func (e *GameEngine) BuyGeneShop(accountKey, itemType, itemID string) (protocol.ProfileDTO, error) {
	if e.profiles == nil {
		return protocol.ProfileDTO{}, fmt.Errorf("profile store chưa sẵn sàng")
	}
	prof, err := e.profiles.BuyGeneShop(accountKey, itemType, itemID)
	if err != nil {
		return profileToDTO(prof), err
	}
	e.store.Lock()
	for _, ent := range e.store.Entities {
		if !ent.IsAI && ent.AccountKey == prof.AccountKey {
			ent.GenePoints = prof.GenePoints
		}
	}
	e.store.Unlock()
	return profileToDTO(prof), nil
}

func (e *GameEngine) ProcessSafeLog(playerID string) (protocol.ProfileDTO, bool) {
	e.store.Lock()
	p, ok := e.store.Entities[playerID]
	if !ok || p.IsAI || p.IsDead || p.SafeLogProgress < 15.0 {
		e.store.Unlock()
		return protocol.ProfileDTO{}, false
	}
	snap := store.DinoSlotSnapshot{
		SlotIndex:  p.SlotIndex,
		Model:      p.Model,
		Name:       p.Name,
		SkinID:     p.SkinID,
		Level:      maxInt(1, p.Level),
		XpPct:      math.Round(p.XpPct*100) / 100,
		AgePct:     math.Round(p.AgePct*100) / 100,
		Generation: maxInt(1, p.Generation),
		Mutations:  append([]string(nil), p.Mutations...),
		Traits:     append([]domain.TraitSlot(nil), p.Traits...),
		DualMods:   append([]string(nil), p.DualMods...),
		HP:         p.HP,
		Hunger:     math.Round(p.Hunger*100) / 100,
		Thirst:     math.Round(p.Thirst*100) / 100,
		Kills:      p.Kills,
	}
	accKey := p.AccountKey
	if accKey == "" {
		accKey = p.Name
	}
	e.store.DeleteViewerStateLocked(playerID)
	delete(e.store.Entities, playerID)
	e.store.Unlock()

	if e.profiles == nil {
		return protocol.ProfileDTO{}, true
	}
	prof := e.profiles.SaveSlot(accKey, snap)
	return profileToDTO(prof), true
}

func profileToDTO(prof store.AccountProfile) protocol.ProfileDTO {
	slots := make([]protocol.DinoSlotDTO, len(prof.Slots))
	for i, s := range prof.Slots {
		slots[i] = protocol.DinoSlotDTO{
			SlotIndex:  s.SlotIndex,
			Model:      s.Model,
			Name:       s.Name,
			SkinID:     s.SkinID,
			Level:      s.Level,
			XpPct:      s.XpPct,
			AgePct:     s.AgePct,
			Generation: s.Generation,
			Mutations:  s.Mutations,
			Traits:     s.Traits,
			DualMods:   s.DualMods,
			HP:         s.HP,
			Hunger:     s.Hunger,
			Thirst:     s.Thirst,
			Kills:      s.Kills,
			UpdatedAt:  s.UpdatedAt,
		}
	}
	return protocol.ProfileDTO{
		AccountKey:    prof.AccountKey,
		GenePoints:    prof.GenePoints,
		UnlockedSkins: prof.UnlockedSkins,
		MaxSlots:      prof.MaxSlots,
		Slots:         slots,
	}
}