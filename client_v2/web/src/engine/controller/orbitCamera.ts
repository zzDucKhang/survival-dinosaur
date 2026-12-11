import * as THREE from "three";
import { getDinoSpec } from "../../config/species";
import { liveTuningMutable } from "../../store/liveTuning";
import { localEngineMutable } from "../../store/mutableCache";
import type { AnimState } from "../../types";
import { floatingOrigin } from "../floatingOrigin";
import type { IWorldMathEngine } from "../wasmBridge";
import type { PlayerInputController } from "./playerInput";

export class OrbitCameraController {
  private readonly math: IWorldMathEngine;
  private readonly targetPos = new THREE.Vector3();

  private yaw = 0;
  private pitch = 0.28;
  private zoomDist = 10.5;
  private lobbyAngle = 0;
  private smoothPivotY = 0;
  private currentFov = 45;
  private shakeTrauma = 0;
  private shakeTime = 0;
  private jolt = 0;
  private punchX = 0;
  private punchZ = 0;

  constructor(math: IWorldMathEngine) {
    this.math = math;
  }

  public resetForSpecies(modelId: string): void {
    const spec = getDinoSpec(modelId);
    this.zoomDist = spec.client.camDistance;
  }

  public getRelativeLook(
    playerRot: number,
    rightMouseHeld: boolean,
  ): { yaw: number; pitch: number } {
    if (!rightMouseHeld) return { yaw: 0, pitch: 0 };
    let diff = (this.yaw - playerRot) % (Math.PI * 2);
    if (diff > Math.PI) diff -= Math.PI * 2;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return { yaw: diff, pitch: (this.pitch - 0.28) * 0.65 };
  }

  public updateLobby(
    dt: number,
    camera: THREE.PerspectiveCamera,
    input: PlayerInputController,
  ): void {
    input.consumeCameraDeltas();
    this.lobbyAngle += dt * 0.08;
    const r = 68;
    const cx = Math.cos(this.lobbyAngle) * r;
    const cz = Math.sin(this.lobbyAngle) * r;
    const cy = this.math.get_mesh_terrain_height(cx, cz) + 24;
    camera.position.set(
      cx - floatingOrigin.originX,
      cy,
      cz - floatingOrigin.originZ,
    );
    camera.lookAt(
      15 - floatingOrigin.originX,
      2,
      -15 - floatingOrigin.originZ,
    );
    if (Math.abs(camera.fov - 45) > 0.1) {
      camera.fov = 45;
      camera.updateProjectionMatrix();
    }
  }

