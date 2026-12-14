package main

import (
	"context"
	"errors"
	"fmt"
	"log"
	"net"
	"net/http"
	"os"
	"os/signal"
	"path/filepath"
	"runtime/debug"
	"strings"
	"syscall"
	"time"

	"dino-server-v2/internal/ai"
	"dino-server-v2/internal/config"
	"dino-server-v2/internal/engine"
	"dino-server-v2/internal/store"
	"dino-server-v2/internal/transport"
	"dino-server-v2/internal/world"
)

func getLocalLANIPs() []string {
	var ips []string
	addrs, err := net.InterfaceAddrs()
	if err != nil {
		return ips
	}
	for _, addr := range addrs {
		if ipNet, ok := addr.(*net.IPNet); ok && !ipNet.IP.IsLoopback() && !ipNet.IP.IsLinkLocalUnicast() {
			if ip4 := ipNet.IP.To4(); ip4 != nil {
				ips = append(ips, ip4.String())
			}
		}
	}
	return ips
}

func formatPortSuffix(addr string) string {
	if _, port, err := net.SplitHostPort(addr); err == nil && port != "" {
		return ":" + port
	}
	if strings.HasPrefix(addr, ":") {
		return addr
	}
	return ":" + addr
}

func displayMountedDir(dir string) string {
	if dir == "" {
		return "(not found)"
	}
	if abs, err := filepath.Abs(dir); err == nil {
		return abs
	}
	return dir
}

func main() {
	debug.SetGCPercent(200)
	debug.SetMemoryLimit(1 << 30)

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	cfg := config.LoadServerConfig()
	reg := config.LoadRegistry(cfg.SharedDir)
	wld := world.NewWorld(reg.World)
	memStore := store.NewMemoryStore(wld.CreateInitialPlants(), cfg.DefaultDay)
	profileStore := store.NewProfileStore(filepath.Join("data", "profiles.json"))
	profileStore.StartBackgroundFlush(ctx, 1500*time.Millisecond)
	botCtrl := ai.NewController(reg, wld)
	gameEngine := engine.NewGameEngine(cfg, reg, wld, memStore, botCtrl)
	gameEngine.SetProfileStore(profileStore)

	router := transport.NewWSRouter(gameEngine)
	hub := transport.NewHub(router)
	router.SetBroadcastFn(hub.Broadcast)

	go hub.Run(ctx)
	gameEngine.Start(ctx, hub)

	mux := http.NewServeMux()
	mux.HandleFunc("/ws", func(w http.ResponseWriter, r *http.Request) {
		transport.ServeWs(hub, w, r)
	})
	mux.HandleFunc("/api/status", func(w http.ResponseWriter, r *http.Request) {
		entitiesCount, foodsCount, worldTime, weather := gameEngine.StatusSummary()
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Access-Control-Allow-Origin", "*")
		fmt.Fprintf(
			w,
			`{"status":"ok","name":"Dino Isle Server v2","onlineClients":%d,"entitiesCount":%d,"foodsCount":%d,"worldTime":%.2f,"weather":"%s"}`,
			hub.ClientCount(),
			entitiesCount,
			foodsCount,
			worldTime,
			weather,
		)
	})
	transport.RegisterStaticRoutes(mux, cfg.PublicDir, cfg.WebDistDir)

	srv := &http.Server{
		Addr:              cfg.Port,
		Handler:           mux,
		ReadHeaderTimeout: 5 * time.Second,
	}

	portSuffix := formatPortSuffix(cfg.Port)
	go func() {
		log.Printf("📦 [Static] PublicDir=%q | WebDistDir=%q\n", displayMountedDir(cfg.PublicDir), displayMountedDir(cfg.WebDistDir))
		log.Printf("🦖 [DINO ISLE SERVER v2] Local: http://localhost%s\n", portSuffix)
		for _, ip := range getLocalLANIPs() {
			log.Printf("🌐 [LAN MULTIPLAYER] Máy khác cùng Wi-Fi mở link: http://%s%s\n", ip, portSuffix)
		}
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatalf("Fatal server error: %v", err)
		}
	}()

	<-ctx.Done()
	log.Println("[Main] Đang tắt server an toàn...")
	profileStore.Flush()
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	_ = srv.Shutdown(shutdownCtx)
}