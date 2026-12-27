import * as THREE from 'three';

const _c = new THREE.Color();
const _v = new THREE.Vector3();

const PARTICLE_VERT = /* glsl */ `
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aAlpha;
  uniform float uScale;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp(aSize * uScale / max(0.35, -mv.z), 1.0, 150.0);
    vColor = aColor;
    vAlpha = aAlpha;
  }
`;

const PARTICLE_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  uniform float uAdditive;
  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float d = length(p);
    float soft = smoothstep(0.5, 0.04, d);
    float core = smoothstep(0.18, 0.0, d);
    float a = soft * vAlpha;
    vec3 col = vColor * (1.0 + core * 1.6 * uAdditive);
    gl_FragColor = vec4(col, a);
    if (gl_FragColor.a < 0.005) discard;
  }
`;

export class ParticleSystem {
  constructor(scene, max = 600, additive = true) {
    this.max = max;
    this.cursor = 0;
    this.additive = additive;
    this.parts = [];
    for (let i = 0; i < max; i++) {
      this.parts.push({ active: false, x: 0, y: -50, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1, s0: 0.1, s1: 0.1, r: 1, g: 1, b: 1, gravity: 0, drag: 0, alpha: 1 });
    }
    this.geometry = new THREE.BufferGeometry();
    this.positions = new Float32Array(max * 3);
    this.colors = new Float32Array(max * 3);
    this.sizes = new Float32Array(max);
    this.alphas = new Float32Array(max);
    for (let i = 0; i < max; i++) this.positions[i * 3 + 1] = -100;
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3).setUsage(THREE.DynamicDrawUsage));
    this.geometry.setAttribute('aColor', new THREE.BufferAttribute(this.colors, 3).setUsage(THREE.DynamicDrawUsage));
    this.geometry.setAttribute('aSize', new THREE.BufferAttribute(this.sizes, 1).setUsage(THREE.DynamicDrawUsage));
    this.geometry.setAttribute('aAlpha', new THREE.BufferAttribute(this.alphas, 1).setUsage(THREE.DynamicDrawUsage));
    this.material = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERT,
      fragmentShader: PARTICLE_FRAG,
      uniforms: { uScale: { value: 700 }, uAdditive: { value: additive ? 1 : 0 } },
      transparent: true,
      depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
    this.points.renderOrder = additive ? 8 : 7;
    scene.add(this.points);
  }

  setScale(s) { this.material.uniforms.uScale.value = s; }

  spawn(o) {
    const p = this.parts[this.cursor];
    this.cursor = (this.cursor + 1) % this.max;
    p.active = true;
    p.x = o.x; p.y = o.y; p.z = o.z;
    p.vx = o.vx || 0; p.vy = o.vy || 0; p.vz = o.vz || 0;
    p.life = 0; p.maxLife = o.life || 0.5;
    p.s0 = o.s0 ?? 0.15; p.s1 = o.s1 ?? p.s0;
    _c.set(o.color ?? 0xffffff);
    p.r = _c.r; p.g = _c.g; p.b = _c.b;
    p.gravity = o.gravity ?? 0; p.drag = o.drag ?? 0;
    p.alpha = o.alpha ?? 1;
  }

  update(dt) {
    const pos = this.positions, col = this.colors, siz = this.sizes, alp = this.alphas;
    for (let i = 0; i < this.max; i++) {
      const p = this.parts[i];
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        alp[i] = 0;
        pos[i * 3 + 1] = -100;
        continue;
      }
      const k = p.life / p.maxLife;
      if (p.drag > 0) {
        const d = Math.exp(-p.drag * dt);
        p.vx *= d; p.vy *= d; p.vz *= d;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const i3 = i * 3;
      pos[i3] = p.x; pos[i3 + 1] = p.y; pos[i3 + 2] = p.z;
      col[i3] = p.r; col[i3 + 1] = p.g; col[i3 + 2] = p.b;
      siz[i] = p.s0 + (p.s1 - p.s0) * k;
      // quick fade in, long fade out
      const a = Math.min(1, k * 10) * Math.pow(1 - k, 1.35) * p.alpha;
      alp[i] = a;
    }
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.aColor.needsUpdate = true;
    this.geometry.attributes.aSize.needsUpdate = true;
    this.geometry.attributes.aAlpha.needsUpdate = true;
  }
}

const PETAL_VERT = /* glsl */ `
  attribute vec4 aSeed;
  uniform float uTime;
  uniform float uScale;
  uniform vec3 uCenter;
  uniform float uRadius;
  varying float vAngle;
  varying float vHue;
  varying float vFade;
  void main() {
    float t = uTime;
    vec3 p;
    p.x = mod(aSeed.x * 83.0 + t * (0.7 + aSeed.w * 1.1) + sin(t * 0.62 + aSeed.y * 21.0) * 1.7, uRadius * 2.0) - uRadius;
    p.z = mod(aSeed.y * 67.0 + t * (0.25 + aSeed.x * 0.5) + cos(t * 0.5 + aSeed.x * 16.0) * 1.4, uRadius * 2.0) - uRadius;
    float fall = 13.5 - mod(aSeed.z * 13.5 + t * (0.55 + aSeed.w * 0.75), 13.5);
    p.y = fall;
    p.xz += uCenter.xz;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp((0.16 + aSeed.w * 0.17) * uScale / max(0.5, -mv.z), 1.0, 44.0);
    vAngle = t * (1.1 + aSeed.x * 2.4) * (mod(aSeed.y * 10.0, 2.0) > 1.0 ? 1.0 : -1.0) + aSeed.y * 6.283;
    vHue = fract(aSeed.x * 7.13 + aSeed.z * 3.7);
    vFade = smoothstep(0.0, 0.9, fall) * (1.0 - smoothstep(11.6, 13.5, fall));
  }
