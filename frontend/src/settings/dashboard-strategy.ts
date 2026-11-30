/**
 * `strategy: { type: custom:overlay-effects }` as a whole dashboard: one
 * sections view, one column wide, so the settings fill the width.
 */
class OverlayEffectsDashboardStrategy extends HTMLElement {
  static async generate() {
    return {
      views: [
        {
          type: "sections",
          max_columns: 1,
          sections: [{ strategy: { type: "custom:overlay-effects" } }],
        },
      ],
    };
  }
}

customElements.define(
  "ll-strategy-dashboard-overlay-effects",
  OverlayEffectsDashboardStrategy,
);
