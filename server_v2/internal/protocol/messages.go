package protocol

import (
	"bytes"
	"encoding/json"

	"dino-server-v2/internal/domain"
)

type PlayerDTO struct {
	ID              string  `json:"id"`
	Name            string  `json:"name,omitempty"`
	Model           string  `json:"model,omitempty"`
	Diet            string  `json:"diet,omitempty"`
	X               float64 `json:"x"`
	Y               float64 `json:"y"`
	Z               float64 `json:"z"`
	Rotation        float64 `json:"rot"`
	AnimState       string  `json:"anim"`
	HP              int     `json:"hp"`
	MaxHP           int     `json:"maxHp"`
	Hunger          float64 `json:"hunger"`
	Thirst          float64 `json:"thirst"`
	Growth          float64 `json:"growth"`
	BleedTimer      float64 `json:"bleed,omitempty"`
	BoneBreakTimer  float64 `json:"boneBreak,omitempty"`
	SpecialCDLeft   float64 `json:"specialCd,omitempty"`
	Kills           int     `json:"kills,omitempty"`
	KillStreak      int     `json:"killStreak,omitempty"`
	BountyDNA       int     `json:"bountyDna,omitempty"`
	IsStealthed     bool    `json:"isStealthed,omitempty"`
	AmbushReady     bool    `json:"ambushReady,omitempty"`
	AmbushCDLeft    float64 `json:"ambushCd,omitempty"`
	RelicBuffLeft   float64 `json:"relicBuffLeft,omitempty"`
	IsResting       bool    `json:"isResting,omitempty"`
	RestUnlockLeft  float64 `json:"restUnlockLeft,omitempty"`
	CombatTimerLeft float64 `json:"combatTimerLeft,omitempty"`
	RegenRate       int     `json:"regenRate,omitempty"`
	IsCrouching     bool    `json:"isCrouching,omitempty"`
	CanFly          bool    `json:"canFly,omitempty"`
	IsFlying        bool    `json:"isFlying,omitempty"`
	PackID          string  `json:"packId,omitempty"`
	PackInviteFrom  string  `json:"packInviteFrom,omitempty"`
	PackInviteName  string  `json:"packInviteName,omitempty"`
	RespawnSeq      int     `json:"respawnSeq,omitempty"`
	LastKilledBy    string  `json:"lastKilledBy,omitempty"`
	IsDead          bool    `json:"isDead,omitempty"`
	IsAI               bool                   `json:"isAi"`
	AIState            string                 `json:"aiState,omitempty"`
	Level              int                    `json:"level,omitempty"`
	XpPct              float64                `json:"xpPct,omitempty"`
	AgePct             float64                `json:"agePct,omitempty"`
	Generation         int                    `json:"generation,omitempty"`
	Mutations          []string               `json:"mutations,omitempty"`
	Traits             []domain.TraitSlot     `json:"traits,omitempty"`
	DualMods           []string               `json:"dualMods,omitempty"`
	PendingDualChoices []domain.DualModChoice `json:"pendingDualChoices,omitempty"`
	GenePoints         int                    `json:"genePoints,omitempty"`
	SafeLogProgress    float64                `json:"safeLogProgress,omitempty"`
	HoldingBuildMat    bool                   `json:"holdingBuildMat,omitempty"`
	CarryingKind       string                 `json:"carryingKind,omitempty"`
	SkinID             string                 `json:"skinId,omitempty"`
}

type EggInviteDTO struct {
	NestID     string             `json:"nestId"`
	EggID      string             `json:"eggId"`
	OwnerName  string             `json:"ownerName"`
	Species    string             `json:"species"`
	Generation int                `json:"generation"`
	Mutations  []string           `json:"mutations,omitempty"`
	Traits     []domain.TraitSlot `json:"traits,omitempty"`
}

type NestEggPayload struct {
	EggID  string `json:"eggId"`
	NestID string `json:"nestId,omitempty"`
}

