// Vampur — ekonomi yönetimi — singleton
// Tüm para giriş/çıkışı buradan geçer; hiçbir sistem doğrudan bakiye tutmaz.
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';

  class Economy {
    constructor() {
      this.money = 25;
      this.listeners = [];
    }

    canAfford(n) { return this.money >= n; }

    earn(n, reason) {
      if (n <= 0) return;
      this.money += n;
      V.GameState.getInstance().note('+' + n + ' para' + (reason ? ' — ' + reason : ''));
      this._emit();
    }

    spend(n, reason) {
      if (!this.canAfford(n)) return false;
      this.money -= n;
      V.GameState.getInstance().note('-' + n + ' para' + (reason ? ' — ' + reason : ''));
      this._emit();
      return true;
    }

    onChange(fn) { this.listeners.push(fn); }
    _emit() { for (const fn of this.listeners) fn(this.money); }
  }

  let instance = null;
  V.Economy = { getInstance() { return instance || (instance = new Economy()); } };
})(window.Vampur);
