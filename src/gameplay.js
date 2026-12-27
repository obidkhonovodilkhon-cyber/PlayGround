// Combat simulation: player actions, enemy AI, projectiles and pickups.
// Installed onto the Game prototype so the core game loop stays compact.
import * as THREE from 'three';
import { PLAYER, ATTACKS, SPECIAL, ENEMY_DEFS, rand, clamp, angleDelta, easeOut, smooth } from './defs.js';
import { Character } from './character.js';
import { getWindupPose } from './poses.js';

const TAU = Math.PI * 2;
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();

function clampArena(pos, maxR) {
  const r = Math.hypot(pos.x, pos.z);
  if (r > maxR) { const k = maxR / r; pos.x *= k; pos.z *= k; return true; }
  return false;
}

class Gameplay {
  // ==================================================================== player actions
  _aimAtNearest(range = 8, cone = 0.25) {
    const p = this.player;
    const cfx = -Math.sin(this.camYaw), cfz = -Math.cos(this.camYaw);
    let best = null, bestScore = 1e9;
    for (const e of this.enemies) {
      if (e.state === 'dead' || e.state === 'gone' || e.state === 'spawn') continue;
      const dx = e.pos.x - p.pos.x, dz = e.pos.z - p.pos.z;
      const dist = Math.hypot(dx, dz) || 0.001;
      if (dist > range + e.def.radius) continue;
      const dot = (dx * cfx + dz * cfz) / dist;
      if (dot < cone && dist > 2.3) continue;
      const score = dist - dot * 2.4;
      if (score < bestScore) { bestScore = score; best = e; }
    }
    if (best) {
      p.yaw = Math.atan2(best.pos.x - p.pos.x, best.pos.z - p.pos.z);
    } else {
      p.yaw = this.camYaw + Math.PI;
    }
  }

  _startAttack(step) {
    const p = this.player;
    const def = ATTACKS[step];
    p.guard = false; p.char.guard(false);
    p.state = 'attack'; p.stateT = 0; p.attackStep = step; p.attackHit = false; p.queuedAttack = false;
    p.trailActive = false;
    this._aimAtNearest(8.5, 0.2);
    p.char.setAnim('combo' + step, def.dur, {});
    this.trail.begin(); this.trail.alive = true;
    this.audio.sword(step);
  }

  _doAttack() {
    const p = this.player;
    if (p.dead || this.phase === 'ending' || this.state !== 'playing') return;
    if (p.state === 'special' || p.state === 'hit' || p.state === 'dodge') return;
    if (p.state === 'attack') {
      const def = ATTACKS[p.attackStep];
      if (p.stateT >= def.cancelAt) p.queuedAttack = true;
      return;
    }
    let step = 0;
    if (p.comboTimer > 0) step = (p.attackStep + 1) % 3;
    this._startAttack(step);
  }

  _doDodge() {
    const p = this.player;
    if (p.dead || this.phase === 'ending' || this.state !== 'playing') return;
    if (p.state === 'special' || p.state === 'hit' || p.state === 'dodge') return;
    if (p.state === 'attack' && p.stateT < ATTACKS[p.attackStep].cancelAt) return;
    if (p.dodgeCd > 0) return;

    let ix = 0, iz = 0;
    const k = this.keys;
    if (k.has('KeyW') || k.has('ArrowUp')) iz += 1;
    if (k.has('KeyS') || k.has('ArrowDown')) iz -= 1;
    if (k.has('KeyD') || k.has('ArrowRight')) ix += 1;
    if (k.has('KeyA') || k.has('ArrowLeft')) ix -= 1;
    if (this.touchMove.active) { ix += this.touchMove.x; iz += this.touchMove.y; }
    const fx = -Math.sin(this.camYaw), fz = -Math.cos(this.camYaw);
    const rx = Math.cos(this.camYaw), rz = -Math.sin(this.camYaw);
    let mx = fx * iz + rx * ix, mz = fz * iz + rz * ix;
    const ml = Math.hypot(mx, mz);
    if (ml > 0.15) { mx /= ml; mz /= ml; p.dodgeDirX = mx; p.dodgeDirZ = mz; }
    else { p.dodgeDirX = Math.sin(p.yaw); p.dodgeDirZ = Math.cos(p.yaw); }

    p.trailActive = false; this.trail.end();
    p.guard = false; p.char.guard(false);
    p.state = 'dodge'; p.stateT = 0; p.dodgeCd = PLAYER.dodgeCd; p.invuln = Math.max(p.invuln, PLAYER.dodgeInvuln);
    p.dodgeGhostT = 0;
    if (ml > 0.15) p.yaw = Math.atan2(mx, mz);
    p.char.setAnim('dodge', PLAYER.dodgeDur, {});
    this.audio.dodge();
    this.effects.dustPuff(_v3.set(p.pos.x, 0.05, p.pos.z), 7, 0x5a463a, 1);
    this.effects.sparksBurst(_v3.set(p.pos.x, 0.8, p.pos.z), 0x8fd7ff, 8, 0.8, { gravity: -2 });
  }

  _doSpecial() {
    const p = this.player;
    if (p.dead || this.phase === 'ending' || this.state !== 'playing') return;
    if (p.state === 'special' || p.state === 'hit' || p.state === 'dodge') return;
    if (p.resolve < PLAYER.maxResolve) {
      this.audio.uiBack();
      this.ui.floatText(_v3.set(p.pos.x, 2.15, p.pos.z), 'RESOLVE LOW', 'parry');
      return;
    }
    this._aimAtNearest(10, 0.1);
    p.resolve = 0;
    p.guard = false; p.char.guard(false);
    p.state = 'special'; p.stateT = 0; p.specialHit = false; p.trailActive = false;
    p.invuln = Math.max(p.invuln, SPECIAL.dur * 0.85);
    p.specGhostT = 0;
    p.char.setAnim('special', SPECIAL.dur, {});
    this.trail.begin(); this.trail.alive = true;
    this.audio.special();
    this.ui.announce('居合 · 月蝕<span><small>IAI — ECLIPSE</small></span>', 1.7);
    this.ui.flash(0.35, '#bfe6ff');
    this.slowmoT = Math.max(this.slowmoT, 0.28);
    this.shake = Math.max(this.shake, 0.35);
  }

  _guardDown() {
    const p = this.player;
    if (p.dead || this.phase === 'ending' || this.state !== 'playing') return;
    if (p.state === 'special' || p.state === 'hit' || p.state === 'dodge') return;
    if (p.state === 'attack' && p.stateT < ATTACKS[p.attackStep].cancelAt) return;
    if (p.state === 'attack') { p.trailActive = false; this.trail.end(); p.state = 'idle'; p.stateT = 0; }
    p.guard = true;
    p.parryWindow = PLAYER.parryWindow;
    p.char.guard(true);
    p.char.idle();
  }

  _guardUp() {
    const p = this.player;
    p.guard = false; p.parryWindow = 0;
    if (p.char) p.char.guard(false);
    if (p.state === 'idle' && !p.dead && p.char) p.char.idle();
  }

