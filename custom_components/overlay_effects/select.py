"""The selects that pick the effect, how much of it and how big."""

from homeassistant.components.select import SelectEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.restore_state import RestoreEntity

from .const import AMOUNTS, DEVICE_INFO, DOMAIN, EFFECTS, SIZES

SELECTS = (
    ("effect", EFFECTS, EFFECTS[0]),
    ("amount", AMOUNTS, "low"),
    ("size", SIZES, "small"),
)

# Sizes were low, medium and high up to 0.2.1, so keep a saved choice
RENAMED_SIZES = {"low": "small", "high": "large"}


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the selects."""
    async_add_entities(
        OverlayEffectsSelect(key, options, default) for key, options, default in SELECTS
    )


class OverlayEffectsSelect(SelectEntity, RestoreEntity):
    """A choice the overlay reads from the state."""

    _attr_has_entity_name = True
    _attr_should_poll = False
    _attr_device_info = DEVICE_INFO

    def __init__(self, key: str, options: tuple[str, ...], default: str) -> None:
        """Initialize the select."""
        self._attr_translation_key = key
        self._attr_unique_id = f"{DOMAIN}_{key}"
        self._attr_options = list(options)
        self._attr_current_option = default

    async def async_added_to_hass(self) -> None:
        """Restore the last choice."""
        await super().async_added_to_hass()
        last = await self.async_get_last_state()
        if last is None:
            return
        state = last.state
        if self._attr_translation_key == "size":
            state = RENAMED_SIZES.get(state, state)
        if state in self._attr_options:
            self._attr_current_option = state

    async def async_select_option(self, option: str) -> None:
        """Pick an option."""
        self._attr_current_option = option
        self.async_write_ha_state()
