// Vampur — ortak yardımcılar
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';
  V.U = {
    clamp(v, a, b) { return v < a ? a : v > b ? b : v; },
    lerp(a, b, t) { return a + (b - a) * t; },
    rand(a, b) { return a + Math.random() * (b - a); },
    irand(a, b) { return Math.floor(this.rand(a, b + 1)); },
    chance(p) { return Math.random() < p; },
    pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; },
    dist(a, b) { return Math.abs(a - b); },
  };
  // Dünya sabitleri
  V.C = {
    VIEW_W: 960,
    VIEW_H: 540,
    GROUND_Y: 440,       // zemin üst çizgisi
    WORLD_LEN: 7200,     // dünya uzunluğu (px)
    TILE: 32,
    HOURS_PER_SEC: 1 / 7.5, // 1 oyun saati = 7.5 gerçek saniye
    PLAYER_SPEED: 160,
    HUNTER_SPEED: 150,
  };
})(window.Vampur);
