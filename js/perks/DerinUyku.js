// Perk: Derin Uyku — gündüz uykusunda susuzluk hiç artmaz
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';
  V.registerPerk(new V.Perk({
    id: 'derin-uyku',
    name: 'Derin Uyku',
    desc: 'Gündüz sığınakta uyurken susuzluğun hiç artmaz.',
    maxLevel: 1,
    costs: [8],
    mods: () => ({ mult: { sleepThirst: 0 } }),
  }));
})(window.Vampur);
