/* ==========================================================================
   THREE.JS UNIVERSE CONTROLLER
   Manages WebGL renderer, responsive resize, DPR cap, gentle pointer parallax,
   scroll-linked camera glide, butterflies overlay & graceful offline fallback.
   ========================================================================== */

import { createEl, prefersReducedMotion } from "../utils/dom.js";
import { createStarfield } from "./starfield.js";
import { createFinaleEffects } from "./finaleEffects.js";

function populateButterflies(container) {
  if (!container) return;
  const specs = [
    { x: "12%", y: "24%", size: 22, color: "#F5E1B0", alpha: 0.45, dur: 17, delay: -2, flap: 1.7 },
    { x: "84%", y: "32%", size: 18, color: "#FCE0E8", alpha: 0.42, dur: 20, delay: -6, flap: 1.9 },
    { x: "22%", y: "72%", size: 16, color: "#D8CCF2", alpha: 0.36, dur: 22, delay: -9, flap: 2.1 },
    { x: "76%", y: "78%", size: 20, color: "#F5E1B0", alpha: 0.4, dur: 18, delay: -4, flap: 1.6 },
  ];

  const ns = "http://www.w3.org/2000/svg";
  specs.forEach((b) => {
    const wrap = createEl("div", "butterfly");
    wrap.style.setProperty("--b-x", b.x);
    wrap.style.setProperty("--b-y", b.y);
    wrap.style.setProperty("--b-size", `${b.size}px`);
    wrap.style.setProperty("--b-color", b.color);
    wrap.style.setProperty("--b-alpha", String(b.alpha));
    wrap.style.setProperty("--b-dur", `${b.dur}s`);
    wrap.style.setProperty("--b-delay", `${b.delay}s`);
    wrap.style.setProperty("--b-flap", `${b.flap}s`);

    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 40 32");

    const left = document.createElementNS(ns, "path");
    left.setAttribute("class", "wing-left");
    left.setAttribute("d", "M20 16 C12 4, 2 8, 9 18 C4 24, 13 28, 20 20 Z");
    left.setAttribute("fill", "currentColor");

    const right = document.createElementNS(ns, "path");
    right.setAttribute("class", "wing-right");
    right.setAttribute("d", "M20 16 C28 4, 38 8, 31 18 C36 24, 27 28, 20 20 Z");
    right.setAttribute("fill", "currentColor");

    svg.appendChild(left);
    svg.appendChild(right);
    wrap.appendChild(svg);
    container.appendChild(wrap);
  });
}

export async function initUniverseScene(palette) {
  populateButterflies(document.getElementById("cosmos-butterflies"));

  const canvas = document.getElementById("universe-canvas");
  if (!canvas) {
    return {
      glideForward() {},
      setScrollProgress() {},
      setFinaleMode() {},
      triggerWishBurst() {},
    };
  }

  let THREE;
  try {
    THREE = await import("three");
  } catch {
    // Graceful CSS-only fallback when offline
    return {
      glideForward() {},
      setScrollProgress() {},
      setFinaleMode() {},
      triggerWishBurst() {},
    };
  }

  const reduced = prefersReducedMotion();
  const isMobile = window.innerWidth < 768;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isMobile,
      powerPreference: "high-performance",
    });
  } catch {
    return {
      glideForward() {},
      setScrollProgress() {},
      setFinaleMode() {},
      triggerWishBurst() {},
    };
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 8.5);

  const starfield = createStarfield(THREE, scene, palette, isMobile);
  const finale = createFinaleEffects(THREE, scene, palette, isMobile);

  const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };
  let scrollProgress = 0;
  let cameraGlideOffset = 0;
  let finaleIntensity = 1;
  let running = true;
  let lastTime = performance.now();
  const startTime = lastTime;

  const onPointerMove = (e) => {
    if (reduced) return;
    pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    pointer.targetY = -(e.clientY / window.innerHeight - 0.5) * 2;
  };

  const onResize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
  };

  const onVisibilityChange = () => {
    running = !document.hidden;
    if (running) {
      lastTime = performance.now();
      requestAnimationFrame(animate);
    }
  };

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("resize", onResize, { passive: true });
  document.addEventListener("visibilitychange", onVisibilityChange);

  function animate(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
    const elapsed = (now - startTime) * 0.001;
    lastTime = now;

    pointer.x += (pointer.targetX - pointer.x) * 0.04;
    pointer.y += (pointer.targetY - pointer.y) * 0.04;

    camera.position.x = pointer.x * (reduced ? 0 : 0.65);
    camera.position.y = pointer.y * (reduced ? 0 : 0.42) - scrollProgress * 1.4;
    camera.position.z = 8.5 - cameraGlideOffset - scrollProgress * 1.9;
    camera.lookAt(0, -scrollProgress * 0.9, -6);

    starfield.update(elapsed, reduced ? dt * 0.15 : dt, finaleIntensity);
    finale.update(dt);

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);

  return {
    glideForward() {
      cameraGlideOffset = 1.65;
    },
    setScrollProgress(p) {
      scrollProgress = Math.max(0, Math.min(1, p));
    },
    setFinaleMode(active) {
      finaleIntensity = active ? 1.85 : 1;
      document.body.classList.toggle("is-finale-active", active);
      if (active) finale.triggerBurst(-0.6);
    },
    triggerWishBurst() {
      finale.triggerBurst(0.1);
    },
    dispose() {
      running = false;
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      starfield.dispose();
      finale.dispose();
      renderer.dispose();
    },
  };
}
