# Architecture

## Dependency Flow

Token Owner Selector requires Token Control Dock through `module.json`:

```json
"relationships": {
  "requires": [
    {
      "id": "token-control-dock",
      "type": "module"
    }
  ]
}
```

At runtime, Token Owner Selector also checks that `game.modules.get("token-control-dock")?.active` is true and that `game.tokenControlDock` exposes the expected API.

If the dependency is unavailable, the module warns the GM and does not create any UI.

## Lifecycle

- `init`: initialize the internal namespace.
- `setup`: expose `game.tokenOwnerSelector`.
- `ready`: verify Token Control Dock and register the dropdown control.

Registration happens on `ready` because Token Control Dock initializes its dock UI and emits its ready hook during the same phase.

## Dock Registration Flow

Token Control Dock does not provide a native `select` control type. It supports `button`, `toggle`, and `component`.

Token Owner Selector therefore registers one `component` control:

```js
game.tokenControlDock.registerControl({
  id: "owner",
  moduleId: "token-owner-selector",
  type: "component",
  render: context => HTMLElement
});
```

The rendered component is a real `<select>` element wrapped in a label. Its `change` handler calls the ownership update helper and then asks Token Control Dock to refresh.

## Ownership Update Model

The selected Actor is resolved from the selected token:

```js
const tokenDocument = token.document ?? token;
const actor = tokenDocument.baseActor ?? tokenDocument.actor;
```

When a GM chooses a user:

1. Clone `actor.ownership`.
2. Set every eligible Player or Trusted Player user to `CONST.DOCUMENT_OWNERSHIP_LEVELS.NONE`.
3. Set the selected user to `CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER`.
4. Preserve `ownership.default` and entries for non-eligible users.
5. Call `actor.update({ ownership })`.

## Why Actor Ownership

Foundry Actor documents have an `ownership` object. TokenDocument represents a Scene token and references an Actor or base Actor, but it is not the right document for a normal owner selector.

For this module, "token owner" means "owner of the Actor represented by the selected token."
