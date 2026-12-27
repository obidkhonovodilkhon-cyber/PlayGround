const $ = (id) => document.getElementById(id);

export class UI {
  constructor() {
    this.el = {
      hud: $('hud'), touch: $('touch-controls'), fx: $('fx-layer'), flash: $('flash'), hurt: $('hurt-vignette'),
      banner: $('wave-banner'), announce: $('announce'), score: $('hud-score'), comboBlock: $('combo-block'), combo: $('hud-combo'), mult: $('hud-multiplier'),
      healthFill: $('health-fill'), healthChip: $('health-chip'), resolveFill: $('resolve-fill'), resolveKey: $('resolve-key'),
      waveGlyph: $('hud-wave-glyph'), waveLabel: $('hud-wave-label'), waveName: $('hud-wave-name'), foes: $('hud-foes'),
      bossBar: $('boss-bar'), bossFill: $('boss-fill'), bossChip: $('boss-chip'), bossPct: $('boss-percent'),
      hints: $('control-hints'), screenTitle: $('screen-title'), screenHow: $('screen-how'), screenPause: $('screen-pause'), screenEnd: $('screen-end'),
      btnSpecial: $('btn-special'), loading: $('loading'), fade: $('fade-layer'),
    };
    this.screens = { title: this.el.screenTitle, how: this.el.screenHow, pause: this.el.screenPause, end: this.el.screenEnd };
    this.floats = [];
    this.bannerTimer = 0;
    this.announceTimer = 0;
    this.hurtVal = 0;
    this.flashVal = 0;
    this.hintsTimer = 0;
    this.lastCombo = 0;
    this.cache = {};
    this.touch = false;
    this.current = null;
    this.screen = null;
  }

  showScreen(name) {
    for (const k of Object.keys(this.screens)) this.screens[k].classList.toggle('active', k === name);
    this.screen = name;
  }

  setHud(show) { this.el.hud.classList.toggle('hidden', !show); }
  setTouchControls(show) { this.el.touch.classList.toggle('hidden', !(show && this.touch)); }
  setTouch(on) { this.touch = on; document.body.classList.toggle('touch-mode', on); if (!on) this.el.touch.classList.add('hidden'); }
  setEndMode(win) {
    this.el.screenEnd.classList.toggle('defeat', !win);
  }

  showHints(show) {
    this.el.hints.classList.toggle('hidden', !show);
    if (show) { this.el.hints.classList.remove('fade'); this.hintsTimer = 16; }
  }

  banner({ eyebrow = '', title = '', sub = '', kanji = '一', boss = false, duration = 2.6 }) {
    $('banner-eyebrow').textContent = eyebrow;
    $('banner-title').textContent = title;
    $('banner-sub').textContent = sub;
    $('banner-kanji').textContent = kanji;
    this.el.banner.classList.toggle('boss', boss);
    this.el.banner.classList.add('show');
    this.bannerTimer = duration;
  }

  announce(html, duration = 1.8) {
    this.el.announce.innerHTML = html;
    this.el.announce.classList.add('show');
    this.announceTimer = duration;
  }

  flash(alpha = 0.7, color = '#fff3dc') {
    this.el.flash.style.background = color;
    this.flashVal = Math.max(this.flashVal, alpha);
  }

  hurt(alpha = 0.75) { this.hurtVal = Math.max(this.hurtVal, alpha); }

  floatText(worldPos, text, cls = '') {
    const el = document.createElement('div');
    el.className = 'dmg ' + cls;
    el.textContent = text;
    this.el.fx.appendChild(el);
    this.floats.push({ pos: worldPos.clone(), el, t: 0, life: cls === 'parry' ? 0.95 : 0.86, drift: (Math.random() - 0.5) * 36, scale: cls === 'special' ? 1.25 : 1 });
  }

  popCombo() {
    this.el.comboBlock.classList.remove('pop');
    void this.el.comboBlock.offsetWidth;
    this.el.comboBlock.classList.add('pop');
  }

