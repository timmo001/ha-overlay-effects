/** What the amount and size selects mean, as multipliers of an effect's own. */
export const amount = {
  very_low: 0.1,
  low: 0.2,
  medium: 0.4,
  high: 0.8,
  very_high: 1.6,
} as const; // × effect.count
export const size = {
  extra_small: 0.5,
  small: 0.75,
  medium: 1,
  large: 1.4,
  extra_large: 1.9,
} as const; // × effect.size

export type Amount = keyof typeof amount;
export type Size = keyof typeof size;

export const isAmount = (value: unknown): value is Amount =>
  typeof value === "string" && Object.hasOwn(amount, value);

export const isSize = (value: unknown): value is Size =>
  typeof value === "string" && Object.hasOwn(size, value);