  _resolvePlayerAttack(def) {
    const p = this.player;
    const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
    const cosHalf = Math.cos((def.arc * Math.PI / 360));
    let hits = 0;
    for (const e of this.enemies) {
      if (e.state === 'dead' || e.state === 'gone' || e.state === 'spawn') continue;
      const dx = e.pos.x - p.pos.x, dz = e.pos.z - p.pos.z;
      const dist = Math.hypot(dx, dz) || 0.001;
      if (dist > def.range + e.def.radius * 0.75) continue;
      const dot = (dx * fx + dz * fz) / dist;
      if (dot < cosHalf && dist > e.def.radius + 0.75) continue;
      const nx = dx / dist, nz = dz / dist;
      this._hitEnemy(e, def.dmg, {
        dirX: nx, dirZ: nz, knock: def.knock, heavy: !!def.heavy && p.attackStep === 2, step: p.attackStep, resolve: def.resolveGain,
      });
      hits++;
    }
    if (hits > 0) {
      const heavy = p.attackStep === 2;
      this.hitstopT = Math.max(this.hitstopT, heavy ? 0.075 : 0.032);
      this.shake = Math.max(this.shake, heavy ? 0.6 : 0.26);
      this.fovKick = Math.max(this.fovKick, heavy ? 2.6 : 1.0);
    }
  }

  _resolveSpecial() {
    const p = this.player;
    const def = SPECIAL;
    this.ui.flash(0.6, '#e6f6ff');
    this.audio.special();
    this.effects.ring(p.pos, { color: 0x9fdcff, from: 0.7, to: def.radius, life: 0.8, opacity: 0.95, double: true, color2: 0xffffff });
    this.effects.ring(p.pos, { color: 0xffbf80, from: 0.4, to: def.radius * 0.72, life: 0.6, opacity: 0.75 });
    const cp = _v3.set(p.pos.x, 1.2, p.pos.z);
    this.effects.sparksBurst(cp, 0xc8eeff, 64, 2.1, { gravity: -3 });
    this.effects.emberBurst(_v3.set(p.pos.x, 0.35, p.pos.z), 34, 1.5, 0xffd08a);
    this.shake = Math.max(this.shake, 1.05);
    this.fovKick = Math.max(this.fovKick, 3.2);
    this.slowmoT = Math.max(this.slowmoT, 0.55);
    this.hitstopT = Math.max(this.hitstopT, 0.085);
    for (const e of this.enemies) {
      if (e.state === 'dead' || e.state === 'gone' || e.state === 'spawn') continue;
      const dx = e.pos.x - p.pos.x, dz = e.pos.z - p.pos.z;
      const dist = Math.hypot(dx, dz) || 0.001;
      if (dist > def.radius + e.def.radius * 0.6) continue;
      const nx = dx / dist, nz = dz / dist;
      this._hitEnemy(e, e.def.boss ? def.bossDmg : def.dmg, {
        dirX: nx, dirZ: nz, knock: def.knock, heavy: true, special: true, resolve: 0,
      });
    }
  }

  _damagePlayer(amount, sourcePos, opts = {}) {
    const p = this.player;
    if (p.dead || this.phase === 'ending' || p.invuln > 0) return 'dodge';
    let dx = p.pos.x - sourcePos.x, dz = p.pos.z - sourcePos.z;
    const l = Math.hypot(dx, dz) || 1;
    dx /= l; dz /= l;
    const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
    const facing = -(fx * dx + fz * dz); // +1 when the attack comes from in front
    const front = facing > 0.05 || l < 1.2;

    if (p.guard && front && !opts.unblockable) {
      if (p.parryWindow > 0) {
        p.parryWindow = 0;
        p.resolve = Math.min(PLAYER.maxResolve, p.resolve + 22);
        p.invuln = Math.max(p.invuln, 0.22);
        const at = _v3.set(p.pos.x - dx * 0.7, 1.35, p.pos.z - dz * 0.7);
        this.effects.ring(p.pos, { color: 0xffe2a8, from: 0.25, to: 2.6, life: 0.42, opacity: 0.95, double: true, color2: 0xbfe8ff });
        this.effects.sparksBurst(at, 0xffe2a8, 26, 1.6, { gravity: -6 });
        this.ui.floatText(_v3.set(p.pos.x, 2.15, p.pos.z), 'PARRY', 'parry');
        this.ui.flash(0.35, '#ffe6b8');
        this.audio.parry();
        p.char.setAnim('parry', 0.34, {});
        this.hitstopT = Math.max(this.hitstopT, 0.09);
        this.slowmoT = Math.max(this.slowmoT, 0.34);
        this.shake = Math.max(this.shake, 0.5);
        this.fovKick = Math.max(this.fovKick, 2);
        return 'parry';
      }
      const chip = Math.max(1, Math.round(amount * 0.22));
      p.hp = Math.max(0, p.hp - chip);
      this.damageTaken += chip;
      p.resolve = Math.min(PLAYER.maxResolve, p.resolve + 5);
      p.hitDirX = dx; p.hitDirZ = dz;
      p.pos.x += dx * 0.34; p.pos.z += dz * 0.34; clampArena(p.pos, 17.4 - 0.9);
      this.audio.guard();
      this.ui.hurt(0.28);
      this.effects.sparksBurst(_v3.set(p.pos.x - dx * 0.6, 1.3, p.pos.z - dz * 0.6), 0xffd48a, 11, 0.9);
      this.shake = Math.max(this.shake, 0.24);
      this.hitstopT = Math.max(this.hitstopT, 0.025);
      if (p.hp <= 0) this._killPlayer();
      return 'guard';
    }

    const dmg = Math.round(amount);
    p.hp = Math.max(0, p.hp - dmg);
    this.damageTaken += dmg;
    p.invuln = 0.68;
    p.guard = false; p.char.guard(false); p.parryWindow = 0;
    p.trailActive = false; this.trail.end();
    p.state = 'hit'; p.stateT = 0; p.hitMaxT = 0.34;
    p.hitDirX = dx; p.hitDirZ = dz; p.hitT = 0.24;
    p.comboTimer = 0; p.attackStep = 0;
    this.combo = 0;
    p.char.setAnim('hit', 0.36, {});
    this.audio.hurt();
    this.ui.hurt(0.78);
    this.ui.floatText(_v3.set(p.pos.x, 2.15, p.pos.z), '-' + dmg, 'hurt');
    this.ui.flash(0.22, '#ff2e1c');
    this.effects.sparksBurst(_v3.set(p.pos.x, 1.25, p.pos.z), 0xff5a3c, 14, 1.1);
    this.shake = Math.max(this.shake, 0.72);
    this.hitstopT = Math.max(this.hitstopT, 0.06);
    if (p.hp <= 0) this._killPlayer();
    return 'hit';
  }

  _killPlayer() {
    const p = this.player;
    if (p.dead) return;
    p.dead = true; p.hp = 0; p.state = 'dead'; p.stateT = 0; p.guard = false;
    p.char.guard(false);
    p.trailActive = false; this.trail.end();
    p.char.setAnim('hit', 1.6, {});
    this._beginEnding(false);
  }

