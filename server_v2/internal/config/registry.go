package config

import (
	"crypto/rand"
	"encoding/binary"
	"encoding/json"
	"log"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"dino-server-v2/internal/domain"
)

const DefaultWorldSeed uint64 = 20261130

type Registry struct {
	Species     map[string]domain.SpeciesSpec
	DefaultSpec domain.SpeciesSpec
	World       domain.WorldConfig
}

func LoadRegistry(sharedDir string) *Registry {
	reg := &Registry{
		Species: make(map[string]domain.SpeciesSpec),
		World:   defaultWorldConfig(),
	}

	for _, spec := range defaultSpeciesList() {
		reg.Species[strings.ToLower(spec.ID)] = spec
	}

	if sharedDir != "" {
		reg.loadWorldJSON(filepath.Join(sharedDir, "world_config.json"))
		reg.loadSpeciesJSON(filepath.Join(sharedDir, "species.json"))
	}
	applyWorldSeedEnv(&reg.World)

	if def, ok := reg.Species["trex"]; ok {
		reg.DefaultSpec = def
	} else {
		reg.DefaultSpec = defaultSpeciesList()[0]
	}

	log.Printf("[Config] Loaded %d species (sharedDir=%q, worldSeed=%d, infiniteWorld=%v)",
		len(reg.Species), sharedDir, reg.World.WorldSeed, reg.World.InfiniteWorld)
	return reg
}

func (r *Registry) GetSpecies(modelID string) domain.SpeciesSpec {
	if spec, ok := r.Species[strings.ToLower(strings.TrimSpace(modelID))]; ok {
		return spec
	}
	return r.DefaultSpec
}

func (r *Registry) loadWorldJSON(path string) {
	raw, err := os.ReadFile(path)
	if err != nil {
		log.Printf("[Config] Using fallback world_config (%v)", err)
		return
	}
	cfg := defaultWorldConfig()
	if err := json.Unmarshal(raw, &cfg); err != nil {
		log.Printf("[Config] Invalid world_config.json (%v), using fallback", err)
		return
	}
	if cfg.ChunkSize <= 0 {
		cfg.ChunkSize = 64.0
	}
	if cfg.IslandLimit > 0 || cfg.InfiniteWorld {
		r.World = cfg
	}
}

func applyWorldSeedEnv(cfg *domain.WorldConfig) {
	if raw := strings.TrimSpace(os.Getenv("DINO_WORLD_SEED")); raw != "" {
		parsed, err := strconv.ParseUint(raw, 10, 64)
		if err != nil {
			log.Printf("[Config] Invalid DINO_WORLD_SEED=%q (%v), keeping %d", raw, err, cfg.WorldSeed)
		} else {
			cfg.WorldSeed = parsed
		}
	}
	if cfg.WorldSeed == 0 {
		cfg.WorldSeed = generateRandomWorldSeed()
	}
}

func generateRandomWorldSeed() uint64 {
	var buf [8]byte
	var seed uint64
	if _, err := rand.Read(buf[:]); err == nil {
		seed = binary.LittleEndian.Uint64(buf[:])
	} else {
		seed = uint64(time.Now().UnixNano())
	}
	// Giữ trong phạm vi 53-bit an toàn cho IEEE-754 number bên JS/TS
	seed &= 0x001FFFFFFFFFFFFF
	if seed == 0 {
		return DefaultWorldSeed
	}
	return seed
}

