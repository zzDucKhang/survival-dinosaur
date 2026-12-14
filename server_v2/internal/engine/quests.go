package engine

import (
	"fmt"
	"math"
	"math/rand"
	"time"

	"dino-server-v2/internal/domain"
)

type questTemplate struct {
	Kind      string
	Title     string
	Target    int
	RewardDNA int
	RewardAge float64
}

var questPool = []questTemplate{
	{Kind: "visit_migration", Title: "Đặt chân tới Vùng Di Cư", Target: 1, RewardDNA: 50, RewardAge: 8.0},
	{Kind: "explore_biome", Title: "Khám phá vùng đất mới", Target: 1, RewardDNA: 45, RewardAge: 7.0},
	{Kind: "drink_2", Title: "Uống nước giải khát 2 lần", Target: 2, RewardDNA: 35, RewardAge: 6.0},
	{Kind: "eat_3", Title: "Ăn 3 lần để tích dinh dưỡng", Target: 3, RewardDNA: 40, RewardAge: 7.0},
	{Kind: "rest_15", Title: "Nghỉ ngơi hồi sức đủ 15 giây", Target: 15, RewardDNA: 40, RewardAge: 6.0},
	{Kind: "destroy_wnest", Title: "Phá hủy 1 Tổ Hoang Dã AI", Target: 1, RewardDNA: 75, RewardAge: 10.0},
	{Kind: "deliver_trophy", Title: "Nộp 1 Chiến lợi phẩm về Tổ", Target: 1, RewardDNA: 80, RewardAge: 12.0},
	{Kind: "kill_1", Title: "Hạ gục 1 đối thủ", Target: 1, RewardDNA: 60, RewardAge: 9.0},
	{Kind: "roar_migration", Title: "Gầm lãnh thổ tại Vùng Di Cư", Target: 1, RewardDNA: 55, RewardAge: 8.0},
}

func (e *GameEngine) ensurePlayerQuestsLocked(p *domain.Entity, dt float64) {
	if p == nil || p.IsAI {
		return
	}
	hasCompleted := false
	for _, q := range p.Quests {
		if q.Completed {
			hasCompleted = true
			break
		}
	}
	if hasCompleted {
		p.QuestRefreshAccum += dt
		if p.QuestRefreshAccum >= 3.0 {
			p.QuestRefreshAccum = 0
			kept := p.Quests[:0]
			for _, q := range p.Quests {
				if !q.Completed {
					kept = append(kept, q)
				}
			}
			p.Quests = kept
			p.QuestsDirty = true
		}
	} else {
		p.QuestRefreshAccum = 0
	}

	if len(p.Quests) >= 3 {
		return
	}

	activeKinds := make(map[string]bool, len(p.Quests))
	for _, q := range p.Quests {
		activeKinds[q.Kind] = true
	}

	var candidates []questTemplate
	for _, tpl := range questPool {
		if activeKinds[tpl.Kind] {
			continue
		}
		if p.Diet == domain.DietHerbivore && tpl.Kind == "kill_1" {
			continue
		}
		if p.Diet == domain.DietCarnivore && tpl.Kind == "roar_migration" {
			continue
		}
		candidates = append(candidates, tpl)
	}
	rand.Shuffle(len(candidates), func(i, j int) { candidates[i], candidates[j] = candidates[j], candidates[i] })

	for _, tpl := range candidates {
		if len(p.Quests) >= 3 {
			break
		}
		e.plantSeq++
		p.Quests = append(p.Quests, domain.PlayerQuest{
			ID:        fmt.Sprintf("q-%d", e.plantSeq),
			Kind:      tpl.Kind,
			Title:     tpl.Title,
			Target:    tpl.Target,
			Progress:  0,
			RewardDNA: tpl.RewardDNA,
			RewardAge: tpl.RewardAge,
		})
		p.QuestsDirty = true
	}
}

func (e *GameEngine) advanceQuestLocked(p *domain.Entity, kind string, amount int, now time.Time) {
	if p == nil || p.IsAI || amount <= 0 {
		return
	}
	for i := range p.Quests {
		q := &p.Quests[i]
		if q.Completed || q.Kind != kind {
			continue
		}
		newProgress := minInt(q.Target, q.Progress+amount)
		if newProgress != q.Progress {
			q.Progress = newProgress
			p.QuestsDirty = true
		}
		if q.Progress >= q.Target {
			q.Completed = true
			p.GenePoints += q.RewardDNA
			if p.AccountKey != "" && e.profiles != nil {
				e.profiles.AddGenePoints(p.AccountKey, q.RewardDNA)
			}
			if q.RewardAge > 0 && p.AgePct < 100.0 {
				p.AgePct = math.Min(100.0, p.AgePct+q.RewardAge)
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
				ID:        fmt.Sprintf("quest-%d-%s", now.UnixNano(), p.ID),
				Sender:    "ISLE",
				Text:      fmt.Sprintf("📜 %s hoàn thành nhiệm vụ [%s] (+%d DNA, +%.0f%% Tuổi)!", p.Name, q.Title, q.RewardDNA, q.RewardAge),
				IsSystem:  true,
				Timestamp: now.UnixMilli(),
			})
		}
	}
}
