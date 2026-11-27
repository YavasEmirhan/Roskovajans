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
- Giriş (şifre) yok; formlar ve butonlar çalışır ama hiçbir şey kaydedilmez, sayfa yenilenince sıfırlanır.
- Yaklaşık dolar kazancı 1 elmas ≈ 0,005 $ varsayımıyla hesaplanır.

## Gerçek sisteme geçerken

1. Giriş ve yetki: ajans sahibi, menajer, yayıncı rolleri; yayıncı yalnızca kendi verisini görmeli.
2. Veri: TikTok LIVE Backstage dışa aktarma dosyasının panele yüklenmesi (dosya biçimi ajanstan alınacak örnekle kesinleşir).
3. KVKK aydınlatma metni ve açık rıza.
4. Oyunlar bölümü (sonraki aşama).

## Klasörler

```
assets/css/style.css   ortak stil (siyah zemin, gümüş/beyaz, canlı yayın kırmızısı)
assets/js/fx.js        arka plan ışıltıları
assets/js/site.js      tanıtım sitesi: temsili yayın ekranı, sayaçlar, seviye merdiveni
assets/js/data.js      demo veri ve hesaplamalar
assets/js/admin.js     admin paneli
assets/js/yayinci.js   yayıncı ekranı
assets/img/            logo dosyaları
```
