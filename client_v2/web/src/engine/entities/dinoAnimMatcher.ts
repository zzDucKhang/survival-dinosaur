import * as THREE from "three";
import type { AnimState, DinoSpec } from "../../types";

export interface MatchedClip {
  clip: THREE.AnimationClip;
  speedMult: number;
}

export const ALL_DINO_STATES: AnimState[] = [
  "idle",
  "walk",
  "run",
  "swim",
  "bite",
  "special",
  "roar",
  "tail",
  "rest",
  "eat",
  "drink",
  "hit",
  "death",
];

const EXCLUDED_ANIM_KEYWORDS = [
  "human",
  "stun",
  "shake",
  "sneeze",
  "climb",
];

const DEATH_OR_HIT_KEYWORDS = [
  "death",
  "die",
  "dead",
  "fall",
  "wounded",
  "hit",
];

const COMBAT_OR_ROAR_KEYWORDS = [
  "bite",
  "chomp",
  "attack",
  "roar",
  "bellow",
  "scream",
  "screech",
  "alert",
  "tail",
  "whip",
  "swipe",
  "horn",
  "headbutt",
  "butt",
  "strike",
  "stomp",
  "ultimatum",
];

const EXACT_CLIPS: Record<AnimState, string[]> = {
  idle: ["look forward", "idle", "idle investigate loop", "idle investigate", "idle2"],
  walk: ["walk", "walk loop", "slowwalk", "walk slow loop"],
  run: ["run", "sprint loop", "run head loop"],
  swim: ["swim", "walk", "walk loop", "slowwalk"],
  bite: ["bite", "attack", "chase bite", "sideswipe"],
  special: ["flame blast", "bite", "attack", "chase bite"],
  roar: ["roar", "bellow", "alert_start", "attack2"],
  tail: ["attack_tail", "tailwhip", "bite 90 left", "sideswipe", "attack2"],
  rest: ["sleep", "rest", "look forward", "idle", "idle2"],
  eat: ["eat", "graze", "idle investigate", "nosedirt", "bite"],
  drink: ["drink", "idle investigate", "nosedirt", "idle"],
  hit: ["hit head 2", "wounded_hit_react", "hit_to_wounded", "hit"],
  death: ["death", "idle_death_front", "die", "fall"],
};

const KEYWORD_CLIPS: Record<AnimState, string[]> = {
  idle: ["look forward", "idle", "stand", "wait", "breathe", "rest"],
  walk: ["walk", "trot", "step", "move", "locomotion", "run", "sprint"],
  run: ["sprint", "run", "gallop", "chase", "walk"],
  swim: ["swim", "walk", "trot", "step", "idle", "stand"],
  bite: ["bite", "chomp", "horn", "headbutt", "strike", "attack", "eat"],
  special: ["flame", "blast", "bite", "attack", "strike"],
  roar: ["roar", "bellow", "screech", "call", "scream", "alert", "nosedirt"],
  tail: ["tail", "whip", "swipe", "stomp", "attack2", "attack"],
  rest: ["sleep", "rest", "sit", "lie", "crouch", "look forward", "idle", "stand"],
  eat: ["eat", "graze", "investigate", "nosedirt", "idle", "stand"],
  drink: ["drink", "investigate", "nosedirt", "idle", "stand"],
  hit: ["hit", "wounded", "hurt"],
  death: ["death", "die", "fall", "dead"],
};

const ONE_SHOT_BOUNDS: Partial<Record<AnimState, [number, number]>> = {
  bite: [0.65, 0.95],
  special: [0.9, 1.55],
  tail: [0.75, 1.15],
  eat: [1.1, 1.55],
  drink: [1.1, 1.55],
  roar: [1.1, 1.9],
  hit: [0.35, 0.55],
};