  _beginEnding(win) {
    if (this.phase === 'ending') return;
    this.phase = 'ending'; this.phaseT = 0;
    this.pendingEnd = win ? 'victory' : 'defeat';
    this.endTimer = win ? 2.2 : 2.4;
    this.endT = 0;
    this.pendingWin = win;
    const p = this.player;
    if (win) {
      p.invuln = 99; p.guard = false; p.char.guard(false);
      p.state = 'idle'; p.stateT = 0; p.trailActive = false; this.trail.end();
      p.char.setAnim('parry', 1.15, {});
      this.slowmoT = Math.max(this.slowmoT, 1.2);
      this.ui.flash(0.7, '#ffe9c6');
      this.ui.announce('暁、昇る<span><small>DAWN BREAKS OVER THE PASS</small></span>', 2.3);
      this.audio.waveClear();
      this.effects.ring(p.pos, { color: 0xffd58a, from: 0.6, to: 9, life: 1.5, opacity: 0.95, double: true, color2: 0x8fd7ff });
      this.effects.ring(p.pos, { color: 0x8fd7ff, from: 0.3, to: 5.4, life: 1.0, opacity: 0.8 });
      this.effects.sparksBurst(_v3.set(p.pos.x, 1.3, p.pos.z), 0xffe0a8, 46, 1.5, { gravity: -3 });
      this.effects.emberBurst(_v3.set(p.pos.x, 0.3, p.pos.z), 42, 1.3, 0xffc27a);
    } else {
      this.keys.clear();
      p.dead = true; p.hp = 0; p.state = 'dead'; p.stateT = 0; p.guard = false;
      p.char.guard(false); p.trailActive = false; this.trail.end();
      p.char.setAnim('hit', 1.6, {});
      this.slowmoT = Math.max(this.slowmoT, 1.0);
      this.shake = Math.max(this.shake, 0.8);
      this.ui.hurt(0.9);
      this.audio.enemyDie(true);
      this.effects.ring(p.pos, { color: 0xb02a22, from: 0.4, to: 4.4, life: 1.0, opacity: 0.8 });
      this.effects.sparksBurst(_v3.set(p.pos.x, 1.2, p.pos.z), 0xc02a20, 24, 1.2);
    }
  }

  _spawnPickup(pos, heal, scale = 1) {
    if (this.pickups.length >= 6) return;
    const mesh = new THREE.Mesh(this.pickupGeo, this.pickupMat);
    mesh.scale.setScalar(scale);
    mesh.position.set(pos.x, 1.0, pos.z);
    this.scene.add(mesh);
    this.pickups.push({ mesh, x: pos.x, z: pos.z, t: 0, life: 16, heal, scale });
  }

  // ==================================================================== player update
  _updatePlayer(dt) {
    const p = this.player;
    p.stateT += dt;
    if (p.parryWindow > 0) p.parryWindow = Math.max(0, p.parryWindow - dt);
    if (p.comboTimer > 0) {
      p.comboTimer = Math.max(0, p.comboTimer - dt);
      if (p.comboTimer === 0 && p.state === 'idle') p.attackStep = 0;
    }
    const root = p.char.root;
    const syncRoot = () => { root.position.set(p.pos.x, 0, p.pos.z); root.rotation.set(0, p.yaw, 0); };

    if (p.dead) {
      // collapse onto the stones
      p.char.update(dt, 0);
      const k = smooth(clamp((p.stateT - 0.15) / 0.75, 0, 1));
      root.position.set(p.pos.x, 0, p.pos.z);
      root.rotation.set(-k * 1.32, p.yaw, k * 0.12);
      return;
    }

    if (this.phase === 'ending') {
      p.char.guard(false);
      p.char.update(dt, 0);
      syncRoot();
      return;
    }

    if (p.state === 'hit') {
      if (p.hitT > 0) {
        const f = clamp(p.hitT / 0.24, 0, 1);
        p.pos.x += p.hitDirX * 8.5 * f * dt;
        p.pos.z += p.hitDirZ * 8.5 * f * dt;
        p.hitT = Math.max(0, p.hitT - dt);
        clampArena(p.pos, 17.4 - 0.9);
      }
      p.char.update(dt, 0);
      if (p.stateT >= (p.hitMaxT || 0.34)) { p.state = 'idle'; p.stateT = 0; p.char.idle(); }
      syncRoot();
      return;
    }

    if (p.state === 'dodge') {
      const k = clamp(p.stateT / PLAYER.dodgeDur, 0, 1);
      const sp = PLAYER.dodgeSpeed * (1 - 0.72 * smooth(k));
      p.pos.x += p.dodgeDirX * sp * dt;
      p.pos.z += p.dodgeDirZ * sp * dt;
      clampArena(p.pos, 17.4 - 0.9);
      p.dodgeGhostT -= dt;
      if (p.dodgeGhostT <= 0) {
        p.dodgeGhostT = 0.036;
        this.effects.ghost(p.char.visual, p.char.root, 0x8fd7ff, 0.3, 0.26);
      }
      p.char.update(dt, 8);
      if (p.stateT >= PLAYER.dodgeDur) {
        p.state = 'idle'; p.stateT = 0; p.char.idle();
        p.invuln = Math.max(p.invuln, 0.05);
      }
      syncRoot();
      return;
    }

    if (p.state === 'attack') {
      const def = ATTACKS[p.attackStep];
      const step = p.attackStep;
      if (p.stateT <= def.hitAt + 0.025) {
        const s = def.lunge * clamp(dt / Math.max(0.01, def.hitAt), 0, 1) * (p.stateT < def.hitAt ? 1 : 0.25);
        p.pos.x += Math.sin(p.yaw) * s;
        p.pos.z += Math.cos(p.yaw) * s;
        clampArena(p.pos, 17.4 - 0.9);
      }
      const trailOn = p.stateT > def.hitAt * 0.32 && p.stateT < def.dur * def.trailEnd;
      if (trailOn) {
        p.trailActive = true;
        p.char.update(dt, 2.5);
        if (p.char.bladeWorld(_v1, _v2)) this.trail.push(_v1, _v2, this.envTime);
      } else {
        if (p.trailActive && p.stateT >= def.dur * def.trailEnd) { p.trailActive = false; this.trail.end(); }
        p.char.update(dt, 2);
      }
      if (!p.attackHit && p.stateT >= def.hitAt) {
        p.attackHit = true;
        this._resolvePlayerAttack(def);
      }
      if (p.stateT >= def.dur) {
        p.trailActive = false; this.trail.end();
        if (p.queuedAttack) {
          this._startAttack((step + 1) % 3);
        } else {
          p.state = 'idle'; p.stateT = 0; p.comboTimer = 0.34; p.char.idle();
        }
      }
      syncRoot();
      return;
    }

    if (p.state === 'special') {
      if (p.stateT < SPECIAL.hitAt) {
        p.pos.x += Math.sin(p.yaw) * 1.5 * dt;
        p.pos.z += Math.cos(p.yaw) * 1.5 * dt;
        clampArena(p.pos, 17.4 - 0.9);
      }
      p.specGhostT = (p.specGhostT ?? 0) - dt;
      if (p.specGhostT <= 0) {
        p.specGhostT = 0.07;
        this.effects.ghost(p.char.visual, p.char.root, 0x8fd7ff, 0.24, 0.28);
      }
      const trailOn = p.stateT > SPECIAL.hitAt * 0.3 && p.stateT < SPECIAL.hitAt + 0.44;
      if (trailOn) {
        p.trailActive = true;
        p.char.update(dt, 2);
        if (p.char.bladeWorld(_v1, _v2)) this.trail.push(_v1, _v2, this.envTime);
      } else {
        if (p.trailActive) { p.trailActive = false; this.trail.end(); }
        p.char.update(dt, 2);
      }
      if (!p.specialHit && p.stateT >= SPECIAL.hitAt) {
        p.specialHit = true;
        this._resolveSpecial();
      }
      if (p.stateT >= SPECIAL.dur) {
        p.state = 'idle'; p.stateT = 0; p.char.idle();
        p.trailActive = false; this.trail.end();
        p.comboTimer = 0.25;
      }
      syncRoot();
      return;
    }

    // ---------------- free movement (idle / guard)
    let ix = 0, iz = 0;
    const k = this.keys;
    if (k.has('KeyW') || k.has('ArrowUp')) iz += 1;
    if (k.has('KeyS') || k.has('ArrowDown')) iz -= 1;
    if (k.has('KeyD') || k.has('ArrowRight')) ix += 1;
    if (k.has('KeyA') || k.has('ArrowLeft')) ix -= 1;
    if (this.touchMove.active) { ix += this.touchMove.x; iz += this.touchMove.y; }
    let il = Math.hypot(ix, iz);
    if (il > 1) { ix /= il; iz /= il; il = 1; }
    const cfx = -Math.sin(this.camYaw), cfz = -Math.cos(this.camYaw);
    const crx = Math.cos(this.camYaw), crz = -Math.sin(this.camYaw);
    const mx = cfx * iz + crx * ix, mz = cfz * iz + crz * ix;
    const ml = Math.min(1, Math.hypot(mx, mz));
    let moveSpeed = 0;
    if (ml > 0.08) {
      const nx = mx / (Math.hypot(mx, mz) || 1), nz = mz / (Math.hypot(mx, mz) || 1);
      moveSpeed = (p.guard ? PLAYER.guardSpeed : PLAYER.speed) * ml;
      p.pos.x += nx * moveSpeed * dt;
      p.pos.z += nz * moveSpeed * dt;
      clampArena(p.pos, 17.4 - 0.9);
      p.lastMoveX = nx; p.lastMoveZ = nz;
      p.yaw += angleDelta(p.yaw, Math.atan2(nx, nz)) * Math.min(1, dt * 14);
      p.stepT = (p.stepT || 0) - dt;
      if (p.stepT <= 0) {
        p.stepT = p.guard ? 0.34 : 0.23;
        this.effects.dustPuff(_v3.set(p.pos.x, 0.04, p.pos.z), 2, 0x4a3b33, 0.55);
      }
    }
    p.char.guard(p.guard);
    p.char.update(dt, moveSpeed);
    syncRoot();
  }

