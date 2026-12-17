# AGS Çıkmış Sorular — Mobil Test Uygulaması

AGS ve DKAB/İHL Alan dersleri çıkmış soruları için 20'şer soruluk testlere bölünmüş, mobil öncelikli ve PWA destekli sınav hazırlık uygulaması.

## Özellikler
- **Otomatik 20'şer Soruluk Testler:** Her dersin soruları otomatik 20'li test bloklarına ayrılır.
- **Kaldığın Yerden Devam Et:** Yarım kalan test ve soru numarası tarayıcıda (`localStorage`) saklanır.
- **Yanlışlarım Havuzu:** Yanlış yapılan sorular otomatik toplanır; tekrar testinde doğru çözüldüğünde havuzdan düşer.
- **Çalışma & Deneme Modu:** Çalışma modunda şık işaretlenince anında doğru/yanlış ve PDF'ten gelen **Konu/Çözüm Analizi** açılır; Deneme modunda sonuç test bitiminde görülür.
- **Favoriler, Yazı Boyutu, Gece Modu ve Yedekleme:** İlerlemeyi JSON olarak dışa/içe aktarma desteği.

## GitHub ve Vercel Kurulumu
1. Bu klasörün içeriğini GitHub'da oluşturduğun `ags` reposunun kök dizinine yükle.
2. [Vercel](https://vercel.com) panelinden **Add New Project → Import Git Repository** seçerek `ags` reposunu bağla.
3. Framework otomatik **Vite** olarak algılanır; **Deploy** butonuna bas.

## Yeni Ders Ekleme
Sonraki dersler hazırlandıkça yalnızca:
1. Yeni dersin `.json` dosyasını `public/data/` klasörüne ekle.
2. Güncel `public/data/manifest.json` dosyasını `public/data/` içine değiştirerek yükle.
Vercel değişikliği otomatik yayınlar.
