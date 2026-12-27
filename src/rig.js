import * as THREE from 'three';

export const PALETTES = {
  player: { armor: 0x18223a, armor2: 0x0f1628, cloth: 0x1c2740, wrap: 0x241b26, accent: 0xb02621, accent2: 0x7c1818, trim: 0xc9a25c, skin: 0xcc946e, hair: 0xece7df, blade: 0xdbe9ff, glow: 0x6fb4ff, eye: 0xbfe3ff, scarf: 0xbf1f22, wood: 0x241813, straw: 0x6b593c },
  ashigaru: { armor: 0x24201f, armor2: 0x151214, cloth: 0x221a1a, wrap: 0x191515, accent: 0x7e1d19, accent2: 0x4f1313, trim: 0x6e5b46, skin: 0x6d6f68, hair: 0x0e0c0d, blade: 0xa99b92, glow: 0xff552b, eye: 0xff4a22, scarf: 0x4c1818, wood: 0x2e2018, straw: 0x45382a },
  ronin: { armor: 0x2d171a, armor2: 0x1b0e11, cloth: 0x1c1215, wrap: 0x1d1418, accent: 0x991d1c, accent2: 0x581214, trim: 0x8b6b45, skin: 0x707069, hair: 0x120f11, blade: 0xb3a199, glow: 0xff4a2a, eye: 0xff5a34, scarf: 0x471616, wood: 0x281a16, straw: 0x403326 },
  archer: { armor: 0x242528, armor2: 0x16181b, cloth: 0x1d2422, wrap: 0x1b1d1a, accent: 0x5f2430, accent2: 0x3b1820, trim: 0x76644c, skin: 0x6c6e66, hair: 0x0f0e10, blade: 0xa99e94, glow: 0xff7a36, eye: 0xff6a35, scarf: 0x3b1620, wood: 0x3a281b, straw: 0x403528 },
  brute: { armor: 0x351c18, armor2: 0x1f100f, cloth: 0x271515, wrap: 0x1b1111, accent: 0x8a1d17, accent2: 0x531011, trim: 0x8f6d42, skin: 0x8f5a4a, hair: 0x0f0b0c, blade: 0x867c76, glow: 0xff3a1e, eye: 0xff2a12, scarf: 0x3d1414, wood: 0x2e1e16, straw: 0x443527 },
  boss: { armor: 0x1c141c, armor2: 0x0e0a10, cloth: 0x1a1018, wrap: 0x180f16, accent: 0xb3261f, accent2: 0x6d1316, trim: 0xd8a648, skin: 0x5e5a58, hair: 0x0c090b, blade: 0x3b3038, glow: 0xff3b22, eye: 0xff2e18, scarf: 0x7e171a, wood: 0x201216, straw: 0x3f2d22 },
};

function M(color, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.78, metalness: 0.06, flatShading: true, ...extra });
}
function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function addTo(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = mesh(geo, mat, x, y, z);
  m.rotation.set(rx, ry, rz);
  parent.add(m);
  return m;
}

function makeBladeGeometry(length, width, curve) {
  const s = new THREE.Shape();
  const w = width;
  s.moveTo(-w * 0.48, 0);
  s.quadraticCurveTo(-w * 0.55 + curve * 0.25, length * 0.45, curve, length * 0.88);
  s.quadraticCurveTo(curve + w * 0.35, length * 0.965, curve + w * 0.62, length);
  s.quadraticCurveTo(curve + w * 0.45, length * 0.9, curve - w * 0.2 + curve * 0.1, length * 0.74);
  s.quadraticCurveTo(curve * 0.25 + w * 0.45, length * 0.36, w * 0.52, 0);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1, steps: 1, curveSegments: 10 });
  geo.translate(0, 0, -0.01);
  return geo;
}

