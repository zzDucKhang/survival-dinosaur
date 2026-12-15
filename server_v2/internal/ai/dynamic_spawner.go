package ai

import (
	"fmt"
	"math"
	"math/rand"
	"sort"
	"strings"
	"time"

	"dino-server-v2/internal/domain"
	"dino-server-v2/internal/world"
)

const (
	dynamicSpawnerInterval  = 2.5
	dynPlayerLocalRadius    = 210.0
	dynPlayerLocalRadiusSq  = dynPlayerLocalRadius * dynPlayerLocalRadius
	dynMaxBotsNearPlayer    = 9
	dynMaxServerBots        = 60
	dynSpawnMinR            = 65.0
	dynSpawnMaxR            = 140.0
	dynMinHumanClearance    = 52.0
	dynMinHumanClearanceSq  = dynMinHumanClearance * dynMinHumanClearance
	dynMaxGroundHeight      = 26.0
	dynDespawnRadius        = 210.0
	dynDespawnRadiusSq      = dynDespawnRadius * dynDespawnRadius
	dynIdleBotCap           = 12
	dynCombatProtectSeconds = 30.0
	dynMaxSpawnAttempts     = 6
	dynMaxSpawnPerPass      = 2
)

var biomeSpeciesPools = map[world.BiomeId][]string{
	world.BiomePlains:     {"tricera", "stego", "tyranno", "t-rex", "velociraptor", "parasaurolophus", "brachiosaurus"},
	world.BiomePineForest: {"stego", "trex", "tyranno", "dino_hunter_deadly_shores_vicious", "ankylosaurus", "brachiosaurus"},
	world.BiomeSwamp:      {"dino_hunter_deadly_shores_vicious", "tyranno", "stego", "spinosaurus", "parasaurolophus"},
	world.BiomeDesert:     {"t-rex", "dino_hunter_deadly_shores_vicious", "tricera", "velociraptor", "pteranodon"},
	world.BiomeHighlands:  {"mammoth", "trex", "tricera", "ankylosaurus", "pteranodon"},
}

var shortSpeciesNames = map[string]string{
	"trex":                              "Rex",
	"t-rex":                             "Rex",
	"tyranno":                           "Tyranno",
	"dino_hunter_deadly_shores_vicious": "Stalker",
	"tricera":                           "Tricera",
	"stego":                             "Stego",
	"mammoth":                           "Mammoth",
	"velociraptor":                      "Raptor",
	"spinosaurus":                       "Spino",
	"ankylosaurus":                      "Ankylo",
	"brachiosaurus":                     "Brachio",
	"parasaurolophus":                   "Para",
	"pteranodon":                        "Ptera",
}

func (c *Controller) stepDynamicSpawner(
	entities map[string]*domain.Entity,
	humans []*domain.Entity,
	now time.Time,
) {
	if c.world == nil || !c.world.Cfg.InfiniteWorld {
		return
	}

	// Phòng trống người chơi: tạm dừng spawn mới và dọn Bot vượt quá 12 con.
	if len(humans) == 0 {
		c.trimExcessIdleBots(entities, dynIdleBotCap, now)
		return
	}

	livingHumans := make([]*domain.Entity, 0, len(humans))
	for _, h := range humans {
		if !h.IsDead {
			livingHumans = append(livingHumans, h)
		}
	}

	// Hủy Bot cách TẤT CẢ người chơi sống > 210m (giữ Bot đang giao chiến / bị khiêu khích < 30s).
	totalBots := 0
	for id, bot := range entities {
		if !bot.IsAI {
			continue
		}
		if bot.IsBoss || isBotProtectedInCombat(bot, now) || c.hasHumanWithinRadius(bot.X, bot.Z, humans, dynDespawnRadius, dynDespawnRadiusSq) {
			totalBots++
			continue
		}
		delete(entities, id)
	}

	if len(livingHumans) == 0 || totalBots >= dynMaxServerBots {
		return
	}

	for _, player := range livingHumans {
		if totalBots >= dynMaxServerBots {
			break
		}
		totalAI, regularCount := c.countLivingBotsDetailWithinRadius(entities, player.X, player.Z, dynPlayerLocalRadius, dynPlayerLocalRadiusSq)
		if totalAI >= 11 && regularCount >= 2 {
			continue
		}
		spawned := 0
		for regularCount < dynMaxBotsNearPlayer && totalAI < 11 && spawned < dynMaxSpawnPerPass && totalBots < dynMaxServerBots {
			bot := c.trySpawnBotNearPlayer(player, livingHumans)
			if bot == nil {
				break
			}
			entities[bot.ID] = bot
			regularCount++
			totalAI++
			totalBots++
			spawned++
		}
	}
}

func (c *Controller) trimExcessIdleBots(entities map[string]*domain.Entity, maxKeep int, now time.Time) {
	var bots []*domain.Entity
	for _, e := range entities {
		if e.IsAI {
			bots = append(bots, e)
		}
	}
	if len(bots) <= maxKeep {
		return
	}
	// Ưu tiên giữ Bot đang giao chiến hoặc ở gần gốc (0, 0).
	sort.Slice(bots, func(i, j int) bool {
		pi := isBotProtectedInCombat(bots[i], now)
		pj := isBotProtectedInCombat(bots[j], now)
		if pi != pj {
			return pi
		}
		di := bots[i].X*bots[i].X + bots[i].Z*bots[i].Z
		dj := bots[j].X*bots[j].X + bots[j].Z*bots[j].Z
		return di < dj
	})
	for i := maxKeep; i < len(bots); i++ {
		delete(entities, bots[i].ID)
	}
}

