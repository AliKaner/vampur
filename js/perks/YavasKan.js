// Perk: Yavaş Kan — susuzluk daha yavaş artar ("daha zor kan susama")
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';
  V.registerPerk(new V.Perk({
    id: 'yavas-kan',
    name: 'Yavaş Kan',
    desc: 'Susuzluğun daha yavaş artar. (Seviye başına %10)',
    maxLevel: 3,
    costs: [6, 9, 12],
    mods: (lvl) => ({ mult: { thirstRate: 1 - 0.1 * lvl } }),
  }));
})(window.Vampur);
