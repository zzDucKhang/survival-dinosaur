package domain

import "time"

type Timers struct {
	LastAttack  time.Time
	LastSpecial time.Time
	LastEat     time.Time
	LastCombat  time.Time
	RestStarted time.Time
	LastRoar    time.Time

	BleedTickAccum  float64
	BloodTrailAccum float64
	StarveTickAccum float64
	RegenTickAccum  float64
}

type AIControl struct {
	State          string
	TargetX        float64
	TargetZ        float64
	TargetPlayerID string
	ProvokedByID   string
	ProvokedTimer  float64
	StateTimer     float64
	LastX          float64
	LastZ          float64
	StuckTimer     float64
	HomeNestID     string
}

type TraitSlot struct {
	Key   string  `json:"key"`
	Name  string  `json:"name"`
	Tier  int     `json:"tier"`
	Value float64 `json:"value"`
}

type DualModChoice struct {
	ID         string `json:"id"`
	Name       string `json:"name"`
	BuffDesc   string `json:"buffDesc"`
	DebuffDesc string `json:"debuffDesc"`
}

type Entity struct {
	// Nhóm trường nóng 20Hz gom đầu struct để nằm gọn trong 1-2 CPU cache line 64-byte
	X               float64
	Y               float64
	Z               float64
	Rotation        float64
	Growth          float64
	HP              int
	MaxHP           int
	ShortID         uint32
	IsAI            bool
	IsDead          bool
	IsFlying        bool
	IsResting       bool
	IsCrouching     bool
	HoldingBuildMat bool
	IsBoss          bool

	ID        string
	Name      string
	Model     string
	Diet      string
	AnimState string
	PackID    string

	AccountKey         string
	SlotIndex          int
	SkinID             string
	Level              int
	XpPct              float64
	AgePct             float64
	Generation         int
	Mutations          []string
	Traits             []TraitSlot
	DualMods           []string
	PendingDualChoices []DualModChoice
	DualModMilestones  int
	MutRollMilestones  int
	GenePoints         int
	MutationLuck       float64
	SafeLogProgress    float64
	CarryingTrophyID   string
	CarryingKind       string
	Quests             []PlayerQuest
	QuestsDirty        bool
	LastBiomeID        uint8
	QuestRefreshAccum  float64
	RestQuestAccum     float64

	BaseMaxHP       int
	Stamina         float64
	Hunger          float64
	Thirst          float64
	CanFly          bool
	BleedTimer      float64
	BoneBreakTimer  float64
	SpecialCDLeft   float64
	Kills           int
	KillStreak      int
	BountyDNA       int
	IsStealthed     bool
	AmbushReady     bool
	StealthHoldSec  float64
	AmbushGraceLeft float64
	AmbushCDLeft    float64
	RelicBuffLeft   float64
	RestUnlockLeft  float64
	CombatTimerLeft float64
	RegenRate       int

	PackInviteFrom string
	PackInviteName string

	RespawnSeq   int
	LastKilledBy string

	Timers Timers
	AI     AIControl
}

// ResetCombatAndStatus dọn sạch toàn bộ debuff/timer dùng chung cho cả AI & Player khi hồi sinh.
func (e *Entity) ResetCombatAndStatus() {
	e.IsResting = false
	e.RestUnlockLeft = 0
	e.IsCrouching = false
	e.IsFlying = false
	e.CombatTimerLeft = 0
	e.RegenRate = 0
	e.BleedTimer = 0
	e.BoneBreakTimer = 0
	e.SpecialCDLeft = 0
	e.KillStreak = 0
	e.BountyDNA = 0
	e.IsStealthed = false
	e.AmbushReady = false
	e.StealthHoldSec = 0
	e.AmbushGraceLeft = 0
	e.AmbushCDLeft = 0
	e.RelicBuffLeft = 0
	e.AnimState = "idle"

	e.Timers.LastCombat = time.Time{}
	e.Timers.LastSpecial = time.Time{}
	e.Timers.RestStarted = time.Time{}
	e.Timers.BleedTickAccum = 0
	e.Timers.BloodTrailAccum = 0
	e.Timers.StarveTickAccum = 0
	e.Timers.RegenTickAccum = 0

	e.AI.ProvokedByID = ""
	e.AI.ProvokedTimer = 0
	e.AI.TargetPlayerID = ""
	e.AI.TargetX = 0
	e.AI.TargetZ = 0
	e.AI.LastX = 0
	e.AI.LastZ = 0
	e.AI.StuckTimer = 0
}