`;

const PETAL_FRAG = /* glsl */ `
  varying float vAngle;
  varying float vHue;
  varying float vFade;
  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float c = cos(vAngle), s = sin(vAngle);
    p = vec2(c * p.x - s * p.y, s * p.x + c * p.y);
    // elegant pointed leaf / petal
    float leaf = length(vec2(p.x * 2.15, p.y * 1.0));
    float tip = smoothstep(0.52, 0.08, leaf + 0.28 * p.x * p.x);
    float notch = smoothstep(0.10, 0.0, length(vec2(p.x * 2.0 + 0.12, p.y * 6.5)));
    float alpha = tip * (0.82 - notch * 0.5) * vFade;
    if (alpha < 0.02) discard;
    vec3 deep = vec3(0.50, 0.035, 0.03);
    vec3 orange = vec3(0.95, 0.26, 0.07);
    vec3 gold = vec3(1.0, 0.62, 0.24);
    vec3 col = mix(deep, orange, smoothstep(0.0, 0.55, vHue));
    col = mix(col, gold, smoothstep(0.62, 1.0, vHue) * 0.8);
    col += vec3(1.0, 0.35, 0.12) * smoothstep(0.35, 0.0, abs(p.x * 2.1)) * 0.18;
    col *= 0.82 + 0.3 * (1.0 - abs(p.x) * 2.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

export class PetalField {
  constructor(scene, count = 280, radius = 30) {
    const geo = new THREE.BufferGeometry();
    const seeds = new Float32Array(count * 4);
    for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));
    // dummy position attribute so bounding logic never complains
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    this.material = new THREE.ShaderMaterial({
      vertexShader: PETAL_VERT,
      fragmentShader: PETAL_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uScale: { value: 700 },
        uCenter: { value: new THREE.Vector3() },
        uRadius: { value: radius },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    this.points = new THREE.Points(geo, this.material);
    this.points.frustumCulled = false;
    this.points.renderOrder = 6;
    scene.add(this.points);
  }
  update(dt, time, center) {
    this.material.uniforms.uTime.value = time;
    this.material.uniforms.uCenter.value.copy(center);
  }
  setScale(s) { this.material.uniforms.uScale.value = s; }
}

const EMBER_VERT = /* glsl */ `
  attribute vec4 aSeed;
  uniform float uTime;
  uniform float uScale;
  uniform vec3 uCenter;
  varying float vFlicker;
  varying float vHeat;
  void main() {
    float t = uTime;
    float rise = mod(aSeed.z * 16.0 + t * (0.7 + aSeed.w * 1.5), 16.0);
    vec3 p;
    float rad = 3.0 + aSeed.x * 21.0;
    float ang = aSeed.y * 6.283 + t * (0.08 + aSeed.w * 0.14) + sin(t * 0.4 + aSeed.x * 30.0) * 0.35;
    p.x = uCenter.x + cos(ang) * rad + sin(t * 1.3 + aSeed.x * 30.0) * 0.6;
    p.z = uCenter.z + sin(ang) * rad + cos(t * 1.1 + aSeed.y * 30.0) * 0.6;
    p.y = 0.2 + rise;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp((0.045 + aSeed.w * 0.085) * uScale / max(0.5, -mv.z), 1.0, 28.0);
    vFlicker = 0.55 + 0.45 * sin(t * (3.0 + aSeed.x * 5.0) + aSeed.y * 40.0);
    vHeat = smoothstep(0.0, 1.5, rise) * (1.0 - smoothstep(12.0, 16.0, rise));
  }
`;
const EMBER_FRAG = /* glsl */ `
  varying float vFlicker;
  varying float vHeat;
  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float d = length(p);
    float a = smoothstep(0.5, 0.0, d);
    a = a * a * vHeat * vFlicker;
    if (a < 0.01) discard;
    vec3 col = mix(vec3(1.0, 0.25, 0.04), vec3(1.0, 0.8, 0.42), smoothstep(0.15, 0.0, d));
    gl_FragColor = vec4(col * (1.0 + a * 1.6), a);
  }
`;

export class EmberField {
  constructor(scene, count = 150) {
    const geo = new THREE.BufferGeometry();
    const seeds = new Float32Array(count * 4);
    for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    this.material = new THREE.ShaderMaterial({
      vertexShader: EMBER_VERT,
      fragmentShader: EMBER_FRAG,
      uniforms: { uTime: { value: 0 }, uScale: { value: 700 }, uCenter: { value: new THREE.Vector3() } },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    this.points = new THREE.Points(geo, this.material);
    this.points.frustumCulled = false;
    this.points.renderOrder = 9;
    scene.add(this.points);
  }
  update(dt, time, center) {
    this.material.uniforms.uTime.value = time;
    this.material.uniforms.uCenter.value.copy(center);
  }
  setScale(s) { this.material.uniforms.uScale.value = s; }
}

export class EffectsManager {
  constructor(scene, quality = 'high') {
    this.scene = scene;
    this.quality = quality;
    this.low = quality === 'low';
    this.sparks = new ParticleSystem(scene, this.low ? 420 : 900, true);
    this.smoke = new ParticleSystem(scene, this.low ? 160 : 320, false);
    this.petals = new PetalField(scene, this.low ? 140 : 300, 30);
    this.embers = new EmberField(scene, this.low ? 85 : 170);
    this.rings = [];
    this.ghosts = [];
    this.trails = [];
    this.ringGeo = new THREE.RingGeometry(0.78, 1.0, 72);
    this.ringGeo2 = new THREE.RingGeometry(0.92, 1.0, 72);
  }

  setScale(s) {
    this.scale = s;
    this.sparks.setScale(s); this.smoke.setScale(s); this.petals.setScale(s); this.embers.setScale(s);
  }

  update(dt, time, camera, center) {
    this.sparks.update(dt);
    this.smoke.update(dt);
    this.petals.update(dt, time, center);
    this.embers.update(dt, time, center);
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.t += dt;
      const k = Math.min(1, r.t / r.life);
      const e = 1 - Math.pow(1 - k, 2.6);
      const s = r.from + (r.to - r.from) * e;
      r.mesh.scale.set(s, s, s);
      if (r.inner) r.inner.scale.set(s, s, s);
      const op = Math.pow(1 - k, 1.4) * r.opacity;
      r.mat.opacity = op;
      if (r.mat2) r.mat2.opacity = op * 0.6;
      if (k >= 1) {
        this.scene.remove(r.mesh);
        r.mat.dispose(); if (r.mat2) r.mat2.dispose();
        this.rings.splice(i, 1);
      }
    }
    for (let i = this.ghosts.length - 1; i >= 0; i--) {
      const g = this.ghosts[i];
      g.t += dt;
      const k = g.t / g.life;
      g.mat.opacity = Math.max(0, g.alpha * (1 - k) * (1 - k));
      g.obj.position.y += dt * 0.25;
      if (k >= 1) {
        this.scene.remove(g.obj);
        g.obj.traverse(o => { if (o.isMesh) o.material = null; });
        g.mat.dispose();
        this.ghosts.splice(i, 1);
      }
    }
    for (let i = this.trails.length - 1; i >= 0; i--) {
      const tr = this.trails[i];
      if (tr.update(dt)) this.trails.splice(i, 1);
    }
  }

  // ------------------------------------------------------------------ particles
  sparksBurst(pos, color, count = 14, power = 1, opts = {}) {
    const n = this.low ? Math.ceil(count * 0.6) : count;
    const c = new THREE.Color(color);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const up = (Math.random() - 0.15) * (opts.upBias ?? 1);
      const sp = (2.2 + Math.random() * 4.5) * power;
      const life = 0.22 + Math.random() * 0.5;
      const hot = Math.random() < 0.35;
      _c.copy(c).lerp(_WHITE, hot ? 0.65 : Math.random() * 0.25);
      this.sparks.spawn({
        x: pos.x + (Math.random() - 0.5) * 0.25, y: pos.y + (Math.random() - 0.5) * 0.25, z: pos.z + (Math.random() - 0.5) * 0.25,
        vx: (opts.dirX ?? Math.cos(a)) * sp + (opts.vx ?? 0),
        vy: Math.sin(up * 1.2) * sp * 0.75 + 1.6 + (opts.vy ?? 0),
        vz: (opts.dirZ ?? Math.sin(a)) * sp + (opts.vz ?? 0),
        color: _c.getHex(), s0: 0.1 + Math.random() * 0.16, s1: 0.02,
        life, gravity: opts.gravity ?? -11, drag: 1.6, alpha: 1,
      });
    }
  }

  ashBurst(pos, color = 0x2a2024, count = 16, scale = 1) {
    const n = this.low ? Math.ceil(count * 0.65) : count;
    const c = new THREE.Color(color);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * 0.7 * scale;
      this.smoke.spawn({
        x: pos.x + Math.cos(a) * r, y: pos.y + Math.random() * 1.4 * scale, z: pos.z + Math.sin(a) * r,
        vx: Math.cos(a) * (0.5 + Math.random()) * scale, vy: 0.5 + Math.random() * 1.3 * scale, vz: Math.sin(a) * (0.5 + Math.random()) * scale,
        color: c.getHex(), s0: 0.5 * scale, s1: 1.7 * scale, life: 0.7 + Math.random() * 0.7,
        gravity: 0.3, drag: 1.1, alpha: 0.36 + Math.random() * 0.22,
      });
    }
  }

  dustPuff(pos, count = 6, color = 0x493b33, up = 1) {
    const n = this.low ? Math.ceil(count * 0.6) : count;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      this.smoke.spawn({
        x: pos.x + Math.cos(a) * 0.2, y: pos.y + 0.12, z: pos.z + Math.sin(a) * 0.2,
        vx: Math.cos(a) * (0.5 + Math.random() * 1.4), vy: 0.3 + Math.random() * 0.6 * up, vz: Math.sin(a) * (0.5 + Math.random() * 1.4),
        color, s0: 0.35, s1: 1.2, life: 0.5 + Math.random() * 0.4, gravity: 0.2, drag: 2.2, alpha: 0.25,
      });
    }
  }

  emberBurst(pos, count = 30, power = 1, color = 0xff7a2e) {
    const n = this.low ? Math.ceil(count * 0.65) : count;
    const c = new THREE.Color(color);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.8 + Math.random() * 3.4) * power;
      _c.copy(c).lerp(_WHITE, Math.random() * 0.35);
      this.sparks.spawn({
        x: pos.x + (Math.random() - 0.5) * 0.6, y: pos.y + Math.random() * 1.7, z: pos.z + (Math.random() - 0.5) * 0.6,
        vx: Math.cos(a) * sp, vy: 1.4 + Math.random() * 3.6 * power, vz: Math.sin(a) * sp,
        color: _c.getHex(), s0: 0.12 + Math.random() * 0.17, s1: 0.015, life: 0.6 + Math.random() * 1.1,
        gravity: 1.3, drag: 1.25, alpha: 1,
      });
    }
  }

  // ------------------------------------------------------------------ rings
  ring(pos, opts = {}) {
    const color = opts.color ?? 0xffc27a;
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: opts.opacity ?? 0.95, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(this.ringGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(pos.x, (opts.y ?? 0.06), pos.z);
    mesh.renderOrder = 5;
    const from = opts.from ?? 0.4, to = opts.to ?? 6;
    mesh.scale.set(from, from, from);
    this.scene.add(mesh);
    let mat2 = null, inner = null;
    if (opts.double) {
      mat2 = new THREE.MeshBasicMaterial({ color: opts.color2 ?? color, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
      inner = new THREE.Mesh(this.ringGeo2, mat2);
      inner.rotation.x = -Math.PI / 2;
      inner.position.set(pos.x, (opts.y ?? 0.06) + 0.015, pos.z);
      inner.scale.set(from * 0.7, from * 0.7, from * 0.7);
      this.scene.add(inner);
    }
    this.rings.push({ mesh, mat, mat2, inner, t: 0, life: opts.life ?? 0.55, from, to, opacity: opts.opacity ?? 0.95 });
  }

  ghost(visual, root, color = 0xff5a3c, alpha = 0.32, life = 0.34) {
    if (!visual || !root) return;
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: alpha, blending: THREE.AdditiveBlending, depthWrite: false });
    const obj = visual.clone(true);
    obj.traverse(o => {
      if (o.isMesh) { o.material = mat; o.castShadow = false; o.receiveShadow = false; if (o.renderOrder < 4) o.renderOrder = 4; }
      if (o.isPoints || o.isLine) o.visible = false;
    });
    // clone keeps the visual offset; place it at the root's world transform
    obj.position.copy(visual.position);
    obj.quaternion.copy(visual.quaternion);
    obj.scale.copy(visual.scale);
    const holder = new THREE.Group();
    holder.position.copy(root.position);
    holder.quaternion.copy(root.quaternion);
    holder.scale.copy(root.scale);
    holder.add(obj);
    this.scene.add(holder);
    this.ghosts.push({ obj: holder, mat, alpha, life, t: 0 });
  }
}

