"""The Overlay effects action."""

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, ServiceCall, callback
from homeassistant.exceptions import Unauthorized
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.dispatcher import async_dispatcher_send
import voluptuous as vol

from .const import (
    CONF_CONDITIONS,
    CONF_EXCLUDE_PATHS,
    CONF_INCLUDE_PATHS,
    DOMAIN,
    SERVICE_SET_FILTERS,
    SIGNAL_FILTERS_CHANGED,
)

SET_FILTERS_SCHEMA = vol.Schema(
    {
        vol.Optional(CONF_INCLUDE_PATHS): vol.All(cv.ensure_list, [cv.string]),
        vol.Optional(CONF_EXCLUDE_PATHS): vol.All(cv.ensure_list, [cv.string]),
        vol.Optional(CONF_CONDITIONS): vol.All(cv.ensure_list, [dict]),
    }
)


@callback
def async_register_set_filters(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Register `overlay_effects.set_filters`, which saves where the overlay shows."""

    async def set_filters(call: ServiceCall) -> None:
        # These apply to the whole home, so only administrators may change them
        if call.context.user_id is not None:
            user = await hass.auth.async_get_user(call.context.user_id)
            if user is None or not user.is_admin:
                raise Unauthorized(context=call.context)

        changes = {
            key: call.data[key]
            for key in (CONF_INCLUDE_PATHS, CONF_EXCLUDE_PATHS, CONF_CONDITIONS)
            if key in call.data
        }
        hass.config_entries.async_update_entry(
            entry, options={**entry.options, **changes}
        )
        # Nothing reloads the entry, so ask the switch to publish the change
        async_dispatcher_send(hass, SIGNAL_FILTERS_CHANGED)

    hass.services.async_register(
        DOMAIN, SERVICE_SET_FILTERS, set_filters, schema=SET_FILTERS_SCHEMA
    )
