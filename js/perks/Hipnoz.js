// Perk: Hipnoz — tanığın hafızasını silme seçeneği açılır (şüphe artışı engellenir)
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';
  V.registerPerk(new V.Perk({
    id: 'hipnoz',
    name: 'Hipnoz',
    desc: 'Beslenmeye tanık olanların hafızasını silebilirsin — şüphe artmaz.',
    maxLevel: 1,
    costs: [10],
    mods: () => ({ add: { canHypnotize: 1 } }),
  }));
})(window.Vampur);
