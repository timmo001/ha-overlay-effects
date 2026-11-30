/**
 * The card that sets where the overlay stays off (paths) and what has to be
 * true for it to show (conditions), and saves both with
 * `overlay_effects.set_filters`.
 */
import { css, html, LitElement, nothing, type PropertyValues } from "lit";
import type { Hass, VisibilityCondition } from "../ha.ts";

const SWITCH = "switch.overlay_effects";

type PathKind = "include" | "exclude";

/** How long to wait for a release to load the conditions selector. */
const PROBE_TIMEOUT = 2000;

let conditionsSelectorProbe: Promise<boolean> | undefined;

/**
 * Whether this release has the `visibility_conditions` selector. A hidden
 * `ha-selector` asks for it, which loads its element on releases that have
 * one; older releases load nothing, so it times out. Checked once per page.
 */
const hasConditionsSelector = (hass: Hass) => {
  conditionsSelectorProbe ??= (async () => {
    const tag = "ha-selector-visibility_conditions";

    if (customElements.get(tag) !== undefined) return true;

    const probe = Object.assign(document.createElement("ha-selector"), {
      hass,
      selector: { visibility_conditions: {} },
    });

    probe.hidden = true;
    document.body.append(probe);

    try {
      await Promise.race([
        customElements.whenDefined(tag),
        new Promise((resolve) => setTimeout(resolve, PROBE_TIMEOUT)),
      ]);

      return customElements.get(tag) !== undefined;
    } finally {
      probe.remove();
    }
  })();

  return conditionsSelectorProbe;
};

/**
 * Makes sure `ha-selector` is defined. Custom cards on a dashboard in view
 * mode can't count on it, so build an entities card's editor, which imports
 * it. Returns false when it still isn't there.
 */
const ensureSelector = async () => {
  if (customElements.get("ha-selector") !== undefined) return true;

  const helpers = await window.loadCardHelpers?.();

  if (helpers === undefined) return false;

  const card = helpers.createCardElement({ type: "entities", entities: [] });
  const cardClass = card.constructor as { getConfigElement?: () => unknown };

  await cardClass.getConfigElement?.();

  return customElements.get("ha-selector") !== undefined;
};

const stringsOf = (value: unknown): string[] =>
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

class OverlayEffectsFiltersCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    _includePaths: { state: true },
    _excludePaths: { state: true },
    _conditions: { state: true },
    _selectorReady: { state: true },
    _conditionsSelector: { state: true },
    _saving: { state: true },
    _conditionsYaml: { state: true },
    _conditionsError: { state: true },
  };

  declare hass?: Hass;
  declare private _includePaths: string[];
  declare private _excludePaths: string[];
  declare private _conditions: VisibilityCondition[];
  declare private _selectorReady: boolean | undefined;
  /** Whether this release has the conditions selector; undefined while checking. */
  declare private _conditionsSelector: boolean | undefined;
  declare private _saving: boolean;
  declare private _conditionsYaml: string;
  declare private _conditionsError: string | undefined;

  private _dirty = false;
  private _yamlSeeded = false;
  private _probing = false;

  static styles = css`
    :host {
      display: block;
    }
    ha-card {
      padding: 16px;
    }
    h3 {
      margin: 16px 0 8px;
      font-size: 1rem;
    }
    p {
      margin: 0 0 8px;
      color: var(--secondary-text-color);
    }
    .path {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .path > :first-child {
      flex: 1;
    }
    .actions {
      display: flex;
      justify-content: flex-end;
      margin-top: 16px;
    }
    .error {
      color: var(--error-color);
    }
    textarea {
      width: 100%;
      min-height: 120px;
      box-sizing: border-box;
      font-family: var(--code-font-family, monospace);
    }
  `;

  constructor() {
    super();
    this._includePaths = [];
    this._excludePaths = [];
    this._conditions = [];
    this._saving = false;
    this._conditionsYaml = "";
  }

  setConfig() {
    // No options
  }

  getCardSize() {
    return 6;
  }

  connectedCallback() {
    super.connectedCallback();
    void ensureSelector().then((ready) => {
      this._selectorReady = ready;
      void this._seedYaml();
    });
  }

  protected willUpdate(changed: PropertyValues) {
    if (
      this._selectorReady === true &&
      this.hass !== undefined &&
      !this._probing
    ) {
      this._probing = true;
      void hasConditionsSelector(this.hass).then((found) => {
        this._conditionsSelector = found;
      });
    }

    if (!changed.has("hass") || this._dirty) return;

    const attributes = this.hass?.states[SWITCH]?.attributes;

    this._includePaths = stringsOf(attributes?.include_paths);
    this._excludePaths = stringsOf(attributes?.exclude_paths);
    this._conditions = conditionsOf(attributes?.conditions);
    void this._seedYaml();
  }

  /** Fills the YAML box once, for when there's no selector to show the conditions. */
  private async _seedYaml() {
    if (this._selectorReady !== false || this._yamlSeeded || this.hass === undefined) {
      return;
    }

    this._yamlSeeded = true;

    const { stringify } = await import("yaml");

    this._conditionsYaml =
      this._conditions.length > 0 ? stringify(this._conditions) : "";
  }

  private get _isAdmin() {
    return this.hass?.user?.is_admin === true;
  }

  private _setPaths(kind: PathKind, paths: string[]) {
    this._dirty = true;

    if (kind === "include") {
      this._includePaths = paths;
    } else {
      this._excludePaths = paths;
    }
  }

  private _pathsOf(kind: PathKind) {
    return kind === "include" ? this._includePaths : this._excludePaths;
  }

  private _setConditions(conditions: VisibilityCondition[]) {
    this._dirty = true;
    this._conditions = conditions;
  }

  private async _save() {
    if (this.hass === undefined) return;

    this._saving = true;

    try {
      await this.hass.callService("overlay_effects", "set_filters", {
        include_paths: this._includePaths.filter((path) => path.trim() !== ""),
        exclude_paths: this._excludePaths.filter((path) => path.trim() !== ""),
        conditions: this._conditions,
      });
      this._dirty = false;
    } finally {
      this._saving = false;
    }
  }

  private async _yamlChanged(ev: Event) {
    const text = (ev.target as HTMLTextAreaElement).value;
    const { parse } = await import("yaml");

    this._conditionsYaml = text;

    try {
      const parsed: unknown = parse(text) ?? [];

      this._setConditions(conditionsOf(parsed));
      this._conditionsError = undefined;
    } catch (error) {
      this._conditionsError = String(error);
    }
  }

  private _renderPaths(kind: PathKind) {
    const paths = this._pathsOf(kind);

    return html`
      ${paths.map((path, index) => this._renderPath(kind, path, index))}
      ${this._isAdmin
        ? html`<ha-button
            appearance="plain"
            @click=${() => this._setPaths(kind, [...paths, ""])}
          >
            Add path
          </ha-button>`
        : nothing}
    `;
  }

  private _renderPath(kind: PathKind, path: string, index: number) {
    const paths = this._pathsOf(kind);
    const change = (value: string) =>
      this._setPaths(
        kind,
        paths.map((p, i) => (i === index ? value : p)),
      );
    const remove = () =>
      this._setPaths(
        kind,
        paths.filter((_, i) => i !== index),
      );

    return html`
      <div class="path">
        ${this._selectorReady
          ? html`<ha-selector
              .hass=${this.hass}
              .selector=${{ navigation: {} }}
              .value=${path}
              .disabled=${!this._isAdmin}
              @value-changed=${(ev: CustomEvent<{ value: string }>) =>
                change(ev.detail.value ?? "")}
            ></ha-selector>`
          : html`<ha-textfield
              .value=${path}
              .disabled=${!this._isAdmin}
              @input=${(ev: Event) =>
                change((ev.target as HTMLInputElement).value)}
            ></ha-textfield>`}
        ${this._isAdmin
          ? html`<ha-button appearance="plain" @click=${remove}>
              Remove
            </ha-button>`
          : nothing}
      </div>
    `;
  }

  private _renderConditions() {
    // Still checking which editor this release has
    if (this._selectorReady && this._conditionsSelector === undefined) {
      return nothing;
    }

    if (this._selectorReady && this._conditionsSelector) {
      return html`<ha-selector
        .hass=${this.hass}
        .selector=${{ visibility_conditions: {} }}
        .value=${this._conditions}
        .disabled=${!this._isAdmin}
        @value-changed=${(ev: CustomEvent<{ value: VisibilityCondition[] }>) =>
          this._setConditions(ev.detail.value ?? [])}
      ></ha-selector>`;
    }

    if (this._selectorReady) {
      return html`<ha-selector
        .hass=${this.hass}
        .selector=${{ object: {} }}
        .value=${this._conditions}
        .disabled=${!this._isAdmin}
        @value-changed=${(ev: CustomEvent<{ value: unknown }>) =>
          this._setConditions(conditionsOf(ev.detail.value))}
      ></ha-selector>`;
    }

    return html`
      <textarea
        .value=${this._conditionsYaml}
        ?disabled=${!this._isAdmin}
        @change=${this._yamlChanged}
      ></textarea>
      ${this._conditionsError
        ? html`<p class="error">${this._conditionsError}</p>`
        : nothing}
    `;
  }

  protected render() {
    if (this._selectorReady === undefined) return nothing;

    return html`
      <ha-card>
        <h3>Included paths</h3>
        <p>
          The overlay only shows on these pages and everything under them.
          Leave it empty to show it everywhere. Use * for any text within one
          part, such as /dashboard-*.
        </p>
        ${this._renderPaths("include")}
        <h3>Excluded paths</h3>
        <p>
          The overlay stays off on these pages and everything under them, even
          when they're included.
        </p>
        ${this._renderPaths("exclude")}
        <h3>Conditions</h3>
        <p>
          The overlay only shows while all of these are met.
        </p>
        ${this._renderConditions()}
        ${this._isAdmin
          ? html`<div class="actions">
              <ha-button @click=${this._save} .disabled=${this._saving}>
                Save
              </ha-button>
            </div>`
          : html`<p>Only administrators can change these.</p>`}
      </ha-card>
    `;
  }
}

customElements.define("overlay-effects-filters-card", OverlayEffectsFiltersCard);
