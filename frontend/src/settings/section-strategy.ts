/**
 * `strategy: { type: custom:overlay-effects }` as a section: the switch, the
 * three selects and the filters card. The frontend finds a custom section
 * strategy by the tag `ll-strategy-section-<name>`.
 */
class OverlayEffectsSectionStrategy extends HTMLElement {
  /** What the section picker previews and adds. */
  static async getStubConfig() {
    return { type: "custom:overlay-effects" };
  }

  static async generate() {
    return {
      type: "grid",
      cards: [
        { type: "heading", heading: "Overlay effects" },
        {
          type: "tile",
          entity: "switch.overlay_effects",
          // Same height as the select tiles, so the grid lines up
          features: [{ type: "toggle" }],
        },
        {
          type: "tile",
          entity: "select.overlay_effects_effect",
          features: [{ type: "select-options" }],
        },
        {
          type: "tile",
          entity: "select.overlay_effects_amount",
          features: [{ type: "select-options" }],
        },
        {
          type: "tile",
          entity: "select.overlay_effects_size",
          features: [{ type: "select-options" }],
        },
        {
          type: "custom:overlay-effects-filters-card",
          grid_options: { columns: "full" },
        },
      ],
    };
  }
}

customElements.define(
  "ll-strategy-section-overlay-effects",
  OverlayEffectsSectionStrategy,
);
