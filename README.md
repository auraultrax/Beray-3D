# SON IŞIK — Beray 3D Film Projesi

**Bölüm I: Sinyal**  
Altı dakikalık (360 saniye) kod tabanlı bilim kurgu kısa film prototipi.

## Bu sürümde neler var?

- Altı ayrı 60 saniyelik sinematik bölüm
- Three.js ile prosedürel gece şehri, 100'den fazla bina, ışıklı pencereler ve merkezî sinyal kulesi
- Altı farklı kamera yolu ve sahneye göre değişen sinyal/araç efektleri
- 360 saniyelik zaman çizelgesi, sahne atlama, oynat/duraklat ve başa sarma
- Türkçe altyazı ve sahne başlıkları
- Bilgisayardan kendi seslendirme dosyanı seçme (WAV/MP3/OGG ve tarayıcının desteklediği formatlar)
- Sesin film zaman çizelgesinde senkronize oynatılması
- Seçilen ses dosyasıyla birlikte WebM video kaydı (tarayıcı desteğine bağlı)
- Mobil ekranlara uyumlu film arayüzü

## Yayınlama

1. Depoda Settings → Pages bölümüne gir.
2. Deploy from a branch seçeneğini seç.
3. Branch olarak main, klasör olarak / (root) seç ve kaydet.
4. GitHub Pages bağlantısı hazır olduğunda siteyi aç.

Proje Three.js ES Module kullandığı için internet bağlantısı gerekir. Yerelde python3 -m http.server 8000 komutuyla çalıştırılabilir.

## Film ve ses

- Film süresi 06:00 (360 saniye).
- Her biri 60 saniye olan altı sahne bulunur.
- film/story.md senaryo taslağını içerir.
- Seslendirme dosyası tarayıcıda yerel olarak açılır; GitHub deposuna gönderilmez.
- Video kaydı gerçek zamanlıdır. Altı dakikalık kayıt, altı dakikalık oynatım süresi gerektirir.
- Kayıt çıktısı son-isik-beray-3d-6-dakika.webm adıyla WebM formatındadır.
- Ses ve görüntünün birlikte kaydı, tarayıcının MediaRecorder ve medya yakalama desteğine bağlıdır.
- Bu prototipte profesyonel çoklu ses kanalları, ses miksajı ve MP4 dışa aktarma bulunmaz.

## Kontroller

- Oynat / duraklat: Film oynatımı ve seslendirme birlikte kontrol edilir.
- Zaman çizelgesi: 00:00 ile 06:00 arasında istenen konuma gider.
- Sahne düğmeleri: İlgili 60 saniyelik bölümün başına atlar.
- Ses dosyası seç: Kendi seslendirmeni yerel bilgisayarından ekler.
- Ses: Ses seviyesini ayarlar.
- Temizle: Eklenen ses dosyasını kaldırır.
- 6 dk video al: Görüntüyü, varsa sesle birlikte WebM olarak kaydeder.
- Space: Oynat / duraklat.
- R: Baştan sar.

## Proje yapısı

- index.html — Film stüdyosu arayüzü
- film.css — Film stüdyosu tasarımı
- film.js — 3D sahne, animasyon, zaman çizelgesi, ses ve video kaydı
- film/story.md — Altı dakikalık senaryo taslağı
