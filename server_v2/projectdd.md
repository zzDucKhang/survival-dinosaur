# Project Dump | Root: `C:\Programing\Game\KhungLong\server_v2` | Generated: 2026-12-14 16:47:58 | Files: 56 | Raw: 307,321B
### `go.mod` | 76B | 2026-11-26 23:24:28
```mod
module dino-server-v2
go 1.22
require github.com/gorilla/websocket v1.5.3
```
### `cmd/server/main.go` | 3492B | 2026-12-07 15:51:04
```go
package main
import ("context"
"errors"
"fmt"
"log"
"net"
"net/http"
"os"
"os/signal"
"path/filepath"
"strings"
"syscall"
"time"
"dino-server-v2/internal/ai"
"dino-server-v2/internal/config"
"dino-server-v2/internal/engine"
"dino-server-v2/internal/store"
"dino-server-v2/internal/transport"
"dino-server-v2/internal/world")
func getLocalLANIPs() []string{var ips []string
addrs,err:=net.InterfaceAddrs()
if err!=nil{return ips}
for _,addr:=range addrs{if ipNet,ok:=addr.(*net.IPNet);ok&&!ipNet.IP.IsLoopback()&&!ipNet.IP.IsLinkLocalUnicast(){if ip4:=ipNet.IP.To4();ip4!=nil{ips=append(ips,ip4.String())}}}
return ips}
func formatPortSuffix(addr string) string{if _,port,err:=net.SplitHostPort(addr);err==nil&&port!=""{return ":" + port}
if strings.HasPrefix(addr,":"){return addr}
return ":" + addr}
func displayMountedDir(dir string) string{if dir==""{return "(not found)"}
if abs,err:=filepath.Abs(dir);err==nil{return abs}
return dir}
func main(){ctx,stop:=signal.NotifyContext(context.Background(),os.Interrupt,syscall.SIGTERM)
defer stop()
cfg:=config.LoadServerConfig()
reg:=config.LoadRegistry(cfg.SharedDir)
wld:=world.NewWorld(reg.World)
memStore:=store.NewMemoryStore(wld.CreateInitialPlants(),cfg.DefaultDay)
profileStore:=store.NewProfileStore(filepath.Join("data","profiles.json"))
botCtrl:=ai.NewController(reg,wld)
gameEngine:=engine.NewGameEngine(cfg,reg,wld,memStore,botCtrl)
gameEngine.SetProfileStore(profileStore)
router:=transport.NewWSRouter(gameEngine)
hub:=transport.NewHub(router)
router.SetBroadcastFn(hub.Broadcast)
go hub.Run(ctx)
gameEngine.Start(ctx,hub)
mux:=http.NewServeMux()
mux.HandleFunc("/ws",func(w http.ResponseWriter,r *http.Request){transport.ServeWs(hub,w,r)})
mux.HandleFunc("/api/status",func(w http.ResponseWriter,r *http.Request){entitiesCount,foodsCount,worldTime,weather:=gameEngine.StatusSummary()
w.Header().Set("Content-Type","application/json")
w.Header().Set("Access-Control-Allow-Origin","*")
fmt.Fprintf(w,`{"status":"ok","name":"Dino Isle Server v2","onlineClients":%d,"entitiesCount":%d,"foodsCount":%d,"worldTime":%.2f,"weather":"%s"}`,hub.ClientCount(),entitiesCount,foodsCount,worldTime,weather,)})
transport.RegisterStaticRoutes(mux,cfg.PublicDir,cfg.WebDistDir)
srv:=&http.Server{Addr: cfg.Port,Handler: mux,ReadHeaderTimeout: 5 * time.Second,}
portSuffix:=formatPortSuffix(cfg.Port)
go func(){log.Printf("📦 [Static] PublicDir=%q | WebDistDir=%q\n",displayMountedDir(cfg.PublicDir),displayMountedDir(cfg.WebDistDir))
log.Printf("🦖 [DINO ISLE SERVER v2] Local: http://localhost%s\n",portSuffix)
for _,ip:=range getLocalLANIPs(){log.Printf("🌐 [LAN MULTIPLAYER] Máy khác cùng Wi-Fi mở link: http://%s%s\n",ip,portSuffix)}
if err:=srv.ListenAndServe();err!=nil&&!errors.Is(err,http.ErrServerClosed){log.Fatalf("Fatal server error: %v",err)}}()
<-ctx.Done()
log.Println("[Main] Đang tắt server an toàn...")
shutdownCtx,cancel:=context.WithTimeout(context.Background(),5*time.Second)
defer cancel()
_=srv.Shutdown(shutdownCtx)}
```
### `data/profiles.json` | 1789B | 2026-12-12 15:53:51
```json
{"apex predator":{"accountKey":"apex predator","genePoints":3000,"unlockedSkins":["forest_moss","desert_gold","obsidian_scale","crimson_ridge"],"maxSlots":4,"slots":[]},"daisy":{"accountKey":"daisy","genePoints":350,"unlockedSkins":[],"maxSlots":3,"slots":[]},"daisyy":{"accountKey":"daisyy","genePoints":0,"unlockedSkins":[],"maxSlots":3,"slots":[]},"daisyye":{"accountKey":"daisyye","genePoints":95,"unlockedSkins":[],"maxSlots":3,"slots":[]},"daisyyeeeeeeeeeeeee":{"accountKey":"daisyyeeeeeeeeeeeee","genePoints":50,"unlockedSkins":[],"maxSlots":3,"slots":[]},"dep trai":{"accountKey":"dep trai","genePoints":2980,"unlockedSkins":[],"maxSlots":3,"slots":[]},"di":{"accountKey":"di","genePoints":0,"unlockedSkins":[],"maxSlots":3,"slots":[]},"dia":{"accountKey":"dia","genePoints":0,"unlockedSkins":[],"maxSlots":3,"slots":[]},"disa":{"accountKey":"disa","genePoints":0,"unlockedSkins":[],"maxSlots":3,"slots":[]},"disai":{"accountKey":"disai","genePoints":0,"unlockedSkins":[],"maxSlots":3,"slots":[]},"disaiye":{"accountKey":"disaiye","genePoints":385,"unlockedSkins":[],"maxSlots":3,"slots":[]},"dí":{"accountKey":"dí","genePoints":0,"unlockedSkins":[],"maxSlots":3,"slots":[]},"guest":{"accountKey":"guest","genePoints":0,"unlockedSkins":[],"maxSlots":3,"slots":[]}}
```
### `internal/ai/bot_spawner.go` | 1445B | 2026-12-04 15:09:10
```go
package ai
type botSpawnDef struct{id string
name string
model string
x float64
z float64
rot float64
growth float64}
var initialBotRoster=[]botSpawnDef{// 6 Bot Ăn Thịt
{"bot-baby-rex","Baby Rex [Nhỏ]","tyranno",26,22,0.4,0.38},{"bot-juvie-hunter","Juvie Stalker","t-rex",-36,30,1.2,0.58},{"bot-adult-vicious","Vicious Hunter","dino_hunter_deadly_shores_vicious",95,-25,-0.7,0.92},{"bot-apex-rex","Gorgon-Rex [Khổng Lồ]","trex",-75,-65,1.5,1.32},{"bot-roam-tyranno","Swift Tyranno","tyranno",145,95,2.2,0.78},{"bot-valley-rex","Valley Tyrant","trex",-155,-105,-1.1,1.15},// 6 Bot Ăn Cỏ
{"bot-baby-tricera","Baby Tricera [Nhỏ]","tricera",-24,-22,0.8,0.40},{"bot-juvie-stego","Young Stego","stego",42,48,-0.5,0.65},{"bot-adult-stego","Stego-Guardian","stego",-95,95,1.9,1.02},{"bot-adult-tricera","Tricera-Bull","tricera",125,-125,2.4,1.08},{"bot-baby-mammoth","Calf Mammoth [Nhỏ]","mammoth",-55,65,0.2,0.48},{"bot-titan-mammoth","Titan Mammoth [Khổng Lồ]","mammoth",-135,165,-2.0,1.30},}
func (c *Controller) SpawnInitial(spawnFn func(id,name,model string,x,z,rot,growth float64)){if c.world!=nil&&c.world.Cfg.InfiniteWorld{return}
for _,b:=range initialBotRoster{spawnFn(b.id,b.name,b.model,b.x,b.z,b.rot,b.growth)}}
```
### `internal/ai/dynamic_spawner.go` | 8665B | 2026-12-12 14:58:13
```go
package ai
import ("fmt"
"math"
"math/rand"
"sort"
"strings"
"time"
"dino-server-v2/internal/domain"
"dino-server-v2/internal/world")
const (dynamicSpawnerInterval=2.5
dynPlayerLocalRadius=210.0
dynPlayerLocalRadiusSq=dynPlayerLocalRadius * dynPlayerLocalRadius
dynMaxBotsNearPlayer=9
dynMaxServerBots=60
dynSpawnMinR=65.0
dynSpawnMaxR=140.0
dynMinHumanClearance=52.0
dynMinHumanClearanceSq=dynMinHumanClearance * dynMinHumanClearance
dynMaxGroundHeight=26.0
dynDespawnRadius=210.0
dynDespawnRadiusSq=dynDespawnRadius * dynDespawnRadius
dynIdleBotCap=12
dynCombatProtectSeconds=30.0
dynMaxSpawnAttempts=6
dynMaxSpawnPerPass=2)
var biomeSpeciesPools=map[world.BiomeId][]string{world.BiomePlains:{"tricera","stego","tyranno","t-rex"},world.BiomePineForest:{"stego","trex","tyranno","dino_hunter_deadly_shores_vicious"},world.BiomeSwamp:{"dino_hunter_deadly_shores_vicious","tyranno","stego"},world.BiomeDesert:{"t-rex","dino_hunter_deadly_shores_vicious","tricera"},world.BiomeHighlands:{"mammoth","trex","tricera"},}
var shortSpeciesNames=map[string]string{"trex": "Rex","t-rex": "Rex","tyranno": "Tyranno","dino_hunter_deadly_shores_vicious": "Stalker","tricera": "Tricera","stego": "Stego","mammoth": "Mammoth",}
func (c *Controller) stepDynamicSpawner(entities map[string]*domain.Entity,humans []*domain.Entity,now time.Time,){if c.world==nil||!c.world.Cfg.InfiniteWorld{return}
// Phòng trống người chơi: tạm dừng spawn mới và dọn Bot vượt quá 12 con.
if len(humans)==0{c.trimExcessIdleBots(entities,dynIdleBotCap,now)
return}
livingHumans:=make([]*domain.Entity,0,len(humans))
for _,h:=range humans{if !h.IsDead{livingHumans=append(livingHumans,h)}}
// Hủy Bot cách TẤT CẢ người chơi sống > 210m (giữ Bot đang giao chiến / bị khiêu khích < 30s).
totalBots:=0
for id,bot:=range entities{if !bot.IsAI{continue}
if bot.IsBoss||isBotProtectedInCombat(bot,now)||c.hasHumanWithinRadius(bot.X,bot.Z,humans,dynDespawnRadius,dynDespawnRadiusSq){totalBots++
continue}
delete(entities,id)}
if len(livingHumans)==0||totalBots>=dynMaxServerBots{return}
for _,player:=range livingHumans{if totalBots>=dynMaxServerBots{break}
totalAI,regularCount:=c.countLivingBotsDetailWithinRadius(entities,player.X,player.Z,dynPlayerLocalRadius,dynPlayerLocalRadiusSq)
if totalAI>=11&&regularCount>=2{continue}
spawned:=0
for regularCount < dynMaxBotsNearPlayer&&totalAI < 11&&spawned < dynMaxSpawnPerPass&&totalBots < dynMaxServerBots{bot:=c.trySpawnBotNearPlayer(player,livingHumans)
if bot==nil{break}
entities[bot.ID]=bot
regularCount++
totalAI++
totalBots++
spawned++}}}
func (c *Controller) trimExcessIdleBots(entities map[string]*domain.Entity,maxKeep int,now time.Time){var bots []*domain.Entity
for _,e:=range entities{if e.IsAI{bots=append(bots,e)}}
if len(bots)<=maxKeep{return}
// Ưu tiên giữ Bot đang giao chiến hoặc ở gần gốc (0, 0).
sort.Slice(bots,func(i,j int) bool{pi:=isBotProtectedInCombat(bots[i],now)
pj:=isBotProtectedInCombat(bots[j],now)
if pi!=pj{return pi}
di:=bots[i].X*bots[i].X + bots[i].Z*bots[i].Z
dj:=bots[j].X*bots[j].X + bots[j].Z*bots[j].Z
return di < dj})
for i:=maxKeep;i < len(bots);i++{delete(entities,bots[i].ID)}}
func isBotProtectedInCombat(bot *domain.Entity,now time.Time) bool{if bot.AI.ProvokedTimer > 0{return true}
return !bot.Timers.LastCombat.IsZero()&&now.Sub(bot.Timers.LastCombat).Seconds() < dynCombatProtectSeconds}
func isWithinRadiusOfAny(x,z float64,list []*domain.Entity,radiusSq float64) bool{for _,target:=range list{dx:=x - target.X
dz:=z - target.Z
if dx*dx+dz*dz<=radiusSq{return true}}
return false}
func (c *Controller) hasHumanWithinRadius(x,z float64,humans []*domain.Entity,radius,radiusSq float64) bool{if c.humanGrid!=nil{found:=false
c.humanGrid.QueryRadius(x,z,radius,func(target *domain.Entity){if found{return}
dx:=x - target.X
dz:=z - target.Z
if dx*dx+dz*dz<=radiusSq{found=true}})
return found}
return isWithinRadiusOfAny(x,z,humans,radiusSq)}
func (c *Controller) countLivingBotsDetailWithinRadius(entities map[string]*domain.Entity,x,z,radius,radiusSq float64) (totalAI,regularBots int){if c.entityGrid!=nil{c.entityGrid.QueryRadius(x,z,radius,func(e *domain.Entity){if !e.IsAI||e.IsDead{return}
dx:=e.X - x
dz:=e.Z - z
if dx*dx+dz*dz<=radiusSq{totalAI++
if !e.IsBoss&&e.AI.HomeNestID==""{regularBots++}}})
return totalAI,regularBots}
return countLivingBotsDetailWithinRadius(entities,x,z,radiusSq)}
func countLivingBotsDetailWithinRadius(entities map[string]*domain.Entity,x,z,radiusSq float64) (totalAI,regularBots int){for _,e:=range entities{if !e.IsAI||e.IsDead{continue}
dx:=e.X - x
dz:=e.Z - z
if dx*dx+dz*dz<=radiusSq{totalAI++
if !e.IsBoss&&e.AI.HomeNestID==""{regularBots++}}}
return totalAI,regularBots}
func (c *Controller) trySpawnBotNearPlayer(player *domain.Entity,humans []*domain.Entity) *domain.Entity{for attempt:=0;attempt < dynMaxSpawnAttempts;attempt++{angle:=rand.Float64() * 2 * math.Pi
dist:=dynSpawnMinR + rand.Float64()* (dynSpawnMaxR-dynSpawnMinR)
cx:=player.X + math.Cos(angle)*dist
cz:=player.Z + math.Sin(angle)*dist
if c.world.IsUnderWater(cx,cz)||c.world.GetTerrainHeight(cx,cz) > dynMaxGroundHeight{continue}
if c.hasHumanWithinRadius(cx,cz,humans,dynMinHumanClearance,dynMinHumanClearanceSq){continue}
biome:=c.world.SampleBiome(cx,cz)
spec:=c.pickSpeciesForBiome(biome.ID)
growth:=math.Round((0.42+rand.Float64()* (1.28-0.42))*1000) / 1000
radius,stepH:=domain.CalcEntityBody(spec.Client.TargetSize,growth)
rx,rz,ry:=c.world.ResolveObstacleCollision3D(cx,cz,radius,stepH)
if c.world.IsUnderWater(rx,rz)||ry > dynMaxGroundHeight{continue}
if c.hasHumanWithinRadius(rx,rz,humans,dynMinHumanClearance,dynMinHumanClearanceSq){continue}
c.spawnSeq++
scaledHP:=domain.ScaleMaxHP(spec.BaseMaxHP,growth)
bot:=&domain.Entity{ID: fmt.Sprintf("bot-dyn-%d",c.spawnSeq),Name: formatDynamicBotName(spec,growth),Model: spec.ID,Diet: spec.Diet,IsAI: true,X: rx,Y: ry,Z: rz,Rotation: rand.Float64() * 2 * math.Pi,AnimState: "idle",HP: scaledHP,MaxHP: scaledHP,BaseMaxHP: spec.BaseMaxHP,Stamina: 100.0,Hunger: 90.0,Thirst: 90.0,Growth: growth,CanFly: spec.CanFly,AI: domain.AIControl{State: StateWander,},}
c.pickRandomWaypoint(bot)
if c.entityGrid!=nil{c.entityGrid.Insert(rx,rz,bot)}
return bot}
return nil}
func (c *Controller) pickSpeciesForBiome(biomeID world.BiomeId) domain.SpeciesSpec{pool,ok:=biomeSpeciesPools[biomeID]
if !ok{pool=biomeSpeciesPools[world.BiomePlains]}
valid:=make([]domain.SpeciesSpec,0,len(pool))
for _,id:=range pool{if spec,exists:=c.reg.Species[strings.ToLower(id)];exists{valid=append(valid,spec)}}
if len(valid) > 0{return valid[rand.Intn(len(valid))]}
return c.reg.DefaultSpec}
func formatDynamicBotName(spec domain.SpeciesSpec,growth float64) string{shortName,ok:=shortSpeciesNames[strings.ToLower(spec.ID)]
if !ok{shortName=spec.Name}
stage:="Wild"
switch{case growth < 0.56:stage="Young"
case growth < 0.88:stage="Wild"
case growth < 1.12:stage="Fierce"
default:stage="Alpha"}
return stage + " " + shortName}
```
### `internal/ai/dynamic_spawner_test.go` | 5144B | 2026-12-07 00:36:32
```go
package ai
import ("math"
"testing"
"time"
"dino-server-v2/internal/config"
"dino-server-v2/internal/domain"
"dino-server-v2/internal/world")
func testAIRegistry() *config.Registry{return config.LoadRegistry("")}
func TestDynamicMobSpawnerAndSteerInfiniteWorld(t *testing.T){reg:=testAIRegistry()
reg.World.InfiniteWorld=true
wld:=world.NewWorld(reg.World)
ctrl:=NewController(reg,wld)
spawnInitialCalled:=0
ctrl.SpawnInitial(func(id,name,model string,x,z,rot,growth float64){spawnInitialCalled++})
if spawnInitialCalled!=0{t.Fatalf("expected SpawnInitial to skip fixed bots in InfiniteWorld, got %d",spawnInitialCalled)}
px,pz:=0.0,0.0
for probe:=800.0;probe<=4000.0;probe+=64.0{if !wld.IsUnderWater(probe,-probe)&&wld.GetTerrainHeight(probe,-probe) < 12.0{px,pz=probe,-probe
break}}
entities:=map[string]*domain.Entity{"human-1":{ID: "human-1",Name: "Explorer",Model: "trex",Diet: domain.DietCarnivore,IsAI: false,X: px,Z: pz},"bot-far":{ID: "bot-far",Name: "Old Bot",Model: "trex",Diet: domain.DietCarnivore,IsAI: true,X: px + 500,Z: pz + 500},"bot-provoked":{ID: "bot-provoked",Name: "Fighting Bot",Model: "stego",Diet: domain.DietHerbivore,IsAI: true,X: px + 500,Z: pz + 510,AI: domain.AIControl{ProvokedTimer: 10.0},},"bot-recent-combat":{ID: "bot-recent-combat",Name: "Recent Combat Bot",Model: "trex",Diet: domain.DietCarnivore,IsAI: true,X: px + 520,Z: pz + 500,Timers: domain.Timers{LastCombat: time.Now().Add(-15 * time.Second)},},"bot-old-combat":{ID: "bot-old-combat",Name: "Expired Combat Bot",Model: "trex",Diet: domain.DietCarnivore,IsAI: true,X: px + 540,Z: pz + 500,Timers: domain.Timers{LastCombat: time.Now().Add(-35 * time.Second)},},}
// Nhịp 1 (2.5s): bot xa ngoài combat & bot hết bảo vệ 30s bị hủy; bot provoked/trong 30s combat được giữ lại.
ctrl.Step(entities,map[string]*domain.WorldFood{},2.5,nil)
if _,exists:=entities["bot-far"];exists{t.Fatal("expected distant non-combat bot (>210m) to despawn")}
if _,exists:=entities["bot-old-combat"];exists{t.Fatal("expected distant bot with combat >30s ago to despawn")}
if _,exists:=entities["bot-provoked"];!exists{t.Fatal("expected provoked bot to be protected from despawn")}
if _,exists:=entities["bot-recent-combat"];!exists{t.Fatal("expected bot within 30s combat to be protected from despawn")}
// Kiểm tra trực tiếp trySpawnBotNearPlayer giữ vành đai 65..140m (cách mọi player >= 52m)
sampleBot:=ctrl.trySpawnBotNearPlayer(entities["human-1"],[]*domain.Entity{entities["human-1"]})
if sampleBot!=nil{sd:=math.Hypot(sampleBot.X-px,sampleBot.Z-pz)
if sd < dynMinHumanClearance||sd > dynSpawnMaxR+12.0{t.Fatalf("unexpected direct spawn distance %.2fm",sd)}}
// Chạy thêm để đủ số lượng Bot quanh người chơi
for step:=0;step < 5;step++{ctrl.Step(entities,map[string]*domain.WorldFood{},2.5,nil)}
nearCount:=0
for _,e:=range entities{if !e.IsAI||e.ID=="bot-provoked"||e.ID=="bot-recent-combat"{continue}
d:=math.Hypot(e.X-px,e.Z-pz)
if d > 210.0{t.Fatalf("unexpected bot outside 210m %.2fm around player: %+v",d,e)}
if e.Growth < 0.42||e.Growth > 1.28{t.Fatalf("unexpected bot growth %.3f",e.Growth)}
nearCount++}
if nearCount==0||nearCount > dynMaxBotsNearPlayer{t.Fatalf("expected 1..%d spawned bots near player, got %d",dynMaxBotsNearPlayer,nearCount)}
// Khi phòng trống (len(humans) == 0), dọn xuống <= 12 bots và dừng spawn mới
delete(entities,"human-1")
for i:=0;i < 15;i++{id:="extra-bot-" + string(rune('a'+i))
entities[id]=&domain.Entity{ID: id,IsAI: true,X: float64(i * 20),Z: 0,HP: 100,MaxHP: 100}}
ctrl.stepDynamicSpawner(entities,nil,time.Now())
aiTotal:=0
for _,e:=range entities{if e.IsAI{aiTotal++}}
if aiTotal > dynIdleBotCap{t.Fatalf("expected <= %d idle bots when room is empty, got %d",dynIdleBotCap,aiTotal)}
// Kiểm tra pickRandomWaypoint không ép bot ở xa về (0,0)
farBot:=&domain.Entity{ID: "far-wander",IsAI: true,X: 4000,Z: -4000}
ctrl.pickRandomWaypoint(farBot)
if math.Hypot(farBot.AI.TargetX-farBot.X,farBot.AI.TargetZ-farBot.Z) > 150.0{t.Fatalf("expected local infinite waypoint near (4000,-4000), got (%.1f, %.1f)",farBot.AI.TargetX,farBot.AI.TargetZ)}
// Kiểm tra StateFlee không bị steerAndMove ghi đè StateTimer
fleeBot:=&domain.Entity{ID: "flee-bot",IsAI: true,Model: "tricera",X: 0,Z: 0,Rotation: 0,AI: domain.AIControl{State: StateFlee,StateTimer: 3.0},}
ctrl.steerAndMove(fleeBot,0,50000,10.0,4.0,nil,0,0.1)
if fleeBot.AI.StateTimer!=3.0{t.Fatalf("expected StateFlee StateTimer untouched by steerAndMove, got %.2f",fleeBot.AI.StateTimer)}}
```
### `internal/ai/fsm.go` | 18315B | 2026-12-12 15:34:43
```go
package ai
import ("fmt"
"math"
"math/rand"
"sync"
"time"
"dino-server-v2/internal/config"
"dino-server-v2/internal/domain"
"dino-server-v2/internal/engine"
"dino-server-v2/internal/store"
"dino-server-v2/internal/world")
const (StateIdle="IDLE"
StateWander="WANDER"
StateGraze="GRAZE"
StateEat="EAT"
StateChase="CHASE"
StateAttack="ATTACK"
StateFlee="FLEE")
type AITuningConfig struct{BotVsBot bool
AggroScale float64
FleeHpRatio float64
SeparationForce float64}
type Controller struct{reg *config.Registry
world *world.World
spawnerAccum float64
wildNestAccum float64
spawnSeq uint64
tuningMu sync.RWMutex
tuning AITuningConfig
entityGrid *store.SpatialGrid[*domain.Entity]
humanGrid *store.SpatialGrid[*domain.Entity]
foodGrid *store.SpatialGrid[*domain.WorldFood]
foodGridReady bool}
func NewController(reg *config.Registry,wld *world.World) *Controller{return &Controller{reg: reg,world: wld,entityGrid: store.NewSpatialGrid[*domain.Entity](64.0,128),humanGrid: store.NewSpatialGrid[*domain.Entity](128.0,64),foodGrid: store.NewSpatialGrid[*domain.WorldFood](128.0,128),tuning: AITuningConfig{BotVsBot: true,AggroScale: 1.0,FleeHpRatio: 0.25,SeparationForce: 1.4,},}}
func (c *Controller) SetTuning(botVsBot bool,aggroScale,fleeHpRatio,separationForce float64){if aggroScale < 0.3{aggroScale=0.3} else if aggroScale > 2.5{aggroScale=2.5}
if fleeHpRatio < 0.05{fleeHpRatio=0.05} else if fleeHpRatio > 0.75{fleeHpRatio=0.75}
if separationForce < 0{separationForce=0} else if separationForce > 3.5{separationForce=3.5}
c.tuningMu.Lock()
c.tuning=AITuningConfig{BotVsBot: botVsBot,AggroScale: aggroScale,FleeHpRatio: fleeHpRatio,SeparationForce: separationForce,}
c.tuningMu.Unlock()}
func (c *Controller) getTuning() AITuningConfig{c.tuningMu.RLock()
cfg:=c.tuning
c.tuningMu.RUnlock()
return cfg}
func (c *Controller) Step(entities map[string]*domain.Entity,foods map[string]*domain.WorldFood,dt float64,onDeath engine.DeathCallback,) []domain.CombatEvent{var events []domain.CombatEvent
now:=time.Now()
if c.entityGrid==nil{c.entityGrid=store.NewSpatialGrid[*domain.Entity](64.0,128)}
if c.humanGrid==nil{c.humanGrid=store.NewSpatialGrid[*domain.Entity](128.0,64)}
if c.foodGrid==nil{c.foodGrid=store.NewSpatialGrid[*domain.WorldFood](128.0,128)}
c.entityGrid.Reset()
c.humanGrid.Reset()
c.foodGridReady=false
humans:=make([]*domain.Entity,0,16)
for _,e:=range entities{if !e.IsDead{c.entityGrid.Insert(e.X,e.Z,e)}
if !e.IsAI{humans=append(humans,e)
c.humanGrid.Insert(e.X,e.Z,e)}}
if c.world!=nil&&c.world.Cfg.InfiniteWorld{c.spawnerAccum+=dt
if c.spawnerAccum>=dynamicSpawnerInterval{c.spawnerAccum=0
c.stepDynamicSpawner(entities,humans,now)}}
tuning:=c.getTuning()
for _,bot:=range entities{if !bot.IsAI{continue}
if bot.AI.State==""{bot.AI.State=StateWander
c.pickRandomWaypoint(bot)}
if bot.MaxHP<=0{bot.MaxHP=120
bot.HP=120}
spec:=c.reg.GetSpecies(bot.Model)
bot.AI.StateTimer-=dt
if bot.AI.ProvokedTimer > 0{bot.AI.ProvokedTimer-=dt
if bot.AI.ProvokedTimer<=0{bot.AI.ProvokedByID=""}}
senseRange:=math.Max(spec.Bot.AggroRange*tuning.AggroScale,28.0)
targetEntity,targetDist:=findCombatTargets(bot,c.entityGrid,senseRange,tuning.BotVsBot)
if roarEvt:=c.evaluateTransitions(bot,spec,entities,targetEntity,targetDist,tuning,now);roarEvt!=nil{events=append(events,*roarEvt)}
if evt:=c.executeState(bot,spec,entities,foods,targetEntity,tuning,dt,now,onDeath);evt!=nil{events=append(events,*evt)}
if bot.AI.State==StateIdle||bot.AI.State==StateWander||bot.AI.State==StateGraze||bot.AI.State==StateEat{bot.IsFlying=false}
// Bot tự hồi +5 HP/s sau 30s ngoài giao chiến khi không truy đuổi
if (bot.AI.State==StateIdle||bot.AI.State==StateWander||bot.AI.State==StateGraze||bot.AI.State==StateEat)&&bot.HP < bot.MaxHP&&(bot.Timers.LastCombat.IsZero()||now.Sub(bot.Timers.LastCombat).Seconds()>=engine.OutOfCombatSeconds){bot.Timers.RegenTickAccum+=dt
if bot.Timers.RegenTickAccum>=1.0{bot.Timers.RegenTickAccum-=1.0
bot.HP=int(math.Min(float64(bot.MaxHP),float64(bot.HP+engine.OutOfCombatHealPS)))}} else{bot.Timers.RegenTickAccum=0}}
return events}
func (c *Controller) evaluateTransitions(bot *domain.Entity,spec domain.SpeciesSpec,entities map[string]*domain.Entity,targetEntity *domain.Entity,targetDist float64,tuning AITuningConfig,now time.Time,) *domain.CombatEvent{hpRatio:=float64(bot.HP) / float64(bot.MaxHP)
if bot.Diet==domain.DietHerbivore{isTankAdult:=(bot.Model=="tricera"||bot.Model=="stego"||bot.Model=="mammoth")&&bot.Growth>=0.72
shouldFlee:=bot.Growth < 0.72||hpRatio < math.Max(0.35,tuning.FleeHpRatio)
if shouldFlee&&targetEntity!=nil&&targetDist < 28.0&&(!isTankAdult||bot.AI.ProvokedByID==""){if bot.AI.State!=StateFlee{bot.AI.State=StateFlee
bot.AI.StateTimer=5.0}
bot.AI.TargetPlayerID=targetEntity.ID
return nil}
var aggressor *domain.Entity
if bot.AI.ProvokedByID!=""{if agg,ok:=entities[bot.AI.ProvokedByID];ok&&!agg.IsDead{aggressor=agg} else{bot.AI.ProvokedByID=""}}
if aggressor==nil&&isTankAdult&&targetEntity!=nil&&targetDist < 11.0{aggressor=targetEntity}
if aggressor!=nil{aSpec:=c.reg.GetSpecies(aggressor.Model)
d:=math.Hypot(aggressor.X-bot.X,aggressor.Z-bot.Z)
inVert:=domain.IsWithinVerticalMeleeReach(bot,spec.Client.TargetSize,aggressor,aSpec.Client.TargetSize,0.35)
canHitNow,_,_,_:=domain.CheckMouthMeleeHit(bot,spec.Client.TargetSize,aggressor,aSpec.Client.TargetSize,bot.Model=="stego",0.35,0.25)
if !inVert&&!bot.CanFly&&aggressor.IsFlying{bot.AI.ProvokedByID=""
bot.AI.TargetPlayerID=""
bot.AI.State=StateWander
c.pickRandomWaypoint(bot)} else if canHitNow||(bot.AI.State==StateAttack&&inVert&&d<=7.5){bot.AI.State=StateAttack
bot.AI.TargetPlayerID=aggressor.ID} else if d<=28.0{bot.AI.State=StateChase
bot.AI.TargetPlayerID=aggressor.ID} else{bot.AI.ProvokedByID=""
bot.AI.TargetPlayerID=""
bot.AI.State=StateWander
c.pickRandomWaypoint(bot)}} else if bot.AI.State==StateChase||bot.AI.State==StateAttack{bot.AI.TargetPlayerID=""
bot.AI.State=StateWander
c.pickRandomWaypoint(bot)}
return nil}
isBaby:=bot.Growth < 0.50
if (hpRatio < tuning.FleeHpRatio||(isBaby&&targetEntity!=nil&&targetEntity.Growth > bot.Growth+0.2))&&targetEntity!=nil&&targetDist < 28.0{if bot.AI.State!=StateFlee{bot.AI.State=StateFlee
bot.AI.StateTimer=5.0}
bot.AI.TargetPlayerID=targetEntity.ID
return nil}
if bot.AI.State==StateFlee{return nil}
bRad,_:=domain.CalcEntityBody(spec.Client.TargetSize,bot.Growth)
biteRange:=math.Max(2.6,bRad*2.1)
exitBiteRange:=biteRange + 1.6
if bot.AI.State==StateAttack&&bot.AI.TargetPlayerID!=""{if curTarget,ok:=entities[bot.AI.TargetPlayerID];ok&&!curTarget.IsDead{curSpec:=c.reg.GetSpecies(curTarget.Model)
if !bot.CanFly&&curTarget.IsFlying&&!domain.IsWithinVerticalMeleeReach(bot,spec.Client.TargetSize,curTarget,curSpec.Client.TargetSize,0.35){bot.AI.TargetPlayerID=""
bot.AI.State=StateWander
c.pickRandomWaypoint(bot)
return nil}
curDist:=math.Hypot(curTarget.X-bot.X,curTarget.Z-bot.Z)
if curDist<=exitBiteRange{return nil}}}
aggroRange:=spec.Bot.AggroRange * tuning.AggroScale
if targetEntity!=nil&&targetEntity.IsCrouching{aggroRange*=0.5}
targetHitNow:=false
if targetEntity!=nil{tSpec:=c.reg.GetSpecies(targetEntity.Model)
targetHitNow,_,_,_=domain.CheckMouthMeleeHit(bot,spec.Client.TargetSize,targetEntity,tSpec.Client.TargetSize,bot.Model=="stego",0.35,0.25)}
if targetEntity!=nil&&targetHitNow{bot.AI.State=StateAttack
bot.AI.TargetPlayerID=targetEntity.ID} else if targetEntity!=nil&&targetDist<=aggroRange{wasPassive:=bot.AI.State==StateIdle||bot.AI.State==StateWander||bot.AI.State==StateGraze||bot.AI.State==StateEat
bot.AI.State=StateChase
bot.AI.TargetPlayerID=targetEntity.ID
if wasPassive&&(bot.Timers.LastRoar.IsZero()||now.Sub(bot.Timers.LastRoar)>=18*time.Second){bot.Timers.LastRoar=now
bot.AnimState="roar"
return &domain.CombatEvent{ID: fmt.Sprintf("ai-roar-%d-%s",now.UnixNano(),bot.ID),AttackerID: bot.ID,TargetID: bot.ID,Damage: 1,TargetHP: bot.HP,AttackType: "roar",X: bot.X,Y: bot.Y + 2.5,Z: bot.Z,}}} else if bot.AI.State==StateChase||bot.AI.State==StateAttack{bot.AI.TargetPlayerID=""
bot.AI.State=StateWander
c.pickRandomWaypoint(bot)}
return nil}
func (c *Controller) executeState(bot *domain.Entity,spec domain.SpeciesSpec,entities map[string]*domain.Entity,foods map[string]*domain.WorldFood,threatEntity *domain.Entity,tuning AITuningConfig,dt float64,now time.Time,onDeath engine.DeathCallback,) *domain.CombatEvent{switch bot.AI.State{case StateIdle:bot.AnimState="idle"
if bot.AI.StateTimer<=0{desiredFood:="plant"
if bot.Diet==domain.DietCarnivore{desiredFood="meat"}
if rand.Float64() < 0.45{if !c.foodGridReady{c.foodGrid.Reset()
for _,f:=range foods{if f.Amount > 0{c.foodGrid.Insert(f.X,f.Z,f)}}
c.foodGridReady=true}
if foodNode:=findNearestFood(bot,c.foodGrid,desiredFood);foodNode!=nil{bot.AI.TargetX=foodNode.X + (rand.Float64()-0.5)*3.5
bot.AI.TargetZ=foodNode.Z + (rand.Float64()-0.5)*3.5
bot.AI.StateTimer=14.0
bot.AI.State=StateGraze
return nil}}
bot.AI.State=StateWander
c.pickRandomWaypoint(bot)}
case StateGraze:dx,dz:=bot.AI.TargetX-bot.X,bot.AI.TargetZ-bot.Z
if dx*dx+dz*dz < 12.25{bot.AI.State=StateEat
bot.AI.StateTimer=2.2
bot.AnimState="eat"} else if bot.AI.StateTimer<=0{bot.AI.State=StateIdle
bot.AI.StateTimer=3.0 + rand.Float64()*3.0
bot.AnimState="idle"} else{c.steerAndMove(bot,bot.AI.TargetX,bot.AI.TargetZ,4.6,2.0,entities,tuning.SeparationForce,dt)
bot.AnimState="walk"}
case StateEat:bot.AnimState="eat"
desiredYaw:=math.Atan2(bot.AI.TargetX-bot.X,bot.AI.TargetZ-bot.Z)
bot.Rotation=lerpAngle(bot.Rotation,desiredYaw,math.Min(1.0,dt*4.0))
if bot.AI.StateTimer<=0{bot.AI.State=StateIdle
bot.AI.StateTimer=3.0 + rand.Float64()*3.0
bot.AnimState="idle"
if bot.HP < bot.MaxHP{bot.HP=int(math.Min(float64(bot.MaxHP),float64(bot.HP+15)))}}
case StateWander:dx,dz:=bot.AI.TargetX-bot.X,bot.AI.TargetZ-bot.Z
if dx*dx+dz*dz < 20.25||bot.AI.StateTimer<=0{bot.AI.State=StateIdle
bot.AI.StateTimer=2.0 + rand.Float64()*3.0
bot.AnimState="idle"} else{c.steerAndMove(bot,bot.AI.TargetX,bot.AI.TargetZ,spec.Bot.WalkSpeed,2.1,entities,tuning.SeparationForce,dt)
bot.AnimState="walk"}
case StateChase:target,ok:=entities[bot.AI.TargetPlayerID]
if !ok||target.IsDead{bot.AI.TargetPlayerID=""
bot.AI.State=StateWander
bot.IsFlying=false
c.pickRandomWaypoint(bot)
return nil}
distToChase:=math.Hypot(target.X-bot.X,target.Z-bot.Z)
if bot.CanFly&&distToChase > 14.0{bot.IsFlying=true} else if bot.CanFly&&distToChase<=10.0{bot.IsFlying=true}
c.steerAndMove(bot,target.X,target.Z,spec.Bot.SprintSpeed,3.5,entities,tuning.SeparationForce,dt)
if bot.CanFly&&bot.IsFlying&&c.world!=nil{gy:=c.world.GetEntityGroundHeight(bot.X,bot.Z)
targetAlt:=gy + 3.2
if distToChase<=14.0{targetAlt=gy + 1.5}
bot.Y+=(targetAlt - bot.Y) * math.Min(1.0,dt*5.0)}
if !bot.Timers.LastRoar.IsZero()&&now.Sub(bot.Timers.LastRoar) < 600*time.Millisecond{bot.AnimState="roar"} else{bot.AnimState="run"}
case StateAttack:target,ok:=entities[bot.AI.TargetPlayerID]
if !ok||target.IsDead{bot.AI.TargetPlayerID=""
bot.AI.State=StateWander
bot.IsFlying=false
c.pickRandomWaypoint(bot)
return nil}
if bot.CanFly{bot.IsFlying=true
if c.world!=nil{gy:=c.world.GetEntityGroundHeight(bot.X,bot.Z)
bot.Y+=((gy + 1.5) - bot.Y) * math.Min(1.0,dt*6.0)}}
enterRange:=6.0 + bot.Growth*1.2
if bot.Diet==domain.DietHerbivore{enterRange=7.2
if bot.Model=="stego"{enterRange=8.4}}
distToTarget:=math.Hypot(target.X-bot.X,target.Z-bot.Z)
if distToTarget > enterRange*0.78{c.steerAndMove(bot,target.X,target.Z,spec.Bot.WalkSpeed*0.45,5.0,entities,tuning.SeparationForce,dt)} else{desiredYaw:=math.Atan2(target.X-bot.X,target.Z-bot.Z)
bot.Rotation=lerpAngle(bot.Rotation,desiredYaw,math.Min(1.0,dt*5.0))}
const cooldown=1650 * time.Millisecond
if now.Sub(bot.Timers.LastAttack)>=cooldown{tSpec:=c.reg.GetSpecies(target.Model)
canHit,_,_,_:=domain.CheckMouthMeleeHit(bot,spec.Client.TargetSize,target,tSpec.Client.TargetSize,bot.Model=="stego",0.25,0.25,)
if !canHit{if !bot.CanFly&&target.IsFlying&&!domain.IsWithinVerticalMeleeReach(bot,spec.Client.TargetSize,target,tSpec.Client.TargetSize,0.35){bot.AI.TargetPlayerID=""
bot.AI.State=StateWander
c.pickRandomWaypoint(bot)} else{bot.AI.State=StateChase}
return nil}
bot.Timers.LastAttack=now
attackType:="bite"
animName:="bite"
dmgFloat:=spec.Bot.BaseDamage * (0.55 + 0.55*bot.Growth)
if bot.Model=="stego"{attackType="tail"
animName="tail"
target.BleedTimer=math.Max(target.BleedTimer,4.0)} else if (bot.Model=="tricera"||bot.Model=="mammoth")&&bot.AI.ProvokedByID!=""&&bot.Growth>=0.75&&(bot.Timers.LastSpecial.IsZero()||now.Sub(bot.Timers.LastSpecial)>=10*time.Second){bot.Timers.LastSpecial=now
attackType="bonebreak"
dmgFloat*=1.35
target.BoneBreakTimer=math.Max(target.BoneBreakTimer,3.5)
dx:=target.X - bot.X
dz:=target.Z - bot.Z
dist:=math.Hypot(dx,dz)
if dist > 0.01&&c.world!=nil{tSpec:=c.reg.GetSpecies(target.Model)
tRad,tStepH:=domain.CalcEntityBody(tSpec.Client.TargetSize,target.Growth)
kx,kz,ky:=c.world.ResolveObstacleCollision3D(target.X+ (dx/dist)*7.5,target.Z+ (dz/dist)*7.5,tRad,tStepH,)
target.X=kx
target.Z=kz
target.Y=ky}} else if (bot.Model=="trex"||bot.Model=="t-rex")&&bot.Growth>=0.95&&(bot.Timers.LastSpecial.IsZero()||now.Sub(bot.Timers.LastSpecial)>=12*time.Second){bot.Timers.LastSpecial=now
attackType="bonebreak"
dmgFloat*=1.35
target.BoneBreakTimer=math.Max(target.BoneBreakTimer,3.5)}
bot.AnimState=animName
if target.IsResting{dmgFloat*=1.4}
dmg:=int(math.Round(dmgFloat))
targetSpec:=c.reg.GetSpecies(target.Model)
_,tStepH:=domain.CalcEntityBody(targetSpec.Client.TargetSize,target.Growth)
hitX,hitY,hitZ:=target.X,target.Y+math.Max(0.7,tStepH*1.15),target.Z
target.Timers.LastCombat=now
target.CombatTimerLeft=engine.OutOfCombatSeconds
bot.Timers.LastCombat=now
target.HP-=dmg
if bot.Diet==domain.DietCarnivore{target.BleedTimer=math.Max(target.BleedTimer,5.0)}
if target.IsAI&&target.Diet==domain.DietHerbivore{target.AI.ProvokedByID=bot.ID
target.AI.ProvokedTimer=12.0}
isKill:=false
if target.HP<=0{isKill=true
if attackType=="bonebreak"{attackType="special"}
if onDeath!=nil{onDeath(target,bot,bot.Name,now)}
bot.AI.TargetPlayerID=""
bot.AI.State=StateWander
c.pickRandomWaypoint(bot)}
return &domain.CombatEvent{ID: fmt.Sprintf("evt-%d-%s",now.UnixNano(),bot.ID),AttackerID: bot.ID,TargetID: target.ID,Damage: dmg,TargetHP: target.HP,IsKill: isKill,AttackType: attackType,X: hitX,Y: hitY,Z: hitZ,}} else if now.Sub(bot.Timers.LastAttack) > 550*time.Millisecond{bot.AnimState="idle"}
case StateFlee:fleeTarget:=threatEntity
if bot.AI.TargetPlayerID!=""{if t,ok:=entities[bot.AI.TargetPlayerID];ok&&!t.IsDead{fleeTarget=t}}
if fleeTarget!=nil{awayX:=bot.X + (bot.X - fleeTarget.X)
awayZ:=bot.Z + (bot.Z - fleeTarget.Z)
c.steerAndMove(bot,awayX,awayZ,11.2,4.0,entities,tuning.SeparationForce,dt)
bot.AnimState="run"}
if bot.AI.StateTimer<=0{bot.AI.State=StateWander
c.pickRandomWaypoint(bot)}}
return nil}
```
### `internal/ai/nest_manager.go` | 6371B | 2026-12-07 15:57:13
```go
package ai
import ("fmt"
"math"
"math/rand"
"time"
"dino-server-v2/internal/domain"
"dino-server-v2/internal/world")
const (wildNestInterval=3.0
wildNestDespawnDistSq=260.0 * 260.0
wildNestMinPerPlayer=2
wildNestMaxPerPlayer=3
wildNestLocalRadiusSq=205.0 * 205.0
wildNestGuardPatrolSq=24.0 * 24.0
wildNestDetectNormalSq=18.0 * 18.0
wildNestDetectCrouchSq=7.5 * 7.5)
type wildNestBiomeSpec struct{Species string
Tier int
RewardDNA int
MaxHP int}
var wildNestBiomeTable=map[world.BiomeId]wildNestBiomeSpec{world.BiomePlains:{Species: "stego",Tier: 1,RewardDNA: 65,MaxHP: 450},world.BiomeSwamp:{Species: "dino_hunter_deadly_shores_vicious",Tier: 2,RewardDNA: 95,MaxHP: 650},world.BiomeDesert:{Species: "tricera",Tier: 2,RewardDNA: 100,MaxHP: 750},world.BiomePineForest:{Species: "trex",Tier: 3,RewardDNA: 150,MaxHP: 950},world.BiomeHighlands:{Species: "mammoth",Tier: 3,RewardDNA: 160,MaxHP: 1100},}
func (c *Controller) StepWildNests(entities map[string]*domain.Entity,wildNests map[string]*domain.WildNest,dt float64,) bool{if c.world==nil||!c.world.Cfg.InfiniteWorld{return false}
dirty:=false
livingHumans:=make([]*domain.Entity,0,8)
for _,e:=range entities{if !e.IsAI&&!e.IsDead{livingHumans=append(livingHumans,e)}}
// Patrol & stealth detection cho lính gác tổ hoang dã mỗi tick
for _,bot:=range entities{if !bot.IsAI||bot.AI.HomeNestID==""{continue}
nest:=wildNests[bot.AI.HomeNestID]
if nest==nil{bot.AI.HomeNestID=""
continue}
if bot.AI.ProvokedTimer<=0{dxN:=bot.X - nest.X
dzN:=bot.Z - nest.Z
if dxN*dxN+dzN*dzN > wildNestGuardPatrolSq{bot.AI.TargetX=nest.X + (rand.Float64()-0.5)*10.0
bot.AI.TargetZ=nest.Z + (rand.Float64()-0.5)*10.0
bot.AI.State=StateWander
bot.AI.StateTimer=4.0}
for _,h:=range livingHumans{detectSq:=wildNestDetectNormalSq
if h.IsCrouching{detectSq=wildNestDetectCrouchSq}
dNestSq:=(h.X-nest.X)* (h.X-nest.X) + (h.Z-nest.Z)* (h.Z-nest.Z)
dBotSq:=(h.X-bot.X)* (h.X-bot.X) + (h.Z-bot.Z)* (h.Z-bot.Z)
if dNestSq<=detectSq||dBotSq<=detectSq{bot.AI.ProvokedByID=h.ID
bot.AI.ProvokedTimer=14.0
bot.AI.TargetPlayerID=h.ID
bot.AI.State=StateChase
break}}}}
c.wildNestAccum+=dt
if c.wildNestAccum < wildNestInterval{return dirty}
c.wildNestAccum=0
// Dọn tổ xa > 260m khỏi tất cả người chơi sống
for id,wn:=range wildNests{if len(livingHumans)==0||!isWildNestNearAny(wn,livingHumans,wildNestDespawnDistSq){for _,gID:=range wn.GuardIDs{if g:=entities[gID];g!=nil&&g.AI.ProvokedTimer<=0{delete(entities,gID)}}
delete(wildNests,id)
dirty=true}}
if len(livingHumans)==0{return dirty}
for _,player:=range livingHumans{localCount:=0
for _,wn:=range wildNests{dx:=wn.X - player.X
dz:=wn.Z - player.Z
if dx*dx+dz*dz<=wildNestLocalRadiusSq{localCount++}}
if localCount>=wildNestMinPerPlayer{continue}
for localCount < wildNestMaxPerPlayer{wn:=c.trySpawnWildNest(player,livingHumans,wildNests)
if wn==nil{break}
wildNests[wn.ID]=wn
c.spawnWildNestGuards(wn,entities)
localCount++
dirty=true}}
return dirty}
func isWildNestNearAny(wn *domain.WildNest,humans []*domain.Entity,maxSq float64) bool{for _,h:=range humans{dx:=wn.X - h.X
dz:=wn.Z - h.Z
if dx*dx+dz*dz<=maxSq{return true}}
return false}
func (c *Controller) trySpawnWildNest(anchor *domain.Entity,humans []*domain.Entity,existing map[string]*domain.WildNest,) *domain.WildNest{for attempt:=0;attempt < 6;attempt++{ang:=rand.Float64() * 2.0 * math.Pi
dist:=95.0 + rand.Float64()*100.0
x:=anchor.X + math.Cos(ang)*dist
z:=anchor.Z + math.Sin(ang)*dist
if c.world.IsUnderWater(x,z){continue}
y:=c.world.GetEntityGroundHeight(x,z)
if y > dynMaxGroundHeight{continue}
tooClose:=false
for _,h:=range humans{if (h.X-x)* (h.X-x)+ (h.Z-z)* (h.Z-z) < 65.0*65.0{tooClose=true
break}}
if tooClose{continue}
for _,wn:=range existing{if (wn.X-x)* (wn.X-x)+ (wn.Z-z)* (wn.Z-z) < 55.0*55.0{tooClose=true
break}}
if tooClose{continue}
biome:=c.world.SampleBiome(x,z)
cfg,ok:=wildNestBiomeTable[biome.ID]
if !ok{cfg=wildNestBiomeTable[world.BiomePlains]}
c.spawnSeq++
return &domain.WildNest{ID: fmt.Sprintf("wnest-%d-%d",time.Now().Unix()%10000,c.spawnSeq),BiomeID: uint8(biome.ID),Species: cfg.Species,Tier: cfg.Tier,X: math.Round(x*100) / 100,Y: math.Round(y*100) / 100,Z: math.Round(z*100) / 100,HP: cfg.MaxHP,MaxHP: cfg.MaxHP,EggCount: 2 + rand.Intn(2),RewardDNA: cfg.RewardDNA,}}
return nil}
func (c *Controller) spawnWildNestGuards(wn *domain.WildNest,entities map[string]*domain.Entity){spec:=c.reg.GetSpecies(wn.Species)
growth:=0.85 + float64(wn.Tier)*0.12
if growth > 1.2{growth=1.2}
scaledHP:=domain.ScaleMaxHP(spec.BaseMaxHP,growth)
for i:=0;i < 2;i++{ang:=float64(i)*math.Pi + rand.Float64()*0.7
dist:=6.0 + rand.Float64()*6.0
gx:=wn.X + math.Cos(ang)*dist
gz:=wn.Z + math.Sin(ang)*dist
gy:=c.world.GetEntityGroundHeight(gx,gz)
c.spawnSeq++
id:=fmt.Sprintf("wguard-%d",c.spawnSeq)
entities[id]=&domain.Entity{ID: id,Name: fmt.Sprintf("Lính Gác %s",spec.Name),Model: spec.ID,Diet: spec.Diet,IsAI: true,X: math.Round(gx*100) / 100,Y: math.Round(gy*100) / 100,Z: math.Round(gz*100) / 100,Rotation: rand.Float64() * 2 * math.Pi,AnimState: "idle",HP: scaledHP,MaxHP: scaledHP,BaseMaxHP: spec.BaseMaxHP,Hunger: 95.0,Thirst: 95.0,Growth: growth,AI: domain.AIControl{State: StateWander,TargetX: wn.X,TargetZ: wn.Z,HomeNestID: wn.ID,},}
wn.GuardIDs=append(wn.GuardIDs,id)}}
```
### `internal/ai/perception.go` | 2078B | 2026-12-12 15:34:43
```go
package ai
import ("math"
"dino-server-v2/internal/domain"
"dino-server-v2/internal/store")
func findCombatTargets(bot *domain.Entity,grid *store.SpatialGrid[*domain.Entity],maxSenseRange float64,botVsBotEnabled bool,) (*domain.Entity,float64){var best *domain.Entity
bestScore:=math.MaxFloat64
bestDist:=math.MaxFloat64
maxSq:=maxSenseRange * maxSenseRange
grid.QueryRadius(bot.X,bot.Z,maxSenseRange,func(target *domain.Entity){if target.ID==bot.ID||target.IsDead{return}
if target.IsAI&&!botVsBotEnabled{return}
if bot.Diet==domain.DietCarnivore{if target.IsAI&&target.Diet==domain.DietCarnivore{if target.Growth>=bot.Growth*0.88{return}}} else{// Ăn cỏ chỉ nhận diện loài ăn thịt là mối đe dọa
if target.Diet!=domain.DietCarnivore{return}}
dx:=target.X - bot.X
dz:=target.Z - bot.Z
dSq:=dx*dx + dz*dz
if dSq > maxSq{return}
// Bot mặt đất không săn/cắn mục tiêu đang bay cao trên trời
if !bot.CanFly&&target.IsFlying&&target.Y-bot.Y > 4.5{return}
dist:=math.Sqrt(dSq)
score:=dist
if bot.Diet==domain.DietCarnivore&&target.MaxHP > 0&&target.HP < target.MaxHP{score*=0.78}
if score < bestScore{bestScore=score
best=target
bestDist=dist}})
return best,bestDist}
const (maxFoodSenseDist=180.0
maxFoodSenseDistSq=maxFoodSenseDist * maxFoodSenseDist)
func findNearestFood(bot *domain.Entity,grid *store.SpatialGrid[*domain.WorldFood],foodType string,) *domain.WorldFood{var closest *domain.WorldFood
minDistSq:=maxFoodSenseDistSq
grid.QueryRadius(bot.X,bot.Z,maxFoodSenseDist,func(f *domain.WorldFood){if f.Type!=foodType||f.Amount<=0{return}
dx:=f.X - bot.X
dz:=f.Z - bot.Z
dSq:=dx*dx + dz*dz
if dSq < minDistSq{minDistSq=dSq
closest=f}})
return closest}
```
### `internal/ai/steering.go` | 5559B | 2026-12-12 14:57:53
```go
package ai
import ("math"
"math/rand"
"dino-server-v2/internal/domain")
func (c *Controller) pickRandomWaypoint(bot *domain.Entity){if c.world==nil{return}
isInfinite:=c.world.Cfg.InfiniteWorld
for i:=0;i < 10;i++{angle:=rand.Float64() * 2 * math.Pi
step:=30.0 + rand.Float64()*85.0
wx:=bot.X + math.Cos(angle)*step
wz:=bot.Z + math.Sin(angle)*step
if isInfinite{if !c.world.IsUnderWater(wx,wz)&&c.world.GetEntityGroundHeight(wx,wz)<=26.0{bot.AI.TargetX=wx
bot.AI.TargetZ=wz
bot.AI.StateTimer=10.0 + rand.Float64()*10.0
return}
continue}
if math.Abs(wx) < 350.0&&math.Abs(wz) < 350.0&&!c.world.IsNearWater(wx,wz)&&c.world.GetEntityGroundHeight(wx,wz) < 22.0{bot.AI.TargetX=wx
bot.AI.TargetZ=wz
bot.AI.StateTimer=10.0 + rand.Float64()*10.0
return}}
if isInfinite{bot.AI.TargetX=bot.X + (rand.Float64()-0.5)*70.0
bot.AI.TargetZ=bot.Z + (rand.Float64()-0.5)*70.0
bot.AI.StateTimer=8.0 + rand.Float64()*4.0
return}
bot.AI.TargetX=(rand.Float64() - 0.5) * 140.0
bot.AI.TargetZ=(rand.Float64() - 0.5) * 140.0
bot.AI.StateTimer=12.0}
func (c *Controller) isSteerHazard(bot *domain.Entity,nx,nz float64) bool{if c.world.GetEntityGroundHeight(nx,nz) > 26.0{return true}
if c.world.Cfg.InfiniteWorld&&bot.AI.State!=StateChase&&!c.world.IsUnderWater(bot.X,bot.Z)&&c.world.IsUnderWater(nx,nz){return true}
return false}
func (c *Controller) steerAndMove(bot *domain.Entity,targetX,targetZ,speed,turnRate float64,entities map[string]*domain.Entity,separationForce float64,dt float64,){if c.world==nil{return}
if bot.BoneBreakTimer > 0{speed*=0.45
turnRate*=0.70}
dx:=targetX - bot.X
dz:=targetZ - bot.Z
dirLen:=math.Hypot(dx,dz)
dirX,dirZ:=0.0,0.0
if dirLen > 1e-4{dirX=dx / dirLen
dirZ=dz / dirLen}
spec:=c.reg.GetSpecies(bot.Model)
radius,stepH:=domain.CalcEntityBody(spec.Client.TargetSize,bot.Growth)
// Lực tách đàn mềm (Separation) tránh Bot chồng lên nhau (dùng SpatialGrid thay vì duyệt O(N))
if separationForce > 0&&c.entityGrid!=nil{sepX,sepZ:=0.0,0.0
const maxSepQueryRadius=20.0
c.entityGrid.QueryRadius(bot.X,bot.Z,maxSepQueryRadius,func(other *domain.Entity){if other.ID==bot.ID||other.IsDead{return}
oSpec:=c.reg.GetSpecies(other.Model)
oRad,_:=domain.CalcEntityBody(oSpec.Client.TargetSize,other.Growth)
minSep:=radius + oRad + 1.4
ox:=bot.X - other.X
oz:=bot.Z - other.Z
dSq:=ox*ox + oz*oz
if dSq < minSep*minSep&&dSq > 1e-6{d:=math.Sqrt(dSq)
weight:=((minSep - d) / minSep) * separationForce
sepX+=(ox / d) * weight
sepZ+=(oz / d) * weight}})
dirX+=sepX
dirZ+=sepZ}
desiredYaw:=bot.Rotation
if dirX*dirX+dirZ*dirZ > 1e-6{desiredYaw=math.Atan2(dirX,dirZ)}
yaw:=lerpAngle(bot.Rotation,desiredYaw,math.Min(1.0,dt*turnRate))
nextX:=bot.X + math.Sin(yaw)*speed*dt
nextZ:=bot.Z + math.Cos(yaw)*speed*dt
if c.isSteerHazard(bot,nextX,nextZ){if bot.AI.State==StateFlee||bot.AI.State==StateChase{// Lệch hướng dọc bờ biển/vách núi để tránh đóng băng hoặc reset Flee StateTimer
solved:=false
for _,offset:=range []float64{math.Pi / 3,-math.Pi / 3,math.Pi / 2,-math.Pi / 2,2 * math.Pi / 3,-2 * math.Pi / 3}{altYaw:=lerpAngle(bot.Rotation,desiredYaw+offset,math.Min(1.0,dt*turnRate*1.4))
ax:=bot.X + math.Sin(altYaw)*speed*dt
az:=bot.Z + math.Cos(altYaw)*speed*dt
if !c.isSteerHazard(bot,ax,az){yaw=altYaw
nextX=ax
nextZ=az
solved=true
break}}
if !solved{bot.Rotation=lerpAngle(bot.Rotation,desiredYaw+math.Pi/2,math.Min(1.0,dt*turnRate))
return}} else{c.pickRandomWaypoint(bot)
return}}
prevX,prevZ:=bot.X,bot.Z
bot.Rotation=yaw
nx,nz,groundY:=c.world.ResolveObstacleCollision3D(nextX,nextZ,radius,stepH)
bot.X=nx
bot.Z=nz
if !bot.IsFlying{bot.Y=groundY} else if bot.Y < groundY{bot.Y=groundY}
// Chống kẹt vật cản (Unstuck): nếu dịch chuyển < 20% dự kiến trong 0.65s thì tự né
if bot.AI.State==StateWander||bot.AI.State==StateGraze||bot.AI.State==StateChase||bot.AI.State==StateFlee{expectedStep:=speed * dt
movedStep:=math.Hypot(bot.X-prevX,bot.Z-prevZ)
if expectedStep > 0.01&&movedStep < expectedStep*0.2{bot.AI.StuckTimer+=dt
if bot.AI.StuckTimer>=0.65{bot.AI.StuckTimer=0
if bot.AI.State==StateChase||bot.AI.State==StateFlee{dodgeSign:=1.0
if rand.Float64() < 0.5{dodgeSign=-1.0}
bot.Rotation+=dodgeSign * (75.0 * math.Pi / 180.0)} else{c.pickRandomWaypoint(bot)}}} else{bot.AI.StuckTimer=0}
bot.AI.LastX=bot.X
bot.AI.LastZ=bot.Z}
if !c.world.Cfg.InfiniteWorld&&(math.Abs(bot.X)>=380.0||math.Abs(bot.Z)>=380.0){c.pickRandomWaypoint(bot)}}
func lerpAngle(a,b,t float64) float64{diff:=math.Mod(b-a,2*math.Pi)
if diff > math.Pi{diff-=2 * math.Pi}
if diff < -math.Pi{diff+=2 * math.Pi}
return a + diff*t}
```
### `internal/config/config.go` | 1511B | 2026-12-04 00:18:41
```go
package config
import ("os"
"path/filepath"
"strings"
"time")
type ServerConfig struct{Port string
TickRate time.Duration
SharedDir string
WebDistDir string
PublicDir string
DefaultDay float64}
func resolveDir(envKey string,candidates ...string) string{if v:=strings.TrimSpace(os.Getenv(envKey));v!=""{return v}
for _,c:=range candidates{if st,err:=os.Stat(c);err==nil&&st.IsDir(){return c}}
return ""}
func LoadServerConfig() ServerConfig{port:=strings.TrimSpace(os.Getenv("DINO_PORT"))
if port==""{port=":8080"} else if !strings.Contains(port,":"){port=":" + port}
sharedDir:=resolveDir("DINO_SHARED_DIR",filepath.Join("..","client_v2","shared"),filepath.Join("client_v2","shared"),filepath.Join("..","..","client_v2","shared"),)
webDistDir:=resolveDir("DINO_WEB_DIST_DIR",filepath.Join("..","client_v2","web","dist"),filepath.Join("client_v2","web","dist"),filepath.Join("..","..","client_v2","web","dist"),)
publicDir:=resolveDir("DINO_PUBLIC_DIR",filepath.Join("..","public"),"public",filepath.Join("..","client","public"),filepath.Join("..","..","public"),)
return ServerConfig{Port: port,TickRate: 50 * time.Millisecond, // 20 Hz
SharedDir: sharedDir,WebDistDir: webDistDir,PublicDir: publicDir,DefaultDay: 0.36, // ~08:38 sáng
}}
```
### `internal/config/config_test.go` | 2446B | 2026-12-04 01:27:27
```go
package config
import ("os"
"path/filepath"
"testing")
func TestLoadServerConfigEnvOverrides(t *testing.T){t.Setenv("DINO_PORT","9090")
t.Setenv("DINO_SHARED_DIR","/custom/shared")
t.Setenv("DINO_WEB_DIST_DIR","/custom/dist")
t.Setenv("DINO_PUBLIC_DIR","/custom/public")
cfg:=LoadServerConfig()
if cfg.Port!=":9090"{t.Fatalf("expected :9090, got %q",cfg.Port)}
if cfg.SharedDir!="/custom/shared"{t.Fatalf("expected /custom/shared, got %q",cfg.SharedDir)}
if cfg.WebDistDir!="/custom/dist"{t.Fatalf("expected /custom/dist, got %q",cfg.WebDistDir)}
if cfg.PublicDir!="/custom/public"{t.Fatalf("expected /custom/public, got %q",cfg.PublicDir)}}
func TestLoadServerConfigAutoDetectsCandidates(t *testing.T){tmp:=t.TempDir()
origWD,err:=os.Getwd()
if err!=nil{t.Fatal(err)}
t.Cleanup(func(){_=os.Chdir(origWD)})
sub:=filepath.Join(tmp,"server_v2")
distDir:=filepath.Join(tmp,"client_v2","web","dist")
pubDir:=filepath.Join(tmp,"client","public")
if err:=os.MkdirAll(sub,0o755);err!=nil{t.Fatal(err)}
if err:=os.MkdirAll(distDir,0o755);err!=nil{t.Fatal(err)}
if err:=os.MkdirAll(pubDir,0o755);err!=nil{t.Fatal(err)}
if err:=os.Chdir(sub);err!=nil{t.Fatal(err)}
t.Setenv("DINO_WEB_DIST_DIR","")
t.Setenv("DINO_PUBLIC_DIR","")
cfg:=LoadServerConfig()
wantDist:=filepath.Join("..","client_v2","web","dist")
if cfg.WebDistDir!=wantDist{t.Fatalf("expected WebDistDir=%q, got %q",wantDist,cfg.WebDistDir)}
wantPub:=filepath.Join("..","client","public")
if cfg.PublicDir!=wantPub{t.Fatalf("expected PublicDir=%q, got %q",wantPub,cfg.PublicDir)}}
func TestLoadRegistryWorldSeedEnvOverrideAndZeroRandom(t *testing.T){t.Setenv("DINO_WORLD_SEED","987654321")
reg1:=LoadRegistry("")
if reg1.World.WorldSeed!=987654321{t.Fatalf("expected WorldSeed=987654321, got %d",reg1.World.WorldSeed)}
if reg1.World.ChunkSize!=64.0||!reg1.World.InfiniteWorld{t.Fatalf("expected ChunkSize=64.0 and InfiniteWorld=true, got %+v",reg1.World)}
t.Setenv("DINO_WORLD_SEED","0")
reg2:=LoadRegistry("")
if reg2.World.WorldSeed==0{t.Fatal("expected random non-zero WorldSeed when DINO_WORLD_SEED=0")}
if reg2.World.WorldSeed > 0x001FFFFFFFFFFFFF{t.Fatalf("expected WorldSeed within 53-bit JS safe range, got %d",reg2.World.WorldSeed)}}
```
### `internal/config/registry.go` | 8412B | 2026-12-11 22:54:00
```go
package config
import ("crypto/rand"
"encoding/binary"
"encoding/json"
"log"
"os"
"path/filepath"
"strconv"
"strings"
"time"
"dino-server-v2/internal/domain")
const DefaultWorldSeed uint64=20261130
type Registry struct{Species map[string]domain.SpeciesSpec
DefaultSpec domain.SpeciesSpec
World domain.WorldConfig}
func LoadRegistry(sharedDir string) *Registry{reg:=&Registry{Species: make(map[string]domain.SpeciesSpec),World: defaultWorldConfig(),}
for _,spec:=range defaultSpeciesList(){reg.Species[strings.ToLower(spec.ID)]=spec}
if sharedDir!=""{reg.loadWorldJSON(filepath.Join(sharedDir,"world_config.json"))
reg.loadSpeciesJSON(filepath.Join(sharedDir,"species.json"))}
applyWorldSeedEnv(&reg.World)
if def,ok:=reg.Species["trex"];ok{reg.DefaultSpec=def} else{reg.DefaultSpec=defaultSpeciesList()[0]}
log.Printf("[Config] Loaded %d species (sharedDir=%q, worldSeed=%d, infiniteWorld=%v)",len(reg.Species),sharedDir,reg.World.WorldSeed,reg.World.InfiniteWorld)
return reg}
func (r *Registry) GetSpecies(modelID string) domain.SpeciesSpec{if spec,ok:=r.Species[strings.ToLower(strings.TrimSpace(modelID))];ok{return spec}
return r.DefaultSpec}
func (r *Registry) loadWorldJSON(path string){raw,err:=os.ReadFile(path)
if err!=nil{log.Printf("[Config] Using fallback world_config (%v)",err)
return}
cfg:=defaultWorldConfig()
if err:=json.Unmarshal(raw,&cfg);err!=nil{log.Printf("[Config] Invalid world_config.json (%v), using fallback",err)
return}
if cfg.ChunkSize<=0{cfg.ChunkSize=64.0}
if cfg.IslandLimit > 0||cfg.InfiniteWorld{r.World=cfg}}
func applyWorldSeedEnv(cfg *domain.WorldConfig){if raw:=strings.TrimSpace(os.Getenv("DINO_WORLD_SEED"));raw!=""{parsed,err:=strconv.ParseUint(raw,10,64)
if err!=nil{log.Printf("[Config] Invalid DINO_WORLD_SEED=%q (%v), keeping %d",raw,err,cfg.WorldSeed)} else{cfg.WorldSeed=parsed}}
if cfg.WorldSeed==0{cfg.WorldSeed=generateRandomWorldSeed()}}
func generateRandomWorldSeed() uint64{var buf [8]byte
var seed uint64
if _,err:=rand.Read(buf[:]);err==nil{seed=binary.LittleEndian.Uint64(buf[:])} else{seed=uint64(time.Now().UnixNano())}
// Giữ trong phạm vi 53-bit an toàn cho IEEE-754 number bên JS/TS
seed &=0x001FFFFFFFFFFFFF
if seed==0{return DefaultWorldSeed}
return seed}
func (r *Registry) loadSpeciesJSON(path string){raw,err:=os.ReadFile(path)
if err!=nil{log.Printf("[Config] Using fallback species list (%v)",err)
return}
var list []domain.SpeciesSpec
if err:=json.Unmarshal(raw,&list);err!=nil{log.Printf("[Config] Invalid species.json (%v), using fallback",err)
return}
if len(list)==0{return}
loaded:=make(map[string]domain.SpeciesSpec,len(list))
for _,s:=range list{if s.ID==""{continue}
if s.TailMult<=0{s.TailMult=0.85}
if s.Special.Cooldown<=0{s.Special.Cooldown=8.0}
if s.Bot.WalkSpeed<=0{s.Bot.WalkSpeed=5.0}
if s.Bot.SprintSpeed<=0{s.Bot.SprintSpeed=9.0}
if s.Bot.AggroRange<=0{s.Bot.AggroRange=26.0}
if s.Bot.BaseDamage<=0{s.Bot.BaseDamage=14.0}
loaded[strings.ToLower(s.ID)]=s}
if len(loaded) > 0{r.Species=loaded}}
func defaultWorldConfig() domain.WorldConfig{return domain.WorldConfig{WorldSeed: DefaultWorldSeed,ChunkSize: 64.0,InfiniteWorld: true,OasisX: 60.0,OasisZ: -60.0,OasisRadius: 26.0,HighlandLakeX: -160.0,HighlandLakeZ: 140.0,HighlandLakeRadius: 32.0,IslandLimit: 450.0,WaterLevel: -0.35,TerrainSize: 1200.0,TerrainSegments: 128,RockCount: 140,InitialPlantCount: 24,}}
func defaultSpeciesList() []domain.SpeciesSpec{return []domain.SpeciesSpec{{ID: "trex",Name: "T-Rex Apex",Diet: domain.DietCarnivore,BaseMaxHP: 203,BiteDamage: 34,BleedSec: 4.0,TailMult: 0.85,Special: domain.SpecialSkillSpec{Cooldown: 12,Damage: 49,BleedSec: 5,BoneBreakSec: 6,Anim: "bite"},Bot: domain.BotBehaviorSpec{WalkSpeed: 5.0,SprintSpeed: 9.2,AggroRange: 32,BaseDamage: 21},},{ID: "t-rex",Name: "T-Rex Alpha",Diet: domain.DietCarnivore,BaseMaxHP: 182,BiteDamage: 31,BleedSec: 4.0,TailMult: 0.85,Special: domain.SpecialSkillSpec{Cooldown: 12,Damage: 49,BleedSec: 5,BoneBreakSec: 6,Anim: "bite"},Bot: domain.BotBehaviorSpec{WalkSpeed: 5.2,SprintSpeed: 9.6,AggroRange: 28,BaseDamage: 18},},{ID: "tyranno",Name: "Tyranno Juvie",Diet: domain.DietCarnivore,BaseMaxHP: 149,BiteDamage: 22,BleedSec: 5.0,TailMult: 0.85,Special: domain.SpecialSkillSpec{Cooldown: 8,Damage: 38,BleedSec: 7.5,DashDist: 10,Anim: "bite"},Bot: domain.BotBehaviorSpec{WalkSpeed: 6.2,SprintSpeed: 10.8,AggroRange: 26,BaseDamage: 14},},{ID: "dino_hunter_deadly_shores_vicious",Name: "Vicious Predator",Diet: domain.DietCarnivore,BaseMaxHP: 176,BiteDamage: 27,BleedSec: 6.5,TailMult: 0.85,Special: domain.SpecialSkillSpec{Cooldown: 8,Damage: 38,BleedSec: 7.5,DashDist: 10,Anim: "bite"},Bot: domain.BotBehaviorSpec{WalkSpeed: 5.6,SprintSpeed: 10.0,AggroRange: 26,BaseDamage: 16},},{ID: "tricera",Name: "Triceratops",Diet: domain.DietHerbivore,BaseMaxHP: 236,BiteDamage: 33,TailMult: 0.85,Special: domain.SpecialSkillSpec{Cooldown: 10,Damage: 47,RangeBonus: 1.5,BoneBreakSec: 4.5,Knockback: 7.5,Anim: "bite"},Bot: domain.BotBehaviorSpec{WalkSpeed: 5.0,SprintSpeed: 8.0,AggroRange: 26,BaseDamage: 17},},{ID: "stego",Name: "Stegosaurus",Diet: domain.DietHerbivore,BaseMaxHP: 223,BiteDamage: 30,TailMult: 1.25,Special: domain.SpecialSkillSpec{Cooldown: 9,Damage: 44,RangeBonus: 2.6,Is360: true,BleedSec: 10,Anim: "tail"},Bot: domain.BotBehaviorSpec{WalkSpeed: 5.0,SprintSpeed: 8.0,AggroRange: 26,BaseDamage: 17},},{ID: "mammoth",Name: "Woolly Mammoth",Diet: domain.DietHerbivore,BaseMaxHP: 284,BiteDamage: 36,TailMult: 0.85,Special: domain.SpecialSkillSpec{Cooldown: 10,Damage: 47,RangeBonus: 1.5,Is360: true,BoneBreakSec: 4.5,Knockback: 7.5,Anim: "bite"},Bot: domain.BotBehaviorSpec{WalkSpeed: 5.0,SprintSpeed: 8.0,AggroRange: 26,BaseDamage: 21},},{ID: "mega_wyvern",Name: "Hỏa Long Wyvern",Diet: domain.DietCarnivore,IsMythic: true,CanFly: true,UnlockCostDNA: 350,MythicElement: "fire",BaseMaxHP: 1280,BiteDamage: 135,BleedSec: 4.0,TailMult: 0.85,MaxStamina: 140,Special: domain.SpecialSkillSpec{Cooldown: 10,Damage: 165,RangeBonus: 2.2,Is360: true,BleedSec: 6.5,Anim: "special"},Bot: domain.BotBehaviorSpec{WalkSpeed: 6.5,SprintSpeed: 12.0,AggroRange: 36,BaseDamage: 34},Client: domain.ClientRenderSpec{TargetSize: 6.4},},{ID: "scarface",Name: "Bạo Chúa Mặt Sẹo",Diet: domain.DietCarnivore,IsMythic: true,UnlockCostDNA: 300,MythicElement: "shadow",BaseMaxHP: 1220,BiteDamage: 140,BleedSec: 5.0,TailMult: 0.75,MaxStamina: 130,Special: domain.SpecialSkillSpec{Cooldown: 11,Damage: 160,RangeBonus: 1.5,BoneBreakSec: 5.5,Knockback: 18,DashDist: 11,Anim: "bite"},Bot: domain.BotBehaviorSpec{WalkSpeed: 6.2,SprintSpeed: 11.5,AggroRange: 35,BaseDamage: 35},Client: domain.ClientRenderSpec{TargetSize: 5.6},},{ID: "tarisland_dragon",Name: "Thiên Long Tarisland",Diet: domain.DietCarnivore,IsMythic: true,CanFly: true,UnlockCostDNA: 400,MythicElement: "fire",BaseMaxHP: 1320,BiteDamage: 138,BleedSec: 4.5,TailMult: 0.85,MaxStamina: 145,Special: domain.SpecialSkillSpec{Cooldown: 10,Damage: 170,RangeBonus: 2.2,Is360: true,BleedSec: 6.5,Knockback: 8,Anim: "special"},Bot: domain.BotBehaviorSpec{WalkSpeed: 6.5,SprintSpeed: 12.5,AggroRange: 38,BaseDamage: 35},Client: domain.ClientRenderSpec{TargetSize: 6.6},},}}
```
### `internal/domain/entity.go` | 3228B | 2026-12-12 14:46:59
```go
package domain
import "time"
type Timers struct{LastAttack time.Time
LastSpecial time.Time
LastEat time.Time
LastCombat time.Time
RestStarted time.Time
LastRoar time.Time
BleedTickAccum float64
BloodTrailAccum float64
StarveTickAccum float64
RegenTickAccum float64}
type AIControl struct{State string
TargetX float64
TargetZ float64
TargetPlayerID string
ProvokedByID string
ProvokedTimer float64
StateTimer float64
LastX float64
LastZ float64
StuckTimer float64
HomeNestID string}
type TraitSlot struct{Key string `json:"key"`
Name string `json:"name"`
Tier int `json:"tier"`
Value float64 `json:"value"`}
type DualModChoice struct{ID string `json:"id"`
Name string `json:"name"`
BuffDesc string `json:"buffDesc"`
DebuffDesc string `json:"debuffDesc"`}
type Entity struct{ID string
Name string
Model string
Diet string
IsAI bool
IsBoss bool
AccountKey string
SlotIndex int
SkinID string
Level int
XpPct float64
AgePct float64
Generation int
Mutations []string
Traits []TraitSlot
DualMods []string
PendingDualChoices []DualModChoice
DualModMilestones int
MutRollMilestones int
GenePoints int
MutationLuck float64
SafeLogProgress float64
HoldingBuildMat bool
CarryingTrophyID string
CarryingKind string
Quests []PlayerQuest
LastBiomeID uint8
QuestRefreshAccum float64
RestQuestAccum float64
X float64
Y float64
Z float64
Rotation float64
AnimState string
HP int
MaxHP int
BaseMaxHP int
Stamina float64
Hunger float64
Thirst float64
Growth float64
CanFly bool
IsFlying bool
BleedTimer float64
BoneBreakTimer float64
SpecialCDLeft float64
Kills int
IsResting bool
RestUnlockLeft float64
CombatTimerLeft float64
RegenRate int
IsCrouching bool
PackID string
PackInviteFrom string
PackInviteName string
RespawnSeq int
LastKilledBy string
IsDead bool
Timers Timers
AI AIControl}
// ResetCombatAndStatus dọn sạch toàn bộ debuff/timer dùng chung cho cả AI & Player khi hồi sinh.
func (e *Entity) ResetCombatAndStatus(){e.IsResting=false
e.RestUnlockLeft=0
e.IsCrouching=false
e.IsFlying=false
e.CombatTimerLeft=0
e.RegenRate=0
e.BleedTimer=0
e.BoneBreakTimer=0
e.SpecialCDLeft=0
e.AnimState="idle"
e.Timers.LastCombat=time.Time{}
e.Timers.LastSpecial=time.Time{}
e.Timers.RestStarted=time.Time{}
e.Timers.BleedTickAccum=0
e.Timers.BloodTrailAccum=0
e.Timers.StarveTickAccum=0
e.Timers.RegenTickAccum=0
e.AI.ProvokedByID=""
e.AI.ProvokedTimer=0
e.AI.TargetPlayerID=""
e.AI.TargetX=0
e.AI.TargetZ=0
e.AI.LastX=0
e.AI.LastZ=0
e.AI.StuckTimer=0}
```
### `internal/domain/species.go` | 6492B | 2026-12-12 15:34:42
```go
package domain
import "math"
const (DietCarnivore="carnivore"
DietHerbivore="herbivore"
MaxDinoLevel=10
XPPerLevel=100.0
XPPerMeat=1.0)
type SpecialSkillSpec struct{Name string `json:"name"`
Desc string `json:"desc"`
Cooldown float64 `json:"cooldown"`
Damage float64 `json:"damage"`
RangeBonus float64 `json:"rangeBonus"`
Is360 bool `json:"is360"`
BleedSec float64 `json:"bleedSec"`
BoneBreakSec float64 `json:"boneBreakSec"`
Knockback float64 `json:"knockback"`
DashDist float64 `json:"dashDist"`
Anim string `json:"anim"`}
type BotBehaviorSpec struct{WalkSpeed float64 `json:"walkSpeed"`
SprintSpeed float64 `json:"sprintSpeed"`
AggroRange float64 `json:"aggroRange"`
BaseDamage float64 `json:"baseDamage"`}
type ClientRenderSpec struct{TargetSize float64 `json:"targetSize"`}
type SpeciesSpec struct{ID string `json:"id"`
Name string `json:"name"`
Species string `json:"species"`
Diet string `json:"diet"`
IsMythic bool `json:"isMythic"`
CanFly bool `json:"canFly"`
UnlockCostDNA int `json:"unlockCostDna"`
MythicElement string `json:"mythicElement"`
BaseMaxHP int `json:"baseMaxHp"`
BiteDamage int `json:"biteDamage"`
BleedSec float64 `json:"bleedSec"`
TailMult float64 `json:"tailMult"`
MaxStamina float64 `json:"maxStamina"`
Special SpecialSkillSpec `json:"special"`
Bot BotBehaviorSpec `json:"bot"`
Client ClientRenderSpec `json:"client"`}
func AgePctToGrowth(agePct float64) float64{if agePct < 1.0{agePct=1.0} else if agePct > 100.0{agePct=100.0}
return 0.28 + ((agePct-1.0)/99.0)*1.27}
// LevelAndXPToAgePct ánh xạ Cấp (1..10) và Kinh nghiệm (0..100%) sang AgePct (10..100%).
func LevelAndXPToAgePct(level int,xpPct float64) float64{if level < 1{level=1}
if level>=MaxDinoLevel{return 100.0}
if xpPct < 0{xpPct=0} else if xpPct > XPPerLevel{xpPct=XPPerLevel}
progress:=(float64(level-1) + xpPct/XPPerLevel) / float64(MaxDinoLevel-1)
agePct:=10.0 + progress*90.0
if agePct > 100.0{return 100.0}
return math.Round(agePct*100) / 100}
// AgePctToLevelAndXP quy đổi ngược AgePct cũ sang (Level, XpPct) cho slot lưu trước đó.
func AgePctToLevelAndXP(agePct float64) (int,float64){if agePct>=100.0{return MaxDinoLevel,XPPerLevel}
if agePct<=10.0{return 1,0}
totalLevels:=((agePct - 10.0) / 90.0) * float64(MaxDinoLevel-1)
lvl:=int(math.Floor(totalLevels)) + 1
if lvl>=MaxDinoLevel{return MaxDinoLevel,XPPerLevel}
xp:=math.Round((totalLevels-math.Floor(totalLevels))*XPPerLevel*100) / 100
return lvl,xp}
func ScaleMaxHP(baseHP int,growth float64) int{if baseHP<=0{baseHP=100}
return int(math.Round(float64(baseHP) * (0.45 + 0.65*growth)))}
// CalcEntityBody tính bán kính va chạm và chiều cao bước lên đá (stepHeight) khớp 100% với Client.
func CalcEntityBody(targetSize,growth float64) (radius,stepHeight float64){if targetSize<=0{targetSize=4.2}
g:=math.Max(0.25,math.Min(1.60,growth))
visualScale:=0.12 + 1.45*g
sizeFactor:=math.Max(0.72,math.Min(1.25,targetSize/4.2))
radius=0.85 * visualScale * sizeFactor
stepHeight=1.15 * visualScale * sizeFactor
return radius,stepHeight}
// CheckMouthMeleeHit kiểm tra mục tiêu có nằm trong bán kính ngắn từ tâm miệng (hoặc đuôi) và khớp độ cao 3D hay không.
func CheckMouthMeleeHit(attacker *Entity,attackerTargetSize float64,target *Entity,targetTargetSize float64,isTail bool,extraRadius float64,extraVertical float64,) (hit bool,dx,dz,dist float64){aRad,aStepH:=CalcEntityBody(attackerTargetSize,attacker.Growth)
tRad,tStepH:=CalcEntityBody(targetTargetSize,target.Growth)
fwdX:=math.Sin(attacker.Rotation)
fwdZ:=math.Cos(attacker.Rotation)
var originX,originY,originZ,baseReach float64
if isTail{tailBack:=aRad * 1.10
originX=attacker.X - fwdX*tailBack
originZ=attacker.Z - fwdZ*tailBack
originY=attacker.Y + aStepH*0.55
baseReach=math.Max(1.65,aRad*1.15)} else{mouthFwd:=aRad * 1.15
originX=attacker.X + fwdX*mouthFwd
originZ=attacker.Z + fwdZ*mouthFwd
originY=attacker.Y + aStepH*0.78
baseReach=math.Max(1.30,aRad*0.72)}
// Kiểm tra chồng lấn độ cao 3D: khủng long bay lên cao sẽ không bị cắn từ mặt đất
targetTopY:=target.Y + math.Max(1.05,tStepH*1.25)
var vertGap float64
if originY < target.Y{vertGap=target.Y - originY} else if originY > targetTopY{vertGap=originY - targetTopY}
maxVertReach:=math.Max(0.85,aStepH*0.45) + extraVertical
if vertGap > maxVertReach{return false,0,0,0}
// Khi cắn bằng miệng không thể cắn mục tiêu ở phía sau lưng
if !isTail{cdx:=target.X - attacker.X
cdz:=target.Z - attacker.Z
cDistSq:=cdx*cdx + cdz*cdz
if cDistSq > 0.04{cDist:=math.Sqrt(cDistSq)
dot:=fwdX* (cdx/cDist) + fwdZ* (cdz/cDist)
if dot < -0.15{return false,0,0,0}}}
dx=target.X - originX
dz=target.Z - originZ
distSq:=dx*dx + dz*dz
hitRadius:=baseReach + tRad*0.85 + extraRadius
if distSq > hitRadius*hitRadius{return false,0,0,0}
return true,dx,dz,math.Sqrt(distSq)}
// IsWithinVerticalMeleeReach kiểm tra chênh lệch độ cao 3D cho các đòn diện rộng (360°) và AI.
func IsWithinVerticalMeleeReach(attacker *Entity,attackerTargetSize float64,target *Entity,targetTargetSize float64,extraVertical float64,) bool{_,aStepH:=CalcEntityBody(attackerTargetSize,attacker.Growth)
_,tStepH:=CalcEntityBody(targetTargetSize,target.Growth)
originY:=attacker.Y + aStepH*0.72
targetTopY:=target.Y + math.Max(1.05,tStepH*1.25)
var vertGap float64
if originY < target.Y{vertGap=target.Y - originY} else if originY > targetTopY{vertGap=originY - targetTopY}
return vertGap<=math.Max(1.0,aStepH*0.55)+extraVertical}
```
### `internal/domain/world_state.go` | 4877B | 2026-12-07 16:03:49
```go
package domain
const (WeatherClear="clear"
WeatherFog="fog"
WeatherRain="rain"
WeatherStorm="storm")
type WorldConfig struct{WorldSeed uint64 `json:"worldSeed"`
ChunkSize float64 `json:"chunkSize"`
InfiniteWorld bool `json:"infiniteWorld"`
OasisX float64 `json:"oasisX"`
OasisZ float64 `json:"oasisZ"`
OasisRadius float64 `json:"oasisRadius"`
HighlandLakeX float64 `json:"highlandLakeX"`
HighlandLakeZ float64 `json:"highlandLakeZ"`
HighlandLakeRadius float64 `json:"highlandLakeRadius"`
IslandLimit float64 `json:"islandLimit"`
WaterLevel float64 `json:"waterLevel"`
TerrainSize float64 `json:"terrainSize"`
TerrainSegments int `json:"terrainSegments"`
RockCount int `json:"rockCount"`
InitialPlantCount int `json:"initialPlantCount"`}
type WorldFood struct{ID string
Type string // "meat" | "plant"
X float64
Z float64
Amount int
MaxAmount int
ExpiresAt int64}
type BloodTrail struct{ID string
X float64
Z float64
ExpiresAt int64}
type CombatEvent struct{ID string
AttackerID string
TargetID string
Damage int
TargetHP int
IsKill bool
AttackType string // "bite" | "tail" | "special" | "bleed" | "heal" | "roar" | "bonebreak"
X float64
Y float64
Z float64}
type ChatMessage struct{ID string
Sender string
Text string
IsSystem bool
Timestamp int64}
type NestEgg struct{ID string `json:"id"`
Species string `json:"species"`
Generation int `json:"generation"`
Mutations []string `json:"mutations,omitempty"`
Traits []TraitSlot `json:"traits,omitempty"`
IncubatePct float64 `json:"incubatePct"`
IsReady bool `json:"isReady"`
ClaimedBy string `json:"claimedBy,omitempty"`}
type PlayerNest struct{ID string `json:"id"`
OwnerID string `json:"ownerId"`
OwnerName string `json:"ownerName"`
Species string `json:"species"`
Diet string `json:"diet"`
X float64 `json:"x"`
Y float64 `json:"y"`
Z float64 `json:"z"`
BuildPct float64 `json:"buildPct"`
HP int `json:"hp"`
MaxHP int `json:"maxHp"`
FoodStock int `json:"foodStock"`
CatalystBuff float64 `json:"catalystBuff"`
Eggs []NestEgg `json:"eggs"`
CreatedAt int64 `json:"createdAt"`}
type NestMaterialNode struct{ID string `json:"id"`
Kind string `json:"kind"` // "stick" | "stone"
X float64 `json:"x"`
Z float64 `json:"z"`}
type WildNest struct{ID string `json:"id"`
BiomeID uint8 `json:"biomeId"`
Species string `json:"species"`
Tier int `json:"tier"`
X float64 `json:"x"`
Y float64 `json:"y"`
Z float64 `json:"z"`
HP int `json:"hp"`
MaxHP int `json:"maxHp"`
EggCount int `json:"eggCount"`
GuardIDs []string `json:"guardIds,omitempty"`
RewardDNA int `json:"rewardDna"`
RespawnAt int64 `json:"respawnAt,omitempty"`}
type WorldTrophy struct{ID string `json:"id"`
Kind string `json:"kind"` // "skull" | "stolen_egg" | "meat_chunk"
Label string `json:"label"`
ValueDNA int `json:"valueDna"`
GrowthBonus float64 `json:"growthBonus"`
X float64 `json:"x"`
Y float64 `json:"y"`
Z float64 `json:"z"`
CarrierID string `json:"carrierId,omitempty"`
ExpiresAt int64 `json:"expiresAt"`}
type MigrationZone struct{Active bool `json:"active"`
BiomeID uint8 `json:"biomeId"`
BiomeName string `json:"biomeName"`
X float64 `json:"x"`
Z float64 `json:"z"`
Radius float64 `json:"radius"`
TimeLeftSec float64 `json:"timeLeftSec"`}
type WorldEventState struct{BloodMoonActive bool `json:"bloodMoonActive"`
BloodMoonLeft float64 `json:"bloodMoonLeft"`
BossID string `json:"bossId,omitempty"`
BossName string `json:"bossName,omitempty"`
BossX float64 `json:"bossX,omitempty"`
BossZ float64 `json:"bossZ,omitempty"`
BossHP int `json:"bossHp,omitempty"`
BossMaxHP int `json:"bossMaxHp,omitempty"`}
type PlayerQuest struct{ID string `json:"id"`
Kind string `json:"kind"`
Title string `json:"title"`
Target int `json:"target"`
Progress int `json:"progress"`
RewardDNA int `json:"rewardDna"`
RewardAge float64 `json:"rewardAge"`
Completed bool `json:"completed"`}
```
### `internal/engine/carry.go` | 7258B | 2026-12-07 16:04:43
```go
package engine
import ("fmt"
"math"
"time"
"dino-server-v2/internal/domain")
const (CarryInteractSq=7.0 * 7.0
GuardAlertSq=16.0 * 16.0
TrophyDeliverSq=8.0 * 8.0
PackRewardDistSq=40.0 * 40.0)
func (e *GameEngine) spawnWorldTrophyLocked(kind,label string,valueDNA int,growthBonus,x,z float64,carrierID string,ttlSec int64,) *domain.WorldTrophy{e.plantSeq++
id:=fmt.Sprintf("trophy-%d",e.plantSeq)
y:=e.world.GetEntityGroundHeight(x,z)
t:=&domain.WorldTrophy{ID: id,Kind: kind,Label: label,ValueDNA: valueDNA,GrowthBonus: growthBonus,X: math.Round(x*100) / 100,Y: math.Round(y*100) / 100,Z: math.Round(z*100) / 100,CarrierID: carrierID,ExpiresAt: time.Now().Unix() + ttlSec,}
e.store.WorldTrophies[id]=t
e.store.NestsDirty=true
return t}
func (e *GameEngine) DropCarryingTrophyLocked(p *domain.Entity,dropFront bool){if p==nil||p.CarryingTrophyID==""{return}
if t:=e.store.WorldTrophies[p.CarryingTrophyID];t!=nil{dx,dz:=0.0,0.0
if dropFront{dx=math.Sin(p.Rotation) * 2.5
dz=math.Cos(p.Rotation) * 2.5}
t.CarrierID=""
t.X=math.Round((p.X+dx)*100) / 100
t.Z=math.Round((p.Z+dz)*100) / 100
t.Y=math.Round(e.world.GetEntityGroundHeight(t.X,t.Z)*100) / 100
e.store.NestsDirty=true}
p.CarryingTrophyID=""
p.CarryingKind=""}
func (e *GameEngine) ProcessCarryToggle(playerID string){e.store.Lock()
defer e.store.Unlock()
p,ok:=e.store.Entities[playerID]
if !ok||p.IsAI||p.IsDead||p.IsResting{return}
if p.CarryingTrophyID!=""{e.DropCarryingTrophyLocked(p,true)
return}
// 1. Ưu tiên nhặt WorldTrophy chưa có ai cầm (< 7m)
var bestTrophy *domain.WorldTrophy
bestDistSq:=CarryInteractSq
for _,t:=range e.store.WorldTrophies{if t.CarrierID!=""{continue}
dSq:=(t.X-p.X)* (t.X-p.X) + (t.Z-p.Z)* (t.Z-p.Z)
if dSq < bestDistSq{bestDistSq=dSq
bestTrophy=t}}
if bestTrophy!=nil{bestTrophy.CarrierID=p.ID
p.CarryingTrophyID=bestTrophy.ID
p.CarryingKind=bestTrophy.Kind
e.store.NestsDirty=true
return}
// 2. Rón rén trộm trứng từ WildNest (< 7m)
var bestNest *domain.WildNest
bestNestSq:=CarryInteractSq
for _,wn:=range e.store.WildNests{if wn.EggCount<=0{continue}
dSq:=(wn.X-p.X)* (wn.X-p.X) + (wn.Z-p.Z)* (wn.Z-p.Z)
if dSq < bestNestSq{bestNestSq=dSq
bestNest=wn}}
if bestNest!=nil{bestNest.EggCount--
t:=e.spawnWorldTrophyLocked("stolen_egg",fmt.Sprintf("Trứng Trộm %s",bestNest.Species),bestNest.RewardDNA/2+25,10.0,p.X,p.Z,p.ID,180,)
p.CarryingTrophyID=t.ID
p.CarryingKind=t.Kind
// Báo động lính gác gần < 16m
for _,gID:=range bestNest.GuardIDs{if g:=e.store.Entities[gID];g!=nil&&!g.IsDead{if (g.X-p.X)* (g.X-p.X)+ (g.Z-p.Z)* (g.Z-p.Z)<=GuardAlertSq{g.AI.ProvokedByID=p.ID
g.AI.ProvokedTimer=16.0
g.AI.TargetPlayerID=p.ID
g.AI.State="CHASE"}}}
return}
// 3. Xé 1 miếng thịt từ bãi xác thịt (Amount >= 25)
var bestMeat *domain.WorldFood
bestMeatSq:=CarryInteractSq
for _,f:=range e.store.Foods{if f.Type!="meat"||f.Amount < 25{continue}
dSq:=(f.X-p.X)* (f.X-p.X) + (f.Z-p.Z)* (f.Z-p.Z)
if dSq < bestMeatSq{bestMeatSq=dSq
bestMeat=f}}
if bestMeat!=nil{bestMeat.Amount-=25
e.store.FoodsDirty=true
t:=e.spawnWorldTrophyLocked("meat_chunk","Miếng Thịt Tươi",0,0,p.X,p.Z,p.ID,180,)
p.CarryingTrophyID=t.ID
p.CarryingKind=t.Kind}}
func (e *GameEngine) checkTrophyDeliveryLocked(p *domain.Entity,now time.Time){if p.CarryingTrophyID==""{return}
nest:=e.findOwnerNestLocked(p.ID)
if nest==nil{return}
dx:=nest.X - p.X
dz:=nest.Z - p.Z
if dx*dx+dz*dz > TrophyDeliverSq{return}
t:=e.store.WorldTrophies[p.CarryingTrophyID]
delete(e.store.WorldTrophies,p.CarryingTrophyID)
p.CarryingTrophyID=""
p.CarryingKind=""
e.store.NestsDirty=true
if t==nil{return}
if t.Kind=="meat_chunk"{nest.FoodStock+=40
return}
e.advanceQuestLocked(p,"deliver_trophy",1,now)
p.GenePoints+=t.ValueDNA
if p.AccountKey!=""&&e.profiles!=nil{e.profiles.AddGenePoints(p.AccountKey,t.ValueDNA)}
p.MutationLuck+=0.03
if t.GrowthBonus > 0&&p.AgePct < 100.0{p.AgePct=math.Min(100.0,p.AgePct+t.GrowthBonus)
p.Growth=domain.AgePctToGrowth(p.AgePct)
mods:=CalcEffectiveModifiers(p)
newMax:=int(math.Round(float64(domain.ScaleMaxHP(p.BaseMaxHP,p.Growth)) * mods.MaxHPMult))
if newMax > p.MaxHP{p.HP+=newMax - p.MaxHP
p.MaxHP=newMax}
e.checkEvolutionMilestonesLocked(p)}
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("trophy-%d-%s",now.UnixNano(),p.ID),Sender: "ISLE",Text: fmt.Sprintf("👑 %s vừa nộp [%s] về Tổ (+%d DNA, +%.0f%% Tuổi)!",p.Name,t.Label,t.ValueDNA,t.GrowthBonus),IsSystem: true,Timestamp: now.UnixMilli(),})}
func (e *GameEngine) damageNearbyWildNestsLocked(attacker *domain.Entity,rangeSq,damage float64,now time.Time){dmg:=int(math.Round(damage))
if dmg<=0{return}
for id,wn:=range e.store.WildNests{dx:=wn.X - attacker.X
dz:=wn.Z - attacker.Z
if dx*dx+dz*dz > rangeSq{continue}
wn.HP-=dmg
e.store.NestsDirty=true
// Lính gác tập trung phản công
for _,gID:=range wn.GuardIDs{if g:=e.store.Entities[gID];g!=nil&&!g.IsDead{g.AI.ProvokedByID=attacker.ID
g.AI.ProvokedTimer=18.0
g.AI.TargetPlayerID=attacker.ID
g.AI.State="CHASE"}}
e.store.AppendCombatEventLocked(domain.CombatEvent{ID: fmt.Sprintf("wnest-hit-%d-%s",now.UnixNano(),id),AttackerID: attacker.ID,TargetID: id,Damage: dmg,TargetHP: maxInt(0,wn.HP),IsKill: wn.HP<=0,AttackType: "bite",X: wn.X,Y: wn.Y + 0.8,Z: wn.Z,})
if wn.HP<=0{delete(e.store.WildNests,id)
e.advanceQuestLocked(attacker,"destroy_wnest",1,now)
e.spawnWorldTrophyLocked("skull",fmt.Sprintf("Hộp Sọ Thủ Lĩnh %s",wn.Species),wn.RewardDNA,15.0,wn.X,wn.Z,"",180,)
for _,ent:=range e.store.Entities{if ent.IsAI||ent.IsDead{continue}
if ent.ID==attacker.ID||(IsSamePack(attacker,ent)&&(ent.X-wn.X)* (ent.X-wn.X)+ (ent.Z-wn.Z)* (ent.Z-wn.Z)<=PackRewardDistSq){ent.GenePoints+=wn.RewardDNA
ent.MutationLuck+=0.04
if ent.AccountKey!=""&&e.profiles!=nil{e.profiles.AddGenePoints(ent.AccountKey,wn.RewardDNA)}}}
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("wnest-brk-%d-%s",now.UnixNano(),id),Sender: "ISLE",Text: fmt.Sprintf("⚔️ %s đã phá hủy Tổ Hoang Dã %s (+%d DNA)!",attacker.Name,wn.Species,wn.RewardDNA),IsSystem: true,Timestamp: now.UnixMilli(),})}}}
```
### `internal/engine/carry_test.go` | 1462B | 2026-12-07 15:57:50
```go
package engine
import ("testing"
"time"
"dino-server-v2/internal/config"
"dino-server-v2/internal/domain"
"dino-server-v2/internal/store"
"dino-server-v2/internal/world")
func TestCarryStealEggAndDeliverToNest(t *testing.T){cfg:=config.LoadServerConfig()
reg:=config.LoadRegistry(cfg.SharedDir)
wld:=world.NewWorld(reg.World)
st:=store.NewMemoryStore(nil,cfg.DefaultDay)
eng:=NewGameEngine(cfg,reg,wld,st,nil)
eng.AddPlayer("p1","Thief","trex")
st.Lock()
p1:=st.Entities["p1"]
p1.AgePct=50.0
p1.X,p1.Z=20,20
st.Nests["n1"]=&domain.PlayerNest{ID: "n1",OwnerID: "p1",X: 100,Z: 100,BuildPct: 100,HP: 300,MaxHP: 300,}
st.WildNests["wn1"]=&domain.WildNest{ID: "wn1",Species: "stego",Tier: 1,X: 22,Z: 22,HP: 450,MaxHP: 450,EggCount: 2,RewardDNA: 65,}
st.Unlock()
eng.ProcessCarryToggle("p1")
if p1.CarryingKind!="stolen_egg"||st.WildNests["wn1"].EggCount!=1{t.Fatalf("expected stolen_egg carried & EggCount=1, got kind=%q count=%d",p1.CarryingKind,st.WildNests["wn1"].EggCount)}
// Move to own nest and deliver
st.Lock()
p1.X,p1.Z=102,102
eng.checkTrophyDeliveryLocked(p1,time.Now())
st.Unlock()
if p1.CarryingKind!=""||p1.GenePoints<=0{t.Fatalf("expected trophy delivered and DNA awarded, got kind=%q dna=%d",p1.CarryingKind,p1.GenePoints)}}
```
### `internal/engine/combat.go` | 8168B | 2026-12-12 15:36:23
```go
package engine
import ("fmt"
"math"
"time"
"dino-server-v2/internal/domain")
func (e *GameEngine) ProcessPlayerAttack(attackerID,attackType string){e.store.Lock()
defer e.store.Unlock()
attacker,exists:=e.store.Entities[attackerID]
if !exists||attacker.IsDead||attacker.IsResting{return}
now:=time.Now()
if attackType!="tail"{attackType="bite"}
cooldown:=750 * time.Millisecond
if attackType=="tail"{cooldown=1100 * time.Millisecond}
if now.Sub(attacker.Timers.LastAttack) < cooldown{return}
attacker.Timers.LastAttack=now
attacker.AnimState=attackType
if attackType=="bite"{e.DropCarryingTrophyLocked(attacker,true)}
mods:=CalcEffectiveModifiers(attacker)
spec:=e.reg.GetSpecies(attacker.Model)
baseDamage:=float64(spec.BiteDamage)
attackRange:=5.5 + attacker.Growth*1.2
bleedSec:=spec.BleedSec
if bleedSec > 0||mods.BleedBonusSec > 0{bleedSec+=mods.BleedBonusSec}
if attackType=="tail"{baseDamage*=spec.TailMult
attackRange+=1.2}
growthScale:=0.55 + 0.55*math.Max(0.35,attacker.Growth)
baseFinalDamage:=baseDamage * growthScale * mods.DamageMult
if e.store.WorldEvents.BloodMoonActive&&attacker.Diet==domain.DietCarnivore{baseFinalDamage*=1.12}
attackRangeSq:=attackRange * attackRange
isTail:=attackType=="tail"
for id,target:=range e.store.Entities{if id==attackerID||target.IsDead||IsSamePack(attacker,target){continue}
targetSpec:=e.reg.GetSpecies(target.Model)
hit,_,_,_:=domain.CheckMouthMeleeHit(attacker,spec.Client.TargetSize,target,targetSpec.Client.TargetSize,isTail,0.0,0.0,)
if !hit{continue}
attacker.Timers.LastCombat=now
attacker.CombatTimerLeft=OutOfCombatSeconds
target.Timers.LastCombat=now
target.CombatTimerLeft=OutOfCombatSeconds
dmgFloat:=baseFinalDamage
if target.IsResting{dmgFloat*=1.4}
finalDamage:=int(math.Round(dmgFloat))
_,tStepH:=domain.CalcEntityBody(targetSpec.Client.TargetSize,target.Growth)
hitX,hitY,hitZ:=target.X,target.Y+math.Max(0.7,tStepH*1.15),target.Z
target.HP-=finalDamage
if target.IsBoss&&!attacker.IsAI&&e.bossDamagers!=nil{e.bossDamagers[attacker.ID]=now.Unix()}
if bleedSec > 0&&attackType=="bite"{target.BleedTimer=math.Max(target.BleedTimer,bleedSec)}
if target.IsAI&&target.Diet==domain.DietHerbivore{target.AI.ProvokedByID=attacker.ID
target.AI.ProvokedTimer=12.0}
isKill:=false
if target.HP<=0{isKill=true
e.HandleDeathLocked(target,attacker,attacker.Name,now)}
e.store.AppendCombatEventLocked(domain.CombatEvent{ID: fmt.Sprintf("hit-%d-%s",now.UnixNano(),target.ID),AttackerID: attacker.ID,TargetID: target.ID,Damage: finalDamage,TargetHP: target.HP,IsKill: isKill,AttackType: attackType,X: hitX,Y: hitY,Z: hitZ,})}
e.damageNearbyNestsLocked(attacker,attackRangeSq,baseFinalDamage,now)
e.damageNearbyWildNestsLocked(attacker,attackRangeSq,baseFinalDamage,now)}
// ProcessPlayerSpecial xử lý chiêu đặc trưng [V] hoàn toàn data-driven từ species.json (va chạm đá 3D).
func (e *GameEngine) ProcessPlayerSpecial(attackerID string){e.store.Lock()
defer e.store.Unlock()
attacker,exists:=e.store.Entities[attackerID]
if !exists||attacker.IsDead||attacker.IsResting{return}
spec:=e.reg.GetSpecies(attacker.Model)
sp:=spec.Special
now:=time.Now()
if !attacker.Timers.LastSpecial.IsZero()&&now.Sub(attacker.Timers.LastSpecial).Seconds() < sp.Cooldown{return}
attacker.Timers.LastSpecial=now
attacker.SpecialCDLeft=sp.Cooldown
e.DropCarryingTrophyLocked(attacker,true)
forwardX:=math.Sin(attacker.Rotation)
forwardZ:=math.Cos(attacker.Rotation)
if sp.DashDist > 0{aRad,aStepH:=domain.CalcEntityBody(spec.Client.TargetSize,attacker.Growth)
dashX,dashZ,dashY:=e.world.ResolveObstacleCollision3D(attacker.X+forwardX*sp.DashDist,attacker.Z+forwardZ*sp.DashDist,aRad,aStepH,)
attacker.X=dashX
attacker.Z=dashZ
attacker.Y=dashY}
if sp.Anim!=""{attacker.AnimState=sp.Anim} else{attacker.AnimState="bite"}
mods:=CalcEffectiveModifiers(attacker)
aRad,aStepH:=domain.CalcEntityBody(spec.Client.TargetSize,attacker.Growth)
attackRange:=aRad*1.45 + sp.RangeBonus
growthScale:=0.55 + 0.55*math.Max(0.35,attacker.Growth)
baseFinalDamage:=sp.Damage * growthScale * mods.DamageMult
if e.store.WorldEvents.BloodMoonActive&&attacker.Diet==domain.DietCarnivore{baseFinalDamage*=1.12}
rangeSq:=attackRange * attackRange
for id,target:=range e.store.Entities{if id==attackerID||target.IsDead||IsSamePack(attacker,target){continue}
targetSpec:=e.reg.GetSpecies(target.Model)
var dx,dz,dist float64
if sp.Is360{tRad,_:=domain.CalcEntityBody(targetSpec.Client.TargetSize,target.Growth)
dx=target.X - attacker.X
dz=target.Z - attacker.Z
distSq:=dx*dx + dz*dz
maxR:=math.Max(2.2,aRad*1.35) + sp.RangeBonus + tRad*0.85
if distSq > maxR*maxR||distSq < 0.000001{continue}
extraV:=math.Max(0.5,aStepH*0.35+sp.RangeBonus*0.4)
if !domain.IsWithinVerticalMeleeReach(attacker,spec.Client.TargetSize,target,targetSpec.Client.TargetSize,extraV){continue}
dist=math.Sqrt(distSq)} else{var hit bool
hit,dx,dz,dist=domain.CheckMouthMeleeHit(attacker,spec.Client.TargetSize,target,targetSpec.Client.TargetSize,false,sp.RangeBonus*0.65,0.35,)
if !hit{continue}
if dist < 0.001{dx,dz,dist=forwardX,forwardZ,1.0}}
attacker.Timers.LastCombat=now
attacker.CombatTimerLeft=OutOfCombatSeconds
target.Timers.LastCombat=now
target.CombatTimerLeft=OutOfCombatSeconds
dmgFloat:=baseFinalDamage
if target.IsResting{dmgFloat*=1.4}
finalDamage:=int(math.Round(dmgFloat))
_,tStepH:=domain.CalcEntityBody(targetSpec.Client.TargetSize,target.Growth)
hitX,hitY,hitZ:=target.X,target.Y+math.Max(0.7,tStepH*1.15),target.Z
target.HP-=finalDamage
if target.IsBoss&&!attacker.IsAI&&e.bossDamagers!=nil{e.bossDamagers[attacker.ID]=now.Unix()}
if sp.BleedSec > 0{target.BleedTimer=math.Max(target.BleedTimer,sp.BleedSec+mods.BleedBonusSec)}
if sp.BoneBreakSec > 0{target.BoneBreakTimer=math.Max(target.BoneBreakTimer,sp.BoneBreakSec+mods.BoneBreakBonusSec)}
if sp.Knockback > 0{e.DropCarryingTrophyLocked(target,false)
tRad,_:=domain.CalcEntityBody(targetSpec.Client.TargetSize,target.Growth)
kx,kz,ky:=e.world.ResolveObstacleCollision3D(target.X+ (dx/dist)*sp.Knockback,target.Z+ (dz/dist)*sp.Knockback,tRad,tStepH,)
target.X=kx
target.Z=kz
target.Y=ky}
if target.IsAI&&target.Diet==domain.DietHerbivore{target.AI.ProvokedByID=attacker.ID
target.AI.ProvokedTimer=14.0}
isKill:=false
if target.HP<=0{isKill=true
e.HandleDeathLocked(target,attacker,attacker.Name,now)}
evtType:="special"
if sp.BoneBreakSec > 0&&!isKill{evtType="bonebreak"}
e.store.AppendCombatEventLocked(domain.CombatEvent{ID: fmt.Sprintf("spec-%d-%s",now.UnixNano(),target.ID),AttackerID: attacker.ID,TargetID: target.ID,Damage: finalDamage,TargetHP: target.HP,IsKill: isKill,AttackType: evtType,X: hitX,Y: hitY,Z: hitZ,})}
e.damageNearbyNestsLocked(attacker,rangeSq,baseFinalDamage,now)
e.damageNearbyWildNestsLocked(attacker,rangeSq,baseFinalDamage,now)}
```
### `internal/engine/combat_test.go` | 3246B | 2026-12-12 15:37:45
```go
package engine
import ("testing"
"time"
"dino-server-v2/internal/config"
"dino-server-v2/internal/store"
"dino-server-v2/internal/world")
func TestMouthCenteredBiteAndFlyingImmunity(t *testing.T){cfg:=config.LoadServerConfig()
reg:=config.LoadRegistry(cfg.SharedDir)
wld:=world.NewWorld(reg.World)
st:=store.NewMemoryStore(nil,cfg.DefaultDay)
eng:=NewGameEngine(cfg,reg,wld,st,nil)
eng.AddPlayer("rex","Rex","trex")
eng.AddPlayer("flyer","Wyvern","mega_wyvern")
eng.AddPlayer("prey","Trike","tricera")
st.Lock()
rex:=st.Entities["rex"]
rex.X,rex.Y,rex.Z=0,0,0
rex.Rotation=0 // Facing +Z
rex.Growth=1.0
prey:=st.Entities["prey"]
prey.Growth=1.0
prey.MaxHP=500
prey.HP=500
flyer:=st.Entities["flyer"]
flyer.Growth=1.0
flyer.MaxHP=1000
flyer.HP=1000
flyer.CanFly=true
flyer.IsFlying=true
// 1. Prey right in front of Rex's mouth (non-clipping realistic gap ~3.2m ahead of center) -> HIT
prey.X,prey.Y,prey.Z=0,0,3.2
st.Unlock()
eng.ProcessPlayerAttack("rex","bite")
st.Lock()
if prey.HP>=500{st.Unlock()
t.Fatalf("expected mouth bite to hit prey in front of mouth, HP=%d",prey.HP)}
hpAfterFrontHit:=prey.HP
// 2. Prey outside short mouth radius (6.5m ahead) -> MISS
rex.Timers.LastAttack=time.Time{}
prey.X,prey.Y,prey.Z=0,0,6.5
st.Unlock()
eng.ProcessPlayerAttack("rex","bite")
st.Lock()
if prey.HP!=hpAfterFrontHit{st.Unlock()
t.Fatalf("expected bite to miss prey outside short mouth radius, HP=%d -> %d",hpAfterFrontHit,prey.HP)}
// 3. Prey behind Rex -> MISS
rex.Timers.LastAttack=time.Time{}
prey.X,prey.Y,prey.Z=0,0,-2.5
st.Unlock()
eng.ProcessPlayerAttack("rex","bite")
st.Lock()
if prey.HP!=hpAfterFrontHit{st.Unlock()
t.Fatalf("expected bite to miss prey behind attacker, HP=%d -> %d",hpAfterFrontHit,prey.HP)}
// 4. Flying Wyvern high in the air directly in front of Rex -> IMMUNE to ground bite
rex.Timers.LastAttack=time.Time{}
flyer.X,flyer.Y,flyer.Z=0,8.0,2.5
st.Unlock()
eng.ProcessPlayerAttack("rex","bite")
st.Lock()
if flyer.HP!=1000{st.Unlock()
t.Fatalf("expected flying dino at Y=8.0 to take 0 damage from ground bite, HP=%d",flyer.HP)}
st.Unlock()
// 5. Flying Wyvern high in the air -> IMMUNE to ground 360 special (Mammoth/Stego)
eng.AddPlayer("stego","Stego","stego")
st.Lock()
stego:=st.Entities["stego"]
stego.X,stego.Y,stego.Z=0,0,2.5
stego.Growth=1.0
st.Unlock()
eng.ProcessPlayerSpecial("stego")
st.Lock()
if flyer.HP!=1000{st.Unlock()
t.Fatalf("expected flying dino at Y=8.0 to take 0 damage from ground 360 special, HP=%d",flyer.HP)}
st.Unlock()
// 6. Airborne dogfight at matching altitude -> HIT
eng.AddPlayer("dragon","Dragon","tarisland_dragon")
st.Lock()
dragon:=st.Entities["dragon"]
dragon.X,dragon.Y,dragon.Z=0,8.0,-0.5
dragon.Rotation=0 // Facing +Z toward flyer at (0, 8.0, 2.5)
dragon.Growth=1.0
dragon.IsFlying=true
st.Unlock()
eng.ProcessPlayerAttack("dragon","bite")
st.Lock()
if flyer.HP>=1000{st.Unlock()
t.Fatalf("expected airborne bite at matching altitude to hit flying dino, HP=%d",flyer.HP)}
st.Unlock()}
```
### `internal/engine/engine_infinite_test.go` | 6760B | 2026-12-12 14:59:56
```go
package engine
import ("encoding/json"
"fmt"
"math"
"sync"
"testing"
"time"
"dino-server-v2/internal/config"
"dino-server-v2/internal/protocol"
"dino-server-v2/internal/store"
"dino-server-v2/internal/world")
type mockBroadcaster struct{mu sync.Mutex
clients []string
inbox map[string][][]byte}
func (m *mockBroadcaster) Broadcast(_ []byte){}
func (m *mockBroadcaster) ClientCount() int{m.mu.Lock()
defer m.mu.Unlock()
return len(m.clients)}
func (m *mockBroadcaster) ForEachClient(fn func(clientID string,send func([]byte))){m.mu.Lock()
ids:=append([]string(nil),m.clients...)
m.mu.Unlock()
for _,id:=range ids{cid:=id
fn(cid,func(b []byte){m.mu.Lock()
if m.inbox==nil{m.inbox=make(map[string][][]byte)}
m.inbox[cid]=append(m.inbox[cid],append([]byte(nil),b...))
m.mu.Unlock()})}}
func TestInfiniteLifecycleRespawnAndAOIStepTick(t *testing.T){cfg:=config.ServerConfig{DefaultDay: 0.36}
reg:=config.LoadRegistry("")
reg.World.InfiniteWorld=true
wld:=world.NewWorld(reg.World)
st:=store.NewMemoryStore(wld.CreateInitialPlants(),cfg.DefaultDay)
eng:=NewGameEngine(cfg,reg,wld,st,nil)
eng.AddPlayer("p1","RexOne","trex")
initMsg:=eng.BuildClientInit("p1")
if initMsg.Type!="INIT"||initMsg.Players["p1"]==nil{t.Fatalf("unexpected INIT: %+v",initMsg)}
if len(initMsg.Foods) < 10{t.Fatalf("expected dynamic initial plants in INIT for p1, got %d",len(initMsg.Foods))}
farX,farZ:=700.0,700.0
for probe:=600.0;probe<=2000.0;probe+=64.0{if !wld.IsUnderWater(probe,probe)&&wld.GetTerrainHeight(probe,probe) < 12.0{farX,farZ=probe,probe
break}}
eng.store.Lock()
eng.SpawnBotLocked("bot-prey","Prey","stego",5,5,0,0.8)
eng.SpawnBotLocked("bot-far","FarBot","trex",farX-50,farZ-50,0,1.0)
eng.HandleDeathLocked(eng.store.Entities["bot-prey"],eng.store.Entities["p1"],"RexOne",time.Now())
if _,ok:=eng.store.Entities["bot-prey"];ok{eng.store.Unlock()
t.Fatal("expected dead AI bot deleted in InfiniteWorld")}
hasCarcass:=false
for _,f:=range eng.store.Foods{if f.Type=="meat"{hasCarcass=true
break}}
eng.store.Unlock()
if !hasCarcass{t.Fatal("expected carcass left behind after AI bot death")}
eng.AddPlayer("p2","FarPlayer","trex")
eng.store.Lock()
p2:=eng.store.Entities["p2"]
p2.X=farX
p2.Z=farZ
p2.IsDead=true
eng.store.Unlock()
eng.RespawnPlayer("p2")
eng.store.RLock()
respawnDist:=math.Hypot(eng.store.Entities["p2"].X-farX,eng.store.Entities["p2"].Z-farZ)
isWater:=eng.world.IsUnderWater(eng.store.Entities["p2"].X,eng.store.Entities["p2"].Z)
eng.store.RUnlock()
if isWater{t.Fatal("expected respawn on dry land")}
if respawnDist > 160.0{t.Fatalf("expected respawn near death anchor, got dist=%.2f",respawnDist)}
hub:=&mockBroadcaster{clients: []string{"p1","p2"}}
eng.stepTick(hub,0.05)
if len(hub.inbox["p1"])!=1||len(hub.inbox["p2"])!=1{t.Fatalf("expected 1 SYNC per client, got p1=%d p2=%d",len(hub.inbox["p1"]),len(hub.inbox["p2"]))}
var syncP1,syncP2 protocol.OutboundMessage
if err:=json.Unmarshal(hub.inbox["p1"][0],&syncP1);err!=nil{t.Fatal(err)}
if err:=json.Unmarshal(hub.inbox["p2"][0],&syncP2);err!=nil{t.Fatal(err)}
if syncP1.Players["bot-far"]!=nil{t.Fatal("expected p1 AOI to exclude bot-far")}
if syncP2.Players["bot-far"]==nil{t.Fatalf("expected p2 AOI near (%.1f,%.1f) to include bot-far",farX,farZ)}
if syncP1.Players["p2"]!=nil||syncP2.Players["p1"]!=nil{t.Fatal("expected distant non-pack humans excluded from AOI Players")}
if len(syncP1.Roster)==0||len(syncP2.Roster)==0{t.Fatal("expected shared Roster in initial tick SYNC")}}
func TestStepTick200Players(t *testing.T){cfg:=config.ServerConfig{DefaultDay: 0.36}
reg:=config.LoadRegistry("")
reg.World.InfiniteWorld=true
wld:=world.NewWorld(reg.World)
st:=store.NewMemoryStore(wld.CreateInitialPlants(),cfg.DefaultDay)
eng:=NewGameEngine(cfg,reg,wld,st,nil)
const numPlayers=200
hub:=&mockBroadcaster{clients: make([]string,0,numPlayers)}
for i:=0;i < numPlayers;i++{id:=fmt.Sprintf("stress-p-%d",i)
eng.AddPlayer(id,fmt.Sprintf("Dino%d",i),"trex")
eng.store.Lock()
// Spread players across the infinite map so AOI culling is realistic
eng.store.Entities[id].X=float64((i % 20) * 180)
eng.store.Entities[id].Z=float64((i / 20) * 180)
eng.store.Unlock()
hub.clients=append(hub.clients,id)}
eng.store.Lock()
for i:=0;i < 60;i++{eng.SpawnBotLocked(fmt.Sprintf("stress-bot-%d",i),"Bot","stego",float64((i%12)*220),float64((i/12)*220),0,0.9)}
eng.store.Unlock()
start:=time.Now()
eng.stepTick(hub,0.05)
elapsed:=time.Since(start)
if len(hub.inbox)!=numPlayers{t.Fatalf("expected %d clients synced, got %d",numPlayers,len(hub.inbox))}
var sample protocol.OutboundMessage
if err:=json.Unmarshal(hub.inbox["stress-p-0"][0],&sample);err!=nil{t.Fatal(err)}
if len(sample.Players)>=40{t.Fatalf("expected AOI culling to keep local Players compact, got %d",len(sample.Players))}
if len(sample.Roster)==0{t.Fatal("expected Roster populated on tick 1")}
t.Logf("200 players + 60 bots stepTick completed in %v (sample local Players=%d, rosterBytes=%d)",elapsed,len(sample.Players),len(sample.Roster))}
func BenchmarkStepTick200Players(b *testing.B){cfg:=config.ServerConfig{DefaultDay: 0.36}
reg:=config.LoadRegistry("")
reg.World.InfiniteWorld=true
wld:=world.NewWorld(reg.World)
st:=store.NewMemoryStore(wld.CreateInitialPlants(),cfg.DefaultDay)
eng:=NewGameEngine(cfg,reg,wld,st,nil)
const numPlayers=200
hub:=&mockBroadcaster{clients: make([]string,0,numPlayers)}
for i:=0;i < numPlayers;i++{id:=fmt.Sprintf("bench-p-%d",i)
eng.AddPlayer(id,fmt.Sprintf("Dino%d",i),"trex")
eng.store.Lock()
eng.store.Entities[id].X=float64((i % 20) * 180)
eng.store.Entities[id].Z=float64((i / 20) * 180)
eng.store.Unlock()
hub.clients=append(hub.clients,id)}
eng.store.Lock()
for i:=0;i < 60;i++{eng.SpawnBotLocked(fmt.Sprintf("bench-bot-%d",i),"Bot","stego",float64((i%12)*220),float64((i/12)*220),0,0.9)}
eng.store.Unlock()
b.ResetTimer()
for i:=0;i < b.N;i++{hub.mu.Lock()
hub.inbox=nil
hub.mu.Unlock()
eng.stepTick(hub,0.05)}}
```
### `internal/engine/genetics.go` | 10625B | 2026-12-12 14:47:12
```go
package engine
import ("fmt"
"math"
"math/rand"
"time"
"dino-server-v2/internal/domain")
type traitDef struct{Key string
Name string
BaseValue float64}
var traitTable=[]traitDef{// 3 Công
{Key: "fang",Name: "Nanh Sắc",BaseValue: 0.06},{Key: "serrated",Name: "Răng Cưa",BaseValue: 1.5},{Key: "heavy_bone",Name: "Xương Nặng",BaseValue: 1.2},// 3 Thủ
{Key: "thick_hide",Name: "Da Dày",BaseValue: 0.07},{Key: "regen_blood",Name: "Máu Tái Tạo",BaseValue: 0.05},{Key: "iron_will",Name: "Ý Chí Thép",BaseValue: 0.05},// 3 Cơ động
{Key: "wind_step",Name: "Bước Gió",BaseValue: 0.05},{Key: "deep_lung",Name: "Phổi Sâu",BaseValue: 0.08},{Key: "fast_digest",Name: "Tiêu Hóa Nhanh",BaseValue: 0.08},}
var dualModTable=[]domain.DualModChoice{{ID: "frenzy",Name: "Cuồng Nộ",BuffDesc: "+18% Sát thương",DebuffDesc: "-10% Máu tối đa",},{ID: "night_stalker",Name: "Thợ Săn Đêm",BuffDesc: "+40% Tầm nhìn đêm & +8% Tốc độ",DebuffDesc: "+15% Tốc độ đói/khát",},{ID: "agile_frame",Name: "Khung Xương Nhẹ",BuffDesc: "+12% Tốc độ & -15% Hao Thể lực",DebuffDesc: "-12% Máu tối đa",},{ID: "ancient_armor",Name: "Giáp Cổ Đại",BuffDesc: "+22% Máu tối đa",DebuffDesc: "-10% Tốc độ di chuyển",},{ID: "silent_thief",Name: "Kẻ Trộm Lặng Lẽ",BuffDesc: "-25% Hao Thể lực & +15% Tốc độ lớn",DebuffDesc: "-10% Sát thương",},}
type EffectiveModifiers struct{MaxHPMult float64
DamageMult float64
SpeedMult float64
StaminaDrainMult float64
HungerDrainMult float64
BleedBonusSec float64
BoneBreakBonusSec float64
GrowRateMult float64
NightVisionBonus float64}
func RollRandomTrait(excludeKey string,luckBonus float64) domain.TraitSlot{candidates:=make([]traitDef,0,len(traitTable))
for _,t:=range traitTable{if t.Key!=excludeKey{candidates=append(candidates,t)}}
picked:=candidates[rand.Intn(len(candidates))]
// Tier: 1=Thường, 2=Xanh, 3=Vàng
roll:=rand.Float64()
tier3Chance:=math.Min(0.35,0.08+luckBonus*0.015)
tier2Chance:=math.Min(0.45,0.27+luckBonus*0.02)
tier:=1
tierMult:=1.0
if roll < tier3Chance{tier=3
tierMult=2.2} else if roll < tier3Chance+tier2Chance{tier=2
tierMult=1.5}
return domain.TraitSlot{Key: picked.Key,Name: picked.Name,Tier: tier,Value: math.Round(picked.BaseValue*tierMult*1000) / 1000,}}
func RollVisualMutation(existing []string,generation int,luckBonus float64,isBloodMoon bool) string{if len(existing)>=2{return ""}
owned:=make(map[string]bool,len(existing))
for _,m:=range existing{owned[m]=true}
genBonus:=float64(maxInt(0,generation-1)) * 0.015
extra:=genBonus + math.Max(0,luckBonus)*0.01
type mutChance struct{id string
chance float64}
pool:=[]mutChance{{id: "albino",chance: 0.05},{id: "melanistic",chance: 0.04},{id: "glimmer",chance: 0.025},{id: "glowtail",chance: 0.015},}
if isBloodMoon{pool=append(pool,mutChance{id: "bloodmoon",chance: 0.01})}
var available []mutChance
totalBase:=0.0
for _,c:=range pool{if !owned[c.id]{available=append(available,c)
totalBase+=c.chance}}
if len(available)==0||totalBase<=0{return ""}
r:=rand.Float64()
accum:=0.0
for _,c:=range available{share:=(c.chance / totalBase) * extra
accum+=c.chance + share
if r < accum{return c.id}}
return ""}
func BuildDualModChoices(exclude []string) []domain.DualModChoice{owned:=make(map[string]bool,len(exclude))
for _,id:=range exclude{owned[id]=true}
var pool []domain.DualModChoice
for _,c:=range dualModTable{if !owned[c.ID]{pool=append(pool,c)}}
rand.Shuffle(len(pool),func(i,j int){pool[i],pool[j]=pool[j],pool[i]})
if len(pool) > 3{pool=pool[:3]}
return pool}
func CalcEffectiveModifiers(e *domain.Entity) EffectiveModifiers{m:=EffectiveModifiers{MaxHPMult: 1.0,DamageMult: 1.0,SpeedMult: 1.0,StaminaDrainMult: 1.0,HungerDrainMult: 1.0,GrowRateMult: 1.0,}
if e==nil{return m}
if e.Generation > 1{genSteps:=float64(minInt(5,e.Generation) - 1)
m.MaxHPMult+=genSteps * 0.04
m.StaminaDrainMult-=genSteps * 0.03
m.SpeedMult+=genSteps * 0.02}
for _,t:=range e.Traits{switch t.Key{case "fang":m.DamageMult+=t.Value
case "serrated":m.BleedBonusSec+=t.Value
case "heavy_bone":m.BoneBreakBonusSec+=t.Value
case "thick_hide","regen_blood","iron_will":m.MaxHPMult+=t.Value
case "wind_step":m.SpeedMult+=t.Value
case "deep_lung":m.StaminaDrainMult-=t.Value
case "fast_digest":m.HungerDrainMult-=t.Value * 0.6
m.GrowRateMult+=t.Value}}
for _,id:=range e.DualMods{switch id{case "frenzy":m.DamageMult+=0.18
m.MaxHPMult-=0.10
case "night_stalker":m.NightVisionBonus+=0.40
m.SpeedMult+=0.08
m.HungerDrainMult+=0.15
case "agile_frame":m.SpeedMult+=0.12
m.StaminaDrainMult-=0.15
m.MaxHPMult-=0.12
case "ancient_armor":m.MaxHPMult+=0.22
m.SpeedMult-=0.10
case "silent_thief":m.StaminaDrainMult-=0.25
m.GrowRateMult+=0.15
m.DamageMult-=0.10}}
if e.CarryingTrophyID!=""{m.SpeedMult*=0.92}
m.MaxHPMult=math.Max(0.5,m.MaxHPMult)
m.DamageMult=math.Max(0.5,m.DamageMult)
m.SpeedMult=math.Max(0.6,m.SpeedMult)
m.StaminaDrainMult=math.Max(0.4,m.StaminaDrainMult)
m.HungerDrainMult=math.Max(0.4,m.HungerDrainMult)
m.GrowRateMult=math.Max(0.5,m.GrowRateMult)
return m}
func (e *GameEngine) ProcessReincarnate(playerID string){e.store.Lock()
defer e.store.Unlock()
p,ok:=e.store.Entities[playerID]
if !ok||p.IsAI||p.IsDead||p.AgePct < 100.0{return}
p.Generation=minInt(5,maxInt(1,p.Generation)+1)
p.MutationLuck+=1.5
p.Level=1
p.XpPct=0.0
p.AgePct=domain.LevelAndXPToAgePct(1,0.0)
p.Growth=domain.AgePctToGrowth(p.AgePct)
p.DualMods=nil
p.PendingDualChoices=nil
p.DualModMilestones=0
p.MutRollMilestones=0
p.SafeLogProgress=0
p.GenePoints+=50
if p.AccountKey!=""&&e.profiles!=nil{e.profiles.AddGenePoints(p.AccountKey,50)}
if len(p.Mutations) < 2{isBloodMoon:=e.store.WorldEvents.BloodMoonActive
if mut:=RollVisualMutation(p.Mutations,p.Generation,p.MutationLuck,isBloodMoon);mut!=""{p.Mutations=append(p.Mutations,mut)
e.announceMutationLocked(p,mut)}}
mods:=CalcEffectiveModifiers(p)
p.MaxHP=int(math.Round(float64(domain.ScaleMaxHP(p.BaseMaxHP,p.Growth)) * mods.MaxHPMult))
p.HP=p.MaxHP
p.Stamina=100.0
p.Hunger=100.0
p.Thirst=100.0
p.RespawnSeq++
p.ResetCombatAndStatus()
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("reinc-%d-%s",time.Now().UnixNano(),p.ID),Sender: "ISLE",Text: fmt.Sprintf("✨ %s đã Chuyển Sinh lên Đời F%d (+50 DNA)!",p.Name,p.Generation),IsSystem: true,Timestamp: time.Now().UnixMilli(),})}
func (e *GameEngine) ProcessChooseDualMod(playerID,modID string){e.store.Lock()
defer e.store.Unlock()
p,ok:=e.store.Entities[playerID]
if !ok||p.IsAI||p.IsDead||len(p.PendingDualChoices)==0{return}
valid:=false
for _,c:=range p.PendingDualChoices{if c.ID==modID{valid=true
break}}
if !valid{return}
if len(p.DualMods) < 3{p.DualMods=append(p.DualMods,modID)}
p.PendingDualChoices=nil
mods:=CalcEffectiveModifiers(p)
oldMax:=maxInt(1,p.MaxHP)
newMax:=int(math.Round(float64(domain.ScaleMaxHP(p.BaseMaxHP,p.Growth)) * mods.MaxHPMult))
if newMax < 1{newMax=1}
p.MaxHP=newMax
p.HP=int(math.Round(float64(p.HP) * float64(newMax) / float64(oldMax)))
if p.HP > p.MaxHP{p.HP=p.MaxHP}
if p.HP < 1&&!p.IsDead{p.HP=1}}
func (e *GameEngine) checkEvolutionMilestonesLocked(p *domain.Entity){if p.AgePct>=50.0&&len(p.Traits) < 2{exclude:=""
if len(p.Traits) > 0{exclude=p.Traits[0].Key}
p.Traits=append(p.Traits,RollRandomTrait(exclude,p.MutationLuck))}
if p.AgePct>=35.0&&p.DualModMilestones&1==0{p.DualModMilestones |=1
if len(p.DualMods) < 3&&len(p.PendingDualChoices)==0{p.PendingDualChoices=BuildDualModChoices(p.DualMods)}}
if p.AgePct>=70.0&&p.DualModMilestones&2==0{p.DualModMilestones |=2
if len(p.DualMods) < 3&&len(p.PendingDualChoices)==0{p.PendingDualChoices=BuildDualModChoices(p.DualMods)}}
if p.AgePct>=100.0&&p.DualModMilestones&4==0{p.DualModMilestones |=4
if len(p.DualMods) < 3&&len(p.PendingDualChoices)==0{p.PendingDualChoices=BuildDualModChoices(p.DualMods)}}
isBloodMoon:=e.store.WorldEvents.BloodMoonActive
if p.AgePct>=66.0&&p.MutRollMilestones&1==0{p.MutRollMilestones |=1
if mut:=RollVisualMutation(p.Mutations,p.Generation,p.MutationLuck,isBloodMoon);mut!=""{p.Mutations=append(p.Mutations,mut)
e.announceMutationLocked(p,mut)}}
if p.AgePct>=100.0&&p.MutRollMilestones&2==0{p.MutRollMilestones |=2
if mut:=RollVisualMutation(p.Mutations,p.Generation,p.MutationLuck,isBloodMoon);mut!=""{p.Mutations=append(p.Mutations,mut)
e.announceMutationLocked(p,mut)}}}
func (e *GameEngine) announceMutationLocked(p *domain.Entity,mut string){e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("mut-%d-%s",time.Now().UnixNano(),p.ID),Sender: "ISLE",Text: fmt.Sprintf("🧬 KỲ TÍCH! %s vừa thức tỉnh đột biến hiếm [%s]!",p.Name,mut),IsSystem: true,Timestamp: time.Now().UnixMilli(),})}
func minInt(a,b int) int{if a < b{return a}
return b}
func maxInt(a,b int) int{if a > b{return a}
return b}
```
### `internal/engine/genetics_test.go` | 3953B | 2026-12-12 14:47:47
```go
package engine
import ("testing"
"time"
"dino-server-v2/internal/config"
"dino-server-v2/internal/domain"
"dino-server-v2/internal/store"
"dino-server-v2/internal/world")
func TestRollVisualMutationAndDualMods(t *testing.T){// With high luck, should eventually roll a valid mutation not in existing
existing:=[]string{"albino"}
seen:=make(map[string]bool)
for i:=0;i < 200;i++{mut:=RollVisualMutation(existing,5,50.0,true)
if mut!=""{if mut=="albino"{t.Fatalf("rolled duplicate mutation %q",mut)}
seen[mut]=true}}
if len(seen)==0{t.Fatalf("expected at least one non-albino mutation with high luck")}
// Max 2 mutations
if mut:=RollVisualMutation([]string{"albino","glimmer"},5,100.0,true);mut!=""{t.Fatalf("expected empty mutation when already at 2, got %q",mut)}}
func TestCalcEffectiveModifiers(t *testing.T){ent:=&domain.Entity{Generation: 3, // +8% HP, -6% ST drain, +4% Speed
Traits: []domain.TraitSlot{{Key: "fang",Name: "Nanh Sắc",Tier: 2,Value: 0.09},{Key: "thick_hide",Name: "Da Dày",Tier: 1,Value: 0.07},},DualMods: []string{"frenzy","night_stalker"},}
mods:=CalcEffectiveModifiers(ent)
// MaxHPMult: 1 + 0.08 + 0.07 - 0.10 = 1.05
if mods.MaxHPMult < 1.04||mods.MaxHPMult > 1.06{t.Fatalf("unexpected MaxHPMult: %v",mods.MaxHPMult)}
// DamageMult: 1 + 0.09 + 0.18 = 1.27
if mods.DamageMult < 1.26||mods.DamageMult > 1.28{t.Fatalf("unexpected DamageMult: %v",mods.DamageMult)}
if mods.NightVisionBonus < 0.39{t.Fatalf("expected NightVisionBonus >= 0.40, got %v",mods.NightVisionBonus)}}
func TestAgePctToGrowthMapping(t *testing.T){if g:=domain.AgePctToGrowth(1.0);g < 0.279||g > 0.281{t.Fatalf("unexpected growth at 1%%: %v",g)}
if g:=domain.AgePctToGrowth(100.0);g < 1.549||g > 1.551{t.Fatalf("unexpected growth at 100%%: %v",g)}}
func TestLevelAndXPToAgePctAndCap(t *testing.T){if age:=domain.LevelAndXPToAgePct(1,0);age!=10.0{t.Fatalf("expected Level 1 0%% XP -> 10.0 AgePct, got %v",age)}
if age:=domain.LevelAndXPToAgePct(10,0);age!=100.0{t.Fatalf("expected Level 10 -> 100.0 AgePct, got %v",age)}
lvl,xp:=domain.AgePctToLevelAndXP(55.0)
if lvl!=5||xp!=50.0{t.Fatalf("expected AgePct 55 -> Level 5 50%% XP, got Level %d XP %v",lvl,xp)}}
func TestEatMeatGrantsOnePercentXPAndMaxLevel10(t *testing.T){cfg:=config.LoadServerConfig()
reg:=config.LoadRegistry(cfg.SharedDir)
wld:=world.NewWorld(reg.World)
st:=store.NewMemoryStore(nil,cfg.DefaultDay)
eng:=NewGameEngine(cfg,reg,wld,st,nil)
eng.AddPlayer("p1","Hunter","trex")
st.Lock()
p1:=st.Entities["p1"]
p1.X,p1.Z=10,10
p1.Thirst=100
p1.Hunger=50
st.Foods["meat-1"]=&domain.WorldFood{ID: "meat-1",Type: "meat",X: 11,Z: 10,Amount: 500,MaxAmount: 500,}
st.Unlock()
eng.ProcessInteract("p1")
st.Lock()
if p1.Level!=1||p1.XpPct!=1.0{t.Fatalf("expected Level 1 with 1%% XP after 1 meat bite, got Level %d XP %v",p1.Level,p1.XpPct)}
// Simulate reaching 99% XP at Level 9, then eating 2 more bites -> caps at Level 10 (100% XP)
p1.Level=9
p1.XpPct=99.0
p1.Timers.LastEat=time.Time{}
st.Foods["meat-1"].Amount=500
st.Unlock()
eng.ProcessInteract("p1")
st.Lock()
if p1.Level!=10||p1.XpPct!=100.0||p1.AgePct!=100.0{t.Fatalf("expected Level 10 MAX (100%% XP, 100%% AgePct), got Level %d XP %v AgePct %v",p1.Level,p1.XpPct,p1.AgePct)}
p1.Timers.LastEat=time.Time{}
st.Unlock()
eng.ProcessInteract("p1")
st.Lock()
if p1.Level!=10||p1.XpPct!=100.0{t.Fatalf("expected Level to stay capped at 10, got Level %d XP %v",p1.Level,p1.XpPct)}
st.Unlock()}
```
### `internal/engine/interact.go` | 5598B | 2026-12-12 14:47:12
```go
package engine
import ("fmt"
"math"
"time"
"dino-server-v2/internal/domain")
func (e *GameEngine) ProcessRoar(playerID string,callType int){e.store.Lock()
defer e.store.Unlock()
p,ok:=e.store.Entities[playerID]
if !ok||p.IsDead||p.IsResting{return}
now:=time.Now()
if now.Sub(p.Timers.LastRoar) < 1200*time.Millisecond{return}
if callType < 1||callType > 4{callType=1}
p.Timers.LastRoar=now
p.AnimState="roar"
e.DropCarryingTrophyLocked(p,true)
icon:="📢"
desc:="gầm vang lãnh thổ"
switch callType{case 2:icon="💚"
desc="gọi bầy thân thiện"
case 3:icon="💢"
desc="gầm đe dọa"
case 4:icon="🆘"
desc="kêu cứu khẩn cấp"}
e.store.AppendCombatEventLocked(domain.CombatEvent{ID: fmt.Sprintf("roar-%d-%s",now.UnixNano(),p.ID),AttackerID: p.ID,TargetID: p.ID,Damage: callType,TargetHP: p.HP,IsKill: false,AttackType: "roar",X: p.X,Y: p.Y + 3.0,Z: p.Z,})
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("roar-msg-%d-%s",now.UnixNano(),p.ID),Sender: "ISLE",Text: fmt.Sprintf("%s %s %s!",icon,p.Name,desc),IsSystem: true,Timestamp: now.UnixMilli(),})
if e.isInMigrationZone(p.X,p.Z){e.advanceQuestLocked(p,"roar_migration",1,now)}}
func (e *GameEngine) ProcessInteract(playerID string){e.store.Lock()
defer e.store.Unlock()
p,exists:=e.store.Entities[playerID]
if !exists||p.IsDead||p.IsResting{return}
now:=time.Now()
if now.Sub(p.Timers.LastEat) < 850*time.Millisecond{return}
if e.ProcessNestInteractLocked(p,now){return}
// Con non (< 50%) ăn thịt dự trữ trong Tổ của mình/bầy
if p.AgePct < 50.0{for _,n:=range e.store.Nests{if n.FoodStock>=15&&(n.OwnerID==p.ID||(p.PackID!=""&&e.store.Entities[n.OwnerID]!=nil&&e.store.Entities[n.OwnerID].PackID==p.PackID)){if (n.X-p.X)* (n.X-p.X)+ (n.Z-p.Z)* (n.Z-p.Z)<=64.0{n.FoodStock-=15
p.Timers.LastEat=now
p.AnimState="eat"
p.Hunger=math.Min(100,p.Hunger+25)
e.advanceQuestLocked(p,"eat_3",1,now)
e.store.NestsDirty=true
return}}}}
// Ưu tiên uống nước nếu đang ở gần hồ và còn khát
if e.world.IsNearWater(p.X,p.Z)&&p.Thirst < 99{p.Timers.LastEat=now
p.AnimState="drink"
p.Thirst=math.Min(100,p.Thirst+35)
p.BleedTimer=math.Max(0,p.BleedTimer-2.5)
e.advanceQuestLocked(p,"drink_2",1,now)
if e.isInMigrationZone(p.X,p.Z){p.MutationLuck+=0.015}
e.store.AppendCombatEventLocked(domain.CombatEvent{ID: fmt.Sprintf("drink-%d-%s",now.UnixNano(),p.ID),AttackerID: p.ID,TargetID: p.ID,TargetHP: p.HP,AttackType: "drink",X: p.X + math.Sin(p.Rotation)*1.5,Y: p.Y + 0.8,Z: p.Z + math.Cos(p.Rotation)*1.5,})
return}
desiredType:="meat"
if p.Diet==domain.DietHerbivore{desiredType="plant"}
var bestFood *domain.WorldFood
bestDistSq:=64.0 // bán kính 8m
for _,f:=range e.store.Foods{if f.Type!=desiredType||f.Amount<=0{continue}
dx:=f.X - p.X
dz:=f.Z - p.Z
dSq:=dx*dx + dz*dz
if dSq < bestDistSq{bestDistSq=dSq
bestFood=f}}
if bestFood==nil{return}
p.Timers.LastEat=now
p.AnimState="eat"
biteAmount:=25
if bestFood.Amount < biteAmount{biteAmount=bestFood.Amount}
bestFood.Amount-=biteAmount
e.store.FoodsDirty=true
p.Hunger=math.Min(100,p.Hunger+float64(biteAmount)*1.4)
p.HP=int(math.Min(float64(p.MaxHP),float64(p.HP+15)))
e.advanceQuestLocked(p,"eat_3",1,now)
if e.isInMigrationZone(p.X,p.Z){p.MutationLuck+=0.015}
e.store.AppendCombatEventLocked(domain.CombatEvent{ID: fmt.Sprintf("eat-%d-%s",now.UnixNano(),p.ID),AttackerID: p.ID,TargetID: p.ID,TargetHP: p.HP,AttackType: "eat",X: p.X + math.Sin(p.Rotation)*1.5,Y: p.Y + 1.0,Z: p.Z + math.Cos(p.Rotation)*1.5,})
if p.Level < 1{p.Level=1}
if p.Level < domain.MaxDinoLevel{p.XpPct+=domain.XPPerMeat
leveledUp:=false
for p.XpPct>=domain.XPPerLevel&&p.Level < domain.MaxDinoLevel{p.XpPct-=domain.XPPerLevel
p.Level++
leveledUp=true}
if p.Level>=domain.MaxDinoLevel{p.Level=domain.MaxDinoLevel
p.XpPct=domain.XPPerLevel}
p.AgePct=domain.LevelAndXPToAgePct(p.Level,p.XpPct)
p.Growth=domain.AgePctToGrowth(p.AgePct)
mods:=CalcEffectiveModifiers(p)
newMax:=int(math.Round(float64(domain.ScaleMaxHP(p.BaseMaxHP,p.Growth)) * mods.MaxHPMult))
if newMax > p.MaxHP{p.HP+=newMax - p.MaxHP
p.MaxHP=newMax}
e.checkEvolutionMilestonesLocked(p)
if leveledUp{lvlText:=fmt.Sprintf("⬆️ %s đã lên Cấp %d/%d!",p.Name,p.Level,domain.MaxDinoLevel)
if p.Level>=domain.MaxDinoLevel{lvlText=fmt.Sprintf("🏆 %s đã đạt Cấp tối đa (%d/%d)!",p.Name,p.Level,domain.MaxDinoLevel)}
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("lvl-%d-%s",now.UnixNano(),p.ID),Sender: "ISLE",Text: lvlText,IsSystem: true,Timestamp: now.UnixMilli(),})}}}
```
### `internal/engine/lifecycle.go` | 15023B | 2026-12-12 15:45:29
```go
package engine
import ("fmt"
"math"
"time"
"dino-server-v2/internal/domain"
"dino-server-v2/internal/protocol"
"dino-server-v2/internal/store")
func (e *GameEngine) SpawnBotLocked(id,name,model string,x,z,rot,growth float64){spec:=e.reg.GetSpecies(model)
scaledHP:=domain.ScaleMaxHP(spec.BaseMaxHP,growth)
y:=e.world.GetEntityGroundHeight(x,z)
e.store.Entities[id]=&domain.Entity{ID: id,Name: name,Model: spec.ID,Diet: spec.Diet,IsAI: true,X: x,Y: y,Z: z,Rotation: rot,AnimState: "idle",HP: scaledHP,MaxHP: scaledHP,BaseMaxHP: spec.BaseMaxHP,Stamina: 100.0,Hunger: 90.0,Thirst: 90.0,Growth: growth,CanFly: spec.CanFly,AI: domain.AIControl{State: "WANDER",},}}
func (e *GameEngine) HasPlayer(id string) bool{e.store.Lock()
defer e.store.Unlock()
_,exists:=e.store.Entities[id]
return exists}
func (e *GameEngine) AddPlayer(id,name,model string){e.store.Lock()
defer e.store.Unlock()
e.addPlayerWithSlotLocked(id,name,model,"",0,"")}
func (e *GameEngine) AddPlayerAndBuildInit(id,name,model string) protocol.OutboundMessage{return e.AddPlayerAndBuildInitWithSlot(id,name,model,"",0,"")}
func (e *GameEngine) AddPlayerAndBuildInitWithSlot(id,name,model,accountKey string,slotIndex int,skinID string) protocol.OutboundMessage{e.store.Lock()
defer e.store.Unlock()
e.addPlayerWithSlotLocked(id,name,model,accountKey,slotIndex,skinID)
msg:=e.buildClientInitLocked(id)
if e.profiles!=nil{key:=accountKey
if key==""{key=name}
dto:=profileToDTO(e.profiles.GetOrCreateProfile(key))
msg.Profile=&dto}
return msg}
func (e *GameEngine) addPlayerWithSlotLocked(id,name,model,accountKey string,slotIndex int,skinID string){if _,exists:=e.store.Entities[id];exists{return}
effKey:=accountKey
if effKey==""{effKey=name}
var loadedSlot *store.DinoSlotSnapshot
var prof store.AccountProfile
if e.profiles!=nil{prof=e.profiles.GetOrCreateProfile(effKey)
if slot,ok:=e.profiles.FindSlot(effKey,slotIndex);ok&&slot.AgePct>=1.0{loadedSlot=&slot
model=slot.Model
if skinID==""{skinID=slot.SkinID}}}
if skinID!=""{allowed:=false
for _,s:=range prof.UnlockedSkins{if s==skinID{allowed=true
break}}
if !allowed{skinID=""}}
spec:=e.reg.GetSpecies(model)
level:=1
xpPct:=0.0
agePct:=domain.LevelAndXPToAgePct(level,xpPct)
generation:=1
var mutations []string
var traits []domain.TraitSlot
var dualMods []string
hunger:=90.0
thirst:=90.0
kills:=0
if loadedSlot!=nil{if loadedSlot.Level>=1{level=minInt(domain.MaxDinoLevel,loadedSlot.Level)
xpPct=loadedSlot.XpPct
if level>=domain.MaxDinoLevel{xpPct=domain.XPPerLevel}} else{level,xpPct=domain.AgePctToLevelAndXP(loadedSlot.AgePct)}
agePct=domain.LevelAndXPToAgePct(level,xpPct)
generation=maxInt(1,loadedSlot.Generation)
mutations=append([]string(nil),loadedSlot.Mutations...)
traits=append([]domain.TraitSlot(nil),loadedSlot.Traits...)
dualMods=append([]string(nil),loadedSlot.DualMods...)
hunger=math.Max(10.0,loadedSlot.Hunger)
thirst=math.Max(10.0,loadedSlot.Thirst)
kills=loadedSlot.Kills} else{traits=[]domain.TraitSlot{RollRandomTrait("",0)}}
startGrowth:=domain.AgePctToGrowth(agePct)
radius,stepH:=domain.CalcEntityBody(spec.Client.TargetSize,startGrowth)
spawnX,spawnZ:=0.0,0.0
spawnY:=e.world.GetEntityGroundHeight(0.0,0.0)
const minPlayerClearanceSq=3.5 * 3.5
for attempt:=0;attempt < 16;attempt++{ang:=float64(attempt) * (2.0 * math.Pi / 16.0)
dist:=4.0 + float64(attempt%4)*5.5
cx:=math.Cos(ang) * dist
cz:=math.Sin(ang) * dist
rx,rz,ry:=e.world.ResolveObstacleCollision3D(cx,cz,radius,stepH)
if e.world.IsUnderWater(rx,rz){continue}
tooClose:=false
for _,ent:=range e.store.Entities{if ent.IsAI||ent.IsDead{continue}
dx:=rx - ent.X
dz:=rz - ent.Z
if dx*dx+dz*dz < minPlayerClearanceSq{tooClose=true
break}}
if !tooClose{spawnX,spawnY,spawnZ=rx,ry,rz
break}}
p:=&domain.Entity{ID: id,Name: name,Model: spec.ID,Diet: spec.Diet,IsAI: false,AccountKey: effKey,SlotIndex: slotIndex,SkinID: skinID,LastBiomeID: uint8(e.world.SampleBiome(spawnX,spawnZ).ID),Level: level,XpPct: xpPct,AgePct: agePct,Generation: generation,Mutations: mutations,Traits: traits,DualMods: dualMods,GenePoints: prof.GenePoints,MutationLuck: float64(maxInt(0,generation-1)) * 1.5,X: spawnX,Y: spawnY,Z: spawnZ,Rotation: 0.0,AnimState: "idle",BaseMaxHP: spec.BaseMaxHP,Stamina: 100.0,Hunger: hunger,Thirst: thirst,Growth: startGrowth,CanFly: spec.CanFly,Kills: kills,}
if agePct>=35.0{p.DualModMilestones |=1}
if agePct>=70.0{p.DualModMilestones |=2}
if agePct>=100.0{p.DualModMilestones |=4
p.MutRollMilestones |=3} else if agePct>=66.0{p.MutRollMilestones |=1}
mods:=CalcEffectiveModifiers(p)
p.MaxHP=int(math.Round(float64(domain.ScaleMaxHP(spec.BaseMaxHP,startGrowth)) * mods.MaxHPMult))
if loadedSlot!=nil&&loadedSlot.HP > 0{p.HP=minInt(p.MaxHP,loadedSlot.HP)} else{p.HP=p.MaxHP}
e.store.Entities[p.ID]=p
if e.world.Cfg.InfiniteWorld{e.maintainDynamicPlantsLocked()}
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("join-%d-%s",time.Now().UnixNano(),p.ID),Sender: "ISLE",Text: fmt.Sprintf("🦖 %s vừa tiến vào hòn đảo!",p.Name),IsSystem: true,Timestamp: time.Now().UnixMilli(),})}
func (e *GameEngine) RemovePlayer(id string){e.store.Lock()
defer e.store.Unlock()
p,ok:=e.store.Entities[id]
e.store.DeleteViewerStateLocked(id)
if !ok{return}
if p.CarryingTrophyID!=""{e.DropCarryingTrophyLocked(p,false)}
delete(e.store.Entities,id)
if !p.IsAI&&p.Name!=""{e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("leave-%d-%s",time.Now().UnixNano(),id),Sender: "ISLE",Text: fmt.Sprintf("👋 %s đã rời khỏi hòn đảo.",p.Name),IsSystem: true,Timestamp: time.Now().UnixMilli(),})}}
func (e *GameEngine) UpdatePlayerMove(id string,x,z,rot float64,anim string){e.UpdatePlayerMoveFlight(id,x,0,z,rot,anim,false)}
func (e *GameEngine) UpdatePlayerMoveFlight(id string,x,y,z,rot float64,anim string,isFlying bool){if math.IsNaN(x)||math.IsInf(x,0)||math.IsNaN(y)||math.IsInf(y,0)||math.IsNaN(z)||math.IsInf(z,0)||math.IsNaN(rot)||math.IsInf(rot,0){return}
e.store.Lock()
defer e.store.Unlock()
p,exists:=e.store.Entities[id]
if !exists||p.IsDead{return}
if p.IsResting{p.AnimState="rest"
p.IsFlying=false
return}
spec:=e.reg.GetSpecies(p.Model)
if !p.CanFly{isFlying=false}
radius,stepH:=domain.CalcEntityBody(spec.Client.TargetSize,p.Growth)
if p.CanFly&&isFlying&&p.Stamina > 0{p.IsFlying=true
p.IsCrouching=false
groundY:=e.world.GetEntityGroundHeight(x,z)
cx,cz:=x,z
if y < groundY+4.0{cx,cz,groundY=e.world.ResolveObstacleCollision3D(x,z,radius,stepH)}
cy:=math.Max(groundY,math.Min(groundY+60.0,y))
p.X=cx
p.Z=cz
p.Y=cy} else{p.IsFlying=false
cx,cz,cy:=e.world.ResolveObstacleCollision3D(x,z,radius,stepH)
// Nếu khủng long bay đang hạ cánh/rơi từ trên cao, giữ độ cao rơi mượt thay vì kéo tụt tức thời
if p.CanFly&&y > cy+0.15&&p.Y > cy+0.15{maxFallY:=math.Min(p.Y+0.5,cy+60.0)
cy=math.Max(cy,math.Min(maxFallY,y))}
p.X=cx
p.Z=cz
p.Y=cy}
p.Rotation=rot
p.AnimState=anim}
// HandleDeathLocked là điểm xử lý chết/hồi sinh duy nhất cho cả Player lẫn AI Bot.
func (e *GameEngine) HandleDeathLocked(target,attacker *domain.Entity,cause string,now time.Time){carcass:=e.world.CreateCarcass(target.ID,target.X,target.Z,now)
e.store.Foods[carcass.ID]=carcass
e.store.FoodsDirty=true
if !target.IsAI&&target.CarryingTrophyID!=""{e.DropCarryingTrophyLocked(target,false)}
if target.AgePct>=80.0||(target.IsAI&&target.Growth>=0.95){e.spawnWorldTrophyLocked("skull",fmt.Sprintf("Hộp Sọ %s",target.Name),45,12.0,target.X+1.2,target.Z+1.2,"",180,)}
killerName:=cause
if attacker!=nil{attacker.Kills++
if !attacker.IsAI{e.advanceQuestLocked(attacker,"kill_1",1,now)
attacker.GenePoints+=15
if attacker.AccountKey!=""&&e.profiles!=nil{e.profiles.AddGenePoints(attacker.AccountKey,15)}}
killerName=attacker.Name
prefix:="⚔️"
verb:="đã hạ gục"
if attacker.IsAI{prefix="🦖"
verb="đã săn hạ"}
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("kill-%d-%s",now.UnixNano(),target.ID),Sender: "ISLE",Text: fmt.Sprintf("%s %s %s %s!",prefix,attacker.Name,verb,target.Name),IsSystem: true,Timestamp: now.UnixMilli(),})} else{e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("death-%d-%s",now.UnixNano(),target.ID),Sender: "ISLE",Text: fmt.Sprintf("💀 %s đã gục ngã vì %s!",target.Name,cause),IsSystem: true,Timestamp: now.UnixMilli(),})}
if target.IsAI{if target.IsBoss{e.handleBossDeathLocked(target,now)
delete(e.store.Entities,target.ID)} else if e.world.Cfg.InfiniteWorld{delete(e.store.Entities,target.ID)} else{target.HP=target.MaxHP
target.ResetCombatAndStatus()
target.X,target.Y,target.Z=e.world.PickSafeRespawn(55.0,195.0,2.0)}} else{// Người chơi chờ bấm "Tiếp tục sinh tồn" mới hồi sinh
target.IsDead=true
target.HP=0
target.RespawnSeq++
target.LastKilledBy=killerName
target.ResetCombatAndStatus()
target.AnimState="rest"
if target.AccountKey!=""&&e.profiles!=nil{e.profiles.DeleteSlot(target.AccountKey,target.SlotIndex)}}}
func (e *GameEngine) RespawnPlayer(id string){e.store.Lock()
defer e.store.Unlock()
p,ok:=e.store.Entities[id]
if !ok||p.IsAI||!p.IsDead{return}
p.IsDead=false
p.Level=1
p.XpPct=0.0
p.AgePct=domain.LevelAndXPToAgePct(1,0.0)
p.Growth=domain.AgePctToGrowth(p.AgePct)
p.Generation=1
p.Mutations=nil
p.DualMods=nil
p.PendingDualChoices=nil
p.DualModMilestones=0
p.MutRollMilestones=0
p.MutationLuck=0
p.SafeLogProgress=0
p.Traits=[]domain.TraitSlot{RollRandomTrait("",0)}
mods:=CalcEffectiveModifiers(p)
p.MaxHP=int(math.Round(float64(domain.ScaleMaxHP(p.BaseMaxHP,p.Growth)) * mods.MaxHPMult))
p.HP=p.MaxHP
p.Stamina=100.0
p.Hunger=85.0
p.Thirst=85.0
p.RespawnSeq++
p.ResetCombatAndStatus()
spec:=e.reg.GetSpecies(p.Model)
radius,_:=domain.CalcEntityBody(spec.Client.TargetSize,p.Growth)
if e.world.Cfg.InfiniteWorld{p.X,p.Y,p.Z=e.world.PickSafeRespawnAround(p.X,p.Z,45.0,130.0,radius)
e.maintainDynamicPlantsLocked()} else{p.X,p.Y,p.Z=e.world.PickSafeRespawn(55.0,195.0,radius)}
p.LastBiomeID=uint8(e.world.SampleBiome(p.X,p.Z).ID)}
func (e *GameEngine) GetProfileDTO(accountKey string) protocol.ProfileDTO{if e.profiles==nil{return protocol.ProfileDTO{AccountKey: accountKey,MaxSlots: store.DefaultMaxSlots}}
return profileToDTO(e.profiles.GetOrCreateProfile(accountKey))}
func (e *GameEngine) BuyGeneShop(accountKey,itemType,itemID string) (protocol.ProfileDTO,error){if e.profiles==nil{return protocol.ProfileDTO{},fmt.Errorf("profile store chưa sẵn sàng")}
prof,err:=e.profiles.BuyGeneShop(accountKey,itemType,itemID)
if err!=nil{return profileToDTO(prof),err}
e.store.Lock()
for _,ent:=range e.store.Entities{if !ent.IsAI&&ent.AccountKey==prof.AccountKey{ent.GenePoints=prof.GenePoints}}
e.store.Unlock()
return profileToDTO(prof),nil}
func (e *GameEngine) ProcessSafeLog(playerID string) (protocol.ProfileDTO,bool){e.store.Lock()
p,ok:=e.store.Entities[playerID]
if !ok||p.IsAI||p.IsDead||p.SafeLogProgress < 15.0{e.store.Unlock()
return protocol.ProfileDTO{},false}
snap:=store.DinoSlotSnapshot{SlotIndex: p.SlotIndex,Model: p.Model,Name: p.Name,SkinID: p.SkinID,Level: maxInt(1,p.Level),XpPct: math.Round(p.XpPct*100) / 100,AgePct: math.Round(p.AgePct*100) / 100,Generation: maxInt(1,p.Generation),Mutations: append([]string(nil),p.Mutations...),Traits: append([]domain.TraitSlot(nil),p.Traits...),DualMods: append([]string(nil),p.DualMods...),HP: p.HP,Hunger: math.Round(p.Hunger*100) / 100,Thirst: math.Round(p.Thirst*100) / 100,Kills: p.Kills,}
accKey:=p.AccountKey
if accKey==""{accKey=p.Name}
e.store.DeleteViewerStateLocked(playerID)
delete(e.store.Entities,playerID)
e.store.Unlock()
if e.profiles==nil{return protocol.ProfileDTO{},true}
prof:=e.profiles.SaveSlot(accKey,snap)
return profileToDTO(prof),true}
func profileToDTO(prof store.AccountProfile) protocol.ProfileDTO{slots:=make([]protocol.DinoSlotDTO,len(prof.Slots))
for i,s:=range prof.Slots{slots[i]=protocol.DinoSlotDTO{SlotIndex: s.SlotIndex,Model: s.Model,Name: s.Name,SkinID: s.SkinID,Level: s.Level,XpPct: s.XpPct,AgePct: s.AgePct,Generation: s.Generation,Mutations: s.Mutations,Traits: s.Traits,DualMods: s.DualMods,HP: s.HP,Hunger: s.Hunger,Thirst: s.Thirst,Kills: s.Kills,UpdatedAt: s.UpdatedAt,}}
return protocol.ProfileDTO{AccountKey: prof.AccountKey,GenePoints: prof.GenePoints,UnlockedSkins: prof.UnlockedSkins,MaxSlots: prof.MaxSlots,Slots: slots,}}
```
### `internal/engine/loop.go` | 7484B | 2026-12-12 14:57:21
```go
package engine
import ("context"
"encoding/json"
"fmt"
"log"
"runtime"
"strings"
"sync"
"sync/atomic"
"time"
"dino-server-v2/internal/config"
"dino-server-v2/internal/domain"
"dino-server-v2/internal/protocol"
"dino-server-v2/internal/store"
"dino-server-v2/internal/world")
type Broadcaster interface{Broadcast(msg []byte)
ForEachClient(fn func(clientID string,send func([]byte)))
ClientCount() int}
type SyncBroadcaster interface{Broadcaster
ForEachSyncClient(fn func(clientID string,queueLen func() int,send func([]byte)))}
type DeathCallback func(target,attacker *domain.Entity,cause string,now time.Time)
type BotController interface{SpawnInitial(spawnFn func(id,name,model string,x,z,rot,growth float64))
Step(entities map[string]*domain.Entity,foods map[string]*domain.WorldFood,dt float64,onDeath DeathCallback,) []domain.CombatEvent}
type AITuningSetter interface{SetTuning(botVsBot bool,aggroScale,fleeHpRatio,separationForce float64)}
type WildNestController interface{StepWildNests(entities map[string]*domain.Entity,wildNests map[string]*domain.WildNest,dt float64,) bool}
func (e *GameEngine) SetProfileStore(ps *store.ProfileStore){e.profiles=ps}
func (e *GameEngine) SetAITuning(botVsBot bool,aggroScale,fleeHpRatio,separationForce float64){if setter,ok:=e.bots.(AITuningSetter);ok{setter.SetTuning(botVsBot,aggroScale,fleeHpRatio,separationForce)}}
type GameEngine struct{cfg config.ServerConfig
reg *config.Registry
world *world.World
store *store.MemoryStore
profiles *store.ProfileStore
bots BotController
plantRegenAccum float64
plantSpawnAccum float64
nestMatAccum float64
bossTimerLeft float64
bossDespawnAt int64
bossDamagers map[string]int64
wasNightTime bool
bloodMoonRolledThisNight bool
plantSeq uint64
tickCount uint64}
func NewGameEngine(cfg config.ServerConfig,reg *config.Registry,wld *world.World,st *store.MemoryStore,bots BotController,) *GameEngine{eng:=&GameEngine{cfg: cfg,reg: reg,world: wld,store: st,bots: bots,}
if bots!=nil{st.Lock()
bots.SpawnInitial(eng.SpawnBotLocked)
st.Unlock()}
return eng}
func (e *GameEngine) BuildClientInit(viewerID string) protocol.OutboundMessage{e.store.Lock()
defer e.store.Unlock()
return e.buildClientInitLocked(viewerID)}
func (e *GameEngine) buildClientInitLocked(viewerID string) protocol.OutboundMessage{msg:=e.store.BuildClientSyncLocked(viewerID,true)
msg.Type="INIT"
msg.ID=viewerID
msg.WorldSeed=e.world.WorldSeed()
msg.Events=nil
msg.Chats=nil
return msg}
func (e *GameEngine) GetFullSnapshot() (map[string]*protocol.PlayerDTO,map[string]*protocol.WorldFoodDTO,[]protocol.BloodTrailDTO,float64,string,){return e.store.GetFullSnapshot()}
func (e *GameEngine) StatusSummary() (entitiesCount,foodsCount int,worldTime float64,weather string){return e.store.StatusSummary()}
func (e *GameEngine) WorldSeed() uint64{return e.world.WorldSeed()}
func (e *GameEngine) AddChatMessage(sender,text string,isSystem bool){trimmed:=strings.TrimSpace(text)
if trimmed==""{return}
if runes:=[]rune(trimmed);len(runes) > 140{trimmed=string(runes[:140])}
e.store.Lock()
defer e.store.Unlock()
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("chat-%d",time.Now().UnixNano()),Sender: sender,Text: trimmed,IsSystem: isSystem,Timestamp: time.Now().UnixMilli(),})}
func (e *GameEngine) Start(ctx context.Context,hub Broadcaster){tickRate:=e.cfg.TickRate
if tickRate<=0{tickRate=50 * time.Millisecond}
ticker:=time.NewTicker(tickRate)
lastTime:=time.Now()
log.Printf("[Engine] Loop started at %v/tick (Weather + Skills + BoneBreak + Pack + BloodTrails)",tickRate)
go func(){defer ticker.Stop()
for{select{case<-ctx.Done():log.Println("[Engine] Loop stopped gracefully")
return
case<-ticker.C:now:=time.Now()
dt:=now.Sub(lastTime).Seconds()
lastTime=now
if dt > 0.15{dt=0.15}
e.stepTick(hub,dt)}}}()}
type clientSyncTarget struct{id string
queueLen func() int
send func([]byte)}
type queuedClientSync struct{queueLen func() int
send func([]byte)
msg protocol.OutboundMessage}
func (e *GameEngine) stepTick(hub Broadcaster,dt float64){e.tickCount++
var targets []clientSyncTarget
if hub.ClientCount() > 0{targets=make([]clientSyncTarget,0,hub.ClientCount())
if sb,ok:=hub.(SyncBroadcaster);ok{sb.ForEachSyncClient(func(clientID string,queueLen func() int,send func([]byte)){targets=append(targets,clientSyncTarget{id: clientID,queueLen: queueLen,send: send})})} else{hub.ForEachClient(func(clientID string,send func([]byte)){targets=append(targets,clientSyncTarget{id: clientID,send: send})})}}
e.store.Lock()
e.store.WorldTime+=dt / 600.0
if e.store.WorldTime>=1.0{e.store.WorldTime-=1.0}
e.stepWeatherLocked(dt)
e.stepWorldEventsLocked(dt)
e.stepSurvivalLocked(dt)
e.stepNestsLocked(dt)
if e.bots!=nil{if wnCtrl,ok:=e.bots.(WildNestController);ok{if wnCtrl.StepWildNests(e.store.Entities,e.store.WildNests,dt){e.store.NestsDirty=true}}
aiEvents:=e.bots.Step(e.store.Entities,e.store.Foods,dt,e.HandleDeathLocked)
for _,ev:=range aiEvents{e.store.AppendCombatEventLocked(ev)}}
if len(targets)==0{e.store.ClearPendingTickBuffersLocked()
e.store.Unlock()
return}
forceAux:=e.tickCount%100==0
e.store.CommitAuxVersionsLocked()
outbound:=make([]queuedClientSync,0,len(targets))
for _,t:=range targets{outbound=append(outbound,queuedClientSync{queueLen: t.queueLen,send: t.send,msg: e.store.BuildClientSyncLocked(t.id,forceAux),})}
e.store.ClearPendingTickBuffersLocked()
e.store.Unlock()
if len(outbound) < 8{for i:=range outbound{hasPriority:=len(outbound[i].msg.Events) > 0||len(outbound[i].msg.Chats) > 0
if !hasPriority&&outbound[i].queueLen!=nil&&outbound[i].queueLen() > 4{continue}
payload,err:=json.Marshal(outbound[i].msg)
if err!=nil{continue}
outbound[i].send(payload)}
return}
workers:=runtime.GOMAXPROCS(0)
if workers < 2{workers=2}
if workers > len(outbound){workers=len(outbound)}
var nextIdx atomic.Int64
var wg sync.WaitGroup
wg.Add(workers)
for w:=0;w < workers;w++{go func(){defer wg.Done()
for{i:=int(nextIdx.Add(1) - 1)
if i>=len(outbound){return}
item:=&outbound[i]
hasPriority:=len(item.msg.Events) > 0||len(item.msg.Chats) > 0
if !hasPriority&&item.queueLen!=nil&&item.queueLen() > 4{continue}
payload,err:=json.Marshal(item.msg)
if err!=nil{continue}
item.send(payload)}}()}
wg.Wait()}
```
### `internal/engine/nesting.go` | 14929B | 2026-12-11 22:54:00
```go
package engine
import ("fmt"
"math"
"math/rand"
"time"
"dino-server-v2/internal/domain"
"dino-server-v2/internal/store")
const (NestMinSpacingSq=25.0 * 25.0
NestMatPickupSq=6.0 * 6.0
NestBuildDepositSq=8.0 * 8.0
NestNearRadiusSq=10.0 * 10.0
NestMaxEggs=4
NestCatalystCost=40
NestCatalystBonus=8.0)
func (e *GameEngine) findOwnerNestLocked(ownerID string) *domain.PlayerNest{for _,n:=range e.store.Nests{if n.OwnerID==ownerID{return n}}
return nil}
func (e *GameEngine) isNearOwnCompletedNestLocked(p *domain.Entity) bool{n:=e.findOwnerNestLocked(p.ID)
if n==nil||n.BuildPct < 100.0{return false}
dx:=n.X - p.X
dz:=n.Z - p.Z
return dx*dx+dz*dz<=NestNearRadiusSq}
func (e *GameEngine) maintainNestMaterialsLocked(){const maxGlobalMats=48
if len(e.store.NestMaterials)>=maxGlobalMats{return}
for _,p:=range e.store.Entities{if p.IsAI||p.IsDead||p.AgePct < 100.0{continue}
nearby:=0
for _,m:=range e.store.NestMaterials{dx:=m.X - p.X
dz:=m.Z - p.Z
if dx*dx+dz*dz<=70.0*70.0{nearby++}}
for nearby < 5&&len(e.store.NestMaterials) < maxGlobalMats{ang:=rand.Float64() * math.Pi * 2
dist:=15.0 + rand.Float64()*50.0
mx:=p.X + math.Cos(ang)*dist
mz:=p.Z + math.Sin(ang)*dist
if e.world.IsUnderWater(mx,mz){continue}
kind:="stick"
if rand.Float64() < 0.45{kind="stone"}
e.plantSeq++
id:=fmt.Sprintf("nmat-%d",e.plantSeq)
e.store.NestMaterials[id]=&domain.NestMaterialNode{ID: id,Kind: kind,X: math.Round(mx*100) / 100,Z: math.Round(mz*100) / 100,}
e.store.NestsDirty=true
nearby++}}}
func (e *GameEngine) stepNestsLocked(dt float64){e.nestMatAccum+=dt
if e.nestMatAccum>=4.0{e.nestMatAccum=0
e.maintainNestMaterialsLocked()}
isBloodMoon:=e.store.WorldEvents.BloodMoonActive
for _,nest:=range e.store.Nests{owner:=e.store.Entities[nest.OwnerID]
ownerNear:=false
ownerRestingNear:=false
if owner!=nil&&!owner.IsDead{dx:=nest.X - owner.X
dz:=nest.Z - owner.Z
if dx*dx+dz*dz<=NestNearRadiusSq{ownerNear=true
ownerRestingNear=owner.IsResting}}
if nest.BuildPct>=100.0&&ownerNear&&nest.HP < nest.MaxHP{nest.HP=minInt(nest.MaxHP,nest.HP+int(math.Max(1,math.Round(dt*4.0))))
e.store.NestsDirty=true}
for i:=range nest.Eggs{egg:=&nest.Eggs[i]
if egg.IsReady{continue}
speedMult:=1.0
if ownerRestingNear{speedMult=2.0}
egg.IncubatePct=math.Min(100.0,egg.IncubatePct+dt* (100.0/25.0)*speedMult)
e.store.NestsDirty=true
if egg.IncubatePct>=100.0{egg.IsReady=true
e.rollEggGeneticsLocked(nest,egg,owner,isBloodMoon)}}}}
func (e *GameEngine) rollEggGeneticsLocked(nest *domain.PlayerNest,egg *domain.NestEgg,owner *domain.Entity,isBloodMoon bool,){ownerGen:=1
ownerLuck:=0.0
var ownerTraits []domain.TraitSlot
var ownerMuts []string
if owner!=nil{ownerGen=maxInt(1,owner.Generation)
ownerLuck=owner.MutationLuck
ownerTraits=owner.Traits
ownerMuts=owner.Mutations}
egg.Generation=minInt(5,ownerGen+1)
var excludeKey string
if len(ownerTraits) > 0{inherited:=ownerTraits[rand.Intn(len(ownerTraits))]
egg.Traits=append(egg.Traits,inherited)
excludeKey=inherited.Key} else{t1:=RollRandomTrait("",ownerLuck)
egg.Traits=append(egg.Traits,t1)
excludeKey=t1.Key}
egg.Traits=append(egg.Traits,RollRandomTrait(excludeKey,ownerLuck+nest.CatalystBuff*0.5))
// 15% kế thừa đột biến sẵn có của bố/mẹ để lai tạo Đột biến Kép
if len(ownerMuts) > 0&&rand.Float64() < 0.15{egg.Mutations=append(egg.Mutations,ownerMuts[rand.Intn(len(ownerMuts))])}
if mut:=RollVisualMutation(egg.Mutations,egg.Generation,ownerLuck+nest.CatalystBuff,isBloodMoon);mut!=""{egg.Mutations=append(egg.Mutations,mut)}
nest.CatalystBuff=0}
func (e *GameEngine) ProcessNestCreate(playerID string){e.store.Lock()
defer e.store.Unlock()
p,ok:=e.store.Entities[playerID]
if !ok||p.IsAI||p.IsDead||p.IsResting||p.AgePct < 100.0{return}
if e.world.IsUnderWater(p.X,p.Z)||e.findOwnerNestLocked(playerID)!=nil{return}
for _,n:=range e.store.Nests{dx:=n.X - p.X
dz:=n.Z - p.Z
if dx*dx+dz*dz < NestMinSpacingSq{return}}
e.plantSeq++
id:=fmt.Sprintf("nest-%d",e.plantSeq)
e.store.Nests[id]=&domain.PlayerNest{ID: id,OwnerID: p.ID,OwnerName: p.Name,Species: p.Model,Diet: p.Diet,X: math.Round(p.X*100) / 100,Y: math.Round(p.Y*100) / 100,Z: math.Round(p.Z*100) / 100,BuildPct: 20.0,HP: 120,MaxHP: 300,Eggs: []domain.NestEgg{},CreatedAt: time.Now().Unix(),}
e.store.NestsDirty=true
e.maintainNestMaterialsLocked()}
func (e *GameEngine) ProcessNestInteractLocked(p *domain.Entity,now time.Time) bool{if p.HoldingBuildMat{nest:=e.findOwnerNestLocked(p.ID)
if nest!=nil&&nest.BuildPct < 100.0{dx:=nest.X - p.X
dz:=nest.Z - p.Z
if dx*dx+dz*dz<=NestBuildDepositSq{p.HoldingBuildMat=false
p.Timers.LastEat=now
nest.BuildPct=math.Min(100.0,nest.BuildPct+20.0)
if nest.BuildPct>=100.0{nest.HP=nest.MaxHP}
e.store.NestsDirty=true
return true}}
return false}
var bestMat *domain.NestMaterialNode
bestDistSq:=NestMatPickupSq
for _,m:=range e.store.NestMaterials{dx:=m.X - p.X
dz:=m.Z - p.Z
dSq:=dx*dx + dz*dz
if dSq < bestDistSq{bestDistSq=dSq
bestMat=m}}
if bestMat==nil{return false}
delete(e.store.NestMaterials,bestMat.ID)
p.HoldingBuildMat=true
p.Timers.LastEat=now
e.store.NestsDirty=true
return true}
func (e *GameEngine) ProcessNestLayEgg(playerID string){e.store.Lock()
defer e.store.Unlock()
p,ok:=e.store.Entities[playerID]
if !ok||p.IsAI||p.IsDead||p.Hunger < 35.0||p.Thirst < 35.0{return}
nest:=e.findOwnerNestLocked(playerID)
if nest==nil||nest.BuildPct < 100.0||len(nest.Eggs)>=NestMaxEggs{return}
p.Hunger=math.Max(0,p.Hunger-15.0)
p.Thirst=math.Max(0,p.Thirst-15.0)
e.plantSeq++
nest.Eggs=append(nest.Eggs,domain.NestEgg{ID: fmt.Sprintf("egg-%d",e.plantSeq),Species: nest.Species,Generation: minInt(5,maxInt(1,p.Generation)+1),IncubatePct: 0,})
e.store.NestsDirty=true}
func (e *GameEngine) ProcessNestApplyCatalyst(playerID string){e.store.Lock()
defer e.store.Unlock()
p,ok:=e.store.Entities[playerID]
if !ok||p.IsAI||p.IsDead||p.GenePoints < NestCatalystCost{return}
nest:=e.findOwnerNestLocked(playerID)
if nest==nil{return}
p.GenePoints-=NestCatalystCost
if p.AccountKey!=""&&e.profiles!=nil{e.profiles.AddGenePoints(p.AccountKey,-NestCatalystCost)}
nest.CatalystBuff+=NestCatalystBonus
e.store.NestsDirty=true}
func (e *GameEngine) ProcessNestSwitchHeir(playerID,eggID string){e.store.Lock()
defer e.store.Unlock()
p,ok:=e.store.Entities[playerID]
if !ok||p.IsAI||p.IsDead{return}
nest:=e.findOwnerNestLocked(playerID)
if nest==nil{return}
eggIdx:=-1
for i:=range nest.Eggs{if nest.Eggs[i].ID==eggID&&nest.Eggs[i].IsReady{eggIdx=i
break}}
if eggIdx < 0{return}
egg:=nest.Eggs[eggIdx]
nest.Eggs=append(nest.Eggs[:eggIdx],nest.Eggs[eggIdx+1:]...)
e.store.NestsDirty=true
// Lưu bố/mẹ vào kho Slot (ưu tiên slot trống, nếu đầy ghi đè slot hiện tại)
if e.profiles!=nil&&p.AccountKey!=""{prof:=e.profiles.GetOrCreateProfile(p.AccountKey)
saveIdx:=p.SlotIndex
used:=make(map[int]bool,len(prof.Slots))
for _,s:=range prof.Slots{used[s.SlotIndex]=true}
for i:=0;i < prof.MaxSlots;i++{if !used[i]{saveIdx=i
break}}
e.profiles.SaveSlot(p.AccountKey,store.DinoSlotSnapshot{SlotIndex: saveIdx,Model: p.Model,Name: p.Name,SkinID: p.SkinID,AgePct: math.Round(p.AgePct*100) / 100,Generation: maxInt(1,p.Generation),Mutations: append([]string(nil),p.Mutations...),Traits: append([]domain.TraitSlot(nil),p.Traits...),DualMods: append([]string(nil),p.DualMods...),HP: p.HP,Hunger: math.Round(p.Hunger*100) / 100,Thirst: math.Round(p.Thirst*100) / 100,Kills: p.Kills,})}
e.applyEggToEntityLocked(p,nest,egg)}
func (e *GameEngine) ProcessNestStoreEgg(playerID,eggID string){e.store.Lock()
defer e.store.Unlock()
p,ok:=e.store.Entities[playerID]
if !ok||p.IsAI||p.IsDead||e.profiles==nil||p.AccountKey==""{return}
nest:=e.findOwnerNestLocked(playerID)
if nest==nil{return}
eggIdx:=-1
for i:=range nest.Eggs{if nest.Eggs[i].ID==eggID&&nest.Eggs[i].IsReady{eggIdx=i
break}}
if eggIdx < 0{return}
prof:=e.profiles.GetOrCreateProfile(p.AccountKey)
used:=make(map[int]bool,len(prof.Slots))
for _,s:=range prof.Slots{used[s.SlotIndex]=true}
freeIdx:=-1
for i:=0;i < prof.MaxSlots;i++{if !used[i]{freeIdx=i
break}}
if freeIdx < 0{e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("nest-full-%d",time.Now().UnixNano()),Sender: "ISLE",Text: "⚠️ Kho Slot đã đầy! Không thể lưu thêm con non từ trứng.",IsSystem: true,Timestamp: time.Now().UnixMilli(),})
return}
egg:=nest.Eggs[eggIdx]
nest.Eggs=append(nest.Eggs[:eggIdx],nest.Eggs[eggIdx+1:]...)
e.store.NestsDirty=true
spec:=e.reg.GetSpecies(egg.Species)
g:=domain.AgePctToGrowth(1.0)
maxHP:=domain.ScaleMaxHP(spec.BaseMaxHP,g)
e.profiles.SaveSlot(p.AccountKey,store.DinoSlotSnapshot{SlotIndex: freeIdx,Model: spec.ID,Name: p.Name,AgePct: 1.0,Generation: maxInt(1,egg.Generation),Mutations: append([]string(nil),egg.Mutations...),Traits: append([]domain.TraitSlot(nil),egg.Traits...),HP: maxHP,Hunger: 100.0,Thirst: 100.0,})}
func (e *GameEngine) ProcessNestInviteEgg(playerID,eggID string) (domain.PlayerNest,domain.NestEgg,bool){e.store.Lock()
defer e.store.Unlock()
p,ok:=e.store.Entities[playerID]
if !ok||p.IsAI||p.IsDead{return domain.PlayerNest{},domain.NestEgg{},false}
nest:=e.findOwnerNestLocked(playerID)
if nest==nil{return domain.PlayerNest{},domain.NestEgg{},false}
for i:=range nest.Eggs{if nest.Eggs[i].ID==eggID&&nest.Eggs[i].IsReady&&nest.Eggs[i].ClaimedBy==""{e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("egg-inv-%d",time.Now().UnixNano()),Sender: "ISLE",Text: fmt.Sprintf("🥚 %s mời cả phòng nở trứng %s [F%d]!",p.Name,nest.Species,nest.Eggs[i].Generation),IsSystem: true,Timestamp: time.Now().UnixMilli(),})
return *nest,nest.Eggs[i],true}}
return domain.PlayerNest{},domain.NestEgg{},false}
func (e *GameEngine) ProcessNestAcceptEgg(playerID,nestID,eggID string){e.store.Lock()
defer e.store.Unlock()
p,ok:=e.store.Entities[playerID]
if !ok||p.IsAI{return}
nest:=e.store.Nests[nestID]
if nest==nil{return}
eggIdx:=-1
for i:=range nest.Eggs{if nest.Eggs[i].ID==eggID&&nest.Eggs[i].IsReady&&nest.Eggs[i].ClaimedBy==""{eggIdx=i
break}}
if eggIdx < 0{return}
egg:=nest.Eggs[eggIdx]
nest.Eggs=append(nest.Eggs[:eggIdx],nest.Eggs[eggIdx+1:]...)
e.store.NestsDirty=true
p.IsDead=false
e.applyEggToEntityLocked(p,nest,egg)
if owner:=e.store.Entities[nest.OwnerID];owner!=nil&&owner.ID!=p.ID{if owner.PackID==""{owner.PackID="pack-" + owner.ID}
p.PackID=owner.PackID
p.PackInviteFrom=""
p.PackInviteName=""}}
func (e *GameEngine) applyEggToEntityLocked(p *domain.Entity,nest *domain.PlayerNest,egg domain.NestEgg){spec:=e.reg.GetSpecies(nest.Species)
p.Model=spec.ID
p.Diet=spec.Diet
p.CanFly=spec.CanFly
p.IsFlying=false
p.BaseMaxHP=spec.BaseMaxHP
p.X=nest.X
p.Y=nest.Y
p.Z=nest.Z
p.AgePct=1.0
p.Growth=domain.AgePctToGrowth(1.0)
p.Generation=maxInt(1,egg.Generation)
p.Mutations=append([]string(nil),egg.Mutations...)
p.Traits=append([]domain.TraitSlot(nil),egg.Traits...)
p.DualMods=nil
p.PendingDualChoices=nil
p.DualModMilestones=0
p.MutRollMilestones=0
p.MutationLuck=float64(maxInt(0,p.Generation-1)) * 1.5
p.SafeLogProgress=0
p.HoldingBuildMat=false
mods:=CalcEffectiveModifiers(p)
p.MaxHP=int(math.Round(float64(domain.ScaleMaxHP(p.BaseMaxHP,p.Growth)) * mods.MaxHPMult))
p.HP=p.MaxHP
p.Stamina=100.0
p.Hunger=100.0
p.Thirst=100.0
p.RespawnSeq++
p.ResetCombatAndStatus()}
func (e *GameEngine) damageNearbyNestsLocked(attacker *domain.Entity,rangeSq,damage float64,now time.Time){dmg:=int(math.Round(damage))
if dmg<=0{return}
for id,nest:=range e.store.Nests{if nest.OwnerID==attacker.ID{continue}
if owner:=e.store.Entities[nest.OwnerID];owner!=nil&&IsSamePack(attacker,owner){continue}
dx:=nest.X - attacker.X
dz:=nest.Z - attacker.Z
if dx*dx+dz*dz > rangeSq{continue}
nest.HP-=dmg
e.store.NestsDirty=true
e.store.AppendCombatEventLocked(domain.CombatEvent{ID: fmt.Sprintf("nest-hit-%d-%s",now.UnixNano(),id),AttackerID: attacker.ID,TargetID: id,Damage: dmg,TargetHP: maxInt(0,nest.HP),IsKill: nest.HP<=0,AttackType: "bite",X: nest.X,Y: nest.Y + 0.8,Z: nest.Z,})
if nest.HP<=0{delete(e.store.Nests,id)
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("nest-brk-%d-%s",now.UnixNano(),id),Sender: "ISLE",Text: fmt.Sprintf("💥 %s đã phá hủy tổ của %s!",attacker.Name,nest.OwnerName),IsSystem: true,Timestamp: now.UnixMilli(),})}}}
```
### `internal/engine/nesting_test.go` | 1707B | 2026-12-07 15:51:04
```go
package engine
import ("path/filepath"
"testing"
"time"
"dino-server-v2/internal/config"
"dino-server-v2/internal/domain"
"dino-server-v2/internal/store"
"dino-server-v2/internal/world")
func TestNestingLifecycleAndHeirSwitch(t *testing.T){cfg:=config.LoadServerConfig()
reg:=config.LoadRegistry(cfg.SharedDir)
wld:=world.NewWorld(reg.World)
st:=store.NewMemoryStore(nil,cfg.DefaultDay)
eng:=NewGameEngine(cfg,reg,wld,st,nil)
ps:=store.NewProfileStore(filepath.Join(t.TempDir(),"profiles.json"))
eng.SetProfileStore(ps)
eng.AddPlayer("p1","Mom","trex")
st.Lock()
p1:=st.Entities["p1"]
p1.AgePct=100.0
p1.Growth=domain.AgePctToGrowth(100.0)
p1.X,p1.Z=10,10
p1.Y=wld.GetEntityGroundHeight(10,10)
st.Unlock()
eng.ProcessNestCreate("p1")
nest:=eng.findOwnerNestLocked("p1")
if nest==nil||nest.BuildPct!=20.0{t.Fatalf("expected nest at 20%%, got %+v",nest)}
// Build 4 times to 100%
for i:=0;i < 4;i++{st.Lock()
p1.HoldingBuildMat=true
eng.ProcessNestInteractLocked(p1,time.Now())
st.Unlock()}
if nest.BuildPct!=100.0{t.Fatalf("expected nest 100%% built, got %v",nest.BuildPct)}
eng.ProcessNestLayEgg("p1")
if len(nest.Eggs)!=1{t.Fatalf("expected 1 egg, got %d",len(nest.Eggs))}
// Step incubation to 100%
st.Lock()
eng.stepNestsLocked(30.0)
st.Unlock()
egg:=nest.Eggs[0]
if !egg.IsReady||egg.Generation!=2||len(egg.Traits)!=2{t.Fatalf("unexpected ready egg: %+v",egg)}
eng.ProcessNestSwitchHeir("p1",egg.ID)
if p1.AgePct!=1.0||p1.Generation!=2{t.Fatalf("expected player switched to heir 1%% F2, got age=%v gen=%d",p1.AgePct,p1.Generation)}}
```
### `internal/engine/pack.go` | 2486B | 2026-11-26 23:17:29
```go
package engine
import ("fmt"
"time"
"dino-server-v2/internal/domain")
func IsSamePack(a,b *domain.Entity) bool{return !a.IsAI&&!b.IsAI&&a.PackID!=""&&a.PackID==b.PackID}
func makePackID(leaderID string) string{if len(leaderID) > 8{return fmt.Sprintf("pack-%s",leaderID[:8])}
return fmt.Sprintf("pack-%s",leaderID)}
func (e *GameEngine) InviteToPack(inviterID,targetID string){e.store.Lock()
defer e.store.Unlock()
if inviterID==targetID{return}
inviter,ok1:=e.store.Entities[inviterID]
target,ok2:=e.store.Entities[targetID]
if !ok1||!ok2||target.IsAI||inviter.Diet!=target.Diet{return}
if inviter.PackID==""{inviter.PackID=makePackID(inviter.ID)}
target.PackInviteFrom=inviter.ID
target.PackInviteName=inviter.Name
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("pack-inv-%d",time.Now().UnixNano()),Sender: "ISLE",Text: fmt.Sprintf("🐾 %s đã mời %s gia nhập Bầy Đàn!",inviter.Name,target.Name),IsSystem: true,Timestamp: time.Now().UnixMilli(),})}
func (e *GameEngine) AcceptPackInvite(playerID string){e.store.Lock()
defer e.store.Unlock()
p,ok:=e.store.Entities[playerID]
if !ok||p.PackInviteFrom==""{return}
inviter,okInv:=e.store.Entities[p.PackInviteFrom]
if !okInv||inviter.Diet!=p.Diet{p.PackInviteFrom=""
p.PackInviteName=""
return}
if inviter.PackID==""{inviter.PackID=makePackID(inviter.ID)}
p.PackID=inviter.PackID
p.PackInviteFrom=""
p.PackInviteName=""
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("pack-acc-%d",time.Now().UnixNano()),Sender: "ISLE",Text: fmt.Sprintf("🤝 %s đã gia nhập Bầy Đàn cùng %s!",p.Name,inviter.Name),IsSystem: true,Timestamp: time.Now().UnixMilli(),})}
func (e *GameEngine) LeavePack(playerID string){e.store.Lock()
defer e.store.Unlock()
p,ok:=e.store.Entities[playerID]
if !ok{return}
p.PackInviteFrom=""
p.PackInviteName=""
if p.PackID!=""{p.PackID=""
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("pack-lv-%d",time.Now().UnixNano()),Sender: "ISLE",Text: fmt.Sprintf("🐾 %s đã rời khỏi Bầy Đàn.",p.Name),IsSystem: true,Timestamp: time.Now().UnixMilli(),})}}
```
### `internal/engine/quests.go` | 3932B | 2026-12-07 16:04:10
```go
package engine
import ("fmt"
"math"
"math/rand"
"time"
"dino-server-v2/internal/domain")
type questTemplate struct{Kind string
Title string
Target int
RewardDNA int
RewardAge float64}
var questPool=[]questTemplate{{Kind: "visit_migration",Title: "Đặt chân tới Vùng Di Cư",Target: 1,RewardDNA: 50,RewardAge: 8.0},{Kind: "explore_biome",Title: "Khám phá vùng đất mới",Target: 1,RewardDNA: 45,RewardAge: 7.0},{Kind: "drink_2",Title: "Uống nước giải khát 2 lần",Target: 2,RewardDNA: 35,RewardAge: 6.0},{Kind: "eat_3",Title: "Ăn 3 lần để tích dinh dưỡng",Target: 3,RewardDNA: 40,RewardAge: 7.0},{Kind: "rest_15",Title: "Nghỉ ngơi hồi sức đủ 15 giây",Target: 15,RewardDNA: 40,RewardAge: 6.0},{Kind: "destroy_wnest",Title: "Phá hủy 1 Tổ Hoang Dã AI",Target: 1,RewardDNA: 75,RewardAge: 10.0},{Kind: "deliver_trophy",Title: "Nộp 1 Chiến lợi phẩm về Tổ",Target: 1,RewardDNA: 80,RewardAge: 12.0},{Kind: "kill_1",Title: "Hạ gục 1 đối thủ",Target: 1,RewardDNA: 60,RewardAge: 9.0},{Kind: "roar_migration",Title: "Gầm lãnh thổ tại Vùng Di Cư",Target: 1,RewardDNA: 55,RewardAge: 8.0},}
func (e *GameEngine) ensurePlayerQuestsLocked(p *domain.Entity,dt float64){if p==nil||p.IsAI{return}
hasCompleted:=false
for _,q:=range p.Quests{if q.Completed{hasCompleted=true
break}}
if hasCompleted{p.QuestRefreshAccum+=dt
if p.QuestRefreshAccum>=3.0{p.QuestRefreshAccum=0
kept:=p.Quests[:0]
for _,q:=range p.Quests{if !q.Completed{kept=append(kept,q)}}
p.Quests=kept}} else{p.QuestRefreshAccum=0}
if len(p.Quests)>=3{return}
activeKinds:=make(map[string]bool,len(p.Quests))
for _,q:=range p.Quests{activeKinds[q.Kind]=true}
var candidates []questTemplate
for _,tpl:=range questPool{if activeKinds[tpl.Kind]{continue}
if p.Diet==domain.DietHerbivore&&tpl.Kind=="kill_1"{continue}
if p.Diet==domain.DietCarnivore&&tpl.Kind=="roar_migration"{continue}
candidates=append(candidates,tpl)}
rand.Shuffle(len(candidates),func(i,j int){candidates[i],candidates[j]=candidates[j],candidates[i]})
for _,tpl:=range candidates{if len(p.Quests)>=3{break}
e.plantSeq++
p.Quests=append(p.Quests,domain.PlayerQuest{ID: fmt.Sprintf("q-%d",e.plantSeq),Kind: tpl.Kind,Title: tpl.Title,Target: tpl.Target,Progress: 0,RewardDNA: tpl.RewardDNA,RewardAge: tpl.RewardAge,})}}
func (e *GameEngine) advanceQuestLocked(p *domain.Entity,kind string,amount int,now time.Time){if p==nil||p.IsAI||amount<=0{return}
for i:=range p.Quests{q:=&p.Quests[i]
if q.Completed||q.Kind!=kind{continue}
q.Progress=minInt(q.Target,q.Progress+amount)
if q.Progress>=q.Target{q.Completed=true
p.GenePoints+=q.RewardDNA
if p.AccountKey!=""&&e.profiles!=nil{e.profiles.AddGenePoints(p.AccountKey,q.RewardDNA)}
if q.RewardAge > 0&&p.AgePct < 100.0{p.AgePct=math.Min(100.0,p.AgePct+q.RewardAge)
p.Growth=domain.AgePctToGrowth(p.AgePct)
mods:=CalcEffectiveModifiers(p)
newMax:=int(math.Round(float64(domain.ScaleMaxHP(p.BaseMaxHP,p.Growth)) * mods.MaxHPMult))
if newMax > p.MaxHP{p.HP+=newMax - p.MaxHP
p.MaxHP=newMax}
e.checkEvolutionMilestonesLocked(p)}
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("quest-%d-%s",now.UnixNano(),p.ID),Sender: "ISLE",Text: fmt.Sprintf("📜 %s hoàn thành nhiệm vụ [%s] (+%d DNA, +%.0f%% Tuổi)!",p.Name,q.Title,q.RewardDNA,q.RewardAge),IsSystem: true,Timestamp: now.UnixMilli(),})}}}
```
### `internal/engine/survival.go` | 10295B | 2026-12-12 14:47:12
```go
package engine
import ("fmt"
"math"
"time"
"dino-server-v2/internal/domain")
const (OutOfCombatSeconds=30.0
RestUnlockSeconds=3.0
OutOfCombatHealPS=5
RestHealPS=15)
func (e *GameEngine) ToggleRest(playerID string){e.store.Lock()
defer e.store.Unlock()
p,ok:=e.store.Entities[playerID]
if !ok||p.IsDead{return}
now:=time.Now()
if !p.IsResting{p.IsResting=true
p.IsCrouching=false
p.Timers.RestStarted=now
p.RestUnlockLeft=RestUnlockSeconds
p.Timers.RegenTickAccum=0
p.AnimState="rest"
return}
if now.Sub(p.Timers.RestStarted).Seconds() < RestUnlockSeconds{return}
p.IsResting=false
p.RestUnlockLeft=0
p.Timers.RegenTickAccum=0
p.AnimState="idle"}
func (e *GameEngine) SetCrouch(playerID string,crouching bool){e.store.Lock()
defer e.store.Unlock()
p,ok:=e.store.Entities[playerID]
if !ok||p.IsDead||p.IsResting{return}
p.IsCrouching=crouching}
func (e *GameEngine) stepSurvivalLocked(dt float64){now:=time.Now()
nowUnix:=now.Unix()
// 1. Dọn vệt máu quá 45s
if len(e.store.BloodTrails) > 0{kept:=e.store.BloodTrails[:0]
for _,bt:=range e.store.BloodTrails{if nowUnix < bt.ExpiresAt{kept=append(kept,bt)} else{e.store.BloodDirty=true}}
e.store.BloodTrails=kept}
// 2. Hồi phục bụi quả, dọn xác thịt hết hạn & duy trì bụi quả động quanh người chơi
e.plantRegenAccum+=dt
shouldRegenPlants:=false
if e.plantRegenAccum>=0.5{e.plantRegenAccum-=0.5
shouldRegenPlants=true}
for id,food:=range e.store.Foods{if food.Type=="meat"&&(food.Amount<=0||(food.ExpiresAt > 0&&nowUnix>=food.ExpiresAt)){delete(e.store.Foods,id)
e.store.FoodsDirty=true} else if food.Type=="plant"&&shouldRegenPlants&&food.Amount < food.MaxAmount{food.Amount++
e.store.FoodsDirty=true}}
if e.world.Cfg.InfiniteWorld{e.plantSpawnAccum+=dt
if e.plantSpawnAccum>=3.0{e.plantSpawnAccum=0
e.maintainDynamicPlantsLocked()}}
// Dọn WorldTrophy hết hạn
for id,t:=range e.store.WorldTrophies{if t.CarrierID==""&&t.ExpiresAt > 0&&nowUnix>=t.ExpiresAt{delete(e.store.WorldTrophies,id)
e.store.NestsDirty=true}}
isRaining:=e.store.Weather==domain.WeatherRain||e.store.Weather==domain.WeatherStorm
for _,p:=range e.store.Entities{// Giảm hiệu ứng gãy xương & rải vệt máu cho cả AI và Người chơi
if p.BoneBreakTimer > 0{decay:=dt
if p.IsResting{decay=dt * 1.8}
p.BoneBreakTimer=math.Max(0,p.BoneBreakTimer-decay)}
if p.BleedTimer > 0{p.Timers.BloodTrailAccum+=dt
if p.Timers.BloodTrailAccum>=2.2{p.Timers.BloodTrailAccum=0
e.store.AddBloodTrailLocked(domain.BloodTrail{ID: fmt.Sprintf("bld-%d-%s",now.UnixNano(),p.ID),X: math.Round(p.X*100) / 100,Z: math.Round(p.Z*100) / 100,ExpiresAt: nowUnix + 45,})}} else{p.Timers.BloodTrailAccum=0}
if p.IsAI{if p.BleedTimer > 0{p.BleedTimer=math.Max(0,p.BleedTimer-dt)}
continue}
e.stepPlayerSurvivalLocked(p,dt,now,isRaining)}}
func (e *GameEngine) stepPlayerSurvivalLocked(p *domain.Entity,dt float64,now time.Time,isRaining bool){if p.IsDead{p.IsFlying=false
return}
spec:=e.reg.GetSpecies(p.Model)
mods:=CalcEffectiveModifiers(p)
// Đồng bộ trạng thái bay 3D & tiêu hao thể lực khi bay
if p.IsFlying{if !p.CanFly||p.IsResting{p.IsFlying=false
p.Y=e.world.GetEntityGroundHeight(p.X,p.Z)} else{flyDrain:=1.8
if p.AnimState=="run"{flyDrain=5.5}
capMult:=100.0 / math.Max(100.0,spec.MaxStamina)
p.Stamina=math.Max(0,p.Stamina-dt*flyDrain*mods.StaminaDrainMult*capMult)
if p.Stamina<=0{p.IsFlying=false
p.Y=e.world.GetEntityGroundHeight(p.X,p.Z)}}} else{staminaRegen:=16.0
if p.IsResting{staminaRegen=40.0}
p.Stamina=math.Min(100.0,p.Stamina+dt*staminaRegen)}
// Cooldown chiêu đặc trưng [V]
if !p.Timers.LastSpecial.IsZero(){cd:=spec.Special.Cooldown
elapsed:=now.Sub(p.Timers.LastSpecial).Seconds()
if elapsed < cd{p.SpecialCDLeft=math.Round((cd-elapsed)*10) / 10} else{p.SpecialCDLeft=0}} else{p.SpecialCDLeft=0}
// Khóa đứng dậy 3s đầu khi nghỉ ngơi
if p.IsResting{elapsedRest:=now.Sub(p.Timers.RestStarted).Seconds()
if elapsedRest < RestUnlockSeconds{p.RestUnlockLeft=math.Round((RestUnlockSeconds-elapsedRest)*10) / 10} else{p.RestUnlockLeft=0}
p.AnimState="rest"} else{p.RestUnlockLeft=0}
// Đếm ngược 30s ngoài giao chiến
if !p.Timers.LastCombat.IsZero(){sinceCombat:=now.Sub(p.Timers.LastCombat).Seconds()
if sinceCombat < OutOfCombatSeconds{p.CombatTimerLeft=math.Round((OutOfCombatSeconds-sinceCombat)*10) / 10} else{p.CombatTimerLeft=0}} else{p.CombatTimerLeft=0}
// Tiêu hao Đói / Khát (mưa/bão giảm 55% tốc độ tụt khát)
inMigration:=e.isInMigrationZone(p.X,p.Z)
bloodMoon:=e.store.WorldEvents.BloodMoonActive
drainMult:=1.0
if p.IsResting{drainMult=0.5} else if p.IsCrouching{drainMult=0.8}
if inMigration{drainMult*=0.75}
thirstWeatherMult:=1.0
if isRaining{thirstWeatherMult=0.45}
// 1 phút (60 giây) chỉ giảm 1% Đói và 1% Khát
const baseDrainPerSec=1.0 / 60.0
p.Hunger=math.Max(0,p.Hunger-dt*baseDrainPerSec*drainMult*mods.HungerDrainMult)
p.Thirst=math.Max(0,p.Thirst-dt*baseDrainPerSec*drainMult*thirstWeatherMult*mods.HungerDrainMult)
// Safe-Log 15s khi đang nghỉ và không giao chiến/chảy máu
if p.IsResting&&p.CombatTimerLeft<=0&&p.BleedTimer<=0{p.SafeLogProgress=math.Min(15.0,math.Round((p.SafeLogProgress+dt)*10)/10)} else{p.SafeLogProgress=0}
e.checkTrophyDeliveryLocked(p,now)
// Nhiệm vụ sinh tồn & khám phá biome
e.ensurePlayerQuestsLocked(p,dt)
if inMigration{e.advanceQuestLocked(p,"visit_migration",1,now)}
curBiome:=uint8(e.world.SampleBiome(p.X,p.Z).ID)
if p.LastBiomeID!=curBiome{if p.LastBiomeID!=0||curBiome!=0{e.advanceQuestLocked(p,"explore_biome",1,now)}
p.LastBiomeID=curBiome}
if p.IsResting{p.RestQuestAccum+=dt
if p.RestQuestAccum>=1.0{secs:=int(p.RestQuestAccum)
p.RestQuestAccum-=float64(secs)
e.advanceQuestLocked(p,"rest_15",secs,now)}} else{p.RestQuestAccum=0}
// Tăng trưởng chỉ dựa vào ăn thịt/thức ăn (Level 1..10, mỗi miếng +1% XP)
nearNestStorm:=p.IsResting&&e.store.Weather==domain.WeatherStorm&&e.isNearOwnCompletedNestLocked(p)
// Sát thương chảy máu
if p.BleedTimer > 0{bleedDecay:=dt
if p.IsResting{bleedDecay=dt * 3.0}
p.BleedTimer=math.Max(0,p.BleedTimer-bleedDecay)
p.Timers.BleedTickAccum+=dt
if p.Timers.BleedTickAccum>=1.0{p.Timers.BleedTickAccum-=1.0
bleedDmg:=3
if p.AnimState=="run"{bleedDmg=5} else if p.IsResting{bleedDmg=1}
hitX,hitY,hitZ:=p.X,p.Y,p.Z
p.HP-=bleedDmg
isKill:=p.HP<=0
if isKill{e.HandleDeathLocked(p,nil,"Mất máu",now)}
e.store.AppendCombatEventLocked(domain.CombatEvent{ID: fmt.Sprintf("bleed-%d-%s",now.UnixNano(),p.ID),AttackerID: "bleed",TargetID: p.ID,Damage: bleedDmg,TargetHP: p.HP,IsKill: isKill,AttackType: "bleed",X: hitX,Y: hitY + 2.6,Z: hitZ,})
if isKill{return}}} else{p.Timers.BleedTickAccum=0}
// Chết đói/khát hoặc Hồi máu (+20 HP/s nghỉ | +5 HP/s sau 30s không giao chiến)
p.RegenRate=0
if p.Hunger<=0||p.Thirst<=0{p.Timers.RegenTickAccum=0
p.Timers.StarveTickAccum+=dt
if p.Timers.StarveTickAccum>=2.0{p.Timers.StarveTickAccum-=2.0
p.HP-=4
if p.HP<=0{cause:="Đói lả"
if p.Thirst<=0{cause="Khát nước"}
e.HandleDeathLocked(p,nil,cause,now)}}
return}
p.Timers.StarveTickAccum=0
healPerSec:=0
if p.IsResting{healPerSec=RestHealPS
if nearNestStorm{healPerSec*=2}} else if p.CombatTimerLeft<=0&&p.BleedTimer<=0{healPerSec=OutOfCombatHealPS}
if bloodMoon&&p.Diet==domain.DietHerbivore&&healPerSec > 0{healPerSec=int(math.Round(float64(healPerSec) * 1.25))}
if healPerSec > 0&&p.HP < p.MaxHP{p.RegenRate=healPerSec
p.Timers.RegenTickAccum+=dt
if p.Timers.RegenTickAccum>=1.0{p.Timers.RegenTickAccum-=1.0
actualHeal:=healPerSec
if p.HP+actualHeal > p.MaxHP{actualHeal=p.MaxHP - p.HP}
p.HP+=actualHeal
if actualHeal > 0{e.store.AppendCombatEventLocked(domain.CombatEvent{ID: fmt.Sprintf("heal-%d-%s",now.UnixNano(),p.ID),AttackerID: p.ID,TargetID: p.ID,Damage: actualHeal,TargetHP: p.HP,IsKill: false,AttackType: "heal",X: p.X,Y: p.Y + 2.8,Z: p.Z,})}}} else{p.Timers.RegenTickAccum=0}}
func (e *GameEngine) maintainDynamicPlantsLocked(){if !e.world.Cfg.InfiniteWorld{return}
humans:=make([]*domain.Entity,0,8)
livingHumans:=make([]*domain.Entity,0,8)
for _,ent:=range e.store.Entities{if ent.IsAI{continue}
humans=append(humans,ent)
if !ent.IsDead{livingHumans=append(livingHumans,ent)}}
if e.world.MaintainDynamicPlants(e.store.Foods,humans,livingHumans,&e.plantSeq){e.store.FoodsDirty=true}}
```
### `internal/engine/weather.go` | 1796B | 2026-11-26 23:16:34
```go
package engine
import ("fmt"
"math/rand"
"time"
"dino-server-v2/internal/domain")
func (e *GameEngine) stepWeatherLocked(dt float64){e.store.WeatherTimer-=dt
if e.store.WeatherTimer > 0{return}
prev:=e.store.Weather
r:=rand.Float64()
switch prev{case domain.WeatherClear:if r < 0.55{e.store.Weather=domain.WeatherFog
e.store.WeatherTimer=65 + rand.Float64()*40} else{e.store.Weather=domain.WeatherRain
e.store.WeatherTimer=70 + rand.Float64()*45}
case domain.WeatherFog:if r < 0.50{e.store.Weather=domain.WeatherRain
e.store.WeatherTimer=70 + rand.Float64()*45} else{e.store.Weather=domain.WeatherClear
e.store.WeatherTimer=95 + rand.Float64()*50}
case domain.WeatherRain:if r < 0.42{e.store.Weather=domain.WeatherStorm
e.store.WeatherTimer=55 + rand.Float64()*35} else{e.store.Weather=domain.WeatherClear
e.store.WeatherTimer=95 + rand.Float64()*55}
default:e.store.Weather=domain.WeatherFog
e.store.WeatherTimer=55 + rand.Float64()*35}
if e.store.Weather==prev{return}
msg:="☀️ Bầu trời đã quang đãng trở lại."
switch e.store.Weather{case domain.WeatherFog:msg="🌫️ Sương mù dày đặc đang bao phủ khu rừng..."
case domain.WeatherRain:msg="🌧️ Trời bắt đầu đổ mưa rào (giảm tụt khát)."
case domain.WeatherStorm:msg="⛈️ Bão giông tiền sử kéo đến kèm sấm chớp!"}
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("weather-%d",time.Now().UnixNano()),Sender: "ISLE",Text: msg,IsSystem: true,Timestamp: time.Now().UnixMilli(),})}
```
### `internal/engine/world_events.go` | 9492B | 2026-12-11 22:54:00
```go
package engine
import ("fmt"
"math"
"math/rand"
"time"
"dino-server-v2/internal/domain"
"dino-server-v2/internal/world")
const (MigrationCycleSec=720.0 // 12 phút
MigrationRadius=75.0
BossCycleSec=1080.0 // 18 phút
BossLifetimeSec=600.0 // 10 phút
)
var biomeDisplayNames=map[world.BiomeId]string{world.BiomePlains: "Đồng Cỏ Xanh",world.BiomePineForest: "Rừng Thông Cổ",world.BiomeSwamp: "Đầm Lầy Tối",world.BiomeDesert: "Sa Mạc Nóng",world.BiomeHighlands: "Cao Nguyên Đá",}
func (e *GameEngine) isInMigrationZone(x,z float64) bool{mz:=e.store.MigrationZone
if !mz.Active||mz.Radius<=0{return false}
dx:=x - mz.X
dz:=z - mz.Z
return dx*dx+dz*dz<=mz.Radius*mz.Radius}
func (e *GameEngine) stepWorldEventsLocked(dt float64){now:=time.Now()
nowUnix:=now.Unix()
// 1. Vùng Di Cư (chu kỳ 12 phút)
if !e.store.MigrationZone.Active||e.store.MigrationZone.TimeLeftSec<=0{e.rotateMigrationZoneLocked(now)} else{e.store.MigrationZone.TimeLeftSec=math.Max(0,e.store.MigrationZone.TimeLeftSec-dt)}
// 2. Đêm Trăng Máu (19:00 ~ 0.79 tới 05:30 ~ 0.23, khóa đúng 1 lần quay mỗi đêm)
wt:=e.store.WorldTime
if wt>=0.25&&wt<=0.75{e.bloodMoonRolledThisNight=false}
isNight:=wt>=0.79||wt < 0.23
if isNight&&!e.bloodMoonRolledThisNight{e.bloodMoonRolledThisNight=true
if rand.Float64() < 0.30{e.store.WorldEvents.BloodMoonActive=true
e.store.WorldEventsDirty=true
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("bmoon-%d",now.UnixNano()),Sender: "ISLE",Text: "🩸 ĐÊM TRĂNG MÁU ĐÃ LÊN! Đột biến Huyết Long đã mở khóa, Thú ăn thịt +12% Sát thương!",IsSystem: true,Timestamp: now.UnixMilli(),})}} else if !isNight&&e.store.WorldEvents.BloodMoonActive{e.store.WorldEvents.BloodMoonActive=false
e.store.WorldEvents.BloodMoonLeft=0
e.store.WorldEventsDirty=true
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("bmoon-end-%d",now.UnixNano()),Sender: "ISLE",Text: "☀️ Bình minh đã lên, Đêm Trăng Máu kết thúc.",IsSystem: true,Timestamp: now.UnixMilli(),})}
if e.store.WorldEvents.BloodMoonActive{if wt>=0.79{e.store.WorldEvents.BloodMoonLeft=(1.0 - wt + 0.23) * 600.0} else{e.store.WorldEvents.BloodMoonLeft=(0.23 - wt) * 600.0}}
e.wasNightTime=isNight
// 3. Boss Cổ Đại (chu kỳ 18 phút, chỉ sinh khi có >= 1 người chơi online)
if e.store.WorldEvents.BossID!=""{boss:=e.store.Entities[e.store.WorldEvents.BossID]
if boss==nil||boss.IsDead||(e.bossDespawnAt > 0&&nowUnix>=e.bossDespawnAt){if boss!=nil&&!boss.IsDead{delete(e.store.Entities,boss.ID)}
e.store.WorldEvents.BossID=""
e.store.WorldEvents.BossName=""
e.store.WorldEvents.BossHP=0
e.store.WorldEvents.BossMaxHP=0
e.store.WorldEventsDirty=true
e.bossTimerLeft=BossCycleSec} else{e.store.WorldEvents.BossX=math.Round(boss.X*100) / 100
e.store.WorldEvents.BossZ=math.Round(boss.Z*100) / 100
e.store.WorldEvents.BossHP=boss.HP
e.store.WorldEvents.BossMaxHP=boss.MaxHP}} else{hasHuman:=false
for _,ent:=range e.store.Entities{if !ent.IsAI{hasHuman=true
break}}
if hasHuman{if e.bossTimerLeft<=0{e.bossTimerLeft=BossCycleSec}
e.bossTimerLeft-=dt
if e.bossTimerLeft<=0{e.spawnAncientBossLocked(now)}}}}
func (e *GameEngine) rotateMigrationZoneLocked(now time.Time){cx,cz:=0.0,0.0
humanCount:=0
for _,ent:=range e.store.Entities{if !ent.IsAI&&!ent.IsDead{cx+=ent.X
cz+=ent.Z
humanCount++}}
if humanCount > 0{cx/=float64(humanCount)
cz/=float64(humanCount)}
zx,zz:=cx+220.0,cz+140.0
for attempt:=0;attempt < 10;attempt++{ang:=rand.Float64() * 2.0 * math.Pi
dist:=180.0 + rand.Float64()*180.0
tx:=cx + math.Cos(ang)*dist
tz:=cz + math.Sin(ang)*dist
if !e.world.IsUnderWater(tx,tz){zx,zz=tx,tz
break}}
biome:=e.world.SampleBiome(zx,zz)
bName:=biomeDisplayNames[biome.ID]
if bName==""{bName="Vùng Hoang Dã"}
e.store.MigrationZone=domain.MigrationZone{Active: true,BiomeID: uint8(biome.ID),BiomeName: bName,X: math.Round(zx*100) / 100,Z: math.Round(zz*100) / 100,Radius: MigrationRadius,TimeLeftSec: MigrationCycleSec,}
e.store.WorldEventsDirty=true
// Sinh thêm 1.5x bụi quả thượng hạng trong vùng di cư
for i:=0;i < 6;i++{ang:=rand.Float64() * 2.0 * math.Pi
r:=rand.Float64() * (MigrationRadius * 0.85)
px:=zx + math.Cos(ang)*r
pz:=zz + math.Sin(ang)*r
if e.world.IsUnderWater(px,pz){continue}
e.plantSeq++
id:=fmt.Sprintf("mig-plant-%d",e.plantSeq)
e.store.Foods[id]=&domain.WorldFood{ID: id,Type: "plant",X: math.Round(px*100) / 100,Z: math.Round(pz*100) / 100,Amount: 120,MaxAmount: 120,}
e.store.FoodsDirty=true}
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("mig-%d",now.UnixNano()),Sender: "ISLE",Text: fmt.Sprintf("🌿 Vùng Di Cư mới đã mở tại [%s] (+50%% Tốc độ lớn & Nhiều thức ăn)!",bName),IsSystem: true,Timestamp: now.UnixMilli(),})}
func (e *GameEngine) spawnAncientBossLocked(now time.Time){candidates:=[]string{"trex","mammoth","tricera","mega_wyvern","scarface","tarisland_dragon"}
model:=candidates[rand.Intn(len(candidates))]
spec:=e.reg.GetSpecies(model)
ang:=rand.Float64() * 2.0 * math.Pi
bx:=e.store.MigrationZone.X + math.Cos(ang)*95.0
bz:=e.store.MigrationZone.Z + math.Sin(ang)*95.0
by:=e.world.GetEntityGroundHeight(bx,bz)
const bossGrowth=1.45
bossHP:=int(math.Round(float64(domain.ScaleMaxHP(spec.BaseMaxHP,bossGrowth)) * 3.2))
muts:=[]string{"albino","glowtail"}
if rand.Float64() < 0.5{muts=[]string{"melanistic","glowtail"}}
e.plantSeq++
id:=fmt.Sprintf("boss-%d",e.plantSeq)
bossName:=fmt.Sprintf("👑 Cổ Thú %s",spec.Name)
e.store.Entities[id]=&domain.Entity{ID: id,Name: bossName,Model: spec.ID,Diet: spec.Diet,IsAI: true,IsBoss: true,CanFly: spec.CanFly,Mutations: muts,X: math.Round(bx*100) / 100,Y: math.Round(by*100) / 100,Z: math.Round(bz*100) / 100,Rotation: rand.Float64() * 2.0 * math.Pi,AnimState: "idle",HP: bossHP,MaxHP: bossHP,BaseMaxHP: spec.BaseMaxHP,Stamina: 100.0,Hunger: 100.0,Thirst: 100.0,Growth: bossGrowth,AI: domain.AIControl{State: "WANDER"},}
e.bossDespawnAt=now.Unix() + int64(BossLifetimeSec)
e.bossDamagers=make(map[string]int64)
e.store.WorldEvents.BossID=id
e.store.WorldEvents.BossName=bossName
e.store.WorldEvents.BossX=math.Round(bx*100) / 100
e.store.WorldEvents.BossZ=math.Round(bz*100) / 100
e.store.WorldEvents.BossHP=bossHP
e.store.WorldEvents.BossMaxHP=bossHP
e.store.WorldEventsDirty=true
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("boss-sp-%d",now.UnixNano()),Sender: "ISLE",Text: fmt.Sprintf("⚠️ %s (1.45x) vừa xuất hiện gần Vùng Di Cư!",bossName),IsSystem: true,Timestamp: now.UnixMilli(),})}
func (e *GameEngine) handleBossDeathLocked(boss *domain.Entity,now time.Time){// Rơi bãi Thịt Cổ Đại (Amount: 250) + 2 Chiến lợi phẩm Boss (120 DNA)
e.plantSeq++
meatID:=fmt.Sprintf("boss-meat-%d",e.plantSeq)
e.store.Foods[meatID]=&domain.WorldFood{ID: meatID,Type: "meat",X: math.Round(boss.X*100) / 100,Z: math.Round(boss.Z*100) / 100,Amount: 250,MaxAmount: 250,ExpiresAt: now.Unix() + 240,}
e.store.FoodsDirty=true
e.spawnWorldTrophyLocked("skull","Hộp Sọ Cổ Thú #1",120,15.0,boss.X-1.5,boss.Z+1.2,"",240)
e.spawnWorldTrophyLocked("skull","Hộp Sọ Cổ Thú #2",120,15.0,boss.X+1.5,boss.Z-1.2,"",240)
cutoff:=now.Unix() - 45
for pid,hitAt:=range e.bossDamagers{if hitAt < cutoff{continue}
if p:=e.store.Entities[pid];p!=nil&&!p.IsAI{p.GenePoints+=100
if p.AccountKey!=""&&e.profiles!=nil{e.profiles.AddGenePoints(p.AccountKey,100)}}}
e.bossDamagers=nil
e.store.WorldEvents.BossID=""
e.store.WorldEvents.BossName=""
e.store.WorldEvents.BossHP=0
e.store.WorldEvents.BossMaxHP=0
e.store.WorldEventsDirty=true
e.bossTimerLeft=BossCycleSec
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("boss-die-%d",now.UnixNano()),Sender: "ISLE",Text: fmt.Sprintf("🏆 %s đã bị tiêu diệt! Toàn bộ người tham chiến nhận +100 DNA!",boss.Name),IsSystem: true,Timestamp: now.UnixMilli(),})}
```
### `internal/engine/world_events_test.go` | 2297B | 2026-12-07 16:18:10
```go
package engine
import ("testing"
"time"
"dino-server-v2/internal/config"
"dino-server-v2/internal/store"
"dino-server-v2/internal/world")
func TestWorldEventsAndQuests(t *testing.T){cfg:=config.LoadServerConfig()
reg:=config.LoadRegistry(cfg.SharedDir)
wld:=world.NewWorld(reg.World)
st:=store.NewMemoryStore(nil,cfg.DefaultDay)
eng:=NewGameEngine(cfg,reg,wld,st,nil)
eng.AddPlayer("p1","Hunter","trex")
st.Lock()
eng.stepWorldEventsLocked(1.0)
if !st.MigrationZone.Active||st.MigrationZone.Radius!=MigrationRadius{t.Fatalf("expected active migration zone, got %+v",st.MigrationZone)}
p1:=st.Entities["p1"]
eng.ensurePlayerQuestsLocked(p1,0.1)
if len(p1.Quests)!=3{t.Fatalf("expected 3 quests, got %d",len(p1.Quests))}
// Complete first quest directly
q0:=p1.Quests[0]
prevDNA:=p1.GenePoints
eng.advanceQuestLocked(p1,q0.Kind,q0.Target,time.Now())
if !p1.Quests[0].Completed||p1.GenePoints!=prevDNA+q0.RewardDNA{t.Fatalf("expected quest completed & DNA rewarded: q=%+v dna=%d",p1.Quests[0],p1.GenePoints)}
// Test Boss spawn & death
eng.spawnAncientBossLocked(time.Now())
if st.WorldEvents.BossID==""{t.Fatalf("expected boss spawned")}
boss:=st.Entities[st.WorldEvents.BossID]
eng.bossDamagers["p1"]=time.Now().Unix()
eng.handleBossDeathLocked(boss,time.Now())
if st.WorldEvents.BossID!=""||p1.GenePoints < prevDNA+q0.RewardDNA+100{t.Fatalf("expected boss cleared & 100 DNA reward, got bossID=%q dna=%d",st.WorldEvents.BossID,p1.GenePoints)}
// Verify BloodMoon rolls at most once per night and RemovePlayer drops trophy
st.WorldTime=0.80
eng.stepWorldEventsLocked(0.1)
if !eng.bloodMoonRolledThisNight{t.Fatalf("expected bloodMoonRolledThisNight to be set at night")}
st.WorldTime=0.50
eng.stepWorldEventsLocked(0.1)
if eng.bloodMoonRolledThisNight||st.WorldEvents.BloodMoonActive{t.Fatalf("expected bloodMoon flags reset during daytime")}
tr:=eng.spawnWorldTrophyLocked("skull","Test Skull",45,10,p1.X,p1.Z,p1.ID,120)
p1.CarryingTrophyID=tr.ID
p1.CarryingKind=tr.Kind
st.Unlock()
eng.RemovePlayer("p1")
if tr.CarrierID!=""{t.Fatalf("expected carried trophy dropped on RemovePlayer, got carrier=%q",tr.CarrierID)}}
```
### `internal/protocol/mapper.go` | 6033B | 2026-12-12 14:57:21
```go
package protocol
import ("encoding/json"
"math"
"dino-server-v2/internal/domain")
func round2(v float64) float64{return math.Round(v*100) / 100}
func round3(v float64) float64{return math.Round(v*1000) / 1000}
func EntityToDTO(src *domain.Entity) *PlayerDTO{return &PlayerDTO{ID: src.ID,Name: src.Name,Model: src.Model,Diet: src.Diet,X: round2(src.X),Y: round2(src.Y),Z: round2(src.Z),Rotation: round3(src.Rotation),AnimState: src.AnimState,HP: src.HP,MaxHP: src.MaxHP,Hunger: round2(src.Hunger),Thirst: round2(src.Thirst),Growth: round3(src.Growth),BleedTimer: round2(src.BleedTimer),BoneBreakTimer: round2(src.BoneBreakTimer),SpecialCDLeft: round2(src.SpecialCDLeft),Kills: src.Kills,IsResting: src.IsResting,RestUnlockLeft: src.RestUnlockLeft,CombatTimerLeft: src.CombatTimerLeft,RegenRate: src.RegenRate,IsCrouching: src.IsCrouching,CanFly: src.CanFly,IsFlying: src.IsFlying,PackID: src.PackID,PackInviteFrom: src.PackInviteFrom,PackInviteName: src.PackInviteName,RespawnSeq: src.RespawnSeq,LastKilledBy: src.LastKilledBy,IsDead: src.IsDead,IsAI: src.IsAI,AIState: src.AI.State,Level: src.Level,XpPct: round2(src.XpPct),AgePct: round2(src.AgePct),Generation: src.Generation,Mutations: append([]string(nil),src.Mutations...),Traits: append([]domain.TraitSlot(nil),src.Traits...),DualMods: append([]string(nil),src.DualMods...),PendingDualChoices: append([]domain.DualModChoice(nil),src.PendingDualChoices...),GenePoints: src.GenePoints,SafeLogProgress: round2(src.SafeLogProgress),HoldingBuildMat: src.HoldingBuildMat,CarryingKind: src.CarryingKind,SkinID: src.SkinID,}}
// RemoteEntityToDTO chỉ đóng gói các trường cần thiết để render và theo dõi entity từ xa, giảm băng thông khi có hàng trăm user.
func RemoteEntityToDTO(src *domain.Entity) *PlayerDTO{return &PlayerDTO{ID: src.ID,Name: src.Name,Model: src.Model,Diet: src.Diet,X: round2(src.X),Y: round2(src.Y),Z: round2(src.Z),Rotation: round3(src.Rotation),AnimState: src.AnimState,HP: src.HP,MaxHP: src.MaxHP,Growth: round3(src.Growth),BleedTimer: round2(src.BleedTimer),BoneBreakTimer: round2(src.BoneBreakTimer),Kills: src.Kills,IsResting: src.IsResting,IsCrouching: src.IsCrouching,CanFly: src.CanFly,IsFlying: src.IsFlying,PackID: src.PackID,IsDead: src.IsDead,IsAI: src.IsAI,AIState: src.AI.State,Mutations: append([]string(nil),src.Mutations...),CarryingKind: src.CarryingKind,SkinID: src.SkinID,}}
// BuildRosterJSON tuần tự hóa danh sách người chơi online một lần duy nhất cho cả tick.
func BuildRosterJSON(entities map[string]*domain.Entity) json.RawMessage{entries:=make([]RosterEntryDTO,0,32)
for _,e:=range entities{if e.IsAI{continue}
entries=append(entries,RosterEntryDTO{ID: e.ID,Name: e.Name,Model: e.Model,Diet: e.Diet,Growth: round3(e.Growth),HP: e.HP,MaxHP: e.MaxHP,Kills: e.Kills,IsResting: e.IsResting,PackID: e.PackID,})}
raw,err:=json.Marshal(entries)
if err!=nil{return nil}
return json.RawMessage(raw)}
func MapPlayersToDTO(entities map[string]*domain.Entity) map[string]*PlayerDTO{out:=make(map[string]*PlayerDTO,len(entities))
for id,e:=range entities{out[id]=EntityToDTO(e)}
return out}
func FoodToDTO(f *domain.WorldFood) *WorldFoodDTO{return &WorldFoodDTO{ID: f.ID,Type: f.Type,X: round2(f.X),Z: round2(f.Z),Amount: f.Amount,MaxAmount: f.MaxAmount,}}
func MapFoodsToDTO(foods map[string]*domain.WorldFood) map[string]*WorldFoodDTO{out:=make(map[string]*WorldFoodDTO,len(foods))
for id,f:=range foods{out[id]=FoodToDTO(f)}
return out}
func BloodTrailToDTO(bt domain.BloodTrail) BloodTrailDTO{return BloodTrailDTO{ID: bt.ID,X: round2(bt.X),Z: round2(bt.Z),}}
func MapBloodTrailsToDTO(trails []domain.BloodTrail) []BloodTrailDTO{if len(trails)==0{return nil}
out:=make([]BloodTrailDTO,len(trails))
for i,bt:=range trails{out[i]=BloodTrailToDTO(bt)}
return out}
func CombatEventToDTO(ev domain.CombatEvent) CombatEventDTO{return CombatEventDTO{ID: ev.ID,AttackerID: ev.AttackerID,TargetID: ev.TargetID,Damage: ev.Damage,TargetHP: ev.TargetHP,IsKill: ev.IsKill,AttackType: ev.AttackType,X: round2(ev.X),Y: round2(ev.Y),Z: round2(ev.Z),}}
func MapCombatEventsToDTO(events []domain.CombatEvent) []CombatEventDTO{if len(events)==0{return nil}
out:=make([]CombatEventDTO,len(events))
for i,ev:=range events{out[i]=CombatEventToDTO(ev)}
return out}
func MapChatsToDTO(chats []domain.ChatMessage) []ChatMessageDTO{if len(chats)==0{return nil}
out:=make([]ChatMessageDTO,len(chats))
for i,c:=range chats{out[i]=ChatMessageDTO{ID: c.ID,Sender: c.Sender,Text: c.Text,IsSystem: c.IsSystem,Timestamp: c.Timestamp,}}
return out}
```
### `internal/protocol/messages.go` | 10331B | 2026-12-12 14:56:16
```go
package protocol
import ("encoding/json"
"dino-server-v2/internal/domain")
type PlayerDTO struct{ID string `json:"id"`
Name string `json:"name,omitempty"`
Model string `json:"model,omitempty"`
Diet string `json:"diet,omitempty"`
X float64 `json:"x"`
Y float64 `json:"y"`
Z float64 `json:"z"`
Rotation float64 `json:"rot"`
AnimState string `json:"anim"`
HP int `json:"hp"`
MaxHP int `json:"maxHp"`
Hunger float64 `json:"hunger"`
Thirst float64 `json:"thirst"`
Growth float64 `json:"growth"`
BleedTimer float64 `json:"bleed,omitempty"`
BoneBreakTimer float64 `json:"boneBreak,omitempty"`
SpecialCDLeft float64 `json:"specialCd,omitempty"`
Kills int `json:"kills,omitempty"`
IsResting bool `json:"isResting,omitempty"`
RestUnlockLeft float64 `json:"restUnlockLeft,omitempty"`
CombatTimerLeft float64 `json:"combatTimerLeft,omitempty"`
RegenRate int `json:"regenRate,omitempty"`
IsCrouching bool `json:"isCrouching,omitempty"`
CanFly bool `json:"canFly,omitempty"`
IsFlying bool `json:"isFlying,omitempty"`
PackID string `json:"packId,omitempty"`
PackInviteFrom string `json:"packInviteFrom,omitempty"`
PackInviteName string `json:"packInviteName,omitempty"`
RespawnSeq int `json:"respawnSeq,omitempty"`
LastKilledBy string `json:"lastKilledBy,omitempty"`
IsDead bool `json:"isDead,omitempty"`
IsAI bool `json:"isAi"`
AIState string `json:"aiState,omitempty"`
Level int `json:"level,omitempty"`
XpPct float64 `json:"xpPct,omitempty"`
AgePct float64 `json:"agePct,omitempty"`
Generation int `json:"generation,omitempty"`
Mutations []string `json:"mutations,omitempty"`
Traits []domain.TraitSlot `json:"traits,omitempty"`
DualMods []string `json:"dualMods,omitempty"`
PendingDualChoices []domain.DualModChoice `json:"pendingDualChoices,omitempty"`
GenePoints int `json:"genePoints,omitempty"`
SafeLogProgress float64 `json:"safeLogProgress,omitempty"`
HoldingBuildMat bool `json:"holdingBuildMat,omitempty"`
CarryingKind string `json:"carryingKind,omitempty"`
SkinID string `json:"skinId,omitempty"`}
type EggInviteDTO struct{NestID string `json:"nestId"`
EggID string `json:"eggId"`
OwnerName string `json:"ownerName"`
Species string `json:"species"`
Generation int `json:"generation"`
Mutations []string `json:"mutations,omitempty"`
Traits []domain.TraitSlot `json:"traits,omitempty"`}
type NestEggPayload struct{EggID string `json:"eggId"`
NestID string `json:"nestId,omitempty"`}
type DinoSlotDTO struct{SlotIndex int `json:"slotIndex"`
Model string `json:"model"`
Name string `json:"name"`
SkinID string `json:"skinId,omitempty"`
Level int `json:"level,omitempty"`
XpPct float64 `json:"xpPct,omitempty"`
AgePct float64 `json:"agePct"`
Generation int `json:"generation"`
Mutations []string `json:"mutations,omitempty"`
Traits []domain.TraitSlot `json:"traits,omitempty"`
DualMods []string `json:"dualMods,omitempty"`
HP int `json:"hp"`
Hunger float64 `json:"hunger"`
Thirst float64 `json:"thirst"`
Kills int `json:"kills"`
UpdatedAt int64 `json:"updatedAt"`}
type ProfileDTO struct{AccountKey string `json:"accountKey"`
GenePoints int `json:"genePoints"`
UnlockedSkins []string `json:"unlockedSkins"`
MaxSlots int `json:"maxSlots"`
Slots []DinoSlotDTO `json:"slots"`}
type WorldFoodDTO struct{ID string `json:"id"`
Type string `json:"type"`
X float64 `json:"x"`
Z float64 `json:"z"`
Amount int `json:"amount"`
MaxAmount int `json:"maxAmount"`}
type BloodTrailDTO struct{ID string `json:"id"`
X float64 `json:"x"`
Z float64 `json:"z"`}
type CombatEventDTO struct{ID string `json:"id"`
AttackerID string `json:"attackerId"`
TargetID string `json:"targetId"`
Damage int `json:"damage"`
TargetHP int `json:"targetHp"`
IsKill bool `json:"isKill"`
AttackType string `json:"attackType"`
X float64 `json:"x"`
Y float64 `json:"y"`
Z float64 `json:"z"`}
type ChatMessageDTO struct{ID string `json:"id"`
Sender string `json:"sender"`
Text string `json:"text"`
IsSystem bool `json:"isSystem,omitempty"`
Timestamp int64 `json:"ts"`}
type InboundMessage struct{Type string `json:"type"`
Payload json.RawMessage `json:"payload"`}
type JoinPayload struct{Name string `json:"name"`
Model string `json:"model,omitempty"`
AccountKey string `json:"accountKey,omitempty"`
SlotIndex int `json:"slotIndex,omitempty"`
SkinID string `json:"skinId,omitempty"`}
type ProfileReqPayload struct{AccountKey string `json:"accountKey"`}
type ChooseDualModPayload struct{ModID string `json:"modId"`}
type BuyGeneShopPayload struct{AccountKey string `json:"accountKey"`
ItemType string `json:"itemType"`
ItemID string `json:"itemId,omitempty"`}
type MovePayload struct{X float64 `json:"x"`
Y float64 `json:"y,omitempty"`
Z float64 `json:"z"`
Rotation float64 `json:"rotation"`
AnimState string `json:"animState"`
IsFlying bool `json:"isFlying,omitempty"`}
type AttackPayload struct{AttackType string `json:"attackType"`}
type ChatPayload struct{Text string `json:"text"`}
type CrouchPayload struct{Crouching bool `json:"crouching"`}
type RoarPayload struct{CallType int `json:"callType"`}
type PackPayload struct{TargetID string `json:"targetId"`}
type TuningPayload struct{BotVsBot bool `json:"botVsBot"`
BotAggroScale float64 `json:"botAggroScale"`
BotFleeHpRatio float64 `json:"botFleeHpRatio"`
BotSeparation float64 `json:"botSeparation"`}
type RosterEntryDTO struct{ID string `json:"id"`
Name string `json:"name"`
Model string `json:"model"`
Diet string `json:"diet,omitempty"`
Growth float64 `json:"growth"`
HP int `json:"hp"`
MaxHP int `json:"maxHp"`
Kills int `json:"kills,omitempty"`
IsResting bool `json:"isResting,omitempty"`
PackID string `json:"packId,omitempty"`}
type OutboundMessage struct{Type string `json:"type"`
ID string `json:"id,omitempty"`
WorldSeed uint64 `json:"worldSeed,omitempty"`
Players map[string]*PlayerDTO `json:"players,omitempty"`
Roster json.RawMessage `json:"roster,omitempty"`
Foods map[string]*WorldFoodDTO `json:"foods,omitempty"`
Nests map[string]*domain.PlayerNest `json:"nests,omitempty"`
NestMaterials map[string]*domain.NestMaterialNode `json:"nestMaterials,omitempty"`
WildNests map[string]*domain.WildNest `json:"wildNests,omitempty"`
WorldTrophies map[string]*domain.WorldTrophy `json:"worldTrophies,omitempty"`
BloodTrails []BloodTrailDTO `json:"bloodTrails,omitempty"`
Events []CombatEventDTO `json:"events,omitempty"`
Chats []ChatMessageDTO `json:"chats,omitempty"`
WorldTime float64 `json:"worldTime"`
Weather string `json:"weather,omitempty"`
Message string `json:"message,omitempty"`
Profile *ProfileDTO `json:"profile,omitempty"`
EggInvite *EggInviteDTO `json:"eggInvite,omitempty"`
MigrationZone *domain.MigrationZone `json:"migrationZone,omitempty"`
WorldEvents *domain.WorldEventState `json:"worldEvents,omitempty"`
Quests []domain.PlayerQuest `json:"quests,omitempty"`}
// MarshalJSON giữ nguyên field type trên Go struct nhưng vẫn phát `{}` / `[]` khi non-nil rỗng
// để client dọn trạng thái Foods / BloodTrails / Nests ngoài vùng AOI, còn nil vẫn được omit như cũ.
func (m OutboundMessage) MarshalJSON() ([]byte,error){type outboundAlias OutboundMessage
wire:=struct{outboundAlias
Foods *map[string]*WorldFoodDTO `json:"foods,omitempty"`
BloodTrails *[]BloodTrailDTO `json:"bloodTrails,omitempty"`
Nests *map[string]*domain.PlayerNest `json:"nests,omitempty"`
NestMaterials *map[string]*domain.NestMaterialNode `json:"nestMaterials,omitempty"`
WildNests *map[string]*domain.WildNest `json:"wildNests,omitempty"`
WorldTrophies *map[string]*domain.WorldTrophy `json:"worldTrophies,omitempty"`}{outboundAlias: outboundAlias(m),}
if m.Foods!=nil{foods:=m.Foods
wire.Foods=&foods}
if m.BloodTrails!=nil{trails:=m.BloodTrails
wire.BloodTrails=&trails}
if m.Nests!=nil{nests:=m.Nests
wire.Nests=&nests}
if m.NestMaterials!=nil{mats:=m.NestMaterials
wire.NestMaterials=&mats}
if m.WildNests!=nil{wn:=m.WildNests
wire.WildNests=&wn}
if m.WorldTrophies!=nil{tr:=m.WorldTrophies
wire.WorldTrophies=&tr}
return json.Marshal(wire)}
```
### `internal/protocol/messages_test.go` | 1358B | 2026-12-04 15:09:10
```go
package protocol
import ("encoding/json"
"strings"
"testing")
func TestOutboundMessageMarshalEmptyVsNilAux(t *testing.T){omittedMsg:=OutboundMessage{Type: "SYNC",WorldTime: 0.5,}
b1,err:=json.Marshal(omittedMsg)
if err!=nil{t.Fatal(err)}
s1:=string(b1)
if strings.Contains(s1,`"foods"`)||strings.Contains(s1,`"bloodTrails"`){t.Fatalf("expected nil Foods/BloodTrails omitted, got %s",s1)}
emptyClearedMsg:=OutboundMessage{Type: "SYNC",Foods: make(map[string]*WorldFoodDTO),BloodTrails: make([]BloodTrailDTO,0),WorldTime: 0.5,}
b2,err:=json.Marshal(emptyClearedMsg)
if err!=nil{t.Fatal(err)}
s2:=string(b2)
if !strings.Contains(s2,`"foods":{}`)||!strings.Contains(s2,`"bloodTrails":[]`){t.Fatalf("expected non-nil empty Foods/BloodTrails encoded as {}/[], got %s",s2)}
var roundTrip OutboundMessage
if err:=json.Unmarshal(b2,&roundTrip);err!=nil{t.Fatal(err)}
if roundTrip.Foods==nil||len(roundTrip.Foods)!=0{t.Fatalf("expected empty non-nil Foods map on roundtrip, got %+v",roundTrip.Foods)}
if roundTrip.BloodTrails==nil||len(roundTrip.BloodTrails)!=0{t.Fatalf("expected empty non-nil BloodTrails slice on roundtrip, got %+v",roundTrip.BloodTrails)}}
```
### `internal/store/memory_store.go` | 14178B | 2026-12-12 14:57:21
```go
package store
import ("encoding/json"
"strings"
"sync"
"dino-server-v2/internal/domain"
"dino-server-v2/internal/protocol")
const (MaxBloodTrails=44
AOIEntityRadius=225.0
AOIEntityRadiusSq=AOIEntityRadius * AOIEntityRadius
AOIAuxRadius=225.0
AOIAuxRadiusSq=AOIAuxRadius * AOIAuxRadius
AOIMoveRefresh=24.0
AOIMoveRefreshSq=AOIMoveRefresh * AOIMoveRefresh
NestMoveRefreshSq=25.0 * 25.0
AOICombatRadius=165.0
AOICombatRadiusSq=AOICombatRadius * AOICombatRadius)
type ViewerSyncState struct{LastFoodX float64
LastFoodZ float64
LastBloodX float64
LastBloodZ float64
LastNestX float64
LastNestZ float64
LastFoodsVersion uint64
LastBloodVersion uint64
LastNestsVersion uint64
LastWorldEventsVersion uint64
LastEventsSentTick uint64
FoodInitialized bool
BloodInitialized bool
NestInitialized bool
RosterInitialized bool
KnownEntities map[string]string}
type MemoryStore struct{mu sync.RWMutex
Entities map[string]*domain.Entity
Foods map[string]*domain.WorldFood
Nests map[string]*domain.PlayerNest
NestMaterials map[string]*domain.NestMaterialNode
WildNests map[string]*domain.WildNest
WorldTrophies map[string]*domain.WorldTrophy
MigrationZone domain.MigrationZone
WorldEvents domain.WorldEventState
BloodTrails []domain.BloodTrail
PendingCombatEvents []domain.CombatEvent
PendingChats []domain.ChatMessage
WorldTime float64
Weather string
WeatherTimer float64
FoodsDirty bool
BloodDirty bool
NestsDirty bool
WorldEventsDirty bool
FoodsVersion uint64
BloodVersion uint64
NestsVersion uint64
WorldEventsVersion uint64
TickSeq uint64
ViewerSync map[string]*ViewerSyncState
entityGrid *SpatialGrid[*domain.Entity]
foodGrid *SpatialGrid[*domain.WorldFood]
packMembers map[string][]*domain.Entity
spatialTick uint64
spatialFoodVersion uint64
cachedRoster json.RawMessage}
func NewMemoryStore(initialFoods map[string]*domain.WorldFood,defaultDay float64) *MemoryStore{if initialFoods==nil{initialFoods=make(map[string]*domain.WorldFood)}
return &MemoryStore{Entities: make(map[string]*domain.Entity,64),Foods: initialFoods,Nests: make(map[string]*domain.PlayerNest,16),NestMaterials: make(map[string]*domain.NestMaterialNode,48),WildNests: make(map[string]*domain.WildNest,16),WorldTrophies: make(map[string]*domain.WorldTrophy,32),BloodTrails: make([]domain.BloodTrail,0,MaxBloodTrails+4),PendingCombatEvents: make([]domain.CombatEvent,0,16),PendingChats: make([]domain.ChatMessage,0,8),WorldTime: defaultDay,Weather: domain.WeatherClear,WeatherTimer: 95.0,FoodsDirty: true,BloodDirty: true,NestsDirty: true,ViewerSync: make(map[string]*ViewerSyncState,64),entityGrid: NewSpatialGrid[*domain.Entity](128.0,128),foodGrid: NewSpatialGrid[*domain.WorldFood](128.0,256),packMembers: make(map[string][]*domain.Entity,16),}}
func (s *MemoryStore) Lock(){s.mu.Lock()}
func (s *MemoryStore) Unlock(){s.mu.Unlock()}
func (s *MemoryStore) RLock(){s.mu.RLock()}
func (s *MemoryStore) RUnlock(){s.mu.RUnlock()}
func (s *MemoryStore) AppendChatLocked(msg domain.ChatMessage){s.PendingChats=append(s.PendingChats,msg)}
func (s *MemoryStore) AppendCombatEventLocked(evt domain.CombatEvent){s.PendingCombatEvents=append(s.PendingCombatEvents,evt)}
func (s *MemoryStore) AddBloodTrailLocked(bt domain.BloodTrail){s.BloodTrails=append(s.BloodTrails,bt)
if len(s.BloodTrails) > MaxBloodTrails{s.BloodTrails=s.BloodTrails[len(s.BloodTrails)-MaxBloodTrails:]}
s.BloodDirty=true}
func (s *MemoryStore) DeleteViewerStateLocked(viewerID string){delete(s.ViewerSync,viewerID)}
func (s *MemoryStore) CommitAuxVersionsLocked(){if s.FoodsDirty{s.FoodsVersion++
s.FoodsDirty=false}
if s.BloodDirty{s.BloodVersion++
s.BloodDirty=false}
if s.NestsDirty{s.NestsVersion++
s.NestsDirty=false}
if s.WorldEventsDirty{s.WorldEventsVersion++
s.WorldEventsDirty=false}
s.TickSeq++
s.RebuildSpatialIndicesLocked()
if s.cachedRoster==nil||s.TickSeq%40==1{s.cachedRoster=protocol.BuildRosterJSON(s.Entities)}}
func (s *MemoryStore) RebuildSpatialIndicesLocked(){if s.entityGrid==nil{s.entityGrid=NewSpatialGrid[*domain.Entity](128.0,128)}
if s.foodGrid==nil{s.foodGrid=NewSpatialGrid[*domain.WorldFood](128.0,256)}
if s.packMembers==nil{s.packMembers=make(map[string][]*domain.Entity,16)} else{for k,list:=range s.packMembers{s.packMembers[k]=list[:0]}}
s.entityGrid.Reset()
for _,e:=range s.Entities{s.entityGrid.Insert(e.X,e.Z,e)
if !e.IsAI&&e.PackID!=""{s.packMembers[e.PackID]=append(s.packMembers[e.PackID],e)}}
if s.spatialTick==0||s.spatialFoodVersion!=s.FoodsVersion||s.FoodsDirty{s.foodGrid.Reset()
for _,f:=range s.Foods{s.foodGrid.Insert(f.X,f.Z,f)}
s.spatialFoodVersion=s.FoodsVersion}
s.spatialTick=s.TickSeq}
func (s *MemoryStore) ClearPendingTickBuffersLocked(){s.PendingCombatEvents=s.PendingCombatEvents[:0]
s.PendingChats=s.PendingChats[:0]}
func (s *MemoryStore) StatusSummary() (entitiesCount,foodsCount int,worldTime float64,weather string){s.mu.RLock()
defer s.mu.RUnlock()
return len(s.Entities),len(s.Foods),s.WorldTime,s.Weather}
func (s *MemoryStore) GetFullSnapshot() (map[string]*protocol.PlayerDTO,map[string]*protocol.WorldFoodDTO,[]protocol.BloodTrailDTO,float64,string,){s.mu.RLock()
defer s.mu.RUnlock()
return protocol.MapPlayersToDTO(s.Entities),protocol.MapFoodsToDTO(s.Foods),protocol.MapBloodTrailsToDTO(s.BloodTrails),s.WorldTime,s.Weather}
// BuildClientSyncLocked tạo bản tin SYNC đã lọc AOI riêng cho một viewer mà không xóa Pending buffers dùng chung.
func (s *MemoryStore) BuildClientSyncLocked(viewerID string,forceAux bool) protocol.OutboundMessage{if s.entityGrid==nil||s.spatialTick!=s.TickSeq||s.TickSeq==0||s.FoodsDirty{s.RebuildSpatialIndicesLocked()}
if s.cachedRoster==nil&&(forceAux||s.TickSeq==0){s.cachedRoster=protocol.BuildRosterJSON(s.Entities)}
viewer,hasViewer:=s.Entities[viewerID]
vx,vz:=0.0,0.0
viewerPack:=""
if hasViewer{vx,vz=viewer.X,viewer.Z
viewerPack=viewer.PackID}
// Không tạo ViewerSyncState khi viewer chưa JOIN hoặc vừa bị RemovePlayer (tránh leak bộ nhớ).
var vs *ViewerSyncState
needFoods:=forceAux||s.FoodsDirty
needBlood:=forceAux||s.BloodDirty
needNests:=s.NestsDirty
needWorldEvents:=s.WorldEventsDirty
needRoster:=forceAux
if hasViewer{vs=s.ViewerSync[viewerID]
if vs==nil{vs=&ViewerSyncState{KnownEntities: make(map[string]string,32),}
s.ViewerSync[viewerID]=vs} else if vs.KnownEntities==nil{vs.KnownEntities=make(map[string]string,32)}
movedFood:=!vs.FoodInitialized||(vx-vs.LastFoodX)* (vx-vs.LastFoodX)+ (vz-vs.LastFoodZ)* (vz-vs.LastFoodZ) > AOIMoveRefreshSq
needFoods=needFoods||vs.LastFoodsVersion!=s.FoodsVersion||movedFood
movedBlood:=!vs.BloodInitialized||(vx-vs.LastBloodX)* (vx-vs.LastBloodX)+ (vz-vs.LastBloodZ)* (vz-vs.LastBloodZ) > AOIMoveRefreshSq
needBlood=needBlood||vs.LastBloodVersion!=s.BloodVersion||movedBlood
movedNest:=!vs.NestInitialized||(vx-vs.LastNestX)* (vx-vs.LastNestX)+ (vz-vs.LastNestZ)* (vz-vs.LastNestZ) > NestMoveRefreshSq
needNests=needNests||!vs.NestInitialized||vs.LastNestsVersion!=s.NestsVersion||movedNest
periodicEvents:=vs.LastEventsSentTick==0||s.TickSeq-vs.LastEventsSentTick>=20
needWorldEvents=needWorldEvents||vs.LastWorldEventsVersion!=s.WorldEventsVersion||periodicEvents
needRoster=needRoster||!vs.RosterInitialized||(s.TickSeq > 0&&s.TickSeq%40==1)}
pSnap:=make(map[string]*protocol.PlayerDTO,24)
addEntityDTO:=func(e *domain.Entity,bypassAOI bool){if e==nil{return}
if _,exists:=pSnap[e.ID];exists{return}
if !bypassAOI&&e.ID!=viewerID{dx:=e.X - vx
dz:=e.Z - vz
if dx*dx+dz*dz > AOIEntityRadiusSq{return}}
var dto *protocol.PlayerDTO
if e.ID==viewerID{dto=protocol.EntityToDTO(e)} else{dto=protocol.RemoteEntityToDTO(e)}
if vs!=nil{sig:=e.Name + "|" + e.Model + "|" + e.Diet + "|" + e.SkinID
if len(e.Mutations) > 0{sig+="|" + strings.Join(e.Mutations,",")}
if e.IsFlying{sig+="|fly"}
if !forceAux&&e.ID!=viewerID{if prevSig,known:=vs.KnownEntities[e.ID];known&&prevSig==sig{dto.Name=""
dto.Model=""
dto.Diet=""
dto.SkinID=""
dto.Mutations=nil} else{vs.KnownEntities[e.ID]=sig}} else{vs.KnownEntities[e.ID]=sig}}
pSnap[e.ID]=dto}
if hasViewer{addEntityDTO(viewer,true)}
if viewerPack!=""{for _,mate:=range s.packMembers[viewerPack]{addEntityDTO(mate,true)}}
s.entityGrid.QueryRadius(vx,vz,AOIEntityRadius,func(e *domain.Entity){addEntityDTO(e,false)})
if vs!=nil{for knownID:=range vs.KnownEntities{if _,ok:=pSnap[knownID];!ok{delete(vs.KnownEntities,knownID)}}}
var fSnap map[string]*protocol.WorldFoodDTO
if needFoods{fSnap=make(map[string]*protocol.WorldFoodDTO,32)
s.foodGrid.QueryRadius(vx,vz,AOIAuxRadius,func(f *domain.WorldFood){dx:=f.X - vx
dz:=f.Z - vz
if dx*dx+dz*dz<=AOIAuxRadiusSq{fSnap[f.ID]=protocol.FoodToDTO(f)}})
if vs!=nil{vs.LastFoodX=vx
vs.LastFoodZ=vz
vs.LastFoodsVersion=s.FoodsVersion
vs.FoodInitialized=true}}
var bSnap []protocol.BloodTrailDTO
if needBlood{bSnap=make([]protocol.BloodTrailDTO,0)
for _,bt:=range s.BloodTrails{dx:=bt.X - vx
dz:=bt.Z - vz
if dx*dx+dz*dz<=AOIAuxRadiusSq{bSnap=append(bSnap,protocol.BloodTrailToDTO(bt))}}
if vs!=nil{vs.LastBloodX=vx
vs.LastBloodZ=vz
vs.LastBloodVersion=s.BloodVersion
vs.BloodInitialized=true}}
var nSnap map[string]*domain.PlayerNest
var nmSnap map[string]*domain.NestMaterialNode
var wnSnap map[string]*domain.WildNest
var trSnap map[string]*domain.WorldTrophy
if needNests{nSnap=make(map[string]*domain.PlayerNest)
for id,n:=range s.Nests{dx:=n.X - vx
dz:=n.Z - vz
if n.OwnerID==viewerID||dx*dx+dz*dz<=AOIAuxRadiusSq{cp:=*n
if len(n.Eggs) > 0{cp.Eggs=append([]domain.NestEgg(nil),n.Eggs...)}
nSnap[id]=&cp}}
nmSnap=make(map[string]*domain.NestMaterialNode)
for id,m:=range s.NestMaterials{dx:=m.X - vx
dz:=m.Z - vz
if dx*dx+dz*dz<=AOIAuxRadiusSq{cp:=*m
nmSnap[id]=&cp}}
wnSnap=make(map[string]*domain.WildNest)
for id,wn:=range s.WildNests{dx:=wn.X - vx
dz:=wn.Z - vz
if dx*dx+dz*dz<=AOIAuxRadiusSq{cp:=*wn
if len(wn.GuardIDs) > 0{cp.GuardIDs=append([]string(nil),wn.GuardIDs...)}
wnSnap[id]=&cp}}
trSnap=make(map[string]*domain.WorldTrophy)
for id,t:=range s.WorldTrophies{if t.CarrierID!=""{continue}
dx:=t.X - vx
dz:=t.Z - vz
if dx*dx+dz*dz<=AOIAuxRadiusSq{cp:=*t
trSnap[id]=&cp}}
if vs!=nil{vs.LastNestX=vx
vs.LastNestZ=vz
vs.LastNestsVersion=s.NestsVersion
vs.NestInitialized=true}}
var events []protocol.CombatEventDTO
if len(s.PendingCombatEvents) > 0{for _,ev:=range s.PendingCombatEvents{if ev.IsKill||ev.AttackerID==viewerID||ev.TargetID==viewerID{events=append(events,protocol.CombatEventToDTO(ev))
continue}
dx:=ev.X - vx
dz:=ev.Z - vz
if dx*dx+dz*dz<=AOICombatRadiusSq{events=append(events,protocol.CombatEventToDTO(ev))}}}
var chats []protocol.ChatMessageDTO
if len(s.PendingChats) > 0{chats=protocol.MapChatsToDTO(s.PendingChats)}
var mzPtr *domain.MigrationZone
var wePtr *domain.WorldEventState
if needWorldEvents||!hasViewer{if s.MigrationZone.Active{mz:=s.MigrationZone
mzPtr=&mz}
we:=s.WorldEvents
wePtr=&we
if vs!=nil{vs.LastWorldEventsVersion=s.WorldEventsVersion
vs.LastEventsSentTick=s.TickSeq}}
var quests []domain.PlayerQuest
if hasViewer&&len(viewer.Quests) > 0{quests=append([]domain.PlayerQuest(nil),viewer.Quests...)}
var rosterRaw json.RawMessage
if needRoster&&len(s.cachedRoster) > 0{rosterRaw=s.cachedRoster
if vs!=nil{vs.RosterInitialized=true}}
return protocol.OutboundMessage{Type: "SYNC",Players: pSnap,Roster: rosterRaw,Foods: fSnap,Nests: nSnap,NestMaterials: nmSnap,WildNests: wnSnap,WorldTrophies: trSnap,BloodTrails: bSnap,Events: events,Chats: chats,WorldTime: s.WorldTime,Weather: s.Weather,MigrationZone: mzPtr,WorldEvents: wePtr,Quests: quests,}}
```
### `internal/store/memory_store_test.go` | 3892B | 2026-12-12 14:56:53
```go
package store
import ("testing"
"dino-server-v2/internal/domain")
func TestBuildClientSyncLockedAOIAndAuxTracking(t *testing.T){st:=NewMemoryStore(nil,0.4)
st.Entities["p1"]=&domain.Entity{ID: "p1",Name: "P1",Model: "trex",X: 0,Z: 0,IsAI: false}
st.Entities["p2"]=&domain.Entity{ID: "p2",Name: "P2",Model: "trex",X: 800,Z: 800,IsAI: false}
st.Entities["p3-pack"]=&domain.Entity{ID: "p3-pack",Name: "P3",Model: "trex",X: 900,Z: 900,IsAI: false,PackID: "pack-1"}
st.Entities["p1"].PackID="pack-1"
st.Entities["bot-near"]=&domain.Entity{ID: "bot-near",X: 220,Z: 0,IsAI: true}
st.Entities["bot-far"]=&domain.Entity{ID: "bot-far",X: 230,Z: 0,IsAI: true}
st.Foods["f-near"]=&domain.WorldFood{ID: "f-near",Type: "plant",X: 200,Z: 0,Amount: 100,MaxAmount: 100}
st.Foods["f-far"]=&domain.WorldFood{ID: "f-far",Type: "plant",X: 240,Z: 0,Amount: 100,MaxAmount: 100}
st.BloodTrails=append(st.BloodTrails,domain.BloodTrail{ID: "b-near",X: 100,Z: 0,ExpiresAt: 9999999999},domain.BloodTrail{ID: "b-far",X: 300,Z: 0,ExpiresAt: 9999999999},)
st.AppendCombatEventLocked(domain.CombatEvent{ID: "ev-far",AttackerID: "x",TargetID: "y",X: 170,Z: 0})
st.AppendCombatEventLocked(domain.CombatEvent{ID: "ev-near",AttackerID: "x",TargetID: "y",X: 160,Z: 0})
st.AppendCombatEventLocked(domain.CombatEvent{ID: "ev-kill",AttackerID: "x",TargetID: "y",X: 900,Z: 0,IsKill: true})
st.AppendCombatEventLocked(domain.CombatEvent{ID: "ev-mine",AttackerID: "p1",TargetID: "y",X: 900,Z: 0})
st.CommitAuxVersionsLocked()
msg1:=st.BuildClientSyncLocked("p1",false)
msg2:=st.BuildClientSyncLocked("p2",false)
// Players: p1 + p3-pack (packmate) + bot-near; distant non-pack human p2 & bot-far excluded from 20Hz Players AOI
if _,ok:=msg1.Players["p1"];!ok{t.Fatal("missing self")}
if _,ok:=msg1.Players["p3-pack"];!ok{t.Fatal("missing distant packmate")}
if _,ok:=msg1.Players["p2"];ok{t.Fatal("unexpected distant non-pack human in AOI Players")}
if len(msg1.Roster)==0{t.Fatal("expected shared Roster on initial sync")}
if _,ok:=msg1.Players["bot-near"];!ok{t.Fatal("missing bot within 225m")}
if _,ok:=msg1.Players["bot-far"];ok{t.Fatal("unexpected bot outside 225m")}
// Both viewers got initial Foods/BloodTrails on first sync even after CommitAuxVersionsLocked
if msg1.Foods==nil||len(msg1.Foods)!=1||msg1.Foods["f-near"]==nil{t.Fatalf("unexpected p1 foods: %+v",msg1.Foods)}
if msg2.Foods==nil||len(msg2.Foods)!=0{t.Fatalf("expected non-nil empty foods for p2 out of range, got %+v",msg2.Foods)}
if len(msg1.BloodTrails)!=1||msg1.BloodTrails[0].ID!="b-near"{t.Fatalf("unexpected p1 blood trails: %+v",msg1.BloodTrails)}
if len(msg1.Events)!=3{t.Fatalf("expected 3 combat events (near/kill/mine), got %+v",msg1.Events)}
// No movement or dirty -> nil aux on next tick
st.ClearPendingTickBuffersLocked()
msg1Next:=st.BuildClientSyncLocked("p1",false)
if msg1Next.Foods!=nil||msg1Next.BloodTrails!=nil{t.Fatalf("expected omitted Foods/BloodTrails when clean and stationary, got foods=%+v blood=%+v",msg1Next.Foods,msg1Next.BloodTrails)}
// Move > 24m -> triggers Foods & BloodTrails resend for p1 only
st.Entities["p1"].X=25.0
msg1Moved:=st.BuildClientSyncLocked("p1",false)
if msg1Moved.Foods==nil||msg1Moved.BloodTrails==nil{t.Fatal("expected Foods/BloodTrails resend after moving >24m")}
// Unjoined / already-removed viewer must NOT leak ViewerSync entry
_=st.BuildClientSyncLocked("ghost-unjoined",false)
if _,leaked:=st.ViewerSync["ghost-unjoined"];leaked{t.Fatal("expected no ViewerSync allocation for unjoined/removed viewer")}}
```
### `internal/store/player_persistence.go` | 5884B | 2026-12-12 14:46:59
```go
package store
import ("encoding/json"
"errors"
"os"
"path/filepath"
"strings"
"sync"
"time"
"dino-server-v2/internal/domain")
const (DefaultMaxSlots=3
AbsoluteMaxSlots=6
SlotShopCost=150
SkinShopCost=80)
type DinoSlotSnapshot struct{SlotIndex int `json:"slotIndex"`
Model string `json:"model"`
Name string `json:"name"`
SkinID string `json:"skinId,omitempty"`
Level int `json:"level,omitempty"`
XpPct float64 `json:"xpPct,omitempty"`
AgePct float64 `json:"agePct"`
Generation int `json:"generation"`
Mutations []string `json:"mutations,omitempty"`
Traits []domain.TraitSlot `json:"traits,omitempty"`
DualMods []string `json:"dualMods,omitempty"`
HP int `json:"hp"`
Hunger float64 `json:"hunger"`
Thirst float64 `json:"thirst"`
Kills int `json:"kills"`
UpdatedAt int64 `json:"updatedAt"`}
type AccountProfile struct{AccountKey string `json:"accountKey"`
GenePoints int `json:"genePoints"`
UnlockedSkins []string `json:"unlockedSkins"`
MaxSlots int `json:"maxSlots"`
Slots []DinoSlotSnapshot `json:"slots"`}
type ProfileStore struct{mu sync.Mutex
filePath string
profiles map[string]AccountProfile}
func NewProfileStore(filePath string) *ProfileStore{ps:=&ProfileStore{filePath: filePath,profiles: make(map[string]AccountProfile),}
ps.load()
return ps}
func normalizeAccountKey(raw string) string{k:=strings.TrimSpace(strings.ToLower(raw))
if k==""{return "guest"}
if len(k) > 40{k=k[:40]}
return k}
func (ps *ProfileStore) load(){ps.mu.Lock()
defer ps.mu.Unlock()
raw,err:=os.ReadFile(ps.filePath)
if err!=nil{return}
var loaded map[string]AccountProfile
if err:=json.Unmarshal(raw,&loaded);err==nil&&loaded!=nil{ps.profiles=loaded}}
func (ps *ProfileStore) saveLocked(){if ps.filePath==""{return}
dir:=filepath.Dir(ps.filePath)
if err:=os.MkdirAll(dir,0o755);err!=nil{return}
data,err:=json.MarshalIndent(ps.profiles,"","  ")
if err!=nil{return}
tmp:=ps.filePath + ".tmp"
if err:=os.WriteFile(tmp,data,0o644);err!=nil{return}
_=os.Rename(tmp,ps.filePath)}
func (ps *ProfileStore) ensureLocked(accountKey string) AccountProfile{key:=normalizeAccountKey(accountKey)
prof,ok:=ps.profiles[key]
if !ok{prof=AccountProfile{AccountKey: key,GenePoints: 0,UnlockedSkins: []string{},MaxSlots: DefaultMaxSlots,Slots: []DinoSlotSnapshot{},}}
if prof.MaxSlots < DefaultMaxSlots{prof.MaxSlots=DefaultMaxSlots}
if prof.UnlockedSkins==nil{prof.UnlockedSkins=[]string{}}
if prof.Slots==nil{prof.Slots=[]DinoSlotSnapshot{}}
ps.profiles[key]=prof
return prof}
func (ps *ProfileStore) GetOrCreateProfile(accountKey string) AccountProfile{ps.mu.Lock()
defer ps.mu.Unlock()
prof:=ps.ensureLocked(accountKey)
return prof}
func (ps *ProfileStore) FindSlot(accountKey string,slotIndex int) (DinoSlotSnapshot,bool){ps.mu.Lock()
defer ps.mu.Unlock()
prof:=ps.ensureLocked(accountKey)
for _,s:=range prof.Slots{if s.SlotIndex==slotIndex{return s,true}}
return DinoSlotSnapshot{},false}
func (ps *ProfileStore) SaveSlot(accountKey string,slot DinoSlotSnapshot) AccountProfile{ps.mu.Lock()
defer ps.mu.Unlock()
prof:=ps.ensureLocked(accountKey)
if slot.SlotIndex < 0||slot.SlotIndex>=prof.MaxSlots{slot.SlotIndex=0}
slot.UpdatedAt=time.Now().Unix()
replaced:=false
for i:=range prof.Slots{if prof.Slots[i].SlotIndex==slot.SlotIndex{prof.Slots[i]=slot
replaced=true
break}}
if !replaced{prof.Slots=append(prof.Slots,slot)}
ps.profiles[prof.AccountKey]=prof
ps.saveLocked()
return prof}
func (ps *ProfileStore) DeleteSlot(accountKey string,slotIndex int) AccountProfile{ps.mu.Lock()
defer ps.mu.Unlock()
prof:=ps.ensureLocked(accountKey)
kept:=prof.Slots[:0]
for _,s:=range prof.Slots{if s.SlotIndex!=slotIndex{kept=append(kept,s)}}
prof.Slots=kept
ps.profiles[prof.AccountKey]=prof
ps.saveLocked()
return prof}
func (ps *ProfileStore) AddGenePoints(accountKey string,delta int) AccountProfile{ps.mu.Lock()
defer ps.mu.Unlock()
prof:=ps.ensureLocked(accountKey)
prof.GenePoints+=delta
if prof.GenePoints < 0{prof.GenePoints=0}
ps.profiles[prof.AccountKey]=prof
ps.saveLocked()
return prof}
func (ps *ProfileStore) BuyGeneShop(accountKey,itemType,itemID string) (AccountProfile,error){ps.mu.Lock()
defer ps.mu.Unlock()
prof:=ps.ensureLocked(accountKey)
switch itemType{case "slot":if prof.MaxSlots>=AbsoluteMaxSlots{return prof,errors.New("đã đạt giới hạn tối đa 6 Slot")}
if prof.GenePoints < SlotShopCost{return prof,errors.New("không đủ 150 Điểm Gen (DNA)")}
prof.GenePoints-=SlotShopCost
prof.MaxSlots++
case "skin":cleanSkin:=strings.TrimSpace(itemID)
if cleanSkin==""{return prof,errors.New("skin không hợp lệ")}
for _,s:=range prof.UnlockedSkins{if s==cleanSkin{return prof,errors.New("đã sở hữu skin này")}}
if prof.GenePoints < SkinShopCost{return prof,errors.New("không đủ 80 Điểm Gen (DNA)")}
prof.GenePoints-=SkinShopCost
prof.UnlockedSkins=append(prof.UnlockedSkins,cleanSkin)
default:return prof,errors.New("vật phẩm không hợp lệ")}
ps.profiles[prof.AccountKey]=prof
ps.saveLocked()
return prof,nil}
```
### `internal/store/player_persistence_test.go` | 1387B | 2026-12-07 15:38:29
```go
package store
import ("path/filepath"
"testing"
"dino-server-v2/internal/domain")
func TestProfileStorePersistenceAndShop(t *testing.T){tmpFile:=filepath.Join(t.TempDir(),"profiles.json")
ps:=NewProfileStore(tmpFile)
prof:=ps.GetOrCreateProfile("Tester")
if prof.MaxSlots!=DefaultMaxSlots{t.Fatalf("expected default %d slots, got %d",DefaultMaxSlots,prof.MaxSlots)}
ps.SaveSlot("Tester",DinoSlotSnapshot{SlotIndex: 0,Model: "trex",Name: "Rexy",AgePct: 55.5,Generation: 2,Mutations: []string{"glimmer"},Traits: []domain.TraitSlot{{Key: "fang",Name: "Nanh Sắc",Tier: 2,Value: 0.09}},HP: 400,Hunger: 80,Thirst: 80,})
// Reload from disk
ps2:=NewProfileStore(tmpFile)
slot,ok:=ps2.FindSlot("Tester",0)
if !ok||slot.Name!="Rexy"||slot.Generation!=2{t.Fatalf("failed to reload saved slot: ok=%v slot=%+v",ok,slot)}
ps2.AddGenePoints("Tester",250)
prof2,err:=ps2.BuyGeneShop("Tester","slot","")
if err!=nil||prof2.MaxSlots!=4||prof2.GenePoints!=100{t.Fatalf("unexpected slot shop result: err=%v prof=%+v",err,prof2)}
prof3,err:=ps2.BuyGeneShop("Tester","skin","obsidian")
if err!=nil||prof3.GenePoints!=20||len(prof3.UnlockedSkins)!=1{t.Fatalf("unexpected skin shop result: err=%v prof=%+v",err,prof3)}}
```
### `internal/store/spatial_grid.go` | 1745B | 2026-12-12 14:55:59
```go
package store
import "math"
// CellKey packs 2D integer grid coordinates into a single int64 map key with zero heap allocations.
func CellKey(cx,cz int32) int64{return (int64(cx) << 32) | int64(uint32(cz))}
// SpatialGrid indexes items into uniform 2D cells and reuses slice backing storage across ticks.
type SpatialGrid[T any] struct{cellSize float64
invCellSize float64
cells map[int64][]T
activeKeys []int64}
func NewSpatialGrid[T any](cellSize float64,initialCap int) *SpatialGrid[T]{if cellSize<=1{cellSize=128}
if initialCap < 16{initialCap=16}
return &SpatialGrid[T]{cellSize: cellSize,invCellSize: 1.0 / cellSize,cells: make(map[int64][]T,initialCap),activeKeys: make([]int64,0,initialCap),}}
func (g *SpatialGrid[T]) Reset(){for _,k:=range g.activeKeys{g.cells[k]=g.cells[k][:0]}
g.activeKeys=g.activeKeys[:0]}
func (g *SpatialGrid[T]) Insert(x,z float64,item T){cx:=int32(math.Floor(x * g.invCellSize))
cz:=int32(math.Floor(z * g.invCellSize))
k:=CellKey(cx,cz)
bucket,exists:=g.cells[k]
if len(bucket)==0{g.activeKeys=append(g.activeKeys,k)}
if !exists{bucket=make([]T,0,4)}
g.cells[k]=append(bucket,item)}
func (g *SpatialGrid[T]) QueryRadius(x,z,radius float64,fn func(T)){minCX:=int32(math.Floor((x - radius) * g.invCellSize))
maxCX:=int32(math.Floor((x + radius) * g.invCellSize))
minCZ:=int32(math.Floor((z - radius) * g.invCellSize))
maxCZ:=int32(math.Floor((z + radius) * g.invCellSize))
for cz:=minCZ;cz<=maxCZ;cz++{for cx:=minCX;cx<=maxCX;cx++{bucket:=g.cells[CellKey(cx,cz)]
for _,item:=range bucket{fn(item)}}}}
```
### `internal/transport/client.go` | 2632B | 2026-12-12 14:57:21
```go
package transport
import ("log"
"sync"
"time"
"github.com/gorilla/websocket")
const (writeWait=10 * time.Second
pongWait=60 * time.Second
pingPeriod=(pongWait * 9) / 10
maxMessageSize=8192)
type Client struct{Hub *Hub
Conn *websocket.Conn
Send chan []byte
ID string
Name string
nameMu sync.RWMutex
sendMu sync.Mutex
closed bool}
func (c *Client) SetName(name string){c.nameMu.Lock()
c.Name=name
c.nameMu.Unlock()}
func (c *Client) GetName() string{c.nameMu.RLock()
name:=c.Name
c.nameMu.RUnlock()
return name}
func (c *Client) SendQueueLen() int{return len(c.Send)}
func (c *Client) SendOrUnregister(msg []byte){if !c.TrySend(msg)&&!c.IsClosed()&&c.Hub!=nil{c.Hub.Unregister(c)}}
func (c *Client) TrySend(msg []byte) bool{c.sendMu.Lock()
defer c.sendMu.Unlock()
if c.closed{return false}
select{case c.Send<-msg:return true
default:return false}}
func (c *Client) IsClosed() bool{c.sendMu.Lock()
closed:=c.closed
c.sendMu.Unlock()
return closed}
func (c *Client) CloseSend(){c.sendMu.Lock()
if !c.closed{c.closed=true
close(c.Send)}
c.sendMu.Unlock()}
func (c *Client) ReadPump(){defer func(){c.Hub.Unregister(c)
_=c.Conn.Close()}()
c.Conn.SetReadLimit(maxMessageSize)
_=c.Conn.SetReadDeadline(time.Now().Add(pongWait))
c.Conn.SetPongHandler(func(string) error{_=c.Conn.SetReadDeadline(time.Now().Add(pongWait))
return nil})
sendFn:=func(b []byte) bool{return c.TrySend(b)}
for{_,message,err:=c.Conn.ReadMessage()
if err!=nil{if websocket.IsUnexpectedCloseError(err,websocket.CloseGoingAway,websocket.CloseAbnormalClosure){log.Printf("[Client %s] Read error: %v",c.ID,err)}
break}
c.Hub.handler.HandleMessage(c.ID,c.SetName,c.GetName,sendFn,message)}}
func (c *Client) WritePump(){ticker:=time.NewTicker(pingPeriod)
defer func(){ticker.Stop()
_=c.Conn.Close()}()
for{select{case message,ok:=<-c.Send:_=c.Conn.SetWriteDeadline(time.Now().Add(writeWait))
if !ok{_=c.Conn.WriteMessage(websocket.CloseMessage,[]byte{})
return}
if err:=c.Conn.WriteMessage(websocket.TextMessage,message);err!=nil{return}
case<-ticker.C:_=c.Conn.SetWriteDeadline(time.Now().Add(writeWait))
if err:=c.Conn.WriteMessage(websocket.PingMessage,nil);err!=nil{return}}}}
```
### `internal/transport/hub.go` | 4287B | 2026-12-12 14:57:21
```go
package transport
import ("context"
"crypto/rand"
"fmt"
"log"
"net/http"
"sync"
"sync/atomic"
"github.com/gorilla/websocket")
var upgrader=websocket.Upgrader{ReadBufferSize: 4096,WriteBufferSize: 16384,CheckOrigin: func(r *http.Request) bool{return true},}
type MessageHandler interface{HandleMessage(clientID string,setName func(string),getName func() string,sendFn func([]byte) bool,rawMsg []byte)
HandleDisconnect(clientID string)}
func GenerateUUID() string{b:=make([]byte,16)
_,_=rand.Read(b)
b[6]=(b[6] & 0x0f) | 0x40
b[8]=(b[8] & 0x3f) | 0x80
return fmt.Sprintf("%x-%x-%x-%x-%x",b[0:4],b[4:6],b[6:8],b[8:10],b[10:])}
type Hub struct{clients map[*Client]bool
broadcast chan []byte
register chan *Client
unregister chan *Client
handler MessageHandler
mu sync.Mutex
count atomic.Int32}
func NewHub(handler MessageHandler) *Hub{return &Hub{clients: make(map[*Client]bool),broadcast: make(chan []byte,256),register: make(chan *Client,64),unregister: make(chan *Client,64),handler: handler,}}
func (h *Hub) ClientCount() int{return int(h.count.Load())}
func (h *Hub) Broadcast(msg []byte){if h.count.Load()==0{return}
select{case h.broadcast<-msg:default:}}
// ForEachClient duyệt qua snapshot các client đang kết nối mà không giữ khóa Hub lúc gọi callback.
func (h *Hub) ForEachClient(fn func(clientID string,send func([]byte))){h.ForEachSyncClient(func(clientID string,_ func() int,send func([]byte)){fn(clientID,send)})}
// ForEachSyncClient duyệt qua snapshot các client kèm hàm đọc độ dài hàng đợi gửi để chống dồn ứ SYNC.
func (h *Hub) ForEachSyncClient(fn func(clientID string,queueLen func() int,send func([]byte))){h.mu.Lock()
if len(h.clients)==0{h.mu.Unlock()
return}
snapshot:=make([]*Client,0,len(h.clients))
for client:=range h.clients{snapshot=append(snapshot,client)}
h.mu.Unlock()
for _,client:=range snapshot{fn(client.ID,client.SendQueueLen,client.SendOrUnregister)}}
func (h *Hub) Unregister(c *Client){select{case h.unregister<-c:default:}}
func (h *Hub) Run(ctx context.Context){for{select{case<-ctx.Done():h.closeAllClients()
return
case client:=<-h.register:h.mu.Lock()
h.clients[client]=true
h.count.Store(int32(len(h.clients)))
h.mu.Unlock()
log.Printf("[Hub] Client connected: %s (online=%d)",client.ID,h.ClientCount())
case client:=<-h.unregister:removed:=false
h.mu.Lock()
if _,ok:=h.clients[client];ok{delete(h.clients,client)
h.count.Store(int32(len(h.clients)))
removed=true}
h.mu.Unlock()
if removed{client.CloseSend()
h.handler.HandleDisconnect(client.ID)
log.Printf("[Hub] Client disconnected: %s (%s)",client.GetName(),client.ID)}
case message:=<-h.broadcast:var dropped []*Client
h.mu.Lock()
for client:=range h.clients{if !client.TrySend(message){delete(h.clients,client)
dropped=append(dropped,client)}}
if len(dropped) > 0{h.count.Store(int32(len(h.clients)))}
h.mu.Unlock()
for _,client:=range dropped{client.CloseSend()
_=client.Conn.Close()
h.handler.HandleDisconnect(client.ID)
log.Printf("[Hub] Dropped slow client: %s",client.ID)}}}}
func (h *Hub) closeAllClients(){h.mu.Lock()
all:=make([]*Client,0,len(h.clients))
for c:=range h.clients{all=append(all,c)
delete(h.clients,c)}
h.count.Store(0)
h.mu.Unlock()
for _,c:=range all{c.CloseSend()
_=c.Conn.Close()}}
func ServeWs(hub *Hub,w http.ResponseWriter,r *http.Request){conn,err:=upgrader.Upgrade(w,r,nil)
if err!=nil{log.Println("[ServeWs] Upgrade error:",err)
return}
client:=&Client{Hub: hub,Conn: conn,Send: make(chan []byte,256),ID: GenerateUUID(),}
hub.register<-client
go client.WritePump()
go client.ReadPump()}
```
### `internal/transport/router.go` | 7426B | 2026-12-11 22:54:00
```go
package transport
import ("encoding/json"
"log"
"strings"
"sync"
"time"
"unicode"
"dino-server-v2/internal/engine"
"dino-server-v2/internal/protocol")
func sanitizePlayerName(raw string) string{trimmed:=strings.TrimSpace(raw)
runes:=make([]rune,0,20)
for _,r:=range trimmed{if r < 32||unicode.IsControl(r){continue}
runes=append(runes,r)
if len(runes)>=20{break}}
name:=strings.TrimSpace(string(runes))
if name==""{return "Wild Raptor"}
return name}
type WSRouter struct{engine *engine.GameEngine
broadcastFn func([]byte)
chatMu sync.Mutex
lastChat map[string]time.Time}
func NewWSRouter(eng *engine.GameEngine) *WSRouter{return &WSRouter{engine: eng,lastChat: make(map[string]time.Time),}}
func (r *WSRouter) SetBroadcastFn(fn func([]byte)){r.broadcastFn=fn}
func (r *WSRouter) HandleMessage(clientID string,setName func(string),getName func() string,sendFn func([]byte) bool,rawMsg []byte,){var inbound protocol.InboundMessage
if err:=json.Unmarshal(rawMsg,&inbound);err!=nil{return}
switch inbound.Type{case "JOIN":if r.engine.HasPlayer(clientID){return}
var payload protocol.JoinPayload
if err:=json.Unmarshal(inbound.Payload,&payload);err!=nil{return}
name:=sanitizePlayerName(payload.Name)
if setName!=nil{setName(name)}
modelType:=strings.TrimSpace(payload.Model)
if modelType==""{modelType="trex"}
initResp:=r.engine.AddPlayerAndBuildInitWithSlot(clientID,name,modelType,strings.TrimSpace(payload.AccountKey),payload.SlotIndex,strings.TrimSpace(payload.SkinID),)
if respBytes,err:=json.Marshal(initResp);err==nil{if !sendFn(respBytes){r.engine.RemovePlayer(clientID)
return}}
log.Printf("[Router] Player joined: %s (%s) model=%s slot=%d",name,clientID,modelType,payload.SlotIndex)
case "PROFILE_REQ":var payload protocol.ProfileReqPayload
_=json.Unmarshal(inbound.Payload,&payload)
prof:=r.engine.GetProfileDTO(payload.AccountKey)
resp:=protocol.OutboundMessage{Type: "PROFILE",Profile: &prof}
if b,err:=json.Marshal(resp);err==nil{sendFn(b)}
case "REINCARNATE":r.engine.ProcessReincarnate(clientID)
case "CHOOSE_DUAL_MOD":var payload protocol.ChooseDualModPayload
if err:=json.Unmarshal(inbound.Payload,&payload);err==nil{r.engine.ProcessChooseDualMod(clientID,payload.ModID)}
case "SAFE_LOG":if prof,ok:=r.engine.ProcessSafeLog(clientID);ok{if b,err:=json.Marshal(protocol.OutboundMessage{Type: "PROFILE_STATE",Profile: &prof});err==nil{sendFn(b)}
if b,err:=json.Marshal(protocol.OutboundMessage{Type: "SAFE_LOG_OK",Profile: &prof});err==nil{sendFn(b)}}
case "BUY_GENE_SHOP":var payload protocol.BuyGeneShopPayload
if err:=json.Unmarshal(inbound.Payload,&payload);err==nil{prof,err:=r.engine.BuyGeneShop(payload.AccountKey,payload.ItemType,payload.ItemID)
resp:=protocol.OutboundMessage{Type: "PROFILE",Profile: &prof}
if err!=nil{resp.Message=err.Error()}
if b,err:=json.Marshal(resp);err==nil{sendFn(b)}}
case "NEST_CREATE":r.engine.ProcessNestCreate(clientID)
case "NEST_LAY_EGG":r.engine.ProcessNestLayEgg(clientID)
case "NEST_APPLY_CATALYST":r.engine.ProcessNestApplyCatalyst(clientID)
case "NEST_SWITCH_HEIR":var payload protocol.NestEggPayload
if err:=json.Unmarshal(inbound.Payload,&payload);err==nil{r.engine.ProcessNestSwitchHeir(clientID,payload.EggID)}
case "NEST_STORE_EGG":var payload protocol.NestEggPayload
if err:=json.Unmarshal(inbound.Payload,&payload);err==nil{r.engine.ProcessNestStoreEgg(clientID,payload.EggID)}
case "NEST_INVITE_EGG":var payload protocol.NestEggPayload
if err:=json.Unmarshal(inbound.Payload,&payload);err==nil{if nest,egg,ok:=r.engine.ProcessNestInviteEgg(clientID,payload.EggID);ok&&r.broadcastFn!=nil{msg:=protocol.OutboundMessage{Type: "EGG_INVITE",EggInvite: &protocol.EggInviteDTO{NestID: nest.ID,EggID: egg.ID,OwnerName: nest.OwnerName,Species: nest.Species,Generation: egg.Generation,Mutations: egg.Mutations,Traits: egg.Traits,},}
if b,err:=json.Marshal(msg);err==nil{r.broadcastFn(b)}}}
case "NEST_ACCEPT_EGG":var payload protocol.NestEggPayload
if err:=json.Unmarshal(inbound.Payload,&payload);err==nil{r.engine.ProcessNestAcceptEgg(clientID,payload.NestID,payload.EggID)}
case "CARRY_TOGGLE":r.engine.ProcessCarryToggle(clientID)
case "LEAVE":r.engine.RemovePlayer(clientID)
r.chatMu.Lock()
delete(r.lastChat,clientID)
r.chatMu.Unlock()
case "RESPAWN":r.engine.RespawnPlayer(clientID)
case "MOVE":var payload protocol.MovePayload
if err:=json.Unmarshal(inbound.Payload,&payload);err==nil{r.engine.UpdatePlayerMoveFlight(clientID,payload.X,payload.Y,payload.Z,payload.Rotation,payload.AnimState,payload.IsFlying)}
case "ATTACK":var payload protocol.AttackPayload
if err:=json.Unmarshal(inbound.Payload,&payload);err==nil{r.engine.ProcessPlayerAttack(clientID,payload.AttackType)}
case "SPECIAL":r.engine.ProcessPlayerSpecial(clientID)
case "INTERACT":r.engine.ProcessInteract(clientID)
case "CHAT":now:=time.Now()
r.chatMu.Lock()
if prev,ok:=r.lastChat[clientID];ok&&now.Sub(prev) < 600*time.Millisecond{r.chatMu.Unlock()
return}
r.lastChat[clientID]=now
r.chatMu.Unlock()
var payload protocol.ChatPayload
if err:=json.Unmarshal(inbound.Payload,&payload);err==nil{sender:=""
if getName!=nil{sender=getName()}
if sender==""{sender="Dino"}
r.engine.AddChatMessage(sender,payload.Text,false)}
case "REST":r.engine.ToggleRest(clientID)
case "CROUCH":var payload protocol.CrouchPayload
if err:=json.Unmarshal(inbound.Payload,&payload);err==nil{r.engine.SetCrouch(clientID,payload.Crouching)}
case "ROAR":var payload protocol.RoarPayload
if err:=json.Unmarshal(inbound.Payload,&payload);err==nil{r.engine.ProcessRoar(clientID,payload.CallType)}
case "PACK_INVITE":var payload protocol.PackPayload
if err:=json.Unmarshal(inbound.Payload,&payload);err==nil{r.engine.InviteToPack(clientID,payload.TargetID)}
case "PACK_ACCEPT":r.engine.AcceptPackInvite(clientID)
case "PACK_LEAVE":r.engine.LeavePack(clientID)
case "TUNING":var payload protocol.TuningPayload
if err:=json.Unmarshal(inbound.Payload,&payload);err==nil{r.engine.SetAITuning(payload.BotVsBot,payload.BotAggroScale,payload.BotFleeHpRatio,payload.BotSeparation,)}}}
func (r *WSRouter) HandleDisconnect(clientID string){r.engine.RemovePlayer(clientID)
r.chatMu.Lock()
delete(r.lastChat,clientID)
r.chatMu.Unlock()}
```
### `internal/transport/router_test.go` | 1800B | 2026-12-04 15:09:10
```go
package transport
import ("encoding/json"
"testing"
"dino-server-v2/internal/config"
"dino-server-v2/internal/domain"
"dino-server-v2/internal/engine"
"dino-server-v2/internal/protocol"
"dino-server-v2/internal/store"
"dino-server-v2/internal/world")
func TestRouterJoinInitIncludesWorldSeed(t *testing.T){cfg:=config.ServerConfig{DefaultDay: 0.36}
reg:=&config.Registry{Species: map[string]domain.SpeciesSpec{"trex":{ID: "trex",Name: "T-Rex",Diet: domain.DietCarnivore,BaseMaxHP: 150},},DefaultSpec: domain.SpeciesSpec{ID: "trex",Name: "T-Rex",Diet: domain.DietCarnivore,BaseMaxHP: 150},World: domain.WorldConfig{WorldSeed: 4242424242,ChunkSize: 64.0,InfiniteWorld: true,WaterLevel: -0.35,},}
wld:=world.NewWorld(reg.World)
st:=store.NewMemoryStore(nil,cfg.DefaultDay)
eng:=engine.NewGameEngine(cfg,reg,wld,st,nil)
router:=NewWSRouter(eng)
clientName:=""
var sent []byte
joinMsg,err:=json.Marshal(map[string]any{"type": "JOIN","payload": map[string]string{"name": "Tester","model": "trex"},})
if err!=nil{t.Fatal(err)}
router.HandleMessage("cli-1",func(n string){clientName=n},func() string{return clientName},func(b []byte) bool{sent=append([]byte(nil),b...)
return true},joinMsg,)
if clientName!="Tester"{t.Fatalf("expected setName Tester, got %q",clientName)}
var out protocol.OutboundMessage
if err:=json.Unmarshal(sent,&out);err!=nil{t.Fatalf("invalid INIT json: %v",err)}
if out.Type!="INIT"||out.WorldSeed!=4242424242{t.Fatalf("expected INIT with WorldSeed=4242424242, got type=%q worldSeed=%d",out.Type,out.WorldSeed)}}
```
### `internal/transport/static.go` | 6342B | 2026-12-04 23:20:41
```go
package transport
import ("compress/gzip"
"encoding/json"
"fmt"
"mime"
"net/http"
"os"
"path"
"strings")
const (immutableCacheControl="public, max-age=31536000, immutable"
maxGzipAssetSize=15 * 1024 * 1024)
func init(){_=mime.AddExtensionType(".wasm","application/wasm")
_=mime.AddExtensionType(".glb","model/gltf-binary")
_=mime.AddExtensionType(".ktx2","image/ktx2")
_=mime.AddExtensionType(".js","application/javascript; charset=utf-8")
_=mime.AddExtensionType(".mjs","application/javascript; charset=utf-8")}
// noDirFS wraps an http.FileSystem and blocks directory listing.
type noDirFS struct{root http.FileSystem}
func (fs noDirFS) Open(name string) (http.File,error){f,err:=fs.root.Open(name)
if err!=nil{return nil,err}
info,err:=f.Stat()
if err!=nil{_=f.Close()
return nil,err}
if info.IsDir(){_=f.Close()
return nil,os.ErrPermission}
return f,nil}
// RegisterStaticRoutes mounts public 3D assets (/models/, /textures/, /basis/)
// and the Vite frontend SPA (/) onto mux.
func RegisterStaticRoutes(mux *http.ServeMux,publicDir,webDistDir string){publicHandler:=newPublicAssetHandler(publicDir)
mux.Handle("/models/",publicHandler)
mux.Handle("/textures/",publicHandler)
mux.Handle("/basis/",publicHandler)
mux.Handle("/",newWebDistHandler(webDistDir))}
func newPublicAssetHandler(publicDir string) http.Handler{if !dirExists(publicDir){return http.NotFoundHandler()}
fs:=noDirFS{root: http.Dir(publicDir)}
fileServer:=http.FileServer(fs)
return http.HandlerFunc(func(w http.ResponseWriter,r *http.Request){w.Header().Set("Access-Control-Allow-Origin","*")
if r.Method==http.MethodOptions{w.Header().Set("Access-Control-Allow-Methods","GET, HEAD, OPTIONS")
w.WriteHeader(http.StatusNoContent)
return}
cleanPath:=sanitizeURLPath(r.URL.Path)
var gzipSize int64
if f,info,ok:=openRegularFile(fs,cleanPath);ok{_=f.Close()
gzipSize=info.Size()
w.Header().Set("Cache-Control",immutableCacheControl)
w.Header().Set("ETag",buildETag(info))}
if shouldGzipAsset(cleanPath,gzipSize,r){gzw:=&gzipAssetResponseWriter{ResponseWriter: w}
defer gzw.Close()
fileServer.ServeHTTP(gzw,r)
return}
fileServer.ServeHTTP(w,r)})}
func shouldGzipAsset(cleanPath string,size int64,r *http.Request) bool{if r.Method!=http.MethodGet||size<=0||size>=maxGzipAssetSize{return false}
if r.Header.Get("Range")!=""{return false}
if !strings.Contains(r.Header.Get("Accept-Encoding"),"gzip"){return false}
ext:=strings.ToLower(path.Ext(cleanPath))
return ext==".glb"||ext==".wasm"}
type gzipAssetResponseWriter struct{http.ResponseWriter
gw *gzip.Writer
wroteHeader bool
bypass bool}
func (g *gzipAssetResponseWriter) WriteHeader(statusCode int){if g.wroteHeader{return}
g.wroteHeader=true
if statusCode!=http.StatusOK{g.bypass=true
g.ResponseWriter.WriteHeader(statusCode)
return}
g.Header().Del("Content-Length")
g.Header().Set("Content-Encoding","gzip")
g.Header().Add("Vary","Accept-Encoding")
g.ResponseWriter.WriteHeader(statusCode)}
func (g *gzipAssetResponseWriter) Write(p []byte) (int,error){if !g.wroteHeader{g.WriteHeader(http.StatusOK)}
if g.bypass{return g.ResponseWriter.Write(p)}
if g.gw==nil{g.gw=gzip.NewWriter(g.ResponseWriter)}
return g.gw.Write(p)}
func (g *gzipAssetResponseWriter) Close(){if g.gw!=nil{_=g.gw.Close()
g.gw=nil}}
func newWebDistHandler(webDistDir string) http.Handler{return http.HandlerFunc(func(w http.ResponseWriter,r *http.Request){cleanPath:=sanitizeURLPath(r.URL.Path)
if isReservedPrefix(cleanPath){http.NotFound(w,r)
return}
if !dirExists(webDistDir){writeDistNotBuiltJSON(w,webDistDir)
return}
distFS:=noDirFS{root: http.Dir(webDistDir)}
idxFile,idxInfo,hasIndex:=openRegularFile(distFS,"/index.html")
if !hasIndex{writeDistNotBuiltJSON(w,webDistDir)
return}
if cleanPath!="/"&&cleanPath!="/index.html"{if f,info,ok:=openRegularFile(distFS,cleanPath);ok{_=idxFile.Close()
cacheControl:="no-cache"
if strings.HasPrefix(cleanPath,"/assets/"){cacheControl=immutableCacheControl}
serveRegularFile(w,r,f,info,cacheControl)
return}}
serveRegularFile(w,r,idxFile,idxInfo,"no-cache")})}
func serveRegularFile(w http.ResponseWriter,r *http.Request,f http.File,info os.FileInfo,cacheControl string){defer f.Close()
w.Header().Set("Cache-Control",cacheControl)
w.Header().Set("ETag",buildETag(info))
http.ServeContent(w,r,info.Name(),info.ModTime(),f)}
func writeDistNotBuiltJSON(w http.ResponseWriter,webDistDir string){w.Header().Set("Content-Type","application/json; charset=utf-8")
w.Header().Set("Cache-Control","no-store")
w.Header().Set("Access-Control-Allow-Origin","*")
w.WriteHeader(http.StatusOK)
_=json.NewEncoder(w).Encode(map[string]string{"status": "not_built","message": "Frontend production build (WebDistDir) not found.","hint": "Run: cd client_v2/web && npm run build","webDistDir": webDistDir,"apiStatus": "/api/status","wsEndpoint": "/ws",})}
func sanitizeURLPath(raw string) string{normalized:=strings.ReplaceAll(raw,"\\","/")
if !strings.HasPrefix(normalized,"/"){normalized="/" + normalized}
return path.Clean(normalized)}
func isReservedPrefix(cleanPath string) bool{for _,p:=range []string{"/ws","/api","/models","/textures","/basis"}{if cleanPath==p||strings.HasPrefix(cleanPath,p+"/"){return true}}
return false}
func dirExists(dir string) bool{if dir==""{return false}
st,err:=os.Stat(dir)
return err==nil&&st.IsDir()}
func openRegularFile(fs http.FileSystem,cleanPath string) (http.File,os.FileInfo,bool){f,err:=fs.Open(cleanPath)
if err!=nil{return nil,nil,false}
info,err:=f.Stat()
if err!=nil||info.IsDir(){_=f.Close()
return nil,nil,false}
return f,info,true}
func buildETag(info os.FileInfo) string{return fmt.Sprintf(`"%x-%x"`,info.ModTime().UnixNano(),info.Size())}
```
### `internal/transport/static_test.go` | 5621B | 2026-12-04 00:21:46
```go
package transport
import ("encoding/json"
"net/http"
"net/http/httptest"
"os"
"path/filepath"
"strings"
"testing")
func setupStaticTestDirs(t *testing.T) (string,string){t.Helper()
tmp:=t.TempDir()
pubDir:=filepath.Join(tmp,"public")
distDir:=filepath.Join(tmp,"dist")
files:=map[string]string{filepath.Join(pubDir,"models","dino","trex.glb"): "glTF-binary-payload-0123456789",filepath.Join(pubDir,"textures","ground.ktx2"): "ktx2-payload",filepath.Join(pubDir,"basis","basis_transcoder.wasm"): "wasm-payload",filepath.Join(pubDir,"basis","basis_transcoder.js"): "console.log('basis');",filepath.Join(pubDir,"basis","helper.mjs"): "export const x = 1;",filepath.Join(distDir,"index.html"): "<!doctype html><html><body>Dino</body></html>",filepath.Join(distDir,"assets","index-hash123.js"): "console.log('app');",}
for p,content:=range files{if err:=os.MkdirAll(filepath.Dir(p),0o755);err!=nil{t.Fatal(err)}
if err:=os.WriteFile(p,[]byte(content),0o644);err!=nil{t.Fatal(err)}}
return pubDir,distDir}
func TestStaticPublicAssetsHeadersRangeAndDirBlock(t *testing.T){pubDir,distDir:=setupStaticTestDirs(t)
mux:=http.NewServeMux()
RegisterStaticRoutes(mux,pubDir,distDir)
cases:=[]struct{path string
wantCT string
wantImmutable bool}{{"/models/dino/trex.glb","model/gltf-binary",true},{"/textures/ground.ktx2","image/ktx2",true},{"/basis/basis_transcoder.wasm","application/wasm",true},{"/basis/basis_transcoder.js","application/javascript; charset=utf-8",true},{"/basis/helper.mjs","application/javascript; charset=utf-8",true},}
for _,tc:=range cases{req:=httptest.NewRequest(http.MethodGet,tc.path,nil)
rec:=httptest.NewRecorder()
mux.ServeHTTP(rec,req)
if rec.Code!=http.StatusOK{t.Fatalf("%s: expected 200, got %d",tc.path,rec.Code)}
if got:=rec.Header().Get("Content-Type");got!=tc.wantCT{t.Fatalf("%s: expected Content-Type %q, got %q",tc.path,tc.wantCT,got)}
if got:=rec.Header().Get("Cache-Control");tc.wantImmutable&&got!=immutableCacheControl{t.Fatalf("%s: expected Cache-Control %q, got %q",tc.path,immutableCacheControl,got)}
if got:=rec.Header().Get("Access-Control-Allow-Origin");got!="*"{t.Fatalf("%s: expected ACAO *, got %q",tc.path,got)}
if rec.Header().Get("ETag")==""{t.Fatalf("%s: expected non-empty ETag",tc.path)}}
// Range request test
rangeReq:=httptest.NewRequest(http.MethodGet,"/models/dino/trex.glb",nil)
rangeReq.Header.Set("Range","bytes=0-3")
rangeRec:=httptest.NewRecorder()
mux.ServeHTTP(rangeRec,rangeReq)
if rangeRec.Code!=http.StatusPartialContent||rangeRec.Body.String()!="glTF"{t.Fatalf("range failed: code=%d body=%q",rangeRec.Code,rangeRec.Body.String())}
// Block directory listing
for _,dirPath:=range []string{"/models/","/models/dino/","/textures/","/basis/"}{req:=httptest.NewRequest(http.MethodGet,dirPath,nil)
rec:=httptest.NewRecorder()
mux.ServeHTTP(rec,req)
if rec.Code==http.StatusOK||strings.Contains(rec.Body.String(),"trex.glb"){t.Fatalf("%s: expected directory listing blocked, got code=%d",dirPath,rec.Code)}}}
func TestStaticWebDistCacheSPAAndMissingDist(t *testing.T){pubDir,distDir:=setupStaticTestDirs(t)
mux:=http.NewServeMux()
mux.HandleFunc("/api/status",func(w http.ResponseWriter,r *http.Request){_,_=w.Write([]byte(`{"status":"ok"}`))})
RegisterStaticRoutes(mux,pubDir,distDir)
// Root index.html -> no-cache
rec:=httptest.NewRecorder()
mux.ServeHTTP(rec,httptest.NewRequest(http.MethodGet,"/",nil))
if rec.Code!=http.StatusOK||rec.Header().Get("Cache-Control")!="no-cache"{t.Fatalf("/: code=%d cache=%q",rec.Code,rec.Header().Get("Cache-Control"))}
// Hashed asset -> immutable
assetRec:=httptest.NewRecorder()
mux.ServeHTTP(assetRec,httptest.NewRequest(http.MethodGet,"/assets/index-hash123.js",nil))
if assetRec.Code!=http.StatusOK||assetRec.Header().Get("Cache-Control")!=immutableCacheControl{t.Fatalf("/assets: code=%d cache=%q",assetRec.Code,assetRec.Header().Get("Cache-Control"))}
// SPA fallback
spaRec:=httptest.NewRecorder()
mux.ServeHTTP(spaRec,httptest.NewRequest(http.MethodGet,"/lobby/room1",nil))
if spaRec.Code!=http.StatusOK||!strings.Contains(spaRec.Body.String(),"Dino"){t.Fatalf("SPA fallback failed: code=%d body=%q",spaRec.Code,spaRec.Body.String())}
// Reserved paths must not fallback to index.html
for _,p:=range []string{"/ws","/api/unknown","/models/missing.glb"}{rRec:=httptest.NewRecorder()
mux.ServeHTTP(rRec,httptest.NewRequest(http.MethodGet,p,nil))
if rRec.Code!=http.StatusNotFound{t.Fatalf("%s: expected 404, got %d",p,rRec.Code)}}
// Missing WebDistDir returns status JSON with npm run build hint
missingMux:=http.NewServeMux()
RegisterStaticRoutes(missingMux,pubDir,filepath.Join(t.TempDir(),"does-not-exist"))
mRec:=httptest.NewRecorder()
missingMux.ServeHTTP(mRec,httptest.NewRequest(http.MethodGet,"/",nil))
if mRec.Code!=http.StatusOK{t.Fatalf("missing dist expected 200 JSON, got %d",mRec.Code)}
var payload map[string]string
if err:=json.Unmarshal(mRec.Body.Bytes(),&payload);err!=nil{t.Fatalf("invalid JSON: %v",err)}
if !strings.Contains(payload["hint"],"npm run build"){t.Fatalf("expected npm run build hint, got %+v",payload)}}
```
### `internal/world/biome.go` | 5361B | 2026-12-11 22:54:00
```go
package world
import "math"
type BiomeId uint8
const (BiomePlains BiomeId=0
BiomePineForest BiomeId=1
BiomeSwamp BiomeId=2
BiomeDesert BiomeId=3
BiomeHighlands BiomeId=4)
type BiomeSample struct{ID BiomeId
Weights [4]float32 // [Grass/Plains, Forest/Mud, Sand/Desert, Rock/Highlands]
Color [3]float32}
type biomeEval struct{sample BiomeSample
continentalness float64
rawWeights [5]float64}
var biomePalette=[5][3]float32{{0.48,0.67,0.38}, // Plains
{0.32,0.52,0.33}, // PineForest
{0.33,0.43,0.27}, // Swamp
{0.82,0.71,0.46}, // Desert
{0.52,0.55,0.58}, // Highlands
}
func evaluateBiome(x,z float64,seed uint64) biomeEval{distOrigin:=math.Sqrt(x*x + z*z)
rawC:=Fbm2D(x*0.0012,z*0.0012,seed^0x243f6a8885a308d3,3,2.0,0.5)
t:=Fbm2D(x*0.00095+19.7,z*0.00095-13.3,seed^0x13198a2e03707344,3,2.0,0.5)
m:=Fbm2D(x*0.00105-29.1,z*0.00105+23.9,seed^0xa4093822299f31d0,3,2.0,0.5)
c:=rawC
if distOrigin < 200.0{originBlend:=1.0 - Smoothstep(45.0,200.0,distOrigin)
safeC:=Clamp(rawC,-0.06,0.14)
c=rawC* (1.0-originBlend) + safeC*originBlend}
sHigh:=Smoothstep(0.12,0.32,c) * 1.85
lowland:=1.0 - Smoothstep(0.14,0.34,c)
sSwamp:=(1.0 - Smoothstep(-0.02,0.16,c)) * Smoothstep(-0.04,0.16,m) * lowland * 1.35
sDesert:=Smoothstep(-0.02,0.18,t) * (1.0 - Smoothstep(-0.14,0.08,m)) * lowland * 1.35
sForest:=(1.0 - Smoothstep(0.02,0.24,t)) * Smoothstep(-0.12,0.12,m) * lowland * 1.25
tAbs:=t
if tAbs < 0.0{tAbs=-tAbs}
mAbs:=m
if mAbs < 0.0{mAbs=-mAbs}
sPlains:=(0.32 + 0.36* (1.0-Clamp01(tAbs*1.5))* (1.0-Clamp01(mAbs*1.5))) * lowland
raw:=[5]float64{sPlains * sPlains,sForest * sForest,sSwamp * sSwamp,sDesert * sDesert,sHigh * sHigh,}
sum:=raw[0] + raw[1] + raw[2] + raw[3] + raw[4]
var bw [5]float64
if sum<=1e-12{bw[0]=1.0} else{inv:=1.0 / sum
for i:=0;i < 5;i++{bw[i]=raw[i] * inv}}
bestIdx:=0
bestW:=bw[0]
for i:=1;i < 5;i++{if bw[i] > bestW{bestW=bw[i]
bestIdx=i}}
w0:=float32(bw[0] + 0.30*bw[1])
w1:=float32(0.70*bw[1] + bw[2])
w2:=float32(bw[3])
w3:=float32(bw[4])
wSum:=w0 + w1 + w2 + w3
if wSum > 0.0{invW:=1.0 / wSum
w0*=invW
w1*=invW
w2*=invW
w3*=invW} else{w0=1.0}
var col [3]float32
for i:=0;i < 5;i++{wi:=float32(bw[i])
col[0]+=biomePalette[i][0] * wi
col[1]+=biomePalette[i][1] * wi
col[2]+=biomePalette[i][2] * wi}
return biomeEval{sample: BiomeSample{ID: BiomeId(bestIdx),Weights: [4]float32{w0,w1,w2,w3},Color: col,},continentalness: c,rawWeights: bw,}}
func SampleBiomeSeeded(x,z float64,seed uint64) BiomeSample{return evaluateBiome(x,z,seed).sample}
// GetTerrainHeightSeeded sinh độ cao địa hình vô hạn đồng bộ tuyệt đối Go <-> Rust.
func GetTerrainHeightSeeded(x,z float64,seed uint64,waterLevel float64) float64{ev:=evaluateBiome(x,z,seed)
c:=ev.continentalness
bw:=ev.rawWeights
distOrigin:=math.Sqrt(x*x + z*z)
seaBlend:=1.0 - Smoothstep(-0.42,-0.10,c)
landRise:=Smoothstep(-0.14,0.25,c) * 7.5
highRise:=Smoothstep(0.18,0.55,c) * 20.0
contH:=0.9 - seaBlend*16.5 + landRise + highRise
rNoise:=Fbm2D(x*0.0016+7.1,z*0.0016-4.9,seed^0x517cc1b727220a95,2,2.0,0.5)
if rNoise < 0.0{rNoise=-rNoise}
riverFadeOrigin:=Smoothstep(45.0,90.0,distOrigin)
riverFactor:=(1.0 - Smoothstep(0.018,0.082,rNoise)) * (1.0 - Smoothstep(0.14,0.28,c)) * riverFadeOrigin
if riverFactor > 0.0{riverBed:=waterLevel - 4.5
if contH > riverBed{contH=contH* (1.0-riverFactor) + riverBed*riverFactor}}
detail:=Fbm2D(x*0.014,z*0.014,seed^0x9b05688c2b3e6c1f,3,2.0,0.5)
micro:=Noise2D(x*0.045,z*0.045,seed^0x1f83d9abfb41bd6b)
ridge:=Ridged2D(x*0.0085,z*0.0085,seed^0x5be0cd19137e2179,3,2.0,0.5)
relief:=bw[0]* (detail*1.6+micro*0.25) + bw[1]* (detail*4.8+ridge*3.2+micro*0.45) + bw[2]* (detail*1.35+micro*0.35) + bw[3]* (detail*3.8+ridge*4.5+micro*0.30) + bw[4]* (detail*6.0+ridge*24.0+micro*0.80)
swampWeight:=bw[2]
baseH:=contH* (1.0-swampWeight*0.60) + (waterLevel+0.15)*swampWeight*0.60
dampen:=0.50 + 0.50*Smoothstep(-2.0,0.5,baseH)
h:=baseH + relief*dampen* (1.0-riverFactor*0.75)
if distOrigin < 45.0{tSpawn:=Clamp01(distOrigin / 45.0)
sSpawn:=tSpawn * tSpawn * (3.0 - 2.0*tSpawn)
h=0.8* (1.0-sSpawn) + h*sSpawn}
return h}
func IsUnderWaterSeeded(x,z float64,seed uint64,waterLevel float64) bool{return GetTerrainHeightSeeded(x,z,seed,waterLevel) < waterLevel-0.05}
func IsNearWaterSeeded(x,z float64,seed uint64,waterLevel float64) bool{return GetTerrainHeightSeeded(x,z,seed,waterLevel) < waterLevel||GetTerrainHeightSeeded(x+5.0,z,seed,waterLevel) < waterLevel||GetTerrainHeightSeeded(x-5.0,z,seed,waterLevel) < waterLevel||GetTerrainHeightSeeded(x,z+5.0,seed,waterLevel) < waterLevel||GetTerrainHeightSeeded(x,z-5.0,seed,waterLevel) < waterLevel}
```
### `internal/world/chunk_props.go` | 10597B | 2026-12-11 22:54:00
```go
package world
import ("math"
"dino-server-v2/internal/domain")
const chunkSubGrid=8
type RockObstacle struct{X float64
Z float64
Radius float64
BaseY float64
TopY float64
GroundY float64
IsTree bool}
type chunkFootprint struct{hCenter float64
hMin float64
hMax float64}
var (spruceScales=[5]float64{0.95,1.45,2.25,3.20,4.25}
pineScales=[4]float64{3.2,5.8,9.4,13.0}
broadleafScales=[4]float64{3.2,4.6,6.2,8.2}
spruceTrunks=[3][3]float64{{0.0,0.0,0.38},{-0.48,3.145,0.30},{0.0,5.07,0.17},}
pineTrunks=[3][3]float64{{-0.956,-0.014,0.08},{0.044,-0.024,0.08},{1.039,-0.024,0.08},})
func sampleTerrainMesh4m(x,z float64,seed uint64,waterLevel,chunkSize float64) float64{cs:=chunkSize
if cs<=0{cs=64.0}
cell:=cs / 16.0
gx:=math.Floor(x / cell)
gz:=math.Floor(z / cell)
u:=x/cell - gx
v:=z/cell - gz
x0:=gx * cell
x1:=x0 + cell
z0:=gz * cell
z1:=z0 + cell
hD:=GetTerrainHeightSeeded(x1,z0,seed,waterLevel)
hB:=GetTerrainHeightSeeded(x0,z1,seed,waterLevel)
if u+v<=1.0{hA:=GetTerrainHeightSeeded(x0,z0,seed,waterLevel)
return hA + u* (hD-hA) + v* (hB-hA)}
hC:=GetTerrainHeightSeeded(x1,z1,seed,waterLevel)
return hC + (1.0-u)* (hB-hC) + (1.0-v)* (hD-hC)}
func validateAndAppendTreeTrunks(obstacles []RockObstacle,x,z,scale,maxY,maxSpread float64,isSwamp bool,cfg domain.WorldConfig,r2,r3,r4 uint64,trunks [3][3]float64,) []RockObstacle{yaw:=float64(float32(HashToFloat01(r2) * 2.0 * math.Pi))
pitch:=float64(float32(int(r3%5)-2) * 0.01)
roll:=float64(float32(int(r4%3)-1) * 0.01)
sY,cY:=math.Sincos(yaw)
sX,cX:=math.Sincos(pitch)
sZ,cZ:=math.Sincos(roll)
m0:=(cY*cZ + sY*sX*sZ) * scale
m2:=(-sY*cZ + cY*sX*sZ) * scale
m8:=(sY * cX) * scale
m10:=(cY * cX) * scale
waterClearance:=cfg.WaterLevel + 0.22
if isSwamp{waterClearance=cfg.WaterLevel + 0.05}
minAll:=math.Inf(1)
maxEff:=math.Inf(-1)
var trunkCoords [3][3]float64
for idx,t:=range trunks{tx:=x + t[0]*m0 + t[1]*m8
tz:=z + t[0]*m2 + t[1]*m10
hRaw:=GetTerrainHeightSeeded(tx,tz,cfg.WorldSeed,cfg.WaterLevel)
hMesh:=sampleTerrainMesh4m(tx,tz,cfg.WorldSeed,cfg.WaterLevel,cfg.ChunkSize)
hEff:=math.Min(hRaw,hMesh)
h1:=sampleTerrainMesh4m(tx-1.2,tz,cfg.WorldSeed,cfg.WaterLevel,cfg.ChunkSize)
h2:=sampleTerrainMesh4m(tx+1.2,tz,cfg.WorldSeed,cfg.WaterLevel,cfg.ChunkSize)
h3:=sampleTerrainMesh4m(tx,tz-1.2,cfg.WorldSeed,cfg.WaterLevel,cfg.ChunkSize)
h4:=sampleTerrainMesh4m(tx,tz+1.2,cfg.WorldSeed,cfg.WaterLevel,cfg.ChunkSize)
trunkMinH:=math.Min(hEff,math.Min(math.Min(h1,h2),math.Min(h3,h4)))
if trunkMinH < waterClearance||hEff > maxY{return obstacles}
if !isSwamp{if IsUnderWaterSeeded(tx-2.5,tz,cfg.WorldSeed,cfg.WaterLevel)||IsUnderWaterSeeded(tx+2.5,tz,cfg.WorldSeed,cfg.WaterLevel)||IsUnderWaterSeeded(tx,tz-2.5,cfg.WorldSeed,cfg.WaterLevel)||IsUnderWaterSeeded(tx,tz+2.5,cfg.WorldSeed,cfg.WaterLevel){return obstacles}}
if trunkMinH < minAll{minAll=trunkMinH}
if hEff > maxEff{maxEff=hEff}
r:=t[2] * scale
if r < 0.22{r=0.22}
trunkCoords[idx]=[3]float64{tx,tz,r}}
if maxEff-minAll > maxSpread{return obstacles}
for _,tc:=range trunkCoords{obstacles=append(obstacles,RockObstacle{X: tc[0],Z: tc[1],Radius: tc[2],BaseY: minAll,TopY: minAll + 25.0,GroundY: minAll,IsTree: true,})}
return obstacles}
func sampleChunkFootprint(x,z,r float64,seed uint64,waterLevel float64) chunkFootprint{if r < 0.6{r=0.6}
hc:=GetTerrainHeightSeeded(x,z,seed,waterLevel)
hl:=GetTerrainHeightSeeded(x-r,z,seed,waterLevel)
hr:=GetTerrainHeightSeeded(x+r,z,seed,waterLevel)
hd:=GetTerrainHeightSeeded(x,z-r,seed,waterLevel)
hu:=GetTerrainHeightSeeded(x,z+r,seed,waterLevel)
minH:=hc
if hl < minH{minH=hl}
if hr < minH{minH=hr}
if hd < minH{minH=hd}
if hu < minH{minH=hu}
maxH:=hc
if hl > maxH{maxH=hl}
if hr > maxH{maxH=hr}
if hd > maxH{maxH=hd}
if hu > maxH{maxH=hu}
return chunkFootprint{hCenter: hc,hMin: minH,hMax: maxH}}
func biomeBroadleafProb(b BiomeId) float64{switch b{case BiomePineForest:return 0.05
case BiomeSwamp:return 0.035
case BiomeDesert:return 0.0
case BiomeHighlands:return 0.025
default: // BiomePlains
return 0.06}}
func biomePropProbs(b BiomeId) (rockProb,spruceProb,pineProb float64){switch b{case BiomePineForest:return 0.07,0.16,0.12
case BiomeSwamp:return 0.03,0.04,0.06
case BiomeDesert:return 0.17,0.00,0.008
case BiomeHighlands:return 0.21,0.05,0.03
default: // BiomePlains
return 0.05,0.03,0.02}}
// GenerateChunkObstacles sinh vật cản đá & cây xác định 100% cho chunk (cx, cz), khớp tuyệt đối với Rust WASM.
func GenerateChunkObstacles(cx,cz int64,cfg domain.WorldConfig) []RockObstacle{chunkSize:=cfg.ChunkSize
if chunkSize<=0{chunkSize=64.0}
cellSize:=chunkSize / float64(chunkSubGrid)
originX:=float64(cx) * chunkSize
originZ:=float64(cz) * chunkSize
chunkSeed:=Hash2D(cx,cz,cfg.WorldSeed)
obstacles:=make([]RockObstacle,0,16)
for gz:=0;gz < chunkSubGrid;gz++{for gx:=0;gx < chunkSubGrid;gx++{cellSeed:=Hash2D(int64(gx),int64(gz),chunkSeed)
jx:=HashToFloat01(SplitMix64(cellSeed ^ 0x1111111111111111))
jz:=HashToFloat01(SplitMix64(cellSeed ^ 0x2222222222222222))
x:=originX + (float64(gx)+0.12+jx*0.76)*cellSize
z:=originZ + (float64(gz)+0.12+jz*0.76)*cellSize
// Giữ vùng lõi spawn 16m quanh (0,0) thông thoáng
if x*x+z*z < 16.0*16.0{continue}
biome:=SampleBiomeSeeded(x,z,cfg.WorldSeed)
rockProb,spruceProb,pineProb:=biomePropProbs(biome.ID)
roleRoll:=HashToFloat01(SplitMix64(cellSeed ^ 0x3333333333333333))
r1:=SplitMix64(cellSeed ^ 0x4444444444444444)
r2:=SplitMix64(cellSeed ^ 0x5555555555555555)
r3:=SplitMix64(cellSeed ^ 0x6666666666666666)
r4:=SplitMix64(cellSeed ^ 0x7777777777777777)
if roleRoll < rockProb{maxY:=24.0
sizeBoost:=1.0
if biome.ID==BiomeDesert{sizeBoost=1.25} else if biome.ID==BiomeHighlands{maxY=36.0
sizeBoost=1.18}
hCenter:=GetTerrainHeightSeeded(x,z,cfg.WorldSeed,cfg.WaterLevel)
if hCenter < cfg.WaterLevel-0.10||hCenter > maxY{continue}
rx:=(1.15 + HashToFloat01(r1)*2.15) * sizeBoost
ry:=(0.75 + HashToFloat01(r2)*2.25) * sizeBoost
rz:=(1.15 + HashToFloat01(r3)*2.20) * sizeBoost
maxXZ:=rx
if rz > maxXZ{maxXZ=rz}
fp:=sampleChunkFootprint(x,z,maxXZ*0.65,cfg.WorldSeed,cfg.WaterLevel)
if fp.hMax-fp.hMin > ry*0.55+0.25{continue}
baseY:=fp.hMin
if fp.hCenter-ry*0.32 > baseY{baseY=fp.hCenter - ry*0.32}
baseY-=ry * 0.12
topY:=baseY + ry
if topY-fp.hCenter < 0.35{continue}
obstacles=append(obstacles,RockObstacle{X: x,Z: z,Radius: maxXZ * 0.86,BaseY: baseY,TopY: topY,GroundY: fp.hCenter,IsTree: false,})
continue}
if roleRoll < rockProb+spruceProb{if biome.ID==BiomeSwamp{if IsUnderWaterSeeded(x,z,cfg.WorldSeed,cfg.WaterLevel){continue}} else if IsNearWaterSeeded(x,z,cfg.WorldSeed,cfg.WaterLevel){continue}
s:=spruceScales[int(r1%5)]
fp:=sampleChunkFootprint(x,z,s*0.6,cfg.WorldSeed,cfg.WaterLevel)
maxY:=23.0
if biome.ID==BiomeHighlands{maxY=18.0}
if fp.hCenter < cfg.WaterLevel+0.15||fp.hCenter > maxY{continue}
if fp.hMax-fp.hMin > 2.8+s*0.15{continue}
obstacles=validateAndAppendTreeTrunks(obstacles,x,z,s,maxY,0.85,biome.ID==BiomeSwamp,cfg,r2,r3,r4,spruceTrunks,)
continue}
if roleRoll < rockProb+spruceProb+pineProb{if biome.ID==BiomeSwamp{if IsUnderWaterSeeded(x,z,cfg.WorldSeed,cfg.WaterLevel){continue}} else if IsNearWaterSeeded(x,z,cfg.WorldSeed,cfg.WaterLevel){continue}
s:=pineScales[int(r1%4)]
fp:=sampleChunkFootprint(x,z,s*0.18,cfg.WorldSeed,cfg.WaterLevel)
maxY:=22.0
if biome.ID==BiomeHighlands{maxY=17.5}
if fp.hCenter < cfg.WaterLevel+0.15||fp.hCenter > maxY{continue}
if fp.hMax-fp.hMin > 2.6+s*0.05{continue}
obstacles=validateAndAppendTreeTrunks(obstacles,x,z,s,maxY,0.65,biome.ID==BiomeSwamp,cfg,r2,r3,r4,pineTrunks,)
continue}
broadleafProb:=biomeBroadleafProb(biome.ID)
if broadleafProb > 0&&roleRoll < rockProb+spruceProb+pineProb+broadleafProb{s:=broadleafScales[int(r1%4)]
minClearance:=cfg.WaterLevel + 0.28
if biome.ID==BiomeSwamp{minClearance=cfg.WaterLevel + 0.10}
maxY:=22.0
if biome.ID==BiomeHighlands{maxY=17.5}
h0:=GetTerrainHeightSeeded(x,z,cfg.WorldSeed,cfg.WaterLevel)
h1:=GetTerrainHeightSeeded(x-1.2,z,cfg.WorldSeed,cfg.WaterLevel)
h2:=GetTerrainHeightSeeded(x+1.2,z,cfg.WorldSeed,cfg.WaterLevel)
h3:=GetTerrainHeightSeeded(x,z-1.2,cfg.WorldSeed,cfg.WaterLevel)
h4:=GetTerrainHeightSeeded(x,z+1.2,cfg.WorldSeed,cfg.WaterLevel)
hMin:=math.Min(h0,math.Min(math.Min(h1,h2),math.Min(h3,h4)))
hMax:=math.Max(h0,math.Max(math.Max(h1,h2),math.Max(h3,h4)))
if hMin < minClearance||h0 > maxY||hMax-hMin > 1.45{continue}
radius:=math.Max(0.28,0.095*s)
obstacles=append(obstacles,RockObstacle{X: x,Z: z,Radius: radius,BaseY: hMin,TopY: hMin + 15.0,GroundY: hMin,IsTree: true,})}}}
return obstacles}
```
### `internal/world/noise.go` | 3779B | 2026-12-04 01:16:18
```go
package world
import "math"
const invTwoPow53=1.0 / 9007199254740992.0
const sqrt2=1.4142135623730951
// Bảng 16 vector gradient đơn vị cố định (float64) để đảm bảo đồng bộ tuyệt đối 100% giữa Go và Rust.
var grad2Table=[16][2]float64{{1.0,0.0},{0.9238795325112867,0.3826834323650898},{0.7071067811865476,0.7071067811865476},{0.3826834323650898,0.9238795325112867},{0.0,1.0},{-0.3826834323650898,0.9238795323650897},{-0.7071067811865476,0.7071067811865476},{-0.9238795325112867,0.3826834323650898},{-1.0,0.0},{-0.9238795325112867,-0.3826834323650898},{-0.7071067811865476,-0.7071067811865476},{-0.3826834323650898,-0.9238795323650897},{0.0,-1.0},{0.3826834323650898,-0.9238795323650897},{0.7071067811865476,-0.7071067811865476},{0.9238795325112867,-0.3826834323650898},}
func Clamp(v,minV,maxV float64) float64{if v < minV{return minV}
if v > maxV{return maxV}
return v}
func Clamp01(v float64) float64{return Clamp(v,0.0,1.0)}
func Smoothstep(edge0,edge1,x float64) float64{if edge1<=edge0{if x < edge0{return 0.0}
return 1.0}
t:=Clamp01((x - edge0) / (edge1 - edge0))
return t * t * (3.0 - 2.0*t)}
// SplitMix64 trộn bit xác định chuẩn 64-bit giống hệt Rust.
func SplitMix64(z uint64) uint64{z=(z ^ (z > > 30)) * 0xbf58476d1ce4e5b9
z=(z ^ (z > > 27)) * 0x94d049bb133111eb
return z ^ (z > > 31)}
// Hash2D băm tọa độ nguyên (cả âm và dương lớn) + seed thành uint64 xác định.
func Hash2D(ix,iz int64,seed uint64) uint64{h:=seed ^ 0x9e3779b97f4a7c15
h=SplitMix64(h ^ uint64(ix)*0x9e3779b97f4a7c15)
h=SplitMix64(h ^ uint64(iz)*0xc2b2ae3d27d4eb4f)
return SplitMix64(h)}
func HashToFloat01(h uint64) float64{return float64(h> >11) * invTwoPow53}
func Hash2DFloat01(ix,iz int64,seed uint64) float64{return HashToFloat01(Hash2D(ix,iz,seed))}
func gradDot(ix,iz int64,dx,dz float64,seed uint64) float64{g:=grad2Table[Hash2D(ix,iz,seed)&15]
return g[0]*dx + g[1]*dz}
// Noise2D tính Gradient Noise 2D nội suy Quintic chuẩn IEEE-754.
func Noise2D(x,z float64,seed uint64) float64{fx:=math.Floor(x)
fz:=math.Floor(z)
ix:=int64(fx)
iz:=int64(fz)
tx:=x - fx
tz:=z - fz
u:=tx * tx * tx * (tx* (tx*6.0-15.0) + 10.0)
v:=tz * tz * tz * (tz* (tz*6.0-15.0) + 10.0)
n00:=gradDot(ix,iz,tx,tz,seed)
n10:=gradDot(ix+1,iz,tx-1.0,tz,seed)
n01:=gradDot(ix,iz+1,tx,tz-1.0,seed)
n11:=gradDot(ix+1,iz+1,tx-1.0,tz-1.0,seed)
nx0:=n00 + u* (n10-n00)
nx1:=n01 + u* (n11-n01)
return (nx0 + v* (nx1-nx0)) * sqrt2}
// Fbm2D tính Fractal Brownian Motion chuẩn hóa trong [-1, 1].
func Fbm2D(x,z float64,seed uint64,octaves int,lacunarity,gain float64) float64{sum:=0.0
amp:=1.0
freq:=1.0
norm:=0.0
for i:=0;i < octaves;i++{octSeed:=seed + uint64(i)*0x9e3779b97f4a7c15
sum+=Noise2D(x*freq,z*freq,octSeed) * amp
norm+=amp
amp*=gain
freq*=lacunarity}
if norm<=0.0{return 0.0}
return sum / norm}
// Ridged2D tính Ridged Multifractal Noise tạo sống núi sắc nét trong [0, 1].
func Ridged2D(x,z float64,seed uint64,octaves int,lacunarity,gain float64) float64{sum:=0.0
amp:=0.5
freq:=1.0
weight:=1.0
norm:=0.0
for i:=0;i < octaves;i++{octSeed:=seed + uint64(i)*0xbf58476d1ce4e5b9
n:=Noise2D(x*freq,z*freq,octSeed)
if n < 0.0{n=-n}
signal:=1.0 - n
if signal < 0.0{signal=0.0}
signal=signal * signal * weight
weight=Clamp01(signal * 1.8)
sum+=signal * amp
norm+=amp
amp*=gain
freq*=lacunarity}
if norm<=0.0{return 0.0}
return Clamp01(sum / norm)}
```
### `internal/world/obstacles.go` | 4202B | 2026-12-12 14:55:59
```go
package world
import ("container/list"
"math"
"sync"
"sync/atomic")
const defaultChunkCacheCap=512
type ChunkCoord struct{CX int64
CZ int64}
type chunkCacheEntry struct{key ChunkCoord
obstacles []RockObstacle}
type chunkLRUCache struct{mu sync.RWMutex
cap int
items map[ChunkCoord]*list.Element
order *list.List
hits atomic.Uint64}
func newChunkLRUCache(capacity int) *chunkLRUCache{if capacity < 1{capacity=defaultChunkCacheCap}
return &chunkLRUCache{cap: capacity,items: make(map[ChunkCoord]*list.Element,capacity),order: list.New(),}}
func (c *chunkLRUCache) len() int{c.mu.RLock()
defer c.mu.RUnlock()
return len(c.items)}
func (c *chunkLRUCache) getOrBuild(key ChunkCoord,buildFn func() []RockObstacle) []RockObstacle{c.mu.RLock()
if elem,ok:=c.items[key];ok{obs:=elem.Value.(*chunkCacheEntry).obstacles
needPromote:=len(c.items)>=(c.cap*3)/4&&elem!=c.order.Front()&&(c.hits.Add(1)&31)==0
c.mu.RUnlock()
if !needPromote{return obs}
c.mu.Lock()
if elem2,ok2:=c.items[key];ok2{c.order.MoveToFront(elem2)
obs=elem2.Value.(*chunkCacheEntry).obstacles
c.mu.Unlock()
return obs}
c.mu.Unlock()} else{c.mu.RUnlock()}
built:=buildFn()
c.mu.Lock()
defer c.mu.Unlock()
if elem,ok:=c.items[key];ok{c.order.MoveToFront(elem)
return elem.Value.(*chunkCacheEntry).obstacles}
entry:=&chunkCacheEntry{key: key,obstacles: built}
elem:=c.order.PushFront(entry)
c.items[key]=elem
if c.order.Len() > c.cap{tail:=c.order.Back()
if tail!=nil{evicted:=c.order.Remove(tail).(*chunkCacheEntry)
delete(c.items,evicted.key)}}
return built}
func (w *World) getChunkObstacles(cx,cz int64) []RockObstacle{key:=ChunkCoord{CX: cx,CZ: cz}
return w.chunkCache.getOrBuild(key,func() []RockObstacle{return GenerateChunkObstacles(cx,cz,w.Cfg)})}
func (w *World) ResolveObstacleCollision(x,z,entityRadius float64) (float64,float64){rx,rz,_:=w.ResolveObstacleCollision3D(x,z,entityRadius,0.0)
return rx,rz}
// ResolveObstacleCollision3D tra cứu tối đa 3x3 chunk từ LRU cache và hỗ trợ bước lên vòm đá <= stepHeight.
func (w *World) ResolveObstacleCollision3D(x,z,entityRadius,stepHeight float64) (float64,float64,float64){limit:=w.worldClampLimit()
cs:=w.chunkSize()
cx:=int64(math.Floor(x / cs))
cz:=int64(math.Floor(z / cs))
baseGround:=w.GetEntityGroundHeight(x,z)
supportY:=math.Inf(-1)
var grid [9][]RockObstacle
idx:=0
for dz:=int64(-1);dz<=1;dz++{for dx:=int64(-1);dx<=1;dx++{grid[idx]=w.getChunkObstacles(cx+dx,cz+dz)
idx++}}
for pass:=0;pass < 3;pass++{for _,obstacles:=range grid{for i:=range obstacles{rock:=&obstacles[i]
if rock.IsTree&&rock.Radius<=0.55&&rock.Radius < entityRadius*0.55{continue}
odx:=x - rock.X
odz:=z - rock.Z
distSq:=odx*odx + odz*odz
if !rock.IsTree&&stepHeight > 0{protrusion:=math.Max(0.0,rock.TopY-math.Max(baseGround,rock.GroundY))
if protrusion<=stepHeight{if pass==0{walkR:=rock.Radius + entityRadius*0.35
walkRSq:=walkR * walkR
if distSq < walkRSq{t:=clamp(1.0-distSq/walkRSq,0.0,1.0)
rockH:=math.Max(0.0,rock.TopY-rock.BaseY)
surfaceY:=rock.BaseY + rockH*math.Sqrt(t)
if surfaceY > supportY{supportY=surfaceY}}}
continue}}
minDist:=rock.Radius + entityRadius
if distSq < minDist*minDist{if distSq < 0.000001{x+=minDist} else{dist:=math.Sqrt(distSq)
push:=minDist - dist
x+=(odx / dist) * push
z+=(odz / dist) * push}}}}}
rx:=clamp(x,-limit,limit)
rz:=clamp(z,-limit,limit)
finalY:=math.Max(w.GetEntityGroundHeight(rx,rz),supportY)
return rx,rz,finalY}
```
### `internal/world/spawner.go` | 6519B | 2026-12-04 15:09:10
```go
package world
import ("fmt"
"math"
"math/rand"
"time"
"dino-server-v2/internal/domain")
const (dynPlantLocalRadius=160.0
dynPlantLocalRadiusSq=dynPlantLocalRadius * dynPlantLocalRadius
dynPlantSpawnMinR=40.0
dynPlantSpawnMaxR=150.0
dynPlantDespawnRadius=240.0
dynPlantDespawnRadiusSq=dynPlantDespawnRadius * dynPlantDespawnRadius
dynPlantMaxServer=120
dynPlantMaxHeight=18.0
dynPlantMinSpacingSq=6.0 * 6.0)
func (w *World) CreateInitialPlants() map[string]*domain.WorldFood{if w.Cfg.InfiniteWorld{return make(map[string]*domain.WorldFood)}
count:=w.Cfg.InitialPlantCount
if count<=0{count=24}
foods:=make(map[string]*domain.WorldFood,count)
for i:=0;i < count;i++{angle:=float64(i) * 2.3999632
dist:=35.0 + math.Mod(float64(i)*31.7,310.0)
x:=math.Cos(angle) * dist
z:=math.Sin(angle) * dist
if w.IsNearWater(x,z)||w.GetTerrainHeight(x,z) > 20.0{x=math.Cos(angle) * 48.0
z=math.Sin(angle) * 48.0}
id:=fmt.Sprintf("plant-%d",i+1)
foods[id]=&domain.WorldFood{ID: id,Type: "plant",X: math.Round(x*100) / 100,Z: math.Round(z*100) / 100,Amount: 100,MaxAmount: 100,ExpiresAt: 0,}}
return foods}
func (w *World) CreateCarcass(targetID string,x,z float64,now time.Time) *domain.WorldFood{return &domain.WorldFood{ID: fmt.Sprintf("meat-%d-%s",now.UnixNano(),targetID),Type: "meat",X: math.Round(x*100) / 100,Z: math.Round(z*100) / 100,Amount: 100,MaxAmount: 100,ExpiresAt: now.Add(120 * time.Second).Unix(),}}
func (w *World) PickSafeRespawn(minR,maxR,entityRadius float64) (float64,float64,float64){return w.PickSafeRespawnAround(0.0,0.0,minR,maxR,entityRadius)}
func (w *World) PickSafeRespawnAround(anchorX,anchorZ,minR,maxR,entityRadius float64) (float64,float64,float64){if math.IsNaN(anchorX)||math.IsInf(anchorX,0)||math.IsNaN(anchorZ)||math.IsInf(anchorZ,0){anchorX,anchorZ=0.0,0.0}
span:=maxR - minR
if span<=0{span=85.0}
for attempt:=0;attempt < 24;attempt++{angle:=rand.Float64() * 2 * math.Pi
r:=minR + rand.Float64()*span
rx,rz:=w.ResolveObstacleCollision(anchorX+math.Cos(angle)*r,anchorZ+math.Sin(angle)*r,entityRadius)
if w.IsUnderWater(rx,rz)||w.GetTerrainHeight(rx,rz)>=22.0{continue}
if attempt < 14&&w.IsNearWater(rx,rz){continue}
return rx,w.GetEntityGroundHeight(rx,rz),rz}
if anchorX!=0.0||anchorZ!=0.0{return w.PickSafeRespawnAround(0.0,0.0,minR,maxR,entityRadius)}
rx,rz:=w.ResolveObstacleCollision(0.0,0.0,entityRadius)
return rx,w.GetEntityGroundHeight(rx,rz),rz}
// MaintainDynamicPlants sinh bụi quả quanh người chơi sống và dọn bụi quả vượt quá 240m.
func (w *World) MaintainDynamicPlants(foods map[string]*domain.WorldFood,humans []*domain.Entity,livingHumans []*domain.Entity,plantSeq *uint64,) bool{if !w.Cfg.InfiniteWorld{return false}
dirty:=false
totalPlants:=0
for id,f:=range foods{if f.Type!="plant"{continue}
keep:=false
for _,h:=range humans{dx:=f.X - h.X
dz:=f.Z - h.Z
if dx*dx+dz*dz<=dynPlantDespawnRadiusSq{keep=true
break}}
if !keep{delete(foods,id)
dirty=true
continue}
totalPlants++}
if len(livingHumans)==0||totalPlants>=dynPlantMaxServer{return dirty}
for _,h:=range livingHumans{if totalPlants>=dynPlantMaxServer{break}
target:=plantTargetForBiome(w.SampleBiome(h.X,h.Z).ID)
nearCount:=countPlantsNear(foods,h.X,h.Z,dynPlantLocalRadiusSq)
for nearCount < target&&totalPlants < dynPlantMaxServer{plant:=w.trySpawnDynamicPlantAround(h.X,h.Z,foods,plantSeq)
if plant==nil{break}
foods[plant.ID]=plant
nearCount++
totalPlants++
dirty=true}}
return dirty}
func plantTargetForBiome(b BiomeId) int{switch b{case BiomeDesert,BiomeHighlands:return 10
default:return 14}}
func biomePlantAcceptChance(b BiomeId) float64{switch b{case BiomePlains,BiomePineForest,BiomeSwamp:return 1.0
case BiomeHighlands:return 0.40
case BiomeDesert:return 0.25
default:return 0.80}}
func countPlantsNear(foods map[string]*domain.WorldFood,x,z,radiusSq float64) int{count:=0
for _,f:=range foods{if f.Type!="plant"{continue}
dx:=f.X - x
dz:=f.Z - z
if dx*dx+dz*dz<=radiusSq{count++}}
return count}
func hasNearbyFood(foods map[string]*domain.WorldFood,x,z,minSq float64) bool{for _,f:=range foods{dx:=f.X - x
dz:=f.Z - z
if dx*dx+dz*dz < minSq{return true}}
return false}
func (w *World) trySpawnDynamicPlantAround(px,pz float64,foods map[string]*domain.WorldFood,plantSeq *uint64,) *domain.WorldFood{var fallbackX,fallbackZ float64
hasFallback:=false
for attempt:=0;attempt < 10;attempt++{angle:=rand.Float64() * 2 * math.Pi
r:=dynPlantSpawnMinR + rand.Float64()* (dynPlantSpawnMaxR-dynPlantSpawnMinR)
cx:=px + math.Cos(angle)*r
cz:=pz + math.Sin(angle)*r
if w.IsUnderWater(cx,cz)||w.GetTerrainHeight(cx,cz)>=dynPlantMaxHeight{continue}
rx,rz:=w.ResolveObstacleCollision(cx,cz,1.0)
if w.IsUnderWater(rx,rz)||w.GetTerrainHeight(rx,rz)>=dynPlantMaxHeight{continue}
if hasNearbyFood(foods,rx,rz,dynPlantMinSpacingSq){continue}
prob:=biomePlantAcceptChance(w.SampleBiome(rx,rz).ID)
if rand.Float64()<=prob{return createDynamicPlant(rx,rz,plantSeq)}
if !hasFallback{fallbackX,fallbackZ=rx,rz
hasFallback=true}}
if hasFallback{return createDynamicPlant(fallbackX,fallbackZ,plantSeq)}
return nil}
func createDynamicPlant(x,z float64,plantSeq *uint64) *domain.WorldFood{*plantSeq++
return &domain.WorldFood{ID: fmt.Sprintf("plant-dyn-%d",*plantSeq),Type: "plant",X: math.Round(x*100) / 100,Z: math.Round(z*100) / 100,Amount: 100,MaxAmount: 100,ExpiresAt: 0,}}
```
### `internal/world/spawner_test.go` | 1672B | 2026-12-04 15:09:10
```go
package world
import ("math"
"testing"
"dino-server-v2/internal/domain")
func TestMaintainDynamicPlantsAndSafeRespawnAround(t *testing.T){cfg:=testWorldConfig()
w:=NewWorld(cfg)
if initFoods:=w.CreateInitialPlants();len(initFoods)!=0{t.Fatalf("expected 0 static initial plants in InfiniteWorld, got %d",len(initFoods))}
human:=&domain.Entity{ID: "p1",IsAI: false,X: 0,Z: 0}
foods:=map[string]*domain.WorldFood{"plant-far":{ID: "plant-far",Type: "plant",X: 350,Z: 0,Amount: 100,MaxAmount: 100},"meat-keep":{ID: "meat-keep",Type: "meat",X: 350,Z: 0,Amount: 100,MaxAmount: 100},}
var seq uint64
dirty:=w.MaintainDynamicPlants(foods,[]*domain.Entity{human},[]*domain.Entity{human},&seq)
if !dirty{t.Fatal("expected dirty=true after pruning far plant and spawning near plants")}
if _,ok:=foods["plant-far"];ok{t.Fatal("expected plant >240m from all players to be removed")}
if _,ok:=foods["meat-keep"];!ok{t.Fatal("expected meat carcass not to be pruned by plant distance cleanup")}
plantCount:=0
for _,f:=range foods{if f.Type=="plant"{plantCount++
d:=math.Hypot(f.X-human.X,f.Z-human.Z)
if d > dynPlantDespawnRadius{t.Fatalf("plant %s spawned unexpectedly far: %.1fm",f.ID,d)}}}
if plantCount < 10||plantCount > 14{t.Fatalf("expected 10..14 nearby plants, got %d",plantCount)}
rx,ry,rz:=w.PickSafeRespawnAround(0,0,45.0,130.0,1.5)
if w.IsUnderWater(rx,rz)||ry>=22.0{t.Fatalf("expected safe dry respawn point, got (%.2f, %.2f, %.2f)",rx,ry,rz)}}
```
### `internal/world/terrain.go` | 1929B | 2026-12-04 01:18:30
```go
package world
import ("math"
"dino-server-v2/internal/domain")
const infiniteWorldClamp=1_000_000.0
type World struct{Cfg domain.WorldConfig
chunkCache *chunkLRUCache}
func NewWorld(cfg domain.WorldConfig) *World{if cfg.ChunkSize<=0{cfg.ChunkSize=64.0}
if cfg.WorldSeed==0{cfg.WorldSeed=20261130}
return &World{Cfg: cfg,chunkCache: newChunkLRUCache(defaultChunkCacheCap),}}
func (w *World) WorldSeed() uint64{return w.Cfg.WorldSeed}
func (w *World) chunkSize() float64{if w.Cfg.ChunkSize > 0{return w.Cfg.ChunkSize}
return 64.0}
func (w *World) worldClampLimit() float64{if w.Cfg.InfiniteWorld{return infiniteWorldClamp}
if w.Cfg.IslandLimit > 0{return w.Cfg.IslandLimit}
return 450.0}
func clamp(v,minV,maxV float64) float64{return Clamp(v,minV,maxV)}
func (w *World) GetTerrainHeight(x,z float64) float64{return GetTerrainHeightSeeded(x,z,w.Cfg.WorldSeed,w.Cfg.WaterLevel)}
// GetMeshTerrainHeight giữ tương thích API cũ, chuyển tiếp trực tiếp sang lõi địa hình Noise.
func (w *World) GetMeshTerrainHeight(x,z float64) float64{return w.GetTerrainHeight(x,z)}
func (w *World) SampleBiome(x,z float64) BiomeSample{return SampleBiomeSeeded(x,z,w.Cfg.WorldSeed)}
func (w *World) IsUnderWater(x,z float64) bool{return IsUnderWaterSeeded(x,z,w.Cfg.WorldSeed,w.Cfg.WaterLevel)}
func (w *World) IsInsideLake(x,z float64) bool{return w.IsUnderWater(x,z)}
func (w *World) IsNearWater(x,z float64) bool{return IsNearWaterSeeded(x,z,w.Cfg.WorldSeed,w.Cfg.WaterLevel)}
// GetEntityGroundHeight tính trực tiếp từ GetTerrainHeight và kẹp đáy nước ở waterLevel - 0.85.
func (w *World) GetEntityGroundHeight(x,z float64) float64{h:=w.GetTerrainHeight(x,z)
if h < w.Cfg.WaterLevel{return math.Max(w.Cfg.WaterLevel-0.85,h)}
return h}
```
### `internal/world/world_test.go` | 3935B | 2026-12-11 22:54:00
```go
package world
import ("fmt"
"math"
"sync"
"testing"
"dino-server-v2/internal/domain")
func testWorldConfig() domain.WorldConfig{return domain.WorldConfig{WorldSeed: 20261130,ChunkSize: 64.0,InfiniteWorld: true,WaterLevel: -0.35,IslandLimit: 450.0,}}
func TestTerrainHeight5SyncPoints(t *testing.T){w:=NewWorld(testWorldConfig())
points:=[][2]float64{{0,0},{123.4,-567.8},{-4096.2,8192.5},{50000,-50000},{64,64},}
if h0:=w.GetTerrainHeight(0,0);math.Abs(h0-0.8) > 1e-12{t.Fatalf("expected spawn height (0,0) = 0.8, got %.15f",h0)}
for _,pt:=range points{h:=w.GetTerrainHeight(pt[0],pt[1])
b:=w.SampleBiome(pt[0],pt[1])
if math.IsNaN(h)||math.IsInf(h,0){t.Fatalf("invalid height at (%.1f, %.1f): %v",pt[0],pt[1],h)}
wSum:=b.Weights[0] + b.Weights[1] + b.Weights[2] + b.Weights[3]
if math.Abs(float64(wSum)-1.0) > 1e-4{t.Fatalf("biome weights sum != 1 at (%.1f, %.1f): %v",pt[0],pt[1],b.Weights)}
t.Logf("POINT (%.1f, %.1f) => height=%.15f biome=%d weights=%v",pt[0],pt[1],h,b.ID,b.Weights)}}
func TestInfiniteCollisionAndLRUCache(t *testing.T){w:=NewWorld(testWorldConfig())
rx,rz,ry:=w.ResolveObstacleCollision3D(50000.0,-50000.0,1.2,0.9)
if math.Abs(rx-50000.0) > 25.0||math.Abs(rz+50000.0) > 25.0{t.Fatalf("expected infinite world position near (50000,-50000), got (%.2f, %.2f)",rx,rz)}
if math.IsNaN(ry)||math.IsInf(ry,0){t.Fatalf("invalid resolved Y at infinite coords: %v",ry)}
// Tạo > 512 chunk để kiểm chứng LRU không vượt trần 512
var wg sync.WaitGroup
for g:=0;g < 4;g++{wg.Add(1)
go func(worker int){defer wg.Done()
for i:=0;i < 160;i++{cx:=float64(worker*200+i) * 64.0
cz:=float64(i) * 64.0
_,_,_=w.ResolveObstacleCollision3D(cx,cz,1.0,0.5)}}(g)}
wg.Wait()
if got:=w.chunkCache.len();got > defaultChunkCacheCap{t.Fatalf("expected LRU cache len <= %d, got %d",defaultChunkCacheCap,got)}
obsA:=GenerateChunkObstacles(3,-4,w.Cfg)
obsB:=GenerateChunkObstacles(3,-4,w.Cfg)
if len(obsA)!=len(obsB){t.Fatalf("chunk props non-deterministic: %d != %d",len(obsA),len(obsB))}
for i:=range obsA{if obsA[i]!=obsB[i]{t.Fatalf("obstacle %d mismatch: %+v != %+v",i,obsA[i],obsB[i])}}
_=fmt.Sprintf("verified %d deterministic obstacles",len(obsA))}
func TestTreeTrunksBlockCollision(t *testing.T){w:=NewWorld(testWorldConfig())
const entityR=0.85
var checked,verified int
for cx:=int64(-4);cx<=4;cx++{for cz:=int64(-4);cz<=4;cz++{for _,obs:=range GenerateChunkObstacles(cx,cz,w.Cfg){if !obs.IsTree{continue}
if obs.Radius<=0.55&&obs.Radius < entityR*0.55{continue}
checked++
minDist:=obs.Radius + entityR
for k:=0;k < 8;k++{ang:=float64(k) * math.Pi / 4.0
dx,dz:=math.Cos(ang),math.Sin(ang)
outsideX:=obs.X + dx* (minDist+0.4)
outsideZ:=obs.Z + dz* (minDist+0.4)
ox,oz,_:=w.ResolveObstacleCollision3D(outsideX,outsideZ,entityR,1.15)
if math.Hypot(ox-outsideX,oz-outsideZ) > 0.05{continue}
intoX:=obs.X + dx* (minDist*0.4)
intoZ:=obs.Z + dz* (minDist*0.4)
rx,rz,_:=w.ResolveObstacleCollision3D(intoX,intoZ,entityR,1.15)
dist:=math.Hypot(rx-obs.X,rz-obs.Z)
if dist < minDist-0.01{t.Fatalf("entity penetrated tree trunk at (%.2f,%.2f): dist=%.3f < min=%.3f",obs.X,obs.Z,dist,minDist)}
verified++
break}}}}
if checked==0||verified==0{t.Fatalf("expected verified tree trunk collisions (checked=%d verified=%d)",checked,verified)}}
```
