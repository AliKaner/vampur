// Vampur — ana yönetici (Game): tüm singletonları kurar, oyun döngüsünü,
// gece/gündüz geçişlerini, beslenme/frenzy/kovalamaca akışlarını yönetir.
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';

  class Game {
    constructor() {
      this.canvas = document.getElementById('game');
      this.ctx = this.canvas.getContext('2d');

      this.player = new V.Player();
      this.player.game = this;
      this.pc = new V.PlayerController(this.player);
      this.ui = V.UI.getInstance();

      this.cam = 0;
      this.phase = 'night';
      this.frenzy = false;
      this._frenzyTarget = null;
      this.sleeping = false;
      this.over = false;
      this.started = false;
      this.dawnWarned = false;
      this._aynaCd = 0;
      this._chaseToastCd = 0;
      this._lastTime = 0;
    }

    init() {
      V.Input.getInstance().init();
      V.HouseManager.getInstance().build();
      V.World.getInstance().init(V.HouseManager.getInstance().alleys);
      V.World.getInstance().spawnNight(this.player.suspicion);
      this.ui.init(this);
      this.cam = V.U.clamp(this.player.x - V.C.VIEW_W / 2, 0, V.C.WORLD_LEN - V.C.VIEW_W);

      // ses kilidi ilk etkileşimde açılır
      const unlock = () => V.Audio.getInstance().unlock();
      window.addEventListener('pointerdown', unlock);
      window.addEventListener('keydown', unlock);

      this.ui.showOverlay(
        'VAMPUR',
        'Gündüz seni öldürür. Susuzluk seni canavara çevirir. Kilise acıtır ama iradeni çelikleştirir.\n\n' +
        '← → / A D: yürü   •   E / Boşluk: aksiyon   •   Fare: menüler\n' +
        'I: envanter   P: perkler   O: özet\n\n' +
        'İki yol var: Saldırma Eşiği\'ni 100\'e çıkarıp laneti dizginle — ya da 8 canı iç, Vampir Lordu ol.',
        'Uyan',
        () => {
          V.Audio.getInstance().unlock();
          this.ui.hideOverlay();
          this.started = true;
          this.toast('Gece 20:00. Susuzluk hafiften kaşındırıyor...');
        }
      );

      requestAnimationFrame((t) => this._frame(t));
    }

    _frame(t) {
      const dt = Math.min(0.05, (t - this._lastTime) / 1000 || 0.016);
      this._lastTime = t;
      if (this.started && !this.over) this.update(dt);
      this.draw();
      V.Input.getInstance().endFrame();
      requestAnimationFrame((tt) => this._frame(tt));
    }

    // --- yardımcılar ---
    uiBlocked() { return this.ui.cardOpen; }
    isNight() { return V.GameState.getInstance().isNight(); }
    setPrompt(text) { this.ui.setPrompt(text); }
    toast(msg) { this.ui.toast(msg); }
    inChase() { return V.World.getInstance().hunters.some((h) => h.state === 'chase'); }

    addSuspicion(n, note) {
      const p = this.player;
      let m = 1;
      if (p.hasItem('sarimsak')) m *= 0.5;
      if (p.hasItem('sapka') && n > 0) m *= 1.2;
      p.suspicion = V.U.clamp(p.suspicion + n * m, 0, 100);
      if (note) V.GameState.getInstance().note(note + ' (şüphe ' + (n > 0 ? '+' : '') + Math.round(n * m) + ')');
    }

    // --- güncelleme ---
    update(dt) {
      const gs = V.GameState.getInstance();
      const p = this.player;
      const pm = V.PerkManager.getInstance();
      const world = V.World.getInstance();
      const houses = V.HouseManager.getInstance();

      if (this.sleeping) { this.ui.updateHUD(); return; }
      const paused = this.uiBlocked();

      if (!paused) {
        gs.advance(dt);

        // faz geçişleri
        const night = gs.isNight();
        if (this.phase === 'night' && !night) this.onDayStart();
        else if (this.phase === 'day' && night) this.onNightStart();

        // şafak uyarısı
        if (this.phase === 'night' && gs.isDawnSoon() && !this.dawnWarned) {
          this.dawnWarned = true;
          V.Audio.getInstance().bell();
          this.ui.banner('GÜN DOĞUYOR — SIĞINAK BUL!', 'warn');
        }
        if (this.phase === 'night' && !gs.isDawnSoon() && this.dawnWarned) {
          // (uyarı yalnızca şafak penceresinde kalır)
        }

        // susuzluk
        p.gainBlood(-1.6 * V.C.HOURS_PER_SEC * pm.mult('thirstRate') * dt);

        // açlıktan tükenme (frenzy'ye giremiyorsa: haç veya eşik 0)
        if (p.blood <= 0) p.damage(3 * dt, 'kan açlığı');

        // güneş hasarı
        if (this.phase === 'day' && pm.daywalkerLevel() < 3) {
          let sun = 6 * pm.mult('sunDamage');
          if (p.hasItem('sapka')) sun *= 0.65;
          if (sun > 0) p.damage(sun * dt, 'güneş');
        }

        // frenzy
        const fp = p.frenzyPoint();
        if (!this.frenzy && fp > 0 && p.blood <= fp && !p.hasItem('hac')) this.startFrenzy();
        if (this.frenzy) this.updateFrenzy(dt);

        // kalp atışı — eşiğe yaklaşırken
        if (!this.frenzy && fp > 0 && p.blood - fp < 8) V.Audio.getInstance().heartbeat();

        // dünya
        this.pc.update(dt, this);
        world.update(dt, this);
        houses.update(dt, this);

        // gümüş ayna: avcı sezgisi
        this._aynaCd -= dt;
        if (p.hasItem('ayna') && this._aynaCd <= 0) {
          const near = world.hunters.some((h) => Math.abs(h.x - p.x) < 420 && h.state === 'patrol');
          if (near) {
            this._aynaCd = 8;
            this.toast('Gümüş aynada bir yansıma titredi — yakınlarda avcı var.');
          }
        }
        this._chaseToastCd -= dt;

        // kazanma koşulları
        if (p.control >= 100) return this.win('kontrol');
        if (p.lordKills >= 8) return this.win('lord');
      }

      // kamera
      const target = V.U.clamp(p.x - V.C.VIEW_W / 2, 0, V.C.WORLD_LEN - V.C.VIEW_W);
      this.cam += (target - this.cam) * Math.min(1, dt * 5);

      this.ui.updateHUD();
    }

    // --- faz geçişleri ---
    onDayStart() {
      this.phase = 'day';
      const world = V.World.getInstance();
      world.spawnDay();
      if (V.PerkManager.getInstance().daywalkerLevel() >= 3) {
        this.ui.banner('');
        this.toast('Gün doğdu... ama güneş artık sana hükmedemiyor. Sokaklar senin.');
      } else {
        this.ui.banner('GÜNEŞ ETİNİ YAKIYOR — SIĞINAK BUL!', 'danger');
        V.Audio.getInstance().bell();
      }
    }

    onNightStart() {
      // gündüzü açıkta (Gündüz Yürüyen) geçirenler için doğal gece başlangıcı
      const gs = V.GameState.getInstance();
      const p = this.player;
      this.phase = 'night';
      this.dawnWarned = false;
      gs.day++;
      gs.addPoints(8, 'gündüz açıkta atlatıldı');
      V.World.getInstance().onNightEnd(this);
      V.HouseManager.getInstance().nightReset();
      V.World.getInstance().spawnNight(p.suspicion);
      p.suspicion = Math.max(0, p.suspicion - 4);
      this.ui.banner('');
      this.toast('Gece ' + gs.day + ' — şehir yeniden karanlığa gömüldü.');
    }

    // --- uyku / gün çözümü ---
    sleepAt(shelter, risk) {
      if (this.frenzy) { this.toast('Bu haldeyken uyuyamazsın — önce KAN.'); return; }
      this.sleeping = true;
      this.player.hidden = false;
      this.player.inChurch = false;
      const lines = this.resolveDay(risk, shelter.name);
      if (this.over) return; // uykuda ölüm (haç/baskın)
      this.ui.showOverlay(
        'Gün ' + (V.GameState.getInstance().day - 1) + ' → ' + V.GameState.getInstance().day,
        lines.join('\n'),
        'Geceye uyan',
        () => {
          this.ui.hideOverlay();
          this.sleeping = false;
          V.Audio.getInstance().whoosh();
        }
      );
    }

    sleepAnywhere() {
      this.ui.closeCard();
      this.sleepAt({ name: 'memleket toprağı' }, 0.05);
    }

    resolveDay(risk, whereName) {
      const gs = V.GameState.getInstance();
      const p = this.player;
      const pm = V.PerkManager.getInstance();
      const lines = [];

      gs.day++;
      gs.clock = 20;
      this.phase = 'night';
      this.dawnWarned = false;
      this.frenzy = false;
      this.ui.banner('');

      const thirstLoss = 8 * pm.mult('sleepThirst');
      p.gainBlood(-thirstLoss);
      lines.push(thirstLoss > 0 ? 'Uykuda susuzluk işledi: -' + Math.round(thirstLoss) + ' kan.' : 'Derin uyku: susuzluğun hiç ilerlemedi.');

      if (Math.random() < risk) {
        p.damage(18, 'gündüz baskını');
        if (this.over) return lines;
        this.addSuspicion(8, 'Baskından kıl payı kaçtın');
        lines.push('BASKIN! Avcılar ' + whereName + ' mekanını bastı — son anda kaçtın. (-18 can)');
        V.Audio.getInstance().alert();
      } else {
        p.heal(12);
        lines.push('Deliksiz bir ölüm uykusu: +12 can.');
      }

      if (p.hasItem('hac')) {
        p.damage(8, 'haç yanığı');
        if (this.over) return lines;
        lines.push('Göğsündeki haç gün boyu etini dağladı. (-8 can) Ama zihnin... berrak.');
      }
      if (p.hasItem('ayna')) {
        p.damage(2, 'gümüş ayna');
        if (this.over) return lines;
        lines.push('Çantandaki gümüş sızlattı. (-2 can)');
      }

      p.suspicion = Math.max(0, p.suspicion - 4);
      lines.push('Ortalık duruldu: şüphe -4.');
      gs.addPoints(10, 'gece atlatıldı');
      lines.push('+10 puan kazandın.');
      if (p.blood <= p.frenzyPoint() && !p.hasItem('hac')) {
        lines.push('UYARI: Susuz uyandın — gözlerini açar açmaz kan bulmalısın!');
      }

      V.World.getInstance().onNightEnd(this);
      V.HouseManager.getInstance().nightReset();
      V.World.getInstance().spawnNight(p.suspicion);
      gs.note(whereName + ' içinde gündüzü geçirdin');
      return lines;
    }

    // --- beslenme ---
    feedAnimal(npc) {
      const gain = npc.cfg.blood * V.PerkManager.getInstance().mult('feedYieldAnimal');
      this.player.gainBlood(gain);
      this.player.markFed();
      npc.alive = false;
      V.Audio.getInstance().bite();
      V.GameState.getInstance().addPoints(1, 'hayvanla beslenme');
      this.toast((npc.kind === 'fare' ? 'Fare' : 'Kedi') + ' — az ama temiz. +' + Math.round(gain) + ' kan (+1 puan)');
    }

    feedCard(npc, lured) {
      const world = V.World.getInstance();
      const houses = V.HouseManager.getInstance();
      const hiddenScene = lured || houses.inAlley(npc.x);
      const witnesses = hiddenScene ? [] : world.npcs.filter((n) =>
        n !== npc && n.alive && !n.sleeping && !n.isAnimal() && Math.abs(n.x - npc.x) < 260
      );
      const garlic = this.player.hasItem('sarimsak') ? 0.85 : 1;
      const softGain = Math.round(25 * garlic);
      const killGain = Math.round(45 * garlic);

      const desc = npc.sleeping
        ? 'Bir sarhoş duvar dibinde sızmış. Nabzı yavaş ama düzenli.'
        : lured
          ? 'Kurban karanlık sokakta sana doğru yürüyor — gözleri boş, iradesi sende.'
          : 'Yalnız bir yolcu. Adımları yorgun.';
      const witText = witnesses.length > 0 ? ' DİKKAT: ' + witnesses.length + ' tanık görüş mesafesinde!' : '';

      const choices = [
        {
          label: 'Sessizce beslen (+' + softGain + ' kan)',
          sub: 'Öldürmez, baygın bırakır.' + (witnesses.length ? ' Tanıklar görecek!' : ' Temiz iş: +4 puan'),
          fn: () => this._doFeed(npc, false, witnesses),
        },
        {
          label: 'Sonuna kadar iç (+' + killGain + ' kan)',
          sub: 'ÖLDÜRÜR. Lord ilerlemesi +1, kontrol -6, insanlık -10. Ceset kalır.',
          fn: () => this._doFeed(npc, true, witnesses),
        },
      ];
      if (npc.sleeping && !npc.robbed) {
        choices.push({
          label: 'Ceplerini karıştır',
          sub: '+6-16 para, kansız iş',
          fn: () => {
            npc.robbed = true;
            V.Economy.getInstance().earn(V.U.irand(6, 16), 'yankesicilik');
            V.Audio.getInstance().coin();
            this.ui.closeCard();
          },
        });
      }
      choices.push({ label: 'Vazgeç', sub: '', fn: () => this.ui.closeCard() });

      this.ui.showCard({ title: lured ? 'Pusu' : 'Av Fırsatı', text: desc + witText, choices });
    }

    _doFeed(npc, kill, witnesses) {
      const p = this.player;
      const garlic = p.hasItem('sarimsak') ? 0.85 : 1;
      p.gainBlood((kill ? 45 : 25) * garlic);
      p.markFed();

      if (kill) {
        npc.alive = false;
        V.World.getInstance().addCorpse(npc.x, false);
        V.Audio.getInstance().kill();
        this.onKill();
      } else {
        npc.drained = true;
        npc.sleeping = true; // baygın
        V.Audio.getInstance().bite();
      }

      if (witnesses.length > 0) {
        const pm = V.PerkManager.getInstance();
        if (pm.add('canHypnotize') > 0) {
          this.ui.showCard({
            title: 'Tanıklar',
            text: witnesses.length + ' kişi gördü. Gözlerinin içine bakıyorsun...',
            choices: [
              {
                label: 'Hepsini hipnotize et',
                sub: 'Hafızaları silinir — şüphe artmaz',
                fn: () => {
                  V.Audio.getInstance().chime();
                  this.toast('Kimse bir şey görmedi. Kimse bir şey hatırlamıyor.');
                  this.ui.closeCard();
                },
              },
              {
                label: 'Aldırma, uzaklaş',
                sub: 'Şüphe +' + (12 + witnesses.length * 4),
                fn: () => {
                  this.addSuspicion(12 + witnesses.length * 4, 'Beslenmene tanık oldular');
                  this.ui.closeCard();
                },
              },
            ],
          });
          return;
        }
        this.addSuspicion(12 + witnesses.length * 4, 'Beslenmene tanık oldular');
        V.Audio.getInstance().alert();
        this.toast('Görüldün! Çığlıklar geceyi yırtıyor. Buradan uzaklaş!');
      } else if (!kill) {
        V.GameState.getInstance().addPoints(4, 'temiz beslenme');
      }
      this.ui.closeCard();
    }

    onKill() {
      const p = this.player;
      const gs = V.GameState.getInstance();
      p.lordKills++;
      p.control = Math.max(0, p.control - 6);
      p.humanity = Math.max(0, p.humanity - 10);
      p.maxBlood += 4;
      gs.note('Bir can aldın. Lord ilerlemesi: ' + p.lordKills + '/8');
      if (p.lordKills === 2) this.toast('Damarlarında yabancı bir güç geziniyor. (Maks kan artıyor, kontrol düşüyor)');
      if (p.lordKills === 5) this.toast('Geceleri şehir sana fısıldıyor. Lordluk yakın... Avcılar da öyle.');
    }

    // pusudan kurbanı sokağa çekme
    lure(npc) {
      const p = this.player;
      npc.x = p.x + p.facing * 24;
      npc.dir = -p.facing;
      npc.sleeping = false;
      V.Audio.getInstance().speak(4);
      this.feedCard(npc, true);
    }

    // --- kovalamaca ---
    startChase(msg) {
      if (this.over || this.sleeping) return;
      if (this.phase === 'day' && V.PerkManager.getInstance().daywalkerLevel() >= 3) return;
      const world = V.World.getInstance();
      let any = false;
      for (const h of world.hunters) {
        if (Math.abs(h.x - this.player.x) < 700) { h.startChase(); any = true; }
      }
      if (!any && world.hunters.length > 0) {
        world.hunters[0].startChase();
        any = true;
      }
      if (any && this._chaseToastCd <= 0) {
        this._chaseToastCd = 4;
        V.Audio.getInstance().alert();
        this.toast(msg + ' — KAÇ! (kalabalık, kilise, kanalizasyon ya da mesafe)');
      }
    }

    breakChase(msg) {
      const world = V.World.getInstance();
      let broke = false;
      for (const h of world.hunters) {
        if (h.state === 'chase') { h.stopChase(); broke = true; }
      }
      if (broke) {
        V.GameState.getInstance().addPoints(3, 'takip atlatıldı');
        this.toast(msg + ' (+3 puan)');
      }
    }

    onHunterLost() {
      if (!this.inChase()) {
        V.GameState.getInstance().addPoints(3, 'iz kaybettirildi');
        this.toast('İzini kaybettiler. Şimdilik. (+3 puan)');
      }
    }

    // --- frenzy ---
    startFrenzy() {
      this.frenzy = true;
      this._frenzyTarget = null;
      this.player.hidden = false;
      this.ui.closeCard();
      V.Audio.getInstance().frenzyStart();
      this.ui.banner('KONTROLÜ KAYBETTİN — KAN! KAN!', 'danger');
      V.GameState.getInstance().note('Çılgınlık nöbeti başladı!');
    }

    updateFrenzy(dt) {
      const p = this.player;
      const world = V.World.getInstance();
      let t = this._frenzyTarget;
      if (!t || !t.alive) {
        t = world.nearestNPC(p.x, 99999, (n) => n.alive);
        if (!t) {
          // çevrede canlı kalmadıysa bir fare peydahlanır — açlık her zaman av bulur
          t = new V.NPC('fare', p.x + V.U.rand(-250, 250));
          world.npcs.push(t);
        }
        this._frenzyTarget = t;
      }
      const d = t.x - p.x;
      p.facing = d >= 0 ? 1 : -1;
      p.x += Math.sign(d) * 210 * dt;
      this.pc.walkPhase += dt * 16;
      this.pc.stepTimer -= dt * 2;
      if (this.pc.stepTimer <= 0) { V.Audio.getInstance().step(); this.pc.stepTimer = 0.27; }

      if (Math.abs(d) < 20) {
        t.alive = false;
        V.Audio.getInstance().kill();
        p.blood = Math.min(p.maxBlood, 65);
        p.markFed();
        this.frenzy = false;
        this._frenzyTarget = null;
        this.ui.banner('');
        if (t.isAnimal()) {
          p.humanity = Math.max(0, p.humanity - 2);
          this.toast('Kendine geldin. Ağzında tüy ve kan tadı var.');
        } else {
          V.World.getInstance().addCorpse(t.x, false);
          this.onKill();
          const wit = world.npcs.filter((n) => n.alive && !n.sleeping && !n.isAnimal() && Math.abs(n.x - t.x) < 300);
          if (wit.length > 0) {
            this.addSuspicion(25, 'Çılgınlık nöbetine tanık oldular!');
            this.startChase('Nöbetini gördüler!');
          }
          this.toast('Kendine geldiğinde ellerin kanlıydı. Ne yaptın sen...');
        }
      }
    }

    // --- son ---
    gameOver(reason) {
      if (this.over) return;
      this.over = true;
      this.frenzy = false;
      this.ui.closeCard();
      V.Audio.getInstance().death();
      const gs = V.GameState.getInstance();
      this.ui.showOverlay(
        'KÜL OLDUN',
        'Sebep: ' + reason + '\n\n' + gs.day + ' gece dayandın. ' + gs.points + ' puan topladın.\n' +
        'Lord ilerlemesi: ' + this.player.lordKills + '/8 — Kontrol: ' + Math.round(this.player.control) + '/100',
        'Yeniden Başla',
        () => location.reload()
      );
    }

    win(kind) {
      if (this.over) return;
      this.over = true;
      this.ui.closeCard();
      V.Audio.getInstance().chime();
      const gs = V.GameState.getInstance();
      const text = kind === 'kontrol'
        ? 'Saldırma Eşiği\'ni tavana çıkardın. Susuzluk hâlâ orada — ama artık o sana değil, sen ona hükmediyorsun.\nİnsanların arasında, sıradan bir yüz olarak yaşayabilirsin.\n\nLANETİN EFENDİSİ OLDUN.'
        : 'Sekizinci can damarlarından aşağı inerken şehir sustu.\nAvcılar artık seni aramıyor — senden saklanıyorlar.\n\nVAMPİR LORDU OLDUN.';
      this.ui.showOverlay(
        kind === 'kontrol' ? 'LANETİN EFENDİSİ' : 'VAMPİR LORDU',
        text + '\n\n' + gs.day + ' gecede, ' + gs.points + ' puanla. (Demo sonu)',
        'Yeniden Başla',
        () => location.reload()
      );
    }

    // --- çizim ---
    draw() {
      const ctx = this.ctx;
      const gs = V.GameState.getInstance();
      const world = V.World.getInstance();
      const houses = V.HouseManager.getInstance();
      const p = this.player;
      const night = gs.isNight();

      world.drawSky(ctx, gs.clock);
      world.drawBackdrop(ctx, this.cam);
      world.drawGround(ctx, this.cam);
      houses.draw(ctx, this.cam);
      world.drawLamps(ctx, this.cam);
      world.drawEntities(ctx, this.cam, night);
      p.draw(ctx, this.cam, this.pc.walkPhase, this.pc.moving || this.frenzy, this.frenzy);
      world.drawLighting(ctx, this.cam, gs.clock, houses.alleys, p.x);

      // avcı günlüğü: ekran dışı avcı okları
      if (p.hasItem('gunluk')) {
        ctx.fillStyle = '#ff5a4a';
        ctx.font = 'bold 18px monospace';
        for (const h of world.hunters) {
          const sx = h.x - this.cam;
          if (sx < 0) ctx.fillText('◀', 8, 200);
          else if (sx > V.C.VIEW_W) ctx.fillText('▶', V.C.VIEW_W - 24, 200);
        }
      }

      // durum vinyetleri
      if (this.frenzy) this._vignette(ctx, '190,20,20', 0.28 + Math.sin(performance.now() / 120) * 0.1);
      else if (this.inChase()) this._vignette(ctx, '190,40,20', 0.16);
      if (p.inChurch) this._vignette(ctx, '245,233,184', 0.18);
      if (this.phase === 'day' && V.PerkManager.getInstance().daywalkerLevel() < 3 && !this.sleeping) {
        this._vignette(ctx, '255,140,30', 0.22 + Math.sin(performance.now() / 200) * 0.06);
      }
    }

    _vignette(ctx, rgb, alpha) {
      const g = ctx.createRadialGradient(
        V.C.VIEW_W / 2, V.C.VIEW_H / 2, V.C.VIEW_H * 0.35,
        V.C.VIEW_W / 2, V.C.VIEW_H / 2, V.C.VIEW_H * 0.75
      );
      g.addColorStop(0, 'rgba(' + rgb + ',0)');
      g.addColorStop(1, 'rgba(' + rgb + ',' + alpha + ')');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, V.C.VIEW_W, V.C.VIEW_H);
    }
  }

  V.Game = Game;

  window.addEventListener('DOMContentLoaded', () => {
    const game = new Game();
    V.game = game; // hata ayıklama için
    game.init();
  });
})(window.Vampur);
