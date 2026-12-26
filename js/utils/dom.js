/* ==========================================================================
   DOM UTILITIES — Safe, concise helpers for building config-driven UI
   ========================================================================== */

export function qs(selector, parent = document) {
  return parent.querySelector(selector);
}

export function qsa(selector, parent = document) {
  return Array.from(parent.querySelectorAll(selector));
}

export function setText(idOrEl, text) {
  const el = typeof idOrEl === "string" ? document.getElementById(idOrEl) : idOrEl;
  if (el && text !== undefined && text !== null) {
    el.textContent = text;
  }
  return el;
}

export function createEl(tag, className = "", attrs = {}) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  Object.entries(attrs).forEach(([key, value]) => {
    if (value === null || value === undefined) return;
    if (key === "text") {
      el.textContent = value;
    } else if (key === "dataset") {
      Object.entries(value).forEach(([dk, dv]) => {
        el.dataset[dk] = dv;
      });
    } else {
      el.setAttribute(key, String(value));
    }
  });
  return el;
}

export function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

export function prefersReducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
}

export function isTouchPrimary() {
  return window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
}
