// Vampur — oyun durumu (gün, saat, puan, olay günlüğü) — singleton
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';

  class GameState {
    constructor() {
      this.day = 1;
      this.clock = 20;      // 0-24 oyun saati; gece 20:00'de başlar
      this.points = 0;      // perk puanı
      this.log = [];        // özet paneli için olay günlüğü
    }

    advance(dt) {
      const prev = this.clock;
      this.clock += dt * V.C.HOURS_PER_SEC;
      if (this.clock >= 24) this.clock -= 24;
      return prev;
    }

    isNight() { return this.clock >= 20 || this.clock < 6; }
    isDawnSoon() { return this.clock >= 5 && this.clock < 6; }

    clockText() {
      const h = Math.floor(this.clock);
      const m = Math.floor((this.clock - h) * 60);
      return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
    }

    addPoints(n, why) {
      this.points += n;
      if (why) this.note('+' + n + ' puan — ' + why);
    }

    spendPoints(n) {
      if (this.points < n) return false;
      this.points -= n;
      return true;
    }

    note(text) {
      this.log.unshift('Gün ' + this.day + ' ' + this.clockText() + ' — ' + text);
      if (this.log.length > 50) this.log.pop();
    }
  }

  let instance = null;
  V.GameState = { getInstance() { return instance || (instance = new GameState()); } };
})(window.Vampur);