export class SwordTrail {
  constructor(scene, color = 0x9fd8ff, color2 = 0xffffff, maxSamples = 28) {
    this.scene = scene;
    this.color = new THREE.Color(color);
    this.color2 = new THREE.Color(color2);
    this.max = maxSamples;
    this.samples = [];
    this.active = false;
    this.alive = false;
    this.fadeTime = 0.24;
    this.positions = new Float32Array(maxSamples * 2 * 3);
    this.colors = new Float32Array(maxSamples * 2 * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.positions, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('color', new THREE.BufferAttribute(this.colors, 3).setUsage(THREE.DynamicDrawUsage));
    const idx = [];
    for (let i = 0; i < maxSamples - 1; i++) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      idx.push(a, b, c, b, d, c);
    }
    geo.setIndex(idx);
    geo.setDrawRange(0, 0);
    this.mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 10;
    scene.add(this.mesh);
    this.geo = geo;
  }

  begin() {
    this.active = true;
    this.alive = true;
    this.samples.length = 0;
  }

  end() { this.active = false; }

  push(base, tip, time) {
    if (!this.active) return;
    // avoid duplicate points when the blade barely moves
    const last = this.samples[this.samples.length - 1];
    if (last && last.tip.distanceToSquared(tip) < 0.0004) return;
    this.samples.push({ base: base.clone(), tip: tip.clone(), time });
    if (this.samples.length > this.max) this.samples.shift();
  }

