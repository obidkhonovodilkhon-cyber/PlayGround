// Gameplay tuning tables
export const ARENA_R = 17.4;
export const PLAYER = {
  speed: 6.3, guardSpeed: 2.9, radius: 0.52, maxHp: 100, maxResolve: 100,
  dodgeSpeed: 25.5, dodgeDur: 0.42, dodgeInvuln: 0.33, dodgeCd: 0.52,
  parryWindow: 0.25, attackBuffer: 0.34,
};

export const ATTACKS = [
  { dur: 0.46, hitAt: 0.16, cancelAt: 0.27, trailEnd: 0.62, dmg: 24, range: 3.35, arc: 130, lunge: 0.65, knock: 1.5, heavy: false, resolveGain: 6 },
  { dur: 0.48, hitAt: 0.17, cancelAt: 0.29, trailEnd: 0.62, dmg: 27, range: 3.45, arc: 140, lunge: 0.7, knock: 1.7, heavy: false, resolveGain: 6 },
  { dur: 0.68, hitAt: 0.25, cancelAt: 0.43, trailEnd: 0.62, dmg: 46, range: 4.15, arc: 150, lunge: 1.05, knock: 4.6, heavy: true, resolveGain: 9 },
];
export const SPECIAL = { dur: 1.18, hitAt: 0.42, radius: 9.5, dmg: 74, bossDmg: 132, knock: 7.5 };

export const ENEMY_DEFS = {
  ashigaru: { kind: 'ashigaru', name: 'Ashigaru', hp: 50, speed: 3.05, radius: 0.55, attackRange: 3.1, hitRange: 3.6, hitArc: 58, windup: 0.8, dmg: 16, score: 100, strikeDur: 0.32, hitAt: 0.12, recover: 0.55, cdMin: 0.9, cdMax: 1.7, style: 'thrust', rise: 0.85, poiseMax: 38, knockRes: 0.85, sfxPitch: 1.0 },
  ronin: { kind: 'ronin', name: 'Rogue Ronin', hp: 68, speed: 4.1, radius: 0.55, attackRange: 2.8, hitRange: 3.3, hitArc: 118, windup: 0.56, dmg: 18, score: 150, strikeDur: 0.36, hitAt: 0.11, recover: 0.42, cdMin: 0.7, cdMax: 1.4, styles: ['overhead', 'sweep'], rise: 0.85, poiseMax: 52, knockRes: 0.75, sfxPitch: 1.15 },
  archer: { kind: 'archer', name: 'Ashigaru Archer', hp: 36, speed: 2.75, radius: 0.5, attackRange: 15, windup: 0.95, dmg: 14, score: 150, strikeDur: 0.28, hitAt: 0.04, recover: 0.55, cdMin: 1.5, cdMax: 2.4, style: 'shoot', rise: 0.8, poiseMax: 28, knockRes: 1.0, ranged: true, sfxPitch: 1.25 },
  brute: { kind: 'brute', name: 'Oni Brute', hp: 185, speed: 2.4, radius: 0.92, attackRange: 3.9, hitRange: 3.7, aoe: 3.75, windup: 1.15, dmg: 28, score: 300, strikeDur: 0.56, hitAt: 0.22, recover: 0.8, cdMin: 1.3, cdMax: 2.0, style: 'slam', rise: 1.15, poiseMax: 125, knockRes: 0.22, sfxPitch: 0.72 },
  boss: { kind: 'boss', name: 'Kurogane, the Ashen Shogun', hp: 950, speed: 3.0, radius: 1.22, attackRange: 4.6, hitRange: 5.4, hitArc: 150, dashHit: 3.3, dashSpeed: 34, windup: 0.8, dmg: 24, dashDmg: 28, score: 2500, strikeDur: 0.36, hitAt: 0.13, recover: 0.55, cdMin: 0.9, cdMax: 1.5, rise: 1.6, poiseMax: 999, knockRes: 0, boss: true, sfxPitch: 0.55, ranged: false, style: 'sweep' },
};

export const WAVES = [
  {
    name: 'Ashigaru at the Gate', sub: 'The dead do not sleep tonight.', kanji: '一', numeral: 'I',
    enemies: [['ashigaru', 0.0], ['ashigaru', 0.45], ['ashigaru', 0.95], ['ronin', 1.55]],
  },
  {
    name: 'Arrows in the Dark', sub: 'Whistling shafts ride the dusk wind.', kanji: '二', numeral: 'II',
    enemies: [['ashigaru', 0.0], ['archer', 0.45], ['ashigaru', 0.85], ['ronin', 1.3], ['archer', 1.65], ['ronin', 2.15]],
  },
  {
    name: "The Oni's Hunger", sub: 'Something vast drags its club through the ash.', kanji: '三', numeral: 'III',
    enemies: [['ashigaru', 0.0], ['archer', 0.4], ['brute', 0.95], ['ashigaru', 1.45], ['archer', 1.85], ['ronin', 2.25]],
  },
  {
    name: 'Crimson Rain', sub: 'The last of the old guard bars the way.', kanji: '四', numeral: 'IV',
    enemies: [['ronin', 0.0], ['ronin', 0.4], ['archer', 0.8], ['archer', 1.2], ['brute', 1.65], ['ronin', 2.15], ['ashigaru', 2.55]],
  },
  {
    name: 'The Ashen Shogun', sub: 'Kurogane awaits beneath the broken gate.', kanji: '五', numeral: 'V', boss: true,
    enemies: [['boss', 0.25], ['ronin', 2.4], ['ronin', 2.8]],
  },
];

export const rand = (a, b) => a + Math.random() * (b - a);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (cur, target, rate, dt) => cur + (target - cur) * (1 - Math.exp(-rate * dt));
export function angleDelta(a, b) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 2.4);
export const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
