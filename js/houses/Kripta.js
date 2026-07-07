// Ev tipi: Kripta / Mezarlık — bedava, orta güvenlikli gündüz sığınağı.
// Avcıların ilk baktığı yerlerden: %15 baskın riski.
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';

  class Kripta extends V.House {
    constructor(x) {
      super(x, 260, 90, 'Kripta');
    }

    prompt(game) { return 'Kriptada uyu (bedava, riskli)'; }

    action(game) {
      game.ui.showCard({
        title: 'Mezarlık Kriptası',
        text: 'Taş lahitin kapağı ağır ama içi serin ve karanlık. Bedava — ama avcıların ilk baktığı yerlerden biri.',
        choices: [
          {
            label: 'Lahitte uyu',
            sub: 'Bedava. %15 gündüz baskını riski',
            fn: () => { game.ui.closeCard(); game.sleepAt(this, 0.15); },
          },
          { label: 'Vazgeç', sub: '', fn: () => game.ui.closeCard() },
        ],
      });
    }

    draw(ctx, cam) {
      const x = this.x - cam;
      const gy = V.C.GROUND_Y;
      // alçak kripta yapısı
      ctx.fillStyle = '#41414d';
      ctx.fillRect(x + 70, gy - this.h, 120, this.h);
      ctx.fillStyle = '#32323c';
      ctx.beginPath();
      ctx.moveTo(x + 62, gy - this.h);
      ctx.lineTo(x + 130, gy - this.h - 30);
      ctx.lineTo(x + 198, gy - this.h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1a1a24';
      ctx.fillRect(this.doorX - cam - 14, gy - 44, 28, 44);
      // mezar taşları
      ctx.fillStyle = '#4a4a55';
      for (let i = 0; i < 4; i++) {
        const tx = x + 8 + i * 26;
        ctx.fillRect(tx, gy - 22, 14, 22);
        ctx.beginPath();
        ctx.arc(tx + 7, gy - 22, 7, Math.PI, 0);
        ctx.fill();
      }
      for (let i = 0; i < 2; i++) {
        const tx = x + 208 + i * 26;
        ctx.fillStyle = '#4a4a55';
        ctx.fillRect(tx, gy - 20, 14, 20);
      }
      this.drawSign(ctx, cam, 'MEZARLIK', '#9aa5b5');
    }
  }

  V.Kripta = Kripta;
})(window.Vampur);
