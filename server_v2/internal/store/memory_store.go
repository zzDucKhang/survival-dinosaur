package store

import (
	"bytes"
	"encoding/json"
	"strconv"
	"strings"
	"sync"

	"dino-server-v2/internal/domain"
	"dino-server-v2/internal/protocol"
)

const (
	MaxBloodTrails    = 44
	AOIEntityRadius   = 280.0
	AOIEntityRadiusSq = AOIEntityRadius * AOIEntityRadius
	AOIAuxRadius      = 225.0
	AOIAuxRadiusSq    = AOIAuxRadius * AOIAuxRadius
	AOIMoveRefresh    = 24.0
	AOIMoveRefreshSq  = AOIMoveRefresh * AOIMoveRefresh
	NestMoveRefreshSq = 25.0 * 25.0
	AOICombatRadius   = 165.0
	AOICombatRadiusSq = AOICombatRadius * AOICombatRadius
)

type ViewerSyncState struct {
	LastFoodX        float64
	LastFoodZ        float64
	LastBloodX       float64
	LastBloodZ       float64
	LastNestX        float64
	LastNestZ        float64
	LastFoodsVersion uint64
	LastBloodVersion uint64
	LastNestsVersion       uint64
	LastWorldEventsVersion uint64
	LastEventsSentTick     uint64
	FoodInitialized        bool
	BloodInitialized       bool
	NestInitialized        bool
	RosterInitialized      bool
	LastSelfMetaSig        string
	KnownEntities          map[string]string
}

type cachedRemoteEntity struct {
	sig       string
	fullJSON  json.RawMessage
	deltaJSON json.RawMessage
}

type MemoryStore struct {
	mu                  sync.RWMutex
	Entities            map[string]*domain.Entity
	Foods               map[string]*domain.WorldFood
	Nests               map[string]*domain.PlayerNest
	NestMaterials       map[string]*domain.NestMaterialNode
	WildNests           map[string]*domain.WildNest
	WorldTrophies       map[string]*domain.WorldTrophy
	MigrationZone       domain.MigrationZone
	WorldEvents         domain.WorldEventState
	BloodTrails         []domain.BloodTrail
	PendingCombatEvents []domain.CombatEvent
	PendingChats        []domain.ChatMessage
	WorldTime           float64
	Weather             string
	WeatherTimer        float64
	FoodsDirty          bool
	BloodDirty          bool
	NestsDirty          bool
	WorldEventsDirty    bool
	FoodsVersion        uint64
	BloodVersion        uint64
	NestsVersion        uint64
	WorldEventsVersion  uint64
	TickSeq             uint64
	ViewerSync          map[string]*ViewerSyncState
	entityGrid          *SpatialGrid[*domain.Entity]
	foodGrid            *SpatialGrid[*domain.WorldFood]
	bloodGrid           *SpatialGrid[domain.BloodTrail]
	nestGrid            *SpatialGrid[*domain.PlayerNest]
	nestMatGrid         *SpatialGrid[*domain.NestMaterialNode]
	wildNestGrid        *SpatialGrid[*domain.WildNest]
	trophyGrid          *SpatialGrid[*domain.WorldTrophy]
	nestsByOwner        map[string][]*domain.PlayerNest
	packMembers         map[string][]*domain.Entity
	spatialTick          uint64
	spatialFoodVersion   uint64
	spatialBloodVersion  uint64
	spatialNestsVersion  uint64
	cachedRoster         json.RawMessage
	cachedRemoteEntities map[string]cachedRemoteEntity
	nextShortID          uint32
}

