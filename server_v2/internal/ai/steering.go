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
	nh := c.sampleGroundHeightCached(nx, nz)
	if nh > 26.0 {
		return true
	}
	if c.world.Cfg.InfiniteWorld &&
		bot.AI.State != StateChase &&
		nh <= c.world.Cfg.WaterLevel &&
		c.sampleGroundHeightCached(bot.X, bot.Z) > c.world.Cfg.WaterLevel &&
		c.world.IsUnderWater(nx, nz) {
		return true
	}
	return false
}

func (c *Controller) steerAndMove(
	bot *domain.Entity,
	targetX, targetZ, speed, turnRate float64,
	entities map[string]*domain.Entity,
	separationForce float64,
	dt float64,
) {
	if c.world == nil {
		return
	}
	if bot.BoneBreakTimer > 0 {
		speed *= 0.45
		turnRate *= 0.70
	}
	dx := targetX - bot.X
	dz := targetZ - bot.Z
	dirLen := math.Hypot(dx, dz)
	dirX, dirZ := 0.0, 0.0
	if dirLen > 1e-4 {
		dirX = dx / dirLen
		dirZ = dz / dirLen
	}

	spec := c.getSpeciesCached(bot.Model)
	radius, stepH := domain.CalcEntityBody(spec.Client.TargetSize, bot.Growth)

	// Lực tách đàn mềm (Separation) tránh Bot chồng lên nhau (dùng SpatialGrid thay vì duyệt O(N))
	if separationForce > 0 && c.entityGrid != nil {
		sepX, sepZ := 0.0, 0.0
		const maxSepQueryRadius = 20.0
		c.entityGrid.QueryRadius(bot.X, bot.Z, maxSepQueryRadius, func(other *domain.Entity) {
			if other.ID == bot.ID || other.IsDead {
				return
			}
			oSpec := c.reg.GetSpecies(other.Model)
			oRad, _ := domain.CalcEntityBody(oSpec.Client.TargetSize, other.Growth)
			minSep := radius + oRad + 1.4
			ox := bot.X - other.X
			oz := bot.Z - other.Z
			dSq := ox*ox + oz*oz
			if dSq < minSep*minSep && dSq > 1e-6 {
				d := math.Sqrt(dSq)
				weight := ((minSep - d) / minSep) * separationForce
				sepX += (ox / d) * weight
				sepZ += (oz / d) * weight
			}
		})
		dirX += sepX
		dirZ += sepZ
	}

	desiredYaw := bot.Rotation
	if dirX*dirX+dirZ*dirZ > 1e-6 {
		desiredYaw = math.Atan2(dirX, dirZ)
	}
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

	prevX, prevZ := bot.X, bot.Z
	bot.Rotation = yaw
	nx, nz, groundY := c.world.ResolveObstacleCollision3D(nextX, nextZ, radius, stepH)
	bot.X = nx
	bot.Z = nz
	if !bot.IsFlying {
		bot.Y = groundY
	} else if bot.Y < groundY {
		bot.Y = groundY
	}

	// Chống kẹt vật cản (Unstuck): nếu dịch chuyển < 20% dự kiến trong 0.65s thì tự né
	if bot.AI.State == StateWander || bot.AI.State == StateGraze || bot.AI.State == StateChase || bot.AI.State == StateFlee {
		expectedStep := speed * dt
		movedStep := math.Hypot(bot.X-prevX, bot.Z-prevZ)
		if expectedStep > 0.01 && movedStep < expectedStep*0.2 {
			bot.AI.StuckTimer += dt
			if bot.AI.StuckTimer >= 0.65 {
				bot.AI.StuckTimer = 0
				if bot.AI.State == StateChase || bot.AI.State == StateFlee {
					dodgeSign := 1.0
					if rand.Float64() < 0.5 {
						dodgeSign = -1.0
					}
					bot.Rotation += dodgeSign * (75.0 * math.Pi / 180.0)
				} else {
					c.pickRandomWaypoint(bot)
				}
			}
		} else {
			bot.AI.StuckTimer = 0
		}
		bot.AI.LastX = bot.X
		bot.AI.LastZ = bot.Z
	}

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