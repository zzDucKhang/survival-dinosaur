package ai

import (
	"math"

	"dino-server-v2/internal/domain"
)

func findCombatTargets(
	bot *domain.Entity,
	entities map[string]*domain.Entity,
	maxSenseRange float64,
	botVsBotEnabled bool,
) (*domain.Entity, float64) {
	var best *domain.Entity
	bestScore := math.MaxFloat64
	bestDist := math.MaxFloat64
	maxSq := maxSenseRange * maxSenseRange

	for _, target := range entities {
		if target.ID == bot.ID || target.IsDead {
			continue
		}
		if target.IsAI && !botVsBotEnabled {
			continue
		}

		if bot.Diet == domain.DietCarnivore {
			if target.IsAI && target.Diet == domain.DietCarnivore {
				if target.Growth >= bot.Growth*0.88 {
					continue
				}
			}
		} else {
			// Ăn cỏ chỉ nhận diện loài ăn thịt là mối đe dọa
			if target.Diet != domain.DietCarnivore {
				continue
			}
		}

		dx := target.X - bot.X
		dz := target.Z - bot.Z
		dSq := dx*dx + dz*dz
		if dSq > maxSq {
			continue
		}

		dist := math.Sqrt(dSq)
		score := dist
		if bot.Diet == domain.DietCarnivore && target.MaxHP > 0 && target.HP < target.MaxHP {
			score *= 0.78
		}
		if score < bestScore {
			bestScore = score
			best = target
			bestDist = dist
		}
	}
	return best, bestDist
}

const maxFoodSenseDistSq = 180.0 * 180.0

func findNearestFood(
	bot *domain.Entity,
	foods map[string]*domain.WorldFood,
	foodType string,
) *domain.WorldFood {
	var closest *domain.WorldFood
	minDistSq := maxFoodSenseDistSq
	for _, f := range foods {
		if f.Type != foodType || f.Amount <= 0 {
			continue
		}
		dx := f.X - bot.X
		dz := f.Z - bot.Z
		dSq := dx*dx + dz*dz
		if dSq < minDistSq {
			minDistSq = dSq
			closest = f
		}
	}
	return closest
}