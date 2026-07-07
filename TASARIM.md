# VAMPUR — Oyun Tasarım Dokümanı

> Çalışma adı: **Vampur**. *CHANGE: A Homeless Survival Experience*'ın vampir temalı yeniden yorumu.
> Bu doküman konsept aşamasındadır; geliştirme henüz başlamadı.

## 1. Konsept

CHANGE'de evsiz bir insan olarak geceyi geçirecek yer arar, yemek bulur ve polisten kaçarsın.
**Vampur** bu döngüyü tersine çevirir:

| CHANGE | Vampur |
|---|---|
| Geceyi geçirecek yer aramak | **Gündüzü** geçirecek yer aramak (güneş öldürür) |
| Açlık | **Kan susuzluğu** |
| Polisten kaçmak | **Vampir avcılarından** kaçmak |
| Barınak, yemek bankası | Han, mahzen, mezarlık, terk edilmiş binalar |
| Sokakta hayatta kalmak | Şehirde fark edilmeden var olmak |

Tür: 2D roguelike hayatta kalma simülasyonu. Her koşu (run) prosedürel bir şehirde geçer; ölüm kalıcıdır ama koşular arası kalıcı ilerleme (perk sistemi) vardır.

## 2. Ana Döngü (Core Loop)

1. **Gece (aktif faz):** Şehirde dolaş — beslen, kaynak topla, para/eşya bul, NPC'lerle etkileşim kur.
2. **Şafak yaklaşır:** Geri sayım baskısı — gün doğmadan güvenli bir sığınak bulmalısın.
3. **Gündüz (pasif/risk fazı):** Sığınağın kalitesine göre olaylar: avcı baskını, keşfedilme, dinlenme bonusu.
4. Tekrar gece — susuzluk arttı, avcılar seni biraz daha tanıyor.

## 3. Temel Kaynaklar / Göstergeler

- **Kan (Susuzluk):** Açlığın karşılığı. Zamanla azalır; **Saldırma Eşiği**'nin altına düşerse çılgınlık (frenzy) tetiklenir (bkz. §3.1).
- **Saldırma Eşiği (Kontrol):** Oyunun bel kemiği olan istatistik. Kan seviyesi bu eşiğin altına indiğinde karakter kontrolü kaybeder ve **önüne çıkan ilk canlıya saldırır**. Eşik ne kadar yüksekse, susuzluğa o kadar uzun dayanırsın. Kilise ziyaretleri eşiği yükseltir (can bedeliyle), insan kanıyla aşırı beslenmek düşürür.
- **Güneş Hasarı / Can:** Gündüz açıkta kalmak hızlı hasar verir. Bulutlu hava, gölgeler ve kapalı alanlar hasarı azaltır.
- **Şüphe (Suspicion):** Polis sicili yerine geçer. Beslenme olayları, tanıklar ve cesetler şüpheyi artırır; şüphe yükseldikçe avcılar bölgede daha aktif olur.
- **İnsanlık (Humanity) — opsiyonel:** İnsan öldürerek beslenmek insanlığı düşürür; düşük insanlık daha güçlü vampir yetenekleri ama daha kolay teşhis edilme (görünüş, NPC tepkileri) demek.
- **Para:** Han odası kiralamak, rüşvet, eşya almak için.

### 3.1 Çılgınlık (Frenzy) Döngüsü

Oyunun merkezindeki gerilim:

1. Kan seviyesi zamanla düşer.
2. Kan, **Saldırma Eşiği**'nin altına inerse karakter kontrolü kaybeder: oyuncudan kontrol alınır, karakter **önüne çıkan ilk canlıya** (insan, hayvan, hatta avcı) saldırır ve besleninceye kadar durmaz.
3. Frenzy sonuçları ağırdır: tanıklar, ceset, büyük şüphe artışı, insanlık kaybı — genellikle bir koşuyu rayından çıkarır.
4. Bunu önlemenin iki yolu:
   - **Kısa vade:** Eşiğin üstünde kalacak şekilde düzenli beslenmek (hayvanlar güvenli ama verimsiz).
   - **Uzun vade:** **Kiliseye giderek eşiği kalıcı olarak yükseltmek** — ama kilise kutsal alandır, içeride geçirilen her an can yakar. Yani kontrolün bedeli acıdır: canını riske atıp iradeni güçlendirirsin.

Bu üçgen (kan ↔ eşik ↔ can) oyuncuyu her gece bir tercihe zorlar: beslen (şüphe riski), kiliseye git (can riski), ya da hiçbirini yapma (frenzy riski).

