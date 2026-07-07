// Perk: Kalın Deri — güneş hasarı azalır
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';
  V.registerPerk(new V.Perk({
    id: 'kalin-deri',
    name: 'Kalın Deri',
    desc: 'Güneş hasarı azalır. (Sv1: %30, Sv2: %55)',
    maxLevel: 2,
    costs: [6, 10],
    mods: (lvl) => ({ mult: { sunDamage: lvl === 1 ? 0.7 : 0.45 } }),
  }));
})(window.Vampur);
