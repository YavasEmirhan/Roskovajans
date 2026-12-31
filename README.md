# Roskov Media Ajans — web sitesi ve panel demosu

TikTok LIVE yayıncı ajansı Roskov Media Ajans için hazırlanan tıklanabilir demo. Üç ekran var:

| Dosya | Ekran |
| --- | --- |
| `index.html` | Tanıtım sitesi ve yayıncı başvuru formu |
| `admin.html` | Ajans admin paneli (10 bölüm) |
| `yayinci.html` | Yayıncının kendi istatistik ve kazanç ekranı |

## Çalıştırma

Derleme adımı yok; düz HTML, CSS ve JavaScript. `index.html` dosyasını tarayıcıda açmak yeterli.
Yayınlamak için GitHub Pages (Settings › Pages › Branch: `main`, klasör: `/root`) ya da Netlify kullanılabilir.

## Bu bir demodur

- Tüm yayıncılar, rakamlar, talepler ve başvurular `assets/js/data.js` içindeki **örnek veridir**.
- Sitedeki telefon, e-posta, başvuru şartları, ayrılma süresi ve prim kuralları da **örnektir**; ajansın gerçek bilgileriyle değiştirilecek.
- Ana sayfadaki başvuru formu, `assets/js/ayar.js` içine WhatsApp numarası yazılınca çalışır.
- Giriş (şifre) yok; panellerdeki formlar ve butonlar çalışır ama hiçbir şey kaydedilmez, sayfa yenilenince sıfırlanır.
- Yaklaşık dolar kazancı 1 elmas ≈ 0,005 $ varsayımıyla hesaplanır.

## Gerçek sisteme geçerken

1. Giriş ve yetki: ajans sahibi, menajer, yayıncı rolleri; yayıncı yalnızca kendi verisini görmeli.
2. Veri: TikTok LIVE Backstage dışa aktarma dosyasının panele yüklenmesi (dosya biçimi ajanstan alınacak örnekle kesinleşir).
3. KVKK aydınlatma metni (`kvkk.html`, taslak) ve gerekiyorsa açık rıza.
4. Oyunlar bölümü (sonraki aşama).

## Canlıya alma

Önce içerik:

- [ ] `kvkk.html` ve `acik-riza.html`: taslak metinlerdeki [Eksik] alanlar doldurulur, hukukçu onaylar, [Taslak] satırı kaldırılır
- [ ] Ajans onayı: "katılım ücretsiz", "aynı gün panel bilgisi" ve prim açıklaması (`index.html`)
- [ ] `assets/js/ayar.js`: WhatsApp numarası, Instagram ve TikTok kullanıcı adları
- [ ] `assets/img/yayinci.webp` ve `assets/img/koltuk.webp`: tam çözünürlüklü görseller (şu an önizleme kalitesinde)

Sonra yayın:

1. `assets/js/ayar.js` içinde `yayinda: true` yapılır. Demo şeridi, [Eksik] yazıları ve demo panel bağlantıları gizlenir.
2. Sunucuya şunlar yüklenir: `index.html`, `kvkk.html`, `acik-riza.html`, `assets/`. Panellerde henüz şifre yok; `admin.html` ve `yayinci.html` **yüklenmez**. `kaynak/` ve `README.md` de gerekmez.
3. Alan adı bağlanır, HTTPS açılır.
4. `index.html` içindeki `og:image` adresi yeni alan adıyla değiştirilir (WhatsApp ve Instagram paylaşım görseli).
5. Telefondan form denenir: WhatsApp doğru numarayla ve hazır mesajla açılmalı.

## Klasörler

```
assets/css/site.css    ana sayfa, KVKK ve açık rıza sayfaları
assets/css/panel.css   yayıncı ve ajans panelleri
assets/js/site.js      ana sayfa: el videosu, yazılan mesaj, kamera uçuşu, panel turu
assets/js/ayar.js      yayın anahtarı, WhatsApp, Instagram ve TikTok hesapları (yalnızca bu dosya doldurulur)
assets/js/amblem3d.js  kamera uçuşu, amblem ve nesneler (kaynağı: kaynak/3d.js)
assets/js/basvuru.js   başvuru formu: bilgileri kaydetmez, hazır WhatsApp mesajı açar
assets/js/data.js      demo veri ve hesaplamalar
assets/js/admin.js     admin paneli
assets/js/yayinci.js   yayıncı ekranı
assets/img/            logo dosyaları
```