## 4. Beslenme Mekanikleri

Susuzluğu gidermenin yolları, risk/ödül dengesine göre:

| Kaynak | Doyuruculuk | Risk | Not |
|---|---|---|---|
| **İnsan (öldürmeden)** | Orta | Orta | Uyuyan/sarhoş hedefler; tanık varsa şüphe artar |
| **İnsan (öldürerek)** | Yüksek | Yüksek | Ceset = kanıt; insanlık düşer, şüphe çok artar |
| **Hayvan (fare, kedi, sokak köpeği, güvercin)** | Düşük | Çok düşük | Güvenli ama verimsiz; sık beslenmek gerekir. Uzun vadede hafif zayıflık (debuff) verebilir |
| **Kasap / hastane kan torbası** | Orta | Düşük-Orta | Para veya gizlilik gerektirir; bayat kan daha az doyurur |
| **Gönüllü (yozlaşmış NPC'ler)** | Orta | Düşük | Para veya iyilik karşılığı; nadir bulunur |

Hayvanlarla beslenme "pasifist" oynanış tarzını mümkün kılar: düşük şüphe, yüksek insanlık, ama sürekli susuzluk baskısı — kolay hayatta kalma, zor güçlenme.

## 5. Mekânlar

### Gündüz Sığınakları
- **Han:** Paralı ama güvenli. Oda kiralarsan gündüzü olaysız geçirirsin. Hancıyla ilişki geliştirilebilir (sadakat → indirim, ihanet riski → ihbar).
- **Mezarlık / Kripta:** Bedava, tematik, orta güvenlik. Avcıların ilk baktığı yerlerden.
- **Terk edilmiş binalar:** Bedava, düşük güvenlik. Evsizler veya avcılar tarafından keşfedilme riski.
- **Kanalizasyon:** Çok güvenli ama sağlık/görünüş cezası; NPC etkileşimlerini zorlaştırır.
- **Açıkta kalmak:** Son çare — gölge gölge ilerleyerek hayatta kalmaya çalışırsın, sürekli hasar.

### Kilise
- Vampir için **acı veren ama gerekli** mekân: içeride geçirilen her an can yakar.
- Ana işlevi: **Saldırma Eşiği'ni yükseltmek.** İçeride ne kadar uzun dayanırsan (dua/çile mini-etkileşimi) eşik o kadar artar — ama canın o kadar azalır. Düşük canla girmek ölüm riskidir.
- Yan ödüller: bağış kutusu (para), kutsal emanetler (avcılara karşı koz), günah çıkaran NPC'lerden bilgi.
- Yüksek insanlık kilisenin yakma hızını azaltır — insanlık burada mekanik olarak işe yarar.
- Avcıların locası kiliseyle bağlantılıdır: hem en tehlikeli bölge hem en değerli bilgi kaynağı.

### Diğer
- **Karakol yerine Avcı Locası:** Şüphe kaynağının merkezi; yakalanırsan sorgu/işkence mini olayı, kaçış şansı.
- **Pazar / dükkânlar:** Gece açık olan tezgâhlar sınırlı; karaborsa NPC'leri önemli (bkz. §5.1).

### 5.1 Market ve Eşyalar

CHANGE'deki dükkân sisteminin karşılığı: gece pazarı ve karaborsa tüccarları. Eşyaların çoğu **fayda + bedel** mantığıyla tasarlanır — vampire yardım eden şeylerin çoğu ona zarar da verir:

| Eşya | Fayda | Bedel |
|---|---|---|
| **Haç** | Taşıdığın sürece frenzy **asla** tetiklenmez — kontrol garantisi | Taşıdığın her gün can yakar; satması/atması kolay ama tekrar bulmak pahalı |
| **Gümüş ayna** | Kendine bakıp insanlık/görünüş durumunu görürsün; yaklaşan avcıların yansımasını fark edersin (baskın uyarısı) | Çantada durdukça yavaş can yakar (gümüş) |
| **Kutsal su şişesi** | Avcıya fırlat → kaçış garantisi (avcılar kutsal suyun vampire çalıştığını sanır, kaosa döner) | Envanterde kırılma riski — kırılırsa ciddi hasar |
| **Sarımsak kolyesi** | Kimse senin vampir olduğuna inanmaz — şüphe artışı yarıya iner | Sürekli mide bulantısı: hareket yavaşlar, beslenme verimi düşer |
| **Kan matarası** | Fazla kanı depola, susuzluk acilinde iç | Kan bayatlar — 2 gün sonra doygunluğu yarıya düşer |
| **Memleket toprağı kesesi** | Bir kez, herhangi bir yerde güvenli gündüz uykusu (aç, üstüne yat) | Tek kullanımlık ve pahalı |
| **Geniş şapka + kaput** | Şafağa yakalanırsan güneş hasarını kısa süre azaltır | Gece takarsan dikkat çeker (şüphe artar) |
| **Karanlık tılsım** | Vampir güçleri (hipnoz, yarasa formu) daha ucuza kullanılır | Saldırma Eşiği'ni yavaşça **düşürür** — güç, kontrolün düşmanı |
| **Portatif tabut** | Taşınabilir en güvenli sığınak | Çok ağır: taşırken gece verimin düşer; bir yere bırakırsan çalınabilir |
| **Emekli avcının günlüğü** | Avcı devriye rotalarını haritada gösterir | Sende bulunursa (arama olayı) otomatik en yüksek şüphe |

Ekonomi hedefi: para hiçbir zaman "bitti, rahatım" dedirtmesin — han kirası, eşya bedelleri ve rüşvetler sürekli baskı kursun.

### 5.2 Sokak Yapısı ve Pusu Mekaniği

Şehir görünümü: **arka planda evler**, evlerin arasında ve önünde **karanlık sokaklar/ara sokaklar**. Işık önemli bir katmandır — sokak lambalarının aydınlattığı bölgelerde görülme riski yüksek, karanlık noktalar vampirin alanıdır.

**Pusu (lure) akışı:**
1. Karanlık bir ara sokağa gir ve **bekle** (pusu modu).
2. Yoldan geçen NPC'leri gör; birini **sokağa çek** (ses taklidi, yardım çağrısı, hipnoz — perke göre seçenekler artar).
3. Beslen — öldürmeden bırakabilir ya da sonuna kadar gidebilirsin.
4. **Hemen uzaklaş.** Ceset (veya baygın kurban) er ya da geç bulunur; bulunduğu anda o bölgeye **sıcak iz** düşer: devriyeler yoğunlaşır, o sokak birkaç gece kullanılamaz hale gelir.
5. Aynı bölgede üst üste pusu kurmak izleri birleştirir → avcılar bölgeyi kordona alır.

Riski yönetme araçları: cesedi kanalizasyona/nehre taşı (zaman + görülme riski), sahneyi hayvan saldırısı gibi göster (perk), kurbanı öldürmeyip hipnozla unuttur (en temizi ama en az doyurucu).

### 5.3 İz Kaybettirme (Takipten Kurtulma)

Avcılar peşine düştüğünde (kovalamaca durumu) kurtulmak **zor ama her zaman mümkün** olmalı — umutsuzluk değil, bedel ödetme:

- **Kalabalığa karış:** Pazar/meyhane gibi kalabalık mekâna gir; avcılar sivillerin arasında saldıramaz. Bedel: içeride şüphe çekmeden beklemek gerekir (mini gerilim sahnesi).
- **Çatılara çık:** Duvar Yürüyüşü/Yarasa Formu perkleri varsa rota tamamen kopar. Bedel: perk/güç maliyeti.
- **Kanalizasyona in:** Avcılar kolay takip edemez, iz neredeyse kesin kaybolur. Bedel: görünüş/sağlık cezası + çıkışta nerede olduğunu bilememe.
- **Yem at:** Pelerinini/eşyanı başka yöne fırlat ya da bir sokak hayvanını ürküt. Bedel: eşya kaybı, tek kullanımlık.
- **Suya gir:** Nehri geç — iz kokusu kesilir (avcı köpekleri varsa özellikle). Bedel: ıslak vampir gece boyu güç cezası yer.
- **Son çare — kiliseye sığın:** Avcılar "kutsal alana giremez" diye içeri girdiğini akıllarına getirmez; en beklenmedik saklanma yeri. Bedel: içeride her an can yanar — kaçarken zaten yaralıysan kumar.

Kovalamacadan kurtulmak şüpheyi sıfırlamaz — **o geceki takibi** bitirir. Avcıların genel farkındalığı (şüphe göstergesi) ancak kanıt yok ederek, zaman geçirerek veya rüşvetle düşer.

## 6. Vampir Avcıları

- Polisin karşılığı ama **tırmanan** bir tehdit: şüphe seviyesi arttıkça devriyeler sıklaşır, daha donanımlı avcılar gelir.
- Kademeler: meraklı köylü → amatör avcı (sarımsak, kazık) → loca avcısı (kutsal su, gümüş) → usta avcı (koşunun mini-boss'u).
- Avcılar kanıt toplar: cesetler, tanık ifadeleri, sığınağının yakınında görülmen. Kanıtları yok etmek (ceset gizleme, tanığı hipnotize etme) şüpheyi düşürür.
- Yakalanma her zaman ölüm değil: kaçış, rüşvet (yozlaşmış avcı), hatta anlaşma (başka bir vampiri ihbar et) seçenekleri.

## 7. Puan ve Perk Sistemi

- Koşu içinde yapılan her şey **puan** kazandırır: hayatta kalınan gece sayısı, temiz beslenme, keşfedilen mekânlar, tamamlanan olaylar.
- Puanlarla **perk** açılır. Perkler iki katmanlı:
  - **Koşu içi perkler:** O koşuda geçerli, kan/puan harcayarak seçilir.
  - **Kalıcı perkler (meta ilerleme):** Koşular arası açılır, sonraki koşularda seçilebilir havuza girer.

### Örnek Perkler

**Susuzluk / Metabolizma**
- **Yavaş Kan (kademeli, 3 seviye):** Susuzluk %10/20/30 daha yavaş artar — "daha zor kan susama" perki.
- **Derin Uyku:** Gündüz sığınakta geçirilen sürede susuzluk hiç artmaz.
- **Verimli Sindirim:** Her beslenmeden alınan doygunluk artar (az kanla uzun idare).
- **Kan Deposu:** Susuzluk barının maksimumu büyür; tam doyunca fazlası rezerve alınır.
- **Soğukkanlı:** Frenzy (çılgınlık) eşiği düşer — susuzluk sıfıra yaklaşınca kontrolü daha geç kaybedersin.
- **Tutumlu Yudum:** Öldürmeden beslenirken hedeften daha fazla kan alabilirsin (öldürme sınırına gelmeden).

**Hayatta Kalma / Gündüz**
- **Kalın Deri:** Güneş hasarı azalır.
- **Gündüz Yürüyen (3 seviyeli, oyunun en pahalı perk hattı):**
  - *Seviye 1:* Bulutlu günlerde kısa süre dışarıda gezebilme.
  - *Seviye 2:* Şafak/alacakaranlık saatleri tamamen güvenli; gündüz gölgeden gölgeye ilerleyebilme.
  - *Seviye 3 (son seviye):* **Gündüz tam oynanabilir.** Güneş hasarı kalkar; avcılar gündüz gezen birinin vampir olabileceğini akıllarına getirmediği için **gündüz kimliğin asla teşhis edilmez, yakalanmazsın**. Oyunun ritmi tersine döner: en güvenli vaktin artık gündüzdür.
- **Kripta Ustası:** Bedava sığınakların güvenlik seviyesi bir kademe artar.
- **Hafif Uyku:** Gündüz baskın olayında uyanıp kaçma şansı gelir.

**Hareket / Gizlilik**
- **Yarasa Formu:** Kısa mesafe hızlı kaçış, günde bir kez.
- **Sisleşme:** Kilitli kapılardan geç.
- **Gölge Adımı:** Gece fark edilme yarıçapı küçülür.
- **Duvar Yürüyüşü:** Binalara çatıdan/pencereden giriş seçenekleri açılır.

**Sosyal / Zihin**
- **Hipnoz:** Tanığın hafızasını sil, şüphe artışını engelle.
- **Karizma:** Han fiyatları düşer, gönüllü bulma şansı artar.
- **Kurt Postu:** İnsan görünümün güçlenir — düşük insanlıkta bile NPC'ler şüphelenmez.

**Beslenme Alternatifleri**
- **Hayvan Dili:** Hayvanlardan beslenme verimi artar; sıçanlar gözcün olur.
- **Demir Mide:** Bayat/torba kan cezası kalkar.
- **Avcı Kanı (nadir):** Avcılardan beslenmek ekstra doygunluk ve geçici güç verir.

## 8. Olaylar ve Anlatı

- CHANGE tarzı **metin tabanlı karşılaşma kartları**: "Bir sarhoş ara sokakta uyuyor — beslen / cüzdanını al / geç" gibi çok seçenekli olaylar.
- Tekrarlayan NPC hatları: hancı, karaborsa taciri, seni fark eden ama ihbar etmeyen çocuk, emekli avcı...
### 8.1 Kazanma Yolları (İki Uçlu Son Oyun)

CHANGE'deki "yeni hayat kurma"nın karşılığı, birbirinin zıttı iki yol — oyuncunun beslenme ve kilise tercihleri onu doğal olarak birine sürükler:

**Yol A — Kontrol (Lanetin Efendisi):**
- Amaç: Saldırma Eşiği'ni kilise çilesi, haç taşıma ve temiz beslenmeyle **kritik bir seviyeye** çıkarmak.
- Eşik tavana ulaşınca karakter lanetini tamamen dizginler: frenzy sonsuza dek kapanır, insanlar arasında yaşayabilir.
- Zorluk profili: sürekli can bedeli, yavaş güçlenme, ama düşük şüphe. "Çile" koşusu.

**Yol B — Güç (Vampir Lordluğu):**
- Amaç: İnsan kanı içe içe **vampir lordluğuna yükselmek.** Her insan beslenmesi "Lord İlerlemesi"ni artırır; belirli eşiklerde güçler evrimleşir (hipnoz → toplu hipnoz, yarasa formu → kurt sürüsü...).
- Bedel: her yükseliş Saldırma Eşiği'ni düşürür (frenzy riski büyür) ve şüpheyi artırır — son aşamalarda tüm avcı locası seferber olur.
- Final: Avcı locasının usta avcısıyla yüzleşme; kazanırsan şehir gecelerinin hâkimi olursun.
- Zorluk profili: hızlı güçlenme, ama sürekli kovalamaca ve frenzy ipinde yürüme. "Küstahlık" koşusu.

İki yol birbirini dışlar ama geç noktaya kadar geçiş mümkündür — kefaret (B'den A'ya dönüş) pahalı ama dramatik bir seçenek olarak kalır.

## 9. Kontroller ve Arayüz

Minimal kontrol şeması — CHANGE gibi:

- **← / → (veya A / D):** Yatay hareket. Karakter sadece sağa/sola yürür; dikey hareket yok (çatı/kanalizasyon gibi geçişler aksiyon tuşuyla tetiklenen sahne değişimidir).
- **Aksiyon tuşu (E veya Space):** Bağlama duyarlı tek tuş — kapıdan gir, NPC ile konuş, pusuya yat / pusudan çık, eşya al, sokağa çek. Karakterin önündeki etkileşim, tuşun o anki işlevini ekranda gösterir.
- **Fare tıklamaları (yalnızca arayüz):**
  - Olay kartlarındaki **seçimler** (beslen / soy / geç ...)
  - **Envanter** paneli (eşya kullan / at / incele)
  - **Özet / durum** paneli (kan, can, eşik, şüphe, insanlık, para, gün sayısı)
  - Perk seçim ekranı
- Oyun dünyasında fareyle etkileşim yok — dünya klavyeyle, menüler fareyle. Bu ayrım hem geliştirmeyi hem öğrenmeyi basitleştirir.

Bir sıkıntı yok; tek eksen + tek aksiyon tuşu, pusu ve kovalamaca mekanikleriyle de uyumlu (kovalamacada sağ/sol koşu + aksiyonla kaçış noktası seçimi).

## 10. Ton ve Görsel Stil (taslak)

- CHANGE gibi piksel art, melankolik palet — gece mavi/mor tonları, şafak turuncu tehdit rengi.
- Tema: canavarlık ile insanlık arasında denge; oyuncunun beslenme seçimleri tonu belirler.

## 11. Açık Sorular (henüz karar verilmedi)

- [x] Platform / teknoloji → **Web (HTML5 Canvas + vanilla JS)**, kurulumsuz; `index.html` doğrudan açılır. İlk oynanabilir demo bu yapıyla kuruldu.
- [x] Harita yapısı: ~~grid mi serbest mi?~~ → Arka planda evler, önde karanlık sokaklar (yan görünüm, bkz. §5.2). Sokaklar arası geçişin nasıl olacağı (bölge haritası mı, kesintisiz mi) hâlâ açık.
- [ ] İnsanlık sistemi dahil mi, yoksa sadeleştirilsin mi?
- [ ] Dil: sadece Türkçe mi, İngilizce de mi?
- [ ] Dönem: modern şehir mi, gotik/Victoria dönemi mi? (Han ve loca gotik dönemi; CHANGE modern şehri çağrıştırıyor)
