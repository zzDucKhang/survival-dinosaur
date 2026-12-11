package world

import "math"

type BiomeId uint8

const (
	BiomePlains     BiomeId = 0
	BiomePineForest BiomeId = 1
	BiomeSwamp      BiomeId = 2
	BiomeDesert     BiomeId = 3
	BiomeHighlands  BiomeId = 4
)

type BiomeSample struct {
	ID      BiomeId
	Weights [4]float32 // [Grass/Plains, Forest/Mud, Sand/Desert, Rock/Highlands]
	Color   [3]float32
}

type biomeEval struct {
	sample          BiomeSample
	continentalness float64
	rawWeights      [5]float64
}

var biomePalette = [5][3]float32{
	{0.48, 0.67, 0.38}, // Plains
	{0.32, 0.52, 0.33}, // PineForest
	{0.33, 0.43, 0.27}, // Swamp
	{0.82, 0.71, 0.46}, // Desert
	{0.52, 0.55, 0.58}, // Highlands
}

func evaluateBiome(x, z float64, seed uint64) biomeEval {
	distOrigin := math.Sqrt(x*x + z*z)
	rawC := Fbm2D(x*0.0012, z*0.0012, seed^0x243f6a8885a308d3, 3, 2.0, 0.5)
	t := Fbm2D(x*0.00095+19.7, z*0.00095-13.3, seed^0x13198a2e03707344, 3, 2.0, 0.5)
	m := Fbm2D(x*0.00105-29.1, z*0.00105+23.9, seed^0xa4093822299f31d0, 3, 2.0, 0.5)

	c := rawC
	if distOrigin < 200.0 {
		originBlend := 1.0 - Smoothstep(45.0, 200.0, distOrigin)
		safeC := Clamp(rawC, -0.06, 0.14)
		c = rawC*(1.0-originBlend) + safeC*originBlend
	}

	sHigh := Smoothstep(0.12, 0.32, c) * 1.85
	lowland := 1.0 - Smoothstep(0.14, 0.34, c)
	sSwamp := (1.0 - Smoothstep(-0.02, 0.16, c)) * Smoothstep(-0.04, 0.16, m) * lowland * 1.35
	sDesert := Smoothstep(-0.02, 0.18, t) * (1.0 - Smoothstep(-0.14, 0.08, m)) * lowland * 1.35
	sForest := (1.0 - Smoothstep(0.02, 0.24, t)) * Smoothstep(-0.12, 0.12, m) * lowland * 1.25

	tAbs := t
	if tAbs < 0.0 {
		tAbs = -tAbs
	}
	mAbs := m
	if mAbs < 0.0 {
		mAbs = -mAbs
	}
	sPlains := (0.32 + 0.36*(1.0-Clamp01(tAbs*1.5))*(1.0-Clamp01(mAbs*1.5))) * lowland

	raw := [5]float64{
		sPlains * sPlains,
		sForest * sForest,
		sSwamp * sSwamp,
		sDesert * sDesert,
		sHigh * sHigh,
	}
	sum := raw[0] + raw[1] + raw[2] + raw[3] + raw[4]
	var bw [5]float64
	if sum <= 1e-12 {
		bw[0] = 1.0
	} else {
		inv := 1.0 / sum
		for i := 0; i < 5; i++ {
			bw[i] = raw[i] * inv
		}
	}

	bestIdx := 0
	bestW := bw[0]
	for i := 1; i < 5; i++ {
		if bw[i] > bestW {
			bestW = bw[i]
			bestIdx = i
		}
	}

	w0 := float32(bw[0] + 0.30*bw[1])
	w1 := float32(0.70*bw[1] + bw[2])
	w2 := float32(bw[3])
	w3 := float32(bw[4])
	wSum := w0 + w1 + w2 + w3
	if wSum > 0.0 {
		invW := 1.0 / wSum
		w0 *= invW
		w1 *= invW
		w2 *= invW
		w3 *= invW
	} else {
		w0 = 1.0
	}

	var col [3]float32
	for i := 0; i < 5; i++ {
		wi := float32(bw[i])
		col[0] += biomePalette[i][0] * wi
		col[1] += biomePalette[i][1] * wi
		col[2] += biomePalette[i][2] * wi
	}

	return biomeEval{
		sample: BiomeSample{
			ID:      BiomeId(bestIdx),
			Weights: [4]float32{w0, w1, w2, w3},
			Color:   col,
		},
		continentalness: c,
		rawWeights:      bw,
	}
}

