package engine

import (
	"fmt"
	"math"
	"math/rand"
	"time"

	"dino-server-v2/internal/domain"
	"dino-server-v2/internal/world"
)

const (
	MigrationCycleSec = 720.0  // 12 phút
	MigrationRadius   = 75.0
	BossCycleSec      = 1080.0 // 18 phút
	BossLifetimeSec   = 600.0  // 10 phút
	RelicCycleSec     = 540.0  // 9 phút
	RelicLifetimeSec  = 240.0  // 4 phút
)

var biomeDisplayNames = map[world.BiomeId]string{
	world.BiomePlains:     "Đồng Cỏ Xanh",
	world.BiomePineForest: "Rừng Thông Cổ",
	world.BiomeSwamp:      "Đầm Lầy Tối",
	world.BiomeDesert:     "Sa Mạc Nóng",
	world.BiomeHighlands:  "Cao Nguyên Đá",
}

func (e *GameEngine) isInMigrationZone(x, z float64) bool {
	mz := e.store.MigrationZone
	if !mz.Active || mz.Radius <= 0 {
		return false
	}
	dx := x - mz.X
	dz := z - mz.Z
	return dx*dx+dz*dz <= mz.Radius*mz.Radius
}

func (e *GameEngine) stepWorldEventsLocked(dt float64) {
	now := time.Now()
	nowUnix := now.Unix()

	// 1. Vùng Di Cư (chu kỳ 12 phút)
	if !e.store.MigrationZone.Active || e.store.MigrationZone.TimeLeftSec <= 0 {
		e.rotateMigrationZoneLocked(now)
	} else {
		e.store.MigrationZone.TimeLeftSec = math.Max(0, e.store.MigrationZone.TimeLeftSec-dt)
	}

	// 2. Đêm Trăng Máu (19:00 ~ 0.79 tới 05:30 ~ 0.23, khóa đúng 1 lần quay mỗi đêm)
	wt := e.store.WorldTime
	if wt >= 0.25 && wt <= 0.75 {
		e.bloodMoonRolledThisNight = false
	}
	isNight := wt >= 0.79 || wt < 0.23
	if isNight && !e.bloodMoonRolledThisNight {
		e.bloodMoonRolledThisNight = true
		if rand.Float64() < 0.30 {
			e.store.WorldEvents.BloodMoonActive = true
			e.store.WorldEventsDirty = true
			e.store.AppendChatLocked(domain.ChatMessage{
				ID:        fmt.Sprintf("bmoon-%d", now.UnixNano()),
				Sender:    "ISLE",
				Text:      "🩸 ĐÊM TRĂNG MÁU ĐÃ LÊN! Đột biến Huyết Long đã mở khóa, Thú ăn thịt +12% Sát thương!",
				IsSystem:  true,
				Timestamp: now.UnixMilli(),
			})
		}
	} else if !isNight && e.store.WorldEvents.BloodMoonActive {
		e.store.WorldEvents.BloodMoonActive = false
		e.store.WorldEvents.BloodMoonLeft = 0
		e.store.WorldEventsDirty = true
		e.store.AppendChatLocked(domain.ChatMessage{
			ID:        fmt.Sprintf("bmoon-end-%d", now.UnixNano()),
			Sender:    "ISLE",
			Text:      "☀️ Bình minh đã lên, Đêm Trăng Máu kết thúc.",
			IsSystem:  true,
			Timestamp: now.UnixMilli(),
		})
	}
	if e.store.WorldEvents.BloodMoonActive {
		if wt >= 0.79 {
			e.store.WorldEvents.BloodMoonLeft = (1.0 - wt + 0.23) * 600.0
		} else {
			e.store.WorldEvents.BloodMoonLeft = (0.23 - wt) * 600.0
		}
	}
	e.wasNightTime = isNight

	// 3. Boss Cổ Đại (chu kỳ 18 phút, chỉ sinh khi có >= 1 người chơi online)
	if e.store.WorldEvents.BossID != "" {
		boss := e.store.Entities[e.store.WorldEvents.BossID]
		if boss == nil || boss.IsDead || (e.bossDespawnAt > 0 && nowUnix >= e.bossDespawnAt) {
			if boss != nil && !boss.IsDead {
				delete(e.store.Entities, boss.ID)
			}
			e.store.WorldEvents.BossID = ""
			e.store.WorldEvents.BossName = ""
			e.store.WorldEvents.BossHP = 0
			e.store.WorldEvents.BossMaxHP = 0
			e.store.WorldEventsDirty = true
			e.bossTimerLeft = BossCycleSec
		} else {
			e.store.WorldEvents.BossX = math.Round(boss.X*100) / 100
			e.store.WorldEvents.BossZ = math.Round(boss.Z*100) / 100
			e.store.WorldEvents.BossHP = boss.HP
			e.store.WorldEvents.BossMaxHP = boss.MaxHP
		}
	} else {
		hasHuman := false
		for _, ent := range e.store.Entities {
			if !ent.IsAI {
				hasHuman = true
				break
			}
		}
		if hasHuman {
			if e.bossTimerLeft <= 0 {
				e.bossTimerLeft = BossCycleSec
			}
			e.bossTimerLeft -= dt
			if e.bossTimerLeft <= 0 {
				e.spawnAncientBossLocked(now)
			}
		}
	}

	// 4. Thiên Thạch Cổ Đại (chu kỳ 9 phút, tồn tại 4 phút)
	if e.store.WorldEvents.RelicActive {
		if e.relicDespawnAt > 0 && nowUnix >= e.relicDespawnAt {
			e.store.WorldEvents.RelicActive = false
			e.store.WorldEvents.RelicLeft = 0
			e.store.WorldEventsDirty = true
			e.relicTimerLeft = RelicCycleSec
			e.store.AppendChatLocked(domain.ChatMessage{
				ID:        fmt.Sprintf("relic-exp-%d", now.UnixNano()),
				Sender:    "ISLE",
				Text:      "☄️ Thiên Thạch Cổ Đại đã tan biến vào lòng đất.",
				IsSystem:  true,
				Timestamp: now.UnixMilli(),
			})
		} else if e.relicDespawnAt > 0 {
			e.store.WorldEvents.RelicLeft = math.Max(0, float64(e.relicDespawnAt-nowUnix))
		}
	} else {
		hasHuman := false
		for _, ent := range e.store.Entities {
			if !ent.IsAI {
				hasHuman = true
				break
			}
		}
		if hasHuman {
			if e.relicTimerLeft <= 0 {
				e.relicTimerLeft = 90.0
			}
			e.relicTimerLeft -= dt
			if e.relicTimerLeft <= 0 {
				e.spawnAncientRelicLocked(now)
			}
		}
	}
}

