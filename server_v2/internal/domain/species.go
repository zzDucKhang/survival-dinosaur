package domain

import "math"

const (
	DietCarnivore = "carnivore"
	DietHerbivore = "herbivore"
)

type SpecialSkillSpec struct {
	Name         string  `json:"name"`
	Desc         string  `json:"desc"`
	Cooldown     float64 `json:"cooldown"`
	Damage       float64 `json:"damage"`
	RangeBonus   float64 `json:"rangeBonus"`
	Is360        bool    `json:"is360"`
	BleedSec     float64 `json:"bleedSec"`
	BoneBreakSec float64 `json:"boneBreakSec"`
	Knockback    float64 `json:"knockback"`
	DashDist     float64 `json:"dashDist"`
	Anim         string  `json:"anim"`
}

type BotBehaviorSpec struct {
	WalkSpeed   float64 `json:"walkSpeed"`
	SprintSpeed float64 `json:"sprintSpeed"`
	AggroRange  float64 `json:"aggroRange"`
	BaseDamage  float64 `json:"baseDamage"`
}

type ClientRenderSpec struct {
	TargetSize float64 `json:"targetSize"`
}

type SpeciesSpec struct {
	ID            string           `json:"id"`
	Name          string           `json:"name"`
	Species       string           `json:"species"`
	Diet          string           `json:"diet"`
	IsMythic      bool             `json:"isMythic"`
	CanFly        bool             `json:"canFly"`
	UnlockCostDNA int              `json:"unlockCostDna"`
	MythicElement string           `json:"mythicElement"`
	BaseMaxHP     int              `json:"baseMaxHp"`
	BiteDamage    int              `json:"biteDamage"`
	BleedSec      float64          `json:"bleedSec"`
	TailMult      float64          `json:"tailMult"`
	MaxStamina    float64          `json:"maxStamina"`
	Special       SpecialSkillSpec `json:"special"`
	Bot           BotBehaviorSpec  `json:"bot"`
	Client        ClientRenderSpec `json:"client"`
}

func AgePctToGrowth(agePct float64) float64 {
	if agePct < 1.0 {
		agePct = 1.0
	} else if agePct > 100.0 {
		agePct = 100.0
	}
	return 0.28 + ((agePct-1.0)/99.0)*1.27
}

func ScaleMaxHP(baseHP int, growth float64) int {
	if baseHP <= 0 {
		baseHP = 100
	}
	return int(math.Round(float64(baseHP) * (0.45 + 0.65*growth)))
}

// CalcEntityBody tính bán kính va chạm và chiều cao bước lên đá (stepHeight) khớp 100% với Client.
func CalcEntityBody(targetSize, growth float64) (radius, stepHeight float64) {
	if targetSize <= 0 {
		targetSize = 4.2
	}
	g := math.Max(0.25, math.Min(1.60, growth))
	visualScale := 0.12 + 1.45*g
	sizeFactor := math.Max(0.72, math.Min(1.25, targetSize/4.2))
	radius = 0.85 * visualScale * sizeFactor
	stepHeight = 1.15 * visualScale * sizeFactor
	return radius, stepHeight
}