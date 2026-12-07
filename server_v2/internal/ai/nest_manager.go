package ai

import (
	"fmt"
	"math"
	"math/rand"
	"time"

	"dino-server-v2/internal/domain"
	"dino-server-v2/internal/world"
)

const (
	wildNestInterval       = 3.0
	wildNestDespawnDistSq  = 260.0 * 260.0
	wildNestMinPerPlayer   = 2
	wildNestMaxPerPlayer   = 3
	wildNestLocalRadiusSq  = 205.0 * 205.0
	wildNestGuardPatrolSq  = 24.0 * 24.0
	wildNestDetectNormalSq = 18.0 * 18.0
	wildNestDetectCrouchSq = 7.5 * 7.5
)

type wildNestBiomeSpec struct {
	Species   string
	Tier      int
	RewardDNA int
	MaxHP     int
}

var wildNestBiomeTable = map[world.BiomeId]wildNestBiomeSpec{
	world.BiomePlains:     {Species: "stego", Tier: 1, RewardDNA: 65, MaxHP: 450},
	world.BiomeSwamp:      {Species: "dino_hunter_deadly_shores_vicious", Tier: 2, RewardDNA: 95, MaxHP: 650},
	world.BiomeDesert:     {Species: "tricera", Tier: 2, RewardDNA: 100, MaxHP: 750},
	world.BiomePineForest: {Species: "trex", Tier: 3, RewardDNA: 150, MaxHP: 950},
	world.BiomeHighlands:  {Species: "mammoth", Tier: 3, RewardDNA: 160, MaxHP: 1100},
}

func (c *Controller) StepWildNests(
	entities map[string]*domain.Entity,
	wildNests map[string]*domain.WildNest,
	dt float64,
) bool {
	if c.world == nil || !c.world.Cfg.InfiniteWorld {
		return false
	}

	dirty := false
	livingHumans := make([]*domain.Entity, 0, 8)
	for _, e := range entities {
		if !e.IsAI && !e.IsDead {
			livingHumans = append(livingHumans, e)
		}
	}

	// Patrol & stealth detection cho lính gác tổ hoang dã mỗi tick
	for _, bot := range entities {
		if !bot.IsAI || bot.AI.HomeNestID == "" {
			continue
		}
		nest := wildNests[bot.AI.HomeNestID]
		if nest == nil {
			bot.AI.HomeNestID = ""
			continue
		}
		if bot.AI.ProvokedTimer <= 0 {
			dxN := bot.X - nest.X
			dzN := bot.Z - nest.Z
			if dxN*dxN+dzN*dzN > wildNestGuardPatrolSq {
				bot.AI.TargetX = nest.X + (rand.Float64()-0.5)*10.0
				bot.AI.TargetZ = nest.Z + (rand.Float64()-0.5)*10.0
				bot.AI.State = StateWander
				bot.AI.StateTimer = 4.0
			}
			for _, h := range livingHumans {
				detectSq := wildNestDetectNormalSq
				if h.IsCrouching {
					detectSq = wildNestDetectCrouchSq
				}
				dNestSq := (h.X-nest.X)*(h.X-nest.X) + (h.Z-nest.Z)*(h.Z-nest.Z)
				dBotSq := (h.X-bot.X)*(h.X-bot.X) + (h.Z-bot.Z)*(h.Z-bot.Z)
				if dNestSq <= detectSq || dBotSq <= detectSq {
					bot.AI.ProvokedByID = h.ID
					bot.AI.ProvokedTimer = 14.0
					bot.AI.TargetPlayerID = h.ID
					bot.AI.State = StateChase
					break
				}
			}
		}
	}

	c.wildNestAccum += dt
	if c.wildNestAccum < wildNestInterval {
		return dirty
	}
	c.wildNestAccum = 0

	// Dọn tổ xa > 260m khỏi tất cả người chơi sống
	for id, wn := range wildNests {
		if len(livingHumans) == 0 || !isWildNestNearAny(wn, livingHumans, wildNestDespawnDistSq) {
			for _, gID := range wn.GuardIDs {
				if g := entities[gID]; g != nil && g.AI.ProvokedTimer <= 0 {
					delete(entities, gID)
				}
			}
			delete(wildNests, id)
			dirty = true
		}
	}

	if len(livingHumans) == 0 {
		return dirty
	}

	for _, player := range livingHumans {
		localCount := 0
		for _, wn := range wildNests {
			dx := wn.X - player.X
			dz := wn.Z - player.Z
			if dx*dx+dz*dz <= wildNestLocalRadiusSq {
				localCount++
			}
		}
		if localCount >= wildNestMinPerPlayer {
			continue
		}
		for localCount < wildNestMaxPerPlayer {
			wn := c.trySpawnWildNest(player, livingHumans, wildNests)
			if wn == nil {
				break
			}
			wildNests[wn.ID] = wn
			c.spawnWildNestGuards(wn, entities)
			localCount++
			dirty = true
		}
	}
	return dirty
}

