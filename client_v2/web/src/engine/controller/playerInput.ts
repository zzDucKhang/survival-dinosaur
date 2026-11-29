import { ipcSocket } from "../../services/ipcSocket";
import { soundEngine } from "../../services/soundEngine";
import { localEngineMutable, playersMutable } from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
import type { AnimState } from "../../types";

export class PlayerInputController {
  public forward = false;
  public backward = false;
  public left = false;
  public right = false;
  public sprint = false;
  public rightMouseHeld = false;

  public mouseDeltaX = 0;
  public mouseDeltaY = 0;
  public wheelDelta = 0;
  public pendingOneShot: { anim: AnimState; duration: number } | null = null;

  private readonly canvas: HTMLCanvasElement;
  private lastMouseX = 0;
  private lastMouseY = 0;
  private localSpecialLockUntil = 0;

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

    // Chiến đấu, tương tác, đánh hơi, gầm
    if (e.code === "Space" || e.code === "KeyF") {
      e.preventDefault();
      this.pendingOneShot = { anim: "bite", duration: 0.55 };
      ipcSocket.sendAttack("bite");
    } else if (e.code === "KeyE") {
      this.pendingOneShot = { anim: "tail", duration: 0.7 };
      ipcSocket.sendAttack("tail");
    } else if (
      e.code === "KeyV" &&
      specialCd <= 0 &&
      performance.now() >= this.localSpecialLockUntil
    ) {
      this.localSpecialLockUntil = performance.now() + 450;
      ipcSocket.markLocalSpecialAudio();
      localEngineMutable.pendingSpecialFromHud = true;
      soundEngine.playSpecial();
    } else if (e.code === "KeyG") {
      this.pendingOneShot = { anim: "bite", duration: 0.5 };
      ipcSocket.sendInteract();
    } else if (e.code === "KeyC") {
      ipcSocket.sendCrouch(!isCrouching);
    } else if (e.code === "KeyQ") {
      ipcSocket.triggerScent();
    } else if (e.code === "KeyR" || e.code === "Digit1") {
      this.pendingOneShot = { anim: "roar", duration: 0.9 };
      ipcSocket.sendRoar(1);
    } else if (e.code === "Digit2") {
      this.pendingOneShot = { anim: "roar", duration: 0.8 };
      ipcSocket.sendRoar(2);
    } else if (e.code === "Digit3") {
      this.pendingOneShot = { anim: "roar", duration: 0.9 };
      ipcSocket.sendRoar(3);
    } else if (e.code === "Digit4") {
      this.pendingOneShot = { anim: "roar", duration: 0.8 };
      ipcSocket.sendRoar(4);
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
        this.pendingOneShot = { anim: "bite", duration: 0.55 };
        ipcSocket.sendAttack("bite");
      }
    }
  };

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