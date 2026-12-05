package store

import (
	"sync"

	"dino-server-v2/internal/domain"
	"dino-server-v2/internal/protocol"
)

const (
	MaxBloodTrails    = 44
	AOIEntityRadius   = 225.0
	AOIEntityRadiusSq = AOIEntityRadius * AOIEntityRadius
	AOIAuxRadius      = 225.0
	AOIAuxRadiusSq    = AOIAuxRadius * AOIAuxRadius
	AOIMoveRefresh    = 24.0
	AOIMoveRefreshSq  = AOIMoveRefresh * AOIMoveRefresh
	AOICombatRadius   = 165.0
	AOICombatRadiusSq = AOICombatRadius * AOICombatRadius
)

type ViewerSyncState struct {
	LastFoodX        float64
	LastFoodZ        float64
	LastBloodX       float64
	LastBloodZ       float64
	LastFoodsVersion uint64
	LastBloodVersion uint64
	FoodInitialized  bool
	BloodInitialized bool
	KnownEntities    map[string]string
}

type MemoryStore struct {
	mu                  sync.RWMutex
	Entities            map[string]*domain.Entity
	Foods               map[string]*domain.WorldFood
	BloodTrails         []domain.BloodTrail
	PendingCombatEvents []domain.CombatEvent
	PendingChats        []domain.ChatMessage
	WorldTime           float64
	Weather             string
	WeatherTimer        float64
	FoodsDirty          bool
	BloodDirty          bool
	FoodsVersion        uint64
	BloodVersion        uint64
	ViewerSync          map[string]*ViewerSyncState
}

func NewMemoryStore(initialFoods map[string]*domain.WorldFood, defaultDay float64) *MemoryStore {
	if initialFoods == nil {
		initialFoods = make(map[string]*domain.WorldFood)
	}
	return &MemoryStore{
		Entities:            make(map[string]*domain.Entity, 64),
		Foods:               initialFoods,
		BloodTrails:         make([]domain.BloodTrail, 0, MaxBloodTrails+4),
		PendingCombatEvents: make([]domain.CombatEvent, 0, 16),
		PendingChats:        make([]domain.ChatMessage, 0, 8),
		WorldTime:           defaultDay,
		Weather:             domain.WeatherClear,
		WeatherTimer:        95.0,
		FoodsDirty:          true,
		BloodDirty:          true,
		ViewerSync:          make(map[string]*ViewerSyncState, 32),
	}
}

func (s *MemoryStore) Lock()    { s.mu.Lock() }
func (s *MemoryStore) Unlock()  { s.mu.Unlock() }
func (s *MemoryStore) RLock()   { s.mu.RLock() }
func (s *MemoryStore) RUnlock() { s.mu.RUnlock() }

func (s *MemoryStore) AppendChatLocked(msg domain.ChatMessage) {
	s.PendingChats = append(s.PendingChats, msg)
}

func (s *MemoryStore) AppendCombatEventLocked(evt domain.CombatEvent) {
	s.PendingCombatEvents = append(s.PendingCombatEvents, evt)
}

func (s *MemoryStore) AddBloodTrailLocked(bt domain.BloodTrail) {
	s.BloodTrails = append(s.BloodTrails, bt)
	if len(s.BloodTrails) > MaxBloodTrails {
		s.BloodTrails = s.BloodTrails[len(s.BloodTrails)-MaxBloodTrails:]
	}
	s.BloodDirty = true
}

func (s *MemoryStore) DeleteViewerStateLocked(viewerID string) {
	delete(s.ViewerSync, viewerID)
}

func (s *MemoryStore) CommitAuxVersionsLocked() {
	if s.FoodsDirty {
		s.FoodsVersion++
		s.FoodsDirty = false
	}
	if s.BloodDirty {
		s.BloodVersion++
		s.BloodDirty = false
	}
}

func (s *MemoryStore) ClearPendingTickBuffersLocked() {
	s.PendingCombatEvents = s.PendingCombatEvents[:0]
	s.PendingChats = s.PendingChats[:0]
}

func (s *MemoryStore) StatusSummary() (entitiesCount, foodsCount int, worldTime float64, weather string) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return len(s.Entities), len(s.Foods), s.WorldTime, s.Weather
}

func (s *MemoryStore) GetFullSnapshot() (
	map[string]*protocol.PlayerDTO,
	map[string]*protocol.WorldFoodDTO,
	[]protocol.BloodTrailDTO,
	float64,
	string,
) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return protocol.MapPlayersToDTO(s.Entities),
		protocol.MapFoodsToDTO(s.Foods),
		protocol.MapBloodTrailsToDTO(s.BloodTrails),
		s.WorldTime,
		s.Weather
}