func isWildNestNearAny(wn *domain.WildNest, humans []*domain.Entity, maxSq float64) bool {
	for _, h := range humans {
		dx := wn.X - h.X
		dz := wn.Z - h.Z
		if dx*dx+dz*dz <= maxSq {
			return true
		}
	}
	return false
}

func (c *Controller) trySpawnWildNest(
	anchor *domain.Entity,
	humans []*domain.Entity,
	existing map[string]*domain.WildNest,
) *domain.WildNest {
	for attempt := 0; attempt < 6; attempt++ {
		ang := rand.Float64() * 2.0 * math.Pi
		dist := 95.0 + rand.Float64()*100.0
		x := anchor.X + math.Cos(ang)*dist
		z := anchor.Z + math.Sin(ang)*dist
		if c.world.IsUnderWater(x, z) {
			continue
		}
		y := c.world.GetEntityGroundHeight(x, z)
		if y > dynMaxGroundHeight {
			continue
		}
		tooClose := false
		for _, h := range humans {
			if (h.X-x)*(h.X-x)+(h.Z-z)*(h.Z-z) < 65.0*65.0 {
				tooClose = true
				break
			}
		}
		if tooClose {
			continue
		}
		for _, wn := range existing {
			if (wn.X-x)*(wn.X-x)+(wn.Z-z)*(wn.Z-z) < 55.0*55.0 {
				tooClose = true
				break
			}
		}
		if tooClose {
			continue
		}

		biome := c.world.SampleBiome(x, z)
		cfg, ok := wildNestBiomeTable[biome.ID]
		if !ok {
			cfg = wildNestBiomeTable[world.BiomePlains]
		}
		c.spawnSeq++
		return &domain.WildNest{
			ID:        fmt.Sprintf("wnest-%d-%d", time.Now().Unix()%10000, c.spawnSeq),
			BiomeID:   uint8(biome.ID),
			Species:   cfg.Species,
			Tier:      cfg.Tier,
			X:         math.Round(x*100) / 100,
			Y:         math.Round(y*100) / 100,
			Z:         math.Round(z*100) / 100,
			HP:        cfg.MaxHP,
			MaxHP:     cfg.MaxHP,
			EggCount:  2 + rand.Intn(2),
			RewardDNA: cfg.RewardDNA,
		}
	}
	return nil
}

func (c *Controller) spawnWildNestGuards(wn *domain.WildNest, entities map[string]*domain.Entity) {
	spec := c.reg.GetSpecies(wn.Species)
	growth := 0.85 + float64(wn.Tier)*0.12
	if growth > 1.2 {
		growth = 1.2
	}
	scaledHP := domain.ScaleMaxHP(spec.BaseMaxHP, growth)

	for i := 0; i < 2; i++ {
		ang := float64(i)*math.Pi + rand.Float64()*0.7
		dist := 6.0 + rand.Float64()*6.0
		gx := wn.X + math.Cos(ang)*dist
		gz := wn.Z + math.Sin(ang)*dist
		gy := c.world.GetEntityGroundHeight(gx, gz)

		c.spawnSeq++
		id := fmt.Sprintf("wguard-%d", c.spawnSeq)
		entities[id] = &domain.Entity{
			ID:        id,
			Name:      fmt.Sprintf("Lính Gác %s", spec.Name),
			Model:     spec.ID,
			Diet:      spec.Diet,
			IsAI:      true,
			X:         math.Round(gx*100) / 100,
			Y:         math.Round(gy*100) / 100,
			Z:         math.Round(gz*100) / 100,
			Rotation:  rand.Float64() * 2 * math.Pi,
			AnimState: "idle",
			HP:        scaledHP,
			MaxHP:     scaledHP,
			BaseMaxHP: spec.BaseMaxHP,
			Hunger:    95.0,
			Thirst:    95.0,
			Growth:    growth,
			AI: domain.AIControl{
				State:      StateWander,
				TargetX:    wn.X,
				TargetZ:    wn.Z,
				HomeNestID: wn.ID,
			},
		}
		wn.GuardIDs = append(wn.GuardIDs, id)
	}
}
