import * as THREE from 'three';

export const SUN_DIR = new THREE.Vector3(-0.22, 0.17, -1).normalize();
export const ARENA_RADIUS = 17.4;

// deterministic RNG so the courtyard looks the same on every visit
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function std(color, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0.05, ...extra });
}
function add(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  parent.add(m);
  return m;
}
function shadow(m, cast = true, receive = true) {
  m.castShadow = cast; m.receiveShadow = receive; return m;
}

function makeGroundTextures(renderer) {
  const size = 1024;
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d');
  const b = document.createElement('canvas'); b.width = b.height = size;
  const bg = b.getContext('2d');
  g.fillStyle = '#100d10'; g.fillRect(0, 0, size, size);
  bg.fillStyle = '#161616'; bg.fillRect(0, 0, size, size);
  const rnd = mulberry32(1701);
  const rows = 8, rowH = size / rows;
  for (let r = 0; r < rows; r++) {
    let x = -rnd() * 150;
    while (x < size) {
      const w = 105 + rnd() * 115;
      const gap = 5 + rnd() * 3;
      const px = x + gap / 2, py = r * rowH + gap / 2, pw = w - gap, ph = rowH - gap;
      // stone base
      const l = 40 + Math.floor(rnd() * 20);
      const warm = rnd() * 10;
      const grd = g.createLinearGradient(px, py, px + pw * 0.4, py + ph);
      grd.addColorStop(0, `rgb(${l + 12 + warm},${l + 7 + warm * 0.5},${l + 8})`);
      grd.addColorStop(0.5, `rgb(${l + 2 + warm},${l - 2 + warm * 0.5},${l + 1})`);
      grd.addColorStop(1, `rgb(${l - 9},${l - 12},${l - 10})`);
      g.fillStyle = grd;
      roundRect(g, px, py, pw, ph, 5 + rnd() * 5); g.fill();
      // highlight along top-left edge
      g.strokeStyle = 'rgba(255,220,190,0.10)'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(px + 6, py + 2.5); g.lineTo(px + pw - 8, py + 2.5); g.stroke();
      g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(px + 5, py + ph - 2); g.lineTo(px + pw - 5, py + ph - 2); g.stroke();
      // bump tile
      const bl = 150 + Math.floor(rnd() * 55);
      bg.fillStyle = `rgb(${bl},${bl},${bl})`;
      roundRect(bg, px, py, pw, ph, 8); bg.fill();
      // speckle + wear
      for (let i = 0; i < 24; i++) {
        const sx = px + rnd() * pw, sy = py + rnd() * ph;
        g.fillStyle = rnd() > 0.5 ? `rgba(255,235,215,${0.025 + rnd() * 0.05})` : `rgba(0,0,0,${0.05 + rnd() * 0.12})`;
        g.beginPath(); g.arc(sx, sy, 0.6 + rnd() * 2.2, 0, 6.3); g.fill();
        bg.fillStyle = `rgba(${rnd() > 0.5 ? 255 : 0},${rnd() > 0.5 ? 255 : 0},${rnd() > 0.5 ? 255 : 0},0.08)`;
        bg.beginPath(); bg.arc(sx, sy, 1 + rnd() * 3, 0, 6.3); bg.fill();
      }
      // occasional crack
      if (rnd() < 0.32) {
        g.strokeStyle = 'rgba(8,6,8,0.55)'; g.lineWidth = 1 + rnd() * 1.2;
        g.beginPath();
        let cx = px + rnd() * pw, cy = py;
        g.moveTo(cx, cy);
        for (let k = 0; k < 4; k++) { cx += (rnd() - 0.5) * 36; cy += ph / 4; g.lineTo(cx, cy); }
        g.stroke();
      }
      // moss creeping from seams
      if (rnd() < 0.45) {
        const mx = px + rnd() * pw, my = py + rnd() * ph;
        const mg = g.createRadialGradient(mx, my, 1, mx, my, 24 + rnd() * 30);
        mg.addColorStop(0, 'rgba(54,68,30,0.35)'); mg.addColorStop(1, 'rgba(40,55,25,0)');
        g.fillStyle = mg; g.fillRect(mx - 60, my - 60, 120, 120);
      }
      x += w;
    }
  }
  // overall grain
  for (let i = 0; i < 2400; i++) {
    g.fillStyle = `rgba(${rnd() > 0.5 ? 255 : 0},${rnd() > 0.5 ? 220 : 0},${rnd() > 0.5 ? 200 : 0},${0.02 + rnd() * 0.03})`;
    g.fillRect(rnd() * size, rnd() * size, 1 + rnd() * 3, 1 + rnd() * 3);
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const bump = new THREE.CanvasTexture(b);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.anisotropy = map.anisotropy;
  return { map, bump };
}

function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function makeMossTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d'); const rnd = mulberry32(88);
  g.fillStyle = '#1b1714'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) {
    const x = rnd() * 512, y = rnd() * 512, r = 1 + rnd() * 8;
    const p = rnd();
    g.fillStyle = p < 0.4 ? `rgba(42,38,28,${0.15 + rnd() * 0.25})` : p < 0.75 ? `rgba(28,38,22,${0.15 + rnd() * 0.22})` : `rgba(72,46,30,${0.06 + rnd() * 0.14})`;
    g.beginPath(); g.ellipse(x, y, r * 2, r, rnd() * 3, 0, 6.3); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(24, 24);
  return t;
}

