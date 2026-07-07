// Ev tipi: Pazar — gece pazarı / karaborsa. Eşya satın alma + kalabalığa karışma
// (kovalamacayı keser: avcılar sivillerin arasında saldıramaz).
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';

  class Pazar extends V.House {
    constructor(x) {
      super(x, 320, 110, 'Pazar');
    }

    prompt(game) {
      return game.inChase() ? 'Kalabalığa karış!' : 'Pazara bak';
    }

    action(game) {
      if (game.inChase()) {
        game.breakChase('Kalabalığa karıştın — avcılar sivillerin arasında saldıramadı.');
        return;
      }
      V.Audio.getInstance().speak(7);
      game.ui.showMarket();
    }

    draw(ctx, cam) {
      const x = this.x - cam;
      const gy = V.C.GROUND_Y;
      // tezgahlar
      const stallColors = ['#6a3a3a', '#3a5a3a', '#3a3a6a', '#6a5a2a'];
      for (let i = 0; i < 4; i++) {
        const sx = x + 10 + i * 78;
        ctx.fillStyle = '#4a3826';
        ctx.fillRect(sx, gy - 34, 64, 34);
        // tente
        ctx.fillStyle = stallColors[i];
        ctx.beginPath();
        ctx.moveTo(sx - 6, gy - 34);
        ctx.lineTo(sx + 8, gy - 60);
        ctx.lineTo(sx + 56, gy - 60);
        ctx.lineTo(sx + 70, gy - 34);
        ctx.closePath();
        ctx.fill();
        // tezgah üstü mallar
        ctx.fillStyle = '#c8b280';
        ctx.fillRect(sx + 8, gy - 40, 10, 6);
        ctx.fillRect(sx + 26, gy - 40, 10, 6);
        ctx.fillRect(sx + 44, gy - 40, 10, 6);
      }
      // fener
      ctx.fillStyle = 'rgba(255,180,80,0.9)';
      ctx.fillRect(x + 150, gy - 74, 6, 6);
      this.drawSign(ctx, cam, 'PAZAR', '#e8a66a');
    }
  }

  V.Pazar = Pazar;
})(window.Vampur);
