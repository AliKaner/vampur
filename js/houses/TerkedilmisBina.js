// Ev tipi: Terk edilmiş bina — bedava ama düşük güvenlikli sığınak + eşya arama.
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';

  class TerkedilmisBina extends V.House {
    constructor(x) {
      super(x, 260, 150, 'Terk Edilmiş Bina');
      this.searched = false;
    }

    prompt(game) { return this.searched ? 'İçeride gizlen ve uyu' : 'Binayı araştır / uyu'; }

    action(game) {
      const choices = [];
      if (!this.searched) {
        choices.push({
          label: 'Enkazı araştır',
          sub: 'Para, eşya... ya da hiçbir şey',
          fn: () => {
            this.searched = true;
            const roll = Math.random();
            if (roll < 0.4) {
              const amount = V.U.irand(4, 12);
              V.Economy.getInstance().earn(amount, 'enkazdan bulundu');
              V.Audio.getInstance().coin();
              game.toast('Döşeme tahtasının altında ' + amount + ' para!');
            } else if (roll < 0.55) {
              game.player.addItem('matara');
              V.Audio.getInstance().chime();
              game.toast('Tozlu bir dolapta dolu bir kan matarası! (Kim bırakmış bunu buraya?)');
            } else if (roll < 0.7) {
              game.toast('Bir fare sürüsünü ürküttün — birini yakaladın.');
              V.Audio.getInstance().bite();
              game.player.gainBlood(6 * V.PerkManager.getInstance().mult('feedYieldAnimal'));
            } else {
              game.toast('Sadece toz, örümcek ağı ve kırık mobilya.');
            }
            game.ui.closeCard();
          },
        });
      }
      choices.push({
        label: 'Burada uyu',
        sub: 'Bedava. %25 gündüz baskını riski',
        fn: () => { game.ui.closeCard(); game.sleepAt(this, 0.25); },
      });
      choices.push({ label: 'Vazgeç', sub: '', fn: () => game.ui.closeCard() });

      game.ui.showCard({
        title: 'Terk Edilmiş Bina',
        text: 'Camları kırık, kapısı gevşek. Kimsenin uğradığı yok — en azından gündüzleri öyle umuyorsun.',
        choices,
      });
    }

    nightReset() {
      super.nightReset();
      // arama hakkı her gece yenilenmez; bina bir kez aranır
    }

    draw(ctx, cam) {
      this.drawBase(ctx, cam, '#2e2e33', '#222226');
      // kırık pencereler (ışıksız)
      this.drawWindows(ctx, cam, 3, 2, false);
      const x = this.x - cam;
      const gy = V.C.GROUND_Y;
      // tahta kaplama çaprazları
      ctx.strokeStyle = '#4a3d2a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 20, gy - this.h + 14); ctx.lineTo(x + 46, gy - this.h + 40);
      ctx.moveTo(x + 46, gy - this.h + 14); ctx.lineTo(x + 20, gy - this.h + 40);
      ctx.stroke();
      this.drawSign(ctx, cam, 'TERK EDİLMİŞ', '#8a8578');
    }
  }

  V.TerkedilmisBina = TerkedilmisBina;
})(window.Vampur);
