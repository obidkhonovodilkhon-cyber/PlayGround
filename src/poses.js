// Key-framed combat poses. Everything is authored as Euler snapshots and eased between keys.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const V = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const JOINTS = ['torso', 'head', 'armL', 'elbowL', 'handL', 'armR', 'elbowR', 'handR', 'legL', 'shinL', 'legR', 'shinR', 'visualRot', 'hipsRot', 'weapon', 'bow'];

export function makeBasePose(kind, weaponRest) {
  const B = {
    hipsY: 0.92, hipsRot: [0, 0, 0], visualRot: [0, 0, 0], visualY: 0.04,
    torso: [0.04, 0, 0], head: [0, 0, 0],
    armL: [0.08, 0, 0.1], elbowL: [-0.2, 0, 0], handL: [0, 0, 0],
    armR: [-0.22, 0, -0.12], elbowR: [-0.55, 0, 0], handR: [0, 0, 0],
    legL: [0, 0, 0.035], shinL: [0, 0, 0], legR: [0, 0, -0.035], shinR: [0, 0, 0],
    weapon: (weaponRest || [0, 0, 0]).slice(), bow: [0, 0, 0],
  };
  if (kind === 'ashigaru') {
    B.armR = [-0.3, 0.05, -0.16]; B.elbowR = [-0.75, 0, 0]; B.armL = [-0.45, 0.1, 0.35]; B.elbowL = [-0.65, 0, 0];
    B.legL[2] = 0.07; B.legR[2] = -0.07;
  } else if (kind === 'archer') {
    B.armL = [-0.05, 0, 0.22]; B.elbowL = [-0.3, 0, 0]; B.armR = [-0.12, 0, -0.15]; B.elbowR = [-0.4, 0, 0];
  } else if (kind === 'brute') {
    B.armL = [-0.15, 0, 0.34]; B.elbowL = [-0.65, 0, 0]; B.armR = [-0.35, 0, -0.34]; B.elbowR = [-0.7, 0, 0];
    B.legL[2] = 0.1; B.legR[2] = -0.1; B.hipsY = 0.9;
  } else if (kind === 'boss') {
    B.armL = [-0.32, 0.1, 0.32]; B.elbowL = [-0.75, 0, 0]; B.armR = [-0.35, -0.05, -0.3]; B.elbowR = [-0.7, 0, 0];
    B.legL[2] = 0.11; B.legR[2] = -0.11; B.hipsY = 0.9; B.torso = [0.05, 0.12, 0];
  } else if (kind === 'player') {
    B.armR = [-0.25, 0.05, -0.14]; B.elbowR = [-0.6, 0, 0];
  }
  return B;
}

export function applyPose(rig, pose) {
  rig.hips.position.y = pose.hipsY;
  rig.hips.rotation.set(pose.hipsRot[0], pose.hipsRot[1], pose.hipsRot[2]);
  rig.visual.position.y = pose.visualY;
  rig.visual.rotation.set(pose.visualRot[0], pose.visualRot[1], pose.visualRot[2]);
  rig.torso.rotation.set(pose.torso[0], pose.torso[1], pose.torso[2]);
  rig.head.rotation.set(pose.head[0], pose.head[1], pose.head[2]);
  rig.armL.rotation.set(pose.armL[0], pose.armL[1], pose.armL[2]);
  rig.elbowL.rotation.set(pose.elbowL[0], pose.elbowL[1], pose.elbowL[2]);
  rig.handL.rotation.set(pose.handL[0], pose.handL[1], pose.handL[2]);
  rig.armR.rotation.set(pose.armR[0], pose.armR[1], pose.armR[2]);
  rig.elbowR.rotation.set(pose.elbowR[0], pose.elbowR[1], pose.elbowR[2]);
  rig.handR.rotation.set(pose.handR[0], pose.handR[1], pose.handR[2]);
  rig.legL.rotation.set(pose.legL[0], pose.legL[1], pose.legL[2]);
  rig.shinL.rotation.set(pose.shinL[0], pose.shinL[1], pose.shinL[2]);
  rig.legR.rotation.set(pose.legR[0], pose.legR[1], pose.legR[2]);
  rig.shinR.rotation.set(pose.shinR[0], pose.shinR[1], pose.shinR[2]);
  if (rig.weapon) rig.weapon.rotation.set(pose.weapon[0], pose.weapon[1], pose.weapon[2]);
  if (rig.bowHolder) rig.bowHolder.rotation.set(pose.bow[0], pose.bow[1], pose.bow[2]);
}

