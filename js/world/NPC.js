// Vampur — NPC'ler: insanlar (yürüyen/sarhoş) ve hayvanlar (fare, kedi).
// Placeholder gövdeler prosedürel yürüyüş animasyonuyla çizilir.
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';

  const KIND = {
    insan:  { speed: 46, h: 34, blood: 25, animal: false },
    sarhos: { speed: 0,  h: 34, blood: 25, animal: false },
    fare:   { speed: 70, h: 6,  blood: 6,  animal: true },
    kedi:   { speed: 55, h: 12, blood: 9,  animal: true },
  };

  class NPC {
    constructor(kind, x) {
      this.kind = kind;
      this.cfg = KIND[kind];
      this.x = x;
      this.dir = V.U.chance(0.5) ? 1 : -1;
      this.alive = true;
      this.sleeping = kind === 'sarhos';
      this.drained = false;   // bu gece beslenildi mi (tekrar beslenilemez)
      this.robbed = false;
      this.phase = Math.random() * 10; // animasyon fazı
      this.turnTimer = V.U.rand(2, 7);
      this.palette = V.U.pick(['#7a6a5a', '#5a6a7a', '#6a5a7a', '#6a7a5a', '#8a7060']);
    }

    isAnimal() { return this.cfg.animal; }

    update(dt) {
      if (!this.alive || this.sleeping) return;
      this.x += this.dir * this.cfg.speed * dt;
      this.phase += dt * this.cfg.speed * 0.13;
      this.turnTimer -= dt;
      if (this.turnTimer <= 0 || this.x < 30 || this.x > V.C.WORLD_LEN - 30) {
        this.dir *= -1;
        this.x = V.U.clamp(this.x, 30, V.C.WORLD_LEN - 30);
        this.turnTimer = V.U.rand(3, 9);
      }
    }

    draw(ctx, cam) {
      const x = this.x - cam;
      if (x < -40 || x > V.C.VIEW_W + 40) return;
      const gy = V.C.GROUND_Y;

      if (!this.alive) return; // cesetler World tarafından çizilir

      if (this.kind === 'fare' || this.kind === 'kedi') {
        const s = this.kind === 'kedi' ? 1.6 : 1;
        const bob = Math.sin(this.phase * 2) * 1.2;
        ctx.fillStyle = this.kind === 'kedi' ? '#4a4a52' : '#5a5148';
        ctx.beginPath();
        ctx.ellipse(x, gy - 4 * s + bob * 0.3, 8 * s, 4 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        // kafa + kuyruk
        ctx.beginPath();
        ctx.arc(x + this.dir * 8 * s, gy - 5 * s, 3 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x - this.dir * 8 * s, gy - 4 * s);
        ctx.quadraticCurveTo(x - this.dir * 15 * s, gy - 8 * s - bob, x - this.dir * 18 * s, gy - 5 * s);
        ctx.stroke();
        return;
      }

      // insan / sarhoş
      if (this.sleeping) {
        // yerde yatan figür
        ctx.fillStyle = this.palette;
        ctx.fillRect(x - 14, gy - 8, 28, 8);
        ctx.beginPath();
        ctx.arc(x + 17, gy - 6, 5, 0, Math.PI * 2);
        ctx.fill();
        // şişe
        ctx.fillStyle = '#3a5a3a';
        ctx.fillRect(x - 22, gy - 5, 4, 5);
        return;
      }

      const walk = Math.sin(this.phase);
      // bacaklar
      ctx.strokeStyle = '#2a2a30';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, gy - 16);
      ctx.lineTo(x + walk * 5, gy);
      ctx.moveTo(x, gy - 16);
      ctx.lineTo(x - walk * 5, gy);
      ctx.stroke();
      // gövde
      ctx.fillStyle = this.palette;
      ctx.fillRect(x - 5, gy - 30, 10, 15);
      // kollar
      ctx.strokeStyle = this.palette;
      ctx.beginPath();
      ctx.moveTo(x, gy - 27);
      ctx.lineTo(x - walk * 4, gy - 18);
      ctx.stroke();
      // kafa
      ctx.fillStyle = '#c8a888';
      ctx.beginPath();
      ctx.arc(x, gy - 35, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  V.NPC = NPC;
})(window.Vampur);
