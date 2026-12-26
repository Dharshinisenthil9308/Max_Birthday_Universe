/* ==========================================================================
   INTERACTIVE GOLDEN SAND GALLERY & LIGHTBOX
   Every card mounts its own live SandPhotoCanvas.
   Tapping a card sends a golden sand ripple AND lets the user open the
   high-resolution interactive sand stage where they can scatter, drag,
   and watch the memory reconstruct right beneath their fingertips.
   ========================================================================== */

import { createEl, setText } from "../utils/dom.js";
import { resolvePhotoSource } from "../utils/media.js";
import { SandPhotoCanvas } from "./sandPhoto.js";

export function initGallery(config) {
  const { gallery, sandEffect } = config;
  const grid = document.getElementById("gallery-grid");
  const lightboxEl = document.getElementById("photo-lightbox");
  const stageEl = document.getElementById("lightbox-sand-stage");
  const closeBtn = document.getElementById("lightbox-close-btn");
  const prevBtn = document.getElementById("lightbox-prev-btn");
  const nextBtn = document.getElementById("lightbox-next-btn");
  const scatterBtn = document.getElementById("lightbox-scatter-btn");
  const reformBtn = document.getElementById("lightbox-reform-btn");
  const filterAllBtn = document.getElementById("filter-all-btn");
  const filterFeaturedBtn = document.getElementById("filter-featured-btn");
  const scatterAllBtn = document.getElementById("scatter-all-btn");

  if (!grid || !lightboxEl || !stageEl) return { scatterVisible() {} };

  // Populate labels from config
  setText("gallery-eyebrow", gallery.eyebrow);
  setText("gallery-heading", gallery.heading);
  setText("gallery-lead", gallery.lead);
  setText("gallery-sand-tip", gallery.sandTip);
  setText("filter-all-btn", gallery.filters.all.replace(/\b\d+\b/, String(gallery.photos.length)));
  setText("filter-featured-btn", gallery.filters.featured);
  setText("scatter-all-label", gallery.filters.scatterAll);
  setText("lightbox-scatter-label", gallery.lightbox.scatterLabel);
  setText("lightbox-reform-label", gallery.lightbox.reformLabel);
  setText("lightbox-hint", gallery.lightbox.hint);

  const cardInstances = new Map(); // photo.id -> { card, engine, photo, source }
  let activeFilter = "all";
  let currentPhotos = [...gallery.photos];
  let currentIndex = 0;
  let lightboxEngine = null;

  // Build every photo card with its interactive golden sand canvas
  gallery.photos.forEach((photo, index) => {
    const card = createEl("article", "memory-card", {
      role: "listitem",
      dataset: { photoId: photo.id, featured: String(Boolean(photo.featured)) },
    });
    card.style.setProperty("--card-index", String(index));

    const mediaFrame = createEl("div", "memory-card__media", {
      tabindex: "0",
      role: "button",
      "aria-label": `Touch and open memory: ${photo.title}`,
    });

    const sandBadge = createEl("span", "memory-card__badge", {
      text: photo.featured ? "★ Golden Sand" : "✦ Touch",
    });
    mediaFrame.appendChild(sandBadge);

    const openHint = createEl("span", "memory-card__open", {
      "aria-hidden": "true",
      text: "↗",
    });
    mediaFrame.appendChild(openHint);

    const body = createEl("div", "memory-card__body");
    const meta = createEl("div", "memory-card__meta");
    meta.appendChild(createEl("span", "memory-card__date", { text: photo.date }));
    meta.appendChild(createEl("span", "memory-card__tag", { text: photo.tag }));
    const title = createEl("h3", "memory-card__title", { text: photo.title });
    const caption = createEl("p", "memory-card__caption", { text: photo.caption });

    body.appendChild(meta);
    body.appendChild(title);
    body.appendChild(caption);

    // Explicit quick buttons for clarity on touch devices
    const actions = createEl("div", "memory-card__actions");
    const rippleBtn = createEl("button", "card-action-btn", {
      type: "button",
      text: "✦ Scatter",
    });
    const viewBtn = createEl("button", "card-action-btn card-action-btn--primary", {
      type: "button",
      text: "Open",
    });
    actions.appendChild(rippleBtn);
    actions.appendChild(viewBtn);
    body.appendChild(actions);

    card.appendChild(mediaFrame);
    card.appendChild(body);
    grid.appendChild(card);

    // Resolve photo (real file if present, dreamy painterly placeholder otherwise)
    resolvePhotoSource(photo).then(({ element }) => {
      const engine = new SandPhotoCanvas(mediaFrame, element, {
        maxParticles: sandEffect.cardMaxParticles || 1150,
        autoReconstructDelayMs: sandEffect.autoReconstructDelayMs || 950,
        shimmerRatio: sandEffect.shimmerRatio || 0.24,
        interactiveDrag: true,
        mode: "card",
        onTapWithoutDrag: () => {
          // Brief shimmering beat lets the user enjoy the golden sand burst directly on the card
          rippleBtn.classList.add("is-pulsing");
          setTimeout(() => rippleBtn.classList.remove("is-pulsing"), 650);
        },
        onStateChange: (state) => {
          card.classList.toggle("is-sand-active", state !== "idle");
        },
      });

      cardInstances.set(photo.id, { card, engine, photo, source: element });

      rippleBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        engine.scatter(0.5, 0.45, 1.05);
      });
    });

    const openThis = (e) => {
      if (e) e.stopPropagation();
      const idx = currentPhotos.findIndex((p) => p.id === photo.id);
      openLightbox(idx >= 0 ? idx : 0);
    };

    viewBtn.addEventListener("click", openThis);
    mediaFrame.addEventListener("dblclick", openThis);
    mediaFrame.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openThis();
      }
    });
  });

  // ResizeObserver keeps every sand canvas razor-sharp on orientation/viewport change
  const resizeObserver = new ResizeObserver(() => {
    cardInstances.forEach(({ engine }) => engine.resize());
    if (lightboxEngine && lightboxEl.classList.contains("is-open")) {
      lightboxEngine.resize();
    }
  });
  resizeObserver.observe(grid);

  // Filter logic
  function applyFilter(filter) {
    activeFilter = filter;
    filterAllBtn?.classList.toggle("is-active", filter === "all");
    filterFeaturedBtn?.classList.toggle("is-active", filter === "featured");

    currentPhotos = filter === "featured"
      ? gallery.photos.filter((p) => p.featured)
      : [...gallery.photos];

    cardInstances.forEach(({ card, photo, engine }) => {
      const visible = filter === "all" || Boolean(photo.featured);
      card.hidden = !visible;
      if (visible) {
        requestAnimationFrame(() => engine.resize());
      }
    });
  }

  filterAllBtn?.addEventListener("click", () => applyFilter("all"));
  filterFeaturedBtn?.addEventListener("click", () => applyFilter("featured"));

  // Cascade golden sand wave across every visible photograph
  function scatterVisible() {
    let stagger = 0;
    currentPhotos.forEach((photo) => {
      const entry = cardInstances.get(photo.id);
      if (!entry) return;
      const delay = stagger * 110;
      stagger += 1;
      setTimeout(() => {
        entry.engine.scatter(0.25 + Math.random() * 0.5, 0.35 + Math.random() * 0.35, 1.05);
      }, delay);
    });
  }

  scatterAllBtn?.addEventListener("click", scatterVisible);

  // Lightbox controls
  async function updateLightboxContent(index) {
    if (!currentPhotos.length) return;
    currentIndex = (index + currentPhotos.length) % currentPhotos.length;
    const photo = currentPhotos[currentIndex];

    setText("lightbox-counter", `${String(currentIndex + 1).padStart(2, "0")} / ${String(currentPhotos.length).padStart(2, "0")}`);
    setText("lightbox-date", photo.date);
    setText("lightbox-tag", photo.tag);
    setText("lightbox-title", photo.title);
    setText("lightbox-caption", photo.caption);

    const { element } = await resolvePhotoSource(photo);
    const natW = element.naturalWidth || element.width || 4;
    const natH = element.naturalHeight || element.height || 5;
    const clampedRatio = Math.min(1.85, Math.max(0.62, natW / natH));
    stageEl.style.aspectRatio = String(clampedRatio);
    stageEl.style.width = clampedRatio >= 1.15 ? "min(100%, 580px)" : "min(100%, 400px)";

    const isDesktop = window.innerWidth >= 820;
    const maxParticles = isDesktop
      ? sandEffect.desktopLightboxParticles || 5200
      : sandEffect.lightboxMaxParticles || 3400;

    if (!lightboxEngine) {
      lightboxEngine = new SandPhotoCanvas(stageEl, element, {
        maxParticles,
        autoReconstructDelayMs: (sandEffect.autoReconstructDelayMs || 950) + 150,
        shimmerRatio: 0.28,
        interactiveDrag: true,
        mode: "lightbox",
        onStateChange: (state) => {
          stageEl.dataset.sandState = state;
        },
      });
    } else {
      lightboxEngine.resize();
      lightboxEngine.setSource(element);
    }

    // Play an enchanting entrance reconstruction whenever opened
    requestAnimationFrame(() => {
      lightboxEngine?.resize();
    });
  }

  function openLightbox(index) {
    lightboxEl.classList.add("is-open");
    lightboxEl.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-lightbox-open");
    updateLightboxContent(index);
    closeBtn?.focus({ preventScroll: true });
  }

  function closeLightbox() {
    lightboxEl.classList.remove("is-open");
    lightboxEl.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-lightbox-open");
  }

  closeBtn?.addEventListener("click", closeLightbox);
  lightboxEl.querySelectorAll("[data-lightbox-close]").forEach((el) => {
    el.addEventListener("click", closeLightbox);
  });

  prevBtn?.addEventListener("click", () => updateLightboxContent(currentIndex - 1));
  nextBtn?.addEventListener("click", () => updateLightboxContent(currentIndex + 1));

  scatterBtn?.addEventListener("click", () => {
    lightboxEngine?.scatter(0.5, 0.45, 1.22);
  });

  reformBtn?.addEventListener("click", () => {
    lightboxEngine?.reform();
  });

  // Keyboard accessibility
  window.addEventListener("keydown", (e) => {
    if (!lightboxEl.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") updateLightboxContent(currentIndex - 1);
    if (e.key === "ArrowRight") updateLightboxContent(currentIndex + 1);
  });

  return {
    scatterVisible,
    openLightbox,
    getActiveFilter: () => activeFilter,
  };
}
