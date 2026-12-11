import envManifest from "../../../../shared/env_manifest.json";
import type { GraphicsQuality } from "../../types";

export interface LayerConfig {
  layerId: number;
  url: string;
  alphaMask: boolean;
  alphaCutoff: number;
  stageDelayMs: number;
  nearTargetTris: number;
  farTargetTris: number;
  maxSubMeshes?: number;
}

export interface QualityLodConfig {
  treeNear: number;
  treeFar: number;
  rockNear: number;
  rockFar: number;
  detailDist: number;
}

export const PROP_LAYER_CONFIGS: LayerConfig[] = [
  {
    layerId: 0,
    url: `/${envManifest.rockMossSet}`,
    alphaMask: false,
    alphaCutoff: 0,
    stageDelayMs: 30,
    nearTargetTris: 1600,
    farTargetTris: 500,
    maxSubMeshes: 1,
  },
  {
    layerId: 1,
    url: `/${envManifest.rockPittedMossy}`,
    alphaMask: false,
    alphaCutoff: 0,
    stageDelayMs: 90,
    nearTargetTris: 1600,
    farTargetTris: 500,
    maxSubMeshes: 1,
  },
  {
    layerId: 2,
    url: `/${envManifest.spruceTree}`,
    alphaMask: true,
    alphaCutoff: 0.42,
    stageDelayMs: 180,
    nearTargetTris: 4600,
    farTargetTris: 1600,
  },
  {
    layerId: 3,
    url: `/${envManifest.pineSapling}`,
    alphaMask: true,
    alphaCutoff: 0.42,
    stageDelayMs: 300,
    nearTargetTris: 5200,
    farTargetTris: 1800,
  },
  {
    layerId: 4,
    url: `/${envManifest.fern}`,
    alphaMask: true,
    alphaCutoff: 0.42,
    stageDelayMs: 450,
    nearTargetTris: 1500,
    farTargetTris: 0,
  },
  {
    layerId: 5,
    url: `/${envManifest.weed}`,
    alphaMask: true,
    alphaCutoff: 0.42,
    stageDelayMs: 600,
    nearTargetTris: 1600,
    farTargetTris: 0,
  },
  {
    layerId: 6,
    url: `/${envManifest.broadleafTree}`,
    alphaMask: true,
    alphaCutoff: 0.42,
    stageDelayMs: 520,
    nearTargetTris: 4600,
    farTargetTris: 1400,
  },
];

export const QUALITY_LOD_SETTINGS: Record<GraphicsQuality, QualityLodConfig> = {
  low: {
    treeNear: 85,
    treeFar: 230,
    rockNear: 75,
    rockFar: 210,
    detailDist: 75,
  },
  medium: {
    treeNear: 135,
    treeFar: 310,
    rockNear: 110,
    rockFar: 270,
    detailDist: 120,
  },
  high: {
    treeNear: 195,
    treeFar: 400,
    rockNear: 160,
    rockFar: 350,
    detailDist: 175,
  },
};