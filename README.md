# SON IŞIK — Beray 3D Film Projesi

**Bölüm I: Sinyal**  
Altı dakikalık (360 saniye) kod tabanlı bilim kurgu kısa film prototipi.

## Karakterler ve hikâye

- Ece Demir: Nova Şehri'nde enerji mühendisi.
- Aras Kaya: Eski sinyal arşivcisi.
- Şehir sakinleri: Prosedürel 3D karakterler; caddelerde yürüyüş ve tepki animasyonları.
- Altı sahnelik Türkçe senaryo: film/story.md.

## Bu sürümde neler var?

- Altı ayrı 60 saniyelik sinematik bölüm.
- Three.js ile prosedürel gece şehri, 100'den fazla bina ve sinyal kulesi.
- Ece, Aras ve 12 şehir sakini için kodla oluşturulmuş 3D insan modelleri.
- Yürüme döngüsü, kol/bacak hareketi, işaret etme ve gökyüzüne bakma animasyonları.
- Altı kamera yolu, ışık halkası, sinyal ve uzay aracı.
- 360 saniyelik zaman çizelgesi, sahne atlama, oynat/duraklat.
- Türkçe altyazı ve karakter isimli replikler.
- Bilgisayardan seslendirme dosyası seçme ve WebM video kaydı.
- Daha açık renkli, okunaklı film stüdyosu arayüzü; sinematik görüntü alanı karanlık kalır.

## Yayınlama

GitHub deposunda Settings → Pages bölümünden Deploy from a branch, main ve /(root) ayarlarını seç. Proje Three.js ES Module kullandığı için internet bağlantısı gerekir.

Yerelde çalıştırmak için proje klasöründe python3 -m http.server 8000 komutunu çalıştırıp http://localhost:8000 adresini aç.

## Sınırlar

- İnsan modelleri bu sürümde basit prosedürel 3D tasarımlardır; fotogerçekçi yüz/saç ve dudak senkronizasyonu değildir.
- Animasyonlar kodla oluşturulmuş temel yürüyüş ve jest hareketleridir.
- Ses dosyası tarayıcıda yerel olarak açılır ve GitHub'a yüklenmez.
- WebM video kaydı gerçek zamanlıdır. Ses ve görüntünün beraber kaydı tarayıcı medya yakalama desteğine bağlıdır.
- Gerçek tarayıcıda görsel kalite, performans, altı dakikalık kayıt ve ses kaydı ayrıca denenmelidir.
