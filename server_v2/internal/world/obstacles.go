package world

import "math"

const collisionGridDim = 30

type RockObstacle struct {
	X      float64
	Z      float64
	Radius float64
	BaseY  float64
	TopY   float64
	IsTree bool
}

type footprintSample struct {
	hCenter float64
	hMin    float64
	hMax    float64
}

func (w *World) sampleFootprint(x, z, r float64) footprintSample {
	if r < 0.6 {
		r = 0.6
	}
	hc := w.GetMeshTerrainHeight(x, z)
	hl := w.GetMeshTerrainHeight(x-r, z)
	hr := w.GetMeshTerrainHeight(x+r, z)
	hd := w.GetMeshTerrainHeight(x, z-r)
	hu := w.GetMeshTerrainHeight(x, z+r)
	minH := math.Min(hc, math.Min(math.Min(hl, hr), math.Min(hd, hu)))
	maxH := math.Max(hc, math.Max(math.Max(hl, hr), math.Max(hd, hu)))
	return footprintSample{hCenter: hc, hMin: minH, hMax: maxH}
}

func (w *World) buildRocks() []RockObstacle {
	count := w.Cfg.RockCount
	if count <= 0 {
		count = 140
	}
	rocks := make([]RockObstacle, 0, count*2)

	// 1. 140 tảng đá chuẩn hóa 1:1 khớp 100% với client_v2/wasm-core/src/foliage.rs
	for i := 0; i < count; i++ {
		angle := float64(i)*2.3999632 + float64(i%5)*0.11
		dist := 30.0 + math.Mod(float64(i)*19.37, 360.0)
		x := math.Cos(angle) * dist
		z := math.Sin(angle) * dist
		if math.Hypot(x-w.Cfg.OasisX, z-w.Cfg.OasisZ) < w.Cfg.OasisRadius+10.0 {
			continue
		}
		if math.Hypot(x-w.Cfg.HighlandLakeX, z-w.Cfg.HighlandLakeZ) < w.Cfg.HighlandLakeRadius+10.0 {
			continue
		}
		if w.GetMeshTerrainHeight(x, z) > 24.0 {
			continue
		}

		rx := 1.15 + float64(i%4)*0.72
		ry := 0.75 + float64(i%5)*0.58
		rz := 1.15 + float64(i%3)*0.78
		maxXZ := math.Max(rx, rz)

		fp := w.sampleFootprint(x, z, maxXZ*0.65)
		if fp.hMax-fp.hMin > ry*0.55+0.25 {
			continue
		}

		baseY := math.Max(fp.hMin, fp.hCenter-ry*0.32) - ry*0.12
		topY := baseY + ry
		if topY-fp.hCenter < 0.35 {
			continue
		}

		rocks = append(rocks, RockObstacle{
			X:      x,
			Z:      z,
			Radius: maxXZ * 0.86,
			BaseY:  baseY,
			TopY:   topY,
			IsTree: false,
		})
	}

	// 2. Đồng bộ thân cây cổ thụ khớp với client_v2/wasm-core/src/foliage.rs
	type treeSpec struct {
		count          int
		minDist        float64
		distSpan       float64
		distStep       float64
		phase          float64
		minY           float64
		maxY           float64
		scales         []float64
		footprintMult  float64
		maxReliefBase  float64
		maxReliefScale float64
		solidMin       float64
		trunkMult      float64
	}
	treeSpecs := []treeSpec{
		{
			count: 135, minDist: 34.0, distSpan: 355.0, distStep: 27.3, phase: 0.0,
			minY: -14.0, maxY: 23.0, scales: []float64{0.95, 1.45, 2.25, 3.20, 4.25},
			footprintMult: 0.6, maxReliefBase: 2.8, maxReliefScale: 0.15,
			solidMin: 2.0, trunkMult: 0.34,
		},
		{
			count: 95, minDist: 28.0, distSpan: 345.0, distStep: 23.7, phase: 0.85,
			minY: -14.0, maxY: 22.0, scales: []float64{3.2, 5.8, 9.4, 13.0},
			footprintMult: 0.18, maxReliefBase: 2.6, maxReliefScale: 0.05,
			solidMin: 8.0, trunkMult: 0.12,
		},
	}
	for _, sp := range treeSpecs {
		for i := 0; i < sp.count; i++ {
			fi := float64(i)
			angle := fi*2.3999632 + sp.phase + float64(i%7)*0.13
			dist := sp.minDist + math.Mod(fi*sp.distStep, sp.distSpan)
			x := math.Cos(angle) * dist
			z := math.Sin(angle) * dist
			if w.IsNearWater(x, z) {
				continue
			}
			s := sp.scales[i%len(sp.scales)]
			fp := w.sampleFootprint(x, z, s*sp.footprintMult)
			if fp.hCenter < sp.minY || fp.hCenter > sp.maxY {
				continue
			}
			if fp.hMax-fp.hMin > sp.maxReliefBase+s*sp.maxReliefScale {
				continue
			}
			if s >= sp.solidMin {
				rocks = append(rocks, RockObstacle{
					X:      x,
					Z:      z,
					Radius: s * sp.trunkMult,
					BaseY:  fp.hMin,
					TopY:   fp.hMin + 25.0,
					IsTree: true,
				})
			}
		}
	}
	return rocks
}

