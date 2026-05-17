export function localize(key, data = undefined) {
  if (!globalThis.game?.i18n) return key;
  return data ? game.i18n.format(key, data) : game.i18n.localize(key);
}

export function notifyWarn(key, data = undefined) {
  globalThis.ui?.notifications?.warn?.(localize(key, data));
}

export function notifyError(key, data = undefined) {
  globalThis.ui?.notifications?.error?.(localize(key, data));
}

export function notifyInfo(key, data = undefined) {
  globalThis.ui?.notifications?.info?.(localize(key, data));
}

export function deepClone(value) {
  if (globalThis.foundry?.utils?.deepClone) return foundry.utils.deepClone(value);
  if (globalThis.structuredClone) return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
}

export function asArray(collection) {
  if (!collection) return [];
  if (Array.isArray(collection)) return collection;
  if (typeof collection.values === "function") return Array.from(collection.values());
  return Array.from(collection);
}

export function createElement(tag, options = {}) {
  const element = document.createElement(tag);

  if (options.className) element.className = options.className;
  if (options.textContent !== undefined) element.textContent = options.textContent;

  for (const [key, value] of Object.entries(options.attributes ?? {})) {
    if (value === false || value === null || value === undefined) continue;
    element.setAttribute(key, value === true ? "" : String(value));
  }

  return element;
}
