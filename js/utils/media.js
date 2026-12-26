/* ==========================================================================
   MEDIA & DREAMY PLACEHOLDER ARTWORK GENERATOR
   Loads real photographs from assets/photos/ when present.
   If a photo isn't added yet, paints an exquisite high-resolution twilight,
   moon, butterfly & golden-dust artwork onto a canvas so the interactive
   golden sand particle engine works seamlessly out of the box!
   ========================================================================== */

const artworkCache = new Map();
const imagePromiseCache = new Map();

const THEME_RECIPES = {
  goldMoon: {
    sky: ["#201734", "#3d2854", "#6e4b6f", "#f2c3a4"],
    glow: "#f6dfaa",
    accent: "#f7c6d4",
    motif: "moon",
  },
  blushBloom: {
    sky: ["#291b38", "#563259", "#a36888", "#fad6bf"],
    glow: "#fce0e8",
    accent: "#e6c687",
    motif: "bloom",
  },
  lavenderSky: {
    sky: ["#1f1838", "#3d2d66", "#7a63a8", "#d8ccf2"],
    glow: "#e6c687",
    accent: "#f7c6d4",
    motif: "stars",
  },
  peachHorizon: {
    sky: ["#241831", "#5a324d", "#b56e79", "#fad6bf"],
    glow: "#f5e1b0",
    accent: "#d8ccf2",
    motif: "horizon",
  },
  starlight: {
    sky: ["#18122b", "#2d224b", "#5c4276", "#e6c687"],
    glow: "#fff8f0",
    accent: "#f7c6d4",
    motif: "constellation",
  },
  butterflyMist: {
    sky: ["#23193b", "#453064", "#8a6d9c", "#f7c6d4"],
    glow: "#f5e1b0",
    accent: "#fff8f0",
    motif: "butterfly",
  },
  roseDusk: {
    sky: ["#261731", "#5a2f4e", "#a05a74", "#f7c6d4"],
    glow: "#fad6bf",
    accent: "#e6c687",
    motif: "moon",
  },
  moonClouds: {
    sky: ["#19132c", "#2d214a", "#655084", "#d8ccf2"],
    glow: "#fff8f0",
    accent: "#e6c687",
    motif: "moon",
  },
  creamGold: {
    sky: ["#261c34", "#4f3a55", "#9f7f78", "#f5e1b0"],
    glow: "#fff8f0",
    accent: "#fad6bf",
    motif: "constellation",
  },
  lilacGlow: {
    sky: ["#211738", "#48356b", "#927ab8", "#fce0e8"],
    glow: "#f5e1b0",
    accent: "#d8ccf2",
    motif: "horizon",
  },
  blushStars: {
    sky: ["#231630", "#4f2d52", "#966080", "#f7c6d4"],
    glow: "#f5e1b0",
    accent: "#fff8f0",
    motif: "stars",
  },
  finaleLantern: {
    sky: ["#1e1532", "#3e2853", "#7b4e6f", "#f5d0a9"],
    glow: "#f5e1b0",
    accent: "#f7c6d4",
    motif: "lantern",
  },
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(str = "max") {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function drawSparkle(ctx, x, y, r, color, alpha = 0.9) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.14, y - r * 0.14, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.14, y + r * 0.14, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.14, y + r * 0.14, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.14, y - r * 0.14, x, y - r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawButterfly(ctx, x, y, size, color, angle = -0.2) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.shadowColor = "rgba(245, 225, 176, 0.7)";
  ctx.shadowBlur = size * 0.55;

  // Left & right upper wings
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-size * 0.55, -size * 0.85, -size * 1.15, -size * 0.35, -size * 0.48, size * 0.14);
  ctx.bezierCurveTo(-size * 0.78, size * 0.55, -size * 0.25, size * 0.75, 0, size * 0.18);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(size * 0.55, -size * 0.85, size * 1.15, -size * 0.35, size * 0.48, size * 0.14);
  ctx.bezierCurveTo(size * 0.78, size * 0.55, size * 0.25, size * 0.75, 0, size * 0.18);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export function createPlaceholderArtwork(photo, width = 640, height = 800) {
  const key = `${photo.id}-${width}x${height}`;
  if (artworkCache.has(key)) return artworkCache.get(key);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  const recipe = THEME_RECIPES[photo.theme] || THEME_RECIPES.goldMoon;
  const rand = mulberry32(hashString(photo.id || photo.title));

  // Painterly twilight gradient sky
  const skyGrad = ctx.createLinearGradient(0, 0, width * 0.25, height);
  skyGrad.addColorStop(0, recipe.sky[0]);
  skyGrad.addColorStop(0.38, recipe.sky[1]);
  skyGrad.addColorStop(0.74, recipe.sky[2]);
  skyGrad.addColorStop(1, recipe.sky[3]);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // Soft pastel nebula clouds
  for (let i = 0; i < 6; i += 1) {
    const cx = rand() * width;
    const cy = (0.18 + rand() * 0.68) * height;
    const rad = width * (0.28 + rand() * 0.34);
    const neb = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
    const tint = i % 2 === 0 ? "rgba(247, 198, 212, 0.22)" : "rgba(216, 204, 242, 0.20)";
    neb.addColorStop(0, tint);
    neb.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = neb;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Luminous golden halo & center motif (gives strong visual contrast when sand disperses!)
  const mx = width * (0.42 + (rand() - 0.5) * 0.16);
  const my = height * 0.4;
  const halo = ctx.createRadialGradient(mx, my, width * 0.02, mx, my, width * 0.48);
  halo.addColorStop(0, "rgba(255, 248, 240, 0.68)");
  halo.addColorStop(0.28, "rgba(245, 225, 176, 0.34)");
  halo.addColorStop(0.62, "rgba(247, 198, 212, 0.14)");
  halo.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, width, height);

  if (recipe.motif === "moon") {
    ctx.save();
    ctx.fillStyle = "#FFF8F0";
    ctx.shadowColor = "rgba(245, 225, 176, 0.8)";
    ctx.shadowBlur = width * 0.08;
    ctx.beginPath();
    ctx.arc(mx, my, width * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = recipe.sky[1];
    ctx.beginPath();
    ctx.arc(mx + width * 0.075, my - width * 0.055, width * 0.155, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (recipe.motif === "butterfly") {
    drawButterfly(ctx, mx - width * 0.04, my - height * 0.03, width * 0.15, "#F5E1B0", -0.25);
    drawButterfly(ctx, mx + width * 0.16, my + height * 0.1, width * 0.08, "#FCE0E8", 0.32);
    drawButterfly(ctx, mx - width * 0.18, my + height * 0.14, width * 0.06, "#D8CCF2", -0.45);
  } else if (recipe.motif === "lantern") {
    const drawLantern = (lx, ly, lw, lh) => {
      ctx.save();
      const lg = ctx.createRadialGradient(lx, ly + lh * 0.2, lw * 0.05, lx, ly, lh * 1.4);
      lg.addColorStop(0, "rgba(255, 248, 240, 0.96)");
      lg.addColorStop(0.45, "rgba(230, 198, 135, 0.72)");
      lg.addColorStop(1, "rgba(247, 198, 212, 0)");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly, lh * 1.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#FFF4DD";
      ctx.beginPath();
      ctx.roundRect(lx - lw / 2, ly - lh / 2, lw, lh, lw * 0.32);
      ctx.fill();
      ctx.fillStyle = "rgba(197, 156, 87, 0.7)";
      ctx.fillRect(lx - lw * 0.35, ly + lh * 0.42, lw * 0.7, lh * 0.08);
      ctx.restore();
    };
    drawLantern(mx, my - height * 0.02, width * 0.16, height * 0.17);
    drawLantern(mx - width * 0.22, my + height * 0.14, width * 0.075, height * 0.085);
    drawLantern(mx + width * 0.23, my - height * 0.14, width * 0.06, height * 0.068);
  } else if (recipe.motif === "constellation") {
    const pts = [
      [0.24, 0.32],
      [0.39, 0.22],
      [0.54, 0.34],
      [0.72, 0.26],
      [0.64, 0.48],
      [0.44, 0.52],
    ];
    ctx.save();
    ctx.strokeStyle = "rgba(245, 225, 176, 0.55)";
    ctx.lineWidth = Math.max(1.5, width * 0.004);
    ctx.beginPath();
    pts.forEach(([px, py], idx) => {
      if (idx === 0) ctx.moveTo(px * width, py * height);
      else ctx.lineTo(px * width, py * height);
    });
    ctx.stroke();
    pts.forEach(([px, py]) => {
      drawSparkle(ctx, px * width, py * height, width * 0.036, "#FFF8F0", 0.95);
    });
    ctx.restore();
  } else if (recipe.motif === "bloom") {
    ctx.save();
    ctx.translate(mx, my);
    for (let p = 0; p < 8; p += 1) {
      ctx.rotate((Math.PI * 2) / 8);
      const pg = ctx.createRadialGradient(0, -width * 0.11, 2, 0, -width * 0.11, width * 0.16);
      pg.addColorStop(0, "rgba(255, 248, 240, 0.85)");
      pg.addColorStop(0.65, "rgba(247, 198, 212, 0.48)");
      pg.addColorStop(1, "rgba(216, 204, 242, 0)");
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.ellipse(0, -width * 0.11, width * 0.075, width * 0.145, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#F5E1B0";
    ctx.beginPath();
    ctx.arc(0, 0, width * 0.042, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (recipe.motif === "horizon") {
    // Glowing golden sun-moon dipping behind dreamy silhouette hills
    ctx.save();
    ctx.fillStyle = "#FFF4DE";
    ctx.shadowColor = "rgba(245, 225, 176, 0.75)";
    ctx.shadowBlur = width * 0.07;
    ctx.beginPath();
    ctx.arc(width * 0.5, height * 0.52, width * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = "rgba(42, 28, 60, 0.65)";
    ctx.beginPath();
    ctx.moveTo(0, height * 0.62);
    ctx.bezierCurveTo(width * 0.25, height * 0.5, width * 0.52, height * 0.68, width, height * 0.56);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(28, 20, 44, 0.85)";
    ctx.beginPath();
    ctx.moveTo(0, height * 0.72);
    ctx.bezierCurveTo(width * 0.35, height * 0.62, width * 0.68, height * 0.78, width, height * 0.68);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    drawSparkle(ctx, mx, my, width * 0.16, "#FFF8F0", 0.92);
    drawSparkle(ctx, mx - width * 0.2, my + height * 0.1, width * 0.06, "#F5E1B0", 0.85);
    drawSparkle(ctx, mx + width * 0.22, my - height * 0.09, width * 0.055, "#FCE0E8", 0.85);
  }

  // Golden sand dunes / stardust floor band
  ctx.save();
  const sandGrad = ctx.createLinearGradient(0, height * 0.65, width, height);
  sandGrad.addColorStop(0, "rgba(230, 198, 135, 0.04)");
  sandGrad.addColorStop(0.5, "rgba(245, 225, 176, 0.22)");
  sandGrad.addColorStop(1, "rgba(250, 214, 191, 0.32)");
  ctx.fillStyle = sandGrad;
  ctx.fillRect(0, height * 0.62, width, height * 0.38);
  ctx.restore();

  // Scattered tiny golden sparkles & bokeh dots
  for (let i = 0; i < 65; i += 1) {
    const sx = rand() * width;
    const sy = rand() * height;
    const sr = width * (0.002 + rand() * 0.0085);
    const colors = ["#FFF8F0", "#F5E1B0", "#E6C687", "#F7C6D4", "#D8CCF2"];
    ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
    ctx.globalAlpha = 0.25 + rand() * 0.68;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  for (let i = 0; i < 8; i += 1) {
    const sx = width * (0.1 + rand() * 0.8);
    const sy = height * (0.08 + rand() * 0.68);
    drawSparkle(ctx, sx, sy, width * (0.014 + rand() * 0.02), i % 2 ? "#FFF8F0" : "#F5E1B0", 0.85);
  }

  // Delicate inner champagne-gold frame
  const inset = width * 0.045;
  ctx.strokeStyle = "rgba(245, 225, 176, 0.42)";
  ctx.lineWidth = Math.max(1.5, width * 0.003);
  ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);

  // Subtle editorial label inside placeholder (disappears once user adds real photo!)
  const slotNumber = (photo.date || "01").toUpperCase();
  ctx.save();
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255, 248, 240, 0.94)";
  ctx.shadowColor = "rgba(20, 12, 34, 0.65)";
  ctx.shadowBlur = 14;
  ctx.font = `500 ${Math.round(width * 0.028)}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(slotNumber, width / 2, height * 0.77);

  ctx.font = `italic 500 ${Math.round(width * 0.072)}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(photo.title || "Sweet Memory", width / 2, height * 0.84);

  ctx.shadowBlur = 6;
  ctx.fillStyle = "rgba(245, 225, 176, 0.86)";
  ctx.font = `400 ${Math.round(width * 0.023)}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText("REPLACE WITH PHOTO · TOUCH FOR GOLD SAND", width / 2, height * 0.895);
  ctx.restore();

  artworkCache.set(key, canvas);
  return canvas;
}

/**
 * Loads a photo's real image source if it exists, falling back cleanly
 * to the painterly placeholder artwork canvas so particle sampling always works.
 */
export function resolvePhotoSource(photo) {
  if (imagePromiseCache.has(photo.id)) return imagePromiseCache.get(photo.id);

  const promise = new Promise((resolve) => {
    if (!photo.src) {
      resolve({ element: createPlaceholderArtwork(photo), isPlaceholder: true });
      return;
    }

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";

    img.onload = () => {
      resolve({ element: img, isPlaceholder: false });
    };

    img.onerror = () => {
      resolve({ element: createPlaceholderArtwork(photo), isPlaceholder: true });
    };

    img.src = photo.src;
  });

  imagePromiseCache.set(photo.id, promise);
  return promise;
}
