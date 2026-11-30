/**
 * Lists the settings strategies in the frontend's pickers: "Choose an
 * automatic section" and the new dashboard dialog. Without this they only
 * work when typed into YAML.
 */
import type { CustomStrategyEntry } from "../ha.ts";

const DOCUMENTATION_URL = "https://github.com/timmo001/ha-overlay-effects";

const STRATEGIES: readonly CustomStrategyEntry[] = [
  {
    type: "overlay-effects",
    strategyType: "section",
    name: "Overlay effects",
    description:
      "Turn the overlay on, pick the effect, amount and size, and choose where it shows.",
    documentationURL: DOCUMENTATION_URL,
  },
  {
    type: "overlay-effects",
    strategyType: "dashboard",
    name: "Overlay effects",
    description: "A dashboard with the overlay's settings.",
    documentationURL: DOCUMENTATION_URL,
  },
];

window.customStrategies ??= [];

for (const strategy of STRATEGIES) {
  if (
    !window.customStrategies.some(
      ({ type, strategyType }) =>
        type === strategy.type && strategyType === strategy.strategyType,
    )
  ) {
    window.customStrategies.push(strategy);
  }
}
