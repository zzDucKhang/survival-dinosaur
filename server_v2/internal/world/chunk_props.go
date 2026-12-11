package world

import (
	"math"

	"dino-server-v2/internal/domain"
)

const chunkSubGrid = 8

type RockObstacle struct {
	X       float64
	Z       float64
	Radius  float64
	BaseY   float64
	TopY    float64
	GroundY float64
	IsTree  bool
}

type chunkFootprint struct {
	hCenter float64
	hMin    float64
	hMax    float64
}

var (
	spruceScales    = [5]float64{0.95, 1.45, 2.25, 3.20, 4.25}
	pineScales      = [4]float64{3.2, 5.8, 9.4, 13.0}
	broadleafScales = [4]float64{3.2, 4.6, 6.2, 8.2}
	spruceTrunks = [3][3]float64{
		{0.0, 0.0, 0.38},
		{-0.48, 3.145, 0.30},
		{0.0, 5.07, 0.17},
	}
	pineTrunks = [3][3]float64{
		{-0.956, -0.014, 0.08},
		{0.044, -0.024, 0.08},
		{1.039, -0.024, 0.08},
	}
)

func sampleTerrainMesh4m(x, z float64, seed uint64, waterLevel, chunkSize float64) float64 {
	cs := chunkSize
	if cs <= 0 {
		cs = 64.0
	}
	cell := cs / 16.0
	gx := math.Floor(x / cell)
	gz := math.Floor(z / cell)
	u := x/cell - gx
	v := z/cell - gz
	x0 := gx * cell
	x1 := x0 + cell
	z0 := gz * cell
	z1 := z0 + cell
	hD := GetTerrainHeightSeeded(x1, z0, seed, waterLevel)
	hB := GetTerrainHeightSeeded(x0, z1, seed, waterLevel)
	if u+v <= 1.0 {
		hA := GetTerrainHeightSeeded(x0, z0, seed, waterLevel)
		return hA + u*(hD-hA) + v*(hB-hA)
	}
	hC := GetTerrainHeightSeeded(x1, z1, seed, waterLevel)
	return hC + (1.0-u)*(hB-hC) + (1.0-v)*(hD-hC)
}

func validateAndAppendTreeTrunks(
	obstacles []RockObstacle,
	x, z, scale, maxY, maxSpread float64,
	isSwamp bool,
	cfg domain.WorldConfig,
	r2, r3, r4 uint64,
	trunks [3][3]float64,
) []RockObstacle {
	yaw := float64(float32(HashToFloat01(r2) * 2.0 * math.Pi))
	pitch := float64(float32(int(r3%5)-2) * 0.01)
	roll := float64(float32(int(r4%3)-1) * 0.01)
	sY, cY := math.Sincos(yaw)
	sX, cX := math.Sincos(pitch)
	sZ, cZ := math.Sincos(roll)
	m0 := (cY*cZ + sY*sX*sZ) * scale
	m2 := (-sY*cZ + cY*sX*sZ) * scale
	m8 := (sY * cX) * scale
	m10 := (cY * cX) * scale

	waterClearance := cfg.WaterLevel + 0.22
	if isSwamp {
		waterClearance = cfg.WaterLevel + 0.05
	}

	minAll := math.Inf(1)
	maxEff := math.Inf(-1)
	var trunkCoords [3][3]float64

	for idx, t := range trunks {
		tx := x + t[0]*m0 + t[1]*m8
		tz := z + t[0]*m2 + t[1]*m10
		hRaw := GetTerrainHeightSeeded(tx, tz, cfg.WorldSeed, cfg.WaterLevel)
		hMesh := sampleTerrainMesh4m(tx, tz, cfg.WorldSeed, cfg.WaterLevel, cfg.ChunkSize)
		hEff := math.Min(hRaw, hMesh)

		h1 := sampleTerrainMesh4m(tx-1.2, tz, cfg.WorldSeed, cfg.WaterLevel, cfg.ChunkSize)
		h2 := sampleTerrainMesh4m(tx+1.2, tz, cfg.WorldSeed, cfg.WaterLevel, cfg.ChunkSize)
		h3 := sampleTerrainMesh4m(tx, tz-1.2, cfg.WorldSeed, cfg.WaterLevel, cfg.ChunkSize)
		h4 := sampleTerrainMesh4m(tx, tz+1.2, cfg.WorldSeed, cfg.WaterLevel, cfg.ChunkSize)
		trunkMinH := math.Min(hEff, math.Min(math.Min(h1, h2), math.Min(h3, h4)))

		if trunkMinH < waterClearance || hEff > maxY {
			return obstacles
		}
		if !isSwamp {
			if IsUnderWaterSeeded(tx-2.5, tz, cfg.WorldSeed, cfg.WaterLevel) ||
				IsUnderWaterSeeded(tx+2.5, tz, cfg.WorldSeed, cfg.WaterLevel) ||
				IsUnderWaterSeeded(tx, tz-2.5, cfg.WorldSeed, cfg.WaterLevel) ||
				IsUnderWaterSeeded(tx, tz+2.5, cfg.WorldSeed, cfg.WaterLevel) {
				return obstacles
			}
		}

		if trunkMinH < minAll {
			minAll = trunkMinH
		}
		if hEff > maxEff {
			maxEff = hEff
		}
		r := t[2] * scale
		if r < 0.22 {
			r = 0.22
		}
		trunkCoords[idx] = [3]float64{tx, tz, r}
	}

	if maxEff-minAll > maxSpread {
		return obstacles
	}

	for _, tc := range trunkCoords {
		obstacles = append(obstacles, RockObstacle{
			X:       tc[0],
			Z:       tc[1],
			Radius:  tc[2],
			BaseY:   minAll,
			TopY:    minAll + 25.0,
			GroundY: minAll,
			IsTree:  true,
		})
	}
	return obstacles
}

