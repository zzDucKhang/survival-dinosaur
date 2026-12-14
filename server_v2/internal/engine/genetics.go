package engine

import (
	"fmt"
	"math"
	"math/rand"
	"time"

	"dino-server-v2/internal/domain"
)

type traitDef struct {
	Key       string
	Name      string
	BaseValue float64
}

var traitTable = []traitDef{
	// 3 Công
	{Key: "fang", Name: "Nanh Sắc", BaseValue: 0.06},
	{Key: "serrated", Name: "Răng Cưa", BaseValue: 1.5},
	{Key: "heavy_bone", Name: "Xương Nặng", BaseValue: 1.2},
	// 3 Thủ
	{Key: "thick_hide", Name: "Da Dày", BaseValue: 0.07},
	{Key: "regen_blood", Name: "Máu Tái Tạo", BaseValue: 0.05},
	{Key: "iron_will", Name: "Ý Chí Thép", BaseValue: 0.05},
	// 3 Cơ động
	{Key: "wind_step", Name: "Bước Gió", BaseValue: 0.05},
	{Key: "deep_lung", Name: "Phổi Sâu", BaseValue: 0.08},
	{Key: "fast_digest", Name: "Tiêu Hóa Nhanh", BaseValue: 0.08},
}

var dualModTable = []domain.DualModChoice{
	{
		ID:         "frenzy",
		Name:       "Cuồng Nộ",
		BuffDesc:   "+18% Sát thương",
		DebuffDesc: "-10% Máu tối đa",
	},
	{
		ID:         "night_stalker",
		Name:       "Thợ Săn Đêm",
		BuffDesc:   "+40% Tầm nhìn đêm & +8% Tốc độ",
		DebuffDesc: "+15% Tốc độ đói/khát",
	},
	{
		ID:         "agile_frame",
		Name:       "Khung Xương Nhẹ",
		BuffDesc:   "+12% Tốc độ & -15% Hao Thể lực",
		DebuffDesc: "-12% Máu tối đa",
	},
	{
		ID:         "ancient_armor",
		Name:       "Giáp Cổ Đại",
		BuffDesc:   "+22% Máu tối đa",
		DebuffDesc: "-10% Tốc độ di chuyển",
	},
	{
		ID:         "silent_thief",
		Name:       "Kẻ Trộm Lặng Lẽ",
		BuffDesc:   "-25% Hao Thể lực & +15% Tốc độ lớn",
		DebuffDesc: "-10% Sát thương",
	},
}

type EffectiveModifiers struct {
	MaxHPMult         float64
	DamageMult        float64
	SpeedMult         float64
	StaminaDrainMult  float64
	HungerDrainMult   float64
	BleedBonusSec     float64
	BoneBreakBonusSec float64
	GrowRateMult      float64
	NightVisionBonus  float64
}

func RollRandomTrait(excludeKey string, luckBonus float64) domain.TraitSlot {
	candidates := make([]traitDef, 0, len(traitTable))
	for _, t := range traitTable {
		if t.Key != excludeKey {
			candidates = append(candidates, t)
		}
	}
	picked := candidates[rand.Intn(len(candidates))]

	// Tier: 1=Thường, 2=Xanh, 3=Vàng
	roll := rand.Float64()
	tier3Chance := math.Min(0.35, 0.08+luckBonus*0.015)
	tier2Chance := math.Min(0.45, 0.27+luckBonus*0.02)
	tier := 1
	tierMult := 1.0
	if roll < tier3Chance {
		tier = 3
		tierMult = 2.2
	} else if roll < tier3Chance+tier2Chance {
		tier = 2
		tierMult = 1.5
	}

	return domain.TraitSlot{
		Key:   picked.Key,
		Name:  picked.Name,
		Tier:  tier,
		Value: math.Round(picked.BaseValue*tierMult*1000) / 1000,
	}
}

func RollVisualMutation(existing []string, generation int, luckBonus float64, isBloodMoon bool) string {
	if len(existing) >= 2 {
		return ""
	}
	owned := make(map[string]bool, len(existing))
	for _, m := range existing {
		owned[m] = true
	}

	genBonus := float64(maxInt(0, generation-1)) * 0.015
	extra := genBonus + math.Max(0, luckBonus)*0.01

	type mutChance struct {
		id     string
		chance float64
	}
	pool := []mutChance{
		{id: "albino", chance: 0.05},
		{id: "melanistic", chance: 0.04},
		{id: "glimmer", chance: 0.025},
		{id: "glowtail", chance: 0.015},
	}
	if isBloodMoon {
		pool = append(pool, mutChance{id: "bloodmoon", chance: 0.01})
	}

	var available []mutChance
	totalBase := 0.0
	for _, c := range pool {
		if !owned[c.id] {
			available = append(available, c)
			totalBase += c.chance
		}
	}
	if len(available) == 0 || totalBase <= 0 {
		return ""
	}

	r := rand.Float64()
	accum := 0.0
	for _, c := range available {
		share := (c.chance / totalBase) * extra
		accum += c.chance + share
		if r < accum {
			return c.id
		}
	}
	return ""
}

