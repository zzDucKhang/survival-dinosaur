package protocol

import (
	"encoding/json"
	"math"

	"dino-server-v2/internal/domain"
)

func round2(v float64) float64 { return math.Round(v*100) / 100 }
func round3(v float64) float64 { return math.Round(v*1000) / 1000 }

func EntityToDTO(src *domain.Entity) *PlayerDTO {
	return &PlayerDTO{
		ID:              src.ID,
		Name:            src.Name,
		Model:           src.Model,
		Diet:            src.Diet,
		X:               round2(src.X),
		Y:               round2(src.Y),
		Z:               round2(src.Z),
		Rotation:        round3(src.Rotation),
		AnimState:       src.AnimState,
		HP:              src.HP,
		MaxHP:           src.MaxHP,
		Hunger:          round2(src.Hunger),
		Thirst:          round2(src.Thirst),
		Growth:          round3(src.Growth),
		BleedTimer:      round2(src.BleedTimer),
		BoneBreakTimer:  round2(src.BoneBreakTimer),
		SpecialCDLeft:   round2(src.SpecialCDLeft),
		Kills:           src.Kills,
		KillStreak:      src.KillStreak,
		BountyDNA:       src.BountyDNA,
		IsStealthed:     src.IsStealthed,
		AmbushReady:     src.AmbushReady,
		AmbushCDLeft:    round2(src.AmbushCDLeft),
		RelicBuffLeft:   round2(src.RelicBuffLeft),
		IsResting:       src.IsResting,
		RestUnlockLeft:  src.RestUnlockLeft,
		CombatTimerLeft: src.CombatTimerLeft,
		RegenRate:       src.RegenRate,
		IsCrouching:     src.IsCrouching,
		CanFly:          src.CanFly,
		IsFlying:        src.IsFlying,
		PackID:          src.PackID,
		PackInviteFrom:  src.PackInviteFrom,
		PackInviteName:  src.PackInviteName,
		RespawnSeq:      src.RespawnSeq,
		LastKilledBy:    src.LastKilledBy,
		IsDead:             src.IsDead,
		IsAI:               src.IsAI,
		AIState:            src.AI.State,
		Level:              src.Level,
		XpPct:              round2(src.XpPct),
		AgePct:             round2(src.AgePct),
		Generation:         src.Generation,
		Mutations:          append([]string(nil), src.Mutations...),
		Traits:             append([]domain.TraitSlot(nil), src.Traits...),
		DualMods:           append([]string(nil), src.DualMods...),
		PendingDualChoices: append([]domain.DualModChoice(nil), src.PendingDualChoices...),
		GenePoints:         src.GenePoints,
		SafeLogProgress:    round2(src.SafeLogProgress),
		HoldingBuildMat:    src.HoldingBuildMat,
		CarryingKind:       src.CarryingKind,
		SkinID:             src.SkinID,
	}
}

// RemoteEntityToDTO chỉ đóng gói các trường cần thiết để render và theo dõi entity từ xa, giảm băng thông khi có hàng trăm user.
func RemoteEntityToDTO(src *domain.Entity) *PlayerDTO {
	return &PlayerDTO{
		ID:             src.ID,
		Name:           src.Name,
		Model:          src.Model,
		Diet:           src.Diet,
		X:              round2(src.X),
		Y:              round2(src.Y),
		Z:              round2(src.Z),
		Rotation:       round3(src.Rotation),
		AnimState:      src.AnimState,
		HP:             src.HP,
		MaxHP:          src.MaxHP,
		Growth:         round3(src.Growth),
		BleedTimer:     round2(src.BleedTimer),
		BoneBreakTimer: round2(src.BoneBreakTimer),
		Kills:          src.Kills,
		BountyDNA:      src.BountyDNA,
		IsStealthed:    src.IsStealthed,
		IsResting:      src.IsResting,
		IsCrouching:    src.IsCrouching,
		CanFly:         src.CanFly,
		IsFlying:       src.IsFlying,
		PackID:         src.PackID,
		IsDead:         src.IsDead,
		IsAI:           src.IsAI,
		AIState:        src.AI.State,
		Mutations:      append([]string(nil), src.Mutations...),
		CarryingKind:   src.CarryingKind,
		SkinID:         src.SkinID,
	}
}