  updateHud(d) {
    const c = this.cache;
    if (c.hp !== d.hp) {
      c.hp = d.hp;
      const w = Math.max(0, Math.min(100, d.hp / d.maxHp * 100));
      this.el.healthFill.style.width = w + '%';
      this.el.healthChip.style.width = w + '%';
    }
    if (c.resolve !== d.resolve) {
      c.resolve = d.resolve;
      this.el.resolveFill.style.width = Math.min(100, d.resolve) + '%';
      const ready = d.resolve >= 100;
      this.el.resolveKey.classList.toggle('ready', ready);
      this.el.resolveKey.textContent = ready ? 'E · IAI READY' : 'E · IAI';
      this.el.btnSpecial.classList.toggle('ready', ready);
    }
    if (c.score !== d.score) {
      c.score = d.score;
      this.el.score.textContent = String(Math.floor(d.score)).padStart(6, '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
    if (c.combo !== d.combo || c.mult !== d.mult) {
      const grew = d.combo > (c.combo || 0);
      c.combo = d.combo; c.mult = d.mult;
      this.el.combo.textContent = d.combo;
      this.el.mult.textContent = '×' + d.mult.toFixed(1);
      this.el.comboBlock.classList.toggle('active', d.combo >= 2);
      if (grew) this.popCombo();
    }
    if (c.foes !== d.foes) { c.foes = d.foes; this.el.foes.textContent = String(d.foes).padStart(2, '0'); }
    if (c.wave !== d.waveLabel) {
      c.wave = d.waveLabel;
      this.el.waveGlyph.textContent = d.waveGlyph;
      this.el.waveLabel.textContent = d.waveLabel;
      this.el.waveName.textContent = d.waveName;
    }
    if (c.bossHp !== d.bossHp || c.bossOn !== d.bossOn) {
      c.bossHp = d.bossHp; c.bossOn = d.bossOn;
      this.el.bossBar.classList.toggle('hidden', !d.bossOn);
      if (d.bossOn) {
        const w = Math.max(0, d.bossHp / d.bossMax * 100);
        this.el.bossFill.style.width = w + '%';
        this.el.bossChip.style.width = w + '%';
        this.el.bossPct.textContent = Math.ceil(w) + '%';
      }
    }
  }

  showEnd({ win, score, kills, maxCombo, time, rank }) {
    $('end-eyebrow').textContent = win ? 'THE DUSK RELENTS' : 'THE ASH CLAIMS ANOTHER';
    $('end-kanji').textContent = win ? '勝' : '敗';
    $('end-title').textContent = win ? 'VICTORY' : 'FALLEN';
    $('end-subtitle').textContent = win
      ? 'The Ashen Shogun falls. Dawn breaks, at last, over the Kurogane Pass.'
      : 'Your blade slips from your hand. But the crimson gate still waits for a ronin with nothing left to lose.';
    $('end-rank').textContent = rank;
    $('stat-score').textContent = Math.floor(score).toLocaleString('en-US');
    $('stat-kills').textContent = kills;
    $('stat-combo').textContent = maxCombo;
    const m = Math.floor(time / 60), s = Math.floor(time % 60);
    $('stat-time').textContent = `${m}:${String(s).padStart(2, '0')}`;
    this.setEndMode(win);
    this.showScreen('end');
  }

  resetFloats() {
    for (const f of this.floats) f.el.remove();
    this.floats.length = 0;
    this.el.fx.innerHTML = '';
    this.hurtVal = 0; this.flashVal = 0;
    this.cache = {};
    this.lastCombo = 0;
  }

  tick(dt, camera, width, height) {
    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) this.el.banner.classList.remove('show');
    }
    if (this.announceTimer > 0) {
      this.announceTimer -= dt;
      if (this.announceTimer <= 0) this.el.announce.classList.remove('show');
    }
    if (this.hintsTimer > 0) {
      this.hintsTimer -= dt;
      if (this.hintsTimer <= 0) this.el.hints.classList.add('fade');
    }
    if (this.hurtVal > 0) {
      this.hurtVal = Math.max(0, this.hurtVal - dt * 1.35);
      this.el.hurt.style.opacity = this.hurtVal.toFixed(3);
    }
    if (this.flashVal > 0) {
      this.flashVal = Math.max(0, this.flashVal - dt * 3.6);
      this.el.flash.style.opacity = this.flashVal.toFixed(3);
    }
    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i];
      f.t += dt;
      const k = f.t / f.life;
      if (k >= 1) { f.el.remove(); this.floats.splice(i, 1); continue; }
      const v = f.pos.clone().project(camera);
      const x = (v.x * 0.5 + 0.5) * width + f.drift * k;
      const y = (-v.y * 0.5 + 0.5) * height - 26 - 54 * k;
      const scale = (k < 0.16 ? 0.7 + k / 0.16 * 0.45 : 1.15 - (k - 0.16) * 0.25) * f.scale;
      const op = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
      f.el.style.opacity = op.toFixed(3);
      f.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      if (v.z > 1) f.el.style.opacity = '0';
    }
  }
}
