/* ==========================================================================
   GOLDEN SAND PHOTO PARTICLE ENGINE — The Centerpiece Interaction
   --------------------------------------------------------------------------
   Turns every photograph (real photo or dreamy placeholder artwork) into a
   living canvas of photo-tinted + champagne-gold sand grains.

   - Tap / click: radial golden sand wave erupts from the touch point,
     swirls weightlessly in shimmering gold, holds for a magical beat, then
     magnetically flows back to reconstruct the original photograph!
   - Drag / hover scrub: your finger or cursor parts the golden sand in real
     time, sparkling as grains lift and gently settle back home.
   - Smooth crossfade: when fully reconstructed and idle, displays the crisp
     high-resolution photo underneath a soft golden sheen and pauses RAF.
   ========================================================================== */

import { clamp, prefersReducedMotion } from "../utils/dom.js";

const GOLD_PALETTE = [
  [245, 225, 176], // Champagne bright
  [230, 198, 135], // Champagne gold
  [255, 248, 240], // Warm cream sparkle
  [247, 198, 212], // Blush shimmer
  [216, 204, 242], // Pastel lavender shimmer
];

function drawSmartFit(ctx, source, destW, destH, fitMode = "smart") {
  const srcW = source.naturalWidth || source.videoWidth || source.width || destW;
  const srcH = source.naturalHeight || source.videoHeight || source.height || destH;
  const srcRatio = srcW / srcH;
  const destRatio = destW / destH;
  const mismatch = Math.max(srcRatio / destRatio, destRatio / srcRatio);

  // Use cover when aspect ratios are close so edges stay lush;
  // use soft blurred twilight backdrop + full contain when wide/tall so NO face gets cropped!
  if (fitMode === "contain" || (fitMode === "smart" && mismatch > 1.28)) {
    // 1. Soft atmospheric blurred background fill from the photo itself
    ctx.save();
    let bx = 0;
    let by = 0;
    let bw = srcW;
    let bh = srcH;
    if (srcRatio > destRatio) {
      bw = srcH * destRatio;
      bx = (srcW - bw) * 0.5;
    } else {
      bh = srcW / destRatio;
      by = (srcH - bh) * 0.5;
    }
    ctx.filter = "blur(16px) brightness(0.46) saturate(1.15)";
    ctx.drawImage(source, bx, by, bw, bh, -18, -18, destW + 36, destH + 36);
    ctx.restore();

    // 2. Crisp uncropped full photo centered inside the frame
    let dw = destW;
    let dh = destH;
    if (srcRatio > destRatio) {
      dh = destW / srcRatio;
    } else {
      dw = destH * srcRatio;
    }
    const dx = (destW - dw) * 0.5;
    const dy = (destH - dh) * 0.5;
    ctx.drawImage(source, 0, 0, srcW, srcH, dx, dy, dw, dh);
    return;
  }

  let sx = 0;
  let sy = 0;
  let sw = srcW;
  let sh = srcH;

  if (srcRatio > destRatio) {
    sw = srcH * destRatio;
    sx = (srcW - sw) * 0.5;
  } else {
    sh = srcW / destRatio;
    // Slight upward bias protects heads/foreheads in portrait shots
    sy = (srcH - sh) * 0.34;
  }

  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, destW, destH);
}

export class SandPhotoCanvas {
  constructor(container, sourceElement, options = {}) {
    this.container = container;
    this.source = sourceElement;
    this.options = {
      maxParticles: options.maxParticles ?? 1200,
      autoReconstructDelayMs: options.autoReconstructDelayMs ?? 950,
      shimmerRatio: options.shimmerRatio ?? 0.24,
      interactiveDrag: options.interactiveDrag ?? true,
      mode: options.mode ?? "card", // "card" | "lightbox"
      onTapWithoutDrag: options.onTapWithoutDrag ?? null,
      onStateChange: options.onStateChange ?? null,
    };

    this.reducedMotion = prefersReducedMotion();
    this.rafId = null;
    this.destroyed = false;
    this.state = "idle"; // "idle" | "dispersing" | "reforming"
    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.baseImageOpacity = 1;
    this.shimmerSweep = -1;
    this.reformAt = 0;
    this.lastTime = 0;
    this.pointer = { active: false, x: -999, y: -999, vx: 0, vy: 0, downX: 0, downY: 0, moved: false };
    this.count = 0;
    this.particleSize = 2.4;

    // Create canvas
    this.canvas = document.createElement("canvas");
    this.canvas.className = "sand-photo-canvas";
    this.canvas.setAttribute("aria-hidden", "true");
    this.ctx = this.canvas.getContext("2d", { alpha: true });

    // Offscreen crisp photo cache for super-fast draw during rest & crossfade
    this.baseCanvas = document.createElement("canvas");
    this.baseCtx = this.baseCanvas.getContext("2d");

    this.container.appendChild(this.canvas);

    this.bindEvents();
    this.resize();
  }

