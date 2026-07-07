// Perk: Hayvan Dili — hayvanlardan beslenme verimi artar
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';
  V.registerPerk(new V.Perk({
    id: 'hayvan-dili',
    name: 'Hayvan Dili',
    desc: 'Hayvanlardan aldığın kan artar. (Sv1: x1.5, Sv2: x2.2)',
    maxLevel: 2,
    costs: [5, 8],
    mods: (lvl) => ({ mult: { feedYieldAnimal: lvl === 1 ? 1.5 : 2.2 } }),
  }));
})(window.Vampur);
