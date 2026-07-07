// Vampur — ses yöneticisi — singleton
// Placeholder aşamasında tüm efektler WebAudio ile prosedürel üretilir;
// gerçek ses dosyaları geldiğinde sadece bu dosyadaki metod gövdeleri değişir.
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';

  class AudioManager {
    constructor() {
      this.ctx = null;
      this.master = null;
      this._stepFlip = false;
      this._lastHeartbeat = 0;
    }

    // İlk kullanıcı etkileşiminde çağrılmalı (tarayıcı autoplay kilidi)
    unlock() {
      if (this.ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    }

    _tone(freq, dur, type, vol, slideTo) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), t + dur);
      g.gain.setValueAtTime(vol || 0.2, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(this.master);
      o.start(t); o.stop(t + dur + 0.02);
    }

    _noise(dur, vol, filterFreq) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = filterFreq || 1000;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol || 0.15, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      src.connect(f); f.connect(g); g.connect(this.master);
      src.start(t);
    }

    // --- adlandırılmış efektler ---
    step() { // yürüme adımı (sağ/sol ayak farklı tını)
      this._stepFlip = !this._stepFlip;
      this._noise(0.05, 0.08, this._stepFlip ? 700 : 550);
    }
    action() { this._tone(520, 0.07, 'square', 0.08); }
    bite() { this._tone(160, 0.25, 'sawtooth', 0.2, 55); this._noise(0.18, 0.12, 400); }
    drink() { this._tone(300, 0.3, 'sine', 0.12, 180); }
    kill() { this._tone(110, 0.5, 'sawtooth', 0.25, 30); this._noise(0.4, 0.2, 300); }
    coin() { this._tone(880, 0.08, 'square', 0.1); setTimeout(() => this._tone(1320, 0.12, 'square', 0.1), 70); }
    buy() { this.coin(); setTimeout(() => this._tone(660, 0.1, 'triangle', 0.1), 150); }
    blip(pitch) { this._tone(pitch || (300 + Math.random() * 250), 0.045, 'square', 0.06); } // konuşma blipi
    speak(n) { // karakter konuşması: blip dizisi
      for (let i = 0; i < (n || 6); i++) setTimeout(() => this.blip(), i * 55);
    }
    heartbeat() { // frenzy yaklaşırken; main saniyede bir tetikler
      const now = performance.now();
      if (now - this._lastHeartbeat < 350) return;
      this._lastHeartbeat = now;
      this._tone(55, 0.12, 'sine', 0.35);
      setTimeout(() => this._tone(45, 0.15, 'sine', 0.3), 140);
    }
    sizzle() { this._noise(0.22, 0.1, 2400); } // kilisede yanma; içerideyken periyodik çağrılır
    bell() { this._tone(660, 1.4, 'sine', 0.18); this._tone(662, 1.4, 'sine', 0.1); } // şafak çanı
    alert() { this._tone(200, 0.18, 'sawtooth', 0.18, 420); setTimeout(() => this._tone(200, 0.18, 'sawtooth', 0.18, 420), 220); } // avcı alarmı
    whoosh() { this._noise(0.25, 0.15, 900); }
    chime() { this._tone(523, 0.12, 'triangle', 0.12); setTimeout(() => this._tone(784, 0.2, 'triangle', 0.12), 110); } // perk/ödül
    hurt() { this._tone(140, 0.15, 'square', 0.18, 80); }
    death() { this._tone(220, 1.6, 'sawtooth', 0.25, 40); }
    frenzyStart() { this._tone(90, 0.8, 'sawtooth', 0.3, 240); this._noise(0.6, 0.2, 500); }
  }

  let instance = null;
  V.Audio = { getInstance() { return instance || (instance = new AudioManager()); } };
})(window.Vampur);