type DinoSlotDTO struct {
	SlotIndex  int                `json:"slotIndex"`
	Model      string             `json:"model"`
	Name       string             `json:"name"`
	SkinID     string             `json:"skinId,omitempty"`
	Level      int                `json:"level,omitempty"`
	XpPct      float64            `json:"xpPct,omitempty"`
	AgePct     float64            `json:"agePct"`
	Generation int                `json:"generation"`
	Mutations  []string           `json:"mutations,omitempty"`
	Traits     []domain.TraitSlot `json:"traits,omitempty"`
	DualMods   []string           `json:"dualMods,omitempty"`
	HP         int                `json:"hp"`
	Hunger     float64            `json:"hunger"`
	Thirst     float64            `json:"thirst"`
	Kills      int                `json:"kills"`
	UpdatedAt  int64              `json:"updatedAt"`
}

type ProfileDTO struct {
	AccountKey    string        `json:"accountKey"`
	GenePoints    int           `json:"genePoints"`
	UnlockedSkins []string      `json:"unlockedSkins"`
	MaxSlots      int           `json:"maxSlots"`
	Slots         []DinoSlotDTO `json:"slots"`
}

type WorldFoodDTO struct {
	ID        string  `json:"id"`
	Type      string  `json:"type"`
	X         float64 `json:"x"`
	Z         float64 `json:"z"`
	Amount    int     `json:"amount"`
	MaxAmount int     `json:"maxAmount"`
}

type BloodTrailDTO struct {
	ID string  `json:"id"`
	X  float64 `json:"x"`
	Z  float64 `json:"z"`
}

type CombatEventDTO struct {
	ID         string  `json:"id"`
	AttackerID string  `json:"attackerId"`
	TargetID   string  `json:"targetId"`
	Damage     int     `json:"damage"`
	TargetHP   int     `json:"targetHp"`
	IsKill     bool    `json:"isKill"`
	AttackType string  `json:"attackType"`
	X          float64 `json:"x"`
	Y          float64 `json:"y"`
	Z          float64 `json:"z"`
}

type ChatMessageDTO struct {
	ID        string `json:"id"`
	Sender    string `json:"sender"`
	Text      string `json:"text"`
	IsSystem  bool   `json:"isSystem,omitempty"`
	Timestamp int64  `json:"ts"`
}

type InboundMessage struct {
	Type    string          `json:"type"`
	Payload json.RawMessage `json:"payload"`
}

type JoinPayload struct {
	Name       string `json:"name"`
	Model      string `json:"model,omitempty"`
	AccountKey string `json:"accountKey,omitempty"`
	SlotIndex  int    `json:"slotIndex,omitempty"`
	SkinID     string `json:"skinId,omitempty"`
}

type ProfileReqPayload struct {
	AccountKey string `json:"accountKey"`
}

type ChooseDualModPayload struct {
	ModID string `json:"modId"`
}

type BuyGeneShopPayload struct {
	AccountKey string `json:"accountKey"`
	ItemType   string `json:"itemType"`
	ItemID     string `json:"itemId,omitempty"`
}

type MovePayload struct {
	X         float64 `json:"x"`
	Y         float64 `json:"y,omitempty"`
	Z         float64 `json:"z"`
	Rotation  float64 `json:"rotation"`
	AnimState string  `json:"animState"`
	IsFlying  bool    `json:"isFlying,omitempty"`
}

type AttackPayload struct {
	AttackType string `json:"attackType"`
}

type ChatPayload struct {
	Text string `json:"text"`
}

type CrouchPayload struct {
	Crouching bool `json:"crouching"`
}

type RoarPayload struct {
	CallType int `json:"callType"`
}

type PackPayload struct {
	TargetID string `json:"targetId"`
}

type TuningPayload struct {
	BotVsBot       bool    `json:"botVsBot"`
	BotAggroScale  float64 `json:"botAggroScale"`
	BotFleeHpRatio float64 `json:"botFleeHpRatio"`
	BotSeparation  float64 `json:"botSeparation"`
}

