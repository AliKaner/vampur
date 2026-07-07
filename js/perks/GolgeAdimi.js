// Perk: Gölge Adımı — avcıların seni fark etme mesafesi kısalır
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';
  V.registerPerk(new V.Perk({
    id: 'golge-adimi',
    name: 'Gölge Adımı',
    desc: 'Avcıların görüş mesafesi sana karşı kısalır. (Sv1: %20, Sv2: %40)',
    maxLevel: 2,
    costs: [6, 10],
    mods: (lvl) => ({ mult: { detectRadius: 1 - 0.2 * lvl } }),
  }));
})(window.Vampur);