func (e *GameEngine) spawnAncientRelicLocked(now time.Time) {
	cx, cz := 0.0, 0.0
	humanCount := 0
	for _, ent := range e.store.Entities {
		if !ent.IsAI && !ent.IsDead {
			cx += ent.X
			cz += ent.Z
			humanCount++
		}
	}
	if humanCount > 0 {
		cx /= float64(humanCount)
		cz /= float64(humanCount)
	}
	rx, rz := cx+190.0, cz-140.0
	for attempt := 0; attempt < 12; attempt++ {
		ang := rand.Float64() * 2.0 * math.Pi
		dist := 160.0 + rand.Float64()*150.0
		tx := cx + math.Cos(ang)*dist
		tz := cz + math.Sin(ang)*dist
		if !e.world.IsUnderWater(tx, tz) {
			rx, rz = tx, tz
			break
		}
	}
	biome := e.world.SampleBiome(rx, rz)
	bName := biomeDisplayNames[biome.ID]
	if bName == "" {
		bName = "Vùng Hoang Dã"
	}
	e.relicDespawnAt = now.Unix() + int64(RelicLifetimeSec)
	e.store.WorldEvents.RelicActive = true
	e.store.WorldEvents.RelicX = math.Round(rx*100) / 100
	e.store.WorldEvents.RelicZ = math.Round(rz*100) / 100
	e.store.WorldEvents.RelicLeft = RelicLifetimeSec
	e.store.WorldEvents.RelicBiome = bName
	e.store.WorldEventsDirty = true
	e.store.AppendChatLocked(domain.ChatMessage{
		ID:        fmt.Sprintf("relic-sp-%d", now.UnixNano()),
		Sender:    "ISLE",
		Text:      fmt.Sprintf("☄️ THIÊN THẠCH CỔ ĐẠI vừa rơi xuống [%s]! Thu thập [G] để nhận +60 DNA & +12%% Tăng trưởng!", bName),
		IsSystem:  true,
		Timestamp: now.UnixMilli(),
	})
}