func SampleBiomeSeeded(x, z float64, seed uint64) BiomeSample {
	return evaluateBiome(x, z, seed).sample
}

// GetTerrainHeightSeeded sinh độ cao địa hình vô hạn đồng bộ tuyệt đối Go <-> Rust.
func GetTerrainHeightSeeded(x, z float64, seed uint64, waterLevel float64) float64 {
	ev := evaluateBiome(x, z, seed)
	c := ev.continentalness
	bw := ev.rawWeights
	distOrigin := math.Sqrt(x*x + z*z)

	seaBlend := 1.0 - Smoothstep(-0.42, -0.10, c)
	landRise := Smoothstep(-0.14, 0.25, c) * 7.5
	highRise := Smoothstep(0.18, 0.55, c) * 20.0
	contH := 0.9 - seaBlend*16.5 + landRise + highRise

	rNoise := Fbm2D(x*0.0016+7.1, z*0.0016-4.9, seed^0x517cc1b727220a95, 2, 2.0, 0.5)
	if rNoise < 0.0 {
		rNoise = -rNoise
	}
	riverFadeOrigin := Smoothstep(45.0, 90.0, distOrigin)
	riverFactor := (1.0 - Smoothstep(0.018, 0.082, rNoise)) * (1.0 - Smoothstep(0.14, 0.28, c)) * riverFadeOrigin
	if riverFactor > 0.0 {
		riverBed := waterLevel - 4.5
		if contH > riverBed {
			contH = contH*(1.0-riverFactor) + riverBed*riverFactor
		}
	}

	detail := Fbm2D(x*0.014, z*0.014, seed^0x9b05688c2b3e6c1f, 3, 2.0, 0.5)
	micro := Noise2D(x*0.045, z*0.045, seed^0x1f83d9abfb41bd6b)
	ridge := Ridged2D(x*0.0085, z*0.0085, seed^0x5be0cd19137e2179, 3, 2.0, 0.5)

	relief := bw[0]*(detail*1.6+micro*0.25) +
		bw[1]*(detail*4.8+ridge*3.2+micro*0.45) +
		bw[2]*(detail*1.35+micro*0.35) +
		bw[3]*(detail*3.8+ridge*4.5+micro*0.30) +
		bw[4]*(detail*6.0+ridge*24.0+micro*0.80)

	swampWeight := bw[2]
	baseH := contH*(1.0-swampWeight*0.60) + (waterLevel+0.15)*swampWeight*0.60
	dampen := 0.50 + 0.50*Smoothstep(-2.0, 0.5, baseH)
	h := baseH + relief*dampen*(1.0-riverFactor*0.75)

	if distOrigin < 45.0 {
		tSpawn := Clamp01(distOrigin / 45.0)
		sSpawn := tSpawn * tSpawn * (3.0 - 2.0*tSpawn)
		h = 0.8*(1.0-sSpawn) + h*sSpawn
	}

	return h
}

func IsUnderWaterSeeded(x, z float64, seed uint64, waterLevel float64) bool {
	return GetTerrainHeightSeeded(x, z, seed, waterLevel) < waterLevel-0.05
}

func IsNearWaterSeeded(x, z float64, seed uint64, waterLevel float64) bool {
	return GetTerrainHeightSeeded(x, z, seed, waterLevel) < waterLevel ||
		GetTerrainHeightSeeded(x+5.0, z, seed, waterLevel) < waterLevel ||
		GetTerrainHeightSeeded(x-5.0, z, seed, waterLevel) < waterLevel ||
		GetTerrainHeightSeeded(x, z+5.0, seed, waterLevel) < waterLevel ||
		GetTerrainHeightSeeded(x, z-5.0, seed, waterLevel) < waterLevel
}
