# 🧇 Waffle Dükkanı

Birinci şahıs bakış açısıyla oynanan, tarayıcı tabanlı bir waffle dükkanı oyunu. Web Tasarımı dersi projesi.

**Oyunu oyna:** https://KULLANICIADIN.github.io/DEPO-ADI/

## Proje fikri

Oyuncu tezgahın arkasındaki çalışandır. Müşterilerin görsel siparişlerine göre waffle hazırlar, servis eder, masalardaki boş tabakları toplar ve ödemeyi nakit ya da POS ile alır. Bir yandan da patrona yakalanmadan tezgah altında gizlice waffle yemeye çalışır. Patrona 3 kez yakalanırsa kovulur.

## Nasıl oynanır?

1. Waffle boyutunu seç (orta veya büyük).
2. Sos, meyve ve serpme ekle (tıklayarak veya tabağa sürükleyerek).
3. **Servis Et** ile siparişi teslim et.
4. Kirli tabakları topla, ödemeyi al.

| Tuş | İşlev |
|---|---|
| 1–4, ← → | Stantlar arasında geçiş |
| Enter | Servis et |
| G | Gizli waffle ye |
| Boşluk | Waffle'ı sakla |
| Esc | Duraklat / devam et |

## Görsel dil

- **Tarz:** Sıcak, pastel renkli bir kafe atmosferi. Katmanlı sahne (arka planda salon, ortada müşteri, önde tezgah) derinlik hissi verir.
- **Renkler:** Krem `#fff3e2`, pastel pembe `#ff85a1`, pastel sarı `#ffd166`, nane yeşili `#289662`, kahverengi yazı `#3b2418`.
- **Yazı tipi:** Segoe UI, yedek olarak Trebuchet MS ve sans-serif (sistem yazı tipleri).
- **Görseller:** Hazır resim dosyası kullanılmadı. Waffle, malzemeler, müşteriler ve patron, kod içinde SVG olarak ve CSS ile çizildi. Bazı küçük simgeler emojidir.
- **Animasyonlar:** CSS `@keyframes` ile sos dökülmesi, yürüyen müşteriler, el hareketleri ve buhar.
- **Sesler:** Ses dosyası yok; efektler Web Audio API ile kodda üretilir.

## Teknolojiler

- HTML5
- CSS3 (Flexbox/Grid, animasyonlar, medya sorguları)
- JavaScript (framework olmadan)
- SVG, Web Audio API, HTML Drag and Drop API

Harici kütüphane kullanılmadı ve derleme gerektirmez. Oyun internetsiz de çalışır.

**Geliştirme aracı:** Antigravity (yapay zekâ destekli).

## Bilgisayarda çalıştırma

Dosyaları indirip `index.html` dosyasını tarayıcıda aç.

## Dosya yapısı

```
index.html   Sayfa yapısı
style.css    Tasarım ve animasyonlar
script.js    Oyun mantığı, çizimler ve sesler
```
