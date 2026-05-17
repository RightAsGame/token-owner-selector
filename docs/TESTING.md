# Testing

## Manual Test Checklist

### Startup

- Enable Token Control Dock and Token Owner Selector.
- Reload the world.
- Confirm no console errors.
- Confirm `game.tokenOwnerSelector` exists.
- Confirm no UI appears outside Token Control Dock.

### Missing Dependency

- Disable Token Control Dock.
- Enable Token Owner Selector if Foundry allows it.
- Reload the world.
- Confirm a GM-facing warning appears.
- Confirm no crash and no fallback UI.

### No Token Selected

- Confirm the dropdown is hidden.

### One Linked Token Selected

- Select one token with a linked Actor.
- Confirm the dropdown appears for GM users.
- Select Player A.
- Confirm the Actor ownership grants Player A `OWNER`.

### Switch Owner

- Select Player B.
- Confirm Player A is no longer `OWNER`.
- Confirm Player B is `OWNER`.

### Multiple Owners Existing

- Manually set two non-GM players to `OWNER` on the Actor.
- Select the token.
- Confirm the dropdown shows "Multiple owners".
- Choose one player.
- Confirm only that player remains an eligible player owner.

### Actorless Token

- Select a token with no represented Actor.
- Confirm the control is disabled or unavailable.
- Confirm no crash.

### Non-GM User

- Log in as a player.
- Select a token.
- Confirm the dropdown is hidden.
- Confirm the player cannot change ownership through this module.

### Unlinked Token

- Select an unlinked token that represents a base Actor.
- Change owner.
- Confirm the base Actor ownership updates.
- Confirm no token-only ownership data is written.

### Foundry v13

- Repeat startup, single-token ownership change, missing dependency, and actorless token tests.

### Foundry v14

- Repeat startup, single-token ownership change, missing dependency, and actorless token tests.

## Console Checks

Useful checks:

```js
game.tokenOwnerSelector
game.tokenControlDock.getControl("token-owner-selector.owner")
game.tokenControlDock.getSelection()
```

Actor ownership inspection:

```js
game.tokenControlDock.getSelection().primaryActor.ownership
```