export function clampOneShotDuration(
  state: AnimState,
  rawDuration: number,
): { duration: number; speedMult: number } {
  const bounds = ONE_SHOT_BOUNDS[state];
  if (!bounds || !Number.isFinite(rawDuration) || rawDuration <= 0.05) {
    return { duration: rawDuration > 0.05 ? rawDuration : 0.65, speedMult: 1.0 };
  }
  const [minDur, maxDur] = bounds;
  if (rawDuration > maxDur) {
    return { duration: maxDur, speedMult: rawDuration / maxDur };
  }
  if (rawDuration < minDur) {
    return { duration: minDur, speedMult: rawDuration / minDur };
  }
  return { duration: rawDuration, speedMult: 1.0 };
}

export function isOneShotAnim(state: AnimState): boolean {
  return (
    state === "bite" ||
    state === "special" ||
    state === "roar" ||
    state === "tail" ||
    state === "eat" ||
    state === "drink" ||
    state === "hit" ||
    state === "death"
  );
}

function isExcludedName(name: string, state: AnimState): boolean {
  if (EXCLUDED_ANIM_KEYWORDS.some((bad) => name.includes(bad))) return true;
  if (state !== "hit" && state !== "death") {
    return DEATH_OR_HIT_KEYWORDS.some((bad) => name.includes(bad));
  }
  return false;
}

function isTailClip(name: string): boolean {
  return name.includes("tail") || name.includes("whip");
}

function isCombatOrRoarClip(name: string): boolean {
  return COMBAT_OR_ROAR_KEYWORDS.some((kw) => name.includes(kw));
}

function isTransitionClip(name: string): boolean {
  return (
    name.includes("stop") ||
    name.includes("start") ||
    name.includes(" out") ||
    name.includes("to ") ||
    name.includes("back")
  );
}

export function findClipByName(
  clipName: string | undefined,
  clips: THREE.AnimationClip[],
): THREE.AnimationClip | null {
  if (!clipName || clips.length === 0) return null;
  const target = clipName.toLowerCase().trim();
  return clips.find((c) => c.name.toLowerCase().trim() === target) ?? null;
}

export function matchDinoClip(
  state: AnimState,
  clips: THREE.AnimationClip[],
  spec?: DinoSpec,
): MatchedClip | null {
  if (clips.length === 0) return null;

  const explicitName =
    spec?.animClips?.[state as keyof NonNullable<DinoSpec["animClips"]>] ??
    (state === "hit" ? spec?.animClips?.hurt : undefined);
  if (typeof explicitName === "string") {
    const explicitClip = findClipByName(explicitName, clips);
    if (explicitClip) {
      const speedMult =
        state === "bite" && spec?.animClips?.biteSpeed
          ? spec.animClips.biteSpeed
          : 1.0;
      return { clip: explicitClip, speedMult };
    }
  }

  const named = clips
    .map((clip) => ({ name: clip.name.toLowerCase(), clip }))
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const exact of EXACT_CLIPS[state]) {
    const found = named.find((c) => c.name === exact);
    if (found) return { clip: found.clip, speedMult: 1.0 };
  }

  for (const kw of KEYWORD_CLIPS[state]) {
    const found = named.find((c) => {
      if (!c.name.includes(kw) || isExcludedName(c.name, state)) return false;
      if (state !== "tail" && isTailClip(c.name)) return false;
      if (
        (state === "walk" || state === "run" || state === "idle" || state === "rest") &&
        (isCombatOrRoarClip(c.name) || isTransitionClip(c.name))
      ) {
        return false;
      }
      return true;
    });
    if (found) {
      const speedMult =
        (state === "walk" || state === "swim") &&
        (found.name.includes("run") || found.name.includes("sprint") || state === "swim")
          ? state === "swim" && !found.name.includes("swim")
            ? 0.85
            : 0.62
          : 1.0;
      return { clip: found.clip, speedMult };
    }
  }

  if (state === "hit" || state === "death") {
    return null;
  }

  const safe = named.find((c) => {
    if (isExcludedName(c.name, state)) return false;
    if (state !== "tail" && isTailClip(c.name)) return false;
    if (!isOneShotAnim(state) && isCombatOrRoarClip(c.name)) return false;
    return true;
  });
  return { clip: safe ? safe.clip : clips[0], speedMult: 1.0 };
}
