package store

import "math"

// CellKey packs 2D integer grid coordinates into a single int64 map key with zero heap allocations.
func CellKey(cx, cz int32) int64 {
	return (int64(cx) << 32) | int64(uint32(cz))
}

// SpatialGrid indexes items into uniform 2D cells and reuses slice backing storage across ticks.
type SpatialGrid[T any] struct {
	cellSize    float64
	invCellSize float64
	cells       map[int64][]T
	activeKeys  []int64
}

func NewSpatialGrid[T any](cellSize float64, initialCap int) *SpatialGrid[T] {
	if cellSize <= 1 {
		cellSize = 128
	}
	if initialCap < 16 {
		initialCap = 16
	}
	return &SpatialGrid[T]{
		cellSize:    cellSize,
		invCellSize: 1.0 / cellSize,
		cells:       make(map[int64][]T, initialCap),
		activeKeys:  make([]int64, 0, initialCap),
	}
}

func (g *SpatialGrid[T]) Reset() {
	for _, k := range g.activeKeys {
		g.cells[k] = g.cells[k][:0]
	}
	g.activeKeys = g.activeKeys[:0]
}

func (g *SpatialGrid[T]) Insert(x, z float64, item T) {
	cx := int32(math.Floor(x * g.invCellSize))
	cz := int32(math.Floor(z * g.invCellSize))
	k := CellKey(cx, cz)
	bucket, exists := g.cells[k]
	if len(bucket) == 0 {
		g.activeKeys = append(g.activeKeys, k)
	}
	if !exists {
		bucket = make([]T, 0, 4)
	}
	g.cells[k] = append(bucket, item)
}

func (g *SpatialGrid[T]) QueryRadius(x, z, radius float64, fn func(T)) {
	minCX := int32(math.Floor((x - radius) * g.invCellSize))
	maxCX := int32(math.Floor((x + radius) * g.invCellSize))
	minCZ := int32(math.Floor((z - radius) * g.invCellSize))
	maxCZ := int32(math.Floor((z + radius) * g.invCellSize))

	for cz := minCZ; cz <= maxCZ; cz++ {
		for cx := minCX; cx <= maxCX; cx++ {
			bucket := g.cells[CellKey(cx, cz)]
			for _, item := range bucket {
				fn(item)
			}
		}
	}
}