function makeBannerTexture(variant = 0) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 1024;
  const g = c.getContext('2d');
  const palettes = [
    ['#8d181b', '#b82b24', '#5f0f14'], ['#1c2238', '#2c3555', '#101424'], ['#7a1418', '#a0211e', '#4d0c10']
  ];
  const chars = ['暁', '武', '魂', '刃', '紅', '誠'];
  const pal = palettes[variant % palettes.length];
  const grd = g.createLinearGradient(0, 0, 512, 0);
  grd.addColorStop(0, pal[2]); grd.addColorStop(0.35, pal[0]); grd.addColorStop(0.6, pal[1]); grd.addColorStop(1, pal[2]);
  g.fillStyle = grd; g.fillRect(0, 0, 512, 1024);
  const rnd = mulberry32(300 + variant * 31);
  for (let i = 0; i < 2400; i++) {
    g.fillStyle = `rgba(${rnd() > 0.5 ? 255 : 0},${rnd() > 0.5 ? 220 : 0},${rnd() > 0.5 ? 200 : 0},${0.015 + rnd() * 0.035})`;
    g.fillRect(rnd() * 512, rnd() * 1024, 1 + rnd() * 3, 12 + rnd() * 60);
  }
  // borders
  g.fillStyle = 'rgba(238,219,188,0.82)'; g.fillRect(18, 0, 7, 1024); g.fillRect(487, 0, 7, 1024);
  g.fillStyle = 'rgba(238,219,188,0.55)'; g.fillRect(33, 0, 2, 1024); g.fillRect(477, 0, 2, 1024);
  g.fillStyle = 'rgba(20,12,14,0.6)'; g.fillRect(0, 0, 512, 30);
  // crest ring
  g.strokeStyle = 'rgba(245,228,200,0.86)'; g.lineWidth = 13;
  g.beginPath(); g.arc(256, 195, 108, 0, 6.3); g.stroke();
  g.strokeStyle = 'rgba(245,228,200,0.4)'; g.lineWidth = 3;
  g.beginPath(); g.arc(256, 195, 128, 0, 6.3); g.stroke();
  // diamond inside crest
  g.save(); g.translate(256, 195); g.rotate(Math.PI / 4);
  g.strokeStyle = 'rgba(245,228,200,0.85)'; g.lineWidth = 8; g.strokeRect(-48, -48, 96, 96);
  g.restore();
  g.fillStyle = 'rgba(245,228,200,0.9)';
  g.beginPath(); g.arc(256, 195, 15, 0, 6.3); g.fill();
  // vertical calligraphy
  const ch = chars[variant % chars.length];
  g.font = '700 290px "Shippori Mincho", "Yu Mincho", serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(8,4,6,0.32)';
  g.fillText(ch, 263, 590);
  g.fillStyle = 'rgba(247,232,207,0.94)';
  g.fillText(ch, 256, 582);
  // brush blotches
  for (let i = 0; i < 12; i++) {
    g.fillStyle = `rgba(15,8,10,${0.05 + rnd() * 0.08})`;
    g.beginPath(); g.ellipse(rnd() * 512, 700 + rnd() * 280, 20 + rnd() * 60, 8 + rnd() * 20, rnd() * 3, 0, 6.3); g.fill();
  }
  g.fillStyle = 'rgba(232,200,150,0.72)'; g.fillRect(60, 932, 392, 4);
  for (let i = 0; i < 14; i++) g.fillRect(80 + i * 26, 944, 6, 40 + rnd() * 30); // fringe
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeGlowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, 'rgba(255,240,215,1)'); grd.addColorStop(0.2, 'rgba(255,190,120,0.8)'); grd.addColorStop(0.55, 'rgba(255,110,50,0.22)'); grd.addColorStop(1, 'rgba(255,80,30,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function makeSky() {
  const geo = new THREE.SphereGeometry(520, 48, 28);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      uSunDir: { value: SUN_DIR.clone() },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_Position.z = gl_Position.w * 0.99999;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform vec3 uSunDir;
      uniform float uTime;
      varying vec3 vDir;
      float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; }
        return v;
      }
      void main() {
        vec3 d = normalize(vDir);
        float h = d.y;
        float az = atan(d.x, -d.z);
        vec3 top = vec3(0.012, 0.016, 0.055);
        vec3 upper = vec3(0.055, 0.028, 0.085);
        vec3 mid = vec3(0.24, 0.05, 0.075);
        vec3 horizon = vec3(0.86, 0.22, 0.075);
        vec3 col = mix(mid, upper, smoothstep(0.03, 0.30, h));
        col = mix(col, top, smoothstep(0.25, 0.8, h));
        col = mix(horizon, col, smoothstep(-0.015, 0.20, h));
        float sd = max(dot(d, uSunDir), 0.0);
        // wide warm halo
        col += vec3(1.0, 0.24, 0.045) * pow(sd, 6.0) * 0.5;
        col += vec3(1.0, 0.38, 0.10) * pow(sd, 26.0) * 0.55;
        col += vec3(1.0, 0.55, 0.22) * pow(sd, 110.0) * 0.9;
        // cloud bands near sun / horizon, stretched horizontally
        float cl = fbm(vec2(az * 2.6 + uTime * 0.004, h * 11.0 - 1.0));
        float cl2 = fbm(vec2(az * 5.0 - uTime * 0.007, h * 23.0 + 4.0));
        float band = smoothstep(0.015, 0.10, h) * (1.0 - smoothstep(0.20, 0.46, h));
        float clouds = smoothstep(0.48, 0.78, cl * 0.72 + cl2 * 0.32) * band;
        vec3 cloudCol = mix(vec3(0.075, 0.04, 0.085), vec3(0.95, 0.30, 0.13), pow(sd, 3.0) * 0.95 + 0.08);
        col = mix(col, cloudCol, clouds * 0.86);
        // sun disc — late, so it burns through
        float disc = smoothstep(0.9961, 0.9971, sd);
        vec3 sun = mix(vec3(1.35, 0.46, 0.14), vec3(2.5, 1.75, 0.95), smoothstep(0.9960, 0.9985, sd));
        col = mix(col, sun, disc);
        // a few stars behind the dusk
        vec2 sp = floor(d.xy * 240.0 + d.z * 60.0);
        float st = step(0.9975, hash(sp));
        col += vec3(0.8, 0.82, 1.0) * st * smoothstep(0.30, 0.72, h) * (0.6 + 0.4 * sin(uTime * 1.3 + hash(sp + 3.0) * 20.0));
        // ground haze below horizon
        col = mix(col, vec3(0.055, 0.02, 0.028), smoothstep(0.0, -0.14, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  return mesh;
}

function makeMaple(seed, scale = 1) {
  const rnd = mulberry32(seed);
  const g = new THREE.Group();
  const bark = std(0x241511, { roughness: 0.95 });
  const H = 4.2 + rnd() * 1.1;
  const trunk = add(g, new THREE.CylinderGeometry(0.24, 0.44, H, 7), bark, 0, H / 2, 0);
  trunk.rotation.z = (rnd() - 0.5) * 0.2;
  const leafMats = [std(0x7a1417, { roughness: 0.92, flatShading: true, emissive: 0x250505, emissiveIntensity: 0.5 }),
    std(0xa8201a, { roughness: 0.9, flatShading: true, emissive: 0x300806, emissiveIntensity: 0.45 }),
    std(0xc93a1e, { roughness: 0.88, flatShading: true, emissive: 0x3a0e05, emissiveIntensity: 0.4 }),
    std(0xdd5a24, { roughness: 0.86, flatShading: true, emissive: 0x3a1205, emissiveIntensity: 0.35 })];
  const branches = 4 + Math.floor(rnd() * 2);
  for (let i = 0; i < branches; i++) {
    const a = (i / branches) * Math.PI * 2 + rnd() * 0.6;
    const len = 2.1 + rnd() * 1.3;
    const tilt = 0.55 + rnd() * 0.4;
    const br = add(g, new THREE.CylinderGeometry(0.09, 0.2, len, 6), bark,
      Math.cos(a) * Math.sin(tilt) * len * 0.42, H - 0.4 + Math.cos(tilt) * len * 0.42, Math.sin(a) * Math.sin(tilt) * len * 0.42);
    br.rotation.set(Math.sin(a) * tilt, 0, -Math.cos(a) * tilt);
    // leaf cluster at end and middle
    for (let k = 0; k < 3; k++) {
      const rr = 1.0 + rnd() * 0.9;
      const geo = new THREE.IcosahedronGeometry(rr, 1);
      const lm = add(g, geo, leafMats[Math.floor(rnd() * leafMats.length)],
        Math.cos(a) * (0.7 + k * 0.85 + rnd() * 0.5), H + 0.2 + k * 0.45 + rnd() * 0.8, Math.sin(a) * (0.7 + k * 0.85 + rnd() * 0.5));
      lm.scale.set(1.15 + rnd() * 0.5, 0.72 + rnd() * 0.35, 1.05 + rnd() * 0.45);
      lm.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
    }
  }
  // crown
  for (let k = 0; k < 4; k++) {
    const lm = add(g, new THREE.IcosahedronGeometry(1.2 + rnd() * 0.8, 1), leafMats[Math.floor(rnd() * leafMats.length)],
      (rnd() - 0.5) * 2.2, H + 1.2 + rnd() * 1.0, (rnd() - 0.5) * 2.2);
    lm.scale.set(1.25, 0.75, 1.15); lm.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
  }
  g.scale.setScalar(scale);
  return g;
}

function makeDeadTree(seed) {
  const rnd = mulberry32(seed);
  const g = new THREE.Group();
  const bark = std(0x120c0d, { roughness: 1 });
  const H = 6 + rnd() * 4;
  const t = add(g, new THREE.CylinderGeometry(0.12, 0.42, H, 6), bark, 0, H / 2, 0);
  t.rotation.z = (rnd() - 0.5) * 0.25;
  for (let i = 0; i < 4; i++) {
    const a = rnd() * 6.28, len = 2 + rnd() * 2.6, tilt = 0.6 + rnd() * 0.5, hy = H * (0.55 + rnd() * 0.38);
    const b = add(g, new THREE.CylinderGeometry(0.045, 0.14, len, 5), bark, Math.cos(a) * Math.sin(tilt) * len * 0.42, hy + Math.cos(tilt) * len * 0.42, Math.sin(a) * Math.sin(tilt) * len * 0.42);
    b.rotation.set(Math.sin(a) * tilt, 0, -Math.cos(a) * tilt);
  }
  return g;
}

function makeBamboo(seed) {
  const rnd = mulberry32(seed);
  const g = new THREE.Group();
  const stalkMat = std(0x27321d, { roughness: 0.72 });
  const leafMat = std(0x1d2d1f, { roughness: 0.9, flatShading: true, side: THREE.DoubleSide });
  for (let i = 0; i < 3; i++) {
    const h = 7 + rnd() * 5;
    const x = (rnd() - 0.5) * 1.5, z = (rnd() - 0.5) * 1.5;
    const st = add(g, new THREE.CylinderGeometry(0.06, 0.09, h, 5), stalkMat, x, h / 2, z);
    st.rotation.z = (rnd() - 0.5) * 0.12; st.rotation.x = (rnd() - 0.5) * 0.1;
    for (let k = 0; k < 5; k++) {
      add(g, new THREE.CylinderGeometry(0.1, 0.1, 0.05, 6), std(0x3a4028, { roughness: 0.8 }), x + (st.rotation.z * -1) * k, 1.3 + k * 1.35 * (h / 8), z);
    }
    for (let k = 0; k < 4; k++) {
      const lf = add(g, new THREE.ConeGeometry(0.26, 1.4, 4, 1, true), leafMat, x + (rnd() - 0.5) * 1.1, h * 0.72 + rnd() * h * 0.3, z + (rnd() - 0.5) * 1.1);
      lf.rotation.set(rnd() * 2.2, rnd() * 3, rnd() * 2.2);
    }
  }
  return g;
}

function makeStoneLantern() {
  const g = new THREE.Group();
  const stone = std(0x484246, { roughness: 0.93 });
  const dark = std(0x252125, { roughness: 0.95 });
  add(g, new THREE.CylinderGeometry(0.48, 0.62, 0.26, 8), dark, 0, 0.13, 0);
  add(g, new THREE.CylinderGeometry(0.34, 0.44, 0.18, 8), stone, 0, 0.35, 0);
  add(g, new THREE.CylinderGeometry(0.16, 0.22, 1.45, 8), stone, 0, 1.15, 0);
  add(g, new THREE.CylinderGeometry(0.4, 0.24, 0.16, 8), stone, 0, 1.94, 0);
  add(g, new THREE.BoxGeometry(0.74, 0.1, 0.74), dark, 0, 2.03, 0);
  const glowMat = new THREE.MeshStandardMaterial({ color: 0xffc078, emissive: 0xff7d2c, emissiveIntensity: 2.4, roughness: 0.6 });
  add(g, new THREE.BoxGeometry(0.48, 0.48, 0.48), glowMat, 0, 2.34, 0);
  // lattice bars
  for (const [x, z] of [[0.255, 0], [-0.255, 0], [0, 0.255], [0, -0.255]]) {
    const isX = x !== 0;
    add(g, new THREE.BoxGeometry(isX ? 0.035 : 0.56, 0.56, isX ? 0.56 : 0.035), dark, x, 2.34, z).castShadow = false;
    add(g, new THREE.BoxGeometry(isX ? 0.045 : 0.6, 0.06, isX ? 0.6 : 0.045), dark, x, 2.34, z).castShadow = false;
    add(g, new THREE.BoxGeometry(isX ? 0.045 : 0.6, 0.06, isX ? 0.6 : 0.045), dark, x, 2.12, z).castShadow = false;
    add(g, new THREE.BoxGeometry(isX ? 0.045 : 0.6, 0.06, isX ? 0.6 : 0.045), dark, x, 2.56, z).castShadow = false;
  }
  add(g, new THREE.BoxGeometry(0.92, 0.09, 0.92), dark, 0, 2.64, 0);
  const roof = add(g, new THREE.ConeGeometry(0.72, 0.42, 4), stone, 0, 2.89, 0, 0, Math.PI / 4, 0);
  roof.castShadow = true;
  add(g, new THREE.SphereGeometry(0.1, 8, 6), stone, 0, 3.17, 0);
  add(g, new THREE.ConeGeometry(0.07, 0.22, 6), stone, 0, 3.32, 0);
  return g;
}

function makeBrazier() {
  const g = new THREE.Group();
  const iron = std(0x1c1718, { roughness: 0.55, metalness: 0.75 });
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * Math.PI * 2 + 0.4;
    const leg = add(g, new THREE.CylinderGeometry(0.045, 0.07, 1.5, 6), iron, Math.cos(a) * 0.36, 0.72, Math.sin(a) * 0.36);
    leg.rotation.set(Math.sin(a) * 0.26, 0, -Math.cos(a) * 0.26);
  }
  add(g, new THREE.TorusGeometry(0.38, 0.035, 6, 16), iron, 0, 0.72, 0, Math.PI / 2, 0, 0);
  add(g, new THREE.CylinderGeometry(0.6, 0.32, 0.36, 12, 1, true), std(0x2a2122, { roughness: 0.5, metalness: 0.7, side: THREE.DoubleSide }), 0, 1.48, 0);
  add(g, new THREE.TorusGeometry(0.6, 0.045, 8, 22), iron, 0, 1.66, 0, Math.PI / 2, 0, 0);
  const coalMat = new THREE.MeshStandardMaterial({ color: 0xff7b2e, emissive: 0xff4a10, emissiveIntensity: 3.2, roughness: 0.6 });
  for (let i = 0; i < 7; i++) {
    const a = i * 1.7, r = 0.22 + (i % 3) * 0.09;
    const coal = add(g, new THREE.DodecahedronGeometry(0.13 + (i % 2) * 0.04, 0), coalMat, Math.cos(a) * r, 1.64, Math.sin(a) * r);
    coal.rotation.set(i, i * 2, 0);
  }
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xff7a25, transparent: true, opacity: 0.62, blending: THREE.AdditiveBlending, depthWrite: false });
  const flameMat2 = new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
  const flames = [];
  for (let i = 0; i < 3; i++) {
    const f = add(g, new THREE.ConeGeometry(0.34 - i * 0.06, 1.15 - i * 0.18, 6, 1, true), i === 0 ? flameMat : flameMat2, (i - 1) * 0.17, 2.15, (i % 2 - 0.5) * 0.12);
    f.renderOrder = 7;
    flames.push(f);
  }
  g.userData.flames = flames;
  return g;
}

