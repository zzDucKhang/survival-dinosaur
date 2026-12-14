package store

import (
	"context"
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"

	"dino-server-v2/internal/domain"
)

const (
	DefaultMaxSlots  = 3
	AbsoluteMaxSlots = 6
	SlotShopCost     = 150
	SkinShopCost     = 80
)

type DinoSlotSnapshot struct {
	SlotIndex  int                `json:"slotIndex"`
	Model      string             `json:"model"`
	Name       string             `json:"name"`
	SkinID     string             `json:"skinId,omitempty"`
	Level      int                `json:"level,omitempty"`
	XpPct      float64            `json:"xpPct,omitempty"`
	AgePct     float64            `json:"agePct"`
	Generation int                `json:"generation"`
	Mutations  []string           `json:"mutations,omitempty"`
	Traits     []domain.TraitSlot `json:"traits,omitempty"`
	DualMods   []string           `json:"dualMods,omitempty"`
	HP         int                `json:"hp"`
	Hunger     float64            `json:"hunger"`
	Thirst     float64            `json:"thirst"`
	Kills      int                `json:"kills"`
	UpdatedAt  int64              `json:"updatedAt"`
}

type AccountProfile struct {
	AccountKey    string             `json:"accountKey"`
	GenePoints    int                `json:"genePoints"`
	UnlockedSkins []string           `json:"unlockedSkins"`
	MaxSlots      int                `json:"maxSlots"`
	Slots         []DinoSlotSnapshot `json:"slots"`
}

type ProfileStore struct {
	mu       sync.Mutex
	flushMu  sync.Mutex
	filePath string
	dirty    bool
	profiles map[string]AccountProfile
}

func NewProfileStore(filePath string) *ProfileStore {
	ps := &ProfileStore{
		filePath: filePath,
		profiles: make(map[string]AccountProfile),
	}
	ps.load()
	return ps
}

func normalizeAccountKey(raw string) string {
	k := strings.TrimSpace(strings.ToLower(raw))
	if k == "" {
		return "guest"
	}
	if len(k) > 40 {
		k = k[:40]
	}
	return k
}

func (ps *ProfileStore) load() {
	ps.mu.Lock()
	defer ps.mu.Unlock()
	raw, err := os.ReadFile(ps.filePath)
	if err != nil {
		return
	}
	var loaded map[string]AccountProfile
	if err := json.Unmarshal(raw, &loaded); err == nil && loaded != nil {
		ps.profiles = loaded
	}
}

func (ps *ProfileStore) markDirtyLocked() {
	if ps.filePath != "" {
		ps.dirty = true
	}
}

// StartBackgroundFlush gom ghi file JSON định kỳ ngoài khóa GameEngine.
func (ps *ProfileStore) StartBackgroundFlush(ctx context.Context, interval time.Duration) {
	if interval <= 0 {
		interval = 1500 * time.Millisecond
	}
	go func() {
		ticker := time.NewTicker(interval)
		defer ticker.Stop()
		for {
			select {
			case <-ctx.Done():
				ps.Flush()
				return
			case <-ticker.C:
				ps.Flush()
			}
		}
	}()
}

// Flush ghi toàn bộ thay đổi trong RAM ra đĩa an toàn (thread-safe).
func (ps *ProfileStore) Flush() {
	if ps == nil || ps.filePath == "" {
		return
	}
	ps.mu.Lock()
	if !ps.dirty {
		ps.mu.Unlock()
		return
	}
	data, err := json.MarshalIndent(ps.profiles, "", "  ")
	if err != nil {
		ps.mu.Unlock()
		return
	}
	ps.dirty = false
	filePath := ps.filePath
	ps.mu.Unlock()

	ps.flushMu.Lock()
	defer ps.flushMu.Unlock()
	dir := filepath.Dir(filePath)
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return
	}
	tmp := filePath + ".tmp"
	if err := os.WriteFile(tmp, data, 0o644); err != nil {
		return
	}
	_ = os.Rename(tmp, filePath)
}

