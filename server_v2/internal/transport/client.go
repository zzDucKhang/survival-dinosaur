package transport

import (
	"log"
	"sync"
	"time"

	"github.com/gorilla/websocket"
)

const (
	writeWait      = 10 * time.Second
	pongWait       = 60 * time.Second
	pingPeriod     = (pongWait * 9) / 10
	maxMessageSize = 8192
)

type Client struct {
	Hub    *Hub
	Conn   *websocket.Conn
	Send   chan []byte
	ID     string
	Name   string
	nameMu sync.RWMutex
	sendMu sync.Mutex
	closed bool
}

func (c *Client) SetName(name string) {
	c.nameMu.Lock()
	c.Name = name
	c.nameMu.Unlock()
}

func (c *Client) GetName() string {
	c.nameMu.RLock()
	name := c.Name
	c.nameMu.RUnlock()
	return name
}

func (c *Client) SendQueueLen() int {
	return len(c.Send)
}

func (c *Client) SendOrUnregister(msg []byte) {
	if !c.TrySend(msg) && !c.IsClosed() && c.Hub != nil {
		c.Hub.Unregister(c)
	}
}

func (c *Client) TrySend(msg []byte) bool {
	c.sendMu.Lock()
	defer c.sendMu.Unlock()
	if c.closed {
		return false
	}
	select {
	case c.Send <- msg:
		return true
	default:
		return false
	}
}

func (c *Client) IsClosed() bool {
	c.sendMu.Lock()
	closed := c.closed
	c.sendMu.Unlock()
	return closed
}

func (c *Client) CloseSend() {
	c.sendMu.Lock()
	if !c.closed {
		c.closed = true
		close(c.Send)
	}
	c.sendMu.Unlock()
}

func (c *Client) ReadPump() {
	defer func() {
		c.Hub.Unregister(c)
		_ = c.Conn.Close()
	}()

	c.Conn.SetReadLimit(maxMessageSize)
	_ = c.Conn.SetReadDeadline(time.Now().Add(pongWait))
	c.Conn.SetPongHandler(func(string) error {
		_ = c.Conn.SetReadDeadline(time.Now().Add(pongWait))
		return nil
	})

	sendFn := func(b []byte) bool {
		return c.TrySend(b)
	}

	for {
		_, message, err := c.Conn.ReadMessage()
		if err != nil {
			if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseAbnormalClosure) {
				log.Printf("[Client %s] Read error: %v", c.ID, err)
			}
			break
		}
		c.Hub.handler.HandleMessage(c.ID, c.SetName, c.GetName, sendFn, message)
	}
}

func (c *Client) WritePump() {
	ticker := time.NewTicker(pingPeriod)
	defer func() {
		ticker.Stop()
		_ = c.Conn.Close()
	}()

	for {
		select {
		case message, ok := <-c.Send:
			_ = c.Conn.SetWriteDeadline(time.Now().Add(writeWait))
			if !ok {
				_ = c.Conn.WriteMessage(websocket.CloseMessage, []byte{})
				return
			}
			msgType := websocket.BinaryMessage
			if len(message) > 0 && (message[0] == '{' || message[0] == '[') {
				msgType = websocket.TextMessage
			}
			if err := c.Conn.WriteMessage(msgType, message); err != nil {
				return
			}
		case <-ticker.C:
			_ = c.Conn.SetWriteDeadline(time.Now().Add(writeWait))
			if err := c.Conn.WriteMessage(websocket.PingMessage, nil); err != nil {
				return
			}
		}
	}
}