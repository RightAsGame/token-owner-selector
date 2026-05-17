import { MODULE_TITLE } from "./constants.js";

const warned = new Set();

export function log(...args) {
  console.log(`${MODULE_TITLE} |`, ...args);
}

export function warn(...args) {
  console.warn(`${MODULE_TITLE} |`, ...args);
}

export function error(...args) {
  console.error(`${MODULE_TITLE} |`, ...args);
}

export function warnOnce(key, ...args) {
  if (warned.has(key)) return;
  warned.add(key);
  warn(...args);
}