export function evalKeys(p, base, keys, fallback) {
  const fb = fallback || base;
  let ks = keys;
  if (ks[0].t > 0.0001) ks = [{ t: 0 }, ...ks];
  if (ks[ks.length - 1].t < 0.9999) ks = [...ks, { t: 1 }];
  let a = ks[0], b = ks[0];
  if (p <= ks[0].t) { a = b = ks[0]; }
  else if (p >= ks[ks.length - 1].t) { a = b = ks[ks.length - 1]; }
  else {
    for (let i = 0; i < ks.length - 1; i++) {
      if (p >= ks[i].t && p <= ks[i + 1].t) { a = ks[i]; b = ks[i + 1]; break; }
    }
  }
  const u = a === b ? 0 : smooth((p - a.t) / (b.t - a.t));
  const out = {};
  for (const k of JOINTS) {
    const va = a[k] !== undefined ? a[k] : fb[k];
    const vb = b[k] !== undefined ? b[k] : fb[k];
    out[k] = V(va, vb, u);
  }
  const ha = a.hipsY !== undefined ? a.hipsY : fb.hipsY;
  const hb = b.hipsY !== undefined ? b.hipsY : fb.hipsY;
  out.hipsY = ha + (hb - ha) * u;
  const ya = a.visualY !== undefined ? a.visualY : fb.visualY;
  const yb = b.visualY !== undefined ? b.visualY : fb.visualY;
  out.visualY = ya + (yb - ya) * u;
  return out;
}

