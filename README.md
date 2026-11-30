# SON IŞIK — Beray 3D Film Projesi

**Bölüm I: Sinyal**  
Beray 3D üzerinde kodla üretilen ilk sinematik sahne prototipi.

## İlk sürümde neler var?

- Three.js ile gerçek zamanlı 3D şehir sahnesi
- Prosedürel gökdelenler, gece gökyüzü, ay ve yıldız alanı
- Dönen ışık huzmesine sahip merkezî sinyal kulesi
- 30 saniyelik kamera animasyonu
- Zaman çizelgesi, oynat/duraklat ve başa sarma
- Türkçe altyazı ve açılış/kapanış başlığı
- Tarayıcı üzerinden WebM video kaydı
- Mobil ekranlara uyumlu film arayüzü

## Nasıl açılır?

Proje ES Modules ve Three.js kullandığı için bir web sunucusu üzerinden açılmalıdır.

1. Depoda Settings → Pages bölümüne gir.
2. Deploy from a branch seçeneğini seç.
3. Branch olarak main, klasör olarak / (root) seç ve kaydet.
4. GitHub Pages bağlantısı hazır olduğunda siteyi aç.

Yerelde çalıştırmak için proje klasöründe basit bir web sunucusu başlatabilirsin. Örneğin Python kuruluysa:

~~~bash
python3 -m http.server 8000
~~~

Ardından http://localhost:8000 adresini aç.

## Kontroller

- Oynat: Film sekansını başlatır.
- Duraklat: Animasyonu durdurur.
- Zaman çizelgesi: İstediğin saniyeye gider.
- Başa sar: Filmi sıfırlar.
- Tam ekran: 3D sahneyi tam ekrana taşır.
- Video kaydet: 30 saniyelik sekansı WebM olarak indirir.
- Space: Oynat / duraklat.
- R: Başa sar.

## Teknik notlar

- Three.js, jsDelivr CDN üzerinden yüklenir; ilk açılışta internet gerekir.
- Video kaydı tarayıcının MediaRecorder ve canvas.captureStream API'lerini kullanır.
- Çıktı WebM formatındadır. Bu prototipte ses/müzik kanalı henüz yoktur.
- Film adı, olay örgüsü ve diyaloglar ilk taslaktır; sonraki sahneler ve karakterler birlikte geliştirilebilir.

## Proje yapısı

- index.html — Film stüdyosu arayüzü
- film.css — Görsel tasarım ve responsive düzen
- film.js — 3D şehir, kamera, ışık, altyazı, zaman çizelgesi ve video kaydı
- film/story.md — İlk bölümün senaryo taslağı
