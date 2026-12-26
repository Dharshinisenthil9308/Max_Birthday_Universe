/* ==========================================================================
   THREE.JS STARFIELD & PASTEL DUST
   Creates the dreamy champagne-gold starfield, floating golden dust motes,
   and soft pastel lavender/blush/peach nebula sprites.
   ========================================================================== */

function createSoftDiscTexture(THREE, innerHex, outerHex) {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, innerHex);
  grad.addColorStop(0.32, outerHex);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function createStarfield(THREE, scene, palette, isMobile = false) {
  const group = new THREE.Group();
  scene.add(group);

  const starTexture = createSoftDiscTexture(THREE, "rgba(255,248,240,1)", "rgba(245,225,176,0.45)");
  const dustTexture = createSoftDiscTexture(THREE, "rgba(245,225,176,0.95)", "rgba(230,198,135,0.22)");

  // 1. Deep twinkling pastel-gold starfield
  const starCount = isMobile ? 420 : 880;
  const starPos = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  const colorChoices = [
    new THREE.Color(palette.goldBright),
    new THREE.Color(palette.cream),
    new THREE.Color(palette.lavender),
    new THREE.Color(palette.blush),
    new THREE.Color(palette.peach),
  ];

  for (let i = 0; i < starCount; i += 1) {
    const i3 = i * 3;
    starPos[i3] = (Math.random() - 0.5) * 44;
    starPos[i3 + 1] = (Math.random() - 0.5) * 32;
    starPos[i3 + 2] = -Math.random() * 34 - 2;

    const c = colorChoices[Math.floor(Math.random() * colorChoices.length)];
    starColors[i3] = c.r;
    starColors[i3 + 1] = c.g;
    starColors[i3 + 2] = c.b;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute("color", new THREE.BufferAttribute(starColors, 3));

  const starMat = new THREE.PointsMaterial({
    size: isMobile ? 0.24 : 0.22,
    map: starTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });

  const stars = new THREE.Points(starGeo, starMat);
  group.add(stars);

  // 2. Foreground floating champagne-gold dust motes
  const dustCount = isMobile ? 95 : 190;
  const dustPos = new Float32Array(dustCount * 3);
  const dustSeeds = new Float32Array(dustCount);

  for (let i = 0; i < dustCount; i += 1) {
    const i3 = i * 3;
    dustPos[i3] = (Math.random() - 0.5) * 24;
    dustPos[i3 + 1] = (Math.random() - 0.5) * 18;
    dustPos[i3 + 2] = (Math.random() - 0.2) * 14 - 2;
    dustSeeds[i] = Math.random() * Math.PI * 2;
  }

  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));

  const dustMat = new THREE.PointsMaterial({
    size: isMobile ? 0.34 : 0.3,
    color: new THREE.Color(palette.goldBright),
    map: dustTexture,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const dust = new THREE.Points(dustGeo, dustMat);
  group.add(dust);

  return {
    group,
    stars,
    dust,
    update(elapsed, dt, intensity = 1) {
      stars.rotation.y += dt * 0.012 * intensity;
      stars.rotation.x = Math.sin(elapsed * 0.08) * 0.04;
      starMat.opacity = 0.78 + Math.sin(elapsed * 1.1) * 0.14;

      const attr = dustGeo.getAttribute("position");
      const arr = attr.array;
      for (let i = 0; i < dustCount; i += 1) {
        const i3 = i * 3;
        const seed = dustSeeds[i];
        arr[i3 + 1] += dt * (0.14 + (seed % 0.18)) * intensity;
        arr[i3] += Math.sin(elapsed * 0.5 + seed) * dt * 0.08;
        if (arr[i3 + 1] > 10) {
          arr[i3 + 1] = -10;
        }
      }
      attr.needsUpdate = true;
      dustMat.opacity = Math.min(0.95, 0.52 + (intensity - 1) * 0.28);
    },
    dispose() {
      starGeo.dispose();
      starMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      starTexture.dispose();
      dustTexture.dispose();
    },
  };
}
