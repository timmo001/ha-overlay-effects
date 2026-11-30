# Overlay effects for Home Assistant

Falling snow, leaves, confetti or sparkle over every Home Assistant page, drawn with three.js. You turn it on and pick the effect, amount and size with entities on the integration's device page, and choose the pages and conditions it stays off for.

The overlay lets clicks through, stops while the tab is hidden, and stays off if your browser asks for reduced motion.

<!-- ha-marketplace:exclude-start -->

## Installation

### Marketplace (Recommended)

[![Open your Home Assistant instance and open a repository in the Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=timmo001&repository=ha-overlay-effects&category=integration)

1. Open the repository in the Marketplace with the button above, or search for **Overlay effects** in the Marketplace
2. Select **Install**
3. Restart Home Assistant

### Manual

1. Copy `custom_components/overlay_effects` into your `config/custom_components` folder
2. Restart Home Assistant

<!-- ha-marketplace:exclude-end -->

## Setup

[![Open your Home Assistant instance and start setting up a new integration.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=overlay_effects)

Use the button above, or go to **Settings** > **Devices & services** > **Add integration** and pick **Overlay effects**. There is nothing to configure when adding it. Reload your browser tab afterwards, as the overlay loads with the page.

The **Overlay effects** device has four entities:

| Entity | What it does |
| --- | --- |
| `switch.overlay_effects` | Turns the overlay on and off |
| `select.overlay_effects_effect` | Snow, leaves, confetti or sparkle |
| `select.overlay_effects_amount` | Low, medium or high number of particles. Starts on low |
| `select.overlay_effects_size` | Low, medium or high particle size. Starts on low |

## Settings on a dashboard

The paths and conditions have their own card. To show the settings in a dashboard that uses sections, add a section and pick **Overlay effects** under **Community sections**, or add it in YAML:

```yaml
sections:
  - strategy:
      type: custom:overlay-effects
```

Or make a whole dashboard of them: pick **Overlay effects** when adding a new dashboard, or use this in the raw configuration editor:

```yaml
strategy:
  type: custom:overlay-effects
```

Only administrators can save changes. Everyone else sees them read-only. You can also set them with the `overlay_effects.set_filters` action, which takes `exclude_paths` and `conditions`.

## Excluded paths

The overlay stays off on a page you list and everything under it. `*` matches any text within one part of the path.

| Path | Stays off on | Doesn't stay off on |
| --- | --- | --- |
| `/config` | `/config`, `/config/integrations` | `/configurator` |
| `/*/cameras` | `/lovelace/cameras`, `/home/cameras` | `/lovelace/rooms` |
| `/dashboard-*` | `/dashboard-home`, `/dashboard-home/0` | `/lovelace` |

## Conditions

Conditions use the same format as dashboard visibility conditions, such as a state, a user or a location. The overlay only shows while all of them are met.

This needs a Home Assistant release that gives custom code the `subscribeVisibility` helper from `loadCardHelpers()`. On older releases the conditions are saved but skipped, so the overlay follows the switch and the paths alone. Releases with the `visibility_conditions` selector also give you the dashboard's condition editor in the settings card, and older ones show a YAML editor instead.

## Building from source

The built script, `custom_components/overlay_effects/www/overlay.js`, comes from `frontend/`:

```sh
mise run build
mise run test
```
