package transport

import (
	"encoding/json"
	"log"
	"strings"
	"sync"
	"time"
	"unicode"

	"dino-server-v2/internal/engine"
	"dino-server-v2/internal/protocol"
)

func sanitizePlayerName(raw string) string {
	trimmed := strings.TrimSpace(raw)
	runes := make([]rune, 0, 20)
	for _, r := range trimmed {
		if r < 32 || unicode.IsControl(r) {
			continue
		}
		runes = append(runes, r)
		if len(runes) >= 20 {
			break
		}
	}
	name := strings.TrimSpace(string(runes))
	if name == "" {
		return "Wild Raptor"
	}
	return name
}

type WSRouter struct {
	engine      *engine.GameEngine
	broadcastFn func([]byte)
	chatMu      sync.Mutex
	lastChat    map[string]time.Time
}

func NewWSRouter(eng *engine.GameEngine) *WSRouter {
	return &WSRouter{
		engine:   eng,
		lastChat: make(map[string]time.Time),
	}
}

func (r *WSRouter) SetBroadcastFn(fn func([]byte)) {
	r.broadcastFn = fn
}

func (r *WSRouter) HandleMessage(
	clientID string,
	setName func(string),
	getName func() string,
	sendFn func([]byte) bool,
	rawMsg []byte,
) {
	if len(rawMsg) > 0 && rawMsg[0] == protocol.BinOpcodeMove {
		if payload, ok := protocol.DecodeBinaryMove(rawMsg); ok {
			r.engine.UpdatePlayerMoveFlight(clientID, payload.X, payload.Y, payload.Z, payload.Rotation, payload.AnimState, payload.IsFlying)
		}
		return
	}

	var inbound protocol.InboundMessage
	if err := json.Unmarshal(rawMsg, &inbound); err != nil {
		return
	}

	switch inbound.Type {
	case "JOIN":
		if r.engine.HasPlayer(clientID) {
			return
		}
		var payload protocol.JoinPayload
		if err := json.Unmarshal(inbound.Payload, &payload); err != nil {
			return
		}
		name := sanitizePlayerName(payload.Name)
		if setName != nil {
			setName(name)
		}
		modelType := strings.TrimSpace(payload.Model)
		if modelType == "" {
			modelType = "trex"
		}

		initResp := r.engine.AddPlayerAndBuildInitWithSlot(
			clientID,
			name,
			modelType,
			strings.TrimSpace(payload.AccountKey),
			payload.SlotIndex,
			strings.TrimSpace(payload.SkinID),
		)
		if respBytes, err := json.Marshal(initResp); err == nil {
			if !sendFn(respBytes) {
				r.engine.RemovePlayer(clientID)
				return
			}
		}
		log.Printf("[Router] Player joined: %s (%s) model=%s slot=%d", name, clientID, modelType, payload.SlotIndex)

	case "PROFILE_REQ":
		var payload protocol.ProfileReqPayload
		_ = json.Unmarshal(inbound.Payload, &payload)
		prof := r.engine.GetProfileDTO(payload.AccountKey)
		resp := protocol.OutboundMessage{Type: "PROFILE", Profile: &prof}
		if b, err := json.Marshal(resp); err == nil {
			sendFn(b)
		}

	case "REINCARNATE":
		r.engine.ProcessReincarnate(clientID)

	case "CHOOSE_DUAL_MOD":
		var payload protocol.ChooseDualModPayload
		if err := json.Unmarshal(inbound.Payload, &payload); err == nil {
			r.engine.ProcessChooseDualMod(clientID, payload.ModID)
		}

	case "SAFE_LOG":
		if prof, ok := r.engine.ProcessSafeLog(clientID); ok {
			if b, err := json.Marshal(protocol.OutboundMessage{Type: "PROFILE_STATE", Profile: &prof}); err == nil {
				sendFn(b)
			}
			if b, err := json.Marshal(protocol.OutboundMessage{Type: "SAFE_LOG_OK", Profile: &prof}); err == nil {
				sendFn(b)
			}
		}

	case "BUY_GENE_SHOP":
		var payload protocol.BuyGeneShopPayload
		if err := json.Unmarshal(inbound.Payload, &payload); err == nil {
			prof, err := r.engine.BuyGeneShop(payload.AccountKey, payload.ItemType, payload.ItemID)
			resp := protocol.OutboundMessage{Type: "PROFILE", Profile: &prof}
			if err != nil {
				resp.Message = err.Error()
			}
			if b, err := json.Marshal(resp); err == nil {
				sendFn(b)
			}
		}

	case "NEST_CREATE":
		r.engine.ProcessNestCreate(clientID)

	case "NEST_LAY_EGG":
		r.engine.ProcessNestLayEgg(clientID)

	case "NEST_APPLY_CATALYST":
		r.engine.ProcessNestApplyCatalyst(clientID)

	case "NEST_SWITCH_HEIR":
		var payload protocol.NestEggPayload
		if err := json.Unmarshal(inbound.Payload, &payload); err == nil {
			r.engine.ProcessNestSwitchHeir(clientID, payload.EggID)
		}

	case "NEST_STORE_EGG":
		var payload protocol.NestEggPayload
		if err := json.Unmarshal(inbound.Payload, &payload); err == nil {
			r.engine.ProcessNestStoreEgg(clientID, payload.EggID)
		}

	case "NEST_INVITE_EGG":
		var payload protocol.NestEggPayload
		if err := json.Unmarshal(inbound.Payload, &payload); err == nil {
			if nest, egg, ok := r.engine.ProcessNestInviteEgg(clientID, payload.EggID); ok && r.broadcastFn != nil {
				msg := protocol.OutboundMessage{
					Type: "EGG_INVITE",
					EggInvite: &protocol.EggInviteDTO{
						NestID:     nest.ID,
						EggID:      egg.ID,
						OwnerName:  nest.OwnerName,
						Species:    nest.Species,
						Generation: egg.Generation,
						Mutations:  egg.Mutations,
						Traits:     egg.Traits,
					},
				}
				if b, err := json.Marshal(msg); err == nil {
					r.broadcastFn(b)
				}
			}
		}

	case "NEST_ACCEPT_EGG":
		var payload protocol.NestEggPayload
		if err := json.Unmarshal(inbound.Payload, &payload); err == nil {
			r.engine.ProcessNestAcceptEgg(clientID, payload.NestID, payload.EggID)
		}

	case "CARRY_TOGGLE":
		r.engine.ProcessCarryToggle(clientID)

	case "LEAVE":
		r.engine.RemovePlayer(clientID)
		r.chatMu.Lock()
		delete(r.lastChat, clientID)
		r.chatMu.Unlock()

	case "RESPAWN":
		r.engine.RespawnPlayer(clientID)

	case "MOVE":
		var payload protocol.MovePayload
		if err := json.Unmarshal(inbound.Payload, &payload); err == nil {
			r.engine.UpdatePlayerMoveFlight(clientID, payload.X, payload.Y, payload.Z, payload.Rotation, payload.AnimState, payload.IsFlying)
		}

	case "ATTACK":
		var payload protocol.AttackPayload
		if err := json.Unmarshal(inbound.Payload, &payload); err == nil {
			r.engine.ProcessPlayerAttack(clientID, payload.AttackType)
		}

	case "SPECIAL":
		r.engine.ProcessPlayerSpecial(clientID)

	case "INTERACT":
		r.engine.ProcessInteract(clientID)

	case "CHAT":
		now := time.Now()
		r.chatMu.Lock()
		if prev, ok := r.lastChat[clientID]; ok && now.Sub(prev) < 600*time.Millisecond {
			r.chatMu.Unlock()
			return
		}
		r.lastChat[clientID] = now
		r.chatMu.Unlock()

		var payload protocol.ChatPayload
		if err := json.Unmarshal(inbound.Payload, &payload); err == nil {
			sender := ""
			if getName != nil {
				sender = getName()
			}
			if sender == "" {
				sender = "Dino"
			}
			r.engine.AddChatMessage(sender, payload.Text, false)
		}

	case "REST":
		r.engine.ToggleRest(clientID)

	case "CROUCH":
		var payload protocol.CrouchPayload
		if err := json.Unmarshal(inbound.Payload, &payload); err == nil {
			r.engine.SetCrouch(clientID, payload.Crouching)
		}

	case "ROAR":
		var payload protocol.RoarPayload
		if err := json.Unmarshal(inbound.Payload, &payload); err == nil {
			r.engine.ProcessRoar(clientID, payload.CallType)
		}

	case "PACK_INVITE":
		var payload protocol.PackPayload
		if err := json.Unmarshal(inbound.Payload, &payload); err == nil {
			r.engine.InviteToPack(clientID, payload.TargetID)
		}

	case "PACK_ACCEPT":
		r.engine.AcceptPackInvite(clientID)

	case "PACK_LEAVE":
		r.engine.LeavePack(clientID)

	case "TUNING":
		var payload protocol.TuningPayload
		if err := json.Unmarshal(inbound.Payload, &payload); err == nil {
			r.engine.SetAITuning(
				payload.BotVsBot,
				payload.BotAggroScale,
				payload.BotFleeHpRatio,
				payload.BotSeparation,
			)
		}
	}
}

func (r *WSRouter) HandleDisconnect(clientID string) {
	r.engine.RemovePlayer(clientID)
	r.chatMu.Lock()
	delete(r.lastChat, clientID)
	r.chatMu.Unlock()
}