  public updateInGame(
    dt: number,
    camera: THREE.PerspectiveCamera,
    input: PlayerInputController,
    playerPos: THREE.Vector3,
    playerRot: number,
    modelId: string,
    growth: number,
    restBlend: number,
    anim: AnimState,
    dinoScaleMultiplier: number,
  ): void {
    const deltas = input.consumeCameraDeltas();
    if (input.rightMouseHeld) {
      const sens = 0.0055;
      this.yaw -= deltas.dx * sens;
      this.pitch = Math.max(
        -1.35,
        Math.min(1.32, this.pitch + deltas.dy * sens),
      );
    }
    if (deltas.wheel !== 0) {
      this.zoomDist = Math.max(
        4,
        Math.min(34, this.zoomDist + deltas.wheel * 1.1),
      );
    }

    // Tự căn camera về sau lưng nhanh hơn khi chạy thẳng hoặc rẽ A/D (nếu không giữ chuột phải)
    const movingFwd = input.forward && !input.backward;
    const isTurning = input.left !== input.right;
    if ((movingFwd || isTurning) && !input.rightMouseHeld) {
      let diff = (playerRot - this.yaw) % (Math.PI * 2);
      if (diff > Math.PI) diff -= Math.PI * 2;
      if (diff < -Math.PI) diff += Math.PI * 2;
      const followRate = movingFwd ? 4.2 : 2.6;
      this.yaw += diff * Math.min(1, dt * followRate);
    }

    // FOV mở rộng nhẹ khi chạy nhanh
    const baseFov = liveTuningMutable.fovBase;
    const targetFov = anim === "run" ? baseFov + 5.85 : baseFov;
    this.currentFov += (targetFov - this.currentFov) * Math.min(1, dt * 6);
    if (Math.abs(camera.fov - this.currentFov) > 0.05) {
      camera.fov = this.currentFov;
      camera.updateProjectionMatrix();
    }

    const spec = getDinoSpec(modelId);
    const totalMult =
      this.math.calc_growth_visual_scale(growth) * dinoScaleMultiplier;
    const rawPivotY =
      playerPos.y + spec.client.lookAtY * totalMult * (1 - restBlend * 0.3) + 0.6;
    if (Math.abs(rawPivotY - this.smoothPivotY) > 8) {
      this.smoothPivotY = rawPivotY;
    } else {
      this.smoothPivotY +=
        (rawPivotY - this.smoothPivotY) * Math.min(1, dt * 14);
    }

    const groundAtPlayer = this.math.get_entity_ground_height(
      playerPos.x,
      playerPos.z,
    );
    const flyDistMult = playerPos.y > groundAtPlayer + 1.0 ? 1.25 : 1.0;
    const dist =
      this.zoomDist *
      liveTuningMutable.camDistMult *
      (0.7 + 0.35 * totalMult) *
      flyDistMult;
    const horiz = Math.cos(this.pitch) * dist;
    const camX = playerPos.x - Math.sin(this.yaw) * horiz;
    const camZ = playerPos.z - Math.cos(this.yaw) * horiz;
    const desiredY = this.smoothPivotY + Math.sin(this.pitch) * dist;
    const minY = this.math.get_mesh_terrain_height(camX, camZ) + 0.9;
    const actualY = Math.max(desiredY, minY);
    const skyTilt = Math.max(0, actualY - desiredY);

    this.targetPos.set(
      camX - floatingOrigin.originX,
      actualY,
      camZ - floatingOrigin.originZ,
    );
    if (camera.position.distanceToSquared(this.targetPos) > 64 * 64) {
      camera.position.copy(this.targetPos);
    } else {
      camera.position.lerp(this.targetPos, Math.min(1, dt * 12));
    }

    if (localEngineMutable.cameraShakeIntensity > 0) {
      this.shakeTrauma = Math.min(
        1,
        this.shakeTrauma + localEngineMutable.cameraShakeIntensity,
      );
      localEngineMutable.cameraShakeIntensity = 0;
    }
    if (localEngineMutable.cameraJolt > 0) {
      this.jolt = Math.min(0.26, this.jolt + localEngineMutable.cameraJolt);
      localEngineMutable.cameraJolt = 0;
    }
    if (localEngineMutable.cameraPunchX !== 0 || localEngineMutable.cameraPunchZ !== 0) {
      this.punchX = localEngineMutable.cameraPunchX;
      this.punchZ = localEngineMutable.cameraPunchZ;
      localEngineMutable.cameraPunchX = 0;
      localEngineMutable.cameraPunchZ = 0;
    }
    this.shakeTrauma = Math.max(0, this.shakeTrauma - dt * 2.4);
    this.jolt = Math.max(0, this.jolt - dt * 7.5);
    const punchDecay = Math.max(0, 1 - dt * 10);
    this.punchX *= punchDecay;
    this.punchZ *= punchDecay;
    this.shakeTime += dt;

    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeTrauma > 0.005) {
      const shake = this.shakeTrauma * this.shakeTrauma * 0.48;
      shakeX = Math.sin(this.shakeTime * 53.0) * shake;
      shakeY = Math.sin(this.shakeTime * 41.0 + 1.3) * shake * 0.8;
      camera.position.x += shakeX;
      camera.position.y += shakeY;
    }
    if (this.jolt > 0.001) {
      camera.position.x += Math.sin(this.shakeTime * 48) * this.jolt * 0.18;
      camera.position.y += Math.cos(this.shakeTime * 54) * this.jolt * 0.14;
    }
    if (Math.abs(this.punchX) > 0.001 || Math.abs(this.punchZ) > 0.001) {
      camera.position.x += this.punchX;
      camera.position.z += this.punchZ;
    }

    camera.lookAt(
      playerPos.x - floatingOrigin.originX + shakeX * 0.45,
      this.smoothPivotY + skyTilt + shakeY * 0.45,
      playerPos.z - floatingOrigin.originZ,
    );
  }
}