function makePagoda() {
  const g = new THREE.Group();
  const stone = std(0x2a262b, { roughness: 0.9 });
  const bodyMat = std(0x35161a, { roughness: 0.82 });
  const roofMat = std(0x12121a, { roughness: 0.65, metalness: 0.25 });
  const gold = std(0xb78842, { roughness: 0.32, metalness: 0.85, emissive: 0x4a2a08, emissiveIntensity: 0.5 });
  const windowMat = new THREE.MeshStandardMaterial({ color: 0xffb866, emissive: 0xff8a2e, emissiveIntensity: 2.8, roughness: 0.6 });
  add(g, new THREE.BoxGeometry(9.2, 1.4, 9.2), stone, 0, 0.7, 0);
  add(g, new THREE.BoxGeometry(7.6, 0.5, 7.6), stone, 0, 1.55, 0);
  let y = 1.8;
  let w = 6.1;
  for (let i = 0; i < 5; i++) {
    const h = 2.45 - i * 0.12;
    shadow(add(g, new THREE.BoxGeometry(w, h, w), bodyMat, 0, y + h / 2, 0), false, false);
    // corner pillars
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      add(g, new THREE.BoxGeometry(0.34, h, 0.34), std(0x751a1b, { roughness: 0.7 }), sx * (w / 2 - 0.12), y + h / 2, sz * (w / 2 - 0.12));
    }
    // glowing windows front + sides
    const wn = i === 0 ? 3 : 2;
    for (let k = 0; k < wn; k++) {
      const x = (k - (wn - 1) / 2) * (w / (wn + 0.4));
      add(g, new THREE.PlaneGeometry(0.62, 1.05), windowMat, x, y + h * 0.52, w / 2 + 0.012).castShadow = false;
      add(g, new THREE.PlaneGeometry(0.62, 1.05), windowMat, w / 2 + 0.012, y + h * 0.52, x, 0, Math.PI / 2, 0).castShadow = false;
      add(g, new THREE.PlaneGeometry(0.62, 1.05), windowMat, -w / 2 - 0.012, y + h * 0.52, x, 0, -Math.PI / 2, 0).castShadow = false;
    }
    // balcony rail
    add(g, new THREE.BoxGeometry(w + 1.0, 0.14, w + 1.0), std(0x241317, { roughness: 0.8 }), 0, y - 0.02, 0);
    // sweeping roof: flattened 4-sided cone + wide eave
    const roofR = (w + 1.9) * 0.72;
    shadow(add(g, new THREE.ConeGeometry(roofR, 1.15, 4, 1), roofMat, 0, y + h + 0.48, 0, 0, Math.PI / 4, 0), false, false);
    add(g, new THREE.ConeGeometry(roofR * 0.86, 0.25, 4, 1), std(0x2a1114, { roughness: 0.7 }), 0, y + h - 0.03, 0, 0, Math.PI / 4, 0);
    y += h + 0.7;
    w *= 0.815;
  }
  // finial spire
  add(g, new THREE.CylinderGeometry(0.07, 0.11, 4.4, 8), gold, 0, y + 1.8, 0);
  for (let k = 0; k < 5; k++) add(g, new THREE.TorusGeometry(0.3 - k * 0.04, 0.055, 6, 14), gold, 0, y + 0.9 + k * 0.55, 0, Math.PI / 2, 0, 0);
  add(g, new THREE.SphereGeometry(0.22, 10, 8), gold, 0, y + 4.1, 0);
  return g;
}

