import '@fontsource/cinzel/600.css';
import '@fontsource/cinzel/700.css';
import '@fontsource/rajdhani/400.css';
import '@fontsource/rajdhani/500.css';
import '@fontsource/rajdhani/600.css';
import '@fontsource/rajdhani/700.css';
import '@fontsource/shippori-mincho/japanese-500.css';
import '@fontsource/shippori-mincho/japanese-600.css';
import '@fontsource/shippori-mincho/japanese-700.css';
import '@fontsource/shippori-mincho/japanese-800.css';
import './style.css';

import { AudioEngine } from './audio.js';
import { UI } from './ui.js';
import { Game } from './game.js';
import { installGameplay } from './gameplay.js';

installGameplay(Game);

const $ = (id) => document.getElementById(id);

function boot() {
  const loading = $('loading');
  const audio = new AudioEngine();
  const ui = new UI();
  let game = null;

  // Browsers only allow AudioContext to start from a user gesture.
  let audioUnlocked = false;
  const unlockAudio = () => {
    audio.init();
    audio.resume();
    if (!audioUnlocked) {
      audioUnlocked = true;
      audio.setIntensity(game && game.state !== 'title' ? (game.wave && game.wave.boss ? 'boss' : 'combat') : 'menu');
    }
  };
  window.addEventListener('pointerdown', unlockAudio, { passive: true });
  window.addEventListener('keydown', unlockAudio, { passive: true });
  window.addEventListener('touchstart', unlockAudio, { passive: true });

  try {
    game = new Game({ canvas: $('game-canvas'), audio, ui });
  } catch (err) {
    console.error('Failed to start AKATSUKI', err);
    if (loading) {
      loading.classList.remove('done');
      const label = loading.querySelector('span');
      if (label) label.textContent = 'WEBGL UNAVAILABLE — ENABLE HARDWARE ACCELERATION AND RELOAD';
      const mark = loading.querySelector('.loading-mark');
      if (mark) mark.style.animation = 'none';
    }
    return;
  }

  window.__AKATSUKI__ = game;

  const click = (id, fn) => {
    const el = $(id);
    if (el) el.addEventListener('click', (e) => { e.preventDefault(); fn(e); });
  };

  // ---------------- title ----------------
  click('btn-start', () => {
    unlockAudio();
    audio.uiClick();
    game.beginRun();
  });

  click('btn-how', () => {
    unlockAudio();
    audio.uiClick();
    ui.showScreen('how');
  });

  const closeHow = () => {
    audio.uiBack();
    // Restore whichever screen sits beneath the guide (title or pause).
    ui.showScreen(game.state === 'paused' ? 'pause' : 'title');
  };
  click('btn-how-close', closeHow);
  click('btn-how-ok', closeHow);

  click('btn-sound-title', () => {
    unlockAudio();
    game._toggleMute();
  });

  // ---------------- pause ----------------
  click('btn-resume', () => {
    audio.uiClick();
    game.resume();
  });
  click('btn-restart-pause', () => {
    audio.uiClick();
    game.restartRun();
  });
  click('btn-quit', () => {
    audio.uiBack();
    game.quitToTitle();
  });

  // ---------------- end ----------------
  click('btn-again', () => {
    audio.uiClick();
    game.restartRun();
  });
  click('btn-end-title', () => {
    audio.uiBack();
    game.quitToTitle();
  });

  // Escape closes the how-to-play panel.
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && ui.screen === 'how') {
      e.preventDefault();
      closeHow();
    }
  });

  // Auto-pause when the page is hidden so the ronin never falls off-screen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.state === 'playing') game.pause();
  });

  // Dismiss the loading veil once the first frame has been presented.
  let frames = 0;
  const dismiss = () => {
    frames += 1;
    if (frames >= 3) {
      if (loading) loading.classList.add('done');
      return;
    }
    requestAnimationFrame(dismiss);
  };
  requestAnimationFrame(dismiss);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
