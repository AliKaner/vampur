// Ev tipi: Han — paralı ama en güvenli gündüz sığınağı.
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';

  const BASE_PRICE = 15;

  class Han extends V.House {
    constructor(x) {
      super(x, 300, 190, 'Han');
    }

    price() {
      return Math.max(5, Math.round(BASE_PRICE * V.PerkManager.getInstance().mult('innPrice')));
    }

    prompt(game) { return 'Hana gir (' + this.price() + ' para)'; }

    action(game) {
      const price = this.price();
      const eco = V.Economy.getInstance();
      V.Audio.getInstance().speak(5);
      game.ui.showCard({
        title: 'Han',
        text: 'Hancı sana alışık — soru sormuyor. "Oda mı, delikanlı?" Perdeleri kalın, kapısı kilitli bir oda: gündüzü tamamen güvenli geçirirsin.',
        choices: [
          {
            label: 'Oda kirala (' + price + ' para)',
            sub: 'Şafağa kadar uyu — %100 güvenli, +12 can',
            disabled: !eco.canAfford(price),
            fn: () => {
              eco.spend(price, 'han odası');
              V.Audio.getInstance().buy();
              game.ui.closeCard();
              game.sleepAt(this, 0);
            },
          },
          { label: 'Vazgeç', sub: '', fn: () => game.ui.closeCard() },
        ],
      });
    }

    draw(ctx, cam) {
      this.drawBase(ctx, cam, '#4a3c2a', '#332a1c');
      this.drawWindows(ctx, cam, 4, 2, true);
      this.drawSign(ctx, cam, 'HAN', '#e8c66a');
    }
  }

  V.Han = Han;
})(window.Vampur);