func (r *Registry) loadSpeciesJSON(path string) {
	raw, err := os.ReadFile(path)
	if err != nil {
		log.Printf("[Config] Using fallback species list (%v)", err)
		return
	}
	var list []domain.SpeciesSpec
	if err := json.Unmarshal(raw, &list); err != nil {
		log.Printf("[Config] Invalid species.json (%v), using fallback", err)
		return
	}
	if len(list) == 0 {
		return
	}
	loaded := make(map[string]domain.SpeciesSpec, len(list))
	for _, s := range list {
		if s.ID == "" {
			continue
		}
		if s.TailMult <= 0 {
			s.TailMult = 0.85
		}
		if s.Special.Cooldown <= 0 {
			s.Special.Cooldown = 8.0
		}
		if s.Bot.WalkSpeed <= 0 {
			s.Bot.WalkSpeed = 5.0
		}
		if s.Bot.SprintSpeed <= 0 {
			s.Bot.SprintSpeed = 9.0
		}
		if s.Bot.AggroRange <= 0 {
			s.Bot.AggroRange = 26.0
		}
		if s.Bot.BaseDamage <= 0 {
			s.Bot.BaseDamage = 14.0
		}
		loaded[strings.ToLower(s.ID)] = s
	}
	if len(loaded) > 0 {
		r.Species = loaded
	}
}

func defaultWorldConfig() domain.WorldConfig {
	return domain.WorldConfig{
		WorldSeed:          DefaultWorldSeed,
		ChunkSize:          64.0,
		InfiniteWorld:      true,
		OasisX:             60.0,
		OasisZ:             -60.0,
		OasisRadius:        26.0,
		HighlandLakeX:      -160.0,
		HighlandLakeZ:      140.0,
		HighlandLakeRadius: 32.0,
		IslandLimit:        450.0,
		WaterLevel:         -0.35,
		TerrainSize:        1200.0,
		TerrainSegments:    128,
		RockCount:          140,
		InitialPlantCount:  24,
	}
}