  // ==================================================================== enemies: spawning & damage
  _spawnEnemy(kind) {
    const def = ENEMY_DEFS[kind];
    if (!def) return;
    const p = this.player;
    const fYaw = this.camYaw + Math.PI;
    let x = 0, z = -9, ok = false;
    for (let t = 0; t < 28 && !ok; t++) {
      const a = fYaw + rand(-1.35, 1.35);
      const r = rand(10.2, 14.2);
      x = Math.sin(a) * r; z = Math.cos(a) * r;
      if (Math.hypot(x, z) > 17.4 - 2.4) continue;
      if (Math.hypot(x - p.pos.x, z - p.pos.z) < 6.6) continue;
      let clear = true;
      for (const o of this.enemies) if (o.state !== 'dead' && o.state !== 'gone' && Math.hypot(o.pos.x - x, o.pos.z - z) < 1.8) { clear = false; break; }
      if (clear) ok = true;
    }
    if (!ok) {
      const r = 10.8;
      x = clamp(p.pos.x + Math.sin(fYaw) * 8.5, -r, r) * 0.4;
      z = -11.2;
    }
    const char = new Character(kind);
    const pos = new THREE.Vector3(x, 0, z);
    const yaw = Math.atan2(p.pos.x - x, p.pos.z - z);
    char.root.position.set(x, -2.0, z);
    char.root.rotation.set(0, yaw, 0);
    this.scene.add(char.root);
    const e = {
      id: this.nextEnemyId++, def, char, kind, pos, yaw,
      hp: def.hp, maxHp: def.hp, state: 'spawn', stateT: 0, spawnDur: def.rise || 0.9, spawnFxT: 0,
      cd: rand(0.45, 1.0), windupT: 0, style: def.style || 'overhead', attackDir: yaw, hitDone: false,
      staggerT: 0, poise: 0, knockX: 0, knockZ: 0, deadT: 0, removed: false, fallDir: 1,
      tele: null, orbit: Math.random() < 0.5 ? -1 : 1, orbitT: rand(2, 5), moveSpeed: 0,
      dashCd: def.boss ? 1.6 : 0, slamCd: def.boss ? 1.2 : 0, enraged: false, slamRad: 4.4,
    };
    this.enemies.push(e);
    this.effects.ashBurst(pos, 0x3a2c2c, def.boss ? 30 : 10, def.boss ? 1.8 : 0.9);
    if (def.boss) this.shake = Math.max(this.shake, 0.35);
  }

  _hitEnemy(e, dmg, opts = {}) {
    if (!e || e.state === 'dead' || e.state === 'gone' || e.state === 'spawn') return false;
    const def = e.def, p = this.player;
    const amount = Math.max(1, Math.round(dmg));
    e.hp = Math.max(0, e.hp - amount);
    e.char.flash(opts.special ? 1.4 : opts.heavy ? 1.1 : 0.8);

    this.combo += 1;
    this.comboT = 2.4;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    const mult = 1 + Math.min(30, Math.max(0, this.combo - 1)) * 0.05;
    this.score += Math.round(amount * 1.25 * mult);
    if (opts.resolve) p.resolve = Math.min(PLAYER.maxResolve, p.resolve + opts.resolve);

    const yOff = def.boss ? 2.5 : def.kind === 'brute' ? 1.85 : 1.55;
    this.ui.floatText(_v3.set(e.pos.x, yOff, e.pos.z), String(amount), opts.special ? 'special' : '');

    const dirX = opts.dirX ?? 0, dirZ = opts.dirZ ?? 0;
    const kr = def.knockRes ?? 0.8;
    const knock = (opts.knock ?? 1.5) * kr;
    e.knockX += dirX * knock * 7.2;
    e.knockZ += dirZ * knock * 7.2;

    const impact = _v3.set(e.pos.x - dirX * def.radius * 0.45, def.boss ? 1.9 : 1.25, e.pos.z - dirZ * def.radius * 0.45);
    const col = opts.special ? 0xbfe9ff : opts.heavy ? 0xffd08a : 0xffb070;
    this.effects.sparksBurst(impact, col, opts.special ? 22 : opts.heavy ? 18 : 9, opts.special ? 1.5 : opts.heavy ? 1.3 : 0.85, { dirX: -dirX, dirZ: -dirZ });
    this.audio.hit(!!(opts.heavy || opts.special));

    if (!opts.muteStop) {
      this.hitstopT = Math.max(this.hitstopT, opts.special ? 0.085 : opts.heavy ? 0.055 : 0.02);
      this.shake = Math.max(this.shake, opts.special ? 0.9 : opts.heavy ? 0.55 : 0.22);
      this.fovKick = Math.max(this.fovKick, opts.heavy ? 2.2 : 0.8);
    }

    if (e.hp <= 0) { this._killEnemy(e, opts); return true; }

    e.poise += amount * (opts.heavy || opts.special ? 1.6 : 1);
    if (!def.boss) {
      const poiseMax = def.poiseMax || 40;
      const shouldStagger = e.poise >= poiseMax || ((opts.heavy || opts.special) && def.kind !== 'brute');
      if (shouldStagger) this._staggerEnemy(e, def.kind === 'brute' ? 0.55 : 0.82);
    }
    return true;
  }

  _staggerEnemy(e, dur) {
    if (!e || e.state === 'dead' || e.state === 'gone' || e.state === 'spawn') return;
    e.state = 'stagger'; e.stateT = 0; e.staggerT = dur; e.poise = 0; e.hitDone = true;
    this._destroyTelegraph(e);
    e.char.setAnim('stagger', dur, {});
    if (e.def.boss) { e.dashCd = Math.max(e.dashCd || 0, 1.4); e.cd = Math.max(e.cd || 0, 0.5); }
    this.effects.sparksBurst(_v3.set(e.pos.x, 1.3, e.pos.z), 0xffe0a0, 10, 1.1, { gravity: -4 });
  }