func NewMemoryStore(initialFoods map[string]*domain.WorldFood, defaultDay float64) *MemoryStore {
	if initialFoods == nil {
		initialFoods = make(map[string]*domain.WorldFood)
	}
	return &MemoryStore{
		Entities:            make(map[string]*domain.Entity, 64),
		Foods:               initialFoods,
		Nests:               make(map[string]*domain.PlayerNest, 16),
		NestMaterials:       make(map[string]*domain.NestMaterialNode, 48),
		WildNests:           make(map[string]*domain.WildNest, 16),
		WorldTrophies:       make(map[string]*domain.WorldTrophy, 32),
		BloodTrails:         make([]domain.BloodTrail, 0, MaxBloodTrails+4),
		PendingCombatEvents: make([]domain.CombatEvent, 0, 16),
		PendingChats:        make([]domain.ChatMessage, 0, 8),
		WorldTime:           defaultDay,
		Weather:             domain.WeatherClear,
		WeatherTimer:        95.0,
		FoodsDirty:          true,
		BloodDirty:          true,
		NestsDirty:          true,
		ViewerSync:          make(map[string]*ViewerSyncState, 64),
		entityGrid:          NewSpatialGrid[*domain.Entity](128.0, 128),
		foodGrid:            NewSpatialGrid[*domain.WorldFood](128.0, 256),
		bloodGrid:           NewSpatialGrid[domain.BloodTrail](128.0, 64),
		nestGrid:            NewSpatialGrid[*domain.PlayerNest](128.0, 32),
		nestMatGrid:         NewSpatialGrid[*domain.NestMaterialNode](128.0, 64),
		wildNestGrid:        NewSpatialGrid[*domain.WildNest](128.0, 32),
		trophyGrid:          NewSpatialGrid[*domain.WorldTrophy](128.0, 32),
		nestsByOwner:         make(map[string][]*domain.PlayerNest, 16),
		packMembers:          make(map[string][]*domain.Entity, 16),
		cachedRemoteEntities: make(map[string]cachedRemoteEntity, 64),
		nextShortID:          1,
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
	if s.NestsDirty {
		s.NestsVersion++
		s.NestsDirty = false
	}
	if s.WorldEventsDirty {
		s.WorldEventsVersion++
		s.WorldEventsDirty = false
	}
	s.TickSeq++
	s.RebuildSpatialIndicesLocked()
	if s.cachedRoster == nil || s.TickSeq%40 == 1 {
		s.cachedRoster = protocol.BuildRosterJSON(s.Entities)
	}
}

// EntityGrid returns the store's spatial grid for entities. Callers must hold the store lock.
func (s *MemoryStore) EntityGrid() *SpatialGrid[*domain.Entity] {
	return s.entityGrid
}

// RebuildEntityGridLocked resets and populates only the entity spatial grid from s.Entities.
func (s *MemoryStore) RebuildEntityGridLocked() {
	if s.entityGrid == nil {
		s.entityGrid = NewSpatialGrid[*domain.Entity](128.0, 128)
	}
	s.entityGrid.Reset()
	for _, e := range s.Entities {
		s.entityGrid.Insert(e.X, e.Z, e)
	}
}

func (s *MemoryStore) RebuildSpatialIndicesLocked() {
	if s.cachedRemoteEntities == nil {
		s.cachedRemoteEntities = make(map[string]cachedRemoteEntity, len(s.Entities)+16)
	} else {
		clear(s.cachedRemoteEntities)
	}
	if s.entityGrid == nil {
		s.entityGrid = NewSpatialGrid[*domain.Entity](128.0, 128)
	}
	if s.foodGrid == nil {
		s.foodGrid = NewSpatialGrid[*domain.WorldFood](128.0, 256)
	}
	if s.packMembers == nil {
		s.packMembers = make(map[string][]*domain.Entity, 16)
	} else {
		for k, list := range s.packMembers {
			s.packMembers[k] = list[:0]
		}
	}

	s.entityGrid.Reset()
	for _, e := range s.Entities {
		s.entityGrid.Insert(e.X, e.Z, e)
		if !e.IsAI && e.PackID != "" {
			s.packMembers[e.PackID] = append(s.packMembers[e.PackID], e)
		}
	}

	if s.spatialTick == 0 || s.spatialFoodVersion != s.FoodsVersion || s.FoodsDirty {
		s.foodGrid.Reset()
		for _, f := range s.Foods {
			s.foodGrid.Insert(f.X, f.Z, f)
		}
		s.spatialFoodVersion = s.FoodsVersion
	}
	if s.bloodGrid == nil {
		s.bloodGrid = NewSpatialGrid[domain.BloodTrail](128.0, 64)
	}
	if s.spatialTick == 0 || s.spatialBloodVersion != s.BloodVersion || s.BloodDirty {
		s.bloodGrid.Reset()
		for _, bt := range s.BloodTrails {
			s.bloodGrid.Insert(bt.X, bt.Z, bt)
		}
		s.spatialBloodVersion = s.BloodVersion
	}
	if s.nestGrid == nil {
		s.nestGrid = NewSpatialGrid[*domain.PlayerNest](128.0, 32)
	}
	if s.nestMatGrid == nil {
		s.nestMatGrid = NewSpatialGrid[*domain.NestMaterialNode](128.0, 64)
	}
	if s.wildNestGrid == nil {
		s.wildNestGrid = NewSpatialGrid[*domain.WildNest](128.0, 32)
	}
	if s.trophyGrid == nil {
		s.trophyGrid = NewSpatialGrid[*domain.WorldTrophy](128.0, 32)
	}
	if s.nestsByOwner == nil {
		s.nestsByOwner = make(map[string][]*domain.PlayerNest, 16)
	}
	if s.spatialTick == 0 || s.spatialNestsVersion != s.NestsVersion || s.NestsDirty {
		s.nestGrid.Reset()
		for k, list := range s.nestsByOwner {
			s.nestsByOwner[k] = list[:0]
		}
		for _, n := range s.Nests {
			s.nestGrid.Insert(n.X, n.Z, n)
			if n.OwnerID != "" {
				s.nestsByOwner[n.OwnerID] = append(s.nestsByOwner[n.OwnerID], n)
			}
		}
		s.nestMatGrid.Reset()
		for _, m := range s.NestMaterials {
			s.nestMatGrid.Insert(m.X, m.Z, m)
		}
		s.wildNestGrid.Reset()
		for _, wn := range s.WildNests {
			s.wildNestGrid.Insert(wn.X, wn.Z, wn)
		}
		s.trophyGrid.Reset()
		for _, t := range s.WorldTrophies {
			if t.CarrierID == "" {
				s.trophyGrid.Insert(t.X, t.Z, t)
			}
		}
		s.spatialNestsVersion = s.NestsVersion
	}
	s.spatialTick = s.TickSeq
}

func (s *MemoryStore) QueryEntitiesInRadius(x, z, radius float64, fn func(*domain.Entity)) {
	if s.entityGrid != nil && s.spatialTick > 0 {
		s.entityGrid.QueryRadius(x, z, radius, fn)
		return
	}
	for _, e := range s.Entities {
		fn(e)
	}
}

func (s *MemoryStore) EnsureFoodGridLocked() *SpatialGrid[*domain.WorldFood] {
	if s.foodGrid == nil {
		s.foodGrid = NewSpatialGrid[*domain.WorldFood](128.0, 256)
	}
	if s.spatialTick == 0 || s.spatialFoodVersion != s.FoodsVersion || s.FoodsDirty {
		s.foodGrid.Reset()
		for _, f := range s.Foods {
			s.foodGrid.Insert(f.X, f.Z, f)
		}
		s.spatialFoodVersion = s.FoodsVersion
	}
	return s.foodGrid
}

func (s *MemoryStore) QueryFoodsInRadius(x, z, radius float64, fn func(*domain.WorldFood)) {
	if s.foodGrid != nil && s.spatialTick > 0 && !s.FoodsDirty && s.spatialFoodVersion == s.FoodsVersion {
		s.foodGrid.QueryRadius(x, z, radius, fn)
		return
	}
	for _, f := range s.Foods {
		fn(f)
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

func entitySignature(e *domain.Entity) string {
	if len(e.Mutations) == 0 && !e.IsFlying {
		return e.Name + "|" + e.Model + "|" + e.Diet + "|" + e.SkinID
	}
	var b strings.Builder
	b.Grow(len(e.Name) + len(e.Model) + len(e.Diet) + len(e.SkinID) + 16)
	b.WriteString(e.Name)
	b.WriteByte('|')
	b.WriteString(e.Model)
	b.WriteByte('|')
	b.WriteString(e.Diet)
	b.WriteByte('|')
	b.WriteString(e.SkinID)
	if len(e.Mutations) > 0 {
		b.WriteByte('|')
		for i, m := range e.Mutations {
			if i > 0 {
				b.WriteByte(',')
			}
			b.WriteString(m)
		}
	}
	if e.IsFlying {
		b.WriteString("|fly")
	}
	return b.String()
}

func selfMetaSignature(e *domain.Entity) string {
	var stack [128]byte
	b := stack[:0]
	b = append(b, e.PackID...)
	b = append(b, '|')
	b = append(b, e.PackInviteFrom...)
	b = append(b, '|')
	b = append(b, e.PackInviteName...)
	b = append(b, '|')
	b = append(b, e.LastKilledBy...)
	b = append(b, '|')
	b = strconv.AppendInt(b, int64(e.RespawnSeq), 10)
	b = append(b, '|')
	b = strconv.AppendInt(b, int64(len(e.Traits)), 10)
	b = append(b, '|')
	b = strconv.AppendInt(b, int64(len(e.DualMods)), 10)
	b = append(b, '|')
	b = strconv.AppendInt(b, int64(len(e.PendingDualChoices)), 10)
	b = append(b, '|')
	b = strconv.AppendInt(b, int64(len(e.Mutations)), 10)
	b = append(b, '|')
	b = append(b, e.SkinID...)
	b = append(b, '|')
	b = append(b, e.Model...)
	b = append(b, '|')
	b = strconv.AppendInt(b, int64(e.BountyDNA), 10)
	if e.IsStealthed {
		b = append(b, '|', 'S')
	}
	if e.AmbushReady {
		b = append(b, '|', 'A')
	}
	if e.RelicBuffLeft > 0 {
		b = append(b, '|', 'R')
	}
	b = append(b, '|')
	b = append(b, e.Name...)
	return string(b)
}

// PrepareClientSyncLocked chuẩn bị SpatialGrid, Roster, ShortID và ViewerSync trước khi hạ khóa xuống RLock() để dựng SYNC song song.
func (s *MemoryStore) PrepareClientSyncLocked(viewerIDs []string, forceAux bool) {
	if s.entityGrid == nil || s.spatialTick != s.TickSeq || s.TickSeq == 0 || s.FoodsDirty {
		s.RebuildSpatialIndicesLocked()
	}
	if s.cachedRoster == nil && (forceAux || s.TickSeq == 0) {
		s.cachedRoster = protocol.BuildRosterJSON(s.Entities)
	}
	for _, e := range s.Entities {
		if e != nil && e.ShortID == 0 {
			e.ShortID = s.nextShortID
			s.nextShortID++
		}
	}
	for _, viewerID := range viewerIDs {
		if _, hasViewer := s.Entities[viewerID]; !hasViewer {
			continue
		}
		vs := s.ViewerSync[viewerID]
		if vs == nil {
			s.ViewerSync[viewerID] = &ViewerSyncState{
				KnownEntities: make(map[string]string, 32),
			}
		} else if vs.KnownEntities == nil {
			vs.KnownEntities = make(map[string]string, 32)
		}
	}
}

// BuildClientSyncBinary dựng gói tin SYNC nhị phân trực tiếp vào buf. An toàn khi chạy song song dưới s.RLock() với các viewerID khác nhau.
func (s *MemoryStore) BuildClientSyncBinary(buf *bytes.Buffer, viewerID string, forceAux bool) error {
	viewer, hasViewer := s.Entities[viewerID]
	vx, vz := 0.0, 0.0
	viewerPack := ""
	if hasViewer {
		vx, vz = viewer.X, viewer.Z
		viewerPack = viewer.PackID
	}

	var vs *ViewerSyncState
	needFoods := forceAux || s.FoodsDirty
	needBlood := forceAux || s.BloodDirty
	needNests := s.NestsDirty
	needWorldEvents := s.WorldEventsDirty
	needRoster := forceAux
	if hasViewer {
		vs = s.ViewerSync[viewerID]
		if vs != nil {
			movedFood := !vs.FoodInitialized || (vx-vs.LastFoodX)*(vx-vs.LastFoodX)+(vz-vs.LastFoodZ)*(vz-vs.LastFoodZ) > AOIMoveRefreshSq
			needFoods = needFoods || vs.LastFoodsVersion != s.FoodsVersion || movedFood

			movedBlood := !vs.BloodInitialized || (vx-vs.LastBloodX)*(vx-vs.LastBloodX)+(vz-vs.LastBloodZ)*(vz-vs.LastBloodZ) > AOIMoveRefreshSq
			needBlood = needBlood || vs.LastBloodVersion != s.BloodVersion || movedBlood

			movedNest := !vs.NestInitialized || (vx-vs.LastNestX)*(vx-vs.LastNestX)+(vz-vs.LastNestZ)*(vz-vs.LastNestZ) > NestMoveRefreshSq
			needNests = needNests || !vs.NestInitialized || vs.LastNestsVersion != s.NestsVersion || movedNest

			periodicEvents := vs.LastEventsSentTick == 0 || s.TickSeq-vs.LastEventsSentTick >= 20
			needWorldEvents = needWorldEvents || vs.LastWorldEventsVersion != s.WorldEventsVersion || periodicEvents
			needRoster = needRoster || !vs.RosterInitialized || (s.TickSeq > 0 && s.TickSeq%40 == 1)
		}
	}

	entities := make([]*domain.Entity, 0, 24)
	newMeta := make([]*domain.Entity, 0, 4)
	seenIDs := make(map[string]struct{}, 24)

	addEntity := func(e *domain.Entity, bypassAOI bool) {
		if e == nil {
			return
		}
		if _, exists := seenIDs[e.ID]; exists {
			return
		}
		if !bypassAOI && e.ID != viewerID {
			dx := e.X - vx
			dz := e.Z - vz
			if dx*dx+dz*dz > AOIEntityRadiusSq {
				return
			}
		}
		seenIDs[e.ID] = struct{}{}
		entities = append(entities, e)
		if vs != nil {
			sig := entitySignature(e)
			if !forceAux {
				if prevSig, known := vs.KnownEntities[e.ID]; known && prevSig == sig {
					return
				}
			}
			vs.KnownEntities[e.ID] = sig
			if e.ID != viewerID {
				newMeta = append(newMeta, e)
			}
		} else if e.ID != viewerID {
			newMeta = append(newMeta, e)
		}
	}

	if hasViewer {
		addEntity(viewer, true)
	}
	if viewerPack != "" {
		for _, mate := range s.packMembers[viewerPack] {
			addEntity(mate, true)
		}
	}
	s.entityGrid.QueryRadius(vx, vz, AOIEntityRadius, func(e *domain.Entity) {
		addEntity(e, false)
	})

	if vs != nil {
		for knownID := range vs.KnownEntities {
			if _, ok := seenIDs[knownID]; !ok {
				delete(vs.KnownEntities, knownID)
			}
		}
	}

	var selfMap map[string]json.RawMessage
	var selfForBin *domain.Entity
	if hasViewer {
		selfForBin = viewer
		selfSig := selfMetaSignature(viewer)
		if forceAux || vs == nil || vs.LastSelfMetaSig != selfSig {
			dto := protocol.EntityToDTO(viewer)
			if raw, err := json.Marshal(dto); err == nil {
				selfMap = map[string]json.RawMessage{viewerID: raw}
			}
			if vs != nil {
				vs.LastSelfMetaSig = selfSig
			}
		}
	}

	var fSnap map[string]*protocol.WorldFoodDTO
	if needFoods {
		fSnap = make(map[string]*protocol.WorldFoodDTO, 32)
		s.foodGrid.QueryRadius(vx, vz, AOIAuxRadius, func(f *domain.WorldFood) {
			dx := f.X - vx
			dz := f.Z - vz
			if dx*dx+dz*dz <= AOIAuxRadiusSq {
				fSnap[f.ID] = protocol.FoodToDTO(f)
			}
		})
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
		s.bloodGrid.QueryRadius(vx, vz, AOIAuxRadius, func(bt domain.BloodTrail) {
			dx := bt.X - vx
			dz := bt.Z - vz
			if dx*dx+dz*dz <= AOIAuxRadiusSq {
				bSnap = append(bSnap, protocol.BloodTrailToDTO(bt))
			}
		})
		if vs != nil {
			vs.LastBloodX = vx
			vs.LastBloodZ = vz
			vs.LastBloodVersion = s.BloodVersion
			vs.BloodInitialized = true
		}
	}

	var nSnap map[string]*domain.PlayerNest
	var nmSnap map[string]*domain.NestMaterialNode
	var wnSnap map[string]*domain.WildNest
	var trSnap map[string]*domain.WorldTrophy
	if needNests {
		nSnap = make(map[string]*domain.PlayerNest)
		addNest := func(n *domain.PlayerNest) {
			if _, ok := nSnap[n.ID]; ok {
				return
			}
			cp := *n
			if len(n.Eggs) > 0 {
				cp.Eggs = append([]domain.NestEgg(nil), n.Eggs...)
			}
			nSnap[n.ID] = &cp
		}
		for _, n := range s.nestsByOwner[viewerID] {
			addNest(n)
		}
		s.nestGrid.QueryRadius(vx, vz, AOIAuxRadius, func(n *domain.PlayerNest) {
			dx := n.X - vx
			dz := n.Z - vz
			if dx*dx+dz*dz <= AOIAuxRadiusSq {
				addNest(n)
			}
		})

		nmSnap = make(map[string]*domain.NestMaterialNode)
		s.nestMatGrid.QueryRadius(vx, vz, AOIAuxRadius, func(m *domain.NestMaterialNode) {
			dx := m.X - vx
			dz := m.Z - vz
			if dx*dx+dz*dz <= AOIAuxRadiusSq {
				cp := *m
				nmSnap[m.ID] = &cp
			}
		})

		wnSnap = make(map[string]*domain.WildNest)
		s.wildNestGrid.QueryRadius(vx, vz, AOIAuxRadius, func(wn *domain.WildNest) {
			dx := wn.X - vx
			dz := wn.Z - vz
			if dx*dx+dz*dz <= AOIAuxRadiusSq {
				cp := *wn
				if len(wn.GuardIDs) > 0 {
					cp.GuardIDs = append([]string(nil), wn.GuardIDs...)
				}
				wnSnap[wn.ID] = &cp
			}
		})

		trSnap = make(map[string]*domain.WorldTrophy)
		s.trophyGrid.QueryRadius(vx, vz, AOIAuxRadius, func(t *domain.WorldTrophy) {
			if t.CarrierID != "" {
				return
			}
			dx := t.X - vx
			dz := t.Z - vz
			if dx*dx+dz*dz <= AOIAuxRadiusSq {
				cp := *t
				trSnap[t.ID] = &cp
			}
		})
		if vs != nil {
			vs.LastNestX = vx
			vs.LastNestZ = vz
			vs.LastNestsVersion = s.NestsVersion
			vs.NestInitialized = true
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

	var mzPtr *domain.MigrationZone
	var wePtr *domain.WorldEventState
	if needWorldEvents || !hasViewer {
		if s.MigrationZone.Active {
			mz := s.MigrationZone
			mzPtr = &mz
		}
		we := s.WorldEvents
		wePtr = &we
		if vs != nil {
			vs.LastWorldEventsVersion = s.WorldEventsVersion
			vs.LastEventsSentTick = s.TickSeq
		}
	}

	var quests []domain.PlayerQuest
	if hasViewer && (viewer.QuestsDirty || forceAux) {
		if len(viewer.Quests) > 0 {
			quests = append([]domain.PlayerQuest(nil), viewer.Quests...)
		}
		viewer.QuestsDirty = false
	}

	var rosterRaw json.RawMessage
	if needRoster && len(s.cachedRoster) > 0 {
		rosterRaw = s.cachedRoster
		if vs != nil {
			vs.RosterInitialized = true
		}
	}

	var auxPtr *protocol.OutboundMessage
	if selfMap != nil || rosterRaw != nil || fSnap != nil || nSnap != nil || nmSnap != nil || wnSnap != nil || trSnap != nil || bSnap != nil || len(events) > 0 || len(chats) > 0 || mzPtr != nil || wePtr != nil || quests != nil {
		auxPtr = &protocol.OutboundMessage{
			Type:          "SYNC",
			Players:       selfMap,
			Roster:        rosterRaw,
			Foods:         fSnap,
			Nests:         nSnap,
			NestMaterials: nmSnap,
			WildNests:     wnSnap,
			WorldTrophies: trSnap,
			BloodTrails:   bSnap,
			Events:        events,
			Chats:         chats,
			WorldTime:     s.WorldTime,
			Weather:       s.Weather,
			MigrationZone: mzPtr,
			WorldEvents:   wePtr,
			Quests:        quests,
		}
	}

	return protocol.EncodeBinarySync(buf, s.WorldTime, s.Weather, entities, newMeta, selfForBin, auxPtr)
}

// BuildClientSyncLocked tạo bản tin SYNC đã lọc AOI riêng cho một viewer mà không xóa Pending buffers dùng chung.
func (s *MemoryStore) BuildClientSyncLocked(viewerID string, forceAux bool) protocol.OutboundMessage {
	if s.entityGrid == nil || s.spatialTick != s.TickSeq || s.TickSeq == 0 || s.FoodsDirty {
		s.RebuildSpatialIndicesLocked()
	}
	if s.cachedRoster == nil && (forceAux || s.TickSeq == 0) {
		s.cachedRoster = protocol.BuildRosterJSON(s.Entities)
	}

	viewer, hasViewer := s.Entities[viewerID]
	vx, vz := 0.0, 0.0
	viewerPack := ""
	if hasViewer {
		vx, vz = viewer.X, viewer.Z
		viewerPack = viewer.PackID
	}

	// Không tạo ViewerSyncState khi viewer chưa JOIN hoặc vừa bị RemovePlayer (tránh leak bộ nhớ).
	var vs *ViewerSyncState
	needFoods := forceAux || s.FoodsDirty
	needBlood := forceAux || s.BloodDirty
	needNests := s.NestsDirty
	needWorldEvents := s.WorldEventsDirty
	needRoster := forceAux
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

		movedNest := !vs.NestInitialized || (vx-vs.LastNestX)*(vx-vs.LastNestX)+(vz-vs.LastNestZ)*(vz-vs.LastNestZ) > NestMoveRefreshSq
		needNests = needNests || !vs.NestInitialized || vs.LastNestsVersion != s.NestsVersion || movedNest

		periodicEvents := vs.LastEventsSentTick == 0 || s.TickSeq-vs.LastEventsSentTick >= 20
		needWorldEvents = needWorldEvents || vs.LastWorldEventsVersion != s.WorldEventsVersion || periodicEvents
		needRoster = needRoster || !vs.RosterInitialized || (s.TickSeq > 0 && s.TickSeq%40 == 1)
	}

	pSnap := make(map[string]json.RawMessage, 24)
	addEntityDTO := func(e *domain.Entity, bypassAOI bool) {
		if e == nil {
			return
		}
		if _, exists := pSnap[e.ID]; exists {
			return
		}
		if !bypassAOI && e.ID != viewerID {
			dx := e.X - vx
			dz := e.Z - vz
			if dx*dx+dz*dz > AOIEntityRadiusSq {
				return
			}
		}
		if e.ID == viewerID {
			dto := protocol.EntityToDTO(e)
			if vs != nil {
				vs.KnownEntities[e.ID] = entitySignature(e)
			}
			if raw, err := json.Marshal(dto); err == nil {
				pSnap[e.ID] = raw
			}
			return
		}
		entry, ok := s.cachedRemoteEntities[e.ID]
		if !ok {
			entry = cachedRemoteEntity{sig: entitySignature(e)}
			s.cachedRemoteEntities[e.ID] = entry
		}
		wantDelta := false
		if vs != nil {
			if !forceAux {
				if prevSig, known := vs.KnownEntities[e.ID]; known && prevSig == entry.sig {
					wantDelta = true
				} else {
					vs.KnownEntities[e.ID] = entry.sig
				}
			} else {
				vs.KnownEntities[e.ID] = entry.sig
			}
		}
		if wantDelta {
			if entry.deltaJSON == nil {
				dto := protocol.RemoteEntityToDTO(e)
				dto.Name = ""
				dto.Model = ""
				dto.Diet = ""
				dto.SkinID = ""
				dto.Mutations = nil
				if raw, err := json.Marshal(dto); err == nil {
					entry.deltaJSON = raw
					s.cachedRemoteEntities[e.ID] = entry
				}
			}
			pSnap[e.ID] = entry.deltaJSON
		} else {
			if entry.fullJSON == nil {
				dto := protocol.RemoteEntityToDTO(e)
				if raw, err := json.Marshal(dto); err == nil {
					entry.fullJSON = raw
					s.cachedRemoteEntities[e.ID] = entry
				}
			}
			pSnap[e.ID] = entry.fullJSON
		}
	}

	if hasViewer {
		addEntityDTO(viewer, true)
	}
	if viewerPack != "" {
		for _, mate := range s.packMembers[viewerPack] {
			addEntityDTO(mate, true)
		}
	}
	s.entityGrid.QueryRadius(vx, vz, AOIEntityRadius, func(e *domain.Entity) {
		addEntityDTO(e, false)
	})

	if vs != nil {
		for knownID := range vs.KnownEntities {
			if _, ok := pSnap[knownID]; !ok {
				delete(vs.KnownEntities, knownID)
			}
		}
	}

	var fSnap map[string]*protocol.WorldFoodDTO
	if needFoods {
		fSnap = make(map[string]*protocol.WorldFoodDTO, 32)
		s.foodGrid.QueryRadius(vx, vz, AOIAuxRadius, func(f *domain.WorldFood) {
			dx := f.X - vx
			dz := f.Z - vz
			if dx*dx+dz*dz <= AOIAuxRadiusSq {
				fSnap[f.ID] = protocol.FoodToDTO(f)
			}
		})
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
		s.bloodGrid.QueryRadius(vx, vz, AOIAuxRadius, func(bt domain.BloodTrail) {
			dx := bt.X - vx
			dz := bt.Z - vz
			if dx*dx+dz*dz <= AOIAuxRadiusSq {
				bSnap = append(bSnap, protocol.BloodTrailToDTO(bt))
			}
		})
		if vs != nil {
			vs.LastBloodX = vx
			vs.LastBloodZ = vz
			vs.LastBloodVersion = s.BloodVersion
			vs.BloodInitialized = true
		}
	}

	var nSnap map[string]*domain.PlayerNest
	var nmSnap map[string]*domain.NestMaterialNode
	var wnSnap map[string]*domain.WildNest
	var trSnap map[string]*domain.WorldTrophy
	if needNests {
		nSnap = make(map[string]*domain.PlayerNest)
		addNest := func(n *domain.PlayerNest) {
			if _, ok := nSnap[n.ID]; ok {
				return
			}
			cp := *n
			if len(n.Eggs) > 0 {
				cp.Eggs = append([]domain.NestEgg(nil), n.Eggs...)
			}
			nSnap[n.ID] = &cp
		}
		for _, n := range s.nestsByOwner[viewerID] {
			addNest(n)
		}
		s.nestGrid.QueryRadius(vx, vz, AOIAuxRadius, func(n *domain.PlayerNest) {
			dx := n.X - vx
			dz := n.Z - vz
			if dx*dx+dz*dz <= AOIAuxRadiusSq {
				addNest(n)
			}
		})

		nmSnap = make(map[string]*domain.NestMaterialNode)
		s.nestMatGrid.QueryRadius(vx, vz, AOIAuxRadius, func(m *domain.NestMaterialNode) {
			dx := m.X - vx
			dz := m.Z - vz
			if dx*dx+dz*dz <= AOIAuxRadiusSq {
				cp := *m
				nmSnap[m.ID] = &cp
			}
		})

		wnSnap = make(map[string]*domain.WildNest)
		s.wildNestGrid.QueryRadius(vx, vz, AOIAuxRadius, func(wn *domain.WildNest) {
			dx := wn.X - vx
			dz := wn.Z - vz
			if dx*dx+dz*dz <= AOIAuxRadiusSq {
				cp := *wn
				if len(wn.GuardIDs) > 0 {
					cp.GuardIDs = append([]string(nil), wn.GuardIDs...)
				}
				wnSnap[wn.ID] = &cp
			}
		})

		trSnap = make(map[string]*domain.WorldTrophy)
		s.trophyGrid.QueryRadius(vx, vz, AOIAuxRadius, func(t *domain.WorldTrophy) {
			if t.CarrierID != "" {
				return
			}
			dx := t.X - vx
			dz := t.Z - vz
			if dx*dx+dz*dz <= AOIAuxRadiusSq {
				cp := *t
				trSnap[t.ID] = &cp
			}
		})
		if vs != nil {
			vs.LastNestX = vx
			vs.LastNestZ = vz
			vs.LastNestsVersion = s.NestsVersion
			vs.NestInitialized = true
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

	var mzPtr *domain.MigrationZone
	var wePtr *domain.WorldEventState
	if needWorldEvents || !hasViewer {
		if s.MigrationZone.Active {
			mz := s.MigrationZone
			mzPtr = &mz
		}
		we := s.WorldEvents
		wePtr = &we
		if vs != nil {
			vs.LastWorldEventsVersion = s.WorldEventsVersion
			vs.LastEventsSentTick = s.TickSeq
		}
	}
	var quests []domain.PlayerQuest
	if hasViewer && (viewer.QuestsDirty || forceAux) {
		if len(viewer.Quests) > 0 {
			quests = append([]domain.PlayerQuest(nil), viewer.Quests...)
		}
		viewer.QuestsDirty = false
	}

	var rosterRaw json.RawMessage
	if needRoster && len(s.cachedRoster) > 0 {
		rosterRaw = s.cachedRoster
		if vs != nil {
			vs.RosterInitialized = true
		}
	}

	return protocol.OutboundMessage{
		Type:          "SYNC",
		Players:       pSnap,
		Roster:        rosterRaw,
		Foods:         fSnap,
		Nests:         nSnap,
		NestMaterials: nmSnap,
		WildNests:     wnSnap,
		WorldTrophies: trSnap,
		BloodTrails:   bSnap,
		Events:        events,
		Chats:         chats,
		WorldTime:     s.WorldTime,
		Weather:       s.Weather,
		MigrationZone: mzPtr,
		WorldEvents:   wePtr,
		Quests:        quests,
	}
}
