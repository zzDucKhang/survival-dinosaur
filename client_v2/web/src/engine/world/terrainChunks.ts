import * as THREE from "three";
import envManifest from "../../../../shared/env_manifest.json";
import type { IWorldMathEngine } from "../wasmBridge";
import { bindShadowMaterial } from "./shadowCascades";

const CHUNK_GRID = 4; // 4×4 = 16 mảnh địa hình độc lập

export class TerrainChunkSystem {
  private readonly group = new THREE.Group();
  private readonly material: THREE.MeshLambertMaterial;
  private readonly texture: THREE.Texture;
  private readonly geometries: THREE.BufferGeometry[] = [];

  constructor(scene: THREE.Scene, math: IWorldMathEngine) {
    const texLoader = new THREE.TextureLoader();
    this.texture = texLoader.load(`/${envManifest.groundDiffuse}`);
    this.texture.wrapS = THREE.RepeatWrapping;
    this.texture.wrapT = THREE.RepeatWrapping;
    this.texture.repeat.set(88, 88);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 4;

    this.material = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      map: this.texture,
      vertexColors: true,
    });
    bindShadowMaterial(this.material);

    for (let cz = 0; cz < CHUNK_GRID; cz++) {
      for (let cx = 0; cx < CHUNK_GRID; cx++) {
        math.build_terrain_chunk(cx, cz, CHUNK_GRID);
        const positions = math.take_terrain_positions();
        const normals = math.take_terrain_normals();
        const uvs = math.take_terrain_uvs();
        const colors = math.take_terrain_colors();
        const indices = math.take_terrain_indices();

        const geom = new THREE.BufferGeometry();
        geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        geom.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
        geom.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
        geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
        geom.setIndex(new THREE.BufferAttribute(indices, 1));
        geom.computeBoundingSphere();
        geom.computeBoundingBox();

        const mesh = new THREE.Mesh(geom, this.material);
        mesh.receiveShadow = true;
        mesh.castShadow = false;
        mesh.frustumCulled = true; // Chỉ vẽ những mảnh đất nằm trong tầm nhìn camera
        mesh.matrixAutoUpdate = false;
        mesh.updateMatrix();
        this.group.add(mesh);
        this.geometries.push(geom);
      }
    }

    scene.add(this.group);
  }

  public dispose(scene: THREE.Scene): void {
    scene.remove(this.group);
    for (const g of this.geometries) g.dispose();
    this.geometries.length = 0;
    this.material.dispose();
    this.texture.dispose();
  }
}