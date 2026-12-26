/* ==========================================================================
   THREE.JS FINALE EFFECTS — Rising golden lanterns & celebratory stardust burst
   ========================================================================== */

export function createFinaleEffects(THREE, scene, palette, isMobile = false) {
  const count = isMobile ? 110 : 210;
  const positions = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const colorSet = [
    new THREE.Color(palette.goldBright),
    new THREE.Color(palette.blush),
    new THREE.Color(palette.lavender),
    new THREE.Color(palette.peach),
    new THREE.Color(palette.cream),
  ];

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    positions[i3] = 0;
    positions[i3 + 1] = -12;
    positions[i3 + 2] = -6;
    const c = colorSet[Math.floor(Math.random() * colorSet.length)];
    colors[i3] = c.r;
    colors[i3 + 1] = c.g;
    colors[i3 + 2] = c.b;
  }

  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,248,240,1)");
  grad.addColorStop(0.4, "rgba(245,225,176,0.7)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const spriteTex = new THREE.CanvasTexture(canvas);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: isMobile ? 0.56 : 0.48,
    map: spriteTex,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const burstPoints = new THREE.Points(geo, mat);
  scene.add(burstPoints);

  let life = 0;
  let active = false;

  function triggerBurst(originY = 0) {
    const attr = geo.getAttribute("position");
    const arr = attr.array;
    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3;
      const angle = Math.random() * Math.PI * 2;
      const elev = (Math.random() - 0.35) * Math.PI;
      const speed = 2.0 + Math.random() * 5.2;
      arr[i3] = (Math.random() - 0.5) * 1.4;
      arr[i3 + 1] = originY + (Math.random() - 0.5) * 0.8;
      arr[i3 + 2] = -4.5 + (Math.random() - 0.5) * 2.5;

      velocities[i3] = Math.cos(angle) * Math.cos(elev) * speed;
      velocities[i3 + 1] = Math.abs(Math.sin(elev)) * speed + 1.4;
      velocities[i3 + 2] = Math.sin(angle) * Math.cos(elev) * speed * 0.6;
    }
    attr.needsUpdate = true;
    life = 1;
    active = true;
    mat.opacity = 0.95;
  }

  function update(dt) {
    if (!active) return;
    life -= dt * 0.28;
    const attr = geo.getAttribute("position");
    const arr = attr.array;
    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3;
      arr[i3] += velocities[i3] * dt;
      arr[i3 + 1] += velocities[i3 + 1] * dt;
      arr[i3 + 2] += velocities[i3 + 2] * dt;
      velocities[i3] *= 0.985;
      velocities[i3 + 1] = velocities[i3 + 1] * 0.988 - dt * 0.35;
    }
    attr.needsUpdate = true;
    mat.opacity = Math.max(0, life);
    if (life <= 0) {
      active = false;
      mat.opacity = 0;
    }
  }

  function dispose() {
    geo.dispose();
    mat.dispose();
    spriteTex.dispose();
  }

  return { triggerBurst, update, dispose };
}
