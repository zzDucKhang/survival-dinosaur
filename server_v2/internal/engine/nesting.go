package engine

import (
	"fmt"
	"math"
	"math/rand"
	"time"

	"dino-server-v2/internal/domain"
	"dino-server-v2/internal/store"
)

const (
	NestMinSpacingSq   = 25.0 * 25.0
	NestMatPickupSq    = 6.0 * 6.0
	NestBuildDepositSq = 8.0 * 8.0
	NestNearRadiusSq   = 10.0 * 10.0
	NestMaxEggs        = 4
	NestCatalystCost   = 40
	NestCatalystBonus  = 8.0
)

func (e *GameEngine) findOwnerNestLocked(ownerID string) *domain.PlayerNest {
	for _, n := range e.store.Nests {
		if n.OwnerID == ownerID {
			return n
		}
	}
	return nil
}

func (e *GameEngine) isNearOwnCompletedNestLocked(p *domain.Entity) bool {
	n := e.findOwnerNestLocked(p.ID)
	if n == nil || n.BuildPct < 100.0 {
		return false
	}
	dx := n.X - p.X
	dz := n.Z - p.Z
	return dx*dx+dz*dz <= NestNearRadiusSq
}

func (e *GameEngine) maintainNestMaterialsLocked() {
	const maxGlobalMats = 48
	if len(e.store.NestMaterials) >= maxGlobalMats {
		return
	}
	for _, p := range e.store.Entities {
		if p.IsAI || p.IsDead || p.AgePct < 100.0 {
			continue
		}
		nearby := 0
		for _, m := range e.store.NestMaterials {
			dx := m.X - p.X
			dz := m.Z - p.Z
			if dx*dx+dz*dz <= 70.0*70.0 {
				nearby++
			}
		}
		for nearby < 5 && len(e.store.NestMaterials) < maxGlobalMats {
			ang := rand.Float64() * math.Pi * 2
			dist := 15.0 + rand.Float64()*50.0
			mx := p.X + math.Cos(ang)*dist
			mz := p.Z + math.Sin(ang)*dist
			if e.world.IsUnderWater(mx, mz) {
				continue
			}
			kind := "stick"
			if rand.Float64() < 0.45 {
				kind = "stone"
			}
			e.plantSeq++
			id := fmt.Sprintf("nmat-%d", e.plantSeq)
			e.store.NestMaterials[id] = &domain.NestMaterialNode{
				ID:   id,
				Kind: kind,
				X:    math.Round(mx*100) / 100,
				Z:    math.Round(mz*100) / 100,
			}
			e.store.NestsDirty = true
			nearby++
		}
	}
}

func (e *GameEngine) stepNestsLocked(dt float64) {
	e.nestMatAccum += dt
	if e.nestMatAccum >= 4.0 {
		e.nestMatAccum = 0
		e.maintainNestMaterialsLocked()
	}

	isBloodMoon := e.store.WorldEvents.BloodMoonActive
	for _, nest := range e.store.Nests {
		owner := e.store.Entities[nest.OwnerID]
		ownerNear := false
		ownerRestingNear := false
		if owner != nil && !owner.IsDead {
			dx := nest.X - owner.X
			dz := nest.Z - owner.Z
			if dx*dx+dz*dz <= NestNearRadiusSq {
				ownerNear = true
				ownerRestingNear = owner.IsResting
			}
		}

		if nest.BuildPct >= 100.0 && ownerNear && nest.HP < nest.MaxHP {
			nest.HP = minInt(nest.MaxHP, nest.HP+int(math.Max(1, math.Round(dt*4.0))))
			e.store.NestsDirty = true
		}

		for i := range nest.Eggs {
			egg := &nest.Eggs[i]
			if egg.IsReady {
				continue
			}
			speedMult := 1.0
			if ownerRestingNear {
				speedMult = 2.0
			}
			egg.IncubatePct = math.Min(100.0, egg.IncubatePct+dt*(100.0/25.0)*speedMult)
			e.store.NestsDirty = true
			if egg.IncubatePct >= 100.0 {
				egg.IsReady = true
				e.rollEggGeneticsLocked(nest, egg, owner, isBloodMoon)
			}
		}
	}
}

