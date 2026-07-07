// Ev tipi: Kanalizasyon girişi (rögar) — iz kaybettirme mekaniği.
// Girince kovalamaca kesin biter, diğer rögardan çıkarsın. Bedel: -2 kan, pislik.
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';

  class Kanalizasyon extends V.House {
    constructor(x) {
      super(x, 60, 0, 'Rögar');
      this.doorX = x + 30;
      this.pair = null; // diğer rögar; HouseManager bağlar
    }

    prompt(game) {
      return game.inChase() ? 'Kanalizasyona in — izi kaybettir!' : 'Kanalizasyona in';
    }

    action(game) {
      if (!this.pair) return;
      V.Audio.getInstance().whoosh();
      if (game.inChase()) game.breakChase('Kanalizasyonda iz kaybettirdin — avcılar pis suya girmedi.');
      game.player.x = this.pair.doorX;
      game.player.gainBlood(-2); // pis su, efor
      game.cam = V.U.clamp(game.player.x - V.C.VIEW_W / 2, 0, V.C.WORLD_LEN - V.C.VIEW_W);
      game.toast('Şehrin altından süzüldün. Kokun bir süre pek... insani değil.');
    }

    draw(ctx, cam) {
      const x = this.doorX - cam;
      const gy = V.C.GROUND_Y;
      ctx.fillStyle = '#1c1c22';
      ctx.beginPath();
      ctx.ellipse(x, gy + 6, 22, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#55555f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, gy + 6, 22, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
      // ızgara çizgileri
      ctx.beginPath();
      ctx.moveTo(x - 12, gy + 4); ctx.lineTo(x + 12, gy + 4);
      ctx.moveTo(x - 14, gy + 7); ctx.lineTo(x + 14, gy + 7);
      ctx.stroke();
    }
  }

  V.Kanalizasyon = Kanalizasyon;
})(window.Vampur);
