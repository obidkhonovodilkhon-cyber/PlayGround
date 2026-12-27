import * as THREE from 'three';
import { PALETTES, buildRig } from './rig.js';
import { makeBasePose, applyPose, getPose, getWindupPose } from './poses.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

const KIND_DEFAULTS = {
  player: { scale: 1, scarf: 1.78, pose: 'player', weapon: 'katana' },
  ashigaru: { scale: 1.0, scarf: 0, weapon: 'spear' },
  ronin: { scale: 1.02, scarf: 1.15, weapon: 'katana' },
  archer: { scale: 0.98, scarf: 0, weapon: 'bow' },
  brute: { scale: 1.34, scarf: 1.3, weapon: 'club' },
  boss: { scale: 1.56, scarf: 1.65, weapon: 'odachi' },
};

export class Character {
  constructor(kind = 'player') {
    this.kind = kind;
    this.isPlayer = kind === 'player';
    this.cfg = KIND_DEFAULTS[kind] || KIND_DEFAULTS.ashigaru;
    const P = PALETTES[kind] || PALETTES.ashigaru;
    this.palette = P;
    const rig = buildRig(kind, P);
    this.rig = rig;
    this.root = rig.root;
    this.root.scale.setScalar(this.cfg.scale);
    this.visual = rig.visual;
    this.B = makeBasePose(kind, rig.weapon.userData.rest);
    this.anim = { name: 'idle', t: 0, dur: 0, style: 'overhead', fromPose: null };
    this.time = Math.random() * 10;
    this.moveAmount = 0;
    this.walkPhase = Math.random() * 6;
    this.guarding = false;
    this.flashT = 0;
    this.flashOn = false;
    this.scarfFlow = 0;
    if (this.cfg.scarf > 0) this._buildScarf(P, this.cfg.scarf);
    this.baseY = 0;
  }

