/** The parts of Home Assistant's frontend the overlay and settings rely on. */
import type { Connection, HassEntities } from "home-assistant-js-websocket";

export interface Hass {
  connection: Connection;
  states: HassEntities;
  config: { version: string };
  user?: { is_admin: boolean };
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
  ) => Promise<unknown>;
}

export type VisibilityCondition = Record<string, unknown>;

export type Visibility = "visible" | "hidden" | "unknown";

export interface VisibilitySubscription {
  update: (hass: Hass) => void;
  unsubscribe: () => void;
}

export interface CardHelpers {
  /** Only on releases that have the helper. */
  subscribeVisibility?: (
    hass: Hass,
    conditions: VisibilityCondition[],
    onChange: (result: Visibility, error?: string) => void,
  ) => VisibilitySubscription;
  createCardElement: (config: Record<string, unknown>) => HTMLElement;
}

/** An entry in the frontend's list of custom strategies, which its pickers show. */
export interface CustomStrategyEntry {
  readonly type: string;
  readonly strategyType: "dashboard" | "view" | "section";
  readonly name?: string;
  readonly description?: string;
  readonly documentationURL?: string;
}

declare global {
  interface Window {
    loadCardHelpers?: () => Promise<CardHelpers>;
    customStrategies?: CustomStrategyEntry[];
  }
}

export interface HomeAssistantElement extends HTMLElement {
  hass?: Hass;
}

/** Resolves once Home Assistant has connected, with its root element. */
export const whenConnected = async (): Promise<
  HomeAssistantElement & { hass: Hass }
> => {
  await customElements.whenDefined("home-assistant");

  for (;;) {
    const root = document.querySelector<HomeAssistantElement>("home-assistant");

    if (root?.hass?.connection !== undefined) {
      return root as HomeAssistantElement & { hass: Hass };
    }

    await new Promise((resolve) => setTimeout(resolve, 250));
  }
};
