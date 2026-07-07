// Ev tipi: Avcı Locası — tehlike bölgesi. Yaklaşmak şüphe yaratır;
// kapısında avcı nöbet tutar. (Demo: keşif + tehdit; içeri girme yok.)
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';

  class AvciLocasi extends V.House {
    constructor(x) {
      super(x, 280, 200, 'Avcı Locası');
      this._warned = false;
    }

    prompt(game) { return 'Kapıyı gözetle (tehlikeli)'; }

    action(game) {
      this.usedTonight = true;
      V.Audio.getInstance().speak(8);
      game.ui.showCard({
        title: 'Avcı Locası',
        text: 'İçeriden gümüş bileme sesi geliyor. Duvarda kazıklar, şişelerde kutsal su. Bir ilan tahtası: üstünde kabataslak bir eşkal var... sana benziyor mu?',
        choices: [
          {
            label: 'İlan tahtasını incele',
            sub: 'Şüphe seviyeni tam öğren, ama %20 fark edilme riski',
            fn: () => {
              const s = Math.round(game.player.suspicion);
              game.toast('Eşkal ' + (s > 50 ? 'fazlasıyla' : s > 25 ? 'rahatsız edici derecede' : 'şükür ki pek') + ' sana benziyor. (Şüphe: ' + s + '/100)');
              if (V.U.chance(0.2)) {
                game.addSuspicion(6, 'Locanın önünde oyalanan silüet fark edildi');
                game.startChase('Nöbetçi seni fark etti!');
              }
              game.ui.closeCard();
            },
          },
          { label: 'Uzaklaş', sub: 'Buranın hayrı yok', fn: () => game.ui.closeCard() },
        ],
      });
    }

    update(dt, game) {
      // locaya çok yaklaşmak başlı başına risklidir
      if (!this._warned && Math.abs(game.player.x - this.doorX) < 200) {
        this._warned = true;
        game.toast('Avcı Locası... Buralarda görülmek iyi fikir değil.');
      }
    }

    draw(ctx, cam) {
      this.drawBase(ctx, cam, '#2a2020', '#1c1414');
      this.drawWindows(ctx, cam, 3, 2, true);
      const x = this.doorX - cam;
      const gy = V.C.GROUND_Y;
      // kapı üstünde kazık amblemi
      ctx.strokeStyle = '#c85a3a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x - 10, gy - 78); ctx.lineTo(x + 10, gy - 58);
      ctx.moveTo(x + 10, gy - 78); ctx.lineTo(x - 10, gy - 58);
      ctx.stroke();
      // meşaleler
      ctx.fillStyle = 'rgba(255,140,50,0.95)';
      ctx.fillRect(x - 40, gy - 70, 5, 8);
      ctx.fillRect(x + 35, gy - 70, 5, 8);
      this.drawSign(ctx, cam, 'AVCI LOCASI', '#c85a3a');
    }
  }

  V.AvciLocasi = AvciLocasi;
})(window.Vampur);
