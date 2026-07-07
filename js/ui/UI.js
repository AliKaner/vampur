// Vampur — arayüz: HUD çubukları, olay kartları (tık ile seçim),
// market / perk / envanter / özet panelleri.
// Kural: dünya klavyeyle, menüler fareyle.
window.Vampur = window.Vampur || {};
(function (V) {
  'use strict';

  class UI {
    constructor() {
      this.game = null;
      this.cardOpen = false;
      this._toastTimer = null;
    }

    init(game) {
      this.game = game;
      this.el = {
        bars: {
          kan: document.getElementById('bar-kan'),
          can: document.getElementById('bar-can'),
          kontrol: document.getElementById('bar-kontrol'),
          suphe: document.getElementById('bar-suphe'),
        },
        frenzyMark: document.getElementById('frenzy-mark'),
        para: document.getElementById('stat-para'),
        puan: document.getElementById('stat-puan'),
        gun: document.getElementById('stat-gun'),
        saat: document.getElementById('stat-saat'),
        faz: document.getElementById('stat-faz'),
        prompt: document.getElementById('prompt'),
        banner: document.getElementById('banner'),
        toast: document.getElementById('toast'),
        card: document.getElementById('card'),
        cardTitle: document.getElementById('card-title'),
        cardText: document.getElementById('card-text'),
        cardChoices: document.getElementById('card-choices'),
        overlay: document.getElementById('overlay'),
        overlayTitle: document.getElementById('overlay-title'),
        overlayText: document.getElementById('overlay-text'),
        overlayBtn: document.getElementById('overlay-btn'),
      };
      document.getElementById('btn-envanter').addEventListener('click', () => this.showInventory());
      document.getElementById('btn-perkler').addEventListener('click', () => this.showPerks());
      document.getElementById('btn-ozet').addEventListener('click', () => this.showSummary());
      // klavye kısayolları (panel açma da klavyeden yapılabilsin)
      window.addEventListener('keydown', (e) => {
        if (this.game.over) return;
        if (e.code === 'KeyI') this.cardOpen ? this.closeCard() : this.showInventory();
        if (e.code === 'KeyP') this.cardOpen ? this.closeCard() : this.showPerks();
        if (e.code === 'KeyO') this.cardOpen ? this.closeCard() : this.showSummary();
        if (e.code === 'Escape' && this.cardOpen) this.closeCard();
      });
    }

    setPrompt(text) {
      this.el.prompt.textContent = text ? '[E] ' + text : '';
      this.el.prompt.style.display = text ? 'block' : 'none';
    }

    toast(msg) {
      this.el.toast.textContent = msg;
      this.el.toast.classList.add('show');
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => this.el.toast.classList.remove('show'), 3500);
    }

    banner(msg, cls) {
      this.el.banner.textContent = msg || '';
      this.el.banner.className = msg ? 'show ' + (cls || '') : '';
    }

    updateHUD() {
      const g = this.game;
      const p = g.player;
      const gs = V.GameState.getInstance();
      const eco = V.Economy.getInstance();
      this.el.bars.kan.style.width = (p.blood / p.maxBlood * 100) + '%';
      this.el.bars.can.style.width = (p.hp / p.maxHp * 100) + '%';
      this.el.bars.kontrol.style.width = p.control + '%';
      this.el.bars.suphe.style.width = p.suspicion + '%';
      // frenzy eşiği işareti kan çubuğu üzerinde
      this.el.frenzyMark.style.left = (p.frenzyPoint() / p.maxBlood * 100) + '%';
      this.el.para.textContent = eco.money;
      this.el.puan.textContent = gs.points;
      this.el.gun.textContent = gs.day;
      this.el.saat.textContent = gs.clockText();
      this.el.faz.textContent = g.phase === 'day' ? '☀' : gs.isDawnSoon() ? '🌅' : '🌙';
    }

    // --- genel kart (olay/seçim) ---
    showCard(cfg) {
      this.cardOpen = true;
      this.el.card.style.display = 'flex';
      this.el.cardTitle.textContent = cfg.title || '';
      this.el.cardText.textContent = cfg.text || '';
      this.el.cardChoices.innerHTML = '';
      V.Audio.getInstance().speak(Math.min(10, Math.ceil((cfg.text || '').length / 18)));
      for (const c of cfg.choices || []) {
        const btn = document.createElement('button');
        btn.className = 'choice';
        btn.innerHTML = '<span class="c-label"></span><span class="c-sub"></span>';
        btn.querySelector('.c-label').textContent = c.label;
        btn.querySelector('.c-sub').textContent = c.sub || '';
        if (c.disabled) btn.disabled = true;
        btn.addEventListener('click', () => c.fn());
        this.el.cardChoices.appendChild(btn);
      }
    }

    closeCard() {
      this.cardOpen = false;
      this.el.card.style.display = 'none';
    }

    // --- market ---
    showMarket() {
      const eco = V.Economy.getInstance();
      const p = this.game.player;
      const choices = [];
      for (const id in V.ItemDefs) {
        const it = V.ItemDefs[id];
        choices.push({
          label: it.name + ' — ' + it.price + ' para' + (p.hasItem(id) ? ' (sende: ' + p.inventory[id] + ')' : ''),
          sub: it.desc,
          disabled: !eco.canAfford(it.price),
          fn: () => {
            if (eco.spend(it.price, it.name)) {
              p.addItem(id);
              V.Audio.getInstance().buy();
              this.toast(it.name + ' satın alındı.');
              this.showMarket(); // paneli tazele
            }
          },
        });
      }
      choices.push({ label: 'Ayrıl', sub: '', fn: () => this.closeCard() });
      this.showCard({
        title: 'Gece Pazarı',
        text: 'Karaborsacı tezgahın altından bakıyor: "Senin gibiler için özel mallarım var." (Paran: ' + eco.money + ')',
        choices,
      });
    }

    // --- perkler ---
    showPerks() {
      const pm = V.PerkManager.getInstance();
      const gs = V.GameState.getInstance();
      const choices = [];
      for (const perk of pm.all()) {
        const lvl = pm.levelOf(perk.id);
        const cost = pm.nextCost(perk.id);
        const maxed = cost === null;
        choices.push({
          label: perk.name + ' [' + lvl + '/' + perk.maxLevel + ']' + (maxed ? ' — TAMAM' : ' — ' + cost + ' puan'),
          sub: perk.desc,
          disabled: maxed || !pm.canBuy(perk.id),
          fn: () => {
            if (pm.buy(perk.id)) {
              V.Audio.getInstance().chime();
              this.toast(perk.name + ' geliştirildi!');
              this.showPerks();
            }
          },
        });
      }
      choices.push({ label: 'Kapat', sub: '', fn: () => this.closeCard() });
      this.showCard({
        title: 'Perkler (' + gs.points + ' puan)',
        text: 'Kan hafızası: yaşadıkça öğrenirsin. Puanla yetenek aç.',
        choices,
      });
    }

    // --- envanter ---
    showInventory() {
      const p = this.game.player;
      const choices = [];
      const ids = Object.keys(p.inventory);
      for (const id of ids) {
        const it = V.ItemDefs[id];
        if (!it) continue;
        choices.push({
          label: it.name + ' x' + p.inventory[id] + (it.usable ? '' : ' (pasif)'),
          sub: it.desc,
          disabled: !it.usable,
          fn: () => {
            if (it.usable && it.use(this.game)) {
              p.removeItem(id);
              this.closeCard();
            }
          },
        });
      }
      choices.push({ label: 'Kapat', sub: '', fn: () => this.closeCard() });
      this.showCard({
        title: 'Envanter',
        text: ids.length ? 'Kullanmak istediğin eşyaya tıkla.' : 'Çantan bomboş. Pazar tezgahları gece açık.',
        choices,
      });
    }

    // --- özet ---
    showSummary() {
      const g = this.game;
      const p = g.player;
      const gs = V.GameState.getInstance();
      const lines = gs.log.slice(0, 12).join('\n') || '(henüz kayda değer bir şey olmadı)';
      this.showCard({
        title: 'Özet — Gün ' + gs.day,
        text:
          'Kontrol (Saldırma Eşiği): ' + Math.round(p.control) + '/100 → kan ' + Math.round(p.frenzyPoint()) + ' altına inerse frenzy\n' +
          'İnsanlık: ' + Math.round(p.humanity) + '/100 | Lord ilerlemesi: ' + p.lordKills + '/8 öldürme\n' +
          'Şüphe: ' + Math.round(p.suspicion) + '/100 (avcı sayısını belirler)\n\n— Son olaylar —\n' + lines,
        choices: [{ label: 'Kapat', sub: '', fn: () => this.closeCard() }],
      });
    }

    // --- tam ekran overlay (başlık / ölüm / zafer) ---
    showOverlay(title, text, btnText, fn) {
      this.el.overlay.style.display = 'flex';
      this.el.overlayTitle.textContent = title;
      this.el.overlayText.textContent = text;
      this.el.overlayBtn.textContent = btnText;
      this.el.overlayBtn.onclick = fn;
    }

    hideOverlay() { this.el.overlay.style.display = 'none'; }
  }

  let instance = null;
  V.UI = { getInstance() { return instance || (instance = new UI()); } };
})(window.Vampur);
