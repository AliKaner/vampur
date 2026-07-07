// Vampur — PlayerController: TÜM oyuncu girdisi buradan yorumlanır.
// Input katmanı ham tuş verir; burada harekete/aksiyona çevrilir.
// Ayrıca her kare oyuncunun önündeki etkileşim hedefini bulur ve
// aksiyon tuşuna basılınca uygular.
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';

  const INTERACT_RANGE = 46;

  class PlayerController {
    constructor(player) {
      this.player = player;
      this.walkPhase = 0;
      this.moving = false;
      this.stepTimer = 0;
    }

    speed() {
      let s = V.C.PLAYER_SPEED;
      if (this.player.hasItem('sarimsak')) s *= 0.85;
      return s;
    }

    update(dt, game) {
      const p = this.player;
      const input = V.Input.getInstance();
      this.moving = false;

      // UI açıkken / uykuda / oyun bittiyse / frenzy'de kontrol oyuncuda değil
      if (game.uiBlocked() || game.sleeping || game.over || game.frenzy) {
        game.setPrompt(null);
        return;
      }

      // --- hareket ---
      const axis = input.axis();
      if (axis !== 0) {
        if (p.hidden) {
          p.hidden = false; // pusudan kalk
          game.toast('Pusudan çıktın.');
        }
        if (p.inChurch) p.inChurch = false; // yürüyerek çıkılabilir
        p.x = V.U.clamp(p.x + axis * this.speed() * dt, 20, V.C.WORLD_LEN - 20);
        p.facing = axis;
        this.walkPhase += dt * 11;
        this.moving = true;
        this.stepTimer -= dt;
        if (this.stepTimer <= 0) {
          V.Audio.getInstance().step();
          this.stepTimer = 0.27;
        }
      }

      // --- etkileşim hedefini bul ---
      const target = this.findTarget(game);
      game.setPrompt(target ? target.text : null);

      if (input.actionPressed() && target) {
        V.Audio.getInstance().action();
        target.fn();
      }
    }

    // Öncelik: pusu-çekme > NPC > ceset > kapı > pusuya yatma
    findTarget(game) {
      const p = this.player;
      const world = V.World.getInstance();
      const houses = V.HouseManager.getInstance();
      const pm = V.PerkManager.getInstance();

      // 1) pusudayken: menzildeki insanı sokağa çek
      if (p.hidden) {
        const lureRange = 150 * pm.mult('lureRange');
        const prey = world.nearestNPC(p.x, lureRange, (n) => !n.isAnimal() && !n.sleeping);
        if (prey) {
          return {
            text: 'Sokağa çek (' + 'E' + ')',
            fn: () => game.lure(prey),
          };
        }
        return { text: 'Pusudan kalk', fn: () => { p.hidden = false; } };
      }

      // 2) yakındaki canlı NPC
      const npc = world.nearestNPC(p.x, INTERACT_RANGE);
      if (npc) {
        if (npc.isAnimal()) {
          return { text: npc.kind === 'fare' ? 'Fareyi yakala ve beslen' : 'Kediyi yakala ve beslen', fn: () => game.feedAnimal(npc) };
        }
        return { text: npc.sleeping ? 'Sarhoşa yaklaş' : 'İnsana yaklaş', fn: () => game.feedCard(npc, false) };
      }

      // 3) gizlenmemiş ceset — kanıt yok et
      const corpse = world.nearestCorpse(p.x, INTERACT_RANGE);
      if (corpse) {
        return {
          text: 'Cesedi gizle (kanıtı yok et)',
          fn: () => {
            world.hideCorpse(corpse);
            p.gainBlood(-2);
            V.GameState.getInstance().addPoints(2, 'kanıt yok edildi');
            V.Audio.getInstance().whoosh();
            game.toast('Ceset artık bulunamaz. (-2 kan, +2 puan)');
          },
        };
      }

      // 4) kapıdaki ev
      const house = houses.houseAtDoor(p.x);
      if (house) {
        const text = house.prompt(game);
        if (text) return { text, fn: () => house.action(game) };
      }

      // 5) ara sokakta pusuya yat
      if (houses.inAlley(p.x) && game.isNight()) {
        return {
          text: 'Pusuya yat (karanlıkta bekle)',
          fn: () => {
            p.hidden = true;
            game.toast('Karanlığa karıştın. Birinin geçmesini bekle...');
          },
        };
      }

      return null;
    }
  }

  V.PlayerController = PlayerController;
})(window.Vampur);
