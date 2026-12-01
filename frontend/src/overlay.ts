/**
 * The entry point Home Assistant loads on every page: it watches the
 * integration's entities and draws the effect when the overlay should show.
 */
import {
  subscribeEntities,
  type HassEntities,
} from "home-assistant-js-websocket";
import { effects } from "./effects/index.ts";
import { isEffectId, type Effect, type EffectId } from "./effects/define.ts";
import { amount, isAmount, isSize, size } from "./effects/presets.ts";
import {
  whenConnected,
  type Hass,
  type HomeAssistantElement,
  type Visibility,
  type VisibilityCondition,
  type VisibilitySubscription,
} from "./ha.ts";
import { pathAllowed } from "./paths.ts";
import type { OverlayScene } from "./render/scene.ts";
import "./settings/dashboard-strategy.ts";
import "./settings/filters-card.ts";
import "./settings/register.ts";
import "./settings/section-strategy.ts";

const SWITCH = "switch.overlay_effects";
const EFFECT = "select.overlay_effects_effect";
const AMOUNT = "select.overlay_effects_amount";
const SIZE = "select.overlay_effects_size";

interface Choice {
  readonly effect: EffectId;
  readonly amount: number;
  readonly size: number;
}

let root: HomeAssistantElement & { hass: Hass };
let switchOn = false;
let includePaths: string[] = [];
let excludePaths: string[] = [];
let choice: Choice = { effect: "snow", amount: amount.low, size: size.small };
let conditionsResult: Visibility = "visible";
let conditionsKey = "[]";
let conditionsToken = 0;
let visibility: VisibilitySubscription | undefined;

let scene: OverlayScene | undefined;
let sceneLoading: Promise<OverlayScene | undefined> | undefined;
let shownKey = "";
let running = false;

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

const strings = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];

const conditionsOf = (value: unknown): VisibilityCondition[] =>
  Array.isArray(value)
    ? value.filter(
        (item): item is VisibilityCondition =>
          typeof item === "object" && item !== null,
      )
    : [];

const shouldShow = () =>
  switchOn &&
  !reducedMotion.matches &&
  !document.hidden &&
  pathAllowed(location.pathname, includePaths, excludePaths) &&
  // "unknown" waits, so the effect never flashes on and off
  conditionsResult === "visible";

/** The effect with the chosen amount and size applied. */
const effectFor = ({ effect, amount: count, size: scale }: Choice): Effect => {
  const base = effects[effect];

  return {
    ...base,
    count: Math.round(base.count * count),
    size: [base.size[0] * scale, base.size[1] * scale],
  };
};

/** Imports three.js the first time the overlay needs to show. */
const loadScene = () => {
  sceneLoading ??= import("./render/scene.ts")
    .then(({ createScene }) => createScene())
    .then((created) => {
      scene = created;
      return created;
    });

  return sceneLoading;
};

/** Starts or stops the animation loop, so a hidden tab or an excluded page costs nothing. */
const apply = () => {
  if (!shouldShow()) {
    scene?.stop();
    running = false;
    return;
  }

  void loadScene().then((loaded) => {
    // The page may have changed while three.js loaded
    if (loaded === undefined || !shouldShow()) return;

    const key = JSON.stringify(choice);

    if (key !== shownKey) {
      loaded.show(effectFor(choice));
      shownKey = key;
    }

    if (!running) {
      loaded.start();
      running = true;
    }
  });
};

const resubscribeConditions = async (conditions: VisibilityCondition[]) => {
  const key = JSON.stringify(conditions);

  if (key === conditionsKey) return;

  conditionsKey = key;

  const token = ++conditionsToken;

  visibility?.unsubscribe();
  visibility = undefined;
  conditionsResult = conditions.length > 0 ? "unknown" : "visible";

  if (conditions.length > 0) {
    const helpers = await window.loadCardHelpers?.();

    if (token !== conditionsToken) return;

    if (helpers?.subscribeVisibility === undefined) {
      // Older releases without the helper skip conditions
      conditionsResult = "visible";
    } else {
      visibility = helpers.subscribeVisibility(
        root.hass,
        conditions,
        (result) => {
          conditionsResult = result;
          apply();
        },
      );
    }
  }

  apply();
};

const choiceFrom = (states: HassEntities): Choice => {
  const effect = states[EFFECT]?.state;
  const amountState = states[AMOUNT]?.state;
  const sizeState = states[SIZE]?.state;

  return {
    effect: isEffectId(effect) ? effect : "snow",
    amount: isAmount(amountState) ? amount[amountState] : amount.low,
    size: isSize(sizeState) ? size[sizeState] : size.small,
  };
};

const start = async () => {
  root = await whenConnected();

  subscribeEntities(root.hass.connection, (states) => {
    const overlaySwitch = states[SWITCH];

    switchOn = overlaySwitch?.state === "on";
    includePaths = strings(overlaySwitch?.attributes.include_paths);
    excludePaths = strings(overlaySwitch?.attributes.exclude_paths);
    choice = choiceFrom(states);
    // Each state change brings the latest hass, for conditions that read it directly
    visibility?.update(root.hass);
    void resubscribeConditions(conditionsOf(overlaySwitch?.attributes.conditions));
    apply();
  });

  addEventListener("location-changed", apply);
  addEventListener("popstate", apply);
  document.addEventListener("visibilitychange", apply);
  reducedMotion.addEventListener("change", apply);
};

void start();
