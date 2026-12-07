export interface LiveTuningConfig {
  // Di chuyển
  speedMult: number;
  accelSmooth: number;
  turnBankStrength: number;
  strideAnimMult: number;
  headLookStrength: number;
  tailSwayStrength: number;
  // Hiệu ứng & Đánh nhau
  bloodScale: number;
  bloodOpacity: number;
  dustIntensity: number;
  shockwaveOpacity: number;
  cameraPunch: number;
  hitStopMs: number;
  // Camera & Ngoại hình thú
  fovBase: number;
  camDistMult: number;
  skinRoughness: number;
  nightLift: number;
  // AI Bot (đồng bộ Go Server)
  botVsBot: boolean;
  botAggroScale: number;
  botFleeHpRatio: number;
  botSeparation: number;
}

export const DEFAULT_LIVE_TUNING: LiveTuningConfig = {
  speedMult: 1.0,
  accelSmooth: 10,
  turnBankStrength: 0.14,
  strideAnimMult: 1.0,
  headLookStrength: 1.0,
  tailSwayStrength: 1.0,
  bloodScale: 1.0,
  bloodOpacity: 0.78,
  dustIntensity: 1.0,
  shockwaveOpacity: 0.55,
  cameraPunch: 1.0,
  hitStopMs: 40,
  fovBase: 45,
  camDistMult: 1.0,
  skinRoughness: 0.76,
  nightLift: 0.25,
  botVsBot: true,
  botAggroScale: 1.0,
  botFleeHpRatio: 0.25,
  botSeparation: 1.4,
};

const STORAGE_KEY = "dino_live_tuning_v1";

function loadSavedTuning(): LiveTuningConfig {
  if (typeof window === "undefined") {
    return { ...DEFAULT_LIVE_TUNING };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_LIVE_TUNING };
    const parsed = JSON.parse(raw) as Partial<LiveTuningConfig>;
    return { ...DEFAULT_LIVE_TUNING, ...parsed };
  } catch {
    return { ...DEFAULT_LIVE_TUNING };
  }
}

export const liveTuningMutable: LiveTuningConfig = loadSavedTuning();

const listeners = new Set<() => void>();

export function subscribeLiveTuning(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function persistAndNotify(): void {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(liveTuningMutable));
    } catch {
      // Bỏ qua lỗi quota localStorage
    }
  }
  for (const fn of listeners) fn();
}

export function applyLiveTuning(patch: Partial<LiveTuningConfig>): LiveTuningConfig {
  Object.assign(liveTuningMutable, patch);
  persistAndNotify();
  return liveTuningMutable;
}

export function resetLiveTuning(): LiveTuningConfig {
  Object.assign(liveTuningMutable, DEFAULT_LIVE_TUNING);
  persistAndNotify();
  return liveTuningMutable;
}