// BuildClientSyncLocked tạo bản tin SYNC đã lọc AOI riêng cho một viewer mà không xóa Pending buffers dùng chung.
func (s *MemoryStore) BuildClientSyncLocked(viewerID string, forceAux bool) protocol.OutboundMessage {
	viewer, hasViewer := s.Entities[viewerID]
	vx, vz := 0.0, 0.0
	if hasViewer {
		vx, vz = viewer.X, viewer.Z
	}

	// Không tạo ViewerSyncState khi viewer chưa JOIN hoặc vừa bị RemovePlayer (tránh leak bộ nhớ).
	var vs *ViewerSyncState
	needFoods := forceAux || s.FoodsDirty
	needBlood := forceAux || s.BloodDirty
	if hasViewer {
		vs = s.ViewerSync[viewerID]
		if vs == nil {
			vs = &ViewerSyncState{
				KnownEntities: make(map[string]string, 32),
			}
			s.ViewerSync[viewerID] = vs
		} else if vs.KnownEntities == nil {
			vs.KnownEntities = make(map[string]string, 32)
		}
		movedFood := !vs.FoodInitialized || (vx-vs.LastFoodX)*(vx-vs.LastFoodX)+(vz-vs.LastFoodZ)*(vz-vs.LastFoodZ) > AOIMoveRefreshSq
		needFoods = needFoods || vs.LastFoodsVersion != s.FoodsVersion || movedFood

		movedBlood := !vs.BloodInitialized || (vx-vs.LastBloodX)*(vx-vs.LastBloodX)+(vz-vs.LastBloodZ)*(vz-vs.LastBloodZ) > AOIMoveRefreshSq
		needBlood = needBlood || vs.LastBloodVersion != s.BloodVersion || movedBlood
	}

	pSnap := make(map[string]*protocol.PlayerDTO, len(s.Entities))
	for id, e := range s.Entities {
		if id != viewerID && e.IsAI {
			dx := e.X - vx
			dz := e.Z - vz
			if dx*dx+dz*dz > AOIEntityRadiusSq {
				continue
			}
		}
		dto := protocol.EntityToDTO(e)
		if vs != nil {
			sig := e.Name + "|" + e.Model + "|" + e.Diet
			if !forceAux {
				if prevSig, known := vs.KnownEntities[id]; known && prevSig == sig {
					dto.Name = ""
					dto.Model = ""
					dto.Diet = ""
				} else {
					vs.KnownEntities[id] = sig
				}
			} else {
				vs.KnownEntities[id] = sig
			}
		}
		pSnap[id] = dto
	}
	if vs != nil {
		for knownID := range vs.KnownEntities {
			if _, ok := pSnap[knownID]; !ok {
				delete(vs.KnownEntities, knownID)
			}
		}
	}

	var fSnap map[string]*protocol.WorldFoodDTO
	if needFoods {
		fSnap = make(map[string]*protocol.WorldFoodDTO)
		for id, f := range s.Foods {
			dx := f.X - vx
			dz := f.Z - vz
			if dx*dx+dz*dz <= AOIAuxRadiusSq {
				fSnap[id] = protocol.FoodToDTO(f)
			}
		}
		if vs != nil {
			vs.LastFoodX = vx
			vs.LastFoodZ = vz
			vs.LastFoodsVersion = s.FoodsVersion
			vs.FoodInitialized = true
		}
	}

	var bSnap []protocol.BloodTrailDTO
	if needBlood {
		bSnap = make([]protocol.BloodTrailDTO, 0)
		for _, bt := range s.BloodTrails {
			dx := bt.X - vx
			dz := bt.Z - vz
			if dx*dx+dz*dz <= AOIAuxRadiusSq {
				bSnap = append(bSnap, protocol.BloodTrailToDTO(bt))
			}
		}
		if vs != nil {
			vs.LastBloodX = vx
			vs.LastBloodZ = vz
			vs.LastBloodVersion = s.BloodVersion
			vs.BloodInitialized = true
		}
	}

	var events []protocol.CombatEventDTO
	if len(s.PendingCombatEvents) > 0 {
		for _, ev := range s.PendingCombatEvents {
			if ev.IsKill || ev.AttackerID == viewerID || ev.TargetID == viewerID {
				events = append(events, protocol.CombatEventToDTO(ev))
				continue
			}
			dx := ev.X - vx
			dz := ev.Z - vz
			if dx*dx+dz*dz <= AOICombatRadiusSq {
				events = append(events, protocol.CombatEventToDTO(ev))
			}
		}
	}

	var chats []protocol.ChatMessageDTO
	if len(s.PendingChats) > 0 {
		chats = protocol.MapChatsToDTO(s.PendingChats)
	}

	return protocol.OutboundMessage{
		Type:        "SYNC",
		Players:     pSnap,
		Foods:       fSnap,
		BloodTrails: bSnap,
		Events:      events,
		Chats:       chats,
		WorldTime:   s.WorldTime,
		Weather:     s.Weather,
	}
}
