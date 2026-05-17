import { createApi, markReady } from "./api.js";
import { DOCK_MODULE_ID, I18N, MODULE_ID } from "./constants.js";
import { registerWithTokenControlDock } from "./dock-registration.js";
import { notifyWarn } from "./util.js";
import { log, warn } from "./logger.js";

let namespace = {};

Hooks.once("init", () => {
  namespace = { id: MODULE_ID };
  log("Initializing.");
});

Hooks.once("setup", () => {
  game.tokenOwnerSelector = createApi(namespace);
});

Hooks.once("ready", () => {
  markReady(true);

  if (!isDependencyActive()) {
    warn("Token Control Dock is missing or inactive. Owner selector UI registration is disabled.");
    if (game.user?.isGM) notifyWarn(I18N.missingDock);
    return;
  }

  registerWithTokenControlDock();
});

function isDependencyActive() {
  const dependency = game.modules?.get?.(DOCK_MODULE_ID);
  return Boolean(dependency?.active && game.tokenControlDock);
}
