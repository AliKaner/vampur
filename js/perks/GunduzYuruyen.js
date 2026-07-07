// Perk: Gündüz Yürüyen — oyunun en pahalı perk hattı.
// Sv1: güneş hasarı azalır. Sv2: iyice azalır. Sv3: gündüz TAM oynanabilir,
// güneş hasarı sıfır ve avcılar gündüz gezen birinden şüphelenmez.
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';
  V.registerPerk(new V.Perk({
    id: 'gunduz-yuruyen',
    name: 'Gündüz Yürüyen',
    desc: 'Sv1: güneş hasarı %40 azalır. Sv2: %75 azalır. Sv3: gündüz tamamen oynanabilir — güneş yakmaz, avcılar gündüz seni asla teşhis edemez.',
    maxLevel: 3,
    costs: [15, 20, 30],
    mods: (lvl) => ({
      mult: { sunDamage: lvl === 1 ? 0.6 : lvl === 2 ? 0.25 : 0 },
      add: { daywalker: lvl },
    }),
  }));
})(window.Vampur);
