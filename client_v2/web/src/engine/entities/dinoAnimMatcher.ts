import * as THREE from "three";
import type { AnimState } from "../../types";

export interface MatchedClip {
  clip: THREE.AnimationClip;
  speedMult: number;
}

export const ALL_DINO_STATES: AnimState[] = [
  "idle",
  "walk",
  "run",
  "bite",
  "roar",
  "tail",
  "rest",
];

const EXCLUDED_ANIM_KEYWORDS = [
  "human",
  "death",
  "die",
  "dead",
  "fall",
  "wounded",
  "hit",
  "stun",
  "shake",
  "sneeze",
  "climb",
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
  idle: ["idle", "idle investigate", "idle2", "look forward"],
  walk: ["walk", "walk loop", "slowwalk", "walk slow loop"],
  run: ["run", "sprint loop", "run head loop"],
  bite: ["bite", "attack", "chase bite", "sideswipe"],
  roar: ["roar", "bellow", "alert_start", "attack2"],
  tail: ["attack_tail", "tailwhip", "bite 90 left", "sideswipe", "attack2"],
  rest: ["sleep", "rest", "idle", "idle investigate", "idle2"],
};

const KEYWORD_CLIPS: Record<AnimState, string[]> = {
  idle: ["idle", "stand", "wait", "breathe", "look forward", "rest"],
  walk: ["walk", "trot", "step", "move", "locomotion", "run", "sprint"],
  run: ["sprint", "run", "gallop", "chase", "walk"],
  bite: ["bite", "chomp", "horn", "headbutt", "strike", "attack", "eat"],
  roar: ["roar", "bellow", "screech", "call", "scream", "alert", "nosedirt"],
  tail: ["tail", "whip", "swipe", "stomp", "attack2", "attack"],
  rest: ["sleep", "rest", "sit", "lie", "crouch", "idle", "stand"],
};

export function isOneShotAnim(state: AnimState): boolean {
  return state === "bite" || state === "roar" || state === "tail";
}

function isExcludedName(name: string): boolean {
  return EXCLUDED_ANIM_KEYWORDS.some((bad) => name.includes(bad));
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

export function matchDinoClip(
  state: AnimState,
  clips: THREE.AnimationClip[],
): MatchedClip | null {
  if (clips.length === 0) return null;
  const named = clips
    .map((clip) => ({ name: clip.name.toLowerCase(), clip }))
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const exact of EXACT_CLIPS[state]) {
    const found = named.find((c) => c.name === exact);
    if (found) return { clip: found.clip, speedMult: 1.0 };
  }

  for (const kw of KEYWORD_CLIPS[state]) {
    const found = named.find((c) => {
      if (!c.name.includes(kw) || isExcludedName(c.name)) return false;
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
        state === "walk" && (found.name.includes("run") || found.name.includes("sprint"))
          ? 0.62
          : 1.0;
      return { clip: found.clip, speedMult };
    }
  }

  const safe = named.find((c) => {
    if (isExcludedName(c.name)) return false;
    if (state !== "tail" && isTailClip(c.name)) return false;
    if (!isOneShotAnim(state) && isCombatOrRoarClip(c.name)) return false;
    return true;
  });
  return { clip: safe ? safe.clip : clips[0], speedMult: 1.0 };
}