func (e *GameEngine) rotateMigrationZoneLocked(now time.Time) {
	cx, cz := 0.0, 0.0
	humanCount := 0
	for _, ent := range e.store.Entities {
		if !ent.IsAI && !ent.IsDead {
			cx += ent.X
			cz += ent.Z
			humanCount++
		}
	}
	if humanCount > 0 {
		cx /= float64(humanCount)
		cz /= float64(humanCount)
	}

	zx, zz := cx+220.0, cz+140.0
	for attempt := 0; attempt < 10; attempt++ {
		ang := rand.Float64() * 2.0 * math.Pi
		dist := 180.0 + rand.Float64()*180.0
		tx := cx + math.Cos(ang)*dist
		tz := cz + math.Sin(ang)*dist
		if !e.world.IsUnderWater(tx, tz) {
			zx, zz = tx, tz
			break
		}
	}

	biome := e.world.SampleBiome(zx, zz)
	bName := biomeDisplayNames[biome.ID]
	if bName == "" {
		bName = "Vùng Hoang Dã"
	}

	e.store.MigrationZone = domain.MigrationZone{
		Active:      true,
		BiomeID:     uint8(biome.ID),
		BiomeName:   bName,
		X:           math.Round(zx*100) / 100,
		Z:           math.Round(zz*100) / 100,
		Radius:      MigrationRadius,
		TimeLeftSec: MigrationCycleSec,
	}
	e.store.WorldEventsDirty = true

	// Sinh thêm 1.5x bụi quả thượng hạng trong vùng di cư
	for i := 0; i < 6; i++ {
		ang := rand.Float64() * 2.0 * math.Pi
		r := rand.Float64() * (MigrationRadius * 0.85)
		px := zx + math.Cos(ang)*r
		pz := zz + math.Sin(ang)*r
		if e.world.IsUnderWater(px, pz) {
			continue
		}
		e.plantSeq++
		id := fmt.Sprintf("mig-plant-%d", e.plantSeq)
		e.store.Foods[id] = &domain.WorldFood{
			ID:        id,
			Type:      "plant",
			X:         math.Round(px*100) / 100,
			Z:         math.Round(pz*100) / 100,
			Amount:    120,
			MaxAmount: 120,
		}
		e.store.FoodsDirty = true
	}

	e.store.AppendChatLocked(domain.ChatMessage{
		ID:        fmt.Sprintf("mig-%d", now.UnixNano()),
		Sender:    "ISLE",
		Text:      fmt.Sprintf("🌿 Vùng Di Cư mới đã mở tại [%s] (+50%% Tốc độ lớn & Nhiều thức ăn)!", bName),
		IsSystem:  true,
		Timestamp: now.UnixMilli(),
	})
}

