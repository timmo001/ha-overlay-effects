/** What the amount and size selects mean, as multipliers of an effect's own. */
export const amount = { low: 0.4, medium: 1, high: 2 } as const; // × effect.count
export const size = { low: 0.75, medium: 1, high: 1.3 } as const; // × effect.size

export type Level = keyof typeof amount;

export const isLevel = (value: unknown): value is Level =>
  value === "low" || value === "medium" || value === "high";
