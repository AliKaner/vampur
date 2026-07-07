// Vampur — perk yöneticisi — singleton
// Satın alınan perkleri tutar; oyunun geri kalanı istatistikleri
// mult()/add() üzerinden sorgular, tek tek perk bilmez.
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';

  class PerkManager {
    constructor() {
      this.levels = {}; // id -> sahip olunan seviye
    }

    all() { return V.PerkRegistry; }
    byId(id) { return V.PerkRegistry.find((p) => p.id === id); }
    levelOf(id) { return this.levels[id] || 0; }
    has(id) { return this.levelOf(id) > 0; }

    nextCost(id) {
      const perk = this.byId(id);
      const lvl = this.levelOf(id);
      if (!perk || lvl >= perk.maxLevel) return null;
      return perk.costOf(lvl + 1);
    }

    canBuy(id) {
      const cost = this.nextCost(id);
      return cost !== null && V.GameState.getInstance().points >= cost;
    }

    buy(id) {
      const cost = this.nextCost(id);
      if (cost === null) return false;
      const gs = V.GameState.getInstance();
      if (!gs.spendPoints(cost)) return false;
      this.levels[id] = this.levelOf(id) + 1;
      gs.note('Perk alındı: ' + this.byId(id).name + ' Sv' + this.levels[id]);
      return true;
    }

    // Çarpan istatistiği: tüm perklerin ilgili çarpanlarının ürünü (varsayılan 1)
    mult(key) {
      let m = 1;
      for (const perk of V.PerkRegistry) {
        const mods = perk.modsAt(this.levelOf(perk.id));
        if (mods.mult && mods.mult[key] !== undefined) m *= mods.mult[key];
      }
      return m;
    }

    // Toplanan istatistik: tüm perklerin ilgili eklerinin toplamı (varsayılan 0)
    add(key) {
      let s = 0;
      for (const perk of V.PerkRegistry) {
        const mods = perk.modsAt(this.levelOf(perk.id));
        if (mods.add && mods.add[key] !== undefined) s += mods.add[key];
      }
      return s;
    }

    daywalkerLevel() { return this.add('daywalker'); }
  }

  let instance = null;
  V.PerkManager = { getInstance() { return instance || (instance = new PerkManager()); } };
})(window.Vampur);
