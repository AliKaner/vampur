// Vampur — ev/bina taban sınıfı
// Her ev tipi kendi dosyasında bu sınıftan türer.
// prompt(game): oyuncu kapıdayken gösterilecek aksiyon metni (yoksa null)
// action(game): aksiyon tuşuna basılınca ne olur
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';

  class House {
    constructor(x, w, h, name) {
      this.x = x;
      this.w = w;
      this.h = h;
      this.name = name;
      this.doorX = x + w / 2; // kapı merkezi
      this.usedTonight = false; // gece başına bir kez kullanılan etkileşimler için
      this.discovered = false;  // ilk keşif puanı için
    }

    contains(px) { return px >= this.x && px <= this.x + this.w; }
    atDoor(px) { return Math.abs(px - this.doorX) < 34; }

    prompt(game) { return null; }
    action(game) {}
    nightReset() { this.usedTonight = false; }

    // --- ortak placeholder çizim yardımcıları ---
    drawBase(ctx, cam, bodyColor, roofColor) {
      const x = this.x - cam;
      const gy = V.C.GROUND_Y;
      // gövde
      ctx.fillStyle = bodyColor;
      ctx.fillRect(x, gy - this.h, this.w, this.h);
      // çatı
      ctx.fillStyle = roofColor;
      ctx.beginPath();
      ctx.moveTo(x - 8, gy - this.h);
      ctx.lineTo(x + this.w / 2, gy - this.h - 26);
      ctx.lineTo(x + this.w + 8, gy - this.h);
      ctx.closePath();
      ctx.fill();
      // kapı
      ctx.fillStyle = '#241a12';
      ctx.fillRect(this.doorX - cam - 12, gy - 40, 24, 40);
    }

    drawWindows(ctx, cam, cols, rows, lit) {
      const x = this.x - cam;
      const gy = V.C.GROUND_Y;
      const padX = 18, padTop = 16;
      const availW = this.w - padX * 2;
      const availH = this.h - padTop - 50;
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          const wx = x + padX + (c + 0.5) * (availW / cols) - 6;
          const wy = gy - this.h + padTop + r * (availH / Math.max(1, rows - 0.5));
          // pencere ışığı: deterministik yanıp sönme yerine sabit desen
          const isLit = lit && ((c * 7 + r * 13 + Math.floor(this.x)) % 3 === 0);
          ctx.fillStyle = isLit ? 'rgba(255,190,90,0.9)' : '#0d0d18';
          ctx.fillRect(wx, wy, 12, 14);
        }
      }
    }

    drawSign(ctx, cam, text, color) {
      const x = this.doorX - cam;
      const gy = V.C.GROUND_Y;
      ctx.fillStyle = 'rgba(20,16,10,0.9)';
      ctx.fillRect(x - 34, gy - 62, 68, 16);
      ctx.fillStyle = color || '#e8c66a';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(text, x, gy - 50);
      ctx.textAlign = 'left';
    }

    draw(ctx, cam) {
      this.drawBase(ctx, cam, '#3a3448', '#2a2436');
      this.drawWindows(ctx, cam, 3, 2, true);
    }

    update(dt, game) {}
  }

  V.House = House;
})(window.Vampur);
