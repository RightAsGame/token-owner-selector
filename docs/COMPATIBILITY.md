# Compatibility

## Foundry VTT

Token Owner Selector targets Foundry VTT v14 first and keeps v13 compatibility.

Compatibility practices:

- uses `ownership`, not the pre-v10 `permission` property,
- uses `CONST.DOCUMENT_OWNERSHIP_LEVELS`,
- uses `CONST.USER_ROLES`,
- uses `actor.canUserModify(user, "update")` when available,
- avoids patching core Foundry classes,
- avoids Token HUD and Scene Controls injection.

## Token Control Dock

Token Owner Selector depends on Token Control Dock's public API:

- `game.tokenControlDock.registerControl`
- `game.tokenControlDock.refresh`
- selected-token callback context

The current Token Control Dock API supports custom component controls, so the owner selector renders a `<select>` as a component. If a future Token Control Dock version adds a native select type, this module can be adapted without changing the ownership logic.

## Known Limitations

- Single selected token only.
- No batch ownership update.
- Player and Trusted Player users only by default.
- Assistant GM and GM users are excluded from the owner list.
- Inactive/offline players remain eligible.
- Blocked users are excluded by role `CONST.USER_ROLES.NONE`.
- Ownership changes apply to the represented Actor, not to token-only data.

## Refresh Behavior

Token Control Dock refreshes for token selection and selected token document updates. Token Owner Selector also requests dock refreshes after ownership changes and on Actor/User update hooks where available.
