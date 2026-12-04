package world

import "math"

const invTwoPow53 = 1.0 / 9007199254740992.0
const sqrt2 = 1.4142135623730951

// Bảng 16 vector gradient đơn vị cố định (float64) để đảm bảo đồng bộ tuyệt đối 100% giữa Go và Rust.
var grad2Table = [16][2]float64{
	{1.0, 0.0},
	{0.9238795325112867, 0.3826834323650898},
	{0.7071067811865476, 0.7071067811865476},
	{0.3826834323650898, 0.9238795325112867},
	{0.0, 1.0},
	{-0.3826834323650898, 0.9238795323650897},
	{-0.7071067811865476, 0.7071067811865476},
	{-0.9238795325112867, 0.3826834323650898},
	{-1.0, 0.0},
	{-0.9238795325112867, -0.3826834323650898},
	{-0.7071067811865476, -0.7071067811865476},
	{-0.3826834323650898, -0.9238795323650897},
	{0.0, -1.0},
	{0.3826834323650898, -0.9238795323650897},
	{0.7071067811865476, -0.7071067811865476},
	{0.9238795325112867, -0.3826834323650898},
}

func Clamp(v, minV, maxV float64) float64 {
	if v < minV {
		return minV
	}
	if v > maxV {
		return maxV
	}
	return v
}

func Clamp01(v float64) float64 {
	return Clamp(v, 0.0, 1.0)
}

func Smoothstep(edge0, edge1, x float64) float64 {
	if edge1 <= edge0 {
		if x < edge0 {
			return 0.0
		}
		return 1.0
	}
	t := Clamp01((x - edge0) / (edge1 - edge0))
	return t * t * (3.0 - 2.0*t)
}

// SplitMix64 trộn bit xác định chuẩn 64-bit giống hệt Rust.
func SplitMix64(z uint64) uint64 {
	z = (z ^ (z >> 30)) * 0xbf58476d1ce4e5b9
	z = (z ^ (z >> 27)) * 0x94d049bb133111eb
	return z ^ (z >> 31)
}

// Hash2D băm tọa độ nguyên (cả âm và dương lớn) + seed thành uint64 xác định.
func Hash2D(ix, iz int64, seed uint64) uint64 {
	h := seed ^ 0x9e3779b97f4a7c15
	h = SplitMix64(h ^ uint64(ix)*0x9e3779b97f4a7c15)
	h = SplitMix64(h ^ uint64(iz)*0xc2b2ae3d27d4eb4f)
	return SplitMix64(h)
}

func HashToFloat01(h uint64) float64 {
	return float64(h>>11) * invTwoPow53
}

func Hash2DFloat01(ix, iz int64, seed uint64) float64 {
	return HashToFloat01(Hash2D(ix, iz, seed))
}

func gradDot(ix, iz int64, dx, dz float64, seed uint64) float64 {
	g := grad2Table[Hash2D(ix, iz, seed)&15]
	return g[0]*dx + g[1]*dz
}

// Noise2D tính Gradient Noise 2D nội suy Quintic chuẩn IEEE-754.
func Noise2D(x, z float64, seed uint64) float64 {
	fx := math.Floor(x)
	fz := math.Floor(z)
	ix := int64(fx)
	iz := int64(fz)
	tx := x - fx
	tz := z - fz

	u := tx * tx * tx * (tx*(tx*6.0-15.0) + 10.0)
	v := tz * tz * tz * (tz*(tz*6.0-15.0) + 10.0)

	n00 := gradDot(ix, iz, tx, tz, seed)
	n10 := gradDot(ix+1, iz, tx-1.0, tz, seed)
	n01 := gradDot(ix, iz+1, tx, tz-1.0, seed)
	n11 := gradDot(ix+1, iz+1, tx-1.0, tz-1.0, seed)

	nx0 := n00 + u*(n10-n00)
	nx1 := n01 + u*(n11-n01)
	return (nx0 + v*(nx1-nx0)) * sqrt2
}

// Fbm2D tính Fractal Brownian Motion chuẩn hóa trong [-1, 1].
func Fbm2D(x, z float64, seed uint64, octaves int, lacunarity, gain float64) float64 {
	sum := 0.0
	amp := 1.0
	freq := 1.0
	norm := 0.0
	for i := 0; i < octaves; i++ {
		octSeed := seed + uint64(i)*0x9e3779b97f4a7c15
		sum += Noise2D(x*freq, z*freq, octSeed) * amp
		norm += amp
		amp *= gain
		freq *= lacunarity
	}
	if norm <= 0.0 {
		return 0.0
	}
	return sum / norm
}

// Ridged2D tính Ridged Multifractal Noise tạo sống núi sắc nét trong [0, 1].
func Ridged2D(x, z float64, seed uint64, octaves int, lacunarity, gain float64) float64 {
	sum := 0.0
	amp := 0.5
	freq := 1.0
	weight := 1.0
	norm := 0.0
	for i := 0; i < octaves; i++ {
		octSeed := seed + uint64(i)*0xbf58476d1ce4e5b9
		n := Noise2D(x*freq, z*freq, octSeed)
		if n < 0.0 {
			n = -n
		}
		signal := 1.0 - n
		if signal < 0.0 {
			signal = 0.0
		}
		signal = signal * signal * weight
		weight = Clamp01(signal * 1.8)
		sum += signal * amp
		norm += amp
		amp *= gain
		freq *= lacunarity
	}
	if norm <= 0.0 {
		return 0.0
	}
	return Clamp01(sum / norm)
}
