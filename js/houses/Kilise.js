// Ev tipi: Kilise — acı veren ama gerekli mekân.
// İçeride: can yanar, Saldırma Eşiği (kontrol) yükselir. Kovalamacayı da keser.
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';

  class Kilise extends V.House {
    constructor(x) {
      super(x, 360, 220, 'Kilise');
      this.almsTaken = false;
      this._sizzleTimer = 0;
    }

    prompt(game) {
      if (game.player.inChurch) return 'Kiliseden çık';
      return 'Kiliseye gir (canın yanacak!)';
    }

    action(game) {
      const p = game.player;
      if (p.inChurch) {
        p.inChurch = false;
        game.toast('Dışarı çıktın. Yanık izlerin tütüyor.');
      } else {
        p.inChurch = true;
        if (game.inChase()) game.breakChase('Avcılar kutsal alana girdiğini akıllarına bile getirmedi.');
        V.Audio.getInstance().sizzle();
        game.toast('Kutsal alan derini dağlıyor... ama iraden çelikleşiyor.');
      }
    }

    update(dt, game) {
      const p = game.player;
      if (!p.inChurch) return;
      // içeride değilse (kiliseden uzaklaştıysa) durumu düzelt
      if (!this.contains(p.x)) { p.inChurch = false; return; }

      const pm = V.PerkManager.getInstance();
      const humanityEase = p.humanity >= 70 ? 0.7 : 1; // yüksek insanlık yanmayı azaltır
      p.damage(3.5 * humanityEase * dt, 'kutsal alan');
      p.control = V.U.clamp(p.control + 0.9 * dt, 0, 100);

      this._sizzleTimer -= dt;
      if (this._sizzleTimer <= 0) {
        V.Audio.getInstance().sizzle();
        this._sizzleTimer = 0.25;
      }
      // canı bitmeden kendini dışarı at
      if (p.hp < 8) {
        p.inChurch = false;
        game.toast('Dayanamadın — kendini kapıdan dışarı attın!');
        V.Audio.getInstance().hurt();
      }
    }

    // gece başına bir kez bağış kutusu
    almsPrompt() { return this.almsTaken ? null : 'Bağış kutusunu karıştır'; }

    nightReset() {
      super.nightReset();
      this.almsTaken = false;
    }

    draw(ctx, cam) {
      this.drawBase(ctx, cam, '#4d4d5c', '#3a3a46');
      this.drawWindows(ctx, cam, 2, 2, true);
      // çan kulesi + haç
      const x = this.doorX - cam;
      const gy = V.C.GROUND_Y;
      ctx.fillStyle = '#3a3a46';
      ctx.fillRect(x - 18, gy - this.h - 80, 36, 80);
      ctx.strokeStyle = '#f5e9b8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, gy - this.h - 110); ctx.lineTo(x, gy - this.h - 82);
      ctx.moveTo(x - 9, gy - this.h - 101); ctx.lineTo(x + 9, gy - this.h - 101);
      ctx.stroke();
      // haçın soluk ışıması
      const grd = ctx.createRadialGradient(x, gy - this.h - 96, 2, x, gy - this.h - 96, 40);
      grd.addColorStop(0, 'rgba(245,233,184,0.35)');
      grd.addColorStop(1, 'rgba(245,233,184,0)');
      ctx.fillStyle = grd;
      ctx.fillRect(x - 40, gy - this.h - 136, 80, 80);
      this.drawSign(ctx, cam, 'KİLİSE', '#f5e9b8');
    }
  }

  V.Kilise = Kilise;
})(window.Vampur);
