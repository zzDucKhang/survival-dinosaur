package protocol

import "encoding/json"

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
	IsResting       bool    `json:"isResting,omitempty"`
	RestUnlockLeft  float64 `json:"restUnlockLeft,omitempty"`
	CombatTimerLeft float64 `json:"combatTimerLeft,omitempty"`
	RegenRate       int     `json:"regenRate,omitempty"`
	IsCrouching     bool    `json:"isCrouching,omitempty"`
	PackID          string  `json:"packId,omitempty"`
	PackInviteFrom  string  `json:"packInviteFrom,omitempty"`
	PackInviteName  string  `json:"packInviteName,omitempty"`
	RespawnSeq      int     `json:"respawnSeq,omitempty"`
	LastKilledBy    string  `json:"lastKilledBy,omitempty"`
	IsDead          bool    `json:"isDead,omitempty"`
	IsAI            bool    `json:"isAi"`
	AIState         string  `json:"aiState,omitempty"`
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
	Name  string `json:"name"`
	Model string `json:"model,omitempty"`
}

type MovePayload struct {
	X         float64 `json:"x"`
	Y         float64 `json:"y,omitempty"`
	Z         float64 `json:"z"`
	Rotation  float64 `json:"rotation"`
	AnimState string  `json:"animState"`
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

type OutboundMessage struct {
	Type        string                   `json:"type"`
	ID          string                   `json:"id,omitempty"`
	WorldSeed   uint64                   `json:"worldSeed,omitempty"`
	Players     map[string]*PlayerDTO    `json:"players,omitempty"`
	Foods       map[string]*WorldFoodDTO `json:"foods,omitempty"`
	BloodTrails []BloodTrailDTO          `json:"bloodTrails,omitempty"`
	Events      []CombatEventDTO         `json:"events,omitempty"`
	Chats       []ChatMessageDTO         `json:"chats,omitempty"`
	WorldTime   float64                  `json:"worldTime"`
	Weather     string                   `json:"weather,omitempty"`
	Message     string                   `json:"message,omitempty"`
}

// MarshalJSON giữ nguyên field type trên Go struct nhưng vẫn phát `{}` / `[]` khi non-nil rỗng
// để client dọn trạng thái Foods / BloodTrails ngoài vùng AOI, còn nil vẫn được omit như cũ.
func (m OutboundMessage) MarshalJSON() ([]byte, error) {
	type outboundAlias OutboundMessage
	wire := struct {
		outboundAlias
		Foods       *map[string]*WorldFoodDTO `json:"foods,omitempty"`
		BloodTrails *[]BloodTrailDTO          `json:"bloodTrails,omitempty"`
	}{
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
	return json.Marshal(wire)
}