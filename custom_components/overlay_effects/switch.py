"""The switch that turns the overlay on and off."""

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.restore_state import RestoreEntity

from .const import (
    CONF_CONDITIONS,
    CONF_EXCLUDE_PATHS,
    CONF_INCLUDE_PATHS,
    DEVICE_INFO,
    DOMAIN,
    SIGNAL_FILTERS_CHANGED,
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the switch."""
    async_add_entities([OverlayEffectsSwitch(entry)])


class OverlayEffectsSwitch(SwitchEntity, RestoreEntity):
    """On or off, and where the overlay shows, for the overlay to read."""

    _attr_has_entity_name = True
    _attr_name = None
    _attr_should_poll = False
    _attr_device_info = DEVICE_INFO
    # The overlay reads these from the state, and the recorder has no use for them
    _unrecorded_attributes = frozenset(
        {CONF_INCLUDE_PATHS, CONF_EXCLUDE_PATHS, CONF_CONDITIONS}
    )

    def __init__(self, entry: ConfigEntry) -> None:
        """Initialize the switch."""
        self._entry = entry
        self._attr_unique_id = f"{DOMAIN}_switch"
        self._attr_is_on = False

    async def async_added_to_hass(self) -> None:
        """Restore the last state and publish filter changes."""
        await super().async_added_to_hass()
        if (last := await self.async_get_last_state()) is not None:
            self._attr_is_on = last.state == "on"
        self.async_on_remove(
            async_dispatcher_connect(
                self.hass, SIGNAL_FILTERS_CHANGED, self.async_write_ha_state
            )
        )

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Return where the overlay shows."""
        return {
            CONF_INCLUDE_PATHS: self._entry.options.get(CONF_INCLUDE_PATHS, []),
            CONF_EXCLUDE_PATHS: self._entry.options.get(CONF_EXCLUDE_PATHS, []),
            CONF_CONDITIONS: self._entry.options.get(CONF_CONDITIONS, []),
        }

    @callback
    def _set(self, is_on: bool) -> None:
        self._attr_is_on = is_on
        self.async_write_ha_state()

    async def async_turn_on(self, **kwargs: Any) -> None:
        """Turn the overlay on."""
        self._set(True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        """Turn the overlay off."""
        self._set(False)
