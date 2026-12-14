package world

import (
	"container/list"
	"math"
	"sync"
	"sync/atomic"
)

const defaultChunkCacheCap = 512

type ChunkCoord struct {
	CX int64
	CZ int64
}

type chunkCacheEntry struct {
	key       ChunkCoord
	obstacles []RockObstacle
}

type chunkLRUCache struct {
	mu    sync.RWMutex
	cap   int
	items map[ChunkCoord]*list.Element
	order *list.List
	hits  atomic.Uint64
}

func newChunkLRUCache(capacity int) *chunkLRUCache {
	if capacity < 1 {
		capacity = defaultChunkCacheCap
	}
	return &chunkLRUCache{
		cap:   capacity,
		items: make(map[ChunkCoord]*list.Element, capacity),
		order: list.New(),
	}
}

func (c *chunkLRUCache) len() int {
	c.mu.RLock()
	defer c.mu.RUnlock()
	return len(c.items)
}

func (c *chunkLRUCache) getOrBuild(key ChunkCoord, buildFn func() []RockObstacle) []RockObstacle {
	c.mu.RLock()
	if elem, ok := c.items[key]; ok {
		obs := elem.Value.(*chunkCacheEntry).obstacles
		needPromote := len(c.items) >= (c.cap*3)/4 && elem != c.order.Front() && (c.hits.Add(1)&31) == 0
		c.mu.RUnlock()
		if !needPromote {
			return obs
		}
		c.mu.Lock()
		if elem2, ok2 := c.items[key]; ok2 {
			c.order.MoveToFront(elem2)
			obs = elem2.Value.(*chunkCacheEntry).obstacles
			c.mu.Unlock()
			return obs
		}
		c.mu.Unlock()
	} else {
		c.mu.RUnlock()
	}

	built := buildFn()

	c.mu.Lock()
	defer c.mu.Unlock()
	if elem, ok := c.items[key]; ok {
		c.order.MoveToFront(elem)
		return elem.Value.(*chunkCacheEntry).obstacles
	}

	entry := &chunkCacheEntry{key: key, obstacles: built}
	elem := c.order.PushFront(entry)
	c.items[key] = elem
	if c.order.Len() > c.cap {
		tail := c.order.Back()
		if tail != nil {
			evicted := c.order.Remove(tail).(*chunkCacheEntry)
			delete(c.items, evicted.key)
		}
	}
	return built
}

func (w *World) getChunkObstacles(cx, cz int64) []RockObstacle {
	key := ChunkCoord{CX: cx, CZ: cz}
	return w.chunkCache.getOrBuild(key, func() []RockObstacle {
		return GenerateChunkObstacles(cx, cz, w.Cfg)
	})
}

func (w *World) ResolveObstacleCollision(x, z, entityRadius float64) (float64, float64) {
	rx, rz, _ := w.ResolveObstacleCollision3D(x, z, entityRadius, 0.0)
	return rx, rz
}

// ResolveObstacleCollision3D tra cứu tối đa 3x3 chunk từ LRU cache và hỗ trợ bước lên vòm đá <= stepHeight.
func (w *World) ResolveObstacleCollision3D(x, z, entityRadius, stepHeight float64) (float64, float64, float64) {
	limit := w.worldClampLimit()
	cs := w.chunkSize()
	cx := int64(math.Floor(x / cs))
	cz := int64(math.Floor(z / cs))

	baseGround := w.GetEntityGroundHeight(x, z)
	supportY := math.Inf(-1)

	var grid [9][]RockObstacle
	idx := 0
	for dz := int64(-1); dz <= 1; dz++ {
		for dx := int64(-1); dx <= 1; dx++ {
			grid[idx] = w.getChunkObstacles(cx+dx, cz+dz)
			idx++
		}
	}

	for pass := 0; pass < 3; pass++ {
		for _, obstacles := range grid {
			for i := range obstacles {
				rock := &obstacles[i]
				if rock.IsTree && rock.Radius <= 0.55 && rock.Radius < entityRadius*0.55 {
					continue
				}
				odx := x - rock.X
				odz := z - rock.Z
				distSq := odx*odx + odz*odz

				if !rock.IsTree && stepHeight > 0 {
					protrusion := math.Max(0.0, rock.TopY-math.Max(baseGround, rock.GroundY))
					if protrusion <= stepHeight {
						if pass == 0 {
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
						}
						continue
					}
				}

				minDist := rock.Radius + entityRadius
				if distSq < minDist*minDist {
					if distSq < 0.000001 {
						x += minDist
					} else {
						dist := math.Sqrt(distSq)
						push := minDist - dist
						x += (odx / dist) * push
						z += (odz / dist) * push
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
