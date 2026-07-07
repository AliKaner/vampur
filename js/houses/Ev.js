// Ev tipi: sıradan konut — arka plan dokusu + "pencereyi dinle" etkileşimi.
// İçeride uyuyan biri olabilir: riskli ama doyurucu beslenme fırsatı.
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';

  class Ev extends V.House {
    constructor(x, w) {
      super(x, w, V.U.irand(120, 170), 'Ev');
      this.palette = V.U.pick([
        ['#3a3448', '#2a2436'],
        ['#40384a', '#2e2838'],
        ['#35404a', '#243038'],
        ['#453a3a', '#332a2a'],
      ]);
    }

    prompt(game) {
      if (this.usedTonight) return null;
      return 'Pencereyi dinle';
    }

    action(game) {
      this.usedTonight = true;
      V.Audio.getInstance().action();
      const roll = Math.random();
      if (roll < 0.30) {
        // içeride uyuyan biri var — pencereden beslenme fırsatı
        game.ui.showCard({
          title: 'Açık Pencere',
          text: 'İçeride biri derin uykuda. Pencere aralık — sessiz olursan fark etmez.',
          choices: [
            {
              label: 'Sessizce beslen (+25 kan)',
              sub: '%25 uyanma riski: uyanırsa çığlık → şüphe +18',
              fn: () => {
                V.Audio.getInstance().bite();
                game.player.gainBlood(25 * V.PerkManager.getInstance().mult('feedYieldHuman'));
                if (V.U.chance(0.25)) {
                  game.addSuspicion(18, 'Kurban uyandı, çığlık attı!');
                  V.Audio.getInstance().alert();
                } else {
                  V.GameState.getInstance().addPoints(4, 'temiz beslenme');
                }
                game.ui.closeCard();
              },
            },
            {
              label: 'Değerli eşyaları al',
              sub: '+' + 6 + '-14 para, %20 uyanma riski',
              fn: () => {
                V.Economy.getInstance().earn(V.U.irand(6, 14), 'ev soygunu');
                V.Audio.getInstance().coin();
                if (V.U.chance(0.2)) game.addSuspicion(12, 'Ev sahibi uyandı!');
                game.ui.closeCard();
              },
            },
            { label: 'Vazgeç', sub: 'Sessizce uzaklaş', fn: () => game.ui.closeCard() },
          ],
        });
      } else if (roll < 0.45) {
        game.addSuspicion(4, 'İçeride bir köpek havladı!');
        game.toast('Köpek havladı — buradan uzaklaşsan iyi olur. (Şüphe +4)');
        V.Audio.getInstance().hurt();
      } else {
        game.toast('İçerisi sessiz. Kimse yok gibi.');
      }
    }

    draw(ctx, cam) {
      this.drawBase(ctx, cam, this.palette[0], this.palette[1]);
      this.drawWindows(ctx, cam, 3, 2, true);
    }
  }

  V.Ev = Ev;
})(window.Vampur);