function buildWeapon(kind, P, mats) {
  const g = new THREE.Group();
  g.name = 'weapon';
  let rest = [1.05, 0, 0];
  let baseY = 0.32, tipY = 1.36;
  if (kind === 'katana' || kind === 'odachi') {
    const boss = kind === 'odachi';
    const handleLen = boss ? 0.44 : 0.3;
    const bladeLen = boss ? 1.82 : 1.14;
    const width = boss ? 0.095 : 0.064;
    const hilt = addTo(g, new THREE.CylinderGeometry(boss ? 0.043 : 0.036, boss ? 0.046 : 0.04, handleLen, 8), mats.wrap, 0, 0.04, 0);
    for (let i = 0; i < 4; i++) addTo(g, new THREE.TorusGeometry(boss ? 0.045 : 0.038, 0.012, 4, 8), i % 2 ? mats.trim : mats.accent, 0, -0.07 + i * (handleLen / 4), 0, Math.PI / 2, 0, 0);
    addTo(g, new THREE.SphereGeometry(boss ? 0.06 : 0.046, 8, 6), mats.trim, 0, 0.04 - handleLen / 2 - 0.02, 0);
    const guardY = 0.04 + handleLen / 2 + 0.012;
    const tsuba = addTo(g, new THREE.CylinderGeometry(boss ? 0.14 : 0.1, boss ? 0.14 : 0.1, 0.035, boss ? 8 : 12), mats.trim, 0, guardY, 0);
    tsuba.rotation.y = 0.3;
    const blade = mesh(makeBladeGeometry(bladeLen, width, boss ? 0.2 : 0.09), mats.blade, 0, guardY + 0.012, 0);
    g.add(blade);
    const halo = mesh(makeBladeGeometry(bladeLen * 1.02, width * 1.7, boss ? 0.21 : 0.095), mats.bladeGlow, 0, guardY + 0.012, 0);
    halo.castShadow = false; halo.receiveShadow = false; halo.scale.set(1, 1, 1.5);
    g.add(halo);
    baseY = guardY + 0.28; tipY = guardY + bladeLen * 0.95;
    rest = [boss ? 0.95 : 1.08, 0, boss ? 0.12 : 0];
    // collars on blade spine
    addTo(g, new THREE.BoxGeometry(width * 0.95, 0.05, 0.052), mats.trim, 0, guardY + 0.05, 0);
  } else if (kind === 'spear') {
    addTo(g, new THREE.CylinderGeometry(0.032, 0.038, 2.35, 8), mats.wood, 0, 0.42, 0);
    addTo(g, new THREE.TorusGeometry(0.055, 0.018, 5, 10), mats.trim, 0, 1.58, 0, Math.PI / 2, 0, 0);
    const tassel = addTo(g, new THREE.ConeGeometry(0.1, 0.28, 7), mats.accent, 0, 1.46, 0, Math.PI, 0, 0);
    tassel.castShadow = false;
    addTo(g, new THREE.ConeGeometry(0.072, 0.52, 4), mats.blade, 0, 1.88, 0).scale.set(1, 1, 0.4);
    const halo = addTo(g, new THREE.ConeGeometry(0.1, 0.62, 4, 1, true), mats.bladeGlow, 0, 1.9, 0);
    halo.scale.set(1, 1, 0.45); halo.castShadow = false;
    rest = [0.28, 0, 0]; baseY = 1.2; tipY = 2.12;
  } else if (kind === 'club') {
    addTo(g, new THREE.CylinderGeometry(0.078, 0.07, 0.85, 8), mats.wood, 0, 0.15, 0);
    addTo(g, new THREE.CylinderGeometry(0.12, 0.15, 0.95, 8), mats.armor2, 0, 0.95, 0);
    for (let i = 0; i < 5; i++) addTo(g, new THREE.TorusGeometry(0.142 - Math.abs(i - 2) * 0.012, 0.022, 5, 10), mats.trim, 0, 0.55 + i * 0.2, 0, Math.PI / 2, 0, 0);
    for (let i = 0; i < 8; i++) {
      const a = i * 1.9, y = 0.6 + (i % 4) * 0.2;
      const sp = addTo(g, new THREE.ConeGeometry(0.04, 0.14, 4), mats.blade, Math.cos(a) * 0.15, y, Math.sin(a) * 0.15);
      sp.rotation.set(Math.sin(a) * Math.PI / 2, 0, -Math.cos(a) * Math.PI / 2);
    }
    addTo(g, new THREE.SphereGeometry(0.13, 8, 6), mats.accent, 0, 1.46, 0);
    rest = [0.34, 0, -0.2]; baseY = 0.7; tipY = 1.55;
  }
  g.userData.rest = rest;
  g.userData.baseY = baseY;
  g.userData.tipY = tipY;
  return g;
}

