// Vampur — eşya tanımları. Hepsi "fayda + bedel" mantığında.
// passive etkiler main.js / resolveDay içinde uygulanır; use() aktif kullanım.
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';

  V.ItemDefs = {
    'hac': {
      id: 'hac', name: 'Haç', price: 25, usable: false,
      desc: 'Taşıdığın sürece frenzy ASLA tetiklenmez. Bedel: her gün canını yakar (-8).',
    },
    'kutsal-su': {
      id: 'kutsal-su', name: 'Kutsal Su Şişesi', price: 20, usable: true,
      desc: 'Kovalamaca sırasında kullan: avcılar kaosa düşer, takip biter. Tek kullanımlık.',
      use(game) {
        if (game.inChase()) {
          game.breakChase('Kutsal su kaosu — avcılar birbirine girdi!');
          return true;
        }
        game.toast('Şu an peşinde kimse yok.');
        return false;
      },
    },
    'sarimsak': {
      id: 'sarimsak', name: 'Sarımsak Kolyesi', price: 15, usable: false,
      desc: 'Kimse vampir olduğuna inanmaz: şüphe artışı yarıya iner. Bedel: hız -%15, beslenme verimi -%15.',
    },
    'matara': {
      id: 'matara', name: 'Kan Matarası (dolu)', price: 18, usable: true,
      desc: 'İç: +20 kan (bayat — Demir Mide perki verimi artırır). Tek kullanımlık.',
      use(game) {
        const gain = 20 * V.PerkManager.getInstance().mult('flaskYield');
        game.player.gainBlood(gain);
        V.Audio.getInstance().drink();
        game.toast('Bayat ama iş görür. +' + Math.round(gain) + ' kan');
        return true;
      },
    },
    'toprak': {
      id: 'toprak', name: 'Memleket Toprağı', price: 40, usable: true,
      desc: 'Kullan: bulunduğun yerde güvenli gündüz uykusu (nerede olursan ol). Tek kullanımlık.',
      use(game) {
        game.sleepAnywhere();
        return true;
      },
    },
    'ayna': {
      id: 'ayna', name: 'Gümüş Ayna', price: 22, usable: false,
      desc: 'Yaklaşan avcıları önceden sezersin (ekran uyarısı). Bedel: gümüş her gün -2 can yakar.',
    },
    'sapka': {
      id: 'sapka', name: 'Geniş Şapka + Kaput', price: 12, usable: false,
      desc: 'Güneş hasarı %35 azalır. Bedel: gece dikkat çeker, şüphe artışı +%20.',
    },
    'gunluk': {
      id: 'gunluk', name: 'Emekli Avcının Günlüğü', price: 30, usable: false,
      desc: 'Avcıların yerini ekran kenarı oklarıyla görürsün. Bedel: üstünde bulunursa şüphe tavan yapar.',
    },
  };
})(window.Vampur);