function makeTorii() {
  const g = new THREE.Group();
  const red = std(0x9f201b, { roughness: 0.62, metalness: 0.08, emissive: 0x230404, emissiveIntensity: 0.5 });
  const black = std(0x110d0f, { roughness: 0.55, metalness: 0.2 });
  const gold = std(0xc49a52, { roughness: 0.3, metalness: 0.85, emissive: 0x42260a, emissiveIntensity: 0.5 });
  // pillar bases
  for (const sx of [-1, 1]) {
    add(g, new THREE.CylinderGeometry(0.62, 0.7, 0.5, 12), black, sx * 4.2, 0.25, 0);
    const p = add(g, new THREE.CylinderGeometry(0.3, 0.42, 10.2, 14), red, sx * 4.2, 5.5, 0);
    p.rotation.z = sx * 0.022;
    shadow(p);
    add(g, new THREE.CylinderGeometry(0.44, 0.44, 0.55, 14), black, sx * 4.2, 0.62, 0);
    add(g, new THREE.CylinderGeometry(0.42, 0.42, 0.45, 14), black, sx * 4.28, 10.3, 0);
  }
  // nuki (lower crossbeam)
  shadow(add(g, new THREE.BoxGeometry(10.6, 0.42, 0.46), red, 0, 8.0, 0));
  add(g, new THREE.BoxGeometry(0.55, 0.95, 0.5), red, 0, 8.58, 0);
  add(g, new THREE.BoxGeometry(0.7, 0.86, 0.14), black, 0, 8.6, 0.3);
  add(g, new THREE.BoxGeometry(0.42, 0.58, 0.06), gold, 0, 8.6, 0.39);
  // shimaki + kasagi (top lintels with upturned tips)
  shadow(add(g, new THREE.BoxGeometry(11.9, 0.38, 0.72), red, 0, 10.62, 0));
  shadow(add(g, new THREE.BoxGeometry(12.8, 0.34, 0.95), black, 0, 11.02, 0));
  for (const sx of [-1, 1]) {
    const tipA = add(g, new THREE.BoxGeometry(2.1, 0.32, 0.95), black, sx * 7.0, 11.14, 0, 0, 0, sx * 0.16);
    tipA.castShadow = true;
    add(g, new THREE.BoxGeometry(2.0, 0.32, 0.72), red, sx * 6.55, 10.69, 0, 0, 0, sx * 0.11);
    add(g, new THREE.CylinderGeometry(0.12, 0.12, 1.2, 8), black, sx * 4.2, 10.75, 0.3, Math.PI / 2, 0, 0);
  }
  // shimenawa rope + shide paper streamers
  const ropeMat = std(0xa38b64, { roughness: 0.95 });
  const rope = add(g, new THREE.CylinderGeometry(0.13, 0.13, 7.1, 8), ropeMat, 0, 7.42, 0.25, 0, 0, Math.PI / 2);
  rope.rotation.z = Math.PI / 2; rope.position.y = 7.42;
  const paperMat = new THREE.MeshStandardMaterial({ color: 0xf2e3ca, roughness: 0.9, emissive: 0x4a3624, emissiveIntensity: 0.4, side: THREE.DoubleSide });
  for (const x of [-2.4, -1.2, 0, 1.2, 2.4]) {
    const p1 = add(g, new THREE.PlaneGeometry(0.3, 0.52), paperMat, x, 7.0, 0.3); p1.rotation.z = 0.2;
    const p2 = add(g, new THREE.PlaneGeometry(0.3, 0.52), paperMat, x + 0.12, 6.62, 0.3); p2.rotation.z = -0.2;
    const p3 = add(g, new THREE.PlaneGeometry(0.3, 0.46), paperMat, x, 6.28, 0.3); p3.rotation.z = 0.2;
  }
  // hanging paper lanterns
  for (const sx of [-1, 1]) {
    add(g, new THREE.CylinderGeometry(0.025, 0.025, 0.8, 5), black, sx * 2.75, 7.6, 0.4);
    const lantMat = new THREE.MeshStandardMaterial({ color: 0xffc887, emissive: 0xff8a36, emissiveIntensity: 2.6, roughness: 0.6 });
    const lant = add(g, new THREE.CylinderGeometry(0.3, 0.3, 0.72, 10), lantMat, sx * 2.75, 6.86, 0.4);
    add(g, new THREE.CylinderGeometry(0.33, 0.33, 0.09, 10), black, sx * 2.75, 7.22, 0.4);
    add(g, new THREE.CylinderGeometry(0.33, 0.33, 0.09, 10), black, sx * 2.75, 6.5, 0.4);
    lant.castShadow = false;
  }
  return g;
}

