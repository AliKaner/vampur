// Perk: Demir Mide — bayat/şişe kan cezası kalkar, matara verimi artar
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';
  V.registerPerk(new V.Perk({
    id: 'demir-mide',
    name: 'Demir Mide',
    desc: 'Kan matarası ve bayat kan tam verimle içilir. (x1.5)',
    maxLevel: 1,
    costs: [5],
    mods: () => ({ mult: { flaskYield: 1.5 } }),
  }));
})(window.Vampur);
