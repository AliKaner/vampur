// Vampur — oyuncu durumu: istatistikler, envanter, frenzy eşiği.
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';

  class Player {
    constructor() {
      this.x = 1400; // Han yakınında başla
      this.facing = 1;
      this.game = null; // Game tarafından atanır

      this.blood = 70;
      this.maxBlood = 100;
      this.hp = 100;
      this.maxHp = 100;
      this.control = 20;    // Saldırma Eşiği'nin kaynağı: yüksek kontrol = geç frenzy
      this.humanity = 80;
      this.suspicion = 8;
      this.lordKills = 0;   // insan öldürerek beslenme sayısı — Lordluk yolu

      this.inChurch = false;
      this.hidden = false;  // pusu modu
      this.lastFedAt = -999; // suça bulaşmışlık için (performans saati, sn)

      this.inventory = {};  // itemId -> adet
    }

    // Kan bu değerin altına inerse frenzy tetiklenir.
    frenzyPoint() {
      const base = 26 - this.control * 0.26;
      return V.U.clamp(base + V.PerkManager.getInstance().add('frenzyPoint'), 0, 40);
    }

    gainBlood(n) {
      this.blood = V.U.clamp(this.blood + n, 0, this.maxBlood);
    }

    damage(n, src) {
      this.hp -= n;
      if (this.hp <= 0 && this.game && !this.game.over) {
        this.hp = 0;
        this.game.gameOver(src);
      }
    }

    heal(n) { this.hp = V.U.clamp(this.hp + n, 0, this.maxHp); }

    // Yakın zamanda beslendi mi / frenzy'de mi → avcı için "suçüstü"
    incriminated() {
      return (performance.now() / 1000 - this.lastFedAt) < 5 || (this.game && this.game.frenzy);
    }

    markFed() { this.lastFedAt = performance.now() / 1000; }

    addItem(id) { this.inventory[id] = (this.inventory[id] || 0) + 1; }
    hasItem(id) { return (this.inventory[id] || 0) > 0; }
    removeItem(id) {
      if (!this.hasItem(id)) return false;
      this.inventory[id]--;
      if (this.inventory[id] <= 0) delete this.inventory[id];
      return true;
    }

    draw(ctx, cam, walkPhase, moving, frenzy) {
      const x = this.x - cam;
      const gy = V.C.GROUND_Y;
      const walk = moving ? Math.sin(walkPhase) : 0;
      const bob = moving ? Math.abs(Math.cos(walkPhase)) * 2 : Math.sin(performance.now() / 600) * 1.2;
      const f = this.facing;

      if (this.hidden) {
        // pusuda: çömelmiş silüet + çöp tenekesi
        ctx.fillStyle = '#2e2e38';
        ctx.fillRect(x + 12, gy - 26, 18, 26);
        ctx.fillStyle = '#26262e';
        ctx.fillRect(x + 10, gy - 30, 22, 5);
        ctx.fillStyle = 'rgba(30,26,40,0.95)';
        ctx.beginPath();
        ctx.arc(x - 2, gy - 12, 10, 0, Math.PI * 2);
        ctx.fill();
        // parlayan gözler
        ctx.fillStyle = frenzy ? '#ff3a2a' : '#c8b0ff';
        ctx.fillRect(x - 6 + f * 2, gy - 15, 2, 2);
        ctx.fillRect(x - 1 + f * 2, gy - 15, 2, 2);
        return;
      }

      // pelerin (arkada dalgalanır)
      const sway = Math.sin(performance.now() / 250) * 3 + (moving ? -f * 6 : 0);
      ctx.fillStyle = '#1e1428';
      ctx.beginPath();
      ctx.moveTo(x - f * 2, gy - 34 - bob);
      ctx.lineTo(x - f * 12 + sway * 0.4, gy - 6);
      ctx.lineTo(x + f * 4, gy - 10);
      ctx.closePath();
      ctx.fill();
      // bacaklar
      ctx.strokeStyle = '#181820';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(x, gy - 17 - bob);
      ctx.lineTo(x + walk * 6, gy);
      ctx.moveTo(x, gy - 17 - bob);
      ctx.lineTo(x - walk * 6, gy);
      ctx.stroke();
      // gövde
      ctx.fillStyle = '#2a2036';
      ctx.fillRect(x - 5, gy - 33 - bob, 10, 17);
      // yaka
      ctx.fillStyle = '#3d2a4a';
      ctx.beginPath();
      ctx.moveTo(x - 7, gy - 33 - bob);
      ctx.lineTo(x, gy - 26 - bob);
      ctx.lineTo(x + 7, gy - 33 - bob);
      ctx.closePath();
      ctx.fill();
      // kol
      ctx.strokeStyle = '#2a2036';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, gy - 29 - bob);
      ctx.lineTo(x + f * 5 - walk * 4, gy - 19 - bob);
      ctx.stroke();
      // kafa — soluk ten
      ctx.fillStyle = '#d8d0c8';
      ctx.beginPath();
      ctx.arc(x, gy - 38 - bob, 5.5, 0, Math.PI * 2);
      ctx.fill();
      // saç
      ctx.fillStyle = '#14141c';
      ctx.beginPath();
      ctx.arc(x - f * 1, gy - 40 - bob, 5, Math.PI, Math.PI * 2);
      ctx.fill();
      // gözler
      ctx.fillStyle = frenzy ? '#ff3a2a' : '#8a70c8';
      ctx.fillRect(x + f * 2, gy - 39 - bob, 2, 2);
      // haç taşıyorsa boyunda parıltı
      if (this.hasItem('hac')) {
        ctx.fillStyle = '#f5e9b8';
        ctx.fillRect(x - 1, gy - 30 - bob, 2, 5);
        ctx.fillRect(x - 3, gy - 28 - bob, 6, 2);
      }
    }
  }

  V.Player = Player;
})(window.Vampur);
