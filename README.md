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
3. KVKK aydınlatma metni (`kvkk.html` şu an yer tutucu) ve gerekiyorsa açık rıza.
4. Oyunlar bölümü (sonraki aşama).

## Yayından önce doldurulacaklar

- [ ] WhatsApp, Instagram ve TikTok hesapları (`assets/js/ayar.js`)
- [ ] KVKK aydınlatma metni (`kvkk.html`)
- [ ] Yayıncı figürünün tam çözünürlüklü görseli (`assets/img/yayinci.webp` şu an önizleme kalitesinde)
- [ ] Ajans onayı: "katılım ücretsiz", "aynı gün panel bilgisi" ve prim açıklaması

## Klasörler

```
assets/css/style.css   ortak stil (siyah zemin, gümüş/beyaz, canlı yayın kırmızısı)
assets/js/fx.js        arka plan ışıltıları
assets/js/site.js      ana sayfa: el videosu, yazılan mesaj, kaydırma geçişi
assets/js/ayar.js      WhatsApp, Instagram ve TikTok hesapları (yalnızca bu dosya doldurulur)
assets/js/amblem3d.js  amblem ve adım nesneleri (kaynağı: kaynak/3d.js)
assets/js/basvuru.js   başvuru formu: bilgileri kaydetmez, hazır WhatsApp mesajı açar
assets/js/data.js      demo veri ve hesaplamalar
assets/js/admin.js     admin paneli
assets/js/yayinci.js   yayıncı ekranı
assets/img/            logo dosyaları
```