func (e *GameEngine) rollEggGeneticsLocked(
	nest *domain.PlayerNest,
	egg *domain.NestEgg,
	owner *domain.Entity,
	isBloodMoon bool,
) {
	ownerGen := 1
	ownerLuck := 0.0
	var ownerTraits []domain.TraitSlot
	var ownerMuts []string
	if owner != nil {
		ownerGen = maxInt(1, owner.Generation)
		ownerLuck = owner.MutationLuck
		ownerTraits = owner.Traits
		ownerMuts = owner.Mutations
	}
	egg.Generation = minInt(5, ownerGen+1)

	var excludeKey string
	if len(ownerTraits) > 0 {
		inherited := ownerTraits[rand.Intn(len(ownerTraits))]
		egg.Traits = append(egg.Traits, inherited)
		excludeKey = inherited.Key
	} else {
		t1 := RollRandomTrait("", ownerLuck)
		egg.Traits = append(egg.Traits, t1)
		excludeKey = t1.Key
	}
	egg.Traits = append(egg.Traits, RollRandomTrait(excludeKey, ownerLuck+nest.CatalystBuff*0.5))

	// 15% kế thừa đột biến sẵn có của bố/mẹ để lai tạo Đột biến Kép
	if len(ownerMuts) > 0 && rand.Float64() < 0.15 {
		egg.Mutations = append(egg.Mutations, ownerMuts[rand.Intn(len(ownerMuts))])
	}
	if mut := RollVisualMutation(egg.Mutations, egg.Generation, ownerLuck+nest.CatalystBuff, isBloodMoon); mut != "" {
		egg.Mutations = append(egg.Mutations, mut)
	}
	nest.CatalystBuff = 0
}

func (e *GameEngine) ProcessNestCreate(playerID string) {
	e.store.Lock()
	defer e.store.Unlock()

	p, ok := e.store.Entities[playerID]
	if !ok || p.IsAI || p.IsDead || p.IsResting || p.AgePct < 100.0 {
		return
	}
	if e.world.IsUnderWater(p.X, p.Z) || e.findOwnerNestLocked(playerID) != nil {
		return
	}
	for _, n := range e.store.Nests {
		dx := n.X - p.X
		dz := n.Z - p.Z
		if dx*dx+dz*dz < NestMinSpacingSq {
			return
		}
	}

	e.plantSeq++
	id := fmt.Sprintf("nest-%d", e.plantSeq)
	e.store.Nests[id] = &domain.PlayerNest{
		ID:        id,
		OwnerID:   p.ID,
		OwnerName: p.Name,
		Species:   p.Model,
		Diet:      p.Diet,
		X:         math.Round(p.X*100) / 100,
		Y:         math.Round(p.Y*100) / 100,
		Z:         math.Round(p.Z*100) / 100,
		BuildPct:  20.0,
		HP:        120,
		MaxHP:     300,
		Eggs:      []domain.NestEgg{},
		CreatedAt: time.Now().Unix(),
	}
	e.store.NestsDirty = true
	e.maintainNestMaterialsLocked()
}

func (e *GameEngine) ProcessNestInteractLocked(p *domain.Entity, now time.Time) bool {
	if p.HoldingBuildMat {
		nest := e.findOwnerNestLocked(p.ID)
		if nest != nil && nest.BuildPct < 100.0 {
			dx := nest.X - p.X
			dz := nest.Z - p.Z
			if dx*dx+dz*dz <= NestBuildDepositSq {
				p.HoldingBuildMat = false
				p.Timers.LastEat = now
				nest.BuildPct = math.Min(100.0, nest.BuildPct+20.0)
				if nest.BuildPct >= 100.0 {
					nest.HP = nest.MaxHP
				}
				e.store.NestsDirty = true
				return true
			}
		}
		return false
	}

	var bestMat *domain.NestMaterialNode
	bestDistSq := NestMatPickupSq
	for _, m := range e.store.NestMaterials {
		dx := m.X - p.X
		dz := m.Z - p.Z
		dSq := dx*dx + dz*dz
		if dSq < bestDistSq {
			bestDistSq = dSq
			bestMat = m
		}
	}
	if bestMat == nil {
		return false
	}
	delete(e.store.NestMaterials, bestMat.ID)
	p.HoldingBuildMat = true
	p.Timers.LastEat = now
	e.store.NestsDirty = true
	return true
}

