"""Config flow for Overlay effects."""

from typing import Any

from homeassistant.config_entries import ConfigFlow, ConfigFlowResult

from .const import DOMAIN


class OverlayEffectsConfigFlow(ConfigFlow, domain=DOMAIN):
    """Handle the config flow, which has nothing to ask for."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Confirm adding the integration."""
        if user_input is not None:
            return self.async_create_entry(title="Overlay effects", data={})

        return self.async_show_form(step_id="user")