  update(dt, time) {
    if (!this.alive) return false;
    while (this.samples.length && time - this.samples[0].time > this.fadeTime) this.samples.shift();
    if (!this.active && this.samples.length === 0) {
      this.alive = false;
      this.geo.setDrawRange(0, 0);
      return true;
    }
    const n = this.samples.length;
    if (n < 2) { this.geo.setDrawRange(0, 0); return false; }
    const pos = this.positions, col = this.colors;
    for (let i = 0; i < n; i++) {
      const s = this.samples[i];
      const age = Math.min(1, (time - s.time) / this.fadeTime);
      const a = (1 - age) * (1 - age) * (this.active ? 1 : 0.85);
      const i6 = i * 6;
      pos[i6] = s.base.x; pos[i6 + 1] = s.base.y; pos[i6 + 2] = s.base.z;
      pos[i6 + 3] = s.tip.x; pos[i6 + 4] = s.tip.y; pos[i6 + 5] = s.tip.z;
      // base is dimmer than the cutting edge
      col[i6] = this.color.r * 0.35 * a; col[i6 + 1] = this.color.g * 0.35 * a; col[i6 + 2] = this.color.b * 0.35 * a;
      col[i6 + 3] = this.color2.r * 1.3 * a; col[i6 + 4] = this.color2.g * 1.3 * a; col[i6 + 5] = this.color2.b * 1.3 * a;
    }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.color.needsUpdate = true;
    this.geo.setDrawRange(0, (n - 1) * 6);
    return false;
  }
}

const _WHITE = new THREE.Color(0xfff6e2);
