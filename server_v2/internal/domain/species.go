package domain

import "math"

const (
	DietCarnivore = "carnivore"
	DietHerbivore = "herbivore"

	MaxDinoLevel = 10
	XPPerLevel   = 100.0
	XPPerMeat    = 1.0
)

type SpecialSkillSpec struct {
	Name          string  `json:"name"`
	Desc          string  `json:"desc"`
	Cooldown      float64 `json:"cooldown"`
	Damage        float64 `json:"damage"`
	RangeBonus    float64 `json:"rangeBonus"`
	Is360         bool    `json:"is360"`
	IsBreath      bool    `json:"isBreath"`
	BreathRange   float64 `json:"breathRange"`
	BreathConeDeg float64 `json:"breathConeDeg"`
	BreathWidth   float64 `json:"breathWidth"`
	BleedSec      float64 `json:"bleedSec"`
	BoneBreakSec  float64 `json:"boneBreakSec"`
	Knockback     float64 `json:"knockback"`
	DashDist      float64 `json:"dashDist"`
	Anim          string  `json:"anim"`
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
	IsMythic       bool             `json:"isMythic"`
	CanFly         bool             `json:"canFly"`
	UnlockCostDNA  int              `json:"unlockCostDna"`
	MythicElement  string           `json:"mythicElement"`
	WaterSpeedMult float64          `json:"waterSpeedMult"`
	BaseMaxHP      int              `json:"baseMaxHp"`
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

// LevelAndXPToAgePct ánh xạ Cấp (1..10) và Kinh nghiệm (0..100%) sang AgePct (10..100%).
func LevelAndXPToAgePct(level int, xpPct float64) float64 {
	if level < 1 {
		level = 1
	}
	if level >= MaxDinoLevel {
		return 100.0
	}
	if xpPct < 0 {
		xpPct = 0
	} else if xpPct > XPPerLevel {
		xpPct = XPPerLevel
	}
	progress := (float64(level-1) + xpPct/XPPerLevel) / float64(MaxDinoLevel-1)
	agePct := 10.0 + progress*90.0
	if agePct > 100.0 {
		return 100.0
	}
	return math.Round(agePct*100) / 100
}

// AgePctToLevelAndXP quy đổi ngược AgePct cũ sang (Level, XpPct) cho slot lưu trước đó.
func AgePctToLevelAndXP(agePct float64) (int, float64) {
	if agePct >= 100.0 {
		return MaxDinoLevel, XPPerLevel
	}
	if agePct <= 10.0 {
		return 1, 0
	}
	totalLevels := ((agePct - 10.0) / 90.0) * float64(MaxDinoLevel-1)
	lvl := int(math.Floor(totalLevels)) + 1
	if lvl >= MaxDinoLevel {
		return MaxDinoLevel, XPPerLevel
	}
	xp := math.Round((totalLevels-math.Floor(totalLevels))*XPPerLevel*100) / 100
	return lvl, xp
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

// CheckMouthMeleeHit kiểm tra mục tiêu có nằm trong bán kính ngắn từ tâm miệng (hoặc đuôi) và khớp độ cao 3D hay không.
func CheckMouthMeleeHit(
	attacker *Entity,
	attackerTargetSize float64,
	target *Entity,
	targetTargetSize float64,
	isTail bool,
	extraRadius float64,
	extraVertical float64,
) (hit bool, dx, dz, dist float64) {
	aRad, aStepH := CalcEntityBody(attackerTargetSize, attacker.Growth)
	tRad, tStepH := CalcEntityBody(targetTargetSize, target.Growth)

	fwdX := math.Sin(attacker.Rotation)
	fwdZ := math.Cos(attacker.Rotation)

	var originX, originY, originZ, baseReach float64
	if isTail {
		tailBack := math.Max(0.85, aRad*1.25)
		originX = attacker.X - fwdX*tailBack
		originZ = attacker.Z - fwdZ*tailBack
		originY = attacker.Y + aStepH*0.55
		baseReach = math.Max(2.10, aRad*1.35)
	} else {
		mouthFwd := math.Max(0.70, aRad*1.30)
		originX = attacker.X + fwdX*mouthFwd
		originZ = attacker.Z + fwdZ*mouthFwd
		originY = attacker.Y + aStepH*0.78
		baseReach = math.Max(1.85, aRad*1.15)
	}

	// Khủng long đang bay trên không không thể bị cắn từ mặt đất
	if !attacker.IsFlying && target.IsFlying && target.Y > attacker.Y+0.8 {
		return false, 0, 0, 0
	}

	// Kiểm tra chồng lấn độ cao 3D: khủng long bay lên cao sẽ không bị cắn từ mặt đất
	targetTopY := target.Y + math.Max(1.25, tStepH*1.35)
	var vertGap float64
	if originY < target.Y {
		vertGap = target.Y - originY
	} else if originY > targetTopY {
		vertGap = originY - targetTopY
	}
	maxVertReach := math.Max(1.35, aStepH*0.65) + extraVertical
	if vertGap > maxVertReach {
		return false, 0, 0, 0
	}

	// Khi cắn bằng miệng không thể cắn mục tiêu ở phía sau lưng
	if !isTail {
		cdx := target.X - attacker.X
		cdz := target.Z - attacker.Z
		cDistSq := cdx*cdx + cdz*cdz
		if cDistSq > 0.04 {
			cDist := math.Sqrt(cDistSq)
			dot := fwdX*(cdx/cDist) + fwdZ*(cdz/cDist)
			if dot < -0.15 {
				return false, 0, 0, 0
			}
		}
	}

	dx = target.X - originX
	dz = target.Z - originZ
	distSq := dx*dx + dz*dz
	hitRadius := baseReach + tRad*0.95 + extraRadius
	if distSq > hitRadius*hitRadius {
		return false, 0, 0, 0
	}
	return true, dx, dz, math.Sqrt(distSq)
}

// CheckBreathConeHit kiểm tra mục tiêu có nằm trong luồng phun lửa tầm xa xuất phát từ miệng rồng hay không.
func CheckBreathConeHit(
	attacker *Entity,
	attackerTargetSize float64,
	target *Entity,
	targetTargetSize float64,
	breathRange float64,
	coneDeg float64,
	minWidth float64,
) (hit bool, dx, dz, dist float64) {
	aRad, aStepH := CalcEntityBody(attackerTargetSize, attacker.Growth)
	tRad, tStepH := CalcEntityBody(targetTargetSize, target.Growth)

	fwdX := math.Sin(attacker.Rotation)
	fwdZ := math.Cos(attacker.Rotation)
	mouthFwd := math.Max(1.0, aRad*1.35)
	originX := attacker.X + fwdX*mouthFwd
	originZ := attacker.Z + fwdZ*mouthFwd
	originY := attacker.Y + aStepH*0.80

	dx = target.X - originX
	dz = target.Z - originZ
	alongFwd := dx*fwdX + dz*fwdZ

	if breathRange <= 0 {
		breathRange = 16.0
	}
	if coneDeg <= 0 {
		coneDeg = 46.0
	}
	if minWidth <= 0 {
		minWidth = 1.8
	}
	effRange := breathRange * (0.65 + 0.35*math.Min(1.3, math.Max(0.25, attacker.Growth)))
	if alongFwd < -tRad*0.5 || alongFwd > effRange+tRad*0.9 {
		return false, 0, 0, 0
	}

	perpDist := math.Abs(dx*(-fwdZ) + dz*fwdX)
	halfAngleRad := (coneDeg * 0.5) * (math.Pi / 180.0)
	allowedWidth := math.Max(minWidth, math.Max(0, alongFwd)*math.Tan(halfAngleRad)) + tRad*0.9
	if perpDist > allowedWidth {
		return false, 0, 0, 0
	}

	targetTopY := target.Y + math.Max(1.25, tStepH*1.35)
	maxVertUp := math.Max(4.0, aStepH*1.2) + math.Max(0, alongFwd)*0.25
	maxVertDown := math.Max(3.0, aStepH*0.9) + math.Max(0, alongFwd)*0.20
	if attacker.IsFlying {
		maxVertDown = math.Max(8.0, aStepH*2.2) + math.Max(0, alongFwd)*0.45
		maxVertUp = math.Max(3.5, aStepH*1.1) + math.Max(0, alongFwd)*0.25
	}
	if target.Y > originY+maxVertUp || targetTopY < originY-maxVertDown {
		return false, 0, 0, 0
	}

	return true, dx, dz, math.Sqrt(dx*dx + dz*dz)
}

// IsWithinVerticalMeleeReach kiểm tra chênh lệch độ cao 3D cho các đòn diện rộng (360°) và AI.
func IsWithinVerticalMeleeReach(
	attacker *Entity,
	attackerTargetSize float64,
	target *Entity,
	targetTargetSize float64,
	extraVertical float64,
) bool {
	if !attacker.IsFlying && target.IsFlying && target.Y > attacker.Y+0.8 {
		return false
	}
	_, aStepH := CalcEntityBody(attackerTargetSize, attacker.Growth)
	_, tStepH := CalcEntityBody(targetTargetSize, target.Growth)
	originY := attacker.Y + aStepH*0.72
	targetTopY := target.Y + math.Max(1.25, tStepH*1.35)
	var vertGap float64
	if originY < target.Y {
		vertGap = target.Y - originY
	} else if originY > targetTopY {
		vertGap = originY - targetTopY
	}
	return vertGap <= math.Max(1.45, aStepH*0.70)+extraVertical
}