function buildBow(P, mats) {
  const holder = new THREE.Group();
  const R = 0.62, arc = Math.PI * 0.86, tube = 0.026;
  const bow = new THREE.Group();
  const torus = mesh(new THREE.TorusGeometry(R, tube, 6, 24, arc), mats.wood);
  torus.rotation.z = -arc / 2;
  bow.add(torus);
  // curve bulges toward +X before rotation; rotate to bulge toward +Z
  bow.rotation.y = -Math.PI / 2;
  bow.position.z = -R;
  holder.add(bow);
  // bowstring: tips at angle ±arc/2, after rotation at z = -R + cos * R, y = ±sin * R
  const ty = Math.sin(arc / 2) * R, tz = -R + Math.cos(arc / 2) * R;
  const str = addTo(holder, new THREE.CylinderGeometry(0.007, 0.007, ty * 2, 4), M(0xe6dcc8, { roughness: 0.5, emissive: 0x3a3020, emissiveIntensity: 0.4 }), 0, 0, tz);
  str.castShadow = false;
  for (const s of [-1, 1]) {
    addTo(holder, new THREE.CylinderGeometry(0.036, 0.036, 0.16, 6), mats.accent, 0, s * (ty - 0.1), tz);
  }
  addTo(holder, new THREE.CylinderGeometry(0.036, 0.036, 0.16, 6), mats.trim, 0, 0, 0);
  return holder;
}