func BuildDualModChoices(exclude []string) []domain.DualModChoice {
	owned := make(map[string]bool, len(exclude))
	for _, id := range exclude {
		owned[id] = true
	}
	var pool []domain.DualModChoice
	for _, c := range dualModTable {
		if !owned[c.ID] {
			pool = append(pool, c)
		}
	}
	rand.Shuffle(len(pool), func(i, j int) { pool[i], pool[j] = pool[j], pool[i] })
	if len(pool) > 3 {
		pool = pool[:3]
	}
	return pool
}

func CalcEffectiveModifiers(e *domain.Entity) EffectiveModifiers {
	m := EffectiveModifiers{
		MaxHPMult:        1.0,
		DamageMult:       1.0,
		SpeedMult:        1.0,
		StaminaDrainMult: 1.0,
		HungerDrainMult:  1.0,
		GrowRateMult:     1.0,
	}
	if e == nil {
		return m
	}

	if e.Generation > 1 {
		genSteps := float64(minInt(5, e.Generation) - 1)
		m.MaxHPMult += genSteps * 0.04
		m.StaminaDrainMult -= genSteps * 0.03
		m.SpeedMult += genSteps * 0.02
	}

	for _, t := range e.Traits {
		switch t.Key {
		case "fang":
			m.DamageMult += t.Value
		case "serrated":
			m.BleedBonusSec += t.Value
		case "heavy_bone":
			m.BoneBreakBonusSec += t.Value
		case "thick_hide", "regen_blood", "iron_will":
			m.MaxHPMult += t.Value
		case "wind_step":
			m.SpeedMult += t.Value
		case "deep_lung":
			m.StaminaDrainMult -= t.Value
		case "fast_digest":
			m.HungerDrainMult -= t.Value * 0.6
			m.GrowRateMult += t.Value
		}
	}

	for _, id := range e.DualMods {
		switch id {
		case "frenzy":
			m.DamageMult += 0.18
			m.MaxHPMult -= 0.10
		case "night_stalker":
			m.NightVisionBonus += 0.40
			m.SpeedMult += 0.08
			m.HungerDrainMult += 0.15
		case "agile_frame":
			m.SpeedMult += 0.12
			m.StaminaDrainMult -= 0.15
			m.MaxHPMult -= 0.12
		case "ancient_armor":
			m.MaxHPMult += 0.22
			m.SpeedMult -= 0.10
		case "silent_thief":
			m.StaminaDrainMult -= 0.25
			m.GrowRateMult += 0.15
			m.DamageMult -= 0.10
		}
	}

	if e.CarryingTrophyID != "" {
		m.SpeedMult *= 0.92
	}

	m.MaxHPMult = math.Max(0.5, m.MaxHPMult)
	m.DamageMult = math.Max(0.5, m.DamageMult)
	m.SpeedMult = math.Max(0.6, m.SpeedMult)
	m.StaminaDrainMult = math.Max(0.4, m.StaminaDrainMult)
	m.HungerDrainMult = math.Max(0.4, m.HungerDrainMult)
	m.GrowRateMult = math.Max(0.5, m.GrowRateMult)
	return m
}

func (e *GameEngine) ProcessReincarnate(playerID string) {
	e.store.Lock()
	defer e.store.Unlock()

	p, ok := e.store.Entities[playerID]
	if !ok || p.IsAI || p.IsDead || p.AgePct < 100.0 {
		return
	}

	p.Generation = minInt(5, maxInt(1, p.Generation)+1)
	p.MutationLuck += 1.5
	p.Level = 1
	p.XpPct = 0.0
	p.AgePct = domain.LevelAndXPToAgePct(1, 0.0)
	p.Growth = domain.AgePctToGrowth(p.AgePct)
	p.DualMods = nil
	p.PendingDualChoices = nil
	p.DualModMilestones = 0
	p.MutRollMilestones = 0
	p.SafeLogProgress = 0
	p.GenePoints += 50
	if p.AccountKey != "" && e.profiles != nil {
		e.profiles.AddGenePoints(p.AccountKey, 50)
	}

	if len(p.Mutations) < 2 {
		isBloodMoon := e.store.WorldEvents.BloodMoonActive
		if mut := RollVisualMutation(p.Mutations, p.Generation, p.MutationLuck, isBloodMoon); mut != "" {
			p.Mutations = append(p.Mutations, mut)
			e.announceMutationLocked(p, mut)
		}
	}

	mods := CalcEffectiveModifiers(p)
	p.MaxHP = int(math.Round(float64(domain.ScaleMaxHP(p.BaseMaxHP, p.Growth)) * mods.MaxHPMult))
	p.HP = p.MaxHP
	p.Stamina = 100.0
	p.Hunger = 100.0
	p.Thirst = 100.0
	p.RespawnSeq++
	p.ResetCombatAndStatus()

	e.store.AppendChatLocked(domain.ChatMessage{
		ID:        fmt.Sprintf("reinc-%d-%s", time.Now().UnixNano(), p.ID),
		Sender:    "ISLE",
		Text:      fmt.Sprintf("✨ %s đã Chuyển Sinh lên Đời F%d (+50 DNA)!", p.Name, p.Generation),
		IsSystem:  true,
		Timestamp: time.Now().UnixMilli(),
	})
}

