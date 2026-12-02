/**
 * The ids of the integration's effect select, in its order. Each names an
 * effect from @timmo001/particles, which Cardstock shares.
 */
export type { Effect } from "@timmo001/particles";

export const EFFECT_IDS = [
  "snow",
  "leaves",
  "confetti",
  "sparkle",
  "hearts",
  "petals",
  "stars",
  "bubbles",
  "fireflies",
  "balloons",
  "embers",
  "shooting_stars",
  "fireworks",
  "rain",
] as const;

export type EffectId = (typeof EFFECT_IDS)[number];

export const isEffectId = (value: unknown): value is EffectId =>
  EFFECT_IDS.some((id) => id === value);