// ------------------------------------------------------------------ player key sets
function playerKeys(B) {
  return {
    combo0: [
      { t: 0 },
      { t: 0.20, hipsY: 0.87, torso: [0.02, 0.95, 0], armR: [-1.05, 0.35, -1.15], elbowR: [-0.35, 0, 0], weapon: [0.30, 0.15, 0.95], armL: [-0.5, -0.45, 0.55], elbowL: [-1.15, 0, 0], legL: [-0.25, 0, 0.06], legR: [0.2, 0, -0.06], shinR: [0.22, 0, 0] },
      { t: 0.46, hipsY: 0.84, torso: [0.15, -0.95, -0.05], armR: [-0.82, -0.35, 0.58], elbowR: [-0.22, 0, 0], weapon: [0.38, -0.1, -0.52], armL: [-0.1, 0.3, -0.55], elbowL: [-0.55, 0, 0], legL: [-0.36, 0, 0.06], shinL: [0.3, 0, 0], legR: [0.3, 0, -0.06] },
      { t: 0.66, hipsY: 0.88, torso: [0.1, -1.02, 0], armR: [-0.65, -0.25, 0.72], elbowR: [-0.35, 0, 0], weapon: [0.52, 0, -0.38], armL: [-0.05, 0.25, -0.4], elbowL: [-0.45, 0, 0], legL: [-0.25, 0, 0.05], legR: [0.2, 0, -0.05] },
      { t: 1 },
    ],
    combo1: [
      { t: 0 },
      { t: 0.18, hipsY: 0.84, torso: [-0.05, -0.92, 0.04], armR: [-0.55, 0.45, 0.78], elbowR: [-0.8, 0, 0], weapon: [0.58, 0.15, -0.62], armL: [-0.8, -0.3, 0.22], elbowL: [-1.0, 0, 0], legL: [-0.2, 0, 0.06], legR: [0.24, 0, -0.06], shinR: [0.25, 0, 0] },
      { t: 0.45, hipsY: 0.99, torso: [-0.12, 0.9, -0.06], armR: [-2.1, 0.25, -0.78], elbowR: [-0.15, 0, 0], weapon: [0.32, 0.1, 0.68], armL: [-0.1, 0.35, -0.52], elbowL: [-0.5, 0, 0], legL: [-0.15, 0, 0.06], legR: [0.28, 0, -0.06], visualY: 0.08 },
      { t: 0.66, hipsY: 0.91, torso: [-0.05, 1.0, 0], armR: [-2.0, 0.2, -0.88], elbowR: [-0.3, 0, 0], weapon: [0.5, 0, 0.52], armL: [0, 0.25, -0.35], elbowL: [-0.4, 0, 0], visualY: 0.06 },
      { t: 1 },
    ],
    combo2: [
      { t: 0 },
      { t: 0.26, hipsY: 0.9, torso: [-0.17, 0.25, 0], armR: [-2.95, 0.1, -0.15], elbowR: [-0.55, 0, 0], weapon: [0.15, 0, -0.1], armL: [-2.5, -0.2, 0.35], elbowL: [-0.8, 0, 0], legL: [-0.3, 0, 0.06], shinL: [0.25, 0, 0], legR: [0.28, 0, -0.06], visualY: 0.09 },
      { t: 0.48, hipsY: 0.79, torso: [0.42, 0, 0], armR: [-0.55, 0.05, 0.05], elbowR: [-0.08, 0, 0], weapon: [0.8, 0, 0], armL: [-0.55, -0.2, -0.25], elbowL: [-0.35, 0, 0], legL: [-0.46, 0, 0.08], shinL: [0.58, 0, 0], legR: [0.42, 0, -0.08], shinR: [0.3, 0, 0], visualY: 0 },
      { t: 0.68, hipsY: 0.82, torso: [0.33, 0, 0], armR: [-0.45, 0, 0.05], elbowR: [-0.2, 0, 0], weapon: [0.86, 0, 0], armL: [-0.3, -0.2, -0.15], elbowL: [-0.35, 0, 0], legL: [-0.34, 0, 0.07], shinL: [0.42, 0, 0], legR: [0.3, 0, -0.07], shinR: [0.2, 0, 0], visualY: 0.02 },
      { t: 1 },
    ],
    special: [
      { t: 0 },
      { t: 0.16, hipsY: 0.74, torso: [0.26, 0.75, 0], armR: [-0.4, 0.3, 0.85], elbowR: [-1.35, 0, 0], weapon: [2.5, 0, 0.2], armL: [-1.1, -0.1, 0.6], elbowL: [-1.2, 0, 0], legL: [-0.4, 0, 0.1], shinL: [0.55, 0, 0], legR: [0.36, 0, -0.1], shinR: [0.5, 0, 0], visualRot: [0, 0, 0], visualY: 0.0 },
      { t: 0.3, hipsY: 0.82, torso: [0.18, -0.45, 0], armR: [-0.55, -0.35, 0.4], elbowR: [-0.3, 0, 0], weapon: [0.3, 0, -0.5], armL: [-0.2, 0.3, -0.45], elbowL: [-0.5, 0, 0], legL: [-0.35, 0, 0.1], shinL: [0.4, 0, 0], legR: [0.32, 0, -0.1], shinR: [0.3, 0, 0], visualRot: [0, -Math.PI * 0.45, 0], visualY: 0.03 },
      { t: 0.43, hipsY: 0.86, torso: [0.15, 0.5, 0], armR: [-1.1, 0.2, -1.15], elbowR: [-0.1, 0, 0], weapon: [0.25, 0, 0.8], armL: [-0.5, -0.2, 0.5], elbowL: [-0.5, 0, 0], legL: [-0.42, 0, 0.12], shinL: [0.35, 0, 0], legR: [0.4, 0, -0.12], visualRot: [0, -Math.PI * 1.5, 0], visualY: 0.05 },
      { t: 0.68, hipsY: 0.86, torso: [0.1, 0, 0], armR: [-0.9, 0, 0.5], elbowR: [-0.2, 0, 0], weapon: [0.5, 0, 0.2], armL: [-0.2, 0.2, -0.3], elbowL: [-0.4, 0, 0], legL: [-0.36, 0, 0.1], shinL: [0.3, 0, 0], legR: [0.34, 0, -0.1], visualRot: [0, -Math.PI * 2, 0], visualY: 0.04 },
      { t: 0.86, hipsY: 0.9, torso: [0.04, 0.15, 0], armR: [-0.4, 0, -0.1], elbowR: [-0.4, 0, 0], weapon: [0.85, 0, 0.1], visualRot: [0, -Math.PI * 2, 0] },
      { t: 1, visualRot: [0, -Math.PI * 2, 0] },
    ],
    dodge: [
      { t: 0 },
      { t: 0.22, hipsY: 0.7, visualY: 0.0, torso: [0.3, 0, 0.18], armR: [-0.6, 0.2, 0.7], elbowR: [-1.2, 0, 0], armL: [-0.5, -0.2, -0.5], elbowL: [-1.0, 0, 0], legL: [-0.65, 0, 0.1], shinL: [0.9, 0, 0], legR: [0.35, 0, -0.1], shinR: [0.7, 0, 0], visualRot: [-0.28, 0, 0.12] },
      { t: 0.62, hipsY: 0.75, visualY: 0.01, torso: [0.22, 0, 0.1], armR: [-0.5, 0.1, 0.4], elbowR: [-1.0, 0, 0], armL: [-0.4, -0.1, -0.35], elbowL: [-0.8, 0, 0], legL: [-0.4, 0, 0.1], shinL: [0.55, 0, 0], legR: [0.3, 0, -0.1], shinR: [0.45, 0, 0], visualRot: [-0.12, 0, 0.05] },
      { t: 1 },
    ],
    parry: [
      { t: 0 },
      { t: 0.2, hipsY: 0.84, torso: [-0.12, 0.5, 0.05], armR: [-1.55, 0.4, 0.55], elbowR: [-0.85, 0, 0], weapon: [-0.15, 0.3, -0.7], armL: [-1.0, -0.3, -0.4], elbowL: [-1.1, 0, 0], legL: [-0.2, 0, 0.08], legR: [0.25, 0, -0.08] },
      { t: 0.55, hipsY: 0.86, torso: [-0.05, 0.35, 0], armR: [-1.3, 0.3, 0.45], elbowR: [-1.0, 0, 0], weapon: [0.05, 0.25, -0.55], armL: [-0.9, -0.25, -0.35], elbowL: [-1.0, 0, 0] },
      { t: 1 },
    ],
    hit: [
      { t: 0 },
      { t: 0.2, hipsY: 0.82, torso: [-0.34, 0.22, 0.12], head: [-0.25, 0.1, 0.06], armR: [-0.05, 0.1, -0.65], elbowR: [-0.35, 0, 0], armL: [0.3, -0.2, 0.6], elbowL: [-0.4, 0, 0], legL: [0.28, 0, 0.08], shinL: [0.2, 0, 0], legR: [-0.25, 0, -0.08], shinR: [0.3, 0, 0], weapon: [1.25, 0.1, -0.2] },
      { t: 0.55, hipsY: 0.86, torso: [-0.18, 0.12, 0.06], head: [-0.12, 0.05, 0.03], armR: [-0.15, 0.05, -0.45], elbowR: [-0.45, 0, 0], armL: [0.15, -0.1, 0.4], elbowL: [-0.3, 0, 0], legL: [0.16, 0, 0.06], legR: [-0.12, 0, -0.06] },
      { t: 1 },
    ],
  };
}

