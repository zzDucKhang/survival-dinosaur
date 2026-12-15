package domain

const (
	WeatherClear = "clear"
	WeatherFog   = "fog"
	WeatherRain  = "rain"
	WeatherStorm = "storm"
)

type WorldConfig struct {
	WorldSeed          uint64  `json:"worldSeed"`
	ChunkSize          float64 `json:"chunkSize"`
	InfiniteWorld      bool    `json:"infiniteWorld"`
	OasisX             float64 `json:"oasisX"`
	OasisZ             float64 `json:"oasisZ"`
	OasisRadius        float64 `json:"oasisRadius"`
	HighlandLakeX      float64 `json:"highlandLakeX"`
	HighlandLakeZ      float64 `json:"highlandLakeZ"`
	HighlandLakeRadius float64 `json:"highlandLakeRadius"`
	IslandLimit        float64 `json:"islandLimit"`
	WaterLevel         float64 `json:"waterLevel"`
	TerrainSize        float64 `json:"terrainSize"`
	TerrainSegments    int     `json:"terrainSegments"`
	RockCount          int     `json:"rockCount"`
	InitialPlantCount  int     `json:"initialPlantCount"`
}

type WorldFood struct {
	ID        string
	Type      string // "meat" | "plant"
	X         float64
	Z         float64
	Amount    int
	MaxAmount int
	ExpiresAt int64
}

type BloodTrail struct {
	ID        string
	X         float64
	Z         float64
	ExpiresAt int64
}

type CombatEvent struct {
	ID         string
	AttackerID string
	TargetID   string
	Damage     int
	TargetHP   int
	IsKill     bool
	AttackType string // "bite" | "tail" | "special" | "bleed" | "heal" | "roar" | "bonebreak"
	X          float64
	Y          float64
	Z          float64
}

type ChatMessage struct {
	ID        string
	Sender    string
	Text      string
	IsSystem  bool
	Timestamp int64
}

type NestEgg struct {
	ID          string      `json:"id"`
	Species     string      `json:"species"`
	Generation  int         `json:"generation"`
	Mutations   []string    `json:"mutations,omitempty"`
	Traits      []TraitSlot `json:"traits,omitempty"`
	IncubatePct float64     `json:"incubatePct"`
	IsReady     bool        `json:"isReady"`
	ClaimedBy   string      `json:"claimedBy,omitempty"`
}

type PlayerNest struct {
	ID           string    `json:"id"`
	OwnerID      string    `json:"ownerId"`
	OwnerName    string    `json:"ownerName"`
	Species      string    `json:"species"`
	Diet         string    `json:"diet"`
	X            float64   `json:"x"`
	Y            float64   `json:"y"`
	Z            float64   `json:"z"`
	BuildPct     float64   `json:"buildPct"`
	HP           int       `json:"hp"`
	MaxHP        int       `json:"maxHp"`
	FoodStock    int       `json:"foodStock"`
	CatalystBuff float64   `json:"catalystBuff"`
	Eggs         []NestEgg `json:"eggs"`
	CreatedAt    int64     `json:"createdAt"`
}

type NestMaterialNode struct {
	ID   string  `json:"id"`
	Kind string  `json:"kind"` // "stick" | "stone"
	X    float64 `json:"x"`
	Z    float64 `json:"z"`
}

type WildNest struct {
	ID        string   `json:"id"`
	BiomeID   uint8    `json:"biomeId"`
	Species   string   `json:"species"`
	Tier      int      `json:"tier"`
	X         float64  `json:"x"`
	Y         float64  `json:"y"`
	Z         float64  `json:"z"`
	HP        int      `json:"hp"`
	MaxHP     int      `json:"maxHp"`
	EggCount  int      `json:"eggCount"`
	GuardIDs  []string `json:"guardIds,omitempty"`
	RewardDNA int      `json:"rewardDna"`
	RespawnAt int64    `json:"respawnAt,omitempty"`
}

type WorldTrophy struct {
	ID          string  `json:"id"`
	Kind        string  `json:"kind"` // "skull" | "stolen_egg" | "meat_chunk"
	Label       string  `json:"label"`
	ValueDNA    int     `json:"valueDna"`
	GrowthBonus float64 `json:"growthBonus"`
	X           float64 `json:"x"`
	Y           float64 `json:"y"`
	Z           float64 `json:"z"`
	CarrierID   string  `json:"carrierId,omitempty"`
	ExpiresAt   int64   `json:"expiresAt"`
}

type MigrationZone struct {
	Active      bool    `json:"active"`
	BiomeID     uint8   `json:"biomeId"`
	BiomeName   string  `json:"biomeName"`
	X           float64 `json:"x"`
	Z           float64 `json:"z"`
	Radius      float64 `json:"radius"`
	TimeLeftSec float64 `json:"timeLeftSec"`
}

type WorldEventState struct {
	BloodMoonActive bool    `json:"bloodMoonActive"`
	BloodMoonLeft   float64 `json:"bloodMoonLeft"`
	BossID          string  `json:"bossId,omitempty"`
	BossName        string  `json:"bossName,omitempty"`
	BossX           float64 `json:"bossX,omitempty"`
	BossZ           float64 `json:"bossZ,omitempty"`
	BossHP          int     `json:"bossHp,omitempty"`
	BossMaxHP       int     `json:"bossMaxHp,omitempty"`
	RelicActive     bool    `json:"relicActive,omitempty"`
	RelicX          float64 `json:"relicX,omitempty"`
	RelicZ          float64 `json:"relicZ,omitempty"`
	RelicLeft       float64 `json:"relicLeft,omitempty"`
	RelicBiome      string  `json:"relicBiome,omitempty"`
}

type PlayerQuest struct {
	ID        string  `json:"id"`
	Kind      string  `json:"kind"`
	Title     string  `json:"title"`
	Target    int     `json:"target"`
	Progress  int     `json:"progress"`
	RewardDNA int     `json:"rewardDna"`
	RewardAge float64 `json:"rewardAge"`
	Completed bool    `json:"completed"`
}