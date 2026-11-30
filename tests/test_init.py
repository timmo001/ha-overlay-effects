"""Tests for setting up and unloading Overlay effects."""

from homeassistant.components.frontend import DATA_EXTRA_MODULE_URL
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.overlay_effects import SCRIPT_URL
from custom_components.overlay_effects.const import DOMAIN

SWITCH = "switch.overlay_effects"


async def test_filters_survive_reload(
    hass: HomeAssistant, init_integration: MockConfigEntry
) -> None:
    """Test the saved filters are still on the switch after a reload."""
    await hass.services.async_call(
        DOMAIN,
        "set_filters",
        {
            "include_paths": ["/lovelace"],
            "exclude_paths": ["/config"],
            "conditions": [{"condition": "screen"}],
        },
        blocking=True,
    )

    assert hass.states.get(SWITCH).attributes["exclude_paths"] == ["/config"]

    await hass.config_entries.async_reload(init_integration.entry_id)
    await hass.async_block_till_done()

    state = hass.states.get(SWITCH)
    assert state.attributes["include_paths"] == ["/lovelace"]
    assert state.attributes["exclude_paths"] == ["/config"]
    assert state.attributes["conditions"] == [{"condition": "screen"}]


async def test_unload_removes_script(
    hass: HomeAssistant, init_integration: MockConfigEntry
) -> None:
    """Test the overlay script stops loading once the integration is unloaded."""
    assert SCRIPT_URL in hass.data[DATA_EXTRA_MODULE_URL].urls

    await hass.config_entries.async_unload(init_integration.entry_id)
    await hass.async_block_till_done()

    assert init_integration.state is ConfigEntryState.NOT_LOADED
    assert SCRIPT_URL not in hass.data[DATA_EXTRA_MODULE_URL].urls
