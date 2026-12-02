"""Draw snow, leaves, confetti, sparkle and more over every Home Assistant page."""

from homeassistant.components.frontend import add_extra_js_url, remove_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant

from .const import (
    DATA_STATIC,
    DOMAIN,
    SERVICE_SET_FILTERS,
    STATIC_DIR,
    STATIC_URL,
    URL,
    VERSION,
)
from .services import async_register_set_filters

PLATFORMS = [Platform.SELECT, Platform.SWITCH]

# The version busts the browser's cache when the bundle changes
SCRIPT_URL = f"{URL}?v={VERSION}"


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Serve the bundle, load it on every page and set up the entities."""
    if not hass.data.get(DATA_STATIC):
        await hass.http.async_register_static_paths(
            [StaticPathConfig(STATIC_URL, str(STATIC_DIR), False)]
        )
        hass.data[DATA_STATIC] = True

    add_extra_js_url(hass, SCRIPT_URL)
    async_register_set_filters(hass, entry)
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Stop loading the bundle and unload the entities."""
    remove_extra_js_url(hass, SCRIPT_URL)
    hass.services.async_remove(DOMAIN, SERVICE_SET_FILTERS)
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
