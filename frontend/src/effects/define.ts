/**
 * What an effect is: how many particles, their colours, sizes and motion, and
 * the shape each one is drawn as. The renderer moves them on the GPU, so an
 * effect is data plus one small 2D drawing. Adapted from Cardstock.
 */

/** The ids of the integration's effect select. */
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
] as const;

export type EffectId = (typeof EFFECT_IDS)[number];

export const isEffectId = (value: unknown): value is EffectId =>
  EFFECT_IDS.some((id) => id === value);

export interface Effect {
  readonly id: EffectId;
  /** How many particles on screen at once. */
  readonly count: number;
  /** Each particle takes one of these. */
  readonly colours: readonly string[];
  /** The smallest and largest particle, in CSS pixels, spread evenly between them. */
  readonly size: readonly [number, number];
  /** How fast they fall, in CSS pixels a second. Below 0, they rise. */
  readonly speed: number;
  /** How fast they sway from side to side, in CSS pixels a second. */
  readonly drift: number;
  /** How fast they turn, in radians a second. */
  readonly spin: number;
  /** Whether they glint on and off. */
  readonly twinkle: boolean;
  /** Draws one particle in white on a clear square canvas of `size` pixels. */
  readonly draw: (
    paint: OffscreenCanvasRenderingContext2D,
    size: number,
  ) => void;
}

/** Declares an effect, checking it against `Effect`. */
export const defineEffect = <const E extends Effect>(effect: E): E => effect;