func (ps *ProfileStore) ensureLocked(accountKey string) AccountProfile {
	key := normalizeAccountKey(accountKey)
	prof, ok := ps.profiles[key]
	if !ok {
		prof = AccountProfile{
			AccountKey:    key,
			GenePoints:    0,
			UnlockedSkins: []string{},
			MaxSlots:      DefaultMaxSlots,
			Slots:         []DinoSlotSnapshot{},
		}
	}
	if prof.MaxSlots < DefaultMaxSlots {
		prof.MaxSlots = DefaultMaxSlots
	}
	if prof.UnlockedSkins == nil {
		prof.UnlockedSkins = []string{}
	}
	if prof.Slots == nil {
		prof.Slots = []DinoSlotSnapshot{}
	}
	ps.profiles[key] = prof
	return prof
}

func (ps *ProfileStore) GetOrCreateProfile(accountKey string) AccountProfile {
	ps.mu.Lock()
	defer ps.mu.Unlock()
	prof := ps.ensureLocked(accountKey)
	return prof
}

func (ps *ProfileStore) FindSlot(accountKey string, slotIndex int) (DinoSlotSnapshot, bool) {
	ps.mu.Lock()
	defer ps.mu.Unlock()
	prof := ps.ensureLocked(accountKey)
	for _, s := range prof.Slots {
		if s.SlotIndex == slotIndex {
			return s, true
		}
	}
	return DinoSlotSnapshot{}, false
}

func (ps *ProfileStore) SaveSlot(accountKey string, slot DinoSlotSnapshot) AccountProfile {
	ps.mu.Lock()
	defer ps.mu.Unlock()
	prof := ps.ensureLocked(accountKey)
	if slot.SlotIndex < 0 || slot.SlotIndex >= prof.MaxSlots {
		slot.SlotIndex = 0
	}
	slot.UpdatedAt = time.Now().Unix()

	replaced := false
	for i := range prof.Slots {
		if prof.Slots[i].SlotIndex == slot.SlotIndex {
			prof.Slots[i] = slot
			replaced = true
			break
		}
	}
	if !replaced {
		prof.Slots = append(prof.Slots, slot)
	}
	ps.profiles[prof.AccountKey] = prof
	ps.markDirtyLocked()
	return prof
}

func (ps *ProfileStore) DeleteSlot(accountKey string, slotIndex int) AccountProfile {
	ps.mu.Lock()
	defer ps.mu.Unlock()
	prof := ps.ensureLocked(accountKey)
	kept := prof.Slots[:0]
	for _, s := range prof.Slots {
		if s.SlotIndex != slotIndex {
			kept = append(kept, s)
		}
	}
	prof.Slots = kept
	ps.profiles[prof.AccountKey] = prof
	ps.markDirtyLocked()
	return prof
}

func (ps *ProfileStore) AddGenePoints(accountKey string, delta int) AccountProfile {
	ps.mu.Lock()
	defer ps.mu.Unlock()
	prof := ps.ensureLocked(accountKey)
	prof.GenePoints += delta
	if prof.GenePoints < 0 {
		prof.GenePoints = 0
	}
	ps.profiles[prof.AccountKey] = prof
	ps.markDirtyLocked()
	return prof
}

func (ps *ProfileStore) BuyGeneShop(accountKey, itemType, itemID string) (AccountProfile, error) {
	ps.mu.Lock()
	defer ps.mu.Unlock()
	prof := ps.ensureLocked(accountKey)

	switch itemType {
	case "slot":
		if prof.MaxSlots >= AbsoluteMaxSlots {
			return prof, errors.New("đã đạt giới hạn tối đa 6 Slot")
		}
		if prof.GenePoints < SlotShopCost {
			return prof, errors.New("không đủ 150 Điểm Gen (DNA)")
		}
		prof.GenePoints -= SlotShopCost
		prof.MaxSlots++
	case "skin":
		cleanSkin := strings.TrimSpace(itemID)
		if cleanSkin == "" {
			return prof, errors.New("skin không hợp lệ")
		}
		for _, s := range prof.UnlockedSkins {
			if s == cleanSkin {
				return prof, errors.New("đã sở hữu skin này")
			}
		}
		if prof.GenePoints < SkinShopCost {
			return prof, errors.New("không đủ 80 Điểm Gen (DNA)")
		}
		prof.GenePoints -= SkinShopCost
		prof.UnlockedSkins = append(prof.UnlockedSkins, cleanSkin)
	default:
		return prof, errors.New("vật phẩm không hợp lệ")
	}

	ps.profiles[prof.AccountKey] = prof
	ps.markDirtyLocked()
	return prof, nil
}
