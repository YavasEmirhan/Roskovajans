/* Roskov Media Ajans — DEMO VERİ. Buradaki tüm kişiler, sayılar ve kurallar örnektir.
   Gerçek sistemde bu dosyanın yerini veritabanı ve Backstage verisi alacak. */
(function () {
  'use strict';
  var F = function (n) { return n.toLocaleString('tr-TR'); };
  var PRIM = [0, 0, 1500, 4000, 9000, 20000];          // seviye başına aylık prim (₺)
  var ESIK = [0, 0, 50000, 150000, 300000, 600000];     // seviye elmas eşikleri
  var SART = { gun: 15, saat: 40 };                     // prim için asgari şart
  var BUGUN = 27;                                       // demo tarihi: 27 Kasım 2026
  var AY = ['Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım'];
  var K = [0.62, 0.7, 0.78, 0.85, 0.93, 1];
  var GUNAD = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  var lv = function (e) { return e >= 600000 ? 5 : e >= 300000 ? 4 : e >= 150000 ? 3 : e >= 50000 ? 2 : 1; };

  // id, ad, kullanıcı adı, menajer, bu ayki elmas, elmas hedefi, yayın yoğunluğu (0-27), yeni mi, katılım
  var RAW = [
    [1, 'Deniz K.', '@denizk.demo', 'Selin', 412000, 400000, 25, 0, 'Mart 2026'],
    [2, 'Arda Y.', '@arday.demo', 'Selin', 655000, 600000, 27, 0, 'Ocak 2026'],
    [3, 'Elif S.', '@elifs.demo', 'Mert', 188000, 200000, 20, 0, 'Nisan 2026'],
    [4, 'Baran T.', '@barant.demo', 'Mert', 92000, 100000, 17, 0, 'Haziran 2026'],
    [5, 'Zeynep A.', '@zeynepa.demo', 'Selin', 310000, 300000, 23, 0, 'Şubat 2026'],
    [6, 'Kaan D.', '@kaand.demo', 'Mert', 41000, 80000, 9, 0, 'Temmuz 2026'],
    [7, 'Melis Ö.', '@meliso.demo', 'Ece', 143000, 150000, 19, 0, 'Mayıs 2026'],
    [8, 'Emre C.', '@emrec.demo', 'Ece', 12000, 50000, 3, 0, 'Ağustos 2026'],
    [9, 'İpek N.', '@ipekn.demo', 'Ece', 76000, 80000, 14, 0, 'Haziran 2026'],
    [10, 'Onur B.', '@onurb.demo', 'Selin', 228000, 250000, 21, 0, 'Mart 2026'],
    [11, 'Sude G.', '@sudeg.demo', 'Mert', 18000, 30000, 6, 1, 'Kasım 2026'],
    [12, 'Tolga R.', '@tolgar.demo', 'Ece', 0, 30000, 0, 1, 'Kasım 2026']
  ];

  function kur(r) {
    var id = r[0], elmas = r[4], hedef = r[5], yog = r[6];
    var gunler = [], topDk = 0, gun = 0, son = 0;
    for (var i = 0; i < BUGUN; i++) {
      var on = (i * 37 + id * 11) % 30 < yog;
      var v = (id * 7 + i * 13) % 10, dk = !on ? 0 : v === 0 ? 20 : 40 + v * 24;
      gunler.push({ n: i + 1, dk: dk });
      topDk += dk; if (dk >= 30) gun++; if (dk) son = i + 1;
    }
    gunler.forEach(function (g) { g.elmas = topDk ? Math.round(elmas * g.dk / topDk / 100) * 100 : 0; });
    var saat = Math.round(topDk / 60), l = lv(elmas);
    var durum = r[7] ? 'Yeni' : gun >= 15 ? 'Aktif' : gun >= 5 ? 'Riskli' : 'Pasif';
    var sart = gun >= SART.gun && saat >= SART.saat;
    var prim = sart ? PRIM[l] : 0;
    return {
      id: id, ad: r[1], k: r[2], m: r[3], elmas: elmas, hedef: hedef, saat: saat, gun: gun, l: l, durum: durum,
      yeni: !!r[7], katilim: r[8], gunler: gunler, sart: sart, prim: prim,
      usd: Math.round(elmas * 0.005), pct: Math.min(100, Math.round(elmas / hedef * 100)),
      son: !son ? 'Henüz yok' : son === BUGUN ? 'Bugün' : son === BUGUN - 1 ? 'Dün' : (BUGUN - son) + ' gün önce',
      primNot: sart ? (prim ? 'Şartlar tamam' : 'L1 için prim yok') : 'Şart sağlanmadı (' + SART.gun + ' gün, ' + SART.saat + ' sa)',
      gecmis: AY.map(function (a, i) {
        var e = Math.round(elmas * K[i] / 1000) * 1000;
        return { ay: a, elmas: e, saat: Math.round(saat * K[i]), gun: Math.round(gun * K[i]), l: lv(e), prim: i === 5 ? prim : (Math.round(gun * K[i]) >= SART.gun ? PRIM[lv(e)] : 0) };
      }).reverse()
    };
  }

  var liste = RAW.map(kur);
  var sirali = liste.slice().sort(function (a, b) { return b.elmas - a.elmas; });
  liste.forEach(function (s) { s.sira = sirali.indexOf(s) + 1; });

  window.R = {
    F: F, PRIM: PRIM, ESIK: ESIK, SART: SART, AY: AY, K: K, BUGUN: BUGUN, lv: lv, liste: liste,
    usdF: function (n) { return '≈ $' + F(n); },
    tl: function (n) { return n ? F(n) + ' ₺' : '—'; },
    gunAd: function (n) { return n + ' Kas ' + GUNAD[new Date(2026, 10, n).getDay()]; },
    sure: function (dk) { var h = Math.floor(dk / 60), m = dk % 60; return (h ? h + ' sa ' : '') + (m ? m + ' dk' : '') || '—'; },
    pill: { Aktif: 'ok', Riskli: 'wr', Pasif: 'of', Yeni: 'nw' },
    esc: function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); },
    duyurular: [
      { m: 'Aralık hedefleri 1 Aralık günü panelde açıklanacak.', t: '25 Kas · Tüm yayıncılar' },
      { m: 'Hediye istemek TikTok kurallarına aykırıdır; yayınlarda dikkat edelim.', t: '18 Kas · Tüm yayıncılar' },
      { m: 'Kasım primleri Aralık ayının ilk haftasında ödenecektir.', t: '2 Kas · Tüm yayıncılar' }
    ],
    talepler: [
      { id: 't1', yid: 1, tur: 'Ban itirazı', m: 'Yayınım 3. dakikada kısıtlandı, itiraz açılmasını istiyorum.', t: '26 Kas' },
      { id: 't2', yid: 6, tur: 'Destek', m: 'Bilgisayardan yayın için yayın anahtarı alabilir miyim?', t: '25 Kas' },
      { id: 't3', yid: 9, tur: 'Hedef değişikliği', m: 'Bu ay sınavlarım var, hedefimi düşürebilir miyiz?', t: '24 Kas' },
      { id: 't4', yid: 8, tur: 'Ayrılma talebi', m: 'Ajanstan ayrılmak istiyorum.', t: '22 Kas' }
    ],
    basvurular: [
      { id: 'b1', ad: 'Demo Başvuran 1', k: '@basvuran1.demo', takipci: '10.000 – 50.000', t: '27 Kas' },
      { id: 'b2', ad: 'Demo Başvuran 2', k: '@basvuran2.demo', takipci: '1.000 – 10.000', t: '26 Kas' },
      { id: 'b3', ad: 'Demo Başvuran 3', k: '@basvuran3.demo', takipci: '1.000 altı', t: '23 Kas' }
    ],
    menajerler: ['Selin', 'Mert', 'Ece'],
    iletisim: { wa: '0 (500) 000 00 00', mail: 'iletisim@roskov.example' }
  };
})();