  bindEvents() {
    this._onPointerDown = (e) => {
      if (this.destroyed) return;
      const pos = this.getLocalPoint(e);
      this.pointer.active = true;
      this.pointer.x = pos.x;
      this.pointer.y = pos.y;
      this.pointer.downX = pos.x;
      this.pointer.downY = pos.y;
      this.pointer.vx = 0;
      this.pointer.vy = 0;
      this.pointer.moved = false;

      if (this.options.mode === "lightbox" && this.canvas.setPointerCapture) {
        try {
          this.canvas.setPointerCapture(e.pointerId);
        } catch {
          // ignore unsupported pointer capture
        }
      }

      if (this.options.mode === "lightbox") {
        this.applyBrush(pos.x, pos.y, 0, 0, 1.0);
        this.wake();
      }
    };

    this._onPointerMove = (e) => {
      if (this.destroyed) return;
      const pos = this.getLocalPoint(e);
      const isMouseHover = e.pointerType === "mouse" && !this.pointer.active;

      if (!this.options.interactiveDrag && !this.pointer.active) return;
      if (this.options.mode === "card" && e.pointerType !== "mouse" && !this.pointer.active) return;

      const dx = pos.x - this.pointer.x;
      const dy = pos.y - this.pointer.y;
      const moveDistFromDown = Math.hypot(pos.x - this.pointer.downX, pos.y - this.pointer.downY);
      if (this.pointer.active && moveDistFromDown > 10) {
        this.pointer.moved = true;
      }

      this.pointer.vx = clamp(dx, -28, 28);
      this.pointer.vy = clamp(dy, -28, 28);
      this.pointer.x = pos.x;
      this.pointer.y = pos.y;

      if (this.pointer.active || isMouseHover) {
        const power = this.pointer.active ? 1.15 : 0.52;
        const speed = Math.hypot(dx, dy);
        if (speed > 0.6 || this.pointer.active) {
          this.applyBrush(pos.x, pos.y, this.pointer.vx, this.pointer.vy, power);
          this.wake();
        }
      }
    };

    this._onPointerUp = (e) => {
      if (this.destroyed) return;
      const pos = this.getLocalPoint(e);
      const wasTap = !this.pointer.moved;
      this.pointer.active = false;

      if (wasTap) {
        if (this.options.onTapWithoutDrag) {
          // On gallery cards: trigger a vivid golden sand ripple AND optionally open lightbox
          this.scatter(pos.x / Math.max(1, this.width), pos.y / Math.max(1, this.height), 0.95);
          this.options.onTapWithoutDrag();
        } else {
          // Inside lightbox: full dramatic golden sand disperse & reconstruct wave!
          this.scatter(pos.x / Math.max(1, this.width), pos.y / Math.max(1, this.height), 1.15);
        }
      } else if (this.state === "dispersing") {
        // After scrubbing, give particles a short graceful pause before flowing back
        this.reformAt = performance.now() + this.options.autoReconstructDelayMs * 0.72;
      }
    };

    this._onPointerLeave = () => {
      this.pointer.active = false;
      this.pointer.x = -999;
      this.pointer.y = -999;
    };

    this.canvas.addEventListener("pointerdown", this._onPointerDown, { passive: true });
    this.canvas.addEventListener("pointermove", this._onPointerMove, { passive: true });
    this.canvas.addEventListener("pointerup", this._onPointerUp, { passive: true });
    this.canvas.addEventListener("pointercancel", this._onPointerUp, { passive: true });
    this.canvas.addEventListener("pointerleave", this._onPointerLeave, { passive: true });
  }

