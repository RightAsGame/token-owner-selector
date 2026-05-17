import { I18N } from "./constants.js";
import { getEligibleOwnerUsers } from "./users.js";
import { deepClone, notifyError, notifyInfo, notifyWarn } from "./util.js";

export function resolveTokenActor(tokenOrDocument) {
  if (!tokenOrDocument) return null;

  const tokenDocument = tokenOrDocument.document ?? tokenOrDocument;
  return tokenDocument?.baseActor ?? tokenDocument?.actor ?? tokenOrDocument?.actor ?? null;
}

export function getActorPlayerOwners(actor) {
  if (!actor) return [];

  const ownerLevel = globalThis.CONST?.DOCUMENT_OWNERSHIP_LEVELS?.OWNER;
  if (ownerLevel === undefined) return [];

  return getEligibleOwnerUsers().filter((user) => {
    const level = actor.ownership?.[user.id];
    return Number(level) === Number(ownerLevel);
  });
}

export function getExclusivePlayerOwner(actor) {
  const owners = getActorPlayerOwners(actor);
  return owners.length === 1 ? owners[0] : null;
}

export async function setExclusivePlayerOwner(actor, userId) {
  if (!actor) {
    notifyWarn(I18N.noActor);
    return null;
  }

  const user = getEligibleOwnerUsers().find((candidate) => candidate.id === userId);
  if (!user) {
    notifyWarn(I18N.invalidUser);
    return null;
  }

  if (typeof actor.canUserModify === "function" && !actor.canUserModify(globalThis.game?.user, "update")) {
    notifyWarn(I18N.insufficientPermission);
    return null;
  }

  const levels = globalThis.CONST?.DOCUMENT_OWNERSHIP_LEVELS;
  if (!levels || levels.OWNER === undefined || levels.NONE === undefined) {
    notifyError(I18N.updateFailed);
    return null;
  }

  const ownership = deepClone(actor.ownership ?? {});
  for (const eligibleUser of getEligibleOwnerUsers()) {
    ownership[eligibleUser.id] = levels.NONE;
  }
  ownership[user.id] = levels.OWNER;

  try {
    await actor.update({ ownership });
    notifyInfo(I18N.ownerSet, { actor: actor.name ?? "Actor", user: user.name ?? user.id });
    return actor;
  } catch (err) {
    console.error("Token Owner Selector | Actor ownership update failed.", err);
    notifyError(I18N.updateFailed);
    return null;
  }
}
