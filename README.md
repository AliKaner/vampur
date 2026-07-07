# VAMPUR
<img width="946" height="524" alt="image" src="https://github.com/user-attachments/assets/8604295b-12f2-444b-abfe-bee78303f73c" />

*CHANGE: A Homeless Survival Experience*'ın vampir temalı yeniden yorumu — 2D yan görünümlü hayatta kalma oyunu. Tasarım detayları için [TASARIM.md](TASARIM.md).

## 🧛 Hemen Oyna

**https://alikaner.github.io/vampur/** — tarayıcıda, kurulumsuz.

## Yerelde Çalıştırma

`index.html` dosyasını tarayıcıda aç — hepsi bu. Sunucu/kurulum gerekmez.

## Kontroller

| Girdi | İşlev |
|---|---|
| `← →` / `A D` | Yürü |
| `E` / `Boşluk` | Bağlama duyarlı aksiyon (kapı, beslen, pusu, konuş...) |
| Fare | Menü seçimleri (olay kartları, market, perkler) |
| `I` | Envanter |
| `P` | Perkler |
| `O` | Özet / olay günlüğü |

## Oynanış Özeti

- **Gece aktif fazın:** beslen, para bul, eşya al. **Gün doğmadan sığınak bul** (han paralı-güvenli, kripta/terk edilmiş bina bedava-riskli), yoksa güneş seni yakar.
- **Kan** eşiğin altına düşerse **frenzy**: kontrol senden çıkar, önüne gelen ilk canlıya saldırırsın.
- **Kilise** canını yakar ama **Saldırma Eşiği'ni (Kontrol)** kalıcı yükseltir.
- **Şüphe** arttıkça vampir avcıları çoğalır. Kovalamacadan kalabalık (pazar), kilise, kanalizasyon ya da mesafeyle kurtul.
- Karanlık **ara sokaklarda pusuya yat**, kurbanı içeri çek — ama cesedini bırakırsan bulunur ve bölge "ısınır".
- **İki kazanma yolu:** Kontrol'ü 100'e çıkar (Lanetin Efendisi) ya da 8 insan öldürerek besle (Vampir Lordu).

## Mimari

```
js/
  core/       Util, GameState, Economy (singleton), Input (ham girdi)
  audio/      AudioManager (singleton, prosedürel WebAudio sesleri)
  perks/      Perk taban sınıfı + her perk ayrı dosyada + PerkManager
  items/      Eşya tanımları (fayda + bedel)
  houses/     House taban sınıfı + her ev tipi ayrı dosyada + HouseManager
  world/      NPC, Hunter, World (tile zemin, ışıklandırma, ceset/sıcak iz)
  player/     Player (istatistikler), PlayerController (girdi yorumlama)
  ui/         UI (HUD, olay kartları, paneller)
  main.js     Game — her şeyi bağlayan ana yönetici
```

Tüm görseller placeholder (prosedürel çizim, animasyonlu); sesler prosedürel WebAudio. Gerçek asset geldiğinde yalnızca ilgili `draw()` metodları ve `AudioManager` gövdeleri değişir.
