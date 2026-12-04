package ai

import (
	"math"
	"math/rand"

	"dino-server-v2/internal/domain"
)

func (c *Controller) pickRandomWaypoint(bot *domain.Entity) {
	if c.world == nil {
		return
	}
	isInfinite := c.world.Cfg.InfiniteWorld
	for i := 0; i < 10; i++ {
		angle := rand.Float64() * 2 * math.Pi
		step := 30.0 + rand.Float64()*85.0
		wx := bot.X + math.Cos(angle)*step
		wz := bot.Z + math.Sin(angle)*step
		if isInfinite {
			if !c.world.IsUnderWater(wx, wz) &&
				c.world.GetEntityGroundHeight(wx, wz) <= 26.0 {
				bot.AI.TargetX = wx
				bot.AI.TargetZ = wz
				bot.AI.StateTimer = 10.0 + rand.Float64()*10.0
				return
			}
			continue
		}
		if math.Abs(wx) < 350.0 && math.Abs(wz) < 350.0 &&
			!c.world.IsNearWater(wx, wz) &&
			c.world.GetEntityGroundHeight(wx, wz) < 22.0 {
			bot.AI.TargetX = wx
			bot.AI.TargetZ = wz
			bot.AI.StateTimer = 10.0 + rand.Float64()*10.0
			return
		}
	}
	if isInfinite {
		bot.AI.TargetX = bot.X + (rand.Float64()-0.5)*70.0
		bot.AI.TargetZ = bot.Z + (rand.Float64()-0.5)*70.0
		bot.AI.StateTimer = 8.0 + rand.Float64()*4.0
		return
	}
	bot.AI.TargetX = (rand.Float64() - 0.5) * 140.0
	bot.AI.TargetZ = (rand.Float64() - 0.5) * 140.0
	bot.AI.StateTimer = 12.0
}

func (c *Controller) isSteerHazard(bot *domain.Entity, nx, nz float64) bool {
	if c.world.GetEntityGroundHeight(nx, nz) > 26.0 {
		return true
	}
	if c.world.Cfg.InfiniteWorld &&
		bot.AI.State != StateChase &&
		!c.world.IsUnderWater(bot.X, bot.Z) &&
		c.world.IsUnderWater(nx, nz) {
		return true
	}
	return false
}

func (c *Controller) steerAndMove(bot *domain.Entity, targetX, targetZ, speed, turnRate, dt float64) {
	if c.world == nil {
		return
	}
	if bot.BoneBreakTimer > 0 {
		speed *= 0.45
		turnRate *= 0.70
	}
	dx := targetX - bot.X
	dz := targetZ - bot.Z
	desiredYaw := math.Atan2(dx, dz)
	yaw := lerpAngle(bot.Rotation, desiredYaw, math.Min(1.0, dt*turnRate))
	nextX := bot.X + math.Sin(yaw)*speed*dt
	nextZ := bot.Z + math.Cos(yaw)*speed*dt

	if c.isSteerHazard(bot, nextX, nextZ) {
		if bot.AI.State == StateFlee || bot.AI.State == StateChase {
			// Lệch hướng dọc bờ biển/vách núi để tránh đóng băng hoặc reset Flee StateTimer
			solved := false
			for _, offset := range []float64{math.Pi / 3, -math.Pi / 3, math.Pi / 2, -math.Pi / 2, 2 * math.Pi / 3, -2 * math.Pi / 3} {
				altYaw := lerpAngle(bot.Rotation, desiredYaw+offset, math.Min(1.0, dt*turnRate*1.4))
				ax := bot.X + math.Sin(altYaw)*speed*dt
				az := bot.Z + math.Cos(altYaw)*speed*dt
				if !c.isSteerHazard(bot, ax, az) {
					yaw = altYaw
					nextX = ax
					nextZ = az
					solved = true
					break
				}
			}
			if !solved {
				bot.Rotation = lerpAngle(bot.Rotation, desiredYaw+math.Pi/2, math.Min(1.0, dt*turnRate))
				return
			}
		} else {
			c.pickRandomWaypoint(bot)
			return
		}
	}

	bot.Rotation = yaw
	spec := c.reg.GetSpecies(bot.Model)
	radius, stepH := domain.CalcEntityBody(spec.Client.TargetSize, bot.Growth)
	bot.X, bot.Z, bot.Y = c.world.ResolveObstacleCollision3D(nextX, nextZ, radius, stepH)
	if !c.world.Cfg.InfiniteWorld && (math.Abs(bot.X) >= 380.0 || math.Abs(bot.Z) >= 380.0) {
		c.pickRandomWaypoint(bot)
	}
}

func lerpAngle(a, b, t float64) float64 {
	diff := math.Mod(b-a, 2*math.Pi)
	if diff > math.Pi {
		diff -= 2 * math.Pi
	}
	if diff < -math.Pi {
		diff += 2 * math.Pi
	}
	return a + diff*t
}