function makeRocks(seed) {
  const rnd = mulberry32(seed); const g = new THREE.Group();
  const mat = std(0x3d383a, { roughness: 0.96, flatShading: true });
  const mossMat = std(0x3a4a2a, { roughness: 1, flatShading: true });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + rnd() * 0.2;
    const r = 22.8 + rnd() * 2.2;
    const s = 0.5 + rnd() * 1.3;
    const rock = add(g, new THREE.DodecahedronGeometry(s, 0), rnd() < 0.3 ? mossMat : mat, Math.cos(a) * r, -0.45 + s * 0.35, Math.sin(a) * r, rnd() * 3, rnd() * 3, rnd() * 3);
    rock.scale.set(1.2 + rnd(), 0.65 + rnd() * 0.4, 1 + rnd() * 0.5);
    rock.castShadow = false; rock.receiveShadow = true;
  }
  return g;
}

export class World {
  constructor(scene, renderer, quality = 'high') {
    this.scene = scene;
    this.renderer = renderer;
    this.quality = quality;
    this.low = quality === 'low';
    this.root = new THREE.Group();
    scene.add(this.root);
    this.cloths = [];
    this.flames = [];
    this.flickerLights = [];
    this.firePositions = [new THREE.Vector3(-11.5, 1.8, -16.0), new THREE.Vector3(12.0, 1.8, -15.5), new THREE.Vector3(-16.4, 1.8, 8.4), new THREE.Vector3(16.2, 1.8, 9.2)];
    this.glowTexture = makeGlowTexture();
    this._lighting();
    this._sky();
    this._ground();
    this._toriiAndPagoda();
    this._props();
    this._flora();
    this._clothSetup();
  }

