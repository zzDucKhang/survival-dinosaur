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
	engine   *engine.GameEngine
	chatMu   sync.Mutex
	lastChat map[string]time.Time
}

func NewWSRouter(eng *engine.GameEngine) *WSRouter {
	return &WSRouter{
		engine:   eng,
		lastChat: make(map[string]time.Time),
	}
}

func (r *WSRouter) HandleMessage(
	clientID string,
	setName func(string),
	getName func() string,
	sendFn func([]byte) bool,
	rawMsg []byte,
) {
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

		initResp := r.engine.AddPlayerAndBuildInit(clientID, name, modelType)
		if respBytes, err := json.Marshal(initResp); err == nil {
			if !sendFn(respBytes) {
				r.engine.RemovePlayer(clientID)
				return
			}
		}
		log.Printf("[Router] Player joined: %s (%s) model=%s", name, clientID, modelType)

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
			r.engine.UpdatePlayerMove(clientID, payload.X, payload.Z, payload.Rotation, payload.AnimState)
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
	}
}

func (r *WSRouter) HandleDisconnect(clientID string) {
	r.engine.RemovePlayer(clientID)
	r.chatMu.Lock()
	delete(r.lastChat, clientID)
	r.chatMu.Unlock()
}