func (e *GameEngine) spawnAncientBossLocked(now time.Time) {
	candidates := []string{"trex", "mammoth", "tricera", "mega_wyvern", "scarface", "tarisland_dragon"}
	model := candidates[rand.Intn(len(candidates))]
	spec := e.reg.GetSpecies(model)

	ang := rand.Float64() * 2.0 * math.Pi
	bx := e.store.MigrationZone.X + math.Cos(ang)*95.0
	bz := e.store.MigrationZone.Z + math.Sin(ang)*95.0
	by := e.world.GetEntityGroundHeight(bx, bz)

	const bossGrowth = 1.45
	bossHP := int(math.Round(float64(domain.ScaleMaxHP(spec.BaseMaxHP, bossGrowth)) * 3.2))
	muts := []string{"albino", "glowtail"}
	if rand.Float64() < 0.5 {
		muts = []string{"melanistic", "glowtail"}
	}

	e.plantSeq++
	id := fmt.Sprintf("boss-%d", e.plantSeq)
	bossName := fmt.Sprintf("👑 Cổ Thú %s", spec.Name)
	e.store.Entities[id] = &domain.Entity{
		ID:         id,
		Name:       bossName,
		Model:      spec.ID,
		Diet:       spec.Diet,
		IsAI:       true,
		IsBoss:     true,
		CanFly:     spec.CanFly,
		Mutations:  muts,
		X:          math.Round(bx*100) / 100,
		Y:          math.Round(by*100) / 100,
		Z:          math.Round(bz*100) / 100,
		Rotation:   rand.Float64() * 2.0 * math.Pi,
		AnimState:  "idle",
		HP:         bossHP,
		MaxHP:      bossHP,
		BaseMaxHP:  spec.BaseMaxHP,
		Stamina:    100.0,
		Hunger:     100.0,
		Thirst:     100.0,
		Growth:     bossGrowth,
		AI:         domain.AIControl{State: "WANDER"},
	}

	e.bossDespawnAt = now.Unix() + int64(BossLifetimeSec)
	e.bossDamagers = make(map[string]int64)
	e.store.WorldEvents.BossID = id
	e.store.WorldEvents.BossName = bossName
	e.store.WorldEvents.BossX = math.Round(bx*100) / 100
	e.store.WorldEvents.BossZ = math.Round(bz*100) / 100
	e.store.WorldEvents.BossHP = bossHP
	e.store.WorldEvents.BossMaxHP = bossHP
	e.store.WorldEventsDirty = true

	e.store.AppendChatLocked(domain.ChatMessage{
		ID:        fmt.Sprintf("boss-sp-%d", now.UnixNano()),
		Sender:    "ISLE",
		Text:      fmt.Sprintf("⚠️ %s (1.45x) vừa xuất hiện gần Vùng Di Cư!", bossName),
		IsSystem:  true,
		Timestamp: now.UnixMilli(),
	})
}

func (e *GameEngine) handleBossDeathLocked(boss *domain.Entity, now time.Time) {
	// Rơi bãi Thịt Cổ Đại (Amount: 250) + 2 Chiến lợi phẩm Boss (120 DNA)
	e.plantSeq++
	meatID := fmt.Sprintf("boss-meat-%d", e.plantSeq)
	e.store.Foods[meatID] = &domain.WorldFood{
		ID:        meatID,
		Type:      "meat",
		X:         math.Round(boss.X*100) / 100,
		Z:         math.Round(boss.Z*100) / 100,
		Amount:    250,
		MaxAmount: 250,
		ExpiresAt: now.Unix() + 240,
	}
	e.store.FoodsDirty = true

	e.spawnWorldTrophyLocked("skull", "Hộp Sọ Cổ Thú #1", 120, 15.0, boss.X-1.5, boss.Z+1.2, "", 240)
	e.spawnWorldTrophyLocked("skull", "Hộp Sọ Cổ Thú #2", 120, 15.0, boss.X+1.5, boss.Z-1.2, "", 240)

	cutoff := now.Unix() - 45
	for pid, hitAt := range e.bossDamagers {
		if hitAt < cutoff {
			continue
		}
		if p := e.store.Entities[pid]; p != nil && !p.IsAI {
			p.GenePoints += 100
			if p.AccountKey != "" && e.profiles != nil {
				e.profiles.AddGenePoints(p.AccountKey, 100)
			}
		}
	}
	e.bossDamagers = nil
	e.store.WorldEvents.BossID = ""
	e.store.WorldEvents.BossName = ""
	e.store.WorldEvents.BossHP = 0
	e.store.WorldEvents.BossMaxHP = 0
	e.store.WorldEventsDirty = true
	e.bossTimerLeft = BossCycleSec

	e.store.AppendChatLocked(domain.ChatMessage{
		ID:        fmt.Sprintf("boss-die-%d", now.UnixNano()),
		Sender:    "ISLE",
		Text:      fmt.Sprintf("🏆 %s đã bị tiêu diệt! Toàn bộ người tham chiến nhận +100 DNA!", boss.Name),
		IsSystem:  true,
		Timestamp: now.UnixMilli(),
	})
}