func sampleChunkFootprint(x, z, r float64, seed uint64, waterLevel float64) chunkFootprint {
	if r < 0.6 {
		r = 0.6
	}
	hc := GetTerrainHeightSeeded(x, z, seed, waterLevel)
	hl := GetTerrainHeightSeeded(x-r, z, seed, waterLevel)
	hr := GetTerrainHeightSeeded(x+r, z, seed, waterLevel)
	hd := GetTerrainHeightSeeded(x, z-r, seed, waterLevel)
	hu := GetTerrainHeightSeeded(x, z+r, seed, waterLevel)

	minH := hc
	if hl < minH {
		minH = hl
	}
	if hr < minH {
		minH = hr
	}
	if hd < minH {
		minH = hd
	}
	if hu < minH {
		minH = hu
	}

	maxH := hc
	if hl > maxH {
		maxH = hl
	}
	if hr > maxH {
		maxH = hr
	}
	if hd > maxH {
		maxH = hd
	}
	if hu > maxH {
		maxH = hu
	}

	return chunkFootprint{hCenter: hc, hMin: minH, hMax: maxH}
}

func biomeBroadleafProb(b BiomeId) float64 {
	switch b {
	case BiomePineForest:
		return 0.05
	case BiomeSwamp:
		return 0.035
	case BiomeDesert:
		return 0.0
	case BiomeHighlands:
		return 0.025
	default: // BiomePlains
		return 0.06
	}
}

func biomePropProbs(b BiomeId) (rockProb, spruceProb, pineProb float64) {
	switch b {
	case BiomePineForest:
		return 0.07, 0.16, 0.12
	case BiomeSwamp:
		return 0.03, 0.04, 0.06
	case BiomeDesert:
		return 0.17, 0.00, 0.008
	case BiomeHighlands:
		return 0.21, 0.05, 0.03
	default: // BiomePlains
		return 0.05, 0.03, 0.02
	}
}

