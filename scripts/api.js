import { MODULE_ID, VERSION } from "./constants.js";
import { registerWithTokenControlDock } from "./dock-registration.js";
import { resolveTokenActor, getActorPlayerOwners, getExclusivePlayerOwner, setExclusivePlayerOwner } from "./ownership.js";
import { getEligibleOwnerUsers } from "./users.js";

let ready = false;

export function createApi() {
  return Object.freeze({
    id: MODULE_ID,
    version: VERSION,

    get isReady() {
      return ready;
    },

    getSelectedTokenActor,
    getEligibleUsers: getEligibleOwnerUsers,
    getActorPlayerOwner: getExclusivePlayerOwner,
    getActorPlayerOwners,
    setActorOwner: setActorOwnerApi,
    registerWithDock: registerWithTokenControlDock
  });
}

export function markReady(value = true) {
  ready = Boolean(value);
}

export function getSelectedTokenActor() {
  const token = globalThis.game?.tokenControlDock?.getSelection?.()?.primaryToken
    ?? globalThis.canvas?.tokens?.controlled?.[0]
    ?? null;

  return resolveTokenActor(token);
}

async function setActorOwnerApi(actor, userId, _options = {}) {
  return setExclusivePlayerOwner(actor, userId);
}
