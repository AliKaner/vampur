// Vampur — ham girdi katmanı. Yorumlama PlayerController'dadır;
// burada sadece tuş durumu tutulur.
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';

  class Input {
    constructor() {
      this.keys = new Set();     // basılı tutulanlar
      this.pressed = new Set();  // bu karede yeni basılanlar (kare sonunda temizlenir)
    }

    init() {
      window.addEventListener('keydown', (e) => {
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
        if (!this.keys.has(e.code)) this.pressed.add(e.code);
        this.keys.add(e.code);
      });
      window.addEventListener('keyup', (e) => this.keys.delete(e.code));
      window.addEventListener('blur', () => this.keys.clear());
    }

    down(code) { return this.keys.has(code); }
    wasPressed(code) { return this.pressed.has(code); }

    // -1 sol, +1 sağ, 0 yok
    axis() {
      let a = 0;
      if (this.down('ArrowLeft') || this.down('KeyA')) a -= 1;
      if (this.down('ArrowRight') || this.down('KeyD')) a += 1;
      return a;
    }

    actionPressed() { return this.wasPressed('KeyE') || this.wasPressed('Space'); }

    endFrame() { this.pressed.clear(); }
  }

  let instance = null;
  V.Input = { getInstance() { return instance || (instance = new Input()); } };
})(window.Vampur);
