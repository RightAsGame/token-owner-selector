import { CONTROL_ID, DOCK_MODULE_ID, I18N, MODULE_ID } from "./constants.js";
import { resolveTokenActor, getActorPlayerOwners, getExclusivePlayerOwner, setExclusivePlayerOwner } from "./ownership.js";
import { getEligibleOwnerUsers, getUserLabel } from "./users.js";
import { createElement, localize, notifyWarn } from "./util.js";
import { warnOnce } from "./logger.js";

let registered = false;

export function registerWithTokenControlDock() {
  const api = globalThis.game?.tokenControlDock;

  if (!isUsableDockApi(api)) {
    warnOnce("missing-dock-api", "Token Control Dock API is missing or incompatible.");
    if (globalThis.game?.user?.isGM) notifyWarn(I18N.missingDock);
    return false;
  }

  api.registerControl(buildOwnerDropdownControl());
  registered = true;
  api.refresh?.("token-owner-selector.registered");
  return true;
}

export function buildOwnerDropdownControl() {
  return {
    id: CONTROL_ID,
    moduleId: MODULE_ID,
    title: localize(I18N.ownerLabel),
    label: localize(I18N.ownerLabel),
    tooltip: localize(I18N.ownerTooltip),
    group: localize("TOKEN_OWNER_SELECTOR.Dock.Group"),
    order: 200,
    type: "component",
    cssClass: "tos-owner-control",
    visible: computeVisibility,
    enabled: (context) => !computeDisabled(context),
    render: renderOwnerDropdown
  };
}

export function computeVisibility(context) {
  return Boolean(context?.isGM && context.selectionCount === 1);
}

export function computeDisabled(context) {
  if (!context?.isGM) return true;
  if (context.selectionCount !== 1) return true;

  const actor = getContextActor(context);
  if (!actor) return true;

  if (getEligibleOwnerUsers().length === 0) return true;

  if (typeof actor.canUserModify === "function") {
    return !actor.canUserModify(context.user ?? globalThis.game?.user, "update");
  }

  return false;
}

export function computeOptions(context) {
  const actor = getContextActor(context);
  const eligibleUsers = getEligibleOwnerUsers();
  const owners = getActorPlayerOwners(actor);
  const exclusiveOwner = owners.length === 1 ? owners[0] : null;
  const options = [];

  if (!actor) {
    options.push({ value: "", label: localize(I18N.selectOwner), disabled: true });
    return { value: "", options };
  }

  if (owners.length > 1) {
    options.push({ value: "", label: localize(I18N.multipleOwners) });
  } else if (owners.length === 0) {
    options.push({ value: "", label: localize(I18N.noPlayerOwner) });
  } else {
    options.push({ value: "", label: localize(I18N.selectOwner) });
  }

  if (eligibleUsers.length === 0) {
    options.push({ value: "", label: localize(I18N.noEligibleUsers), disabled: true });
  }

  for (const user of eligibleUsers) {
    options.push({ value: user.id, label: getUserLabel(user) });
  }

  return {
    value: exclusiveOwner?.id ?? "",
    options
  };
}

export async function handleOwnerChange(userId, context) {
  if (!globalThis.game?.user?.isGM) return;

  if (!userId) {
    refreshDock("empty-selection");
    return;
  }

  if (!context || context.selectionCount !== 1) {
    notifyWarn(I18N.noSingleToken);
    refreshDock("invalid-selection");
    return;
  }

  const actor = getContextActor(context);
  if (!actor) {
    notifyWarn(I18N.noActor);
    refreshDock("actorless-token");
    return;
  }

  await setExclusivePlayerOwner(actor, userId);
  refreshDock("ownershipChanged");
}

export function refreshDock(reason = "refresh") {
  globalThis.game?.tokenControlDock?.refresh?.(`token-owner-selector.${reason}`);
}

export function isRegistered() {
  return registered;
}

function renderOwnerDropdown(context) {
  const disabled = computeDisabled(context);
  const { value, options } = computeOptions(context);

  const wrapper = createElement("label", {
    className: "tos-owner-selector",
    attributes: {
      title: localize(I18N.ownerTooltip),
      "aria-label": localize(I18N.ownerLabel)
    }
  });

  const label = createElement("span", {
    className: "tos-owner-selector__label",
    textContent: localize(I18N.ownerLabel)
  });

  const select = createElement("select", {
    className: "tos-owner-selector__select",
    attributes: {
      disabled,
      "aria-label": localize(I18N.ownerLabel)
    }
  });

  for (const optionData of options) {
    const option = createElement("option", {
      textContent: optionData.label,
      attributes: {
        value: optionData.value,
        disabled: optionData.disabled,
        selected: optionData.value === value
      }
    });
    select.append(option);
  }

  select.value = value;
  select.addEventListener("click", (event) => event.stopPropagation());
  select.addEventListener("change", async (event) => {
    event.stopPropagation();
    select.disabled = true;
    await handleOwnerChange(event.currentTarget.value, context);
  });

  wrapper.append(label, select);
  return wrapper;
}

function getContextActor(context) {
  const token = context?.primaryToken ?? context?.tokens?.[0] ?? context?.primaryTokenDocument ?? context?.tokenDocuments?.[0] ?? null;
  return resolveTokenActor(token) ?? context?.primaryActor ?? null;
}

function isUsableDockApi(api) {
  return Boolean(api && typeof api.registerControl === "function" && typeof api.refresh === "function");
}

if (globalThis.Hooks) {
  Hooks.on("updateActor", () => {
    if (registered) refreshDock("updateActor");
  });

  Hooks.on("createUser", () => {
    if (registered) refreshDock("createUser");
  });

  Hooks.on("updateUser", () => {
    if (registered) refreshDock("updateUser");
  });

  Hooks.on("deleteUser", () => {
    if (registered) refreshDock("deleteUser");
  });

  Hooks.on("canvasReady", () => {
    if (registered) refreshDock("canvasReady");
  });
}