const GUARD_POSE = {
  hipsY: 0.8, torso: [0.16, 0.28, 0], armR: [-1.15, 0.25, 0.75], elbowR: [-1.1, 0, 0], weapon: [0.1, 0.25, -0.35],
  armL: [-1.15, -0.25, -0.5], elbowL: [-1.25, 0, 0], legL: [-0.28, 0, 0.07], shinL: [0.45, 0, 0], legR: [0.3, 0, -0.07], shinR: [0.35, 0, 0],
};

// ------------------------------------------------------------------ enemy windup / strike pairs
function enemyStyles(B) {
  return {
    overhead: {
      windup: [
        { t: 0 },
        { t: 1, hipsY: 0.94, torso: [-0.16, 0.15, 0], armR: [-2.9, 0.12, -0.2], elbowR: [-0.5, 0, 0], weapon: [-0.1, 0, 0.1], armL: [-2.35, -0.2, 0.32], elbowL: [-0.85, 0, 0], legL: [-0.18, 0, 0.08], legR: [0.2, 0, -0.08], head: [-0.12, 0, 0] },
      ],
      hit: { torso: [0.44, 0, 0], armR: [-0.52, 0.05, 0.02], elbowR: [-0.1, 0, 0], weapon: [0.78, 0, 0], armL: [-0.75, -0.15, -0.28], elbowL: [-0.35, 0, 0], hipsY: 0.8, legL: [-0.42, 0, 0.08], shinL: [0.5, 0, 0], legR: [0.36, 0, -0.08], shinR: [0.3, 0, 0] },
      wind: { hipsY: 0.95, torso: [-0.17, 0.16, 0], armR: [-2.92, 0.12, -0.2], elbowR: [-0.5, 0, 0], weapon: [-0.1, 0, 0.1], armL: [-2.35, -0.2, 0.32], elbowL: [-0.85, 0, 0], legL: [-0.18, 0, 0.08], legR: [0.2, 0, -0.08], head: [-0.12, 0, 0] },
    },
    sweep: {
      windup: [
        { t: 0 },
        { t: 1, hipsY: 0.86, torso: [-0.04, 1.12, 0], armR: [-0.95, 0.4, -1.25], elbowR: [-0.2, 0, 0], weapon: [0.25, 0.2, 1.0], armL: [-0.65, -0.4, 0.42], elbowL: [-0.95, 0, 0], legL: [-0.15, 0, 0.08], legR: [0.22, 0, -0.08] },
      ],
      hit: { torso: [0.15, -1.22, -0.05], armR: [-0.9, -0.38, 0.62], elbowR: [-0.15, 0, 0], weapon: [0.3, -0.1, -0.55], armL: [-0.1, 0.3, -0.55], elbowL: [-0.5, 0, 0], hipsY: 0.82, legL: [-0.35, 0, 0.08], shinL: [0.35, 0, 0], legR: [0.32, 0, -0.08] },
      wind: { hipsY: 0.86, torso: [-0.04, 1.12, 0], armR: [-0.95, 0.4, -1.25], elbowR: [-0.2, 0, 0], weapon: [0.25, 0.2, 1.0], armL: [-0.65, -0.4, 0.42], elbowL: [-0.95, 0, 0], legL: [-0.15, 0, 0.08], legR: [0.22, 0, -0.08] },
    },
    thrust: {
      windup: [
        { t: 0 },
        { t: 1, hipsY: 0.83, torso: [-0.08, 0.5, 0], armR: [0.35, 0.15, -0.25], elbowR: [-1.3, 0, 0], weapon: [1.42, 0, 0], armL: [-1.2, -0.2, 0.1], elbowL: [-0.5, 0, 0], legL: [0.2, 0, 0.06], legR: [-0.3, 0, -0.06], shinR: [0.35, 0, 0], head: [0, -0.25, 0] },
      ],
      hit: { hipsY: 0.8, torso: [0.3, -0.2, 0], armR: [-1.5, 0.1, 0.0], elbowR: [-0.05, 0, 0], weapon: [1.5, 0, 0], armL: [0.15, 0.2, 0.4], elbowL: [-0.4, 0, 0], legL: [-0.55, 0, 0.06], shinL: [0.3, 0, 0], legR: [0.4, 0, -0.06], head: [0, 0, 0] },
      wind: { hipsY: 0.83, torso: [-0.08, 0.5, 0], armR: [0.35, 0.15, -0.25], elbowR: [-1.3, 0, 0], weapon: [1.42, 0, 0], armL: [-1.2, -0.2, 0.1], elbowL: [-0.5, 0, 0], legL: [0.2, 0, 0.06], legR: [-0.3, 0, -0.06], shinR: [0.35, 0, 0] },
    },
    shoot: {
      windup: [
        { t: 0 },
        { t: 1, torso: [0.02, 0.55, 0], armL: [-1.52, 0, -0.06], elbowL: [-0.06, 0, 0], bow: [1.57, 0, 0], armR: [-1.0, 0.2, 0.72], elbowR: [-2.0, 0, 0], hipsY: 0.9, legL: [-0.12, 0, 0.1], legR: [0.15, 0, -0.1], head: [0, -0.35, 0] },
      ],
      hit: { torso: [0.03, 0.4, 0], armL: [-1.52, 0, -0.06], elbowL: [-0.06, 0, 0], bow: [1.57, 0, 0], armR: [-1.0, 0.25, 0.35], elbowR: [-0.5, 0, 0], hipsY: 0.9, legL: [-0.12, 0, 0.1], legR: [0.15, 0, -0.1], head: [0, -0.2, 0] },
      wind: {},
    },
    slam: {
      windup: [
        { t: 0 },
        { t: 1, hipsY: 0.98, torso: [-0.2, 0, 0], armR: [-2.95, 0.05, -0.1], elbowR: [-0.45, 0, 0], weapon: [-0.05, 0, 0.25], armL: [-2.7, -0.15, 0.28], elbowL: [-0.65, 0, 0], legL: [-0.15, 0, 0.1], legR: [0.15, 0, -0.1], head: [-0.15, 0, 0], visualY: 0.08 },
      ],
      hit: { hipsY: 0.72, torso: [0.5, 0, 0], armR: [-0.3, 0, 0.05], elbowR: [-0.1, 0, 0], weapon: [0.42, 0, 0.1], armL: [-0.35, -0.1, -0.25], elbowL: [-0.25, 0, 0], legL: [-0.4, 0, 0.1], shinL: [0.55, 0, 0], legR: [0.35, 0, -0.1], shinR: [0.4, 0, 0], head: [0.1, 0, 0], visualY: 0 },
      wind: { hipsY: 0.98, torso: [-0.2, 0, 0], armR: [-2.95, 0.05, -0.1], elbowR: [-0.45, 0, 0], weapon: [-0.05, 0, 0.25], armL: [-2.7, -0.15, 0.28], elbowL: [-0.65, 0, 0], legL: [-0.15, 0, 0.1], legR: [0.15, 0, -0.1], head: [-0.15, 0, 0], visualY: 0.08 },
    },
    dash: {
      windup: [
        { t: 0 },
        { t: 1, hipsY: 0.74, torso: [0.2, 1.05, 0], armR: [-0.5, 0.3, -1.2], elbowR: [-0.45, 0, 0], weapon: [0.3, 0.2, 0.95], armL: [-1.0, -0.15, 0.5], elbowL: [-1.0, 0, 0], legL: [0.25, 0, 0.12], shinL: [0.4, 0, 0], legR: [-0.35, 0, -0.12], shinR: [0.5, 0, 0], head: [0, -0.35, 0] },
      ],
      hit: { hipsY: 0.78, torso: [0.25, -1.25, 0], armR: [-1.05, -0.3, 0.55], elbowR: [-0.1, 0, 0], weapon: [0.28, -0.1, -0.55], armL: [-0.25, 0.25, -0.55], elbowL: [-0.4, 0, 0], legL: [-0.5, 0, 0.12], shinL: [0.4, 0, 0], legR: [0.42, 0, -0.12], head: [0, 0.1, 0] },
      wind: { hipsY: 0.74, torso: [0.2, 1.05, 0], armR: [-0.5, 0.3, -1.2], elbowR: [-0.45, 0, 0], weapon: [0.3, 0.2, 0.95], armL: [-1.0, -0.15, 0.5], elbowL: [-1.0, 0, 0], legL: [0.25, 0, 0.12], shinL: [0.4, 0, 0], legR: [-0.35, 0, -0.12], shinR: [0.5, 0, 0], head: [0, -0.35, 0] },
    },
  };
}