type RosterEntryDTO struct {
	ID        string  `json:"id"`
	Name      string  `json:"name"`
	Model     string  `json:"model"`
	Diet      string  `json:"diet,omitempty"`
	Growth    float64 `json:"growth"`
	HP        int     `json:"hp"`
	MaxHP     int     `json:"maxHp"`
	Kills     int     `json:"kills,omitempty"`
	IsResting bool    `json:"isResting,omitempty"`
	PackID    string  `json:"packId,omitempty"`
}

type OutboundMessage struct {
	Type          string                              `json:"type"`
	ID            string                              `json:"id,omitempty"`
	WorldSeed     uint64                              `json:"worldSeed,omitempty"`
	Players       map[string]json.RawMessage          `json:"players,omitempty"`
	Roster        json.RawMessage                     `json:"roster,omitempty"`
	Foods         map[string]*WorldFoodDTO            `json:"foods,omitempty"`
	Nests         map[string]*domain.PlayerNest       `json:"nests,omitempty"`
	NestMaterials map[string]*domain.NestMaterialNode `json:"nestMaterials,omitempty"`
	WildNests     map[string]*domain.WildNest         `json:"wildNests,omitempty"`
	WorldTrophies map[string]*domain.WorldTrophy      `json:"worldTrophies,omitempty"`
	BloodTrails []BloodTrailDTO          `json:"bloodTrails,omitempty"`
	Events      []CombatEventDTO         `json:"events,omitempty"`
	Chats       []ChatMessageDTO         `json:"chats,omitempty"`
	WorldTime     float64                             `json:"worldTime"`
	Weather       string                              `json:"weather,omitempty"`
	Message       string                              `json:"message,omitempty"`
	Profile       *ProfileDTO                         `json:"profile,omitempty"`
	EggInvite     *EggInviteDTO                       `json:"eggInvite,omitempty"`
	MigrationZone *domain.MigrationZone               `json:"migrationZone,omitempty"`
	WorldEvents   *domain.WorldEventState             `json:"worldEvents,omitempty"`
	Quests        []domain.PlayerQuest                `json:"quests,omitempty"`
}

type outboundAlias OutboundMessage

type outboundWire struct {
	outboundAlias
	Foods         *map[string]*WorldFoodDTO            `json:"foods,omitempty"`
	BloodTrails   *[]BloodTrailDTO                     `json:"bloodTrails,omitempty"`
	Nests         *map[string]*domain.PlayerNest       `json:"nests,omitempty"`
	NestMaterials *map[string]*domain.NestMaterialNode `json:"nestMaterials,omitempty"`
	WildNests     *map[string]*domain.WildNest         `json:"wildNests,omitempty"`
	WorldTrophies *map[string]*domain.WorldTrophy      `json:"worldTrophies,omitempty"`
}

func (m OutboundMessage) toWire() outboundWire {
	wire := outboundWire{
		outboundAlias: outboundAlias(m),
	}
	if m.Foods != nil {
		foods := m.Foods
		wire.Foods = &foods
	}
	if m.BloodTrails != nil {
		trails := m.BloodTrails
		wire.BloodTrails = &trails
	}
	if m.Nests != nil {
		nests := m.Nests
		wire.Nests = &nests
	}
	if m.NestMaterials != nil {
		mats := m.NestMaterials
		wire.NestMaterials = &mats
	}
	if m.WildNests != nil {
		wn := m.WildNests
		wire.WildNests = &wn
	}
	if m.WorldTrophies != nil {
		tr := m.WorldTrophies
		wire.WorldTrophies = &tr
	}
	return wire
}

// MarshalJSON giữ nguyên field type trên Go struct nhưng vẫn phát `{}` / `[]` khi non-nil rỗng
// để client dọn trạng thái Foods / BloodTrails / Nests ngoài vùng AOI, còn nil vẫn được omit như cũ.
func (m OutboundMessage) MarshalJSON() ([]byte, error) {
	return json.Marshal(m.toWire())
}

// EncodeOutboundMessage encodes m into buf directly via json.NewEncoder without re-entering MarshalJSON.
func EncodeOutboundMessage(buf *bytes.Buffer, m OutboundMessage) error {
	enc := json.NewEncoder(buf)
	enc.SetEscapeHTML(false)
	return enc.Encode(m.toWire())
}