  _lighting() {
    const scene = this.scene;
    scene.fog = new THREE.FogExp2(0x2a121a, 0.0105);
    const hemi = new THREE.HemisphereLight(0x6f7fc4, 0x3a1712, 0.85);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xff8145, 3.6);
    sun.position.copy(SUN_DIR).multiplyScalar(85);
    sun.target.position.set(0, 0, -3);
    sun.castShadow = true;
    sun.shadow.mapSize.set(this.low ? 1024 : 2048, this.low ? 1024 : 2048);
    const sc = sun.shadow.camera;
    sc.left = -24; sc.right = 24; sc.top = 24; sc.bottom = -24; sc.near = 20; sc.far = 170;
    sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.045;
    scene.add(sun); scene.add(sun.target);
    this.sun = sun;
    const fill = new THREE.DirectionalLight(0x6d82d8, 1.15);
    fill.position.set(14, 16, 24);
    scene.add(fill);
    const warmBounce = new THREE.DirectionalLight(0xff5c2a, 0.55);
    warmBounce.position.set(-20, 4, 14);
    scene.add(warmBounce);
  }

  _sky() {
    this.sky = makeSky();
    this.scene.add(this.sky);
  }

  _ground() {
    const R = 21.2;
    const { map, bump } = makeGroundTextures(this.renderer);
    map.repeat.set(4.6, 4.6); bump.repeat.set(4.6, 4.6);
    const arenaMat = new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 0.55, roughness: 0.78, metalness: 0.08, color: 0xa8a0a0 });
    const circle = new THREE.Mesh(new THREE.CircleGeometry(R, 96), arenaMat);
    circle.rotation.x = -Math.PI / 2;
    circle.receiveShadow = true;
    this.root.add(circle);
    // slab rim / cliff side
    const sideMat = std(0x211b1e, { roughness: 0.95 });
    const side = add(this.root, new THREE.CylinderGeometry(R, R + 0.35, 0.6, 96, 1, true), sideMat, 0, -0.3, 0);
    side.receiveShadow = true;
    // outer earth
    const moss = makeMossTexture();
    const outer = add(this.root, new THREE.PlaneGeometry(700, 700), new THREE.MeshStandardMaterial({ map: moss, roughness: 1, metalness: 0, color: 0x9a9088 }), 0, -0.52, 0, -Math.PI / 2, 0, 0);
    outer.receiveShadow = true;
    // rim coping stones
    const rimMat = std(0x3a3336, { roughness: 0.9 });
    for (let i = 0; i < 48; i++) {
      const a = i / 48 * Math.PI * 2;
      const m = add(this.root, new THREE.BoxGeometry(2.68, 0.16, 0.62), rimMat, Math.cos(a) * (R - 0.24), 0.035, Math.sin(a) * (R - 0.24), 0, -a + Math.PI / 2, 0);
      m.receiveShadow = true;
    }
    // inlaid bronze rings & radial spokes
    const bronze = std(0x8a6a3c, { roughness: 0.42, metalness: 0.82, emissive: 0x1e1104, emissiveIntensity: 0.6 });
    const ring = (ri, ro) => {
      const m = add(this.root, new THREE.RingGeometry(ri, ro, 120), bronze, 0, 0.014, 0, -Math.PI / 2, 0, 0);
      m.receiveShadow = true; return m;
    };
    ring(7.55, 7.67); ring(4.72, 4.82); ring(1.5, 1.62);
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2;
      const spoke = add(this.root, new THREE.BoxGeometry(0.055, 0.012, 2.72), bronze, Math.cos(a) * 6.14, 0.013, Math.sin(a) * 6.14, 0, -a, 0);
      spoke.receiveShadow = true;
    }
    // center medallion inlay
    const med = add(this.root, new THREE.RingGeometry(0.74, 0.84, 10), bronze, 0, 0.014, 0, -Math.PI / 2, 0, 0);
    med.receiveShadow = true;
  }

  _toriiAndPagoda() {
    const torii = makeTorii();
    torii.position.set(0, -0.5, -25.2);
    this.root.add(torii);
    // broad stone steps before the gate
    const stepMat = std(0x353033, { roughness: 0.92 });
    for (let i = 0; i < 3; i++) {
      add(this.root, new THREE.BoxGeometry(9.8 - i * 0.7, 0.22, 1.2), stepMat, 0, -0.46 + i * 0.12, -22.8 - i * 0.75).receiveShadow = true;
    }
    // gate lantern glow
    for (const sx of [-1, 1]) {
      const l = new THREE.PointLight(0xff9a4f, 55, 17, 2);
      l.position.set(sx * 2.75, 5.9, -24.8);
      this.scene.add(l);
      this.flickerLights.push({ light: l, base: 55, phase: sx * 2.3, amp: 0.12 });
    }
    const pagoda = makePagoda();
    pagoda.position.set(24.5, -0.5, -31.5);
    pagoda.rotation.y = 0.12;
    this.root.add(pagoda);
    this.pagoda = pagoda;

    // hills / mountains far away
    const rnd = mulberry32(404);
    const mountMat1 = std(0x1a111c, { roughness: 1, flatShading: true });
    const mountMat2 = std(0x26141c, { roughness: 1, flatShading: true });
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * Math.PI * 2 + rnd() * 0.12;
      const dist = 95 + rnd() * 55;
      const h = 25 + rnd() * 34;
      const r = 28 + rnd() * 22;
      // keep low gap in front of the sun & torii for a dramatic horizon
      const low = Math.abs(((a + Math.PI) % (Math.PI * 2)) - Math.PI) < 0.25 ? 0.5 : 1;
      const m = add(this.root, new THREE.ConeGeometry(r, h * low, 5 + Math.floor(rnd() * 3), 1), rnd() > 0.5 ? mountMat1 : mountMat2, Math.cos(a) * dist, -1 + h * low * 0.5, Math.sin(a) * dist, 0, rnd() * 3, 0);
      m.receiveShadow = false; m.castShadow = false;
    }
  }

  _props() {
    // stone lanterns
    const lanternPositions = [[-14.1, 14.8, 1], [14.2, 14.3, 1], [-19.2, -3.8, 1], [19.4, -3.2, 1], [-13.7, -13.6, 0], [13.5, -13.4, 0]];
    for (const [x, z, lit] of lanternPositions) {
      const l = makeStoneLantern();
      l.position.set(x, -0.32, z);
      l.rotation.y = Math.atan2(x, z) + Math.PI;
      l.scale.setScalar(1.12);
      l.traverse(o => { if (o.isMesh && o.geometry.type === 'ConeGeometry') o.castShadow = true; });
      this.root.add(l);
      if (lit) {
        const p = new THREE.PointLight(0xff9f58, 30, 12, 2);
        p.position.set(x * 0.98, 2.25, z * 0.98);
        this.scene.add(p);
        this.flickerLights.push({ light: p, base: 30, phase: x + z, amp: 0.08 });
      }
    }
    // braziers (firePositions match these)
    const bp = [[-11.5, -16.0], [12.0, -15.5], [-16.4, 8.4], [16.2, 9.2]];
    bp.forEach(([x, z], i) => {
      const b = makeBrazier();
      b.position.set(x, -0.45, z);
      b.scale.setScalar(1.2);
      b.rotation.y = i * 1.3;
      this.root.add(b);
      b.userData.flames.forEach((f, j) => this.flames.push({ mesh: f, phase: i * 2.1 + j * 1.7, base: f.scale.clone() }));
      if (i < 2) {
        const p = new THREE.PointLight(0xff7b2e, 62, 18, 2);
        p.position.set(x, 2.2, z);
        this.scene.add(p);
        this.flickerLights.push({ light: p, base: 62, phase: i * 2.9, amp: 0.2, fire: true });
      }
    });
    // rocks
    this.root.add(makeRocks(712));
    // glow sprites around flames
    const spriteMat = new THREE.SpriteMaterial({ map: this.glowTexture, color: 0xffa25a, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false });
    for (const [x, z] of bp) {
      const s = new THREE.Sprite(spriteMat.clone());
      s.position.set(x, 2.5, z); s.scale.set(5.6, 5.6, 1); this.root.add(s);
      this.flickerLights.push({ sprite: s, base: 0.62, phase: x * z, amp: 0.18 });
    }
    // banners
    const bannerAngles = [-2.42, -1.98, -0.66, -0.34, 0.62, 0.9];
    bannerAngles.forEach((a, i) => {
      const r = 20.2;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      // keep banners out of the torii approach
      this._banner(new THREE.Vector3(x, -0.32, z), a, i);
    });
  }

  _banner(pos, angle, variant) {
    const g = new THREE.Group();
    g.position.copy(pos);
    g.rotation.y = -angle + Math.PI / 2;
    const wood = std(0x2a1a15, { roughness: 0.9 });
    const pole = add(g, new THREE.CylinderGeometry(0.07, 0.1, 5.8, 7), wood, 0, 2.9, 0); shadow(pole);
    add(g, new THREE.SphereGeometry(0.13, 8, 6), std(0xb58b4d, { roughness: 0.4, metalness: 0.7 }), 0, 5.86, 0);
    add(g, new THREE.CylinderGeometry(0.045, 0.045, 1.85, 6), wood, 0.82, 5.35, 0, 0, 0, Math.PI / 2);
    add(g, new THREE.CylinderGeometry(0.06, 0.1, 0.55, 7), std(0x353033, { roughness: 0.95 }), 0, 0.27, 0);
    const tex = makeBannerTexture(variant);
    tex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    const w = 1.28, h = 3.35;
    const geo = new THREE.PlaneGeometry(w, h, 6, 14);
    geo.translate(0, -h / 2, 0);
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, metalness: 0, side: THREE.DoubleSide });
    const cloth = new THREE.Mesh(geo, mat);
    cloth.position.set(0.2, 5.3, 0.03);
    cloth.castShadow = true;
    g.add(cloth);
    add(g, new THREE.CylinderGeometry(0.035, 0.035, w + 0.12, 6), std(0xd4b37a, { roughness: 0.6 }), 0.2, 5.32, 0.04, 0, 0, Math.PI / 2);
    this.root.add(g);
    this.cloths.push({ mesh: cloth, base: geo.attributes.position.array.slice(), h, phase: variant * 1.9, amp: 0.23 + (variant % 3) * 0.035 });
  }

  _flora() {
    const maples = [[16.8, -17.0, 1.22, 11], [-17.6, -12.6, 1.16, 23], [22.4, 5.6, 1.28, 37], [-21.8, 8.6, 1.2, 51], [-1.5, -33.0, 1.12, 64], [31.5, 2.0, 1.22, 78]];
    for (const [x, z, s, seed] of maples) {
      const m = makeMaple(seed, s);
      m.position.set(x, -0.54, z);
      m.rotation.y = seed * 0.37;
      this.root.add(m);
    }
    // bamboo groves and skeletal trees around the perimeter
    const rnd = mulberry32(990);
    for (let i = 0; i < 12; i++) {
      const a = -2.75 + i * 0.17 + (rnd() - 0.5) * 0.1;
      const r = 30 + rnd() * 7;
      const g = makeBamboo(100 + i * 13);
      g.position.set(Math.cos(a) * r, -0.55, Math.sin(a) * r);
      g.rotation.y = rnd() * 3;
      g.scale.setScalar(1 + rnd() * 0.35);
      this.root.add(g);
    }
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + rnd() * 0.25;
      if (Math.abs(((a + Math.PI) % (Math.PI * 2)) - Math.PI) < 0.3) continue;
      const r = 33 + rnd() * 16;
      const t = makeDeadTree(300 + i * 7);
      t.position.set(Math.cos(a) * r, -0.55, Math.sin(a) * r);
      t.rotation.y = rnd() * 6;
      t.scale.setScalar(0.85 + rnd() * 0.5);
      this.root.add(t);
    }
    // fallen leaves scattered across the flagstones
    const leafGeo = new THREE.PlaneGeometry(0.17, 0.1);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, side: THREE.DoubleSide });
    const count = this.low ? 110 : 240;
    const inst = new THREE.InstancedMesh(leafGeo, leafMat, count);
    const dummy = new THREE.Object3D();
    const colors = [0x8d2018, 0xbb3a1c, 0xd96022, 0xa62619, 0x6e1717, 0xe28632];
    const rl = mulberry32(551);
    const col = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const a = rl() * Math.PI * 2, r = 2.2 + Math.sqrt(rl()) * 19;
      dummy.position.set(Math.cos(a) * r, 0.018 + rl() * 0.006, Math.sin(a) * r);
      dummy.rotation.set(-Math.PI / 2 + (rl() - 0.5) * 0.25, 0, rl() * Math.PI * 2);
      const s = 0.65 + rl() * 1.0;
      dummy.scale.set(s, s * (0.7 + rl() * 0.5), s);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
      col.set(colors[Math.floor(rl() * colors.length)]);
      inst.setColorAt(i, col);
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.receiveShadow = true;
    this.root.add(inst);
  }

  _clothSetup() {}

  update(dt, time, playerPos) {
    this.sky.material.uniforms.uTime.value = time;
    for (const c of this.cloths) {
      const pos = c.mesh.geometry.attributes.position;
      const arr = pos.array, base = c.base;
      for (let i = 0; i < arr.length; i += 3) {
        const bx = base[i], by = base[i + 1];
        const w = Math.min(1, -by / c.h);
        const wave = Math.sin(by * 2.1 + time * 2.8 + c.phase) * 0.6 + Math.sin(by * 4.3 - time * 1.7 + c.phase * 1.7) * 0.24;
        arr[i + 2] = bx * 0.22 + (wave * w + Math.sin(time * 1.1 + c.phase + bx * 1.8) * 0.35 * w) * c.amp;
        arr[i] = bx + Math.sin(by * 1.3 + time * 1.7 + c.phase) * 0.18 * w;
      }
      pos.needsUpdate = true;
      c.mesh.geometry.computeVertexNormals();
    }
    for (const f of this.flames) {
      const s = 1 + Math.sin(time * 10 + f.phase) * 0.18 + Math.sin(time * 23 + f.phase * 2.0) * 0.08;
      f.mesh.scale.set(f.base.x * (1.05 - s * 0.08), f.base.y * s, f.base.z * (1.05 - s * 0.08));
      f.mesh.rotation.y = time * 1.3 + f.phase;
      f.mesh.position.x += Math.sin(time * 7.0 + f.phase) * 0.0012;
    }
    for (const l of this.flickerLights) {
      const n = Math.sin(time * (l.fire ? 9.5 : 5.2) + l.phase) * 0.6 + Math.sin(time * (l.fire ? 21 : 11) + l.phase * 2.1) * 0.4;
      if (l.light) {
        const g = Math.exp(-((playerPos.x - l.light.position.x) ** 2 + (playerPos.z - l.light.position.z) ** 2) / 500);
        l.light.intensity = l.base * (1 + n * l.amp) * (0.45 + 0.55 * g);
      }
      if (l.sprite) l.sprite.material.opacity = l.base + n * l.amp;
    }
    // keep the sky centred on the camera region
    if (playerPos) this.sky.position.set(playerPos.x, 0, playerPos.z);
  }
}
