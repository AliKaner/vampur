// Vampur — dünya: gökyüzü, tile zemin, sokak lambaları, gece aydınlatması,
// NPC/avcı popülasyonu, cesetler ve sıcak izler (hot zone). — singleton
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';

  class World {
    constructor() {
      this.npcs = [];
      this.hunters = [];
      this.corpses = [];  // {x, timer, discovered, animal}
      this.hotzones = []; // {x, nights}
      this.lamps = [];
      this.bgRoofs = [];  // paralaks arka plan silüeti
      this.lightCanvas = null;
    }

    init(alleys) {
      // ara sokaklara denk gelmeyen lambalar
      for (let x = 200; x < V.C.WORLD_LEN; x += 420) {
        const inAlley = alleys.some((a) => x > a.x0 - 40 && x < a.x1 + 40);
        if (!inAlley) this.lamps.push(x);
      }
      // uzak çatı silüeti
      let bx = -100;
      while (bx < V.C.WORLD_LEN * 0.5 + 600) {
        const w = V.U.rand(80, 180);
        this.bgRoofs.push({ x: bx, w, h: V.U.rand(60, 150) });
        bx += w + V.U.rand(10, 60);
      }
      this.lightCanvas = document.createElement('canvas');
      this.lightCanvas.width = V.C.VIEW_W;
      this.lightCanvas.height = V.C.VIEW_H;
    }

    // --- gece popülasyonu ---
    spawnNight(suspicion) {
      this.npcs = [];
      this.hunters = [];
      for (let i = 0; i < 10; i++) this.npcs.push(new V.NPC('insan', V.U.rand(200, V.C.WORLD_LEN - 200)));
      for (let i = 0; i < 2; i++) this.npcs.push(new V.NPC('sarhos', V.U.rand(300, V.C.WORLD_LEN - 300)));
      for (let i = 0; i < 6; i++) this.npcs.push(new V.NPC('fare', V.U.rand(100, V.C.WORLD_LEN - 100)));
      for (let i = 0; i < 3; i++) this.npcs.push(new V.NPC('kedi', V.U.rand(100, V.C.WORLD_LEN - 100)));

      const hunterCount = 1 + Math.floor(suspicion / 25);
      for (let i = 0; i < hunterCount; i++) {
        // sıcak iz varsa avcılar oraya yığılır
        let center;
        if (this.hotzones.length > 0 && i < this.hotzones.length) center = this.hotzones[i].x;
        else center = V.U.rand(600, V.C.WORLD_LEN - 600);
        this.hunters.push(new V.Hunter(center + V.U.rand(-200, 200), center));
      }
    }

    spawnDay() {
      // gündüz: kalabalık sokak, avcı yok (gündüz avcıları sığınak basar — resolveDay'de)
      this.npcs = [];
      this.hunters = [];
      for (let i = 0; i < 16; i++) this.npcs.push(new V.NPC('insan', V.U.rand(200, V.C.WORLD_LEN - 200)));
      for (let i = 0; i < 3; i++) this.npcs.push(new V.NPC('kedi', V.U.rand(100, V.C.WORLD_LEN - 100)));
    }

    addCorpse(x, animal) {
      if (animal) return; // hayvan ölüleri iz bırakmaz
      this.corpses.push({ x, timer: V.U.rand(25, 40), discovered: false });
    }

    hideCorpse(corpse) {
      const i = this.corpses.indexOf(corpse);
      if (i >= 0) this.corpses.splice(i, 1);
    }

    nearestCorpse(x, range) {
      let best = null, bestD = range;
      for (const c of this.corpses) {
        if (c.discovered) continue;
        const d = Math.abs(c.x - x);
        if (d < bestD) { best = c; bestD = d; }
      }
      return best;
    }

    nearestNPC(x, range, filter) {
      let best = null, bestD = range;
      for (const n of this.npcs) {
        if (!n.alive || n.drained) continue;
        if (filter && !filter(n)) continue;
        const d = Math.abs(n.x - x);
        if (d < bestD) { best = n; bestD = d; }
      }
      return best;
    }

    discover(corpse, game) {
      corpse.discovered = true;
      game.addSuspicion(22, 'Bir ceset bulundu!');
      this.hotzones.push({ x: corpse.x, nights: 2 });
      V.Audio.getInstance().alert();
      game.toast('CESET BULUNDU — bölge artık sıcak. Avcılar yığılacak.');
      // yakındaki avcılar bölgeye koşar
      for (const h of this.hunters) {
        if (Math.abs(h.x - corpse.x) < 1200) h.patrolCenter = corpse.x;
      }
    }

    onNightEnd(game) {
      // gece bulunmamış cesetler gün içinde kesin bulunur
      for (const c of this.corpses) {
        if (!c.discovered) {
          game.addSuspicion(22, 'Gün içinde bir ceset bulundu');
          this.hotzones.push({ x: c.x, nights: 2 });
        }
      }
      this.corpses = [];
      this.hotzones = this.hotzones.filter((z) => --z.nights > 0);
    }

    update(dt, game) {
      for (const n of this.npcs) n.update(dt);
      for (const h of this.hunters) h.update(dt, game);
      for (const c of this.corpses) {
        if (c.discovered) continue;
        c.timer -= dt;
        // yoldan geçen biri görürse anında bulunur
        const witness = this.npcs.some((n) => n.alive && !n.sleeping && !n.isAnimal() && Math.abs(n.x - c.x) < 55);
        if (c.timer <= 0 || witness) this.discover(c, game);
      }
    }

    // --- çizim ---
    skyColors(clock) {
      // [üst, alt] gökyüzü renkleri
      if (clock >= 20 || clock < 4.5) return ['#0a0a1e', '#1a1a35'];
      if (clock < 6) { // şafak — tehdit turuncusu
        const t = (clock - 4.5) / 1.5;
        return [this._mix('#0a0a1e', '#c85a20', t * 0.7), this._mix('#1a1a35', '#e8a050', t)];
      }
      if (clock < 19) return ['#7aa8d8', '#c8d8e8']; // gündüz
      const t = (clock - 19) / 1; // alacakaranlık
      return [this._mix('#7aa8d8', '#0a0a1e', t), this._mix('#c8d8e8', '#1a1a35', t)];
    }

    _mix(a, b, t) {
      const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
      const r = Math.round(V.U.lerp((pa >> 16) & 255, (pb >> 16) & 255, t));
      const g = Math.round(V.U.lerp((pa >> 8) & 255, (pb >> 8) & 255, t));
      const bl = Math.round(V.U.lerp(pa & 255, (pb & 255), t));
      return 'rgb(' + r + ',' + g + ',' + bl + ')';
    }

    drawSky(ctx, clock) {
      const [top, bot] = this.skyColors(clock);
      const grd = ctx.createLinearGradient(0, 0, 0, V.C.GROUND_Y);
      grd.addColorStop(0, top);
      grd.addColorStop(1, bot);
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, V.C.VIEW_W, V.C.VIEW_H);

      const night = clock >= 20 || clock < 6;
      if (night) {
        // yıldızlar (deterministik)
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        for (let i = 0; i < 60; i++) {
          const sx = (i * 137.5) % V.C.VIEW_W;
          const sy = (i * 89.3) % (V.C.GROUND_Y - 120);
          ctx.fillRect(sx, sy, (i % 3 === 0) ? 2 : 1, (i % 3 === 0) ? 2 : 1);
        }
        // ay
        ctx.fillStyle = '#e8e8d8';
        ctx.beginPath();
        ctx.arc(V.C.VIEW_W - 140, 90, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = this.skyColors(clock)[0];
        ctx.beginPath();
        ctx.arc(V.C.VIEW_W - 150, 84, 22, 0, Math.PI * 2);
        ctx.fill();
      } else if (clock >= 6 && clock < 19) {
        // güneş — vampir için tehdit
        ctx.fillStyle = '#fff2c8';
        ctx.beginPath();
        ctx.arc(V.C.VIEW_W - 140, 90, 32, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    drawBackdrop(ctx, cam) {
      // uzak çatı silüeti (paralaks 0.4)
      ctx.fillStyle = 'rgba(18,18,34,0.85)';
      for (const b of this.bgRoofs) {
        const x = b.x - cam * 0.4;
        if (x + b.w < -20 || x > V.C.VIEW_W + 20) continue;
        ctx.fillRect(x, V.C.GROUND_Y - 90 - b.h, b.w, b.h + 90);
      }
    }

    drawGround(ctx, cam) {
      const gy = V.C.GROUND_Y;
      const T = V.C.TILE;
      ctx.fillStyle = '#26222c';
      ctx.fillRect(0, gy, V.C.VIEW_W, V.C.VIEW_H - gy);
      // kaldırım taşı tile deseni
      const start = Math.floor(cam / T) * T;
      for (let wx = start; wx < cam + V.C.VIEW_W + T; wx += T) {
        const sx = wx - cam;
        const shade = (Math.floor(wx / T) % 2 === 0) ? '#2d2936' : '#292531';
        ctx.fillStyle = shade;
        ctx.fillRect(sx, gy, T - 2, 14);
        ctx.fillStyle = '#211d29';
        ctx.fillRect(sx, gy + 14, T - 2, 4);
        // alt sıra kayık desen
        ctx.fillStyle = (Math.floor(wx / T) % 2 === 0) ? '#282430' : '#2b2734';
        ctx.fillRect(sx - T / 2, gy + 18, T - 2, 14);
      }
    }

    drawLamps(ctx, cam) {
      const gy = V.C.GROUND_Y;
      for (const lx of this.lamps) {
        const x = lx - cam;
        if (x < -30 || x > V.C.VIEW_W + 30) continue;
        ctx.strokeStyle = '#3a3a44';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x, gy);
        ctx.lineTo(x, gy - 96);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,200,110,0.95)';
        ctx.fillRect(x - 5, gy - 106, 10, 12);
      }
    }

    drawCorpses(ctx, cam) {
      const gy = V.C.GROUND_Y;
      for (const c of this.corpses) {
        const x = c.x - cam;
        if (x < -40 || x > V.C.VIEW_W + 40) continue;
        ctx.fillStyle = '#4a4048';
        ctx.fillRect(x - 14, gy - 7, 28, 7);
        ctx.fillStyle = '#b09880';
        ctx.beginPath();
        ctx.arc(x + 17, gy - 5, 5, 0, Math.PI * 2);
        ctx.fill();
        // kan izi
        ctx.fillStyle = 'rgba(120,20,25,0.7)';
        ctx.beginPath();
        ctx.ellipse(x + 10, gy - 1, 12, 3, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Gece karanlığı: her şeyin üstüne çizilir; lamba/pencere/oyuncu çevresi delinir.
    drawLighting(ctx, cam, clock, alleys, playerX) {
      const night = clock >= 20 || clock < 6;
      const dawn = clock >= 5 && clock < 6;
      if (!night && !(clock >= 19)) {
        // gündüz: karanlık yok, sadece ara sokak gölgesi hafif
        this._drawAlleyShade(ctx, cam, alleys, 0.18);
        return;
      }
      const lc = this.lightCanvas.getContext('2d');
      lc.clearRect(0, 0, V.C.VIEW_W, V.C.VIEW_H);
      let darkness = night ? 0.55 : (clock - 19) * 0.55;
      if (dawn) darkness *= 1 - (clock - 5) * 0.6;
      lc.fillStyle = 'rgba(8,8,28,' + darkness.toFixed(3) + ')';
      lc.fillRect(0, 0, V.C.VIEW_W, V.C.VIEW_H);

      // ışık delikleri
      lc.globalCompositeOperation = 'destination-out';
      const punch = (x, y, r, a) => {
        const grd = lc.createRadialGradient(x, y, 4, x, y, r);
        grd.addColorStop(0, 'rgba(0,0,0,' + a + ')');
        grd.addColorStop(1, 'rgba(0,0,0,0)');
        lc.fillStyle = grd;
        lc.fillRect(x - r, y - r, r * 2, r * 2);
      };
      for (const lx of this.lamps) {
        const x = lx - cam;
        if (x < -140 || x > V.C.VIEW_W + 140) continue;
        punch(x, V.C.GROUND_Y - 100, 130, 0.9);
      }
      // vampir gece görüşü: oyuncu çevresi hafif aydınlık
      punch(playerX - cam, V.C.GROUND_Y - 24, 90, 0.5);
      lc.globalCompositeOperation = 'source-over';

      // ara sokaklar ekstra karanlık (ışık deliklerinin üstüne)
      for (const a of alleys) {
        const x0 = a.x0 - cam, x1 = a.x1 - cam;
        if (x1 < 0 || x0 > V.C.VIEW_W) continue;
        lc.fillStyle = 'rgba(4,4,16,0.4)';
        lc.fillRect(x0, 0, x1 - x0, V.C.VIEW_H);
      }
      ctx.drawImage(this.lightCanvas, 0, 0);
    }

    _drawAlleyShade(ctx, cam, alleys, alpha) {
      for (const a of alleys) {
        const x0 = a.x0 - cam, x1 = a.x1 - cam;
        if (x1 < 0 || x0 > V.C.VIEW_W) continue;
        ctx.fillStyle = 'rgba(10,10,30,' + alpha + ')';
        ctx.fillRect(x0, 0, x1 - x0, V.C.VIEW_H);
      }
    }

    drawEntities(ctx, cam, isNight) {
      this.drawCorpses(ctx, cam);
      for (const n of this.npcs) n.draw(ctx, cam);
      for (const h of this.hunters) h.draw(ctx, cam, isNight);
    }
  }

  let instance = null;
  V.World = { getInstance() { return instance || (instance = new World()); } };
})(window.Vampur);