// GenerateChunkObstacles sinh vật cản đá & cây xác định 100% cho chunk (cx, cz), khớp tuyệt đối với Rust WASM.
func GenerateChunkObstacles(cx, cz int64, cfg domain.WorldConfig) []RockObstacle {
	chunkSize := cfg.ChunkSize
	if chunkSize <= 0 {
		chunkSize = 64.0
	}
	cellSize := chunkSize / float64(chunkSubGrid)
	originX := float64(cx) * chunkSize
	originZ := float64(cz) * chunkSize
	chunkSeed := Hash2D(cx, cz, cfg.WorldSeed)

	obstacles := make([]RockObstacle, 0, 16)

	for gz := 0; gz < chunkSubGrid; gz++ {
		for gx := 0; gx < chunkSubGrid; gx++ {
			cellSeed := Hash2D(int64(gx), int64(gz), chunkSeed)
			jx := HashToFloat01(SplitMix64(cellSeed ^ 0x1111111111111111))
			jz := HashToFloat01(SplitMix64(cellSeed ^ 0x2222222222222222))
			x := originX + (float64(gx)+0.12+jx*0.76)*cellSize
			z := originZ + (float64(gz)+0.12+jz*0.76)*cellSize

			// Giữ vùng lõi spawn 16m quanh (0,0) thông thoáng
			if x*x+z*z < 16.0*16.0 {
				continue
			}

			biome := SampleBiomeSeeded(x, z, cfg.WorldSeed)
			rockProb, spruceProb, pineProb := biomePropProbs(biome.ID)
			roleRoll := HashToFloat01(SplitMix64(cellSeed ^ 0x3333333333333333))
			r1 := SplitMix64(cellSeed ^ 0x4444444444444444)
			r2 := SplitMix64(cellSeed ^ 0x5555555555555555)
			r3 := SplitMix64(cellSeed ^ 0x6666666666666666)
			r4 := SplitMix64(cellSeed ^ 0x7777777777777777)

			if roleRoll < rockProb {
				maxY := 24.0
				sizeBoost := 1.0
				if biome.ID == BiomeDesert {
					sizeBoost = 1.25
				} else if biome.ID == BiomeHighlands {
					maxY = 36.0
					sizeBoost = 1.18
				}
				hCenter := GetTerrainHeightSeeded(x, z, cfg.WorldSeed, cfg.WaterLevel)
				if hCenter < cfg.WaterLevel-0.10 || hCenter > maxY {
					continue
				}
				rx := (1.15 + HashToFloat01(r1)*2.15) * sizeBoost
				ry := (0.75 + HashToFloat01(r2)*2.25) * sizeBoost
				rz := (1.15 + HashToFloat01(r3)*2.20) * sizeBoost
				maxXZ := rx
				if rz > maxXZ {
					maxXZ = rz
				}
				fp := sampleChunkFootprint(x, z, maxXZ*0.65, cfg.WorldSeed, cfg.WaterLevel)
				if fp.hMax-fp.hMin > ry*0.55+0.25 {
					continue
				}
				baseY := fp.hMin
				if fp.hCenter-ry*0.32 > baseY {
					baseY = fp.hCenter - ry*0.32
				}
				baseY -= ry * 0.12
				topY := baseY + ry
				if topY-fp.hCenter < 0.35 {
					continue
				}
				obstacles = append(obstacles, RockObstacle{
					X:       x,
					Z:       z,
					Radius:  maxXZ * 0.86,
					BaseY:   baseY,
					TopY:    topY,
					GroundY: fp.hCenter,
					IsTree:  false,
				})
				continue
			}

			if roleRoll < rockProb+spruceProb {
				if biome.ID == BiomeSwamp {
					if IsUnderWaterSeeded(x, z, cfg.WorldSeed, cfg.WaterLevel) {
						continue
					}
				} else if IsNearWaterSeeded(x, z, cfg.WorldSeed, cfg.WaterLevel) {
					continue
				}
				s := spruceScales[int(r1%5)]
				fp := sampleChunkFootprint(x, z, s*0.6, cfg.WorldSeed, cfg.WaterLevel)
				maxY := 23.0
				if biome.ID == BiomeHighlands {
					maxY = 18.0
				}
				if fp.hCenter < cfg.WaterLevel+0.15 || fp.hCenter > maxY {
					continue
				}
				if fp.hMax-fp.hMin > 2.8+s*0.15 {
					continue
				}
				obstacles = validateAndAppendTreeTrunks(
					obstacles, x, z, s, maxY, 0.85, biome.ID == BiomeSwamp, cfg, r2, r3, r4, spruceTrunks,
				)
				continue
			}

			if roleRoll < rockProb+spruceProb+pineProb {
				if biome.ID == BiomeSwamp {
					if IsUnderWaterSeeded(x, z, cfg.WorldSeed, cfg.WaterLevel) {
						continue
					}
				} else if IsNearWaterSeeded(x, z, cfg.WorldSeed, cfg.WaterLevel) {
					continue
				}
				s := pineScales[int(r1%4)]
				fp := sampleChunkFootprint(x, z, s*0.18, cfg.WorldSeed, cfg.WaterLevel)
				maxY := 22.0
				if biome.ID == BiomeHighlands {
					maxY = 17.5
				}
				if fp.hCenter < cfg.WaterLevel+0.15 || fp.hCenter > maxY {
					continue
				}
				if fp.hMax-fp.hMin > 2.6+s*0.05 {
					continue
				}
				obstacles = validateAndAppendTreeTrunks(
					obstacles, x, z, s, maxY, 0.65, biome.ID == BiomeSwamp, cfg, r2, r3, r4, pineTrunks,
				)
				continue
			}

			broadleafProb := biomeBroadleafProb(biome.ID)
			if broadleafProb > 0 && roleRoll < rockProb+spruceProb+pineProb+broadleafProb {
				s := broadleafScales[int(r1%4)]
				minClearance := cfg.WaterLevel + 0.28
				if biome.ID == BiomeSwamp {
					minClearance = cfg.WaterLevel + 0.10
				}
				maxY := 22.0
				if biome.ID == BiomeHighlands {
					maxY = 17.5
				}
				h0 := GetTerrainHeightSeeded(x, z, cfg.WorldSeed, cfg.WaterLevel)
				h1 := GetTerrainHeightSeeded(x-1.2, z, cfg.WorldSeed, cfg.WaterLevel)
				h2 := GetTerrainHeightSeeded(x+1.2, z, cfg.WorldSeed, cfg.WaterLevel)
				h3 := GetTerrainHeightSeeded(x, z-1.2, cfg.WorldSeed, cfg.WaterLevel)
				h4 := GetTerrainHeightSeeded(x, z+1.2, cfg.WorldSeed, cfg.WaterLevel)
				hMin := math.Min(h0, math.Min(math.Min(h1, h2), math.Min(h3, h4)))
				hMax := math.Max(h0, math.Max(math.Max(h1, h2), math.Max(h3, h4)))
				if hMin < minClearance || h0 > maxY || hMax-hMin > 1.45 {
					continue
				}
				radius := math.Max(0.28, 0.095*s)
				obstacles = append(obstacles, RockObstacle{
					X:       x,
					Z:       z,
					Radius:  radius,
					BaseY:   hMin,
					TopY:    hMin + 15.0,
					GroundY: hMin,
					IsTree:  true,
				})
			}
		}
	}

	return obstacles
}
