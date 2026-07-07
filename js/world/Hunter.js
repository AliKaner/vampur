// Vampur — vampir avcısı. Devriye gezer, şüpheli davranış görürse kovalar.
// Kovalamacadan kurtulmak zor ama hep mümkün: mesafe aç, kalabalık/kilise/kanalizasyon.
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';

  const VISION_BASE = 260;
  const ATTACK_RANGE = 26;

  class Hunter {
    constructor(x, patrolCenter) {
      this.x = x;
      this.dir = V.U.chance(0.5) ? 1 : -1;
      this.state = 'patrol'; // patrol | chase
      this.patrolCenter = patrolCenter || x;
      this.patrolRadius = 500;
      this.phase = Math.random() * 10;
      this.loseTimer = 0;     // takibi kaybetme sayacı
      this.attackCd = 0;
      this.calmCd = 0;        // takip kırıldıktan sonra tekrar tespit edememe süresi
    }

    vision() {
      return VISION_BASE * V.PerkManager.getInstance().mult('detectRadius');
    }

    // Oyuncu şu an tespit edilebilir mi?
    canSee(game) {
      const p = game.player;
      if (this.calmCd > 0) return false;
      if (p.hidden || p.inChurch || game.sleeping) return false;
      // Gündüz Yürüyen Sv3: gündüz asla teşhis edilmez
      if (game.phase === 'day' && V.PerkManager.getInstance().daywalkerLevel() >= 3) return false;
      const d = p.x - this.x;
      if (Math.abs(d) > this.vision()) return false;
      // yüzü dönük olmalı (çok yakın hariç)
      if (Math.abs(d) > 60 && Math.sign(d) !== this.dir) return false;
      return true;
    }

    update(dt, game) {
      const p = game.player;
      this.attackCd = Math.max(0, this.attackCd - dt);
      this.calmCd = Math.max(0, this.calmCd - dt);
      this.phase += dt * 6;

      if (this.state === 'patrol') {
        this.x += this.dir * V.C.HUNTER_SPEED * 0.4 * dt;
        if (this.x < this.patrolCenter - this.patrolRadius || this.x < 30) this.dir = 1;
        if (this.x > this.patrolCenter + this.patrolRadius || this.x > V.C.WORLD_LEN - 30) this.dir = -1;

        if (this.canSee(game)) {
          const incriminated = p.incriminated() || p.suspicion >= 70;
          const pointBlank = Math.abs(p.x - this.x) < 50 && p.suspicion >= 40;
          if (incriminated || pointBlank) game.startChase('Bir avcı seni teşhis etti!');
        }
      } else if (this.state === 'chase') {
        // hedef görünmezse (kilise/pusu/rögar) veya çok uzaksa takibi kaybet
        const d = p.x - this.x;
        if (p.hidden || p.inChurch || Math.abs(d) > 620) {
          this.loseTimer += dt;
          if (this.loseTimer > 3) {
            this.state = 'patrol';
            this.calmCd = 6;
            game.onHunterLost();
            return;
          }
        } else {
          this.loseTimer = 0;
        }
        this.dir = d >= 0 ? 1 : -1;
        this.x += this.dir * V.C.HUNTER_SPEED * dt;

        if (Math.abs(p.x - this.x) < ATTACK_RANGE && this.attackCd <= 0 && !p.hidden && !p.inChurch) {
          this.attackCd = 1.2;
          p.damage(12, 'avcı kazığı');
          p.x += this.dir * 44; // geri savrulma
          V.Audio.getInstance().hurt();
          game.toast('Kazık sıyırdı! Kaç!');
        }
      }
    }

    startChase() {
      if (this.calmCd > 0) return;
      this.state = 'chase';
      this.loseTimer = 0;
    }

    stopChase() {
      this.state = 'patrol';
      this.calmCd = 6;
    }

    draw(ctx, cam, isNight) {
      const x = this.x - cam;
      if (x < -60 || x > V.C.VIEW_W + 60) return;
      const gy = V.C.GROUND_Y;
      const moving = this.state === 'chase' ? 2 : 0.9;
      const walk = Math.sin(this.phase * moving);

      // fener ışığı (devriye)
      if (isNight) {
        const grd = ctx.createRadialGradient(x + this.dir * 30, gy - 20, 4, x + this.dir * 30, gy - 20, 90);
        grd.addColorStop(0, 'rgba(255,200,120,0.20)');
        grd.addColorStop(1, 'rgba(255,200,120,0)');
        ctx.fillStyle = grd;
        ctx.fillRect(x - 100, gy - 110, 260, 120);
      }

      // bacaklar
      ctx.strokeStyle = '#1c1c22';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(x, gy - 17);
      ctx.lineTo(x + walk * 6, gy);
      ctx.moveTo(x, gy - 17);
      ctx.lineTo(x - walk * 6, gy);
      ctx.stroke();
      // uzun palto
      ctx.fillStyle = this.state === 'chase' ? '#5a2626' : '#3d2f26';
      ctx.beginPath();
      ctx.moveTo(x - 7, gy - 32);
      ctx.lineTo(x + 7, gy - 32);
      ctx.lineTo(x + 9, gy - 8);
      ctx.lineTo(x - 9, gy - 8);
      ctx.closePath();
      ctx.fill();
      // arbalet/kazık (yön tarafında)
      ctx.strokeStyle = '#6a5030';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + this.dir * 6, gy - 24);
      ctx.lineTo(x + this.dir * 20, gy - 26);
      ctx.stroke();
      // kafa + geniş kenarlı şapka
      ctx.fillStyle = '#c8a888';
      ctx.beginPath();
      ctx.arc(x, gy - 37, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1c1c22';
      ctx.fillRect(x - 11, gy - 42, 22, 3);
      ctx.fillRect(x - 6, gy - 48, 12, 7);
      // kovalarken kızıl bakış
      if (this.state === 'chase') {
        ctx.fillStyle = '#ff4a3a';
        ctx.fillRect(x + this.dir * 2, gy - 38, 3, 2);
      }
    }
  }

  V.Hunter = Hunter;
})(window.Vampur);