func (e *GameEngine) ProcessNestLayEgg(playerID string) {
	e.store.Lock()
	defer e.store.Unlock()

	p, ok := e.store.Entities[playerID]
	if !ok || p.IsAI || p.IsDead || p.Hunger < 35.0 || p.Thirst < 35.0 {
		return
	}
	nest := e.findOwnerNestLocked(playerID)
	if nest == nil || nest.BuildPct < 100.0 || len(nest.Eggs) >= NestMaxEggs {
		return
	}
	p.Hunger = math.Max(0, p.Hunger-15.0)
	p.Thirst = math.Max(0, p.Thirst-15.0)

	e.plantSeq++
	nest.Eggs = append(nest.Eggs, domain.NestEgg{
		ID:          fmt.Sprintf("egg-%d", e.plantSeq),
		Species:     nest.Species,
		Generation:  minInt(5, maxInt(1, p.Generation)+1),
		IncubatePct: 0,
	})
	e.store.NestsDirty = true
}

func (e *GameEngine) ProcessNestApplyCatalyst(playerID string) {
	e.store.Lock()
	defer e.store.Unlock()

	p, ok := e.store.Entities[playerID]
	if !ok || p.IsAI || p.IsDead || p.GenePoints < NestCatalystCost {
		return
	}
	nest := e.findOwnerNestLocked(playerID)
	if nest == nil {
		return
	}
	p.GenePoints -= NestCatalystCost
	if p.AccountKey != "" && e.profiles != nil {
		e.profiles.AddGenePoints(p.AccountKey, -NestCatalystCost)
	}
	nest.CatalystBuff += NestCatalystBonus
	e.store.NestsDirty = true
}

func (e *GameEngine) ProcessNestSwitchHeir(playerID, eggID string) {
	e.store.Lock()
	defer e.store.Unlock()

	p, ok := e.store.Entities[playerID]
	if !ok || p.IsAI || p.IsDead {
		return
	}
	nest := e.findOwnerNestLocked(playerID)
	if nest == nil {
		return
	}
	eggIdx := -1
	for i := range nest.Eggs {
		if nest.Eggs[i].ID == eggID && nest.Eggs[i].IsReady {
			eggIdx = i
			break
		}
	}
	if eggIdx < 0 {
		return
	}
	egg := nest.Eggs[eggIdx]
	nest.Eggs = append(nest.Eggs[:eggIdx], nest.Eggs[eggIdx+1:]...)
	e.store.NestsDirty = true

	// Lưu bố/mẹ vào kho Slot (ưu tiên slot trống, nếu đầy ghi đè slot hiện tại)
	if e.profiles != nil && p.AccountKey != "" {
		prof := e.profiles.GetOrCreateProfile(p.AccountKey)
		saveIdx := p.SlotIndex
		used := make(map[int]bool, len(prof.Slots))
		for _, s := range prof.Slots {
			used[s.SlotIndex] = true
		}
		for i := 0; i < prof.MaxSlots; i++ {
			if !used[i] {
				saveIdx = i
				break
			}
		}
		e.profiles.SaveSlot(p.AccountKey, store.DinoSlotSnapshot{
			SlotIndex:  saveIdx,
			Model:      p.Model,
			Name:       p.Name,
			SkinID:     p.SkinID,
			AgePct:     math.Round(p.AgePct*100) / 100,
			Generation: maxInt(1, p.Generation),
			Mutations:  append([]string(nil), p.Mutations...),
			Traits:     append([]domain.TraitSlot(nil), p.Traits...),
			DualMods:   append([]string(nil), p.DualMods...),
			HP:         p.HP,
			Hunger:     math.Round(p.Hunger*100) / 100,
			Thirst:     math.Round(p.Thirst*100) / 100,
			Kills:      p.Kills,
		})
	}

	e.applyEggToEntityLocked(p, nest, egg)
}