// BuildRosterJSON tuần tự hóa danh sách người chơi online một lần duy nhất cho cả tick.
func BuildRosterJSON(entities map[string]*domain.Entity) json.RawMessage {
	entries := make([]RosterEntryDTO, 0, 32)
	for _, e := range entities {
		if e.IsAI {
			continue
		}
		entries = append(entries, RosterEntryDTO{
			ID:        e.ID,
			Name:      e.Name,
			Model:     e.Model,
			Diet:      e.Diet,
			Growth:    round3(e.Growth),
			HP:        e.HP,
			MaxHP:     e.MaxHP,
			Kills:     e.Kills,
			IsResting: e.IsResting,
			PackID:    e.PackID,
		})
	}
	raw, err := json.Marshal(entries)
	if err != nil {
		return nil
	}
	return json.RawMessage(raw)
}

func MapPlayersToDTO(entities map[string]*domain.Entity) map[string]*PlayerDTO {
	out := make(map[string]*PlayerDTO, len(entities))
	for id, e := range entities {
		out[id] = EntityToDTO(e)
	}
	return out
}

func FoodToDTO(f *domain.WorldFood) *WorldFoodDTO {
	return &WorldFoodDTO{
		ID:        f.ID,
		Type:      f.Type,
		X:         round2(f.X),
		Z:         round2(f.Z),
		Amount:    f.Amount,
		MaxAmount: f.MaxAmount,
	}
}

func MapFoodsToDTO(foods map[string]*domain.WorldFood) map[string]*WorldFoodDTO {
	out := make(map[string]*WorldFoodDTO, len(foods))
	for id, f := range foods {
		out[id] = FoodToDTO(f)
	}
	return out
}

func BloodTrailToDTO(bt domain.BloodTrail) BloodTrailDTO {
	return BloodTrailDTO{
		ID: bt.ID,
		X:  round2(bt.X),
		Z:  round2(bt.Z),
	}
}

func MapBloodTrailsToDTO(trails []domain.BloodTrail) []BloodTrailDTO {
	if len(trails) == 0 {
		return nil
	}
	out := make([]BloodTrailDTO, len(trails))
	for i, bt := range trails {
		out[i] = BloodTrailToDTO(bt)
	}
	return out
}

func CombatEventToDTO(ev domain.CombatEvent) CombatEventDTO {
	return CombatEventDTO{
		ID:         ev.ID,
		AttackerID: ev.AttackerID,
		TargetID:   ev.TargetID,
		Damage:     ev.Damage,
		TargetHP:   ev.TargetHP,
		IsKill:     ev.IsKill,
		AttackType: ev.AttackType,
		X:          round2(ev.X),
		Y:          round2(ev.Y),
		Z:          round2(ev.Z),
	}
}

func MapCombatEventsToDTO(events []domain.CombatEvent) []CombatEventDTO {
	if len(events) == 0 {
		return nil
	}
	out := make([]CombatEventDTO, len(events))
	for i, ev := range events {
		out[i] = CombatEventToDTO(ev)
	}
	return out
}

func MapChatsToDTO(chats []domain.ChatMessage) []ChatMessageDTO {
	if len(chats) == 0 {
		return nil
	}
	out := make([]ChatMessageDTO, len(chats))
	for i, c := range chats {
		out[i] = ChatMessageDTO{
			ID:        c.ID,
			Sender:    c.Sender,
			Text:      c.Text,
			IsSystem:  c.IsSystem,
			Timestamp: c.Timestamp,
		}
	}
	return out
}