  _killEnemy(e, opts = {}) {
    if (e.state === 'dead' || e.state === 'gone') return;
    const def = e.def;
    e.state = 'dead'; e.stateT = 0; e.deadT = 0; e.hp = 0; e.removed = false;
    e.fallDir = Math.random() < 0.5 ? -1 : 1;
    e.nextAsh = 0.25;
    this._destroyTelegraph(e);
    this.kills += 1;
    this.combo += 1; this.comboT = 2.7;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    const mult = 1 + Math.min(30, Math.max(0, this.combo - 1)) * 0.05;
    this.score += Math.round(def.score * mult);
    this.player.resolve = Math.min(PLAYER.maxResolve, this.player.resolve + (def.boss ? 25 : 5));

    const pos = _v3.set(e.pos.x, def.boss ? 1.8 : 1.25, e.pos.z);
    if (def.boss) {
      this.audio.enemyDie(true);
      this.effects.emberBurst(pos, 64, 1.9, 0xff8a44);
      this.effects.ashBurst(e.pos, 0x2a1c1a, 34, 2.3);
      this.effects.sparksBurst(pos, 0xffd08a, 54, 2.0, { gravity: -4 });
      this.effects.ring(e.pos, { color: 0xffc27a, from: 0.6, to: 10, life: 1.15, opacity: 0.95, double: true, color2: 0xff4a22 });
      this.slowmoT = Math.max(this.slowmoT, 0.9);
      this.hitstopT = Math.max(this.hitstopT, 0.12);
      this.shake = Math.max(this.shake, 1.3);
      this.ui.flash(0.8, '#ffe4c8');
      this.ui.announce('将軍、討ち取ったり<span><small>THE ASHEN SHOGUN IS SLAIN</small></span>', 2.2);
      this._spawnPickup(e.pos, 40, 1.7);
    } else {
      this.audio.enemyDie(def.kind === 'brute');
      const big = def.kind === 'brute';
      this.effects.ashBurst(e.pos, big ? 0x3a2422 : 0x30262a, big ? 28 : 14, big ? 1.6 : 1.0);
      this.effects.emberBurst(pos, big ? 26 : 12, big ? 1.25 : 0.8, 0xff7a3c);
      this.effects.sparksBurst(pos, 0xffa060, 12, 1.0);
      this.shake = Math.max(this.shake, big ? 0.55 : 0.24);
      this.hitstopT = Math.max(this.hitstopT, big ? 0.08 : 0.035);
      if (this.player.hp < PLAYER.maxHp - 5 && Math.random() < (big ? 0.58 : 0.25)) {
        this._spawnPickup(e.pos, big ? 22 : 12, 1);
      }
    }
  }

  _updateDeadVisual(e) {
    const dur = e.def.boss ? 2.7 : 1.3;
    const k = smooth(clamp(e.deadT / 0.52, 0, 1));
    const sink = Math.max(0, e.deadT - 0.8) * (e.def.boss ? 0.55 : 0.8);
    e.char.root.rotation.set((e.fallDir || 1) * -k * 1.42, e.yaw, (e.fallDir || 1) * k * 0.08);
    e.char.root.position.set(e.pos.x, e.pos.y - sink, e.pos.z);
    const s = e.char.cfg.scale * (1 - 0.12 * clamp((e.deadT - (dur - 0.5)) / 0.5, 0, 1));
    e.char.root.scale.setScalar(s);
    if (e.deadT > e.nextAsh) {
      e.nextAsh = e.deadT + (e.def.boss ? 0.1 : 0.18);
      const pos = _v3.set(e.pos.x, 0.45, e.pos.z);
      this.effects.ashBurst(pos, 0x241a1c, e.def.boss ? 6 : 2, e.def.radius * 0.75);
    }
    if (e.deadT >= dur && !e.removed) {
      e.removed = true; e.state = 'gone';
      this.scene.remove(e.char.root);
    }
  }

