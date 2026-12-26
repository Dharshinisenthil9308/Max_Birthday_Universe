/* ==========================================================================
   NAVIGATION — Subtle Vertical Star Dots & Active Chapter Indicator
   ========================================================================== */

import { createEl, setText } from "../utils/dom.js";

export function initNavigation(navItems, onSectionChange) {
  const nav = document.getElementById("star-nav");
  if (!nav) return;

  const buttons = new Map();

  navItems.forEach((item) => {
    const btn = createEl("button", "star-nav__dot", {
      type: "button",
      "aria-label": `Jump to ${item.label}`,
      dataset: { target: item.id },
    });
    const label = createEl("span", "star-nav__label", { text: item.label });
    btn.appendChild(label);
    btn.addEventListener("click", () => {
      const targetEl = document.getElementById(item.id);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
    nav.appendChild(btn);
    buttons.set(item.id, { btn, label: item.label });
  });

  const sections = navItems
    .map((item) => document.getElementById(item.id))
    .filter(Boolean);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        buttons.forEach(({ btn }, key) => {
          btn.classList.toggle("is-active", key === id);
        });
        const info = buttons.get(id);
        if (info) {
          setText("active-chapter-label", info.label);
        }
        if (onSectionChange) {
          onSectionChange(id);
        }
      });
    },
    { threshold: 0.35 }
  );

  sections.forEach((section) => observer.observe(section));
}
