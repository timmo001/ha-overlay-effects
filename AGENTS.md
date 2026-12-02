# Overlay effects for Home Assistant

A Home Assistant custom integration (`custom_components/overlay_effects`) that draws particle effects such as snow, leaves, confetti or sparkle over every page of the frontend. The integration serves a script it loads on every page and owns the settings as entities; the script in `frontend/` draws the effect with three.js and decides when it shows.

## Layout

- `custom_components/overlay_effects/__init__.py`: serves `www/` and loads `overlay.js` on every page with `add_extra_js_url`
- `custom_components/overlay_effects/switch.py`: the on/off switch, which also carries the excluded paths and conditions as unrecorded attributes
- `custom_components/overlay_effects/select.py`: effect, amount and size, all restored across restarts
- `custom_components/overlay_effects/services.py`: the admin-only `set_filters` action, which saves the paths and conditions in the entry's options
- `custom_components/overlay_effects/www/`: the built frontend. Don't edit it by hand: run `mise run build` and commit the output
- `frontend/src/overlay.ts`: follows the entities, the page path, reduced motion and hidden tabs, and starts or stops the scene
- `frontend/src/render/`: the three.js scene, which draws particles from `@timmo001/particles` (timmo001/particles), shared with Cardstock
- `frontend/src/effects/`: the select's effect ids, each mapped to an effect from `@timmo001/particles`, plus the amount and size presets. A new effect lands in that package first, then gets an id here, in `const.py` and in the translations
- `frontend/src/settings/`: the section and dashboard strategies, their picker registration and the filters card
- `tests/`: pytest with `pytest-homeassistant-custom-component`; `frontend/src/*.test.ts`: Vitest

## Stack

- Python 3.14 and uv, Node and pnpm, pinned in `mise.toml`. `pyproject.toml` and `frontend/package.json` pin dependencies exactly.
- Ruff for Python. TypeScript with rolldown for the frontend.
- The integration has no requirements of its own.

## Checks

- `mise run check` runs Ruff, the build and both test suites. Run it before a push. `mise run format` writes Python fixes.
- `hk.pkl` is the pre-push hook: the shared Markdown, YAML, Actions and shell lints, plus Ruff. Install it once with `hk install`.
- To try it on a dev Core, symlink `custom_components/overlay_effects` into the config's `custom_components/` and restart Core. Every `mise run build` is then live after a page refresh.

## Frontend behaviour

- Conditions use the frontend's `subscribeVisibility` card helper when it exists, and are skipped on releases without it.
- The conditions editor checks once per page whether the `ui_condition` selector exists, and shows a YAML editor when it doesn't.
- three.js only loads the first time the overlay has to show.

## Rollout

- Changes go straight to `main`, with a short imperative commit subject. Renovate's config is read by Upkeep, which opens and lands dependency updates.
- `tooling.yml` records the Core, frontend and three.js releases the integration was last reviewed against. Upkeep's drift job hands a newer one to an agent with the review note there; set `reviewed` once it's reviewed.
- CI runs the mise `lint`, `build` and `test` tasks through the shared workflows in `timmo001/workflows`, pinned to a tag, plus Marketplace and hassfest validation.
- A release is a published GitHub release. Bump `version` in `manifest.json`, `pyproject.toml` and `frontend/package.json` together, and `VERSION` in `const.py`, which busts the browser cache for the script.
- The README's install steps are what Marketplace users follow, so keep them accurate when install changes.
