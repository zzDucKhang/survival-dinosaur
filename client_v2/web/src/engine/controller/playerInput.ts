import { getDinoSpec } from "../../config/species";
import { ipcSocket } from "../../services/ipcSocket";
import { soundEngine } from "../../services/soundEngine";
import {
  foodsMutable,
  localEngineMutable,
  localTransformMutable,
  playersMutable,
} from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
import type { AnimState } from "../../types";
import { getLoadedWorldMathEngine } from "../wasmBridge";

export type QueuedAction =
  | "bite"
  | "tail"
  | "special"
  | "interact"
  | "roar1"
  | "roar2"
  | "roar3"
  | "roar4";

export class PlayerInputController {
  public forward = false;
  public backward = false;
  public left = false;
  public right = false;
  public sprint = false;
  public flyUpHeld = false;
  public flyDownHeld = false;
  public rightMouseHeld = false;

  public mouseDeltaX = 0;
  public mouseDeltaY = 0;
  public wheelDelta = 0;
  public pendingOneShot: {
    anim: AnimState;
    duration?: number;
    callType?: number;
  } | null = null;
  public sniffTriggeredAt = 0;

  private readonly canvas: HTMLCanvasElement;
  private lastMouseX = 0;
  private lastMouseY = 0;
  private localSpecialLockUntil = 0;
  private lastBiteAt = 0;
  private lastTailAt = 0;
  private lastInteractAt = 0;
  private spaceHeld = false;
  private spaceDownAt = 0;
  private spaceTakeoffFired = false;
  private pendingTakeoff = false;
  private queuedAction: QueuedAction | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("mousemove", this.onMouseMove);
    window.addEventListener("mouseup", this.onMouseUp);
    window.addEventListener("blur", this.onBlur);
    this.canvas.addEventListener("mousedown", this.onMouseDown);
    this.canvas.addEventListener("wheel", this.onWheel, { passive: false });
    this.canvas.addEventListener("contextmenu", this.onContextMenu);
  }

  public clearMovement(): void {
    this.forward = false;
    this.backward = false;
    this.left = false;
    this.right = false;
    this.sprint = false;
    this.flyUpHeld = false;
    this.flyDownHeld = false;
    this.spaceHeld = false;
    this.spaceTakeoffFired = false;
    this.pendingTakeoff = false;
    this.queuedAction = null;
  }

  public updateFlightHold(canFly: boolean, isFlying: boolean): void {
    if (!canFly) {
      this.flyUpHeld = false;
      this.flyDownHeld = false;
      this.pendingTakeoff = false;
      return;
    }
    if (this.spaceHeld) {
      if (isFlying) {
        this.flyUpHeld = true;
      } else if (performance.now() - this.spaceDownAt >= 240) {
        this.flyUpHeld = true;
        if (!this.spaceTakeoffFired) {
          this.spaceTakeoffFired = true;
          this.pendingTakeoff = true;
        }
      }
    } else {
      this.flyUpHeld = false;
    }
  }

  public consumeTakeoff(): boolean {
    if (!this.pendingTakeoff) return false;
    this.pendingTakeoff = false;
    return true;
  }

  public flushQueuedAction(): void {
    if (!this.queuedAction) return;
    const next = this.queuedAction;
    this.queuedAction = null;
    const st = useGameStore.getState();
    const me = this.getLocalPlayer();
    if (!st.isJoined || localEngineMutable.inputBlockedByUi || !me || me.isDead || me.isResting) {
      return;
    }
    this.executeAction(next);
  }

  private tryTriggerOrQueue(action: QueuedAction): void {
    const rem = localEngineMutable.activeActionRemaining;
    if (rem > 0) {
      if (rem <= 0.22) {
        this.queuedAction = action;
      }
      return;
    }
    this.executeAction(action);
  }

  private executeAction(action: QueuedAction): void {
    const st = useGameStore.getState();
    const me = this.getLocalPlayer();
    const specialCd = me?.specialCd ?? 0;
    const now = performance.now();

    switch (action) {
      case "bite":
        if (now - this.lastBiteAt >= 750) {
          this.lastBiteAt = now;
          this.pendingOneShot = { anim: "bite" };
          ipcSocket.sendAttack("bite");
        }
        break;
      case "tail":
        if (now - this.lastTailAt >= 1100) {
          this.lastTailAt = now;
          this.pendingOneShot = { anim: "tail" };
          ipcSocket.sendAttack("tail");
        }
        break;
      case "special":
        if (specialCd <= 0 && now >= this.localSpecialLockUntil) {
          this.localSpecialLockUntil = now + 450;
          ipcSocket.markLocalSpecialAudio();
          localEngineMutable.pendingSpecialFromHud = true;
          soundEngine.playSpecial();
        }
        break;
      case "interact":
        if (now - this.lastInteractAt >= 850) {
          const interactAnim = this.detectNearbyInteractAnim(
            st.selectedModel,
            me?.thirst ?? 90,
          );
          if (interactAnim) {
            this.lastInteractAt = now;
            this.pendingOneShot = { anim: interactAnim };
            ipcSocket.sendInteract();
          }
        }
        break;
      case "roar1":
        this.pendingOneShot = { anim: "roar", callType: 1 };
        ipcSocket.sendRoar(1);
        break;
      case "roar2":
        this.pendingOneShot = { anim: "roar", callType: 2 };
        ipcSocket.sendRoar(2);
        break;
      case "roar3":
        this.pendingOneShot = { anim: "roar", callType: 3 };
        ipcSocket.sendRoar(3);
        break;
      case "roar4":
        this.pendingOneShot = { anim: "roar", callType: 4 };
        ipcSocket.sendRoar(4);
        break;
    }
  }

  public consumeCameraDeltas(): { dx: number; dy: number; wheel: number } {
    const out = {
      dx: this.mouseDeltaX,
      dy: this.mouseDeltaY,
      wheel: this.wheelDelta,
    };
    this.mouseDeltaX = 0;
    this.mouseDeltaY = 0;
    this.wheelDelta = 0;
    return out;
  }

  private getLocalPlayer() {
    const st = useGameStore.getState();
    return st.myId ? playersMutable[st.myId] : undefined;
  }

  private isInputBlocked(target: EventTarget | null): boolean {
    const tag = (target as HTMLElement | null)?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return true;
    const st = useGameStore.getState();
    const me = st.myId ? playersMutable[st.myId] : undefined;
    return !st.isJoined || localEngineMutable.inputBlockedByUi || Boolean(me?.isDead);
  }

  private readonly onKeyDown = (e: KeyboardEvent): void => {
    if (this.isInputBlocked(e.target)) return;

    const st = useGameStore.getState();
    const me = this.getLocalPlayer();
    const isResting = Boolean(me?.isResting);
    const restUnlockLeft = me?.restUnlockLeft ?? 0;
    const isCrouching = Boolean(me?.isCrouching);
    const specialCd = me?.specialCd ?? 0;

    if (!e.repeat) {
      if (e.code === "KeyH") {
        if (localEngineMutable.activeActionRemaining > 0) return;
        if (!isResting) {
          this.clearMovement();
          ipcSocket.sendToggleRest();
          soundEngine.playRest(true);
        } else if (restUnlockLeft <= 0) {
          ipcSocket.sendToggleRest();
          soundEngine.playRest(false);
        }
        return;
      }
      if (e.code === "KeyN") {
        st.toggleNightVision();
        return;
      }
      if (e.code === "KeyT") {
        ipcSocket.rotateModel90();
        return;
      }
      if (e.code === "BracketLeft") {
        st.setDinoScaleMultiplier(st.dinoScaleMultiplier - 0.1);
        return;
      }
      if (e.code === "BracketRight") {
        st.setDinoScaleMultiplier(st.dinoScaleMultiplier + 0.1);
        return;
      }
    }

    if (isResting) {
      this.clearMovement();
      return;
    }

    // Di chuyển WASD / Mũi tên + Shift chạy nhanh (tránh xung đột phím Alt+D mở thanh URL trình duyệt)
    switch (e.code) {
      case "KeyW":
      case "ArrowUp":
        this.forward = true;
        break;
      case "KeyS":
      case "ArrowDown":
        this.backward = true;
        break;
      case "KeyA":
      case "ArrowLeft":
        this.left = true;
        break;
      case "KeyD":
      case "ArrowRight":
        this.right = true;
        break;
      case "ShiftLeft":
      case "ShiftRight":
        this.sprint = true;
        break;
      case "AltLeft":
      case "AltRight":
        e.preventDefault();
        break;
    }

    if (e.repeat) return;

    // Chiến đấu, tương tác, đánh hơi, gầm, bay 3D
    const now = performance.now();
    const spec = getDinoSpec(st.selectedModel);
    const canFly = Boolean(spec.canFly || me?.canFly);
    const isFlying = localTransformMutable.isFlying || Boolean(me?.isFlying);

    if (e.code === "Space") {
      e.preventDefault();
      if (canFly) {
        this.spaceHeld = true;
        this.spaceDownAt = now;
        this.spaceTakeoffFired = false;
        if (isFlying) {
          this.flyUpHeld = true;
        } else {
          const groundY =
            getLoadedWorldMathEngine()?.get_entity_ground_height(
              localTransformMutable.x,
              localTransformMutable.z,
            ) ?? localTransformMutable.y;
          if (localTransformMutable.y > groundY + 1.0) {
            this.flyUpHeld = true;
            this.spaceTakeoffFired = true;
            this.pendingTakeoff = true;
          }
        }
      } else {
        this.tryTriggerOrQueue("bite");
      }
    } else if (e.code === "KeyF") {
      e.preventDefault();
      this.tryTriggerOrQueue("bite");
    } else if (e.code === "KeyE") {
      this.tryTriggerOrQueue("tail");
    } else if (e.code === "KeyV") {
      if (specialCd <= 0 && now >= this.localSpecialLockUntil) {
        this.tryTriggerOrQueue("special");
      }
    } else if (e.code === "KeyG") {
      this.tryTriggerOrQueue("interact");
    } else if (e.code === "KeyX") {
      ipcSocket.sendCarryToggle();
    } else if (e.code === "KeyC") {
      if (canFly && isFlying) {
        this.flyDownHeld = true;
      } else {
        ipcSocket.sendCrouch(!isCrouching);
      }
    } else if (e.code === "KeyQ") {
      this.sniffTriggeredAt = now;
      ipcSocket.triggerScent();
    } else if (e.code === "KeyR" || e.code === "Digit1") {
      this.tryTriggerOrQueue("roar1");
    } else if (e.code === "Digit2") {
      this.tryTriggerOrQueue("roar2");
    } else if (e.code === "Digit3") {
      this.tryTriggerOrQueue("roar3");
    } else if (e.code === "Digit4") {
      this.tryTriggerOrQueue("roar4");
    }
  };

  private readonly onKeyUp = (e: KeyboardEvent): void => {
    switch (e.code) {
      case "KeyW":
      case "ArrowUp":
        this.forward = false;
        break;
      case "KeyS":
      case "ArrowDown":
        this.backward = false;
        break;
      case "KeyA":
      case "ArrowLeft":
        this.left = false;
        break;
      case "KeyD":
      case "ArrowRight":
        this.right = false;
        break;
      case "ShiftLeft":
      case "ShiftRight":
        this.sprint = false;
        break;
      case "Space":
        if (this.spaceHeld) {
          const heldMs = performance.now() - this.spaceDownAt;
          const wasFlying = localTransformMutable.isFlying;
          this.spaceHeld = false;
          this.flyUpHeld = false;
          if (
            !wasFlying &&
            heldMs < 240 &&
            !this.spaceTakeoffFired &&
            !this.isInputBlocked(null)
          ) {
            this.tryTriggerOrQueue("bite");
          }
        }
        break;
      case "KeyC":
        this.flyDownHeld = false;
        break;
      case "AltLeft":
      case "AltRight":
        e.preventDefault();
        break;
    }
  };

  private readonly onMouseDown = (e: MouseEvent): void => {
    if (this.isInputBlocked(null)) return;
    if (e.button === 2) {
      this.rightMouseHeld = true;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
    } else if (e.button === 0 && !this.rightMouseHeld) {
      const me = this.getLocalPlayer();
      if (!me?.isResting) {
        this.tryTriggerOrQueue("bite");
      }
    }
  };

  private detectNearbyInteractAnim(
    modelId: string,
    thirst: number,
  ): "drink" | "eat" | null {
    const px = localTransformMutable.x;
    const pz = localTransformMutable.z;
    const nearWater = getLoadedWorldMathEngine()?.is_near_water(px, pz) ?? false;
    if (nearWater && thirst < 99) {
      return "drink";
    }
    const spec = getDinoSpec(modelId);
    const desiredFood = spec.diet === "carnivore" ? "meat" : "plant";
    for (const id in foodsMutable) {
      const f = foodsMutable[id];
      if (
        f &&
        f.type === desiredFood &&
        f.amount > 0 &&
        (f.x - px) ** 2 + (f.z - pz) ** 2 < 64
      ) {
        return "eat";
      }
    }
    return null;
  }

  private readonly onMouseMove = (e: MouseEvent): void => {
    if (!this.rightMouseHeld) return;
    this.mouseDeltaX += e.clientX - this.lastMouseX;
    this.mouseDeltaY += e.clientY - this.lastMouseY;
    this.lastMouseX = e.clientX;
    this.lastMouseY = e.clientY;
  };

  private readonly onMouseUp = (e: MouseEvent): void => {
    if (e.button === 2) {
      this.rightMouseHeld = false;
    }
  };

  private readonly onWheel = (e: WheelEvent): void => {
    if (this.isInputBlocked(null)) return;
    e.preventDefault();
    this.wheelDelta += Math.sign(e.deltaY);
  };

  private readonly onContextMenu = (e: MouseEvent): void => {
    e.preventDefault();
  };

  private readonly onBlur = (): void => {
    this.clearMovement();
    this.rightMouseHeld = false;
  };

  public detach(): void {
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("mousemove", this.onMouseMove);
    window.removeEventListener("mouseup", this.onMouseUp);
    window.removeEventListener("blur", this.onBlur);
    this.canvas.removeEventListener("mousedown", this.onMouseDown);
    this.canvas.removeEventListener("wheel", this.onWheel);
    this.canvas.removeEventListener("contextmenu", this.onContextMenu);
  }
}