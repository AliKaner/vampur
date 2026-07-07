// Perk: Karizma — han fiyatları düşer, pusuda çekme mesafesi artar
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';
  V.registerPerk(new V.Perk({
    id: 'karizma',
    name: 'Karizma',
    desc: 'Han fiyatları düşer, pusudayken kurbanı daha uzaktan çekersin.',
    maxLevel: 2,
    costs: [5, 8],
    mods: (lvl) => ({ mult: { innPrice: lvl === 1 ? 0.7 : 0.5, lureRange: 1 + 0.3 * lvl } }),
  }));
})(window.Vampur);