export function buildRig(kind, P) {
  const mats = {
    armor: M(P.armor, { roughness: 0.62, metalness: 0.28 }),
    armor2: M(P.armor2, { roughness: 0.66, metalness: 0.24 }),
    cloth: M(P.cloth, { roughness: 0.92 }),
    wrap: M(P.wrap, { roughness: 0.9 }),
    accent: M(P.accent, { roughness: 0.75 }),
    accent2: M(P.accent2, { roughness: 0.82 }),
    trim: M(P.trim, { roughness: 0.38, metalness: 0.78, emissive: 0x2a1a08, emissiveIntensity: 0.35 }),
    skin: M(P.skin, { roughness: 0.78, flatShading: false }),
    skinDark: M(new THREE.Color(P.skin).multiplyScalar(0.62).getHex(), { roughness: 0.82, flatShading: false }),
    hair: M(P.hair, { roughness: 0.85 }),
    wood: M(P.wood, { roughness: 0.8 }),
    straw: M(P.straw, { roughness: 0.92, side: THREE.DoubleSide }),
    blade: M(P.blade, { roughness: 0.16, metalness: 0.94, emissive: P.glow, emissiveIntensity: kind === 'boss' ? 0.75 : 0.42 }),
    bladeGlow: new THREE.MeshBasicMaterial({ color: P.glow, transparent: true, opacity: kind === 'player' ? 0.32 : 0.28, blending: THREE.AdditiveBlending, depthWrite: false }),
    eye: new THREE.MeshBasicMaterial({ color: P.eye }),
    mask: M(kind === 'boss' ? 0x151016 : 0x1b181c, { roughness: 0.45, metalness: 0.5 }),
    gold: M(kind === 'boss' ? 0xd8a648 : 0xc9a25c, { roughness: 0.32, metalness: 0.85, emissive: 0x3a2208, emissiveIntensity: 0.5 }),
  };
  const flashMats = [mats.armor, mats.armor2, mats.cloth, mats.wrap, mats.accent, mats.skin, mats.skinDark, mats.mask].map(m => ({ mat: m, emissive: m.emissive.clone(), intensity: m.emissiveIntensity }));
  const root = new THREE.Group(); root.name = kind;
  const visual = new THREE.Group(); visual.position.y = 0.04; root.add(visual);
  const hips = new THREE.Group(); hips.position.y = 0.92; visual.add(hips);

  // ---------------- legs / hakama
  const makeLeg = (side) => {
    const leg = new THREE.Group(); leg.position.set(side * 0.17, 0, 0); hips.add(leg);
    addTo(leg, new THREE.CylinderGeometry(0.155, 0.205, 0.47, 7), mats.cloth, 0, -0.235, 0);
    addTo(leg, new THREE.BoxGeometry(0.2, 0.22, 0.07), mats.accent2, 0, -0.27, 0.15).rotation.x = -0.08;
    const shin = new THREE.Group(); shin.position.y = -0.46; leg.add(shin);
    addTo(shin, new THREE.CylinderGeometry(0.1, 0.135, 0.42, 7), mats.wrap, 0, -0.21, 0);
    addTo(shin, new THREE.BoxGeometry(0.18, 0.3, 0.1), mats.armor, 0, -0.2, 0.08);
    addTo(shin, new THREE.BoxGeometry(0.2, 0.055, 0.13), mats.trim, 0, -0.09, 0.075);
    addTo(shin, new THREE.BoxGeometry(0.17, 0.11, 0.34), mats.armor2, 0, -0.445, 0.075);
    addTo(shin, new THREE.BoxGeometry(0.18, 0.04, 0.36), mats.accent, 0, -0.5, 0.075);
    return { leg, shin };
  };
  const L = makeLeg(-1), R = makeLeg(1);

  // tassets / kusazuri
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4;
    const holder = new THREE.Group();
    holder.rotation.y = a;
    for (let k = 0; k < 2; k++) {
      addTo(holder, new THREE.BoxGeometry(0.27, 0.2, 0.06), k === 0 ? mats.armor : mats.accent2, 0, -0.11 - k * 0.17, 0.3 - k * 0.03, 0.08 + k * 0.1, 0, 0);
      addTo(holder, new THREE.BoxGeometry(0.28, 0.035, 0.075), mats.trim, 0, -0.2 - k * 0.17, 0.3 - k * 0.03, 0.08 + k * 0.1, 0, 0);
    }
    hips.add(holder);
  }
  addTo(hips, new THREE.CylinderGeometry(0.305, 0.32, 0.13, 10), mats.accent, 0, 0.1, 0);
  addTo(hips, new THREE.BoxGeometry(0.16, 0.15, 0.1), mats.accent2, 0.13, 0.09, 0.29, 0, 0, 0.2);
  addTo(hips, new THREE.CylinderGeometry(0.05, 0.05, 0.3, 6), mats.accent2, 0.25, -0.02, 0.24, 0.2, 0, -0.5);

  // ---------------- torso
  const torso = new THREE.Group(); torso.position.y = 0.06; hips.add(torso);
  addTo(torso, new THREE.CylinderGeometry(0.36, 0.29, 0.52, 8), mats.armor, 0, 0.27, 0).scale.set(1.02, 1, 0.78);
  addTo(torso, new THREE.CylinderGeometry(0.365, 0.34, 0.085, 8), mats.accent2, 0, 0.13, 0).scale.set(1.03, 1, 0.8);
  addTo(torso, new THREE.CylinderGeometry(0.35, 0.345, 0.07, 8), mats.trim, 0, 0.185, 0).scale.set(1.02, 1, 0.8);
  addTo(torso, new THREE.BoxGeometry(0.05, 0.5, 0.06), mats.trim, 0, 0.31, 0.295).scale.set(1, 1, 0.8);
  addTo(torso, new THREE.BoxGeometry(0.3, 0.07, 0.07), mats.accent, 0, 0.4, 0.28);
  addTo(torso, new THREE.CircleGeometry(0.07, 10), mats.gold, 0, 0.35, 0.306);
  // back plate
  addTo(torso, new THREE.BoxGeometry(0.34, 0.38, 0.07), mats.armor2, 0, 0.3, -0.27);
  addTo(torso, new THREE.CylinderGeometry(0.34, 0.31, 0.05, 8), mats.accent, 0, 0.5, 0).scale.set(1.02, 1, 0.82);
  // neck
  addTo(torso, new THREE.CylinderGeometry(0.085, 0.1, 0.14, 8), mats.skinDark, 0, 0.59, 0);

  // sode shoulder plates
  const makeSode = (side) => {
    const s = new THREE.Group(); s.position.set(side * 0.39, 0.48, 0); torso.add(s);
    for (let k = 0; k < 3; k++) {
      const plate = addTo(s, new THREE.BoxGeometry(0.24 + k * 0.025, 0.075, 0.34 + k * 0.02), k === 1 ? mats.accent2 : mats.armor2, side * (0.045 + k * 0.035), 0.03 - k * 0.085, 0, 0, 0, side * (0.24 + k * 0.1));
      // lacquered lacing strips
      addTo(plate, new THREE.BoxGeometry(0.27, 0.018, 0.35), mats.accent, 0, -0.025, 0);
    }
    addTo(s, new THREE.BoxGeometry(0.05, 0.06, 0.4), mats.trim, side * 0.02, 0.075, 0, 0, 0, side * 0.2);
    return s;
  };
  makeSode(-1); makeSode(1);

  // arms
  const makeArm = (side) => {
    const arm = new THREE.Group(); arm.position.set(side * 0.38, 0.47, 0); torso.add(arm);
    addTo(arm, new THREE.CylinderGeometry(0.105, 0.088, 0.32, 7), mats.cloth, 0, -0.16, 0);
    addTo(arm, new THREE.CylinderGeometry(0.112, 0.095, 0.22, 7), mats.armor2, 0, -0.14, 0);
    const elbow = new THREE.Group(); elbow.position.y = -0.32; arm.add(elbow);
    addTo(elbow, new THREE.CylinderGeometry(0.086, 0.075, 0.3, 7), mats.wrap, 0, -0.15, 0);
    addTo(elbow, new THREE.BoxGeometry(0.16, 0.24, 0.16), mats.armor, 0, -0.16, 0.01);
    addTo(elbow, new THREE.BoxGeometry(0.175, 0.045, 0.18), mats.trim, 0, -0.055, 0.01);
    const hand = new THREE.Group(); hand.position.y = -0.33; elbow.add(hand);
    addTo(hand, new THREE.SphereGeometry(0.078, 8, 6), mats.skinDark, 0, 0, 0);
    return { arm, elbow, hand };
  };
  const AL = makeArm(-1), AR = makeArm(1);

  // ---------------- head
  const head = new THREE.Group(); head.position.y = 0.68; torso.add(head);
  const headMesh = addTo(head, new THREE.SphereGeometry(0.165, 14, 10), mats.skin, 0, 0.14, 0.01);
  headMesh.scale.set(0.92, 1.06, 0.95);
  addTo(head, new THREE.BoxGeometry(0.26, 0.15, 0.1), mats.mask, 0, 0.09, 0.125);
  addTo(head, new THREE.BoxGeometry(0.2, 0.035, 0.05), mats.armor2, 0, 0.16, 0.16);
  for (const s of [-1, 1]) {
    const eye = addTo(head, new THREE.BoxGeometry(0.048, 0.02, 0.02), mats.eye, s * 0.065, 0.185, 0.158);
    eye.castShadow = false;
    addTo(head, new THREE.BoxGeometry(0.075, 0.022, 0.03), mats.mask, s * 0.065, 0.213, 0.158, 0, 0, s * 0.18);
  }
  addTo(head, new THREE.BoxGeometry(0.045, 0.065, 0.055), mats.skinDark, 0, 0.13, 0.17);
  // ears
  for (const s of [-1, 1]) addTo(head, new THREE.SphereGeometry(0.04, 6, 5), mats.skin, s * 0.157, 0.14, 0.0).scale.set(0.5, 1, 0.8);

  let ponytail = null, hat = null, bowHolder = null, horns = [];
  if (kind === 'player') {
    // white hair, swept back + high ponytail + hachimaki
    addTo(head, new THREE.SphereGeometry(0.185, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), mats.hair, 0, 0.19, -0.01, -0.14, 0, 0);
    addTo(head, new THREE.SphereGeometry(0.15, 10, 8), mats.hair, 0, 0.16, -0.085).scale.set(1.02, 0.95, 0.8);
    addTo(head, new THREE.SphereGeometry(0.058, 8, 6), mats.accent, 0, 0.315, -0.07, 0, 0, 0.3);
    ponytail = new THREE.Group(); ponytail.position.set(0, 0.31, -0.1); head.add(ponytail);
    ponytail.rotation.x = 0.9;
    addTo(ponytail, new THREE.CylinderGeometry(0.07, 0.03, 0.62, 7), mats.hair, 0, -0.31, 0);
    addTo(ponytail, new THREE.ConeGeometry(0.055, 0.3, 6), mats.hair, 0, -0.72, 0, Math.PI, 0, 0);
    const band = addTo(head, new THREE.TorusGeometry(0.176, 0.024, 6, 18), mats.accent, 0, 0.218, 0, Math.PI / 2 + 0.1, 0, 0);
    band.scale.set(0.95, 0.99, 1.05);
    for (const s of [-1, 1]) {
      addTo(ponytail.parent, new THREE.BoxGeometry(0.045, 0.34, 0.02), mats.accent, s * 0.05, 0.12, -0.17, -0.85 + s * 0.15, 0, s * 0.22);
    }
    // empty scabbard at left hip
    const saya = addTo(hips, new THREE.CylinderGeometry(0.04, 0.045, 1.12, 7), mats.armor2, -0.35, 0.02, -0.06, 0.36, 0.22, 0.32);
    addTo(saya, new THREE.TorusGeometry(0.058, 0.022, 5, 9), mats.trim, 0, 0.5, 0, 0, 0, 0);
    addTo(saya, new THREE.TorusGeometry(0.05, 0.016, 5, 9), mats.accent, 0, -0.2, 0, 0, 0, 0);
  } else if (kind === 'ashigaru' || kind === 'archer') {
    // woven kasa hiding the face
    const crown = addTo(head, new THREE.ConeGeometry(kind === 'archer' ? 0.42 : 0.5, kind === 'archer' ? 0.26 : 0.22, 16, 1, true), mats.straw, 0, 0.35, 0);
    crown.rotation.y = 0.2;
    addTo(head, new THREE.CylinderGeometry(0.03, 0.04, 0.06, 6), mats.wood, 0, 0.5, 0);
    // inner dark wrap
    addTo(head, new THREE.SphereGeometry(0.172, 10, 8), mats.wrap, 0, 0.18, -0.02).scale.set(0.98, 0.95, 1.0);
    if (kind === 'archer') {
      addTo(head, new THREE.ConeGeometry(0.21, 0.35, 7), mats.cloth, 0, 0.2, -0.12, 0.5, 0, 0).scale.set(1, 1, 0.7);
      bowHolder = buildBow(P, mats); bowHolder.position.set(0, 0, 0); AL.hand.add(bowHolder);
    }
    for (const s of [-1, 1]) addTo(head, new THREE.BoxGeometry(0.09, 0.07, 0.03), mats.cloth, s * 0.12, 0.1, -0.12, 0, 0, s * 0.2);
  } else if (kind === 'ronin') {
    addTo(head, new THREE.SphereGeometry(0.182, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), mats.hair, 0, 0.19, -0.015, -0.1, 0, 0);
    addTo(head, new THREE.CylinderGeometry(0.05, 0.07, 0.24, 6), mats.hair, 0, 0.38, -0.07, -0.35, 0, 0);
    addTo(head, new THREE.TorusGeometry(0.178, 0.026, 6, 16), mats.accent, 0, 0.22, 0, Math.PI / 2 + 0.1, 0, 0);
    addTo(head, new THREE.CylinderGeometry(0.11, 0.14, 0.17, 7), mats.armor2, 0, 0.27, -0.14, 0.28, 0, 0);
  } else if (kind === 'brute') {
    // oni mask + horns
    addTo(head, new THREE.SphereGeometry(0.19, 10, 8), mats.hair, 0, 0.2, -0.05).scale.set(1.02, 1, 0.95);
    for (const s of [-1, 1]) {
      const h = addTo(head, new THREE.ConeGeometry(0.06, 0.38, 6), mats.trim, s * 0.13, 0.43, 0.02, 0.15, 0, -s * 0.42);
      horns.push(h);
      addTo(head, new THREE.BoxGeometry(0.075, 0.022, 0.03), mats.eye, s * 0.075, 0.2, 0.162, 0, 0, s * 0.35).castShadow = false;
      const tooth = addTo(head, new THREE.ConeGeometry(0.025, 0.09, 4), mats.hair, s * 0.075, 0.035, 0.18, Math.PI, 0, 0);
      tooth.castShadow = false;
    }
    addTo(head, new THREE.BoxGeometry(0.22, 0.09, 0.06), mats.accent, 0, 0.11, 0.16);
  } else if (kind === 'boss') {
    // grand kabuto with golden crescent, shikoro neck guard, mempo
    addTo(head, new THREE.SphereGeometry(0.205, 12, 8), mats.armor2, 0, 0.24, -0.01).scale.set(1.02, 0.9, 1.06);
    addTo(head, new THREE.CylinderGeometry(0.26, 0.3, 0.05, 12), mats.armor, 0, 0.25, 0, 0.06, 0, 0);
    addTo(head, new THREE.CylinderGeometry(0.1, 0.14, 0.14, 8), mats.gold, 0, 0.38, 0);
    const cres = addTo(head, new THREE.TorusGeometry(0.3, 0.034, 6, 26, Math.PI * 1.12), mats.gold, 0, 0.46, 0.12, 0, 0, Math.PI * 0.44);
    addTo(head, new THREE.SphereGeometry(0.05, 8, 6), mats.gold, 0, 0.67, 0.13);
    for (const s of [-1, 1]) {
      addTo(head, new THREE.BoxGeometry(0.19, 0.11, 0.04), mats.armor, s * 0.21, 0.12 - 0.0, 0.0, 0.05, s * 1.1, s * 0.35);
      addTo(head, new THREE.BoxGeometry(0.2, 0.1, 0.04), mats.accent2, s * 0.25, 0.02, -0.045, 0.18, s * 1.35, s * 0.42);
      const eye = addTo(head, new THREE.BoxGeometry(0.07, 0.026, 0.03), mats.eye, s * 0.078, 0.185, 0.158, 0, 0, s * 0.34);
      eye.castShadow = false;
    }
    // mempo fangs + chin guard
    addTo(head, new THREE.BoxGeometry(0.25, 0.16, 0.11), mats.mask, 0, 0.075, 0.13);
    addTo(head, new THREE.BoxGeometry(0.2, 0.035, 0.06), mats.gold, 0, 0.155, 0.17);
    for (const s of [-1, 1]) addTo(head, new THREE.ConeGeometry(0.028, 0.11, 4), mats.gold, s * 0.085, 0.0, 0.185, Math.PI, 0, 0);
    // back neck guard
    addTo(head, new THREE.BoxGeometry(0.5, 0.3, 0.06), mats.armor, 0, 0.05, -0.17, 0.25, 0, 0);
    addTo(head, new THREE.BoxGeometry(0.52, 0.055, 0.075), mats.gold, 0, 0.17, -0.15, 0.25, 0, 0);
  }

  // ---------------- weapons
  const weapon = new THREE.Group(); AR.hand.add(weapon);
  let weaponMesh = null, bladeBase = null, bladeTip = null;
  if (kind !== 'archer') {
    const wkind = kind === 'player' || kind === 'ronin' ? 'katana' : kind === 'ashigaru' ? 'spear' : kind === 'brute' ? 'club' : 'odachi';
    weaponMesh = buildWeapon(wkind, P, mats);
    weapon.add(weaponMesh);
    const rest = weaponMesh.userData.rest;
    weaponMesh.rotation.set(rest[0], rest[1], rest[2]);
    bladeBase = new THREE.Object3D(); bladeBase.position.set(0, weaponMesh.userData.baseY, 0); weaponMesh.add(bladeBase);
    bladeTip = new THREE.Object3D(); bladeTip.position.set(0, weaponMesh.userData.tipY, 0); weaponMesh.add(bladeTip);
    weapon.userData.rest = rest;
  } else {
    weapon.visible = false;
    weapon.userData.rest = [0, 0, 0];
  }

  return {
    kind, mats, flashMats, root, visual, hips, torso, head,
    legL: L.leg, shinL: L.shin, legR: R.leg, shinR: R.shin,
    armL: AL.arm, elbowL: AL.elbow, handL: AL.hand,
    armR: AR.arm, elbowR: AR.elbow, handR: AR.hand,
    weapon, weaponMesh, bladeBase, bladeTip,
    ponytail, hat, bowHolder, horns,
    scaleY: 1,
  };
}
