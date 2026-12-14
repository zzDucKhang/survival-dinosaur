package ai

import (
	"math"

	"dino-server-v2/internal/domain"
	"dino-server-v2/internal/store"
)

func findCombatTargets(
	bot *domain.Entity,
	grid *store.SpatialGrid[*domain.Entity],
	maxSenseRange float64,
	botVsBotEnabled bool,
) (*domain.Entity, float64) {
	var best *domain.Entity
	bestScore := math.MaxFloat64
	bestDist := math.MaxFloat64
	maxSq := maxSenseRange * maxSenseRange

	grid.QueryRadius(bot.X, bot.Z, maxSenseRange, func(target *domain.Entity) {
		if target.ID == bot.ID || target.IsDead {
			return
		}
		if target.IsAI && !botVsBotEnabled {
			return
		}

		if bot.Diet == domain.DietCarnivore {
			if target.IsAI && target.Diet == domain.DietCarnivore {
				if target.Growth >= bot.Growth*0.88 {
					return
				}
			}
		} else {
			// Ăn cỏ chỉ nhận diện loài ăn thịt là mối đe dọa
			if target.Diet != domain.DietCarnivore {
				return
			}
		}

		dx := target.X - bot.X
		dz := target.Z - bot.Z
		dSq := dx*dx + dz*dz
		if dSq > maxSq {
			return
		}
		// Bot mặt đất không săn/cắn mục tiêu đang bay cao trên trời
		if !bot.CanFly && target.IsFlying && target.Y-bot.Y > 4.5 {
			return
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
	})
	return best, bestDist
}

const (
	maxFoodSenseDist   = 180.0
	maxFoodSenseDistSq = maxFoodSenseDist * maxFoodSenseDist
)

func findNearestFood(
	bot *domain.Entity,
	grid *store.SpatialGrid[*domain.WorldFood],
	foodType string,
) *domain.WorldFood {
	var closest *domain.WorldFood
	minDistSq := maxFoodSenseDistSq
	grid.QueryRadius(bot.X, bot.Z, maxFoodSenseDist, func(f *domain.WorldFood) {
		if f.Type != foodType || f.Amount <= 0 {
			return
		}
		dx := f.X - bot.X
		dz := f.Z - bot.Z
		dSq := dx*dx + dz*dz
		if dSq < minDistSq {
			minDistSq = dSq
			closest = f
		}
	})
	return closest
}