func clampCell(v float64, limit, invCell float64, maxIdx int) int {
	c := int(math.Floor((v + limit) * invCell))
	if c < 0 {
		return 0
	}
	if c > maxIdx {
		return maxIdx
	}
	return c
}

func (w *World) buildRockGrid() {
	dim := collisionGridDim
	limit := w.Cfg.IslandLimit
	if limit <= 0 {
		limit = 450.0
	}
	invCell := float64(dim) / (2.0 * limit)
	maxIdx := dim - 1
	cells := make([][]uint16, dim*dim)
	maxR := 0.0
	for idx, rock := range w.Rocks {
		if rock.Radius > maxR {
			maxR = rock.Radius
		}
		gx0 := clampCell(rock.X-rock.Radius, limit, invCell, maxIdx)
		gx1 := clampCell(rock.X+rock.Radius, limit, invCell, maxIdx)
		gz0 := clampCell(rock.Z-rock.Radius, limit, invCell, maxIdx)
		gz1 := clampCell(rock.Z+rock.Radius, limit, invCell, maxIdx)
		idx16 := uint16(idx)
		for gz := gz0; gz <= gz1; gz++ {
			rowOff := gz * dim
			for gx := gx0; gx <= gx1; gx++ {
				cells[rowOff+gx] = append(cells[rowOff+gx], idx16)
			}
		}
	}
	w.rockGrid = cells
	w.rockGridDim = dim
	w.rockGridLimit = limit
	w.rockGridInvCell = invCell
	w.maxRockRadius = maxR
}

func (w *World) ResolveObstacleCollision(x, z, entityRadius float64) (float64, float64) {
	rx, rz, _ := w.ResolveObstacleCollision3D(x, z, entityRadius, 0.0)
	return rx, rz
}

// ResolveObstacleCollision3D dùng Spatial Hash Grid O(1) + cho phép bước lên vòm đá khi độ nhô <= stepHeight.
func (w *World) ResolveObstacleCollision3D(x, z, entityRadius, stepHeight float64) (float64, float64, float64) {
	limit := w.Cfg.IslandLimit
	if len(w.rockGrid) == 0 || w.rockGridDim == 0 {
		rx := clamp(x, -limit, limit)
		rz := clamp(z, -limit, limit)
		return rx, rz, w.GetEntityGroundHeight(rx, rz)
	}

	baseGround := w.GetEntityGroundHeight(x, z)
	dim := w.rockGridDim
	maxIdx := dim - 1
	searchR := entityRadius + w.maxRockRadius
	gx0 := clampCell(x-searchR, w.rockGridLimit, w.rockGridInvCell, maxIdx)
	gx1 := clampCell(x+searchR, w.rockGridLimit, w.rockGridInvCell, maxIdx)
	gz0 := clampCell(z-searchR, w.rockGridLimit, w.rockGridInvCell, maxIdx)
	gz1 := clampCell(z+searchR, w.rockGridLimit, w.rockGridInvCell, maxIdx)

	var visited [16]uint64
	supportY := math.Inf(-1)

	for gz := gz0; gz <= gz1; gz++ {
		rowOff := gz * dim
		for gx := gx0; gx <= gx1; gx++ {
			for _, idx16 := range w.rockGrid[rowOff+gx] {
				idx := int(idx16)
				if idx < 1024 {
					word := idx >> 6
					mask := uint64(1) << (idx & 63)
					if (visited[word] & mask) != 0 {
						continue
					}
					visited[word] |= mask
				}
				rock := &w.Rocks[idx]
				dx := x - rock.X
				dz := z - rock.Z
				distSq := dx*dx + dz*dz
				protrusion := math.Max(0.0, rock.TopY-baseGround)

				if !rock.IsTree && stepHeight > 0 && protrusion <= stepHeight {
					walkR := rock.Radius + entityRadius*0.35
					walkRSq := walkR * walkR
					if distSq < walkRSq {
						t := clamp(1.0-distSq/walkRSq, 0.0, 1.0)
						rockH := math.Max(0.0, rock.TopY-rock.BaseY)
						surfaceY := rock.BaseY + rockH*math.Sqrt(t)
						if surfaceY > supportY {
							supportY = surfaceY
						}
					}
					continue
				}

				minDist := rock.Radius + entityRadius
				if distSq < minDist*minDist {
					if distSq < 0.000001 {
						x += minDist
					} else {
						dist := math.Sqrt(distSq)
						push := minDist - dist
						x += (dx / dist) * push
						z += (dz / dist) * push
					}
				}
			}
		}
	}

	rx := clamp(x, -limit, limit)
	rz := clamp(z, -limit, limit)
	finalY := math.Max(w.GetEntityGroundHeight(rx, rz), supportY)
	return rx, rz, finalY
}