func (e *GameEngine) ProcessNestStoreEgg(playerID, eggID string) {
	e.store.Lock()
	defer e.store.Unlock()

	p, ok := e.store.Entities[playerID]
	if !ok || p.IsAI || p.IsDead || e.profiles == nil || p.AccountKey == "" {
		return
	}
	nest := e.findOwnerNestLocked(playerID)
	if nest == nil {
		return
	}
	eggIdx := -1
	for i := range nest.Eggs {
		if nest.Eggs[i].ID == eggID && nest.Eggs[i].IsReady {
			eggIdx = i
			break
		}
	}
	if eggIdx < 0 {
		return
	}

	prof := e.profiles.GetOrCreateProfile(p.AccountKey)
	used := make(map[int]bool, len(prof.Slots))
	for _, s := range prof.Slots {
		used[s.SlotIndex] = true
	}
	freeIdx := -1
	for i := 0; i < prof.MaxSlots; i++ {
		if !used[i] {
			freeIdx = i
			break
		}
	}
	if freeIdx < 0 {
		e.store.AppendChatLocked(domain.ChatMessage{
			ID:        fmt.Sprintf("nest-full-%d", time.Now().UnixNano()),
			Sender:    "ISLE",
			Text:      "⚠️ Kho Slot đã đầy! Không thể lưu thêm con non từ trứng.",
			IsSystem:  true,
			Timestamp: time.Now().UnixMilli(),
		})
		return
	}

	egg := nest.Eggs[eggIdx]
	nest.Eggs = append(nest.Eggs[:eggIdx], nest.Eggs[eggIdx+1:]...)
	e.store.NestsDirty = true

	spec := e.reg.GetSpecies(egg.Species)
	g := domain.AgePctToGrowth(1.0)
	maxHP := domain.ScaleMaxHP(spec.BaseMaxHP, g)
	e.profiles.SaveSlot(p.AccountKey, store.DinoSlotSnapshot{
		SlotIndex:  freeIdx,
		Model:      spec.ID,
		Name:       p.Name,
		AgePct:     1.0,
		Generation: maxInt(1, egg.Generation),
		Mutations:  append([]string(nil), egg.Mutations...),
		Traits:     append([]domain.TraitSlot(nil), egg.Traits...),
		HP:         maxHP,
		Hunger:     100.0,
		Thirst:     100.0,
	})
}

func (e *GameEngine) ProcessNestInviteEgg(playerID, eggID string) (domain.PlayerNest, domain.NestEgg, bool) {
	e.store.Lock()
	defer e.store.Unlock()

	p, ok := e.store.Entities[playerID]
	if !ok || p.IsAI || p.IsDead {
		return domain.PlayerNest{}, domain.NestEgg{}, false
	}
	nest := e.findOwnerNestLocked(playerID)
	if nest == nil {
		return domain.PlayerNest{}, domain.NestEgg{}, false
	}
	for i := range nest.Eggs {
		if nest.Eggs[i].ID == eggID && nest.Eggs[i].IsReady && nest.Eggs[i].ClaimedBy == "" {
			e.store.AppendChatLocked(domain.ChatMessage{
				ID:        fmt.Sprintf("egg-inv-%d", time.Now().UnixNano()),
				Sender:    "ISLE",
				Text:      fmt.Sprintf("🥚 %s mời cả phòng nở trứng %s [F%d]!", p.Name, nest.Species, nest.Eggs[i].Generation),
				IsSystem:  true,
				Timestamp: time.Now().UnixMilli(),
			})
			return *nest, nest.Eggs[i], true
		}
	}
	return domain.PlayerNest{}, domain.NestEgg{}, false
}