  // ==================================================================== telegraphs
  _createTelegraph(e) {
    this._destroyTelegraph(e);
    const def = e.def;
    const color = def.boss ? 0xff361a : e.style === 'shoot' ? 0xffb050 : 0xff6034;
    const edgeColor = def.boss ? 0xffa070 : 0xffdcae;
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const matEdge = new THREE.MeshBasicMaterial({ color: edgeColor, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const group = new THREE.Group();
    group.position.set(e.pos.x, 0.055, e.pos.z);
    group.rotation.y = e.attackDir;
    let kind = 'sector';

    if (e.style === 'slam') {
      kind = 'aoe';
      const r = e.slamRad || 4.4;
      const fill = new THREE.Mesh(new THREE.CircleGeometry(r, 48), mat);
      fill.rotation.x = Math.PI / 2; group.add(fill);
      const edge = new THREE.Mesh(new THREE.RingGeometry(r - 0.18, r, 64), matEdge);
      edge.rotation.x = Math.PI / 2; edge.position.y = 0.01; group.add(edge);
    } else if (e.style === 'dash' || e.style === 'shoot') {
      kind = 'lane';
      const len = e.style === 'dash' ? def.dashSpeed * def.strikeDur * 0.98 : 19;
      const w = e.style === 'dash' ? def.radius * 2 + 0.6 : 0.64;
      const fill = new THREE.Mesh(new THREE.PlaneGeometry(w, len), mat);
      fill.rotation.x = Math.PI / 2; fill.position.z = len / 2; group.add(fill);
      for (const sx of [-1, 1]) {
        const rail = new THREE.Mesh(new THREE.PlaneGeometry(0.11, len), matEdge);
        rail.rotation.x = Math.PI / 2; rail.position.set(sx * w * 0.5, 0.01, len / 2); group.add(rail);
      }
    } else {
      kind = 'sector';
      const arc = (def.hitArc ?? 120) * Math.PI / 180;
      const r = def.hitRange ?? 3.4;
      const start = Math.PI / 2 - arc / 2;
      const fill = new THREE.Mesh(new THREE.CircleGeometry(r, 32, start, arc), mat);
      fill.rotation.x = Math.PI / 2; group.add(fill);
      const edge = new THREE.Mesh(new THREE.RingGeometry(r - 0.16, r, 32, 1, start, arc), matEdge);
      edge.rotation.x = Math.PI / 2; edge.position.y = 0.01; group.add(edge);
    }
    this.scene.add(group);
    e.tele = { group, mat, matEdge, kind, t: 0 };
  }

  _updateTelegraph(e) {
    const t = e.tele;
    if (!t) return;
    let op, grow = 1;
    if (e.state === 'windup') {
      const k = clamp(e.stateT / Math.max(0.01, e.windupT), 0, 1);
      op = (0.12 + 0.3 * k) * (0.8 + 0.2 * Math.sin(this.envTime * 30));
      if (k > 0.86) op += 0.14 * (0.5 + 0.5 * Math.sin(this.envTime * 62));
      grow = 0.84 + 0.16 * easeOut(k);
      if (t.kind === 'sector') t.group.rotation.y = e.yaw;
    } else {
      const k = clamp(e.stateT / Math.max(0.05, e.def.strikeDur), 0, 1);
      op = 0.4 * (1 - k) * (1 - k);
    }
    t.mat.opacity = op;
    t.matEdge.opacity = Math.min(0.95, op * 3.0);
    t.group.scale.set(grow, 1, grow);
  }

  _destroyTelegraph(e) {
    const t = e.tele;
    if (!t) return;
    this.scene.remove(t.group);
    t.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    t.mat.dispose(); t.matEdge.dispose();
    e.tele = null;
  }

  // ==================================================================== enemy update & AI
  _updateEnemies(dt) {
    const p = this.player;
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.state === 'gone') { this.enemies.splice(i, 1); continue; }
      if (e.state === 'dead') {
        e.deadT += dt;
        this._updateDeadVisual(e);
        if (e.removed) this.enemies.splice(i, 1);
        continue;
      }
      e.stateT += dt;
      if (e.cd > 0) e.cd = Math.max(0, e.cd - dt);
      if (e.dashCd > 0) e.dashCd = Math.max(0, e.dashCd - dt);
      if (e.slamCd > 0) e.slamCd = Math.max(0, e.slamCd - dt);

      // knockback / stagger slide
      if (Math.abs(e.knockX) > 0.02 || Math.abs(e.knockZ) > 0.02) {
        e.pos.x += e.knockX * dt; e.pos.z += e.knockZ * dt;
        const f = Math.exp(-dt * 7.5);
        e.knockX *= f; e.knockZ *= f;
        clampArena(e.pos, 17.4 - 0.9);
      }

      if (e.state === 'spawn') {
        const k = clamp(e.stateT / e.spawnDur, 0, 1);
        const y = -2.05 * (1 - easeOut(k));
        e.char.root.position.set(e.pos.x, y, e.pos.z);
        e.char.root.rotation.set(0, e.yaw, 0);
        e.char.idle(); e.char.update(dt, 0);
        e.spawnFxT -= dt;
        if (e.spawnFxT <= 0) {
          e.spawnFxT = e.def.boss ? 0.085 : 0.14;
          _v3.set(e.pos.x + rand(-0.5, 0.5), Math.max(0.05, y + 0.9), e.pos.z + rand(-0.5, 0.5));
          this.effects.ashBurst(_v3, 0x3a2b2b, e.def.boss ? 5 : 2, e.def.radius * 0.85);
        }
        if (k >= 1) {
          e.state = 'chase'; e.stateT = 0; e.cd = 0.45 + Math.random() * 0.45;
          e.char.root.position.set(e.pos.x, 0, e.pos.z);
          this.effects.ring(e.pos, { color: e.def.boss ? 0xff3a1c : 0xff6a3a, from: 0.4, to: e.def.radius * 3.4, life: 0.55, opacity: 0.7 });
          this.effects.dustPuff(e.pos, e.def.boss ? 14 : 6, 0x40302a, 1.1);
          if (e.def.boss) this.shake = Math.max(this.shake, 0.5);
        }
        continue;
      }

      const dx = p.pos.x - e.pos.x, dz = p.pos.z - e.pos.z;
      const dist = Math.hypot(dx, dz) || 0.0001;
      const toYaw = Math.atan2(dx, dz);
      if (e.orbitT === undefined) { e.orbitT = rand(2, 5); e.orbit = Math.random() < 0.5 ? -1 : 1; }
      e.orbitT -= dt;
      if (e.orbitT <= 0) { e.orbitT = rand(2.6, 5.5); e.orbit *= -1; }
      e.moveSpeed = 0;

      if (p.dead && e.state === 'chase') {
        e.char.idle(); e.char.update(dt, 0);
      } else if (e.state === 'chase' || e.state === 'idle') {
        e.moveSpeed = this._enemyChase(e, dx, dz, dist, toYaw, dt);
      } else if (e.state === 'windup') {
        this._enemyWindup(e, toYaw, dt);
      } else if (e.state === 'strike') {
        this._enemyStrike(e, dx, dz, dist, dt);
      } else if (e.state === 'recover') {
        e.yaw += angleDelta(e.yaw, toYaw) * Math.min(1, dt * 2.5);
        e.char.update(dt, 0);
        if (e.state === 'recover' && e.stateT >= e.recoverT) {
          e.state = 'chase'; e.stateT = 0; e.char.idle();
        }
      } else if (e.state === 'stagger') {
        e.char.update(dt, 0);
        if (e.state === 'stagger' && e.stateT >= e.staggerT) {
          e.state = 'chase'; e.stateT = 0; e.cd = Math.max(e.cd, 0.35); e.char.idle();
        }
      }

      if (e.state !== 'dead' && e.state !== 'gone') {
        // spawn handled above; all other live states stand on the ground
        e.char.root.position.set(e.pos.x, 0, e.pos.z);
        e.char.root.rotation.set(0, e.yaw, 0);
      }
    }
  }

  _moveEnemy(e, nx, nz, speed, dt) {
    let l = Math.hypot(nx, nz);
    if (l < 1e-5) return;
    nx /= l; nz /= l;
    const r = Math.hypot(e.pos.x, e.pos.z) || 0.001;
    if (r > 17.4 - 3.2) {
      const w = (r - (17.4 - 3.2)) / 3.2;
      nx -= (e.pos.x / r) * w * 1.8;
      nz -= (e.pos.z / r) * w * 1.8;
      l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
    }
    e.pos.x += nx * speed * dt; e.pos.z += nz * speed * dt;
    clampArena(e.pos, 17.4 - 0.95);
  }

  _canEnemyAttack(e) {
    let active = 0;
    for (const o of this.enemies) {
      if (o === e || o.state === 'dead' || o.state === 'gone') continue;
      if (o.state === 'windup' || o.state === 'strike') active++;
    }
    if (active >= 2) return false;
    if (e.def.boss) return active < 2;
    // don't let two regular enemies both unleash while a boss is already swinging
    if (active >= 1 && this.enemies.some((o) => o !== e && o.def.boss && (o.state === 'windup' || o.state === 'strike'))) return false;
    return true;
  }

  _enemyChase(e, dx, dz, dist, toYaw, dt) {
    const def = e.def;
    if (def.boss && !e.enraged && e.hp <= e.maxHp * 0.5) {
      e.enraged = true;
      e.char.flash(1.2);
      this.ui.announce('将軍、猛る<span><small>KUROGANE — SECOND BREATH</small></span>', 1.9);
      this.effects.ring(e.pos, { color: 0xff3a1c, from: 0.5, to: 5.6, life: 0.75, opacity: 0.85, double: true, color2: 0xffc27a });
      this.effects.emberBurst(_v3.set(e.pos.x, 0.8, e.pos.z), 50, 1.35, 0xff5a2a);
      this.audio.telegraph();
      this.shake = Math.max(this.shake, 0.5);
    }
    const speed = def.speed * (e.enraged ? 1.22 : 1);
    const nx = dx / dist, nz = dz / dist;

    if (def.kind === 'archer') {
      e.yaw += angleDelta(e.yaw, toYaw) * Math.min(1, dt * 7);
      if (dist < 7.2) { this._moveEnemy(e, -nx, -nz, speed, dt); return speed * 0.9; }
      if (dist > 14.2) { this._moveEnemy(e, nx, nz, speed, dt); return speed * 0.9; }
      const tx = -nz * e.orbit, tz = nx * e.orbit;
      this._moveEnemy(e, tx, tz, speed * 0.42, dt);
      if (e.cd <= 0 && dist <= def.attackRange && this._canEnemyAttack(e)) {
        e.yaw = toYaw; e.attackDir = toYaw;
        this._beginEnemyAttack(e, 'shoot', def.windup);
      }
      return speed * 0.42;
    }

    // ---------------- melee decision
    if (e.cd <= 0 && this._canEnemyAttack(e)) {
      if (def.boss) {
        if (dist > 5.7 && dist < 13.8 && e.dashCd <= 0) {
          e.yaw = toYaw; e.attackDir = toYaw; e.dashCd = e.enraged ? 3.2 : 4.8;
          this._beginEnemyAttack(e, 'dash', e.enraged ? 0.78 : 0.96);
          return 0;
        }
        if (dist <= def.attackRange + 0.35) {
          e.yaw = toYaw; e.attackDir = toYaw;
          if (dist <= 4.9 && e.slamCd <= 0 && Math.random() < (e.enraged ? 0.48 : 0.32)) {
            e.slamRad = 4.4; e.slamCd = e.enraged ? 3.0 : 4.2;
            this._beginEnemyAttack(e, 'slam', e.enraged ? 0.86 : 1.08);
          } else {
            this._beginEnemyAttack(e, 'sweep', e.enraged ? 0.68 : 0.84);
          }
          return 0;
        }
      } else if (dist <= def.attackRange + 0.25) {
        let style = def.style || 'overhead';
        if (def.styles) style = def.styles[Math.floor(Math.random() * def.styles.length)];
        e.yaw = toYaw; e.attackDir = toYaw;
        this._beginEnemyAttack(e, style, def.windup);
        return 0;
      }
    }

    e.yaw += angleDelta(e.yaw, toYaw) * Math.min(1, dt * 6.5);
    const range = def.attackRange * 0.86;
    if (dist > range) {
      const strafe = e.orbit * clamp((dist - range) / 4, 0, 1) * 0.32;
      this._moveEnemy(e, nx - nz * strafe, nz + nx * strafe, speed, dt);
      return speed;
    }
    const tx = -nz * e.orbit, tz = nx * e.orbit;
    this._moveEnemy(e, tx, tz, speed * 0.38, dt);
    return speed * 0.38;
  }