const STAGGER_KEYS = [
  { t: 0 },
  { t: 0.16, hipsY: 0.84, torso: [-0.32, 0.25, 0.1], head: [-0.22, 0.1, 0], armR: [0.15, 0.1, -0.6], elbowR: [-0.25, 0, 0], armL: [0.35, -0.2, 0.65], elbowL: [-0.3, 0, 0], legL: [0.25, 0, 0.08], legR: [-0.2, 0, -0.08], visualRot: [0, 0, -0.05], visualY: 0.03 },
  { t: 0.58, hipsY: 0.87, torso: [-0.2, 0.15, 0.06], head: [-0.14, 0.06, 0], armR: [0.02, 0.05, -0.45], elbowR: [-0.35, 0, 0], armL: [0.22, -0.12, 0.5], elbowL: [-0.35, 0, 0], legL: [0.15, 0, 0.07], legR: [-0.12, 0, -0.07], visualRot: [0, 0, -0.03], visualY: 0.035 },
  { t: 1 },
];

export function getPose(rig, B, anim, p) {
  const kind = rig.kind;
  if (kind === 'player') {
    if (anim.name === 'guard') return mergePose(B, GUARD_POSE);
    const sets = rig._playerKeys || (rig._playerKeys = playerKeys(B));
    const keys = sets[anim.name];
    if (keys) return evalKeys(p, B, keys);
  }
  if (anim.name === 'windup' || anim.name === 'strike' || anim.name === 'aim' || anim.name === 'release') {
    const styles = rig._enemyStyles || (rig._enemyStyles = enemyStyles(B));
    const st = styles[anim.style] || styles.overhead;
    if (anim.name === 'windup') return evalKeys(p, B, st.windup);
    const start = anim.fromPose || mergePose(B, st.wind);
    const hit = mergePose(B, st.hit);
    const keys = [{ t: 0, ...start }, { t: 0.3, ...hit }, { t: 0.58, ...hit }, { t: 1, ...B }];
    return evalKeys(p, B, keys);
  }
  if (anim.name === 'stagger') return evalKeys(p, B, STAGGER_KEYS);
  if (anim.name === 'dodge' && kind !== 'player') return evalKeys(p, B, STAGGER_KEYS);
  return { ...B };
}

export function mergePose(B, partial) {
  const out = {};
  for (const k of JOINTS) out[k] = partial[k] !== undefined ? partial[k].slice() : B[k].slice();
  out.hipsY = partial.hipsY !== undefined ? partial.hipsY : B.hipsY;
  out.visualY = partial.visualY !== undefined ? partial.visualY : B.visualY;
  return out;
}

export function getWindupPose(rig, B, style) {
  const styles = rig._enemyStyles || (rig._enemyStyles = enemyStyles(B));
  const st = styles[style] || styles.overhead;
  return evalKeys(1, B, st.windup);
}
