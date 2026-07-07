// Vampur — perk taban sınıfı ve kayıt noktası
// Her perk kendi dosyasında tanımlanır ve V.registerPerk ile buraya kaydolur.
// Perkler etkilerini "modifier" olarak bildirir:
//   mult: çarpan istatistikleri (ör. thirstRate: 0.9 → susuzluk %10 yavaş)
//   add : toplanan istatistikler (ör. frenzyPoint: -5 → eşik noktası düşer)
// PerkManager bu modifierları birleştirir; oyun kodu tek tek perk bilmez.
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';

  class Perk {
    /**
     * cfg = {
     *   id, name, desc,
     *   maxLevel: kaç seviye alınabilir,
     *   costs: [seviye başına puan maliyeti],
     *   mods(level) -> { mult: {...}, add: {...} }
     * }
     */
    constructor(cfg) {
      this.id = cfg.id;
      this.name = cfg.name;
      this.desc = cfg.desc;
      this.maxLevel = cfg.maxLevel || 1;
      this.costs = cfg.costs;
      this._mods = cfg.mods || (() => ({}));
    }
    costOf(level) { return this.costs[level - 1]; } // level: alınacak seviye (1 tabanlı)
    modsAt(level) { return level > 0 ? this._mods(level) : {}; }
  }

  V.Perk = Perk;
  V.PerkRegistry = [];
  V.registerPerk = function (perk) { V.PerkRegistry.push(perk); };
})(window.Vampur);