  _beginEnemyAttack(e, style, windup) {
    if (!e || e.state === 'dead' || e.state === 'gone') return;
    e.state = 'windup'; e.stateT = 0; e.windupT = Math.max(0.22, windup);
    e.style = style; e.hitDone = false;
    if (style !== 'dash' && style !== 'shoot') e.attackDir = e.yaw;
    e.char.setAnim('windup', e.windupT, { style });
    this._createTelegraph(e);
    this.audio.telegraph();
  }

  _enemyWindup(e, toYaw, dt) {
    const style = e.style;
    if (style !== 'dash' && style !== 'shoot') {
      const remaining = e.windupT - e.stateT;
      if (remaining > 0.16) {
        e.yaw += angleDelta(e.yaw, toYaw) * Math.min(1, dt * 5.5);
        e.attackDir = e.yaw;
      }
    }
    this._updateTelegraph(e);
    e.char.update(dt, 0);
    if (e.state !== 'windup' || e.stateT < e.windupT) return;

    if (style === 'shoot') {
      e.yaw = e.attackDir;
      e.state = 'strike'; e.stateT = 0; e.hitDone = true;
      this._destroyTelegraph(e);
      this._fireArrow(e);
      e.char.setAnim('strike', e.def.strikeDur, { style: 'shoot', fromPose: getWindupPose(e.char.rig, e.char.B, 'shoot') });
    } else {
      e.attackDir = e.yaw;
      e.state = 'strike'; e.stateT = 0; e.hitDone = false;
      e.char.setAnim('strike', e.def.strikeDur, { style, fromPose: getWindupPose(e.char.rig, e.char.B, style) });
      if (style === 'dash') {
        e.yaw = e.attackDir; e.dashGhostT = 0;
        this.audio.slam();
      } else if (style === 'slam') {
        this.audio.slam();
      }
    }
  }

  _enemyStrike(e, dx, dz, dist, dt) {
    const def = e.def, style = e.style;
    e.yaw = e.attackDir;
    this._updateTelegraph(e);

    if (style === 'dash') {
      const sp = def.dashSpeed * (e.enraged ? 1.1 : 1);
      e.pos.x += Math.sin(e.attackDir) * sp * dt;
      e.pos.z += Math.cos(e.attackDir) * sp * dt;
      clampArena(e.pos, 17.4 - 0.95);
      e.dashGhostT -= dt;
      if (e.dashGhostT <= 0) {
        e.dashGhostT = 0.045;
        this.effects.ghost(e.char.visual, e.char.root, 0xff3a1c, 0.26, 0.3);
        this.effects.dustPuff(e.pos, 2, 0x3a2822, 0.7);
      }
      if (!e.hitDone && !this.player.dead) {
        const pdx = this.player.pos.x - e.pos.x, pdz = this.player.pos.z - e.pos.z;
        if (Math.hypot(pdx, pdz) < def.dashHit + PLAYER.radius) {
          const res = this._damagePlayer(def.dashDmg, e.pos, { attacker: e });
          if (res === 'parry') {
            this._staggerEnemy(e, 1.25);
            e.knockX -= Math.sin(e.attackDir) * 26; e.knockZ -= Math.cos(e.attackDir) * 26;
            return;
          }
          if (res !== 'dodge') {
            e.hitDone = true;
            this.effects.sparksBurst(_v3.set(this.player.pos.x, 1.3, this.player.pos.z), 0xffd08a, 18, 1.4);
          }
        }
      }
      e.char.update(dt, 7.5);
    } else {
      // short forward commit for melee swings (not arrows)
      if (style !== 'shoot' && e.stateT < def.hitAt) {
        const push = def.boss ? 1.9 : def.kind === 'brute' ? 1.2 : 1.0;
        e.pos.x += Math.sin(e.yaw) * push * dt; e.pos.z += Math.cos(e.yaw) * push * dt;
        clampArena(e.pos, 17.4 - 0.95);
      }
      e.char.update(dt, style === 'shoot' ? 0 : 1.5);
      if (!e.hitDone && style !== 'shoot' && e.stateT >= def.hitAt) {
        e.hitDone = true;
        this._resolveEnemyHit(e);
        if (e.state !== 'strike') return; // parried → staggered
      }
    }

    if (e.state === 'strike' && e.stateT >= def.strikeDur) {
      this._destroyTelegraph(e);
      e.state = 'recover'; e.stateT = 0;
      e.recoverT = def.recover * (e.enraged ? 0.8 : 1);
      e.cd = rand(def.cdMin, def.cdMax) * (e.enraged ? 0.66 : 1);
      e.char.idle();
      if (style === 'dash') {
        this.effects.ring(e.pos, { color: 0xff4a22, from: 0.4, to: 3.6, life: 0.5, opacity: 0.7 });
        this.effects.dustPuff(e.pos, 8, 0x3a2a24, 1);
        if (Math.hypot(this.player.pos.x - e.pos.x, this.player.pos.z - e.pos.z) < 8) this.shake = Math.max(this.shake, 0.28);
      }
    }
  }

