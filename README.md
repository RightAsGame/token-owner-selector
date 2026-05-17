# Token Owner Selector

Token Owner Selector adds a GM-only **Owner** dropdown to [Token Control Dock](https://github.com/RightAsGame/token-control-dock). The dropdown changes ownership for the Actor represented by the currently selected token.

## Requirements

- Foundry VTT v13 or v14
- Token Control Dock enabled in the same world

## Installation

In Foundry VTT, go to **Add-on Modules**, choose **Install Module**, and paste this Manifest URL:

```text
https://github.com/RightAsGame/token-owner-selector/releases/latest/download/module.json
```

For manual installation, place this repository in your Foundry user data folder at:

```text
Data/modules/token-owner-selector
```

The folder name must match the `id` in `module.json` for Foundry to show it in the module list.

This module does not create a fallback UI. If Token Control Dock is missing, inactive, or does not expose its public API, Token Owner Selector warns the GM and does not register any UI.

## What It Changes

Foundry tokens do not provide a normal token-only ownership object for this use case. Token Owner Selector therefore updates the selected token's represented **Actor**:

```js
await actor.update({ ownership });
```

It does not change TokenDocument ownership, prototype token settings, token vision, token bars, token name display, token disposition, token image, or system actor data.

## Basic Use

1. Enable Token Control Dock.
2. Enable Token Owner Selector.
3. Reload the world.
4. As a GM, select exactly one token that represents an Actor.
5. Use the **Owner** dropdown in Token Control Dock.

The dropdown lists Player and Trusted Player users. It excludes Assistant GM and GM users in the MVP.

When a GM chooses a player:

- the chosen player receives `OWNER` ownership on the Actor,
- other eligible player users are set to `NONE`,
- default ownership and non-eligible user entries are preserved.

## Public API

The module exposes:

```js
game.tokenOwnerSelector
```

Available API:

```js
{
  id,
  version,
  isReady,
  getSelectedTokenActor(),
  getEligibleUsers(),
  getActorPlayerOwner(actor),
  getActorPlayerOwners(actor),
  setActorOwner(actor, userId, options),
  registerWithDock()
}
```

## Limitations

- GM-only.
- Single-token only.
- No batch ownership changes.
- Changes Actor ownership, not token-only ownership.
- System-agnostic; no dnd5e-specific data is used.