func (e *GameEngine) ProcessNestAcceptEgg(playerID, nestID, eggID string) {
	e.store.Lock()
	defer e.store.Unlock()

	p, ok := e.store.Entities[playerID]
	if !ok || p.IsAI {
		return
	}
	nest := e.store.Nests[nestID]
	if nest == nil {
		return
	}
	eggIdx := -1
	for i := range nest.Eggs {
		if nest.Eggs[i].ID == eggID && nest.Eggs[i].IsReady && nest.Eggs[i].ClaimedBy == "" {
			eggIdx = i
			break
		}
	}
	if eggIdx < 0 {
		return
	}
	egg := nest.Eggs[eggIdx]
	nest.Eggs = append(nest.Eggs[:eggIdx], nest.Eggs[eggIdx+1:]...)
	e.store.NestsDirty = true

	p.IsDead = false
	e.applyEggToEntityLocked(p, nest, egg)

	if owner := e.store.Entities[nest.OwnerID]; owner != nil && owner.ID != p.ID {
		if owner.PackID == "" {
			owner.PackID = "pack-" + owner.ID
		}
		p.PackID = owner.PackID
		p.PackInviteFrom = ""
		p.PackInviteName = ""
	}
}

func (e *GameEngine) applyEggToEntityLocked(p *domain.Entity, nest *domain.PlayerNest, egg domain.NestEgg) {
	spec := e.reg.GetSpecies(nest.Species)
	p.Model = spec.ID
	p.Diet = spec.Diet
	p.CanFly = spec.CanFly
	p.IsFlying = false
	p.BaseMaxHP = spec.BaseMaxHP
	p.X = nest.X
	p.Y = nest.Y
	p.Z = nest.Z
	p.AgePct = 1.0
	p.Growth = domain.AgePctToGrowth(1.0)
	p.Generation = maxInt(1, egg.Generation)
	p.Mutations = append([]string(nil), egg.Mutations...)
	p.Traits = append([]domain.TraitSlot(nil), egg.Traits...)
	p.DualMods = nil
	p.PendingDualChoices = nil
	p.DualModMilestones = 0
	p.MutRollMilestones = 0
	p.MutationLuck = float64(maxInt(0, p.Generation-1)) * 1.5
	p.SafeLogProgress = 0
	p.HoldingBuildMat = false

	mods := CalcEffectiveModifiers(p)
	p.MaxHP = int(math.Round(float64(domain.ScaleMaxHP(p.BaseMaxHP, p.Growth)) * mods.MaxHPMult))
	p.HP = p.MaxHP
	p.Stamina = 100.0
	p.Hunger = 100.0
	p.Thirst = 100.0
	p.RespawnSeq++
	p.ResetCombatAndStatus()
}

func (e *GameEngine) damageNearbyNestsLocked(attacker *domain.Entity, rangeSq, damage float64, now time.Time) {
	dmg := int(math.Round(damage))
	if dmg <= 0 {
		return
	}
	for id, nest := range e.store.Nests {
		if nest.OwnerID == attacker.ID {
			continue
		}
		if owner := e.store.Entities[nest.OwnerID]; owner != nil && IsSamePack(attacker, owner) {
			continue
		}
		dx := nest.X - attacker.X
		dz := nest.Z - attacker.Z
		if dx*dx+dz*dz > rangeSq {
			continue
		}
		nest.HP -= dmg
		e.store.NestsDirty = true
		e.store.AppendCombatEventLocked(domain.CombatEvent{
			ID:         fmt.Sprintf("nest-hit-%d-%s", now.UnixNano(), id),
			AttackerID: attacker.ID,
			TargetID:   id,
			Damage:     dmg,
			TargetHP:   maxInt(0, nest.HP),
			IsKill:     nest.HP <= 0,
			AttackType: "bite",
			X:          nest.X,
			Y:          nest.Y + 0.8,
			Z:          nest.Z,
		})
		if nest.HP <= 0 {
			delete(e.store.Nests, id)
			e.store.AppendChatLocked(domain.ChatMessage{
				ID:        fmt.Sprintf("nest-brk-%d-%s", now.UnixNano(), id),
				Sender:    "ISLE",
				Text:      fmt.Sprintf("💥 %s đã phá hủy tổ của %s!", attacker.Name, nest.OwnerName),
				IsSystem:  true,
				Timestamp: now.UnixMilli(),
			})
		}
	}
}
