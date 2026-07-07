// Perk: Soğukkanlı — frenzy tetiklenme noktası düşer (susuzluğa daha yakın dayanırsın)
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';
  V.registerPerk(new V.Perk({
    id: 'sogukkanli',
    name: 'Soğukkanlı',
    desc: 'Çılgınlık (frenzy) daha geç tetiklenir. (Seviye başına eşik noktası -5)',
    maxLevel: 2,
    costs: [7, 11],
    mods: (lvl) => ({ add: { frenzyPoint: -5 * lvl } }),
  }));
})(window.Vampur);
