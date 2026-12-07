# Project Dump | Root: `C:\Programing\Game\KhungLong\server_v2` | Generated: 2026-12-05 13:25:52 | Files: 41 | Raw: 164,760B
### `go.mod` | 76B | 2026-11-26 23:24:28
```mod
module dino-server-v2
go 1.22
require github.com/gorilla/websocket v1.5.3
```
### `cmd/server/main.go` | 3296B | 2026-12-04 00:19:49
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
for _,addr:=range addrs{if ipNet,ok:=addr.(*net.IPNet);ok&&!ipNet.IP.IsLoopback(){if ip4:=ipNet.IP.To4();ip4!=nil{ips=append(ips,ip4.String())}}}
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
botCtrl:=ai.NewController(reg,wld)
gameEngine:=engine.NewGameEngine(cfg,reg,wld,memStore,botCtrl)
router:=transport.NewWSRouter(gameEngine)
hub:=transport.NewHub(router)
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
### `internal/ai/dynamic_spawner.go` | 7201B | 2026-12-04 21:01:36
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
dynPlayerLocalRadius=155.0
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
if isBotProtectedInCombat(bot,now)||isWithinRadiusOfAny(bot.X,bot.Z,humans,dynDespawnRadiusSq){totalBots++
continue}
delete(entities,id)}
if len(livingHumans)==0||totalBots>=dynMaxServerBots{return}
for _,player:=range livingHumans{if totalBots>=dynMaxServerBots{break}
localCount:=countLivingBotsWithinRadius(entities,player.X,player.Z,dynPlayerLocalRadiusSq)
spawned:=0
for localCount < dynMaxBotsNearPlayer&&spawned < dynMaxSpawnPerPass&&totalBots < dynMaxServerBots{bot:=c.trySpawnBotNearPlayer(player,livingHumans)
if bot==nil{break}
entities[bot.ID]=bot
localCount++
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
func countLivingBotsWithinRadius(entities map[string]*domain.Entity,x,z,radiusSq float64) int{count:=0
for _,e:=range entities{if !e.IsAI||e.IsDead{continue}
dx:=e.X - x
dz:=e.Z - z
if dx*dx+dz*dz<=radiusSq{count++}}
return count}
func (c *Controller) trySpawnBotNearPlayer(player *domain.Entity,humans []*domain.Entity) *domain.Entity{for attempt:=0;attempt < dynMaxSpawnAttempts;attempt++{angle:=rand.Float64() * 2 * math.Pi
dist:=dynSpawnMinR + rand.Float64()* (dynSpawnMaxR-dynSpawnMinR)
cx:=player.X + math.Cos(angle)*dist
cz:=player.Z + math.Sin(angle)*dist
if c.world.IsUnderWater(cx,cz)||c.world.GetTerrainHeight(cx,cz) > dynMaxGroundHeight{continue}
if isWithinRadiusOfAny(cx,cz,humans,dynMinHumanClearanceSq){continue}
biome:=c.world.SampleBiome(cx,cz)
spec:=c.pickSpeciesForBiome(biome.ID)
growth:=math.Round((0.42+rand.Float64()* (1.28-0.42))*1000) / 1000
radius,stepH:=domain.CalcEntityBody(spec.Client.TargetSize,growth)
rx,rz,ry:=c.world.ResolveObstacleCollision3D(cx,cz,radius,stepH)
if c.world.IsUnderWater(rx,rz)||ry > dynMaxGroundHeight{continue}
if isWithinRadiusOfAny(rx,rz,humans,dynMinHumanClearanceSq){continue}
c.spawnSeq++
scaledHP:=domain.ScaleMaxHP(spec.BaseMaxHP,growth)
bot:=&domain.Entity{ID: fmt.Sprintf("bot-dyn-%d",c.spawnSeq),Name: formatDynamicBotName(spec,growth),Model: spec.ID,Diet: spec.Diet,IsAI: true,X: rx,Y: ry,Z: rz,Rotation: rand.Float64() * 2 * math.Pi,AnimState: "idle",HP: scaledHP,MaxHP: scaledHP,BaseMaxHP: spec.BaseMaxHP,Hunger: 90.0,Thirst: 90.0,Growth: growth,AI: domain.AIControl{State: StateWander,},}
c.pickRandomWaypoint(bot)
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
### `internal/ai/dynamic_spawner_test.go` | 5136B | 2026-12-04 15:09:10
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
ctrl.steerAndMove(fleeBot,0,50000,10.0,4.0,0.1)
if fleeBot.AI.StateTimer!=3.0{t.Fatalf("expected StateFlee StateTimer untouched by steerAndMove, got %.2f",fleeBot.AI.StateTimer)}}
```
### `internal/ai/fsm.go` | 8578B | 2026-12-04 15:09:10
```go
package ai
import ("fmt"
"math"
"math/rand"
"time"
"dino-server-v2/internal/config"
"dino-server-v2/internal/domain"
"dino-server-v2/internal/engine"
"dino-server-v2/internal/world")
const (StateIdle="IDLE"
StateWander="WANDER"
StateGraze="GRAZE"
StateChase="CHASE"
StateAttack="ATTACK"
StateFlee="FLEE")
type Controller struct{reg *config.Registry
world *world.World
spawnerAccum float64
spawnSeq uint64}
func NewController(reg *config.Registry,wld *world.World) *Controller{return &Controller{reg: reg,world: wld,}}
func (c *Controller) Step(entities map[string]*domain.Entity,foods map[string]*domain.WorldFood,dt float64,onDeath engine.DeathCallback,) []domain.CombatEvent{var events []domain.CombatEvent
now:=time.Now()
humans:=make([]*domain.Entity,0,8)
for _,e:=range entities{if !e.IsAI{humans=append(humans,e)}}
if c.world!=nil&&c.world.Cfg.InfiniteWorld{c.spawnerAccum+=dt
if c.spawnerAccum>=dynamicSpawnerInterval{c.spawnerAccum=0
c.stepDynamicSpawner(entities,humans,now)}}
for _,bot:=range entities{if !bot.IsAI{continue}
if bot.AI.State==""{bot.AI.State=StateWander
c.pickRandomWaypoint(bot)}
if bot.MaxHP<=0{bot.MaxHP=120
bot.HP=120}
spec:=c.reg.GetSpecies(bot.Model)
bot.AI.StateTimer-=dt
if bot.AI.ProvokedTimer > 0{bot.AI.ProvokedTimer-=dt
if bot.AI.ProvokedTimer<=0{bot.AI.ProvokedByID=""}}
nearestPlayer,nearestDist:=findNearestHuman(bot,humans)
c.evaluateTransitions(bot,spec,entities,nearestPlayer,nearestDist)
if evt:=c.executeState(bot,spec,entities,foods,nearestPlayer,dt,now,onDeath);evt!=nil{events=append(events,*evt)}
// Bot tự hồi +5 HP/s sau 30s ngoài giao chiến khi không truy đuổi
if (bot.AI.State==StateIdle||bot.AI.State==StateWander||bot.AI.State==StateGraze)&&bot.HP < bot.MaxHP&&(bot.Timers.LastCombat.IsZero()||now.Sub(bot.Timers.LastCombat).Seconds()>=engine.OutOfCombatSeconds){bot.Timers.RegenTickAccum+=dt
if bot.Timers.RegenTickAccum>=1.0{bot.Timers.RegenTickAccum-=1.0
bot.HP=int(math.Min(float64(bot.MaxHP),float64(bot.HP+engine.OutOfCombatHealPS)))}} else{bot.Timers.RegenTickAccum=0}}
return events}
func (c *Controller) evaluateTransitions(bot *domain.Entity,spec domain.SpeciesSpec,entities map[string]*domain.Entity,nearestPlayer *domain.Entity,nearestDist float64,){hpRatio:=float64(bot.HP) / float64(bot.MaxHP)
isBaby:=bot.Growth < 0.50
if (hpRatio < 0.25||(isBaby&&nearestPlayer!=nil&&nearestPlayer.Growth > bot.Growth+0.2))&&nearestPlayer!=nil&&nearestDist < 28.0{if bot.AI.State!=StateFlee{bot.AI.State=StateFlee
bot.AI.StateTimer=5.0}
return}
if bot.Diet==domain.DietHerbivore{if bot.AI.ProvokedByID!=""{if aggressor,ok:=entities[bot.AI.ProvokedByID];ok&&!aggressor.IsDead{d:=math.Hypot(aggressor.X-bot.X,aggressor.Z-bot.Z)
if d<=7.2{bot.AI.State=StateAttack
bot.AI.TargetPlayerID=aggressor.ID} else if d<=28.0{bot.AI.State=StateChase
bot.AI.TargetPlayerID=aggressor.ID} else{bot.AI.ProvokedByID=""
bot.AI.TargetPlayerID=""
bot.AI.State=StateWander
c.pickRandomWaypoint(bot)}} else{bot.AI.ProvokedByID=""
bot.AI.TargetPlayerID=""
bot.AI.State=StateWander}} else if bot.AI.State==StateChase||bot.AI.State==StateAttack{bot.AI.TargetPlayerID=""
bot.AI.State=StateWander
c.pickRandomWaypoint(bot)}
return}
if bot.AI.State==StateFlee{return}
aggroRange:=spec.Bot.AggroRange
if nearestPlayer!=nil&&nearestPlayer.IsCrouching{aggroRange*=0.5}
biteRange:=6.0 + bot.Growth*1.2
if nearestPlayer!=nil&&nearestDist<=biteRange{bot.AI.State=StateAttack
bot.AI.TargetPlayerID=nearestPlayer.ID} else if nearestPlayer!=nil&&nearestDist<=aggroRange{bot.AI.State=StateChase
bot.AI.TargetPlayerID=nearestPlayer.ID} else if bot.AI.State==StateChase||bot.AI.State==StateAttack{bot.AI.TargetPlayerID=""
bot.AI.State=StateWander
c.pickRandomWaypoint(bot)}}
func (c *Controller) executeState(bot *domain.Entity,spec domain.SpeciesSpec,entities map[string]*domain.Entity,foods map[string]*domain.WorldFood,nearestPlayer *domain.Entity,dt float64,now time.Time,onDeath engine.DeathCallback,) *domain.CombatEvent{switch bot.AI.State{case StateIdle:bot.AnimState="idle"
bot.Rotation+=math.Sin(float64(now.UnixMilli())*0.001) * 0.2 * dt
if bot.AI.StateTimer<=0{desiredFood:="plant"
if bot.Diet==domain.DietCarnivore{desiredFood="meat"}
if rand.Float64() < 0.45{if foodNode:=findNearestFood(bot,foods,desiredFood);foodNode!=nil{bot.AI.TargetX=foodNode.X + (rand.Float64()-0.5)*3.5
bot.AI.TargetZ=foodNode.Z + (rand.Float64()-0.5)*3.5
bot.AI.StateTimer=14.0
bot.AI.State=StateGraze
return nil}}
bot.AI.State=StateWander
c.pickRandomWaypoint(bot)}
case StateGraze:dx,dz:=bot.AI.TargetX-bot.X,bot.AI.TargetZ-bot.Z
if dx*dx+dz*dz < 12.25||bot.AI.StateTimer<=0{bot.AI.State=StateIdle
bot.AI.StateTimer=3.0 + rand.Float64()*3.0
bot.AnimState="idle"
if bot.HP < bot.MaxHP{bot.HP=int(math.Min(float64(bot.MaxHP),float64(bot.HP+15)))}} else{c.steerAndMove(bot,bot.AI.TargetX,bot.AI.TargetZ,4.6,2.0,dt)
bot.AnimState="walk"}
case StateWander:dx,dz:=bot.AI.TargetX-bot.X,bot.AI.TargetZ-bot.Z
if dx*dx+dz*dz < 20.25||bot.AI.StateTimer<=0{bot.AI.State=StateIdle
bot.AI.StateTimer=2.0 + rand.Float64()*3.0
bot.AnimState="idle"} else{c.steerAndMove(bot,bot.AI.TargetX,bot.AI.TargetZ,spec.Bot.WalkSpeed,2.1,dt)
bot.AnimState="walk"}
case StateChase:target,ok:=entities[bot.AI.TargetPlayerID]
if !ok||target.IsDead{bot.AI.TargetPlayerID=""
bot.AI.State=StateWander
c.pickRandomWaypoint(bot)
return nil}
c.steerAndMove(bot,target.X,target.Z,spec.Bot.SprintSpeed,3.5,dt)
bot.AnimState="run"
case StateAttack:target,ok:=entities[bot.AI.TargetPlayerID]
if !ok||target.IsDead{bot.AI.TargetPlayerID=""
bot.AI.State=StateWander
c.pickRandomWaypoint(bot)
return nil}
desiredYaw:=math.Atan2(target.X-bot.X,target.Z-bot.Z)
bot.Rotation=lerpAngle(bot.Rotation,desiredYaw,math.Min(1.0,dt*5.0))
const cooldown=1650 * time.Millisecond
if now.Sub(bot.Timers.LastAttack)>=cooldown{bot.Timers.LastAttack=now
bot.AnimState="bite"
dmgFloat:=spec.Bot.BaseDamage * (0.55 + 0.55*bot.Growth)
if target.IsResting{dmgFloat*=1.4}
dmg:=int(math.Round(dmgFloat))
hitX,hitY,hitZ:=target.X,target.Y,target.Z
target.Timers.LastCombat=now
target.CombatTimerLeft=engine.OutOfCombatSeconds
bot.Timers.LastCombat=now
target.HP-=dmg
if bot.Diet==domain.DietCarnivore{target.BleedTimer=math.Max(target.BleedTimer,5.0)}
isKill:=false
if target.HP<=0{isKill=true
if onDeath!=nil{onDeath(target,bot,bot.Name,now)}
bot.AI.TargetPlayerID=""
bot.AI.State=StateWander
c.pickRandomWaypoint(bot)}
return &domain.CombatEvent{ID: fmt.Sprintf("evt-%d-%s",now.UnixNano(),bot.ID),AttackerID: bot.ID,TargetID: target.ID,Damage: dmg,TargetHP: target.HP,IsKill: isKill,AttackType: "bite",X: hitX,Y: hitY + 2.8,Z: hitZ,}} else if now.Sub(bot.Timers.LastAttack) > 550*time.Millisecond{bot.AnimState="idle"}
case StateFlee:if nearestPlayer!=nil{awayX:=bot.X + (bot.X - nearestPlayer.X)
awayZ:=bot.Z + (bot.Z - nearestPlayer.Z)
c.steerAndMove(bot,awayX,awayZ,11.2,4.0,dt)
bot.AnimState="run"}
if bot.AI.StateTimer<=0{bot.AI.State=StateWander
c.pickRandomWaypoint(bot)}}
return nil}
```
### `internal/ai/perception.go` | 1009B | 2026-12-04 15:09:10
```go
package ai
import ("math"
"dino-server-v2/internal/domain")
func findNearestHuman(bot *domain.Entity,humans []*domain.Entity) (*domain.Entity,float64){var closest *domain.Entity
minDistSq:=math.MaxFloat64
for _,p:=range humans{if p.IsDead{continue}
dx:=p.X - bot.X
dz:=p.Z - bot.Z
dSq:=dx*dx + dz*dz
if dSq < minDistSq{minDistSq=dSq
closest=p}}
if closest==nil{return nil,math.MaxFloat64}
return closest,math.Sqrt(minDistSq)}
const maxFoodSenseDistSq=180.0 * 180.0
func findNearestFood(bot *domain.Entity,foods map[string]*domain.WorldFood,foodType string,) *domain.WorldFood{var closest *domain.WorldFood
minDistSq:=maxFoodSenseDistSq
for _,f:=range foods{if f.Type!=foodType||f.Amount<=0{continue}
dx:=f.X - bot.X
dz:=f.Z - bot.Z
dSq:=dx*dx + dz*dz
if dSq < minDistSq{minDistSq=dSq
closest=f}}
return closest}
```
### `internal/ai/steering.go` | 3452B | 2026-12-04 15:09:10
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
func (c *Controller) steerAndMove(bot *domain.Entity,targetX,targetZ,speed,turnRate,dt float64){if c.world==nil{return}
if bot.BoneBreakTimer > 0{speed*=0.45
turnRate*=0.70}
dx:=targetX - bot.X
dz:=targetZ - bot.Z
desiredYaw:=math.Atan2(dx,dz)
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
bot.Rotation=yaw
spec:=c.reg.GetSpecies(bot.Model)
radius,stepH:=domain.CalcEntityBody(spec.Client.TargetSize,bot.Growth)
bot.X,bot.Z,bot.Y=c.world.ResolveObstacleCollision3D(nextX,nextZ,radius,stepH)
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
### `internal/config/registry.go` | 6767B | 2026-12-04 01:01:34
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
func defaultSpeciesList() []domain.SpeciesSpec{return []domain.SpeciesSpec{{ID: "trex",Name: "T-Rex Apex",Diet: domain.DietCarnivore,BaseMaxHP: 150,BiteDamage: 26,BleedSec: 4.0,TailMult: 0.85,Special: domain.SpecialSkillSpec{Cooldown: 12,Damage: 38,BleedSec: 5,BoneBreakSec: 6,Anim: "bite"},Bot: domain.BotBehaviorSpec{WalkSpeed: 5.0,SprintSpeed: 9.2,AggroRange: 32,BaseDamage: 21},},{ID: "t-rex",Name: "T-Rex Alpha",Diet: domain.DietCarnivore,BaseMaxHP: 135,BiteDamage: 24,BleedSec: 4.0,TailMult: 0.85,Special: domain.SpecialSkillSpec{Cooldown: 12,Damage: 38,BleedSec: 5,BoneBreakSec: 6,Anim: "bite"},Bot: domain.BotBehaviorSpec{WalkSpeed: 5.2,SprintSpeed: 9.6,AggroRange: 28,BaseDamage: 18},},{ID: "tyranno",Name: "Tyranno Juvie",Diet: domain.DietCarnivore,BaseMaxHP: 110,BiteDamage: 17,BleedSec: 5.0,TailMult: 0.85,Special: domain.SpecialSkillSpec{Cooldown: 8,Damage: 29,BleedSec: 7.5,DashDist: 10,Anim: "bite"},Bot: domain.BotBehaviorSpec{WalkSpeed: 6.2,SprintSpeed: 10.8,AggroRange: 26,BaseDamage: 14},},{ID: "dino_hunter_deadly_shores_vicious",Name: "Vicious Predator",Diet: domain.DietCarnivore,BaseMaxHP: 130,BiteDamage: 21,BleedSec: 6.5,TailMult: 0.85,Special: domain.SpecialSkillSpec{Cooldown: 8,Damage: 29,BleedSec: 7.5,DashDist: 10,Anim: "bite"},Bot: domain.BotBehaviorSpec{WalkSpeed: 5.6,SprintSpeed: 10.0,AggroRange: 26,BaseDamage: 16},},{ID: "tricera",Name: "Triceratops",Diet: domain.DietHerbivore,BaseMaxHP: 175,BiteDamage: 25,TailMult: 0.85,Special: domain.SpecialSkillSpec{Cooldown: 10,Damage: 36,RangeBonus: 1.5,BoneBreakSec: 4.5,Knockback: 7.5,Anim: "bite"},Bot: domain.BotBehaviorSpec{WalkSpeed: 5.0,SprintSpeed: 8.0,AggroRange: 26,BaseDamage: 17},},{ID: "stego",Name: "Stegosaurus",Diet: domain.DietHerbivore,BaseMaxHP: 165,BiteDamage: 23,TailMult: 1.25,Special: domain.SpecialSkillSpec{Cooldown: 9,Damage: 34,RangeBonus: 2.6,Is360: true,BleedSec: 10,Anim: "tail"},Bot: domain.BotBehaviorSpec{WalkSpeed: 5.0,SprintSpeed: 8.0,AggroRange: 26,BaseDamage: 17},},{ID: "mammoth",Name: "Woolly Mammoth",Diet: domain.DietHerbivore,BaseMaxHP: 210,BiteDamage: 28,TailMult: 0.85,Special: domain.SpecialSkillSpec{Cooldown: 10,Damage: 36,RangeBonus: 1.5,Is360: true,BoneBreakSec: 4.5,Knockback: 7.5,Anim: "bite"},Bot: domain.BotBehaviorSpec{WalkSpeed: 5.0,SprintSpeed: 8.0,AggroRange: 26,BaseDamage: 21},},}}
```
### `internal/domain/entity.go` | 1979B | 2026-11-29 23:35:52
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
StateTimer float64}
type Entity struct{ID string
Name string
Model string
Diet string
IsAI bool
X float64
Y float64
Z float64
Rotation float64
AnimState string
HP int
MaxHP int
BaseMaxHP int
Hunger float64
Thirst float64
Growth float64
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
e.AI.TargetZ=0}
```
### `internal/domain/species.go` | 2073B | 2026-11-30 01:11:41
```go
package domain
import "math"
const (DietCarnivore="carnivore"
DietHerbivore="herbivore")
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
BaseMaxHP int `json:"baseMaxHp"`
BiteDamage int `json:"biteDamage"`
BleedSec float64 `json:"bleedSec"`
TailMult float64 `json:"tailMult"`
Special SpecialSkillSpec `json:"special"`
Bot BotBehaviorSpec `json:"bot"`
Client ClientRenderSpec `json:"client"`}
func ScaleMaxHP(baseHP int,growth float64) int{if baseHP<=0{baseHP=100}
return int(math.Round(float64(baseHP) * (0.45 + 0.65*growth)))}
// CalcEntityBody tính bán kính va chạm và chiều cao bước lên đá (stepHeight) khớp 100% với Client.
func CalcEntityBody(targetSize,growth float64) (radius,stepHeight float64){if targetSize<=0{targetSize=4.2}
g:=math.Max(0.3,math.Min(1.35,growth))
visualScale:=0.17 + 1.15*g
sizeFactor:=math.Max(0.72,math.Min(1.25,targetSize/4.2))
radius=0.85 * visualScale * sizeFactor
stepHeight=1.15 * visualScale * sizeFactor
return radius,stepHeight}
```
### `internal/domain/world_state.go` | 1623B | 2026-12-04 01:01:13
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
```
### `internal/engine/combat.go` | 6221B | 2026-12-03 19:18:22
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
spec:=e.reg.GetSpecies(attacker.Model)
baseDamage:=float64(spec.BiteDamage)
attackRange:=7.2 + attacker.Growth*1.5
bleedSec:=spec.BleedSec
if attackType=="tail"{baseDamage*=spec.TailMult
attackRange+=1.5}
growthScale:=0.55 + 0.55*math.Max(0.35,attacker.Growth)
baseFinalDamage:=baseDamage * growthScale
attackRangeSq:=attackRange * attackRange
forwardX:=math.Sin(attacker.Rotation)
forwardZ:=math.Cos(attacker.Rotation)
for id,target:=range e.store.Entities{if id==attackerID||target.IsDead||IsSamePack(attacker,target){continue}
dx:=target.X - attacker.X
dz:=target.Z - attacker.Z
distSq:=dx*dx + dz*dz
if distSq > attackRangeSq||distSq < 0.000001{continue}
if attackType!="tail"{dist:=math.Sqrt(distSq)
dot:=forwardX* (dx/dist) + forwardZ* (dz/dist)
if dot < 0.25{continue}}
attacker.Timers.LastCombat=now
attacker.CombatTimerLeft=OutOfCombatSeconds
target.Timers.LastCombat=now
target.CombatTimerLeft=OutOfCombatSeconds
dmgFloat:=baseFinalDamage
if target.IsResting{dmgFloat*=1.4}
finalDamage:=int(math.Round(dmgFloat))
hitX,hitY,hitZ:=target.X,target.Y,target.Z
target.HP-=finalDamage
if bleedSec > 0&&attackType=="bite"{target.BleedTimer=math.Max(target.BleedTimer,bleedSec)}
if target.IsAI&&target.Diet==domain.DietHerbivore{target.AI.ProvokedByID=attacker.ID
target.AI.ProvokedTimer=12.0}
isKill:=false
if target.HP<=0{isKill=true
e.HandleDeathLocked(target,attacker,attacker.Name,now)}
e.store.AppendCombatEventLocked(domain.CombatEvent{ID: fmt.Sprintf("hit-%d-%s",now.UnixNano(),target.ID),AttackerID: attacker.ID,TargetID: target.ID,Damage: finalDamage,TargetHP: target.HP,IsKill: isKill,AttackType: attackType,X: hitX,Y: hitY + 3.0,Z: hitZ,})}}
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
forwardX:=math.Sin(attacker.Rotation)
forwardZ:=math.Cos(attacker.Rotation)
if sp.DashDist > 0{aRad,aStepH:=domain.CalcEntityBody(spec.Client.TargetSize,attacker.Growth)
dashX,dashZ,dashY:=e.world.ResolveObstacleCollision3D(attacker.X+forwardX*sp.DashDist,attacker.Z+forwardZ*sp.DashDist,aRad,aStepH,)
attacker.X=dashX
attacker.Z=dashZ
attacker.Y=dashY}
if sp.Anim!=""{attacker.AnimState=sp.Anim} else{attacker.AnimState="bite"}
attackRange:=8.5 + attacker.Growth*1.8 + sp.RangeBonus
growthScale:=0.55 + 0.55*math.Max(0.35,attacker.Growth)
baseFinalDamage:=sp.Damage * growthScale
rangeSq:=attackRange * attackRange
for id,target:=range e.store.Entities{if id==attackerID||target.IsDead||IsSamePack(attacker,target){continue}
dx:=target.X - attacker.X
dz:=target.Z - attacker.Z
distSq:=dx*dx + dz*dz
if distSq > rangeSq||distSq < 0.000001{continue}
dist:=math.Sqrt(distSq)
if !sp.Is360{dot:=forwardX* (dx/dist) + forwardZ* (dz/dist)
if dot < 0.15{continue}}
attacker.Timers.LastCombat=now
attacker.CombatTimerLeft=OutOfCombatSeconds
target.Timers.LastCombat=now
target.CombatTimerLeft=OutOfCombatSeconds
dmgFloat:=baseFinalDamage
if target.IsResting{dmgFloat*=1.4}
finalDamage:=int(math.Round(dmgFloat))
hitX,hitY,hitZ:=target.X,target.Y,target.Z
target.HP-=finalDamage
if sp.BleedSec > 0{target.BleedTimer=math.Max(target.BleedTimer,sp.BleedSec)}
if sp.BoneBreakSec > 0{target.BoneBreakTimer=math.Max(target.BoneBreakTimer,sp.BoneBreakSec)}
if sp.Knockback > 0{targetSpec:=e.reg.GetSpecies(target.Model)
tRad,tStepH:=domain.CalcEntityBody(targetSpec.Client.TargetSize,target.Growth)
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
e.store.AppendCombatEventLocked(domain.CombatEvent{ID: fmt.Sprintf("spec-%d-%s",now.UnixNano(),target.ID),AttackerID: attacker.ID,TargetID: target.ID,Damage: finalDamage,TargetHP: target.HP,IsKill: isKill,AttackType: evtType,X: hitX,Y: hitY + 3.2,Z: hitZ,})}}
```
### `internal/engine/engine_infinite_test.go` | 3856B | 2026-12-04 15:09:10
```go
package engine
import ("encoding/json"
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
if syncP1.Players["p2"]==nil||syncP2.Players["p1"]==nil{t.Fatal("expected both human players always visible in Players")}}
```
### `internal/engine/interact.go` | 2830B | 2026-11-29 23:42:17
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
icon:="📢"
desc:="gầm vang lãnh thổ"
switch callType{case 2:icon="💚"
desc="gọi bầy thân thiện"
case 3:icon="💢"
desc="gầm đe dọa"
case 4:icon="🆘"
desc="kêu cứu khẩn cấp"}
e.store.AppendCombatEventLocked(domain.CombatEvent{ID: fmt.Sprintf("roar-%d-%s",now.UnixNano(),p.ID),AttackerID: p.ID,TargetID: p.ID,Damage: callType,TargetHP: p.HP,IsKill: false,AttackType: "roar",X: p.X,Y: p.Y + 3.0,Z: p.Z,})
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("roar-msg-%d-%s",now.UnixNano(),p.ID),Sender: "ISLE",Text: fmt.Sprintf("%s %s %s!",icon,p.Name,desc),IsSystem: true,Timestamp: now.UnixMilli(),})}
func (e *GameEngine) ProcessInteract(playerID string){e.store.Lock()
defer e.store.Unlock()
p,exists:=e.store.Entities[playerID]
if !exists||p.IsDead||p.IsResting{return}
now:=time.Now()
if now.Sub(p.Timers.LastEat) < 850*time.Millisecond{return}
// Ưu tiên uống nước nếu đang ở gần hồ và còn khát
if e.world.IsNearWater(p.X,p.Z)&&p.Thirst < 99{p.Timers.LastEat=now
p.Thirst=math.Min(100,p.Thirst+35)
p.BleedTimer=math.Max(0,p.BleedTimer-2.5)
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
biteAmount:=25
if bestFood.Amount < biteAmount{biteAmount=bestFood.Amount}
bestFood.Amount-=biteAmount
e.store.FoodsDirty=true
p.Hunger=math.Min(100,p.Hunger+float64(biteAmount)*1.4)
p.HP=int(math.Min(float64(p.MaxHP),float64(p.HP+16)))
if p.Growth < 1.25{p.Growth=math.Min(1.25,p.Growth+0.11)
newMax:=domain.ScaleMaxHP(p.BaseMaxHP,p.Growth)
if newMax > p.MaxHP{p.HP+=newMax - p.MaxHP
p.MaxHP=newMax}}}
```
### `internal/engine/lifecycle.go` | 6710B | 2026-12-04 23:09:25
```go
package engine
import ("fmt"
"math"
"time"
"dino-server-v2/internal/domain"
"dino-server-v2/internal/protocol")
func (e *GameEngine) SpawnBotLocked(id,name,model string,x,z,rot,growth float64){spec:=e.reg.GetSpecies(model)
scaledHP:=domain.ScaleMaxHP(spec.BaseMaxHP,growth)
y:=e.world.GetEntityGroundHeight(x,z)
e.store.Entities[id]=&domain.Entity{ID: id,Name: name,Model: spec.ID,Diet: spec.Diet,IsAI: true,X: x,Y: y,Z: z,Rotation: rot,AnimState: "idle",HP: scaledHP,MaxHP: scaledHP,BaseMaxHP: spec.BaseMaxHP,Hunger: 90.0,Thirst: 90.0,Growth: growth,AI: domain.AIControl{State: "WANDER",},}}
func (e *GameEngine) HasPlayer(id string) bool{e.store.Lock()
defer e.store.Unlock()
_,exists:=e.store.Entities[id]
return exists}
func (e *GameEngine) AddPlayer(id,name,model string){e.store.Lock()
defer e.store.Unlock()
e.addPlayerLocked(id,name,model)}
func (e *GameEngine) AddPlayerAndBuildInit(id,name,model string) protocol.OutboundMessage{e.store.Lock()
defer e.store.Unlock()
e.addPlayerLocked(id,name,model)
return e.buildClientInitLocked(id)}
func (e *GameEngine) addPlayerLocked(id,name,model string){if _,exists:=e.store.Entities[id];exists{return}
spec:=e.reg.GetSpecies(model)
const startGrowth=0.45
maxHP:=domain.ScaleMaxHP(spec.BaseMaxHP,startGrowth)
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
p:=&domain.Entity{ID: id,Name: name,Model: spec.ID,Diet: spec.Diet,IsAI: false,X: spawnX,Y: spawnY,Z: spawnZ,Rotation: 0.0,AnimState: "idle",HP: maxHP,MaxHP: maxHP,BaseMaxHP: spec.BaseMaxHP,Hunger: 90.0,Thirst: 90.0,Growth: startGrowth,}
e.store.Entities[p.ID]=p
if e.world.Cfg.InfiniteWorld{e.maintainDynamicPlantsLocked()}
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("join-%d-%s",time.Now().UnixNano(),p.ID),Sender: "ISLE",Text: fmt.Sprintf("🦖 %s vừa tiến vào hòn đảo!",p.Name),IsSystem: true,Timestamp: time.Now().UnixMilli(),})}
func (e *GameEngine) RemovePlayer(id string){e.store.Lock()
defer e.store.Unlock()
p,ok:=e.store.Entities[id]
e.store.DeleteViewerStateLocked(id)
if !ok{return}
delete(e.store.Entities,id)
if !p.IsAI&&p.Name!=""{e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("leave-%d-%s",time.Now().UnixNano(),id),Sender: "ISLE",Text: fmt.Sprintf("👋 %s đã rời khỏi hòn đảo.",p.Name),IsSystem: true,Timestamp: time.Now().UnixMilli(),})}}
func (e *GameEngine) UpdatePlayerMove(id string,x,z,rot float64,anim string){if math.IsNaN(x)||math.IsInf(x,0)||math.IsNaN(z)||math.IsInf(z,0)||math.IsNaN(rot)||math.IsInf(rot,0){return}
e.store.Lock()
defer e.store.Unlock()
p,exists:=e.store.Entities[id]
if !exists||p.IsDead{return}
if p.IsResting{p.AnimState="rest"
return}
spec:=e.reg.GetSpecies(p.Model)
radius,stepH:=domain.CalcEntityBody(spec.Client.TargetSize,p.Growth)
cx,cz,cy:=e.world.ResolveObstacleCollision3D(x,z,radius,stepH)
p.X=cx
p.Z=cz
p.Y=cy
p.Rotation=rot
p.AnimState=anim}
// HandleDeathLocked là điểm xử lý chết/hồi sinh duy nhất cho cả Player lẫn AI Bot.
func (e *GameEngine) HandleDeathLocked(target,attacker *domain.Entity,cause string,now time.Time){carcass:=e.world.CreateCarcass(target.ID,target.X,target.Z,now)
e.store.Foods[carcass.ID]=carcass
e.store.FoodsDirty=true
killerName:=cause
if attacker!=nil{attacker.Kills++
killerName=attacker.Name
prefix:="⚔️"
verb:="đã hạ gục"
if attacker.IsAI{prefix="🦖"
verb="đã săn hạ"}
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("kill-%d-%s",now.UnixNano(),target.ID),Sender: "ISLE",Text: fmt.Sprintf("%s %s %s %s!",prefix,attacker.Name,verb,target.Name),IsSystem: true,Timestamp: now.UnixMilli(),})} else{e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("death-%d-%s",now.UnixNano(),target.ID),Sender: "ISLE",Text: fmt.Sprintf("💀 %s đã gục ngã vì %s!",target.Name,cause),IsSystem: true,Timestamp: now.UnixMilli(),})}
if target.IsAI{if e.world.Cfg.InfiniteWorld{delete(e.store.Entities,target.ID)} else{target.HP=target.MaxHP
target.ResetCombatAndStatus()
target.X,target.Y,target.Z=e.world.PickSafeRespawn(55.0,195.0,2.0)}} else{// Người chơi chờ bấm "Tiếp tục sinh tồn" mới hồi sinh
target.IsDead=true
target.HP=0
target.RespawnSeq++
target.LastKilledBy=killerName
target.ResetCombatAndStatus()
target.AnimState="rest"}}
func (e *GameEngine) RespawnPlayer(id string){e.store.Lock()
defer e.store.Unlock()
p,ok:=e.store.Entities[id]
if !ok||p.IsAI||!p.IsDead{return}
p.IsDead=false
p.Growth=0.45
p.MaxHP=domain.ScaleMaxHP(p.BaseMaxHP,p.Growth)
p.HP=p.MaxHP
p.Hunger=85.0
p.Thirst=85.0
p.RespawnSeq++
p.ResetCombatAndStatus()
spec:=e.reg.GetSpecies(p.Model)
radius,_:=domain.CalcEntityBody(spec.Client.TargetSize,p.Growth)
if e.world.Cfg.InfiniteWorld{p.X,p.Y,p.Z=e.world.PickSafeRespawnAround(p.X,p.Z,45.0,130.0,radius)
e.maintainDynamicPlantsLocked()} else{p.X,p.Y,p.Z=e.world.PickSafeRespawn(55.0,195.0,radius)}}
```
### `internal/engine/loop.go` | 5651B | 2026-12-04 23:33:35
```go
package engine
import ("context"
"encoding/json"
"fmt"
"log"
"strings"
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
type GameEngine struct{cfg config.ServerConfig
reg *config.Registry
world *world.World
store *store.MemoryStore
bots BotController
plantRegenAccum float64
plantSpawnAccum float64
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
e.stepSurvivalLocked(dt)
if e.bots!=nil{aiEvents:=e.bots.Step(e.store.Entities,e.store.Foods,dt,e.HandleDeathLocked)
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
for i:=range outbound{hasPriority:=len(outbound[i].msg.Events) > 0||len(outbound[i].msg.Chats) > 0
if !hasPriority&&outbound[i].queueLen!=nil&&outbound[i].queueLen() > 4{continue}
payload,err:=json.Marshal(outbound[i].msg)
if err!=nil{continue}
outbound[i].send(payload)}}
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
### `internal/engine/survival.go` | 8253B | 2026-12-04 21:01:36
```go
package engine
import ("fmt"
"math"
"time"
"dino-server-v2/internal/domain")
const (OutOfCombatSeconds=30.0
RestUnlockSeconds=3.0
OutOfCombatHealPS=5
RestHealPS=20)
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
func (e *GameEngine) stepPlayerSurvivalLocked(p *domain.Entity,dt float64,now time.Time,isRaining bool){if p.IsDead{return}
// Cooldown chiêu đặc trưng [V]
if !p.Timers.LastSpecial.IsZero(){cd:=e.reg.GetSpecies(p.Model).Special.Cooldown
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
drainMult:=1.0
if p.IsResting{drainMult=0.5} else if p.IsCrouching{drainMult=0.8}
thirstWeatherMult:=1.0
if isRaining{thirstWeatherMult=0.45}
// 1 phút (60 giây) chỉ giảm 1% Đói và 1% Khát
const baseDrainPerSec=1.0 / 60.0
p.Hunger=math.Max(0,p.Hunger-dt*baseDrainPerSec*drainMult)
p.Thirst=math.Max(0,p.Thirst-dt*baseDrainPerSec*drainMult*thirstWeatherMult)
// Tăng trưởng tự nhiên tới Apex Titan (125%)
if p.Growth < 1.25&&p.Hunger > 20&&p.Thirst > 20{growRate:=0.0065
if p.IsResting{growRate=0.0105}
p.Growth=math.Min(1.25,p.Growth+dt*growRate)
newMax:=domain.ScaleMaxHP(p.BaseMaxHP,p.Growth)
if newMax > p.MaxHP{diff:=newMax - p.MaxHP
p.MaxHP=newMax
p.HP=int(math.Min(float64(p.MaxHP),float64(p.HP+diff)))}}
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
if p.IsResting{healPerSec=RestHealPS} else if p.CombatTimerLeft<=0&&p.BleedTimer<=0{healPerSec=OutOfCombatHealPS}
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
### `internal/protocol/mapper.go` | 3448B | 2026-12-04 15:09:10
```go
package protocol
import ("math"
"dino-server-v2/internal/domain")
func round2(v float64) float64{return math.Round(v*100) / 100}
func round3(v float64) float64{return math.Round(v*1000) / 1000}
func EntityToDTO(src *domain.Entity) *PlayerDTO{return &PlayerDTO{ID: src.ID,Name: src.Name,Model: src.Model,Diet: src.Diet,X: round2(src.X),Y: round2(src.Y),Z: round2(src.Z),Rotation: round3(src.Rotation),AnimState: src.AnimState,HP: src.HP,MaxHP: src.MaxHP,Hunger: round2(src.Hunger),Thirst: round2(src.Thirst),Growth: round3(src.Growth),BleedTimer: round2(src.BleedTimer),BoneBreakTimer: round2(src.BoneBreakTimer),SpecialCDLeft: round2(src.SpecialCDLeft),Kills: src.Kills,IsResting: src.IsResting,RestUnlockLeft: src.RestUnlockLeft,CombatTimerLeft: src.CombatTimerLeft,RegenRate: src.RegenRate,IsCrouching: src.IsCrouching,PackID: src.PackID,PackInviteFrom: src.PackInviteFrom,PackInviteName: src.PackInviteName,RespawnSeq: src.RespawnSeq,LastKilledBy: src.LastKilledBy,IsDead: src.IsDead,IsAI: src.IsAI,AIState: src.AI.State,}}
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
### `internal/protocol/messages.go` | 4771B | 2026-12-04 23:30:47
```go
package protocol
import "encoding/json"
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
PackID string `json:"packId,omitempty"`
PackInviteFrom string `json:"packInviteFrom,omitempty"`
PackInviteName string `json:"packInviteName,omitempty"`
RespawnSeq int `json:"respawnSeq,omitempty"`
LastKilledBy string `json:"lastKilledBy,omitempty"`
IsDead bool `json:"isDead,omitempty"`
IsAI bool `json:"isAi"`
AIState string `json:"aiState,omitempty"`}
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
Model string `json:"model,omitempty"`}
type MovePayload struct{X float64 `json:"x"`
Y float64 `json:"y,omitempty"`
Z float64 `json:"z"`
Rotation float64 `json:"rotation"`
AnimState string `json:"animState"`}
type AttackPayload struct{AttackType string `json:"attackType"`}
type ChatPayload struct{Text string `json:"text"`}
type CrouchPayload struct{Crouching bool `json:"crouching"`}
type RoarPayload struct{CallType int `json:"callType"`}
type PackPayload struct{TargetID string `json:"targetId"`}
type OutboundMessage struct{Type string `json:"type"`
ID string `json:"id,omitempty"`
WorldSeed uint64 `json:"worldSeed,omitempty"`
Players map[string]*PlayerDTO `json:"players,omitempty"`
Foods map[string]*WorldFoodDTO `json:"foods,omitempty"`
BloodTrails []BloodTrailDTO `json:"bloodTrails,omitempty"`
Events []CombatEventDTO `json:"events,omitempty"`
Chats []ChatMessageDTO `json:"chats,omitempty"`
WorldTime float64 `json:"worldTime"`
Weather string `json:"weather,omitempty"`
Message string `json:"message,omitempty"`}
// MarshalJSON giữ nguyên field type trên Go struct nhưng vẫn phát `{}` / `[]` khi non-nil rỗng
// để client dọn trạng thái Foods / BloodTrails ngoài vùng AOI, còn nil vẫn được omit như cũ.
func (m OutboundMessage) MarshalJSON() ([]byte,error){type outboundAlias OutboundMessage
wire:=struct{outboundAlias
Foods *map[string]*WorldFoodDTO `json:"foods,omitempty"`
BloodTrails *[]BloodTrailDTO `json:"bloodTrails,omitempty"`}{outboundAlias: outboundAlias(m),}
if m.Foods!=nil{foods:=m.Foods
wire.Foods=&foods}
if m.BloodTrails!=nil{trails:=m.BloodTrails
wire.BloodTrails=&trails}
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
### `internal/store/memory_store.go` | 7499B | 2026-12-04 23:30:47
```go
package store
import ("sync"
"dino-server-v2/internal/domain"
"dino-server-v2/internal/protocol")
const (MaxBloodTrails=44
AOIEntityRadius=225.0
AOIEntityRadiusSq=AOIEntityRadius * AOIEntityRadius
AOIAuxRadius=225.0
AOIAuxRadiusSq=AOIAuxRadius * AOIAuxRadius
AOIMoveRefresh=24.0
AOIMoveRefreshSq=AOIMoveRefresh * AOIMoveRefresh
AOICombatRadius=165.0
AOICombatRadiusSq=AOICombatRadius * AOICombatRadius)
type ViewerSyncState struct{LastFoodX float64
LastFoodZ float64
LastBloodX float64
LastBloodZ float64
LastFoodsVersion uint64
LastBloodVersion uint64
FoodInitialized bool
BloodInitialized bool
KnownEntities map[string]string}
type MemoryStore struct{mu sync.RWMutex
Entities map[string]*domain.Entity
Foods map[string]*domain.WorldFood
BloodTrails []domain.BloodTrail
PendingCombatEvents []domain.CombatEvent
PendingChats []domain.ChatMessage
WorldTime float64
Weather string
WeatherTimer float64
FoodsDirty bool
BloodDirty bool
FoodsVersion uint64
BloodVersion uint64
ViewerSync map[string]*ViewerSyncState}
func NewMemoryStore(initialFoods map[string]*domain.WorldFood,defaultDay float64) *MemoryStore{if initialFoods==nil{initialFoods=make(map[string]*domain.WorldFood)}
return &MemoryStore{Entities: make(map[string]*domain.Entity,64),Foods: initialFoods,BloodTrails: make([]domain.BloodTrail,0,MaxBloodTrails+4),PendingCombatEvents: make([]domain.CombatEvent,0,16),PendingChats: make([]domain.ChatMessage,0,8),WorldTime: defaultDay,Weather: domain.WeatherClear,WeatherTimer: 95.0,FoodsDirty: true,BloodDirty: true,ViewerSync: make(map[string]*ViewerSyncState,32),}}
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
s.BloodDirty=false}}
func (s *MemoryStore) ClearPendingTickBuffersLocked(){s.PendingCombatEvents=s.PendingCombatEvents[:0]
s.PendingChats=s.PendingChats[:0]}
func (s *MemoryStore) StatusSummary() (entitiesCount,foodsCount int,worldTime float64,weather string){s.mu.RLock()
defer s.mu.RUnlock()
return len(s.Entities),len(s.Foods),s.WorldTime,s.Weather}
func (s *MemoryStore) GetFullSnapshot() (map[string]*protocol.PlayerDTO,map[string]*protocol.WorldFoodDTO,[]protocol.BloodTrailDTO,float64,string,){s.mu.RLock()
defer s.mu.RUnlock()
return protocol.MapPlayersToDTO(s.Entities),protocol.MapFoodsToDTO(s.Foods),protocol.MapBloodTrailsToDTO(s.BloodTrails),s.WorldTime,s.Weather}
// BuildClientSyncLocked tạo bản tin SYNC đã lọc AOI riêng cho một viewer mà không xóa Pending buffers dùng chung.
func (s *MemoryStore) BuildClientSyncLocked(viewerID string,forceAux bool) protocol.OutboundMessage{viewer,hasViewer:=s.Entities[viewerID]
vx,vz:=0.0,0.0
if hasViewer{vx,vz=viewer.X,viewer.Z}
// Không tạo ViewerSyncState khi viewer chưa JOIN hoặc vừa bị RemovePlayer (tránh leak bộ nhớ).
var vs *ViewerSyncState
needFoods:=forceAux||s.FoodsDirty
needBlood:=forceAux||s.BloodDirty
if hasViewer{vs=s.ViewerSync[viewerID]
if vs==nil{vs=&ViewerSyncState{KnownEntities: make(map[string]string,32),}
s.ViewerSync[viewerID]=vs} else if vs.KnownEntities==nil{vs.KnownEntities=make(map[string]string,32)}
movedFood:=!vs.FoodInitialized||(vx-vs.LastFoodX)* (vx-vs.LastFoodX)+ (vz-vs.LastFoodZ)* (vz-vs.LastFoodZ) > AOIMoveRefreshSq
needFoods=needFoods||vs.LastFoodsVersion!=s.FoodsVersion||movedFood
movedBlood:=!vs.BloodInitialized||(vx-vs.LastBloodX)* (vx-vs.LastBloodX)+ (vz-vs.LastBloodZ)* (vz-vs.LastBloodZ) > AOIMoveRefreshSq
needBlood=needBlood||vs.LastBloodVersion!=s.BloodVersion||movedBlood}
pSnap:=make(map[string]*protocol.PlayerDTO,len(s.Entities))
for id,e:=range s.Entities{if id!=viewerID&&e.IsAI{dx:=e.X - vx
dz:=e.Z - vz
if dx*dx+dz*dz > AOIEntityRadiusSq{continue}}
dto:=protocol.EntityToDTO(e)
if vs!=nil{sig:=e.Name + "|" + e.Model + "|" + e.Diet
if !forceAux{if prevSig,known:=vs.KnownEntities[id];known&&prevSig==sig{dto.Name=""
dto.Model=""
dto.Diet=""} else{vs.KnownEntities[id]=sig}} else{vs.KnownEntities[id]=sig}}
pSnap[id]=dto}
if vs!=nil{for knownID:=range vs.KnownEntities{if _,ok:=pSnap[knownID];!ok{delete(vs.KnownEntities,knownID)}}}
var fSnap map[string]*protocol.WorldFoodDTO
if needFoods{fSnap=make(map[string]*protocol.WorldFoodDTO)
for id,f:=range s.Foods{dx:=f.X - vx
dz:=f.Z - vz
if dx*dx+dz*dz<=AOIAuxRadiusSq{fSnap[id]=protocol.FoodToDTO(f)}}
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
var events []protocol.CombatEventDTO
if len(s.PendingCombatEvents) > 0{for _,ev:=range s.PendingCombatEvents{if ev.IsKill||ev.AttackerID==viewerID||ev.TargetID==viewerID{events=append(events,protocol.CombatEventToDTO(ev))
continue}
dx:=ev.X - vx
dz:=ev.Z - vz
if dx*dx+dz*dz<=AOICombatRadiusSq{events=append(events,protocol.CombatEventToDTO(ev))}}}
var chats []protocol.ChatMessageDTO
if len(s.PendingChats) > 0{chats=protocol.MapChatsToDTO(s.PendingChats)}
return protocol.OutboundMessage{Type: "SYNC",Players: pSnap,Foods: fSnap,BloodTrails: bSnap,Events: events,Chats: chats,WorldTime: s.WorldTime,Weather: s.Weather,}}
```
### `internal/store/memory_store_test.go` | 3422B | 2026-12-04 15:09:10
```go
package store
import ("testing"
"dino-server-v2/internal/domain")
func TestBuildClientSyncLockedAOIAndAuxTracking(t *testing.T){st:=NewMemoryStore(nil,0.4)
st.Entities["p1"]=&domain.Entity{ID: "p1",X: 0,Z: 0,IsAI: false}
st.Entities["p2"]=&domain.Entity{ID: "p2",X: 800,Z: 800,IsAI: false}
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
// Players: p1 + p2 (far human) + bot-near; bot-far excluded for p1
if _,ok:=msg1.Players["p1"];!ok{t.Fatal("missing self")}
if _,ok:=msg1.Players["p2"];!ok{t.Fatal("missing distant human")}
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
### `internal/transport/client.go` | 2495B | 2026-12-04 23:33:34
```go
package transport
import ("log"
"sync"
"time"
"github.com/gorilla/websocket")
const (writeWait=10 * time.Second
pongWait=60 * time.Second
pingPeriod=(pongWait * 9) / 10
maxMessageSize=4096)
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
### `internal/transport/hub.go` | 4360B | 2026-12-04 23:33:34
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
var upgrader=websocket.Upgrader{ReadBufferSize: 2048,WriteBufferSize: 4096,CheckOrigin: func(r *http.Request) bool{return true},}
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
for _,client:=range snapshot{c:=client
fn(c.ID,c.SendQueueLen,func(msg []byte){if !c.TrySend(msg)&&!c.IsClosed(){h.Unregister(c)}})}}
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
### `internal/transport/router.go` | 3923B | 2026-12-04 23:09:25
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
chatMu sync.Mutex
lastChat map[string]time.Time}
func NewWSRouter(eng *engine.GameEngine) *WSRouter{return &WSRouter{engine: eng,lastChat: make(map[string]time.Time),}}
func (r *WSRouter) HandleMessage(clientID string,setName func(string),getName func() string,sendFn func([]byte) bool,rawMsg []byte,){var inbound protocol.InboundMessage
if err:=json.Unmarshal(rawMsg,&inbound);err!=nil{return}
switch inbound.Type{case "JOIN":if r.engine.HasPlayer(clientID){return}
var payload protocol.JoinPayload
if err:=json.Unmarshal(inbound.Payload,&payload);err!=nil{return}
name:=sanitizePlayerName(payload.Name)
if setName!=nil{setName(name)}
modelType:=strings.TrimSpace(payload.Model)
if modelType==""{modelType="trex"}
initResp:=r.engine.AddPlayerAndBuildInit(clientID,name,modelType)
if respBytes,err:=json.Marshal(initResp);err==nil{if !sendFn(respBytes){r.engine.RemovePlayer(clientID)
return}}
log.Printf("[Router] Player joined: %s (%s) model=%s",name,clientID,modelType)
case "LEAVE":r.engine.RemovePlayer(clientID)
r.chatMu.Lock()
delete(r.lastChat,clientID)
r.chatMu.Unlock()
case "RESPAWN":r.engine.RespawnPlayer(clientID)
case "MOVE":var payload protocol.MovePayload
if err:=json.Unmarshal(inbound.Payload,&payload);err==nil{r.engine.UpdatePlayerMove(clientID,payload.X,payload.Z,payload.Rotation,payload.AnimState)}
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
case "PACK_LEAVE":r.engine.LeavePack(clientID)}}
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
### `internal/world/biome.go` | 5173B | 2026-12-04 01:17:07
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
seaBlend:=1.0 - Smoothstep(-0.38,-0.14,c)
landRise:=Smoothstep(-0.14,0.25,c) * 7.5
highRise:=Smoothstep(0.18,0.55,c) * 20.0
contH:=0.9 - seaBlend*6.5 + landRise + highRise
rNoise:=Fbm2D(x*0.0016+7.1,z*0.0016-4.9,seed^0x517cc1b727220a95,2,2.0,0.5)
if rNoise < 0.0{rNoise=-rNoise}
riverFadeOrigin:=Smoothstep(45.0,90.0,distOrigin)
riverFactor:=(1.0 - Smoothstep(0.015,0.068,rNoise)) * (1.0 - Smoothstep(0.14,0.28,c)) * riverFadeOrigin
if riverFactor > 0.0{riverBed:=waterLevel - 1.65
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
### `internal/world/chunk_props.go` | 8700B | 2026-12-04 23:00:25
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
obstacles=validateAndAppendTreeTrunks(obstacles,x,z,s,maxY,0.65,biome.ID==BiomeSwamp,cfg,r2,r3,r4,pineTrunks,)}}}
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
### `internal/world/obstacles.go` | 3830B | 2026-12-04 22:26:39
```go
package world
import ("container/list"
"math"
"sync")
const defaultChunkCacheCap=512
type ChunkCoord struct{CX int64
CZ int64}
type chunkCacheEntry struct{key ChunkCoord
obstacles []RockObstacle}
type chunkLRUCache struct{mu sync.RWMutex
cap int
items map[ChunkCoord]*list.Element
order *list.List}
func newChunkLRUCache(capacity int) *chunkLRUCache{if capacity < 1{capacity=defaultChunkCacheCap}
return &chunkLRUCache{cap: capacity,items: make(map[ChunkCoord]*list.Element,capacity),order: list.New(),}}
func (c *chunkLRUCache) len() int{c.mu.RLock()
defer c.mu.RUnlock()
return len(c.items)}
func (c *chunkLRUCache) getOrBuild(key ChunkCoord,buildFn func() []RockObstacle) []RockObstacle{c.mu.RLock()
if elem,ok:=c.items[key];ok{obs:=elem.Value.(*chunkCacheEntry).obstacles
isFront:=elem==c.order.Front()
c.mu.RUnlock()
if isFront{return obs}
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
### `internal/world/world_test.go` | 3724B | 2026-12-04 19:02:38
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