  _buildScarf(P, length) {
    const seg = 12, cols = 3;
    const verts = (seg + 1) * cols;
    const pos = new Float32Array(verts * 3);
    const uv = new Float32Array(verts * 2);
    const idx = [];
    for (let i = 0; i <= seg; i++) for (let j = 0; j < cols; j++) {
      const k = i * cols + j;
      uv[k * 2] = j / (cols - 1); uv[k * 2 + 1] = 1 - i / seg;
      if (i < seg && j < cols - 1) {
        const a = k, b = k + 1, c = k + cols, d = k + cols + 1;
        idx.push(a, c, b, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(idx);
    const col = new THREE.Color(P.scarf);
    const mat = new THREE.MeshStandardMaterial({ color: col, emissive: col.clone().multiplyScalar(0.26), roughness: 0.88, metalness: 0.02, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.castShadow = true; mesh.receiveShadow = false;
    mesh.renderOrder = 2;
    this.rig.torso.add(mesh);
    this.scarf = { mesh, geo, seg, cols, L: length, phase: kind => 0 };
    this._updateScarf(0);
  }

  _updateScarf(dt) {
    if (!this.scarf) return;
    const { geo, seg, cols, L } = this.scarf;
    const pos = geo.attributes.position.array;
    const t = this.time;
    const flow = smooth(this.moveAmount);
    const phase = this.isPlayer ? 0.0 : 1.7;
    // anchor at back of collar in torso space
    const ax = 0, ay = 0.49, az = -0.225;
    for (let i = 0; i <= seg; i++) {
      const s = i / seg;
      const lift = flow * 0.26 * Math.sin(s * 2.2) + flow * s * 0.12;
      const wave = Math.sin(t * 4.6 - s * 6.4 + phase) * s * (0.09 + 0.13 * flow);
      const wave2 = Math.sin(t * 3.3 - s * 4.4 + phase * 1.7) * s * (0.05 + 0.07 * flow);
      const cx = ax + wave * 0.75 + Math.sin(t * 1.7 - s * 2.6) * s * 0.1;
      const cy = ay - s * (0.62 - flow * 0.28) - s * s * 0.12 + lift + wave2;
      const cz = az - s * L * (0.7 + 0.3 * flow) - s * s * 0.1 * L;
      const width = (0.245 * (1 - 0.5 * s) + 0.025 * Math.sin(t * 6 - s * 10)) * (this.kind === 'boss' ? 1.25 : 1);
      const twist = Math.sin(t * 2.2 - s * 4.5 + phase) * (0.25 + 0.55 * flow) * s;
      for (let j = 0; j < cols; j++) {
        const u = j / (cols - 1) - 0.5; // -0.5 .. 0.5
        const k = (i * cols + j) * 3;
        pos[k] = cx + u * width * Math.cos(twist);
        pos[k + 1] = cy + u * width * Math.sin(twist) * 0.55;
        pos[k + 2] = cz - u * width * Math.sin(twist) * 0.75;
      }
    }
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
  }

  setAnim(name, dur = 0.4, data = {}) {
    this.anim = { name, t: 0, dur, style: data.style || this.anim.style || 'overhead', fromPose: data.fromPose || null };
  }

  idle() { this.anim = { name: 'idle', t: 0, dur: 0, style: this.anim.style, fromPose: null }; }

  guard(on) { this.guarding = on; }

  flash(strength = 1) { this.flashT = Math.max(this.flashT, 0.13 * strength); this.flashOn = true; }

  bladeWorld(outBase, outTip) {
    const r = this.rig;
    if (!r.bladeBase || !r.bladeTip) return false;
    this.root.updateMatrixWorld(true);
    r.bladeBase.getWorldPosition(outBase);
    r.bladeTip.getWorldPosition(outTip);
    return true;
  }

  update(dt, speed = 0) {
    this.time += dt;
    const anim = this.anim;
    if (anim.name !== 'idle' && anim.name !== 'guard' && anim.dur > 0) {
      anim.t += dt;
      if (anim.t >= anim.dur) this.idle();
    }
    const target = clamp(speed / 4.8, 0, 1);
    this.moveAmount += (target - this.moveAmount) * Math.min(1, dt * 11);
    this.walkPhase += dt * (4.0 + Math.min(speed, 7) * 1.05);
    this.scarfFlow += (this.moveAmount - this.scarfFlow) * Math.min(1, dt * 5);

    const r = this.rig, B = this.B;
    // base reset
    r.visual.rotation.set(0, 0, 0);
    r.visual.position.set(0, B.visualY, 0);
    r.hips.position.set(0, B.hipsY, 0);
    r.hips.rotation.set(0, 0, 0);
    r.torso.rotation.set(B.torso[0], B.torso[1], B.torso[2]);
    r.head.rotation.set(B.head[0], B.head[1], B.head[2]);
    r.armL.rotation.set(B.armL[0], B.armL[1], B.armL[2]);
    r.elbowL.rotation.set(B.elbowL[0], B.elbowL[1], B.elbowL[2]);
    r.armR.rotation.set(B.armR[0], B.armR[1], B.armR[2]);
    r.elbowR.rotation.set(B.elbowR[0], B.elbowR[1], B.elbowR[2]);
    r.handL.rotation.set(0, 0, 0); r.handR.rotation.set(0, 0, 0);
    r.legL.rotation.set(B.legL[0], B.legL[1], B.legL[2]);
    r.shinL.rotation.set(B.shinL[0], B.shinL[1], B.shinL[2]);
    r.legR.rotation.set(B.legR[0], B.legR[1], B.legR[2]);
    r.shinR.rotation.set(B.shinR[0], B.shinR[1], B.shinR[2]);
    if (r.weapon) r.weapon.rotation.set(B.weapon[0], B.weapon[1], B.weapon[2]);
    if (r.bowHolder) r.bowHolder.rotation.set(B.bow[0], B.bow[1], B.bow[2]);

    if (anim.name === 'idle' || anim.name === 'guard') {
      const m = this.moveAmount;
      const ph = this.walkPhase;
      const t = this.time;
      const breathe = Math.sin(t * 1.9);
      r.hips.position.y += breathe * 0.011 + Math.abs(Math.sin(ph)) * 0.055 * m - 0.02 * m;
      r.torso.rotation.x += breathe * 0.01 + 0.12 * m;
      r.torso.rotation.y += Math.sin(ph) * 0.09 * m;
      r.torso.rotation.z += Math.sin(ph) * 0.035 * m;
      r.head.rotation.y += Math.sin(t * 0.45) * 0.08 * (1 - m);
      r.head.rotation.x += -0.05 * m;
      // legs
      const sw = Math.sin(ph), sw2 = Math.sin(ph + Math.PI);
      r.legL.rotation.x += -sw * 0.82 * m;
      r.legR.rotation.x += -sw2 * 0.82 * m;
      r.legL.rotation.z += 0.02 * m; r.legR.rotation.z -= 0.02 * m;
      r.shinL.rotation.x += (0.12 + Math.max(0, Math.sin(ph + 0.9)) * 1.05) * m;
      r.shinR.rotation.x += (0.12 + Math.max(0, Math.sin(ph + Math.PI + 0.9)) * 1.05) * m;
      // arms counter-swing
      r.armL.rotation.x += sw * 0.5 * m + Math.sin(ph + 0.5) * 0.2 * m;
      r.elbowL.rotation.x += -0.15 * m - Math.max(0, sw) * 0.25 * m;
      r.armR.rotation.x += -sw * 0.26 * m;
      r.elbowR.rotation.x += -0.1 * m;
      if (this.kind === 'ashigaru') r.armL.rotation.x += 0; // keeps both hands on spear-ish
      if (this.kind === 'archer') { r.armL.rotation.x += -0.15 * m; r.armL.rotation.z += 0.1 * m; }
      if (this.guarding || anim.name === 'guard') {
        applyPose(r, getPose(r, B, { name: 'guard' }, 0));
      }
    } else {
      const p = clamp(anim.t / anim.dur, 0, 1);
      applyPose(r, getPose(r, B, anim, p));
    }

    // ponytail secondary motion
    if (r.ponytail) {
      r.ponytail.rotation.x = 0.86 + this.moveAmount * 0.42 + Math.sin(this.time * 3.6) * 0.12;
      r.ponytail.rotation.z = Math.sin(this.time * 2.7 + 0.5) * 0.12 + Math.sin(this.walkPhase) * 0.1 * this.moveAmount;
    }
    this._updateScarf(dt);

    // hit flash
    if (this.flashT > 0) {
      this.flashT -= dt;
      const f = clamp(this.flashT / 0.13, 0, 1);
      for (const fm of r.flashMats) {
        fm.mat.emissive.setRGB(1, 0.88, 0.78);
        fm.mat.emissiveIntensity = fm.intensity + f * 1.15;
      }
      if (this.flashT <= 0) {
        for (const fm of r.flashMats) {
          fm.mat.emissive.copy(fm.emissive);
          fm.mat.emissiveIntensity = fm.intensity;
        }
        this.flashOn = false;
      }
    }
  }
}
