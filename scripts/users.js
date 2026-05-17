import { asArray, localize } from "./util.js";

export function getEligibleOwnerUsers() {
  return asArray(globalThis.game?.users)
    .filter(isEligibleOwnerUser)
    .sort((a, b) => String(a.name ?? "").localeCompare(String(b.name ?? "")));
}

export function isEligibleOwnerUser(user) {
  if (!user?.id) return false;

  const roles = globalThis.CONST?.USER_ROLES ?? {};
  const role = Number(user.role);
  const player = Number(roles.PLAYER ?? 1);
  const trusted = Number(roles.TRUSTED ?? 2);
  const none = Number(roles.NONE ?? 0);

  if (Number.isFinite(none) && role === none) return false;
  return role === player || role === trusted;
}

export function getUserLabel(user) {
  const name = String(user?.name ?? "").trim() || String(user?.id ?? "");
  const roleLabel = getRoleLabel(user);
  return roleLabel ? `${name} (${roleLabel})` : name;
}

export function getRoleLabel(user) {
  const roles = globalThis.CONST?.USER_ROLES ?? {};
  const role = Number(user?.role);

  if (role === Number(roles.PLAYER ?? 1)) return localize("TOKEN_OWNER_SELECTOR.Roles.Player");
  if (role === Number(roles.TRUSTED ?? 2)) return localize("TOKEN_OWNER_SELECTOR.Roles.Trusted");
  return "";
}