  getLocalPoint(e) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: clamp(e.clientX - rect.left, 0, Math.max(1, rect.width)),
      y: clamp(e.clientY - rect.top, 0, Math.max(1, rect.height)),
    };
  }

  setSource(newSource) {
    this.source = newSource;
    this.state = "idle";
    this.baseImageOpacity = 1;
    this.shimmerSweep = -1;
    this.rebuildBuffers();
    // Play a graceful micro-shimmer reform when switching memories in the lightbox
    if (this.options.mode === "lightbox" && !this.reducedMotion) {
      this.scatter(0.5, 0.45, 0.62, 320);
    } else {
      this.renderFrame(performance.now());
    }
  }

  resize() {
    if (this.destroyed) return;
    const rect = this.container.getBoundingClientRect();
    const w = Math.max(120, Math.round(rect.width));
    const h = Math.max(120, Math.round(rect.height));

    if (w === this.width && h === this.height && this.count > 0) return;

    this.width = w;
    this.height = h;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;

    this.baseCanvas.width = Math.round(w * this.dpr);
    this.baseCanvas.height = Math.round(h * this.dpr);

    this.rebuildBuffers();
    this.renderFrame(performance.now());
  }

  rebuildBuffers() {
    if (!this.source || this.width <= 0 || this.height <= 0) return;

    // 1. Draw crisp cover-fitted base image
    this.baseCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.baseCtx.clearRect(0, 0, this.width, this.height);
    try {
      drawSmartFit(this.baseCtx, this.source, this.width, this.height, this.options.mode === "lightbox" ? "contain" : "smart");
    } catch {
      return;
    }

    // 2. Sample a lower-res grid for crisp yet fast golden sand particles
    const aspect = this.width / this.height;
    const targetCount = this.reducedMotion
      ? Math.min(700, this.options.maxParticles)
      : this.options.maxParticles;

    const cols = Math.max(22, Math.round(Math.sqrt(targetCount * aspect)));
    const rows = Math.max(26, Math.round(cols / aspect));

    const sampleCanvas = document.createElement("canvas");
    sampleCanvas.width = cols;
    sampleCanvas.height = rows;
    const sCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });
    drawSmartFit(sCtx, this.source, cols, rows, this.options.mode === "lightbox" ? "contain" : "smart");

    let pixels;
    try {
      pixels = sCtx.getImageData(0, 0, cols, rows).data;
    } catch {
      // Fallback if external tainted image ever slips in
      this.count = 0;
      return;
    }

    const total = cols * rows;
    this.count = total;

    const stepX = this.width / cols;
    const stepY = this.height / rows;
    this.particleSize = Math.max(1.75, Math.min(stepX, stepY) * 0.88);

    // Flat typed arrays for buttery 60fps updates
    this.homeX = new Float32Array(total);
    this.homeY = new Float32Array(total);
    this.x = new Float32Array(total);
    this.y = new Float32Array(total);
    this.vx = new Float32Array(total);
    this.vy = new Float32Array(total);
    this.r = new Uint8Array(total);
    this.g = new Uint8Array(total);
    this.b = new Uint8Array(total);
    this.goldR = new Uint8Array(total);
    this.goldG = new Uint8Array(total);
    this.goldB = new Uint8Array(total);
    this.energy = new Float32Array(total);      // 0 = settled home, 1 = airborne golden sand
    this.phase = new Float32Array(total);       // twinkle & curl phase
    this.sizeFactor = new Float32Array(total);  // organic sand grain variation
    this.delay = new Float32Array(total);       // staggered release/return delay (ms)
    this.isShimmer = new Uint8Array(total);     // extra bright gold dust grain

    let idx = 0;
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const p = idx * 4;
        const pr = pixels[p];
        const pg = pixels[p + 1];
        const pb = pixels[p + 2];

        const jitterX = (Math.random() - 0.5) * stepX * 0.55;
        const jitterY = (Math.random() - 0.5) * stepY * 0.55;
        const hx = (col + 0.5) * stepX + jitterX;
        const hy = (row + 0.5) * stepY + jitterY;

        this.homeX[idx] = hx;
        this.homeY[idx] = hy;
        this.x[idx] = hx;
        this.y[idx] = hy;
        this.vx[idx] = 0;
        this.vy[idx] = 0;

        this.r[idx] = pr;
        this.g[idx] = pg;
        this.b[idx] = pb;

        const gColor = GOLD_PALETTE[Math.floor(Math.random() * GOLD_PALETTE.length)];
        this.goldR[idx] = gColor[0];
        this.goldG[idx] = gColor[1];
        this.goldB[idx] = gColor[2];

        this.energy[idx] = 0;
        this.phase[idx] = Math.random() * Math.PI * 2;
        this.sizeFactor[idx] = 0.72 + Math.random() * 0.68;
        this.delay[idx] = 0;
        this.isShimmer[idx] = Math.random() < this.options.shimmerRatio ? 1 : 0;

        idx += 1;
      }
    }
  }

  /**
   * Gently pushes particles away around the user's touch/cursor like real sand
   */
  applyBrush(px, py, pvx, pvy, power = 1) {
    if (this.count === 0) return;

    const radius = Math.max(54, Math.min(this.width, this.height) * (this.options.mode === "lightbox" ? 0.2 : 0.28));
    const radiusSq = radius * radius;
    const now = performance.now();

    let disturbed = false;
    for (let i = 0; i < this.count; i += 1) {
      const dx = this.x[i] - px;
      const dy = this.y[i] - py;
      const dSq = dx * dx + dy * dy;

      if (dSq < radiusSq) {
        const d = Math.sqrt(dSq) || 0.001;
        const falloff = (1 - d / radius);
        const force = falloff * falloff * (this.reducedMotion ? 1.8 : 5.8) * power;
        const angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.55;

        this.vx[i] += Math.cos(angle) * force + pvx * 0.16 * falloff;
        this.vy[i] += Math.sin(angle) * force - 0.85 * falloff + pvy * 0.16 * falloff;
        this.energy[i] = Math.min(1, this.energy[i] + 0.55 * falloff + 0.28);
        this.delay[i] = now + 260 + Math.random() * 480;
        disturbed = true;
      }
    }

    if (disturbed) {
      this.state = "dispersing";
      this.reformAt = now + this.options.autoReconstructDelayMs * 0.85;
      this.baseImageOpacity = Math.min(this.baseImageOpacity, 0.28);
      this.emitState("dispersing");
    }
  }

  /**
   * Triggers the signature dramatic GOLDEN SAND DISPERSE -> RECONSTRUCT wave
   */
  scatter(normX = 0.5, normY = 0.5, strength = 1.0, customDelayMs = null) {
    if (this.count === 0 || this.destroyed) return;

    const ox = clamp(normX, 0, 1) * this.width;
    const oy = clamp(normY, 0, 1) * this.height;
    const maxDist = Math.hypot(this.width, this.height) * 0.85 || 1;
    const now = performance.now();
    const hold = customDelayMs ?? this.options.autoReconstructDelayMs;
    const speedScale = this.reducedMotion ? 0.35 : strength;

    this.state = "dispersing";
    this.reformAt = now + hold;

    for (let i = 0; i < this.count; i += 1) {
      const dx = this.homeX[i] - ox;
      const dy = this.homeY[i] - oy;
      const dist = Math.hypot(dx, dy) || 0.001;
      const waveNorm = clamp(dist / maxDist, 0, 1);

      // Radial burst + graceful upward twilight breeze swirl
      const baseAngle = Math.atan2(dy, dx);
      const swirlAngle = baseAngle + (Math.random() - 0.5) * 1.15;
      const push = (5.2 + Math.random() * 11.5) * (0.65 + (1 - waveNorm) * 0.7) * speedScale;

      this.vx[i] = Math.cos(swirlAngle) * push + (Math.random() - 0.5) * 3.8 * speedScale;
      this.vy[i] = Math.sin(swirlAngle) * push - (2.2 + Math.random() * 5.0) * speedScale;
      this.energy[i] = 1;
      // Stagger return so particles flow back as a silky golden wave
      this.delay[i] = this.reformAt + waveNorm * 360 + Math.random() * 260;
    }

    this.baseImageOpacity = 0;
    this.shimmerSweep = -1;
    this.emitState("dispersing");
    this.wake();
  }

  /**
   * Immediately pulls all golden sand particles gracefully back to form the photo
   */
  reform() {
    if (this.count === 0 || this.destroyed) return;
    const now = performance.now();
    this.state = "reforming";
    this.reformAt = now;
    for (let i = 0; i < this.count; i += 1) {
      this.delay[i] = now + Math.random() * 180;
    }
    this.emitState("reforming");
    this.wake();
  }

  emitState(nextState) {
    if (this.options.onStateChange) {
      this.options.onStateChange(nextState);
    }
  }

  wake() {
    if (this.rafId !== null || this.destroyed) return;
    this.lastTime = performance.now();
    const tick = (now) => {
      if (this.destroyed) {
        this.rafId = null;
        return;
      }
      const dt = Math.min(0.04, (now - this.lastTime) / 1000 || 0.016);
      this.lastTime = now;

      const stillMoving = this.stepPhysics(now, dt);
      this.renderFrame(now);

      if (stillMoving || this.shimmerSweep >= 0) {
        this.rafId = requestAnimationFrame(tick);
      } else {
        this.rafId = null;
        this.state = "idle";
        this.baseImageOpacity = 1;
        this.renderFrame(now);
        this.emitState("idle");
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stepPhysics(now, dt) {
    const dtFactor = dt * 60;
    const timeSec = now * 0.001;

    if (this.state === "dispersing" && now >= this.reformAt) {
      this.state = "reforming";
      this.emitState("reforming");
    }

    let maxDisplacement = 0;
    let totalEnergy = 0;

    for (let i = 0; i < this.count; i += 1) {
      const e = this.energy[i];
      const hx = this.homeX[i];
      const hy = this.homeY[i];
      let px = this.x[i];
      let py = this.y[i];
      let vx = this.vx[i];
      let vy = this.vy[i];

      if (this.state === "dispersing") {
        // Gentle golden wind swirl while suspended
        const ph = this.phase[i];
        const curlX = Math.sin(timeSec * 1.9 + ph + py * 0.018) * 0.24 * e;
        const curlY = Math.cos(timeSec * 1.5 + ph + px * 0.018) * 0.18 * e - 0.06 * e;

        vx = (vx + curlX * dtFactor) * Math.pow(0.94, dtFactor);
        vy = (vy + curlY * dtFactor) * Math.pow(0.94, dtFactor);

        // Once a grain's individual hover beat finishes, gently drift toward home
        if (now > this.delay[i] + 520) {
          vx += (hx - px) * 0.018 * dtFactor;
          vy += (hy - py) * 0.018 * dtFactor;
        }
      } else {
        // Reforming phase: silky magnetic spring pulling sand grains back into the exact photo
        const activeReturn = now >= this.delay[i] ? 1 : 0.22;
        const spring = 0.095 * activeReturn * dtFactor;
        const dx = hx - px;
        const dy = hy - py;

        vx = (vx + dx * spring) * Math.pow(0.81, dtFactor);
        vy = (vy + dy * spring) * Math.pow(0.81, dtFactor);

        // Soft spiral arc on the way home for extra magic
        if (e > 0.12 && !this.reducedMotion) {
          vx += Math.sin(this.phase[i] + timeSec * 3.1) * 0.14 * e * dtFactor;
        }
      }

      px += vx * dtFactor;
      py += vy * dtFactor;

      const distHome = Math.hypot(hx - px, hy - py);

      if (this.state === "reforming") {
        if (distHome < 0.75 && Math.hypot(vx, vy) < 0.35) {
          px = hx;
          py = hy;
          vx = 0;
          vy = 0;
          this.energy[i] = Math.max(0, e - 0.18 * dtFactor);
        } else {
          this.energy[i] = clamp(distHome / 44, 0.06, 1);
        }
      } else {
        this.energy[i] = Math.max(clamp(distHome / 48, 0, 1), e * 0.992);
      }

      this.x[i] = px;
      this.y[i] = py;
      this.vx[i] = vx;
      this.vy[i] = vy;

      if (distHome > maxDisplacement) maxDisplacement = distHome;
      totalEnergy += this.energy[i];
    }

    const avgEnergy = this.count > 0 ? totalEnergy / this.count : 0;

    // Smoothly fade the crisp base photo back in as the golden sand reconstructs it
    if (this.state === "reforming") {
      const targetOpacity = clamp(1 - avgEnergy * 2.1, 0, 1);
      this.baseImageOpacity += (targetOpacity - this.baseImageOpacity) * Math.min(1, dt * 6.5);

      // Launch celebratory diagonal golden shimmer pass right as image snaps back
      if (this.baseImageOpacity > 0.88 && this.shimmerSweep < 0 && !this.reducedMotion) {
        this.shimmerSweep = 0;
      }
    } else {
      const targetOpacity = clamp(0.18 - avgEnergy * 0.3, 0, 0.25);
      this.baseImageOpacity += (targetOpacity - this.baseImageOpacity) * Math.min(1, dt * 8);
    }

    if (this.shimmerSweep >= 0) {
      this.shimmerSweep += dt * 1.45;
      if (this.shimmerSweep > 1.25) {
        this.shimmerSweep = -1;
      }
    }

    const stillMoving = maxDisplacement > 0.85 || avgEnergy > 0.012 || this.state === "dispersing";
    return stillMoving;
  }

  renderFrame(now) {
    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Subtle twilight velvet bed behind the dispersing sand so gold dust gleams
    ctx.fillStyle = "rgba(28, 20, 44, 0.92)";
    ctx.fillRect(0, 0, this.width, this.height);

    // 2. Crisp photo (fades out when scattered, fades seamlessly back in when reconstructed)
    if (this.baseImageOpacity > 0.01) {
      ctx.save();
      ctx.globalAlpha = clamp(this.baseImageOpacity, 0, 1);
      ctx.drawImage(this.baseCanvas, 0, 0, this.width, this.height);
      ctx.restore();
    }

    // 3. Living sand particles (drawn prominently whenever energy > 0 or at soft rest overlay)
    const particleLayerActive = this.baseImageOpacity < 0.995 || this.state !== "idle";
    const timeSec = now * 0.004;

    if (particleLayerActive && this.count > 0) {
      const baseSize = this.particleSize;
      for (let i = 0; i < this.count; i += 1) {
        const e = this.energy[i];
        const px = this.x[i];
        const py = this.y[i];

        // Cull grains far outside canvas for mobile speed
        if (px < -18 || px > this.width + 18 || py < -18 || py > this.height + 18) continue;

        // Blend from true photograph pixel color -> shimmering champagne gold while airborne!
        const shimmerPulse = 0.5 + 0.5 * Math.sin(timeSec * 2.2 + this.phase[i]);
        const goldMix = clamp(
          e * (this.isShimmer[i] ? 0.88 : 0.48) + (this.isShimmer[i] ? shimmerPulse * 0.25 * e : 0),
          0,
          0.95
        );

        const cr = (this.r[i] + (this.goldR[i] - this.r[i]) * goldMix) | 0;
        const cg = (this.g[i] + (this.goldG[i] - this.g[i]) * goldMix) | 0;
        const cb = (this.b[i] + (this.goldB[i] - this.b[i]) * goldMix) | 0;

        // Size blooms slightly as grains float closer into light
        const s = baseSize * this.sizeFactor[i] * (0.85 + e * 0.65 + (this.isShimmer[i] ? shimmerPulse * 0.3 * e : 0));
        const alpha = clamp(
          (this.baseImageOpacity < 0.9 ? 0.96 : 0.25) * (0.65 + (1 - e) * 0.35 + (this.isShimmer[i] ? shimmerPulse * 0.3 : 0)),
          0.18,
          1
        );

        ctx.fillStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(2)})`;

        if (this.isShimmer[i] && e > 0.24) {
          // Soft luminous round dust speck
          ctx.beginPath();
          ctx.arc(px, py, s * 0.68, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(px - s * 0.5, py - s * 0.5, s, s);
        }
      }
    }

    // 4. Celebratory diagonal champagne-gold sheen sweeping across the reconstructed photo
    if (this.shimmerSweep >= 0) {
      const p = this.shimmerSweep;
      const sx = -this.width * 0.35 + p * this.width * 1.65;
      const grad = ctx.createLinearGradient(sx - 90, 0, sx + 90, this.height * 0.4);
      grad.addColorStop(0, "rgba(245, 225, 176, 0)");
      grad.addColorStop(0.5, "rgba(255, 248, 240, 0.28)");
      grad.addColorStop(1, "rgba(245, 225, 176, 0)");
      ctx.save();
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.restore();
    }
  }

  destroy() {
    this.destroyed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.canvas.removeEventListener("pointerdown", this._onPointerDown);
    this.canvas.removeEventListener("pointermove", this._onPointerMove);
    this.canvas.removeEventListener("pointerup", this._onPointerUp);
    this.canvas.removeEventListener("pointercancel", this._onPointerUp);
    this.canvas.removeEventListener("pointerleave", this._onPointerLeave);
    this.canvas.remove();
  }
}
