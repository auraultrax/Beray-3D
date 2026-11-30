# SON IŞIK — Beray 3D

6 dakikalık, altı sahneden oluşan kod tabanlı bilim kurgu kısa film ön görselleştirmesi.

## Bu sürüm
- Ece Demir ve Aras Kaya için ayrı stilize 3D insan modelleri.
- Baş, saç, yüz ayrıntısı, ceket, pantolon, ayakkabı ve eklemli kol/bacak.
- 12 şehir sakini; yürüyüş ve karartmada kuleye dönme hareketleri.
- Ece'nin işaret etmesi, Aras'ın cihazını kullanması ve karakterlerin gökyüzüne bakması.
- Her biri 60 saniyelik altı kamera sahnesi.
- Zaman çizelgesi, sahne seçimi, sahneye bağlı kısa hikâye açıklaması ve Türkçe diyalog altyazıları.
- Açık renkli, sade stüdyo arayüzü; sinematik görüntü çerçevesi karanlık kalır.
- Yerel seslendirme dosyası ekleme ve tarayıcı WebM video kaydı.

## Dosyalar
- index.html — Film stüdyosu arayüzü.
- film.css — Aydınlık ve sade arayüz.
- film.js — 3D şehir, insan modelleri, animasyon, kamera, altyazı, ses ve kayıt.
- film/story.md — Zaman kodlu altı dakikalık çekim senaryosu.

## Çalıştırma
Three.js CDN üzerinden yüklenir; internet bağlantısı gerekir. GitHub Pages için Settings → Pages → Deploy from a branch → main → /(root) seç. Yerelde python3 -m http.server 8000 komutuyla çalıştır.

## Sınırlar
Karakterler prosedürel, stilize 3D ön modellerdir; fotogerçekçi model, motion capture veya profesyonel dudak senkronizasyonu değildir. WebM kaydı tarayıcıda gerçek zamanlıdır. Sesin görüntüye eklenmesi tarayıcı medya yakalama desteğine bağlıdır. Bu sürüm gerçek tarayıcıda ayrıca görsel ve performans testi gerektirir.