func isBotProtectedInCombat(bot *domain.Entity, now time.Time) bool {
	if bot.AI.ProvokedTimer > 0 {
		return true
	}
	return !bot.Timers.LastCombat.IsZero() && now.Sub(bot.Timers.LastCombat).Seconds() < dynCombatProtectSeconds
}

func isWithinRadiusOfAny(x, z float64, list []*domain.Entity, radiusSq float64) bool {
	for _, target := range list {
		dx := x - target.X
		dz := z - target.Z
		if dx*dx+dz*dz <= radiusSq {
			return true
		}
	}
	return false
}

func (c *Controller) hasHumanWithinRadius(x, z float64, humans []*domain.Entity, radius, radiusSq float64) bool {
	if c.humanGrid != nil {
		found := false
		c.humanGrid.QueryRadius(x, z, radius, func(target *domain.Entity) {
			if found {
				return
			}
			dx := x - target.X
			dz := z - target.Z
			if dx*dx+dz*dz <= radiusSq {
				found = true
			}
		})
		return found
	}
	return isWithinRadiusOfAny(x, z, humans, radiusSq)
}

func (c *Controller) countLivingBotsDetailWithinRadius(entities map[string]*domain.Entity, x, z, radius, radiusSq float64) (totalAI, regularBots int) {
	if c.entityGrid != nil {
		c.entityGrid.QueryRadius(x, z, radius, func(e *domain.Entity) {
			if !e.IsAI || e.IsDead {
				return
			}
			dx := e.X - x
			dz := e.Z - z
			if dx*dx+dz*dz <= radiusSq {
				totalAI++
				if !e.IsBoss && e.AI.HomeNestID == "" {
					regularBots++
				}
			}
		})
		return totalAI, regularBots
	}
	return countLivingBotsDetailWithinRadius(entities, x, z, radiusSq)
}

func countLivingBotsDetailWithinRadius(entities map[string]*domain.Entity, x, z, radiusSq float64) (totalAI, regularBots int) {
	for _, e := range entities {
		if !e.IsAI || e.IsDead {
			continue
		}
		dx := e.X - x
		dz := e.Z - z
		if dx*dx+dz*dz <= radiusSq {
			totalAI++
			if !e.IsBoss && e.AI.HomeNestID == "" {
				regularBots++
			}
		}
	}
	return totalAI, regularBots
}

func (c *Controller) trySpawnBotNearPlayer(player *domain.Entity, humans []*domain.Entity) *domain.Entity {
	for attempt := 0; attempt < dynMaxSpawnAttempts; attempt++ {
		angle := rand.Float64() * 2 * math.Pi
		dist := dynSpawnMinR + rand.Float64()*(dynSpawnMaxR-dynSpawnMinR)
		cx := player.X + math.Cos(angle)*dist
		cz := player.Z + math.Sin(angle)*dist

		if c.world.IsUnderWater(cx, cz) || c.world.GetTerrainHeight(cx, cz) > dynMaxGroundHeight {
			continue
		}
		if c.hasHumanWithinRadius(cx, cz, humans, dynMinHumanClearance, dynMinHumanClearanceSq) {
			continue
		}

		biome := c.world.SampleBiome(cx, cz)
		spec := c.pickSpeciesForBiome(biome.ID)
		growth := math.Round((0.42+rand.Float64()*(1.28-0.42))*1000) / 1000
		radius, stepH := domain.CalcEntityBody(spec.Client.TargetSize, growth)
		rx, rz, ry := c.world.ResolveObstacleCollision3D(cx, cz, radius, stepH)

		if c.world.IsUnderWater(rx, rz) || ry > dynMaxGroundHeight {
			continue
		}
		if c.hasHumanWithinRadius(rx, rz, humans, dynMinHumanClearance, dynMinHumanClearanceSq) {
			continue
		}

		c.spawnSeq++
		scaledHP := domain.ScaleMaxHP(spec.BaseMaxHP, growth)
		bot := &domain.Entity{
			ID:        fmt.Sprintf("bot-dyn-%d", c.spawnSeq),
			Name:      formatDynamicBotName(spec, growth),
			Model:     spec.ID,
			Diet:      spec.Diet,
			IsAI:      true,
			X:         rx,
			Y:         ry,
			Z:         rz,
			Rotation:  rand.Float64() * 2 * math.Pi,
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
				State: StateWander,
			},
		}
		c.pickRandomWaypoint(bot)
		if c.entityGrid != nil {
			c.entityGrid.Insert(rx, rz, bot)
		}
		return bot
	}
	return nil
}

func (c *Controller) pickSpeciesForBiome(biomeID world.BiomeId) domain.SpeciesSpec {
	pool, ok := biomeSpeciesPools[biomeID]
	if !ok {
		pool = biomeSpeciesPools[world.BiomePlains]
	}
	valid := make([]domain.SpeciesSpec, 0, len(pool))
	for _, id := range pool {
		if spec, exists := c.reg.Species[strings.ToLower(id)]; exists {
			valid = append(valid, spec)
		}
	}
	if len(valid) > 0 {
		return valid[rand.Intn(len(valid))]
	}
	return c.reg.DefaultSpec
}

func formatDynamicBotName(spec domain.SpeciesSpec, growth float64) string {
	shortName, ok := shortSpeciesNames[strings.ToLower(spec.ID)]
	if !ok {
		shortName = spec.Name
	}
	stage := "Wild"
	switch {
	case growth < 0.56:
		stage = "Young"
	case growth < 0.88:
		stage = "Wild"
	case growth < 1.12:
		stage = "Fierce"
	default:
		stage = "Alpha"
	}
	return stage + " " + shortName
}