func (e *GameEngine) ProcessChooseDualMod(playerID, modID string) {
	e.store.Lock()
	defer e.store.Unlock()

	p, ok := e.store.Entities[playerID]
	if !ok || p.IsAI || p.IsDead || len(p.PendingDualChoices) == 0 {
		return
	}
	valid := false
	for _, c := range p.PendingDualChoices {
		if c.ID == modID {
			valid = true
			break
		}
	}
	if !valid {
		return
	}
	if len(p.DualMods) < 3 {
		p.DualMods = append(p.DualMods, modID)
	}
	p.PendingDualChoices = nil

	mods := CalcEffectiveModifiers(p)
	oldMax := maxInt(1, p.MaxHP)
	newMax := int(math.Round(float64(domain.ScaleMaxHP(p.BaseMaxHP, p.Growth)) * mods.MaxHPMult))
	if newMax < 1 {
		newMax = 1
	}
	p.MaxHP = newMax
	p.HP = int(math.Round(float64(p.HP) * float64(newMax) / float64(oldMax)))
	if p.HP > p.MaxHP {
		p.HP = p.MaxHP
	}
	if p.HP < 1 && !p.IsDead {
		p.HP = 1
	}
}

func (e *GameEngine) checkEvolutionMilestonesLocked(p *domain.Entity) {
	if p.AgePct >= 50.0 && len(p.Traits) < 2 {
		exclude := ""
		if len(p.Traits) > 0 {
			exclude = p.Traits[0].Key
		}
		p.Traits = append(p.Traits, RollRandomTrait(exclude, p.MutationLuck))
	}

	if p.AgePct >= 35.0 && p.DualModMilestones&1 == 0 {
		p.DualModMilestones |= 1
		if len(p.DualMods) < 3 && len(p.PendingDualChoices) == 0 {
			p.PendingDualChoices = BuildDualModChoices(p.DualMods)
		}
	}
	if p.AgePct >= 70.0 && p.DualModMilestones&2 == 0 {
		p.DualModMilestones |= 2
		if len(p.DualMods) < 3 && len(p.PendingDualChoices) == 0 {
			p.PendingDualChoices = BuildDualModChoices(p.DualMods)
		}
	}
	if p.AgePct >= 100.0 && p.DualModMilestones&4 == 0 {
		p.DualModMilestones |= 4
		if len(p.DualMods) < 3 && len(p.PendingDualChoices) == 0 {
			p.PendingDualChoices = BuildDualModChoices(p.DualMods)
		}
	}

	isBloodMoon := e.store.WorldEvents.BloodMoonActive
	if p.AgePct >= 66.0 && p.MutRollMilestones&1 == 0 {
		p.MutRollMilestones |= 1
		if mut := RollVisualMutation(p.Mutations, p.Generation, p.MutationLuck, isBloodMoon); mut != "" {
			p.Mutations = append(p.Mutations, mut)
			e.announceMutationLocked(p, mut)
		}
	}
	if p.AgePct >= 100.0 && p.MutRollMilestones&2 == 0 {
		p.MutRollMilestones |= 2
		if mut := RollVisualMutation(p.Mutations, p.Generation, p.MutationLuck, isBloodMoon); mut != "" {
			p.Mutations = append(p.Mutations, mut)
			e.announceMutationLocked(p, mut)
		}
	}
}

func (e *GameEngine) announceMutationLocked(p *domain.Entity, mut string) {
	e.store.AppendChatLocked(domain.ChatMessage{
		ID:        fmt.Sprintf("mut-%d-%s", time.Now().UnixNano(), p.ID),
		Sender:    "ISLE",
		Text:      fmt.Sprintf("🧬 KỲ TÍCH! %s vừa thức tỉnh đột biến hiếm [%s]!", p.Name, mut),
		IsSystem:  true,
		Timestamp: time.Now().UnixMilli(),
	})
}

func minInt(a, b int) int {
	if a < b {
		return a
	}
	return b
}

func maxInt(a, b int) int {
	if a > b {
		return a
	}
	return b
}
