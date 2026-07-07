// Vampur — ev yöneticisi — singleton
// Sokak yerleşimini kurar (arka planda evler, aralarda karanlık ara sokaklar),
// tüm ev tiplerini günceller/çizer ve oyuncunun kapı etkileşimlerini bulur.
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';

  class HouseManager {
    constructor() {
      this.houses = [];
      this.alleys = []; // {x0, x1} karanlık ara sokaklar
    }

    build() {
      const H = this.houses;
      H.push(new V.Kripta(60));
      H.push(new V.Ev(420, 200));
      H.push(new V.Ev(660, 220));
      this.alleys.push({ x0: 880, x1: 1000 });
      H.push(new V.Ev(1000, 200));
      H.push(new V.Han(1250));
      this.alleys.push({ x0: 1600, x1: 1720 });
      H.push(new V.Kanalizasyon(1620));
      H.push(new V.Ev(1720, 210));
      H.push(new V.Pazar(1980));
      H.push(new V.Ev(2350, 200));
      this.alleys.push({ x0: 2600, x1: 2720 });
      H.push(new V.TerkedilmisBina(2720));
      H.push(new V.Ev(3030, 220));
      H.push(new V.Ev(3300, 200));
      this.alleys.push({ x0: 3550, x1: 3670 });
      H.push(new V.Kilise(3670));
      H.push(new V.Ev(4080, 210));
      this.alleys.push({ x0: 4340, x1: 4460 });
      H.push(new V.Ev(4460, 200));
      H.push(new V.Ev(4710, 220));
      H.push(new V.TerkedilmisBina(4980));
      this.alleys.push({ x0: 5290, x1: 5410 });
      H.push(new V.Kanalizasyon(5300));
      H.push(new V.Ev(5410, 200));
      H.push(new V.Ev(5660, 210));
      H.push(new V.Ev(5920, 200));
      this.alleys.push({ x0: 6170, x1: 6290 });
      H.push(new V.AvciLocasi(6290));
      H.push(new V.Ev(6620, 200));
      H.push(new V.Ev(6870, 220));

      // rögarları eşle
      const manholes = H.filter((h) => h instanceof V.Kanalizasyon);
      if (manholes.length === 2) {
        manholes[0].pair = manholes[1];
        manholes[1].pair = manholes[0];
      }
      this.kilise = H.find((h) => h instanceof V.Kilise);
    }

    inAlley(x) {
      return this.alleys.some((a) => x >= a.x0 && x <= a.x1);
    }

    // Oyuncunun kapısında durduğu ev (etkileşim hedefi)
    houseAtDoor(px) {
      let best = null, bestD = 1e9;
      for (const h of this.houses) {
        const d = Math.abs(px - h.doorX);
        if (h.atDoor(px) && d < bestD) { best = h; bestD = d; }
      }
      return best;
    }

    update(dt, game) {
      for (const h of this.houses) {
        h.update(dt, game);
        // ilk keşif puanı
        if (!h.discovered && !(h instanceof V.Ev) && Math.abs(game.player.x - h.doorX) < 60) {
          h.discovered = true;
          V.GameState.getInstance().addPoints(2, h.name + ' keşfedildi');
          V.Audio.getInstance().chime();
          game.toast(h.name + ' keşfedildi. (+2 puan)');
        }
      }
    }

    nightReset() {
      for (const h of this.houses) h.nightReset();
    }

    draw(ctx, cam) {
      for (const h of this.houses) {
        if (h.x + h.w < cam - 50 || h.x > cam + V.C.VIEW_W + 50) continue;
        h.draw(ctx, cam);
      }
    }
  }

  let instance = null;
  V.HouseManager = { getInstance() { return instance || (instance = new HouseManager()); } };
})(window.Vampur);