func defaultSpeciesList() []domain.SpeciesSpec {
	return []domain.SpeciesSpec{
		{
			ID: "trex", Name: "T-Rex Apex", Diet: domain.DietCarnivore,
			BaseMaxHP: 203, BiteDamage: 34, BleedSec: 4.0, TailMult: 0.85,
			Special: domain.SpecialSkillSpec{Cooldown: 12, Damage: 49, BleedSec: 5, BoneBreakSec: 6, Anim: "bite"},
			Bot:     domain.BotBehaviorSpec{WalkSpeed: 5.0, SprintSpeed: 9.2, AggroRange: 32, BaseDamage: 21},
		},
		{
			ID: "t-rex", Name: "T-Rex Alpha", Diet: domain.DietCarnivore,
			BaseMaxHP: 182, BiteDamage: 31, BleedSec: 4.0, TailMult: 0.85,
			Special: domain.SpecialSkillSpec{Cooldown: 12, Damage: 49, BleedSec: 5, BoneBreakSec: 6, Anim: "bite"},
			Bot:     domain.BotBehaviorSpec{WalkSpeed: 5.2, SprintSpeed: 9.6, AggroRange: 28, BaseDamage: 18},
		},
		{
			ID: "tyranno", Name: "Tyranno Juvie", Diet: domain.DietCarnivore,
			BaseMaxHP: 149, BiteDamage: 22, BleedSec: 5.0, TailMult: 0.85,
			Special: domain.SpecialSkillSpec{Cooldown: 8, Damage: 38, BleedSec: 7.5, DashDist: 10, Anim: "bite"},
			Bot:     domain.BotBehaviorSpec{WalkSpeed: 6.2, SprintSpeed: 10.8, AggroRange: 26, BaseDamage: 14},
		},
		{
			ID: "dino_hunter_deadly_shores_vicious", Name: "Vicious Predator", Diet: domain.DietCarnivore,
			BaseMaxHP: 176, BiteDamage: 27, BleedSec: 6.5, TailMult: 0.85,
			Special: domain.SpecialSkillSpec{Cooldown: 8, Damage: 38, BleedSec: 7.5, DashDist: 10, Anim: "bite"},
			Bot:     domain.BotBehaviorSpec{WalkSpeed: 5.6, SprintSpeed: 10.0, AggroRange: 26, BaseDamage: 16},
		},
		{
			ID: "tricera", Name: "Triceratops", Diet: domain.DietHerbivore,
			BaseMaxHP: 236, BiteDamage: 33, TailMult: 0.85,
			Special: domain.SpecialSkillSpec{Cooldown: 10, Damage: 47, RangeBonus: 1.5, BoneBreakSec: 4.5, Knockback: 7.5, Anim: "bite"},
			Bot:     domain.BotBehaviorSpec{WalkSpeed: 5.0, SprintSpeed: 8.0, AggroRange: 26, BaseDamage: 17},
		},
		{
			ID: "stego", Name: "Stegosaurus", Diet: domain.DietHerbivore,
			BaseMaxHP: 223, BiteDamage: 30, TailMult: 1.25,
			Special: domain.SpecialSkillSpec{Cooldown: 9, Damage: 44, RangeBonus: 2.6, Is360: true, BleedSec: 10, Anim: "tail"},
			Bot:     domain.BotBehaviorSpec{WalkSpeed: 5.0, SprintSpeed: 8.0, AggroRange: 26, BaseDamage: 17},
		},
		{
			ID: "mammoth", Name: "Woolly Mammoth", Diet: domain.DietHerbivore,
			BaseMaxHP: 284, BiteDamage: 36, TailMult: 0.85,
			Special: domain.SpecialSkillSpec{Cooldown: 10, Damage: 47, RangeBonus: 1.5, Is360: true, BoneBreakSec: 4.5, Knockback: 7.5, Anim: "bite"},
			Bot:     domain.BotBehaviorSpec{WalkSpeed: 5.0, SprintSpeed: 8.0, AggroRange: 26, BaseDamage: 21},
		},
		{
			ID: "mega_wyvern", Name: "Hỏa Long Wyvern", Diet: domain.DietCarnivore,
			IsMythic: true, CanFly: true, UnlockCostDNA: 350, MythicElement: "fire",
			BaseMaxHP: 1280, BiteDamage: 135, BleedSec: 4.0, TailMult: 0.85, MaxStamina: 140,
			Special: domain.SpecialSkillSpec{Cooldown: 10, Damage: 165, RangeBonus: 2.2, Is360: false, IsBreath: true, BreathRange: 16.0, BreathConeDeg: 48.0, BreathWidth: 1.8, BleedSec: 6.5, Anim: "special"},
			Bot:     domain.BotBehaviorSpec{WalkSpeed: 6.5, SprintSpeed: 12.0, AggroRange: 36, BaseDamage: 34},
			Client:  domain.ClientRenderSpec{TargetSize: 6.4},
		},
		{
			ID: "scarface", Name: "Bạo Chúa Mặt Sẹo", Diet: domain.DietCarnivore,
			IsMythic: true, UnlockCostDNA: 300, MythicElement: "shadow",
			BaseMaxHP: 1220, BiteDamage: 140, BleedSec: 5.0, TailMult: 0.75, MaxStamina: 130,
			Special: domain.SpecialSkillSpec{Cooldown: 11, Damage: 160, RangeBonus: 1.5, BoneBreakSec: 5.5, Knockback: 18, DashDist: 11, Anim: "bite"},
			Bot:     domain.BotBehaviorSpec{WalkSpeed: 6.2, SprintSpeed: 11.5, AggroRange: 35, BaseDamage: 35},
			Client:  domain.ClientRenderSpec{TargetSize: 5.6},
		},
		{
			ID: "tarisland_dragon", Name: "Thiên Long Tarisland", Diet: domain.DietCarnivore,
			IsMythic: true, CanFly: true, UnlockCostDNA: 400, MythicElement: "fire",
			BaseMaxHP: 1320, BiteDamage: 138, BleedSec: 4.5, TailMult: 0.85, MaxStamina: 145,
			Special: domain.SpecialSkillSpec{Cooldown: 10, Damage: 170, RangeBonus: 2.2, Is360: false, IsBreath: true, BreathRange: 18.0, BreathConeDeg: 44.0, BreathWidth: 2.0, BleedSec: 6.5, Knockback: 8, Anim: "special"},
			Bot:     domain.BotBehaviorSpec{WalkSpeed: 6.5, SprintSpeed: 12.5, AggroRange: 38, BaseDamage: 35},
			Client:  domain.ClientRenderSpec{TargetSize: 6.6},
		},
	}
}