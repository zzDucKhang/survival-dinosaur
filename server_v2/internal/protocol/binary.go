package protocol

import (
	"bytes"
	"encoding/binary"
	"math"
	"strings"

	"dino-server-v2/internal/domain"
)

const (
	BinOpcodeMove byte = 0x01
	BinOpcodeSync byte = 0x02

	BinSyncFlagHasAux      byte = 1 << 0
	BinSyncFlagHasMappings byte = 1 << 1
)

var animToIDMap = map[string]uint8{
	"idle":    0,
	"walk":    1,
	"run":     2,
	"bite":    3,
	"special": 4,
	"roar":    5,
	"tail":    6,
	"rest":    7,
	"eat":     8,
	"drink":   9,
	"hit":     10,
	"death":   11,
	"swim":    12,
}

var idToAnimArr = [...]string{
	"idle",
	"walk",
	"run",
	"bite",
	"special",
	"roar",
	"tail",
	"rest",
	"eat",
	"drink",
	"hit",
	"death",
	"swim",
}

func AnimToID(anim string) uint8 {
	if id, ok := animToIDMap[anim]; ok {
		return id
	}
	return 0
}

func IDToAnim(id uint8) string {
	if int(id) < len(idToAnimArr) {
		return idToAnimArr[id]
	}
	return "idle"
}

func WeatherToID(w string) uint8 {
	switch w {
	case domain.WeatherRain:
		return 1
	case domain.WeatherFog:
		return 2
	case domain.WeatherStorm:
		return 3
	default:
		return 0
	}
}

func DietToID(d string) uint8 {
	switch d {
	case "carnivore":
		return 1
	case "omnivore":
		return 2
	default:
		return 0
	}
}

func DecodeBinaryMove(raw []byte) (MovePayload, bool) {
	if len(raw) < 19 || raw[0] != BinOpcodeMove {
		return MovePayload{}, false
	}
	x := float64(math.Float32frombits(binary.LittleEndian.Uint32(raw[1:5])))
	y := float64(math.Float32frombits(binary.LittleEndian.Uint32(raw[5:9])))
	z := float64(math.Float32frombits(binary.LittleEndian.Uint32(raw[9:13])))
	rot := float64(math.Float32frombits(binary.LittleEndian.Uint32(raw[13:17])))
	anim := IDToAnim(raw[17])
	isFlying := (raw[18] & 0x01) != 0
	return MovePayload{
		X:         x,
		Y:         y,
		Z:         z,
		Rotation:  rot,
		AnimState: anim,
		IsFlying:  isFlying,
	}, true
}

func writeShortString(buf *bytes.Buffer, s string) {
	if len(s) > 255 {
		s = s[:255]
	}
	buf.WriteByte(byte(len(s)))
	buf.WriteString(s)
}

func clampUint16(v int) uint16 {
	if v <= 0 {
		return 0
	}
	if v >= 65535 {
		return 65535
	}
	return uint16(v)
}

// EncodeBinarySync đóng gói bản tin SYNC nhị phân Little-Endian vào buf (header + mappings + 26B/entity + optional aux JSON).
func EncodeBinarySync(
	buf *bytes.Buffer,
	worldTime float64,
	weather string,
	entities []*domain.Entity,
	newMeta []*domain.Entity,
	aux *OutboundMessage,
) error {
	var flags byte
	if aux != nil {
		flags |= BinSyncFlagHasAux
	}
	if len(newMeta) > 0 {
		flags |= BinSyncFlagHasMappings
	}

	var hdr [9]byte
	hdr[0] = BinOpcodeSync
	hdr[1] = flags
	binary.LittleEndian.PutUint32(hdr[2:6], math.Float32bits(float32(worldTime)))
	hdr[6] = WeatherToID(weather)
	entCount := len(entities)
	if entCount > 65535 {
		entCount = 65535
	}
	binary.LittleEndian.PutUint16(hdr[7:9], uint16(entCount))
	buf.Write(hdr[:])

	if flags&BinSyncFlagHasMappings != 0 {
		metaCount := len(newMeta)
		if metaCount > 65535 {
			metaCount = 65535
		}
		var u16 [2]byte
		binary.LittleEndian.PutUint16(u16[:], uint16(metaCount))
		buf.Write(u16[:])
		var u32 [4]byte
		for i := 0; i < metaCount; i++ {
			e := newMeta[i]
			binary.LittleEndian.PutUint32(u32[:], e.ShortID)
			buf.Write(u32[:])
			writeShortString(buf, e.ID)
			writeShortString(buf, e.Name)
			writeShortString(buf, e.Model)
			buf.WriteByte(DietToID(e.Diet))
			writeShortString(buf, e.SkinID)
			mutStr := ""
			if len(e.Mutations) > 0 {
				mutStr = strings.Join(e.Mutations, ",")
			}
			writeShortString(buf, mutStr)
		}
	}

	const twoPi = 2.0 * math.Pi
	var rec [26]byte
	for i := 0; i < entCount; i++ {
		e := entities[i]
		binary.LittleEndian.PutUint32(rec[0:4], e.ShortID)
		binary.LittleEndian.PutUint32(rec[4:8], math.Float32bits(float32(e.X)))
		binary.LittleEndian.PutUint32(rec[8:12], math.Float32bits(float32(e.Y)))
		binary.LittleEndian.PutUint32(rec[12:16], math.Float32bits(float32(e.Z)))

		rot := math.Mod(e.Rotation, twoPi)
		if rot < 0 {
			rot += twoPi
		}
		qRot := uint16(math.Round((rot / twoPi) * 65535.0))
		binary.LittleEndian.PutUint16(rec[16:18], qRot)
		binary.LittleEndian.PutUint16(rec[18:20], clampUint16(e.HP))
		binary.LittleEndian.PutUint16(rec[20:22], clampUint16(e.MaxHP))

		g := e.Growth * 1000.0
		if g < 0 {
			g = 0
		} else if g > 65535 {
			g = 65535
		}
		binary.LittleEndian.PutUint16(rec[22:24], uint16(g))
		rec[24] = AnimToID(e.AnimState)

		var ef byte
		if e.IsAI {
			ef |= 1 << 0
		}
		if e.IsDead {
			ef |= 1 << 1
		}
		if e.IsFlying {
			ef |= 1 << 2
		}
		if e.IsResting {
			ef |= 1 << 3
		}
		if e.IsCrouching {
			ef |= 1 << 4
		}
		if e.HoldingBuildMat {
			ef |= 1 << 5
		}
		if e.IsBoss {
			ef |= 1 << 6
		}
		rec[25] = ef
		buf.Write(rec[:])
	}

	if aux != nil {
		lenOffset := buf.Len()
		var zeroLen [4]byte
		buf.Write(zeroLen[:])
		jsonStart := buf.Len()
		if err := EncodeOutboundMessage(buf, *aux); err != nil {
			return err
		}
		raw := buf.Bytes()
		if len(raw) > jsonStart && raw[len(raw)-1] == '\n' {
			buf.Truncate(len(raw) - 1)
		}
		jsonLen := uint32(buf.Len() - jsonStart)
		binary.LittleEndian.PutUint32(buf.Bytes()[lenOffset:lenOffset+4], jsonLen)
	}
	return nil
}
