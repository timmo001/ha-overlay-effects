"""Constants for Overlay effects."""

from pathlib import Path

from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.util.hass_dict import HassKey

DOMAIN = "overlay_effects"
VERSION = "0.3.0"

# The whole folder is served, as the entry script imports its three.js chunk
STATIC_URL = "/overlay_effects"
STATIC_DIR = Path(__file__).parent / "www"
URL = f"{STATIC_URL}/overlay.js"

# Static paths can't be removed, so they are registered once per run
DATA_STATIC: HassKey[bool] = HassKey(f"{DOMAIN}_static")

CONF_INCLUDE_PATHS = "include_paths"
CONF_EXCLUDE_PATHS = "exclude_paths"
CONF_CONDITIONS = "conditions"

SERVICE_SET_FILTERS = "set_filters"
SIGNAL_FILTERS_CHANGED = f"{DOMAIN}_filters_changed"

# The frontend reads the same ids, so keep the two in step
EFFECTS = (
    "snow",
    "leaves",
    "confetti",
    "sparkle",
    "hearts",
    "petals",
    "stars",
    "bubbles",
    "fireflies",
    "balloons",
    "embers",
    "shooting_stars",
    "fireworks",
    "rain",
)
AMOUNTS = ("very_low", "low", "medium", "high", "very_high")
SIZES = ("extra_small", "small", "medium", "large", "extra_large")

DEVICE_INFO = DeviceInfo(
    identifiers={(DOMAIN, DOMAIN)},
    name="Overlay effects",
    entry_type=DeviceEntryType.SERVICE,
)