  _resolveEnemyHit(e) {
    const p = this.player, def = e.def, style = e.style;
    if (p.dead) return;
    if (style === 'slam') {
      const r = e.slamRad || 4.4;
      const dist = Math.hypot(p.pos.x - e.pos.x, p.pos.z - e.pos.z);
      this.audio.slam();
      this.effects.ring(e.pos, { color: def.boss ? 0xff3a22 : 0xff6a3a, from: 0.5, to: r * 1.06, life: 0.55, opacity: 0.95, double: true, color2: 0xffd08a });
      this.effects.ring(e.pos, { color: 0xffa050, from: 0.2, to: r * 0.62, life: 0.4, opacity: 0.7 });
      this.effects.dustPuff(e.pos, 14, 0x3a2c26, 1.4);
      this.effects.sparksBurst(_v3.set(e.pos.x, 0.28, e.pos.z), 0xffa050, 20, 1.25, { gravity: -6 });
      this.shake = Math.max(this.shake, clamp(1 - dist / 14, 0.22, 0.8));
      this.hitstopT = Math.max(this.hitstopT, 0.035);
      if (!p.dead && dist <= r + PLAYER.radius * 0.35) {
        const res = this._damagePlayer(def.dmg + (def.boss ? 5 : 0), e.pos, { attacker: e });
        if (res === 'parry') {
          this._staggerEnemy(e, def.boss ? 1.15 : 1.4);
          e.knockX -= Math.sin(e.yaw) * 18; e.knockZ -= Math.cos(e.yaw) * 18;
        }
      }
      return;
    }
    // sector strike
    const dx = p.pos.x - e.pos.x, dz = p.pos.z - e.pos.z;
    const dist = Math.hypot(dx, dz) || 0.0001;
    const fx = Math.sin(e.yaw), fz = Math.cos(e.yaw);
    const arc = def.hitArc ?? 120;
    const cosHalf = Math.cos(arc * Math.PI / 360);
    const dot = (dx * fx + dz * fz) / dist;
    if (dist <= (def.hitRange ?? 3.4) + PLAYER.radius * 0.45 && (dot >= cosHalf || dist < def.radius + PLAYER.radius * 0.8)) {
      const res = this._damagePlayer(def.dmg + (e.enraged ? 4 : 0), e.pos, { attacker: e });
      if (res === 'parry') {
        this._staggerEnemy(e, def.boss ? 1.15 : 1.35);
        e.knockX -= Math.sin(e.yaw) * 20; e.knockZ -= Math.cos(e.yaw) * 20;
      } else if (res === 'guard') {
        e.knockX -= Math.sin(e.yaw) * 8; e.knockZ -= Math.cos(e.yaw) * 8;
      }
    }
  }

  _fireArrow(e) {
    const mesh = this.arrowGeo.clone(true);
    const def = e.def;
    const dx = Math.sin(e.attackDir), dz = Math.cos(e.attackDir);
    const x = e.pos.x + dx * 0.9, z = e.pos.z + dz * 0.9;
    mesh.position.set(x, 1.28, z);
    mesh.rotation.set(0, e.attackDir, 0);
    this.scene.add(mesh);
    this.projectiles.push({
      mesh, x, z, dx, dz, speed: e.enraged ? 25 : 22.5, dmg: def.dmg, t: 0, life: 2.6, trailT: 0,
    });
    this.audio.arrow();
  }

  _updateProjectiles(dt) {
    const p = this.player;
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const a = this.projectiles[i];
      a.t += dt;
      a.x += a.dx * a.speed * dt;
      a.z += a.dz * a.speed * dt;
      a.mesh.position.set(a.x, 1.28, a.z);
      a.mesh.rotation.y = Math.atan2(a.dx, a.dz);
      a.trailT -= dt;
      if (a.trailT <= 0) {
        a.trailT = 0.035;
        this.effects.sparks.spawn({
          x: a.x - a.dx * 0.6, y: 1.28 + rand(-0.05, 0.05), z: a.z - a.dz * 0.6,
          vx: -a.dx * 0.6, vy: rand(0.05, 0.3), vz: -a.dz * 0.6,
          color: 0xff8a48, s0: 0.12, s1: 0.01, life: 0.24, gravity: 0, drag: 1.5, alpha: 0.85,
        });
      }
      let remove = a.t > a.life || Math.hypot(a.x, a.z) > 17.4 + 3;
      if (!remove && !p.dead) {
        const ddx = p.pos.x - a.x, ddz = p.pos.z - a.z;
        if (Math.hypot(ddx, ddz) < 0.62) {
          _v3.set(a.x - a.dx * 2.4, 1.2, a.z - a.dz * 2.4);
          const res = this._damagePlayer(a.dmg, _v3);
          if (res !== 'dodge') {
            remove = true;
            if (res === 'parry') {
              this.effects.ring(_v3.set(a.x, 0.8, a.z), { color: 0xffe2a8, from: 0.2, to: 1.8, life: 0.35, opacity: 0.85 });
              this.score += 50;
            }
          }
        }
      }
      if (remove) {
        this.scene.remove(a.mesh);
        this.projectiles.splice(i, 1);
      }
    }
  }

  _updatePickups(dt) {
    const p = this.player;
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      pk.t += dt;
      const bob = Math.sin(pk.t * 3.4) * 0.14;
      pk.mesh.position.set(pk.x, 1.0 + bob, pk.z);
      pk.mesh.rotation.y += dt * 2.8;
      pk.mesh.rotation.x = Math.sin(pk.t * 1.7) * 0.25;
      const pulse = 1 + Math.sin(pk.t * 5) * 0.07;
      pk.mesh.scale.setScalar(pk.scale * pulse);
      let remove = pk.t > pk.life;
      if (!remove && !p.dead) {
        const d = Math.hypot(p.pos.x - pk.x, p.pos.z - pk.z);
        if (d < 1.35 && p.hp < PLAYER.maxHp) {
          const heal = Math.min(pk.heal, PLAYER.maxHp - p.hp);
          p.hp += heal;
          this.audio.heal();
          this.ui.floatText(_v3.set(p.pos.x, 2.1, p.pos.z), '+' + Math.round(heal), 'heal');
          this.effects.ring(p.pos, { color: 0xff8a72, from: 0.3, to: 2.2, life: 0.45, opacity: 0.85 });
          this.effects.sparksBurst(_v3.set(pk.x, 1.0, pk.z), 0xffb09a, 12, 0.8, { gravity: -3 });
          remove = true;
        }
      }
      if (remove) {
        this.scene.remove(pk.mesh);
        this.pickups.splice(i, 1);
      }
    }
  }

  _separateBodies(dt) {
    const p = this.player;
    const alive = [];
    for (const e of this.enemies) {
      if (e.state === 'dead' || e.state === 'gone' || e.state === 'spawn') continue;
      alive.push(e);
    }
    for (let i = 0; i < alive.length; i++) {
      const a = alive[i];
      for (let j = i + 1; j < alive.length; j++) {
        const b = alive[j];
        let dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z;
        let d = Math.hypot(dx, dz);
        const minD = a.def.radius + b.def.radius + 0.22;
        if (d < minD && d > 1e-4) {
          dx /= d; dz /= d;
          const push = (minD - d);
          const wa = a.def.boss ? 0.15 : b.def.boss ? 0.85 : 0.5;
          const wb = 1 - wa;
          a.pos.x -= dx * push * wa; a.pos.z -= dz * push * wa;
          b.pos.x += dx * push * wb; b.pos.z += dz * push * wb;
          clampArena(a.pos, 17.4 - 0.95); clampArena(b.pos, 17.4 - 0.95);
        }
      }
    }
    if (!p.dead) {
      for (const e of alive) {
        if (p.state === 'dodge') continue;
        let dx = e.pos.x - p.pos.x, dz = e.pos.z - p.pos.z;
        let d = Math.hypot(dx, dz);
        const minD = e.def.radius + PLAYER.radius * 0.8;
        if (d < minD && d > 1e-4) {
          dx /= d; dz /= d;
          const push = (minD - d);
          const wE = e.def.boss ? 0.3 : 0.82;
          e.pos.x += dx * push * wE; e.pos.z += dz * push * wE;
          p.pos.x -= dx * push * (1 - wE); p.pos.z -= dz * push * (1 - wE);
          clampArena(e.pos, 17.4 - 0.95); clampArena(p.pos, 17.4 - 0.9);
        }
      }
    }
  }
}

export function installGameplay(Game) {
  for (const name of Object.getOwnPropertyNames(Gameplay.prototype)) {
    if (name !== 'constructor') Game.prototype[name] = Gameplay.prototype[name];
  }
}
