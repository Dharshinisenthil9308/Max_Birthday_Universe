/* ==========================================================================
   GSAP + SCROLLTRIGGER CHOREOGRAPHY
   Coordinates dreamy scene transitions, scroll-linked cosmos drift,
   and celebratory wishing-star launches. Falls back cleanly if GSAP fails.
   ========================================================================== */

import { createEl, prefersReducedMotion } from "../utils/dom.js";

export function launchWishingStar() {
  const layer = document.getElementById("floating-stars-layer");
  if (!layer) return;

  const count = 3;
  for (let i = 0; i < count; i += 1) {
    const star = createEl("div", "wishing-star");
    const startX = 10 + Math.random() * 40;
    const startY = 48 + Math.random() * 34;
    star.style.left = `${startX}vw`;
    star.style.top = `${startY}vh`;
    layer.appendChild(star);

    const dx = 320 + Math.random() * 340;
    const dy = -(240 + Math.random() * 240);
    const delay = i * 240;

    if (window.gsap && !prefersReducedMotion()) {
      window.gsap.fromTo(
        star,
        { opacity: 0, scale: 0.5, x: 0, y: 0, rotation: -26 },
        {
          opacity: 1,
          scale: 1.25,
          x: dx,
          y: dy,
          duration: 1.55,
          delay: delay / 1000,
          ease: "power2.out",
          onComplete: () => {
            window.gsap.to(star, {
              opacity: 0,
              duration: 0.4,
              onComplete: () => star.remove(),
            });
          },
        }
      );
    } else {
      star.animate(
        [
          { transform: "translate(0,0) rotate(-26deg) scale(0.6)", opacity: 0 },
          { transform: `translate(${dx * 0.6}px, ${dy * 0.6}px) rotate(-26deg) scale(1.1)`, opacity: 1 },
          { transform: `translate(${dx}px, ${dy}px) rotate(-26deg) scale(0.8)`, opacity: 0 },
        ],
        { duration: 1500, delay, easing: "cubic-bezier(0.22,1,0.36,1)", fill: "forwards" }
      ).onfinish = () => star.remove();
    }
  }
}

export function initChoreography(universe) {
  const reduced = prefersReducedMotion();

  // Feed gentle scroll progress to Three.js camera glide
  const onScroll = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    universe.setScrollProgress(window.scrollY / maxScroll);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (reduced || !window.gsap) {
    return;
  }

  const gsap = window.gsap;
  if (window.ScrollTrigger) {
    gsap.registerPlugin(window.ScrollTrigger);
  }

  // Soft entrance on Welcome hero
  gsap.from(".welcome-crest, .welcome-eyebrow, .welcome-title, .welcome-subtitle, .welcome-actions, .welcome-hint", {
    y: 22,
    opacity: 0,
    duration: 1.05,
    stagger: 0.11,
    ease: "power3.out",
    clearProps: "transform,opacity",
  });

  if (!window.ScrollTrigger) return;

  // Reveal intro lines with emotional stagger
  gsap.utils.toArray(".intro-line").forEach((line) => {
    gsap.from(line, {
      y: 26,
      opacity: 0,
      duration: 0.95,
      ease: "power2.out",
      clearProps: "transform,opacity",
      scrollTrigger: {
        trigger: line,
        start: "top 86%",
        once: true,
      },
    });
  });

  // Gentle card entrance inside gallery
  gsap.from(".memory-card", {
    y: 28,
    opacity: 0,
    duration: 0.72,
    stagger: { amount: 0.65, from: "start" },
    ease: "power2.out",
    clearProps: "transform,opacity",
    scrollTrigger: {
      trigger: "#gallery-grid",
      start: "top 85%",
      once: true,
    },
  });

  // Memory caption cards reveal
  gsap.from(".memory-note", {
    y: 26,
    opacity: 0,
    duration: 0.78,
    stagger: 0.12,
    ease: "power2.out",
    clearProps: "transform,opacity",
    scrollTrigger: {
      trigger: "#memories-list",
      start: "top 86%",
      once: true,
    },
  });

  // Finale sky glow & gentle celebration trigger
  window.ScrollTrigger.create({
    trigger: "#finale",
    start: "top 68%",
    onEnter: () => universe.setFinaleMode(true),
    onLeaveBack: () => universe.setFinaleMode(false),
  });
}
