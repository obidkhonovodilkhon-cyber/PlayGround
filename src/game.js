import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader.js';
import { World, ARENA_RADIUS } from './world.js';
import { EffectsManager, SwordTrail } from './effects.js';
import { Character } from './character.js';
import { getWindupPose } from './poses.js';
import { ARENA_R, PLAYER, ATTACKS, SPECIAL, ENEMY_DEFS, WAVES, rand, clamp, lerp, damp, angleDelta, easeOut, smooth } from './defs.js';

const TAU = Math.PI * 2;
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _q1 = new THREE.Quaternion();
const _m1 = new THREE.Matrix4();
const FORWARD_Z = new THREE.Vector3(0, 0, 1);

const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uResolution: { value: new THREE.Vector2(1280, 720) }, uIntensity: { value: 1 } },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uTime; uniform vec2 uResolution; uniform float uIntensity;
    varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    void main(){
      vec2 uv = vUv;
      vec2 d = uv - 0.5;
      float r2 = dot(d, d);
      // gentle lens chromatic aberration
      vec2 ca = d * r2 * 0.012 * uIntensity;
      vec3 col;
      col.r = texture2D(tDiffuse, uv + ca).r;
      col.g = texture2D(tDiffuse, uv).g;
      col.b = texture2D(tDiffuse, uv - ca).b;
      // teal shadows / warm highlights, slight filmic contrast
      vec3 lift = vec3(0.012, 0.006, 0.014);
      col = col * (1.0 - lift) + lift;
      float l = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(vec3(l), col, 1.07);
      col = (col - 0.5) * 1.055 + 0.5;
      col.r += (1.0 - l) * 0.012;
      col.b += l * 0.014;
      // vignette
      float vig = smoothstep(0.98, 0.28, length(d * vec2(1.0, 1.08)));
      col *= mix(0.62, 1.0, vig);
      // fine film grain
      float g = hash(uv * uResolution + fract(uTime) * 117.0) - 0.5;
      col += g * 0.032;
      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }`,
};

export class Game {
  constructor({ canvas, audio, ui }) {
    this.canvas = canvas;
    this.audio = audio;
    this.ui = ui;
    this.state = 'title';
    this.touchMode = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || ('ontouchstart' in window) || new URLSearchParams(location.search).has('touch');
    ui.setTouch(this.touchMode);

    this._initRenderer();
    this._initScene();
    this._initPost();
    this._initEntities();
    this._bindInput();
    this._initTitle();

    this._last = performance.now();
    this._tick = this._tick.bind(this);
    requestAnimationFrame(this._tick);
  }

  _initRenderer() {
    const renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false, depth: true });
    this.renderer = renderer;
    const gl = renderer.getContext();
    let rname = '';
    try { const ext = gl.getExtension('WEBGL_debug_renderer_info'); if (ext) rname = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || ''; } catch (e) { /* ignore */ }
    this.rendererName = rname;
    const soft = /swiftshader|llvmpipe|software|basic render/i.test(rname);
    const qp = new URLSearchParams(location.search).get('quality');
    this.quality = qp === 'high' ? 'high' : qp === 'low' ? 'low' : (soft ? 'low' : 'high');
    this.low = this.quality === 'low';
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.low ? 1 : 1.7));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = this.low ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.width = window.innerWidth; this.height = window.innerHeight;
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0c0710);
    this.camera = new THREE.PerspectiveCamera(47, this.width / this.height, 0.1, 1100);
    this.camera.position.set(2.0, 2.4, 11.5);
    this.world = new World(this.scene, this.renderer, this.quality);
    this.effects = new EffectsManager(this.scene, this.quality);
    this._resizeFx();
    window.addEventListener('resize', () => this._onResize());
  }

  _initPost() {
    const w = this.width, h = this.height;
    const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: this.low ? 0 : 4 });
    this.composer = new EffectComposer(this.renderer, rt);
    this.composer.setPixelRatio(this.renderer.getPixelRatio());
    this.composer.setSize(w, h);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(w, h), this.low ? 0.42 : 0.5, 0.66, 0.8);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.grade = new ShaderPass(GradeShader);
    this.grade.uniforms.uResolution.value.set(w, h);
    this.grade.uniforms.uIntensity.value = 1;
    this.composer.addPass(this.grade);
    this.fxaa = new ShaderPass(FXAAShader);
    this.fxaa.material.uniforms.resolution.value.set(1 / (w * this.renderer.getPixelRatio()), 1 / (h * this.renderer.getPixelRatio()));
    this.composer.addPass(this.fxaa);
  }

  _resizeFx() {
    const sy = (this.height * this.renderer.getPixelRatio()) / (2 * Math.tan(THREE.MathUtils.degToRad(47) / 2));
    this.effects.setScale(sy);
    this.fxScale = sy;
    if (this.grade) this.grade.uniforms.uResolution.value.set(this.width * this.renderer.getPixelRatio(), this.height * this.renderer.getPixelRatio());
    if (this.fxaa) this.fxaa.material.uniforms.resolution.value.set(1 / (this.width * this.renderer.getPixelRatio()), 1 / (this.height * this.renderer.getPixelRatio()));
  }

  _onResize() {
    this.width = window.innerWidth; this.height = window.innerHeight;
    this.renderer.setSize(this.width, this.height, false);
    this.composer.setPixelRatio(this.renderer.getPixelRatio());
    this.composer.setSize(this.width, this.height);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.bloom.resolution.set(this.width, this.height);
    this._resizeFx();
  }

  _initEntities() {
    // ---------------- player
    const char = new Character('player');
    this.scene.add(char.root);
    this.player = {
      char, pos: new THREE.Vector3(0, 0, 5.4), yaw: Math.PI, hp: PLAYER.maxHp, resolve: 0,
      state: 'idle', stateT: 0, attackStep: 0, attackHit: false, queuedAttack: false, comboTimer: 0,
      dodgeDirX: 0, dodgeDirZ: -1, dodgeCd: 0, guard: false, parryWindow: 0, invuln: 0,
      specialHit: false, trailActive: false, dead: false, hitDirX: 0, hitDirZ: 1, hitT: 0, moveSpeed: 0,
      lastMoveX: 0, lastMoveZ: -1,
    };
    this.trail = new SwordTrail(this.scene, 0x6fb8ff, 0xffffff, 30);

    // ---------------- game state
    this.enemies = [];
    this.projectiles = [];
    this.pickups = [];
    this.telegraphGeoDisc = new THREE.CircleGeometry(1, 48);
    this.telegraphGeoRing = new THREE.RingGeometry(0.9, 1.0, 64);
    this.telegraphGeoLane = new THREE.PlaneGeometry(1, 1);
    this.arrowGeo = this._makeArrowGeo();
    this.pickupGeo = new THREE.OctahedronGeometry(0.2, 0);
    this.pickupMat = new THREE.MeshStandardMaterial({ color: 0xffd4c2, emissive: 0xff4c3a, emissiveIntensity: 2.6, roughness: 0.25, metalness: 0.2 });

    this.camYaw = 0; this.camPitch = 0.17; this.camDist = 7.4;
    this.camPos = new THREE.Vector3(0, 3.3, 12.6);
    this.camLook = new THREE.Vector3(0, 1.7, 5.4);
    this.baseFov = 47; this.fovKick = 0; this.shake = 0; this.flashT = 0;
    this.specialBlend = 0;
    this.simTime = 0; this.fxTime = 0; this.realTime = 0; this.titleTime = 0; this.envTime = 0;
    this.slowmoT = 0; this.hitstopT = 0;
    this.fireAcc = 0;
    this.keys = new Set();
    this.touchMove = { x: 0, y: 0, active: false, id: null };
    this.touchLook = { active: false, id: null, x: 0, y: 0 };
    this.waveIndex = 0; this.wave = null; this.phase = 'idle'; this.phaseT = 0; this.queue = []; this.queueT = 0;
    this.elapsed = 0; this.kills = 0; this.score = 0; this.combo = 0; this.comboT = 0; this.maxCombo = 0; this.damageTaken = 0;
    this.hitstopFrames = 0; this.nextEnemyId = 1;
    this.endTimer = 0; this.pendingEnd = null; this.endT = 0; this.endWin = false;
    this.guardBreakPulse = 0;
    this.ui.resetFloats();
  }

  _makeArrowGeo() {
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.25, 5), new THREE.MeshBasicMaterial({ color: 0x2c1c14 }));
    shaft.rotation.x = Math.PI / 2; g.add(shaft);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.24, 4), new THREE.MeshBasicMaterial({ color: 0xffb066 }));
    tip.rotation.x = Math.PI / 2; tip.position.z = 0.74; g.add(tip);
    const glow = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.32, 4), new THREE.MeshBasicMaterial({ color: 0xff5a2e, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.rotation.x = Math.PI / 2; glow.position.z = 0.74; g.add(glow);
    const fletch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.008, 0.24), new THREE.MeshBasicMaterial({ color: 0xd9c2a0 }));
    fletch.position.z = -0.52; g.add(fletch);
    const fletch2 = fletch.clone(); fletch2.rotation.z = Math.PI / 2; g.add(fletch2);
    return g;
  }

  _initTitle() {
    this._clearArena();
    const p = this.player;
    p.char.root.visible = true;
    p.char.idle(); p.char.guard(false);
    p.pos.set(2.55, 0, 2.9); p.yaw = -0.42;
    p.char.root.position.copy(p.pos); p.char.root.rotation.set(0, p.yaw, 0);
    p.char.root.scale.setScalar(1);
    this.trail.end();
    this.ui.showScreen('title');
    this.ui.setHud(false);
    this.ui.setTouchControls(false);
    this.ui.resetFloats();
  }

  // ====================================================================== INPUT
  _bindInput() {
    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(code)) e.preventDefault();
      if (e.repeat) return;
      this.keys.add(code);
      if (code === 'KeyM') { this._toggleMute(); return; }
      if (this.state === 'paused') { if (code === 'KeyP' || code === 'Enter') this.resume(); return; }
      if (this.state !== 'playing') return;
      if (code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight') this._doDodge();
      else if (code === 'KeyJ') this._doAttack();
      else if (code === 'KeyK') this._guardDown();
      else if (code === 'KeyE' || code === 'KeyQ') this._doSpecial();
      else if (code === 'KeyP' || code === 'Escape') this.pause();
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
      if (e.code === 'KeyK') this._guardUp();
    });
    window.addEventListener('blur', () => { this.keys.clear(); this._guardUp(); });

    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    this.canvas.addEventListener('mousedown', (e) => {
      if (this.state !== 'playing' || this.touchMode) return;
      if (e.button === 0) this._doAttack();
      else if (e.button === 2) this._guardDown();
    });
    window.addEventListener('mouseup', (e) => { if (e.button === 2) this._guardUp(); });
    document.addEventListener('mousemove', (e) => {
      if (this.state !== 'playing' || this.touchMode) return;
      if (document.pointerLockElement === this.canvas) {
        this.camYaw -= (e.movementX || 0) * 0.0023;
        this.camPitch = clamp(this.camPitch + (e.movementY || 0) * 0.0021, -0.1, 0.8);
      }
    });
    document.addEventListener('pointerlockchange', () => {
      if (document.pointerLockElement === this.canvas) { this.hadLock = true; return; }
      if (this.hadLock && this.state === 'playing' && !this.touchMode) {
        this.hadLock = false;
        this.pause();
      } else if (this.state !== 'playing') this.hadLock = false;
    });
    document.addEventListener('pointerlockerror', () => { this.hadLock = false; });
    const pauseBtn = document.getElementById('pause-button');
    if (pauseBtn) pauseBtn.addEventListener('click', () => this.pause());
    this._bindTouch();
  }

  requestLock() {
    if (this.touchMode || document.pointerLockElement === this.canvas) return;
    try {
      const p = this.canvas.requestPointerLock && this.canvas.requestPointerLock();
      if (p && p.catch) p.catch(() => {});
    } catch (e) { /* pointer lock unavailable — keyboard still works */ }
  }

  _toggleMute() {
    this.audio.setMuted(!this.audio.muted);
    const label = document.getElementById('sound-label');
    const btn = document.getElementById('btn-sound-title');
    if (label) label.textContent = this.audio.muted ? 'SOUND OFF' : 'SOUND ON';
    if (btn) btn.classList.toggle('muted', this.audio.muted);
  }

  _bindTouch() {
    const joy = document.getElementById('joystick');
    const knob = document.getElementById('joystick-knob');
    if (joy) {
      const updateJoy = (e) => {
        const r = joy.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        let dx = e.clientX - cx, dy = e.clientY - cy;
        const max = r.width * 0.36;
        const len = Math.hypot(dx, dy);
        if (len > max) { dx = dx / len * max; dy = dy / len * max; }
        knob.style.transform = `translate(${dx}px, ${dy}px)`;
        this.touchMove.x = clamp(dx / max, -1, 1);
        this.touchMove.y = clamp(-dy / max, -1, 1);
      };
      joy.addEventListener('pointerdown', (e) => {
        e.preventDefault(); e.stopPropagation();
        this.touchMove.active = true; this.touchMove.id = e.pointerId;
        try { joy.setPointerCapture(e.pointerId); } catch (err) {}
        updateJoy(e);
      });
      joy.addEventListener('pointermove', (e) => { if (this.touchMove.active && e.pointerId === this.touchMove.id) { e.preventDefault(); updateJoy(e); } });
      const endJoy = (e) => {
        if (e.pointerId !== undefined && e.pointerId !== this.touchMove.id) return;
        this.touchMove.active = false; this.touchMove.id = null; this.touchMove.x = 0; this.touchMove.y = 0;
        if (knob) knob.style.transform = 'translate(0px, 0px)';
      };
      joy.addEventListener('pointerup', endJoy); joy.addEventListener('pointercancel', endJoy); joy.addEventListener('lostpointercapture', endJoy);
    }
    const pressBtn = (id, down, up) => {
      const b = document.getElementById(id);
      if (!b) return;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); b.classList.add('pressed'); if (down) down(); });
      const end = (e) => { if (e) { e.preventDefault(); } b.classList.remove('pressed'); if (up) up(); };
      b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end); b.addEventListener('lostpointercapture', () => { b.classList.remove('pressed'); if (up) up(); });
    };
    pressBtn('btn-attack', () => this._doAttack());
    pressBtn('btn-dodge', () => this._doDodge());
    pressBtn('btn-special', () => this._doSpecial());
    pressBtn('btn-parry', () => this._guardDown(), () => this._guardUp());

    // drag-to-look on the canvas for touch devices
    this.canvas.addEventListener('pointerdown', (e) => {
      if (!this.touchMode || this.state !== 'playing' || e.pointerType === 'mouse') return;
      this.touchLook.active = true; this.touchLook.id = e.pointerId; this.touchLook.x = e.clientX; this.touchLook.y = e.clientY;
      try { this.canvas.setPointerCapture(e.pointerId); } catch (err) {}
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.touchLook.active || e.pointerId !== this.touchLook.id) return;
      const dx = e.clientX - this.touchLook.x, dy = e.clientY - this.touchLook.y;
      this.touchLook.x = e.clientX; this.touchLook.y = e.clientY;
      this.camYaw -= dx * 0.0065;
      this.camPitch = clamp(this.camPitch + dy * 0.0045, -0.08, 0.72);
    });
    const endLook = (e) => { if (e.pointerId === this.touchLook.id) this.touchLook.active = false; };
    this.canvas.addEventListener('pointerup', endLook);
    this.canvas.addEventListener('pointercancel', endLook);
  }

  // ====================================================================== RUN LIFECYCLE
  beginRun() {
    if (this.state === 'paused') { this.resume(); return; }
    this._resetRun();
    this.state = 'playing';
    this.audio.setIntensity('combat');
    this.ui.flash(1, '#060304');
    this.requestLock();
  }

  restartRun() {
    this._resetRun();
    this.state = 'playing';
    this.audio.setIntensity('combat');
    this.ui.setTouchControls(this.touchMode);
    this.ui.flash(1, '#060304');
    this.requestLock();
  }

  _resetRun() {
    this._clearArena();
    this.ui.resetFloats();
    const p = this.player;
    p.char.root.visible = true;
    p.char.idle(); p.char.guard(false); p.char.guarding = false;
    p.pos.set(0, 0, 5.4); p.yaw = Math.PI; p.hp = PLAYER.maxHp; p.resolve = 0; p.state = 'idle'; p.stateT = 0;
    p.attackStep = 0; p.attackHit = false; p.queuedAttack = false; p.comboTimer = 0; p.dodgeCd = 0; p.guard = false;
    p.parryWindow = 0; p.invuln = 0; p.specialHit = false; p.trailActive = false; p.dead = false; p.moveSpeed = 0;
    p.char.root.position.copy(p.pos); p.char.root.rotation.set(0, p.yaw, 0); p.char.root.scale.setScalar(1);
    p.char.visual.rotation.set(0, 0, 0); p.char.visual.position.set(0, 0.04, 0);
    this.trail.end(); this.trail.samples.length = 0; this.trail.alive = false;
    this.camYaw = 0; this.camPitch = 0.17; this.camDist = 7.4; this.fovKick = 0; this.shake = 0; this.specialBlend = 0;
    this.slowmoT = 0; this.hitstopT = 0; this.endTimer = 0; this.pendingEnd = null; this.endT = 0;
    this.waveIndex = 0; this.wave = null; this.phase = 'idle'; this.phaseT = 0; this.queue = []; this.queueT = 0;
    this.elapsed = 0; this.kills = 0; this.score = 0; this.combo = 0; this.comboT = 0; this.maxCombo = 0; this.damageTaken = 0;
    this.nextEnemyId = 1; this.fireAcc = 0;
    this._resetTouchState();
    this.keys.clear();
    this.ui.showScreen(null);
    this.ui.setHud(true);
    this.ui.setTouchControls(this.touchMode);
    this.ui.showHints(!this.touchMode);
    this.kills = 0; this.waveIndex = 0; this.phase = 'idle';
    this._snapCamera();
    this._startWave(0);
  }

  _snapCamera() {
    const p = this.player.pos;
    const cp = Math.cos(this.camPitch);
    this.camPos.set(p.x + Math.sin(this.camYaw) * cp * this.camDist, p.y + 1.55 + Math.sin(this.camPitch) * this.camDist + 0.45, p.z + Math.cos(this.camYaw) * cp * this.camDist);
    this.camLook.set(p.x - Math.sin(this.camYaw) * 0.8, p.y + 1.8, p.z - Math.cos(this.camYaw) * 0.8);
  }

  _resetTouchState() {
    this.touchMove.x = 0; this.touchMove.y = 0; this.touchMove.active = false; this.touchMove.id = null;
    this.touchLook.active = false; this.touchLook.id = null;
    const knob = document.getElementById('joystick-knob');
    if (knob) knob.style.transform = 'translate(0px, 0px)';
    document.querySelectorAll('.t-btn.pressed').forEach((b) => b.classList.remove('pressed'));
  }

  pause() {
    if (this.state !== 'playing' || this.phase === 'ending') return;
    this.state = 'paused';
    this.keys.clear();
    this._guardUp();
    this._resetTouchState();
    this.hadLock = false;
    if (document.pointerLockElement === this.canvas) { try { document.exitPointerLock(); } catch (e) {} }
    this.ui.setTouchControls(false);
    this.ui.showScreen('pause');
  }

  resume() {
    if (this.state !== 'paused') return;
    this.state = 'playing';
    this.ui.showScreen(null);
    this.ui.setTouchControls(this.touchMode);
    this.audio.resume();
    this._last = performance.now();
    this.requestLock();
  }

  quitToTitle() {
    this.hadLock = false;
    if (document.pointerLockElement === this.canvas) { try { document.exitPointerLock(); } catch (e) {} }
    this.state = 'title';
    this.audio.setIntensity('menu');
    this.audio.resume();
    this.titleTime = 0;
    this._initTitle();
  }

  _clearArena() {
    for (const e of this.enemies) {
      if (e.char) this.scene.remove(e.char.root);
      this._destroyTelegraph(e);
    }
    this.enemies.length = 0;
    for (const p of this.projectiles) this.scene.remove(p.mesh);
    this.projectiles.length = 0;
    for (const pk of this.pickups) this.scene.remove(pk.mesh);
    this.pickups.length = 0;
    if (this.effects) {
      for (const r of this.effects.rings) { this.scene.remove(r.mesh); r.mat.dispose(); if (r.mat2) r.mat2.dispose(); }
      this.effects.rings.length = 0;
      for (const g of this.effects.ghosts) { this.scene.remove(g.obj); g.mat.dispose(); }
      this.effects.ghosts.length = 0;
    }
  }

  _startWave(index) {
    this.waveIndex = index;
    const w = WAVES[index];
    this.wave = w;
    this.queue = w.enemies.map(([kind, delay]) => ({ kind, delay }));
    this.queueT = 0;
    this.phase = 'intro';
    this.phaseT = 0;
    this.audio.setIntensity(w.boss ? 'boss' : 'combat');
    this.ui.banner({
      eyebrow: w.boss ? 'FINAL WAVE · ' + w.numeral : 'WAVE ' + w.numeral + ' OF V',
      title: w.boss ? 'KUROGANE, THE ASHEN SHOGUN' : w.name.toUpperCase(),
      sub: w.sub, kanji: w.kanji, boss: !!w.boss, duration: w.boss ? 3.4 : 2.5,
    });
    if (w.boss) this.ui.announce('将軍、黒鉄<span><small>THE ASHEN SHOGUN AWAKENS</small></span>', 2.8);
  }

  _finishRun(win) {
    this.pendingEnd = null;
    this.hadLock = false;
    if (document.pointerLockElement === this.canvas) { try { document.exitPointerLock(); } catch (e) {} }
    this.state = win ? 'victory' : 'defeat';
    this.endWin = win; this.endT = 0;
    this.ui.setTouchControls(false);
    this.ui.setHud(false);
    this.audio.setIntensity('menu');
    let rank = 'B';
    if (win) {
      rank = (this.damageTaken <= 36 && this.elapsed <= 390) ? 'S' : (this.damageTaken <= 78 || this.elapsed <= 520) ? 'A' : 'B';
    } else {
      rank = this.waveIndex >= 3 ? 'C' : 'D';
    }
    this.ui.showEnd({ win, score: this.score, kills: this.kills, maxCombo: this.maxCombo, time: this.elapsed, rank });
  }

  // ====================================================================== CAMERA
  _updateCamera(dt) {
    if (this.state === 'title') {
      const t = this.titleTime;
      const px = 1.8 + Math.sin(t * 0.1) * 0.55, py = 2.38 + Math.sin(t * 0.17) * 0.1, pz = 11.55 + Math.cos(t * 0.085) * 0.5;
      this.camera.position.set(px, py, pz);
      this.camera.lookAt(-4.3 + Math.sin(t * 0.075) * 0.45, 2.95, -6.0);
      this.camera.fov = 45; this.camera.updateProjectionMatrix();
      return;
    }
    if (this.state === 'paused' || this.state === 'how') return;
    if (this.state === 'victory' || this.state === 'defeat') {
      this.endT += dt;
      const p = this.player.pos;
      const a = (this.state === 'victory' ? 2.55 : 2.35) + Math.sin(this.endT * 0.16) * 0.45;
      const dist = this.state === 'victory' ? 6.4 : 7.6;
      const h = this.state === 'victory' ? 2.5 : 3.9;
      const tx = p.x + Math.sin(a) * dist, tz = p.z + Math.cos(a) * dist;
      this.camPos.x = damp(this.camPos.x, tx, 2.2, dt); this.camPos.y = damp(this.camPos.y, h, 2.2, dt); this.camPos.z = damp(this.camPos.z, tz, 2.2, dt);
      this.camLook.x = damp(this.camLook.x, p.x, 3, dt); this.camLook.y = damp(this.camLook.y, 1.15, 3, dt); this.camLook.z = damp(this.camLook.z, p.z, 3, dt);
      this.camera.position.copy(this.camPos);
      this.camera.lookAt(this.camLook);
      this.camera.fov = damp(this.camera.fov, 44, 2, dt); this.camera.updateProjectionMatrix();
      return;
    }
    // gameplay orbit camera
    const p = this.player.pos;
    const special = this.player.state === 'special' ? 1 : 0;
    this.specialBlend = damp(this.specialBlend, special, 7, dt);
    const dist = this.camDist - this.specialBlend * 1.45;
    const cp = Math.cos(this.camPitch);
    const desiredX = p.x + Math.sin(this.camYaw) * cp * dist;
    const desiredY = p.y + 1.55 + Math.sin(this.camPitch) * dist + 0.45;
    const desiredZ = p.z + Math.cos(this.camYaw) * cp * dist;
    const k = 1 - Math.exp(-dt * 15);
    this.camPos.x += (desiredX - this.camPos.x) * k;
    this.camPos.y += (desiredY - this.camPos.y) * k;
    this.camPos.z += (desiredZ - this.camPos.z) * k;
    const lx = p.x - Math.sin(this.camYaw) * 0.8, ly = p.y + 1.82, lz = p.z - Math.cos(this.camYaw) * 0.8;
    this.camLook.x += (lx - this.camLook.x) * k;
    this.camLook.y += (ly - this.camLook.y) * k;
    this.camLook.z += (lz - this.camLook.z) * k;
    this.camera.position.copy(this.camPos);
    this.shake = Math.max(0, this.shake - dt * 2.6 - this.shake * dt * 4.5);
    if (this.shake > 0.002) {
      const s = this.shake;
      const tt = this.realTime * 53;
      this.camera.position.x += (Math.sin(tt * 1.7) + Math.sin(tt * 3.1)) * 0.07 * s;
      this.camera.position.y += (Math.sin(tt * 2.3 + 1.2) + Math.sin(tt * 4.7)) * 0.055 * s;
      this.camera.position.z += Math.sin(tt * 1.9 + 0.4) * 0.05 * s;
    }
    this.fovKick = damp(this.fovKick, 0, 7, dt);
    this.camera.fov = this.baseFov - this.specialBlend * 5.0 + this.fovKick;
    this.camera.lookAt(this.camLook.x, this.camLook.y + this.shake * 0.02 * Math.sin(this.realTime * 47), this.camLook.z);
    this.camera.updateProjectionMatrix();
  }

  // ====================================================================== MAIN LOOP
  _tick(now) {
    requestAnimationFrame(this._tick);
    const raw = Math.min(0.05, Math.max(0.001, (now - this._last) / 1000));
    this._last = now;
    this.realTime += raw;

    if (this.state === 'playing') {
      let frozen = false;
      if (this.hitstopT > 0) { this.hitstopT -= raw; frozen = true; }
      if (this.slowmoT > 0) this.slowmoT = Math.max(0, this.slowmoT - raw);
      const slow = this.slowmoT > 0;
      const simDt = frozen ? 0 : raw * (slow ? 0.3 : 1);
      const envDt = frozen ? raw * 0.15 : raw * (slow ? 0.45 : 1);
      this.envTime += envDt;
      this._updateGameplay(simDt, raw, frozen);
      this._updateCamera(raw);
      this.world.update(envDt, this.envTime, this.player.pos);
      this.effects.update(envDt, this.envTime, this.camera, this.player.pos);
      this.trail.update(envDt, this.envTime);
      this._updateFireEmbers(envDt);
    } else if (this.state === 'title') {
      this.titleTime += raw; this.envTime += raw;
      const p = this.player;
      p.char.update(raw, 0);
      this.world.update(raw, this.envTime, p.pos);
      this.effects.update(raw, this.envTime, this.camera, p.pos);
      this.trail.update(raw, this.envTime);
      this._updateCamera(raw);
      this._updateFireEmbers(raw);
    } else if (this.state === 'paused') {
      // frozen frame behind the pause panel
    } else if (this.state === 'victory' || this.state === 'defeat') {
      this.envTime += raw;
      this._updateEndAmbient(raw);
      this.world.update(raw, this.envTime, this.player.pos);
      this.effects.update(raw, this.envTime, this.camera, this.player.pos);
      this.trail.update(raw, this.envTime);
      this._updateCamera(raw);
      this._updateFireEmbers(raw);
    }
    this.ui.tick(raw, this.camera, this.width, this.height);
    this.composer.render();
  }

  _updateFireEmbers(dt) {
    this.fireAcc += dt;
    const fp = this.world.firePositions;
    while (this.fireAcc > 0.085) {
      this.fireAcc -= 0.085;
      for (const f of fp) {
        if (Math.random() < 0.35) continue;
        const gold = Math.random() < 0.3;
        this.effects.sparks.spawn({
          x: f.x + rand(-0.3, 0.3), y: 1.75 + rand(0, 0.3), z: f.z + rand(-0.3, 0.3),
          vx: rand(-0.25, 0.4), vy: rand(1.2, 2.9), vz: rand(-0.25, 0.25),
          color: gold ? 0xffb347 : 0xff6a22, s0: rand(0.1, 0.2), s1: 0.015, life: rand(0.8, 1.7), gravity: 0.45, drag: 0.55, alpha: 0.95,
        });
      }
    }
  }

  _updateGameplay(dt, raw, frozen) {
    const p = this.player;
    if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);
    if (p.dodgeCd > 0) p.dodgeCd = Math.max(0, p.dodgeCd - dt);
    if (p.comboTimer > 0) p.comboTimer = Math.max(0, p.comboTimer - dt);
    if (this.comboT > 0) {
      this.comboT -= dt;
      if (this.comboT <= 0) { this.combo = 0; }
    }
    if (this.phase !== 'ending') this.elapsed += dt;

    if (!frozen) {
      this._updatePlayer(dt);
      if (this.phase === 'ending') {
        this.phaseT += dt;
        this.endTimer -= dt;
        if (this.endTimer <= 0 && this.pendingEnd) {
          const outcome = this.pendingEnd;
          this.pendingEnd = null;
          this._finishRun(outcome === 'victory');
        }
      } else {
        this._updateWave(dt);
      }
      this._updateEnemies(dt);
      this._updateProjectiles(dt);
      this._updatePickups(dt);
      this._separateBodies(dt);
    }
    this._updateHud();
  }

  _updateWave(dt) {
    const alive = this.enemies.filter(e => e.state !== 'dead' && e.state !== 'gone');
    if (this.phase === 'intro' || this.phase === 'combat' || this.phase === 'clear') {
      if (this.phase === 'clear') {
        this.phaseT += dt;
        if (this.phaseT >= 2.6) this._startWave(this.waveIndex + 1);
        return;
      }
      this.queueT += dt;
      while (this.queue.length && this.queueT >= this.queue[0].delay + 0.4) {
        const next = this.queue.shift();
        this._spawnEnemy(next.kind);
      }
      this.phaseT += dt;
      if (this.phase === 'intro' && this.queue.length === 0 && this.phaseT > 1.9) this.phase = 'combat';
      if (this.phase === 'combat' && this.queue.length === 0 && alive.length === 0) {
        if (this.waveIndex >= WAVES.length - 1) {
          this._beginEnding(true);
        } else {
          this.phase = 'clear'; this.phaseT = 0;
          const heal = 24;
          const before = this.player.hp;
          this.player.hp = Math.min(PLAYER.maxHp, this.player.hp + heal);
          this.player.resolve = Math.min(PLAYER.maxResolve, this.player.resolve + 12);
          this.audio.waveClear();
          this.ui.announce(`波、静まる<span><small>WAVE CLEARED · +${Math.round(this.player.hp - before)} VITALITY</small></span>`, 2.2);
          this.player.char.setAnim('parry', 0.6);
          this.effects.ring(this.player.pos, { color: 0xffd08a, from: 0.6, to: 4.6, life: 0.8, double: true, color2: 0x8fd7ff });
          this.effects.sparksBurst(new THREE.Vector3(this.player.pos.x, 1.2, this.player.pos.z), 0xffd08a, 26, 1.1, { gravity: -2.5 });
        }
      }
    }
  }

  _updateHud() {
    const p = this.player;
    const w = this.wave || WAVES[0];
    const alive = this.enemies.filter(e => e.state !== 'dead' && e.state !== 'gone');
    const boss = alive.find(e => e.def.boss);
    this.ui.updateHud({
      hp: p.hp, maxHp: PLAYER.maxHp, resolve: p.resolve, score: this.score, combo: this.combo,
      mult: 1 + Math.min(this.combo, 30) * 0.05, foes: alive.length + this.queue.length,
      waveLabel: `WAVE ${String(Math.min(this.waveIndex + 1, 5)).padStart(2, '0')} / 05`, waveName: w.name, waveGlyph: w.kanji,
      bossOn: !!boss && boss.state !== 'spawn', bossHp: boss ? boss.hp : 0, bossMax: boss ? boss.maxHp : 1,
    });
  }

  _updateEndAmbient(dt) {
    // dissolve remaining bodies and keep the hero alive on victory
    for (const e of this.enemies) {
      if (e.state === 'dead' && !e.removed) {
        e.deadT += dt * 0.9;
        this._updateDeadVisual(e);
      }
    }
    if (this.state === 'victory') {
      const p = this.player;
      p.char.update(dt, 0);
      p.char.root.position.copy(p.pos);
    }
    // petals & embers continue; projectiles removed
    this.slowmoT = Math.max(0, this.slowmoT - dt);
  }
}
