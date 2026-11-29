package world

import "math"

const collisionGridDim = 30

type RockObstacle struct {
	X      float64
	Z      float64
	Radius float64
}

func (w *World) footprintRelief(x, z, r float64) float64 {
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
	return maxH - minH
}

func (w *World) buildRocks() []RockObstacle {
	count := w.Cfg.RockCount
	if count <= 0 {
		count = 140
	}
	rocks := make([]RockObstacle, 0, count*2)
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

		sx := 1.6 + float64(i%4)*1.35
		sy := 1.6 + float64(i%5)*1.15
		sz := 1.6 + float64(i%3)*1.45
		radius := math.Max(sx, sz) * 1.15
		if w.footprintRelief(x, z, radius*0.55) > sy*0.9+2.4 {
			continue
		}
		rocks = append(rocks, RockObstacle{X: x, Z: z, Radius: radius})
	}

	// Đồng bộ thân cây cổ thụ không đi xuyên qua được khớp với client_v2/wasm-core/src/foliage.rs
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
			solidMin: 2.0, trunkMult: 0.52,
		},
		{
			count: 95, minDist: 28.0, distSpan: 345.0, distStep: 23.7, phase: 0.85,
			minY: -14.0, maxY: 22.0, scales: []float64{3.2, 5.8, 9.4, 13.0},
			footprintMult: 0.18, maxReliefBase: 2.6, maxReliefScale: 0.05,
			solidMin: 8.0, trunkMult: 0.14,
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
			y := w.GetMeshTerrainHeight(x, z)
			if y < sp.minY || y > sp.maxY {
				continue
			}
			s := sp.scales[i%len(sp.scales)]
			if w.footprintRelief(x, z, s*sp.footprintMult) > sp.maxReliefBase+s*sp.maxReliefScale {
				continue
			}
			if s >= sp.solidMin {
				rocks = append(rocks, RockObstacle{X: x, Z: z, Radius: s * sp.trunkMult})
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

// ResolveObstacleCollision dùng Uniform Spatial Hash Grid O(1) thay vì duyệt toàn bộ slice w.Rocks.
func (w *World) ResolveObstacleCollision(x, z, entityRadius float64) (float64, float64) {
	if len(w.rockGrid) == 0 || w.rockGridDim == 0 {
		limit := w.Cfg.IslandLimit
		return clamp(x, -limit, limit), clamp(z, -limit, limit)
	}

	dim := w.rockGridDim
	maxIdx := dim - 1
	searchR := entityRadius + w.maxRockRadius
	gx0 := clampCell(x-searchR, w.rockGridLimit, w.rockGridInvCell, maxIdx)
	gx1 := clampCell(x+searchR, w.rockGridLimit, w.rockGridInvCell, maxIdx)
	gz0 := clampCell(z-searchR, w.rockGridLimit, w.rockGridInvCell, maxIdx)
	gz1 := clampCell(z+searchR, w.rockGridLimit, w.rockGridInvCell, maxIdx)

	var visited [16]uint64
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
				minDist := rock.Radius + entityRadius
				distSq := dx*dx + dz*dz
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

	limit := w.Cfg.IslandLimit
	return clamp(x, -limit, limit), clamp(z, -limit, limit)
}
