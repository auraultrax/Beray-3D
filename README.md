# FOREVER 3D Studio — Web Edition 0.1

FOREVER 3D Studio, HTML, CSS, JavaScript ve Three.js ile hazırlanmış, tarayıcıda çalışan ilk 3D animasyon stüdyosu prototipidir.

## Neler var?

- Three.js ile gerçek zamanlı 3D sahne
- Prosedürel oluşturulmuş Nova Bot karakteri
- Neşeli yürüyüş, yerinde bekleme ve dans animasyonları
- Neon Şehir, Minimal Stüdyo ve Uzay İstasyonu ortamları
- Fareyle kamera döndürme ve yakınlaştırma
- Karakter boyutu ve animasyon hızı kontrolleri
- Işık ve gölge seçenekleri
- 15 saniyelik animasyonu WebM video olarak kaydetme
- Mobil ekranlara uyumlu arayüz

## GitHub Pages ile yayınlama

1. ZIP dosyasını çıkar.
2. GitHub'da yeni bir repository oluştur.
3. Bu klasördeki `index.html`, `style.css`, `app.js` ve `README.md` dosyalarını repository'nin ana dizinine yükle.
4. Repository içinde **Settings → Pages** bölümünü aç.
5. **Deploy from a branch** seçeneğini seç.
6. Branch olarak `main`, klasör olarak `/ (root)` seçip kaydet.
7. GitHub Pages'in verdiği bağlantıyı aç.

## Yerel olarak çalıştırma

Bu proje ES Modules ve Three.js kullandığı için `index.html` dosyasını doğrudan dosya yöneticisinden açmak yerine GitHub Pages gibi bir web sunucusu üzerinden çalıştır.

İstersen bilgisayarında VS Code'un Live Server uzantısı gibi basit bir yerel sunucu da kullanabilirsin. Python veya Blender gerekmez.

## Önemli notlar

- Three.js, jsDelivr CDN üzerinden yüklenir; ilk açılışta internet bağlantısı gerekir.
- Video kaydı tarayıcının `MediaRecorder` ve `canvas.captureStream()` özelliklerini kullanır. Güncel Chrome, Edge veya Firefox önerilir.
- Video formatı WebM'dir. Bazı video düzenleyiciler MP4 isteyebilir; WebM dosyasını sonradan dönüştürebilirsin.
- Bu sürüm bir başlangıç prototipidir. Henüz serbest model içe aktarma, karakter iskeleti düzenleme, çoklu sahne montajı veya gelişmiş film dışa aktarma sistemi içermez.
