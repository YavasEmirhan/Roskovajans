/* Roskov ajans paneli — demo. Durum bellekte tutulur, sayfa yenilenince sıfırlanır. */
(function () {
  'use strict';
  var R = window.R, F = R.F, esc = R.esc, L = R.liste;
  var S = { tab: 'ozet', f: 'Tümü', q: '', sel: 1, paid: {}, done: {}, bas: {}, up: false, duy: [] };
  var NAV = [['ozet', 'Genel bakış'], ['yayincilar', 'Yayıncılar'], ['kazanc', 'Kazanç ve prim'], ['seviye', 'Seviye ve hedefler'], ['veri', 'Veri yükleme'], ['talepler', 'Talepler'], ['basvurular', 'Başvurular'], ['duyurular', 'Duyurular'], ['ekip', 'Ekip ve roller'], ['oyunlar', 'Oyunlar']];
  var BASLIK = { detay: 'Yayıncı detayı' };
  NAV.forEach(function (n) { BASLIK[n[0]] = n[1]; });
  var $ = function (id) { return document.getElementById(id); };
  var sum = function (k, arr) { return (arr || L).reduce(function (a, s) { return a + s[k]; }, 0); };
  var pill = function (d) { return '<span class="pill ' + R.pill[d] + '">' + d + '</span>'; };
  var bar = function (p) { return '<div class="bar" role="img" aria-label="%' + p + '"><i style="width:' + p + '%"></i></div>'; };
  var ad = function (s) { return '<button type="button" class="link" data-a="open" data-id="' + s.id + '">' + s.ad + '</button>'; };
  var kpi = function (k, v, n) { return '<div><p class="k">' + k + '</p><p class="v">' + v + '</p><p class="sm mut">' + n + '</p></div>'; };
  var tbl = function (heads, rows, min) { return '<div class="scroll" tabindex="0" role="region" aria-label="Tablo, yana kaydırılabilir"><table style="min-width:' + min + 'px"><thead><tr>' + heads.map(function (h) { return '<th scope="col">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>'; };
  var tr = function (cells) { return '<tr>' + cells.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; };
  var days = function (s) { return '<div class="days">' + s.gunler.map(function (g) { return '<span class="' + (g.dk >= 60 ? 'd2' : g.dk >= 30 ? 'd1' : '') + '" title="' + g.n + ' Kasım: ' + (g.dk ? g.dk + ' dk' : 'yayın yok') + '">' + g.n + '</span>'; }).join('') + '</div><p class="sm mut" style="margin-top:10px">Parlak: 60 dakika ve üzeri. Gri: 30–59 dakika, geçerli gün. Koyu: 30 dakikanın altı ya da yayın yok.</p>'; };

  var V = {};

  V.ozet = function () {
    var topE = sum('elmas'), aktif = L.filter(function (s) { return s.durum === 'Aktif'; }).length;
    var acan = L.filter(function (s) { return s.gun > 0; }).length, primli = L.filter(function (s) { return s.prim; });
    var risk = L.filter(function (s) { return s.durum === 'Riskli' || s.durum === 'Pasif'; }).length;
    var acik = R.talepler.filter(function (t) { return !S.done[t.id]; }).length;
    var yeniB = R.basvurular.filter(function (b) { return !S.bas[b.id]; }).length;
    var bek = primli.filter(function (s) { return !S.paid[s.id]; }).length;
    var dikkat = [
      [risk + ' yayıncı riskli ya da pasif durumda', 'yayincilar', 'Riskli'],
      [L.filter(function (s) { return s.pct < 50; }).length + ' yayıncı hedefinin yarısının altında', 'seviye'],
      [acik + ' açık yayıncı talebi var', 'talepler'], [yeniB + ' yeni başvuru bekliyor', 'basvurular'],
      [bek + ' prim ödemesi bekliyor', 'kazanc'], ['Son veri yüklemesi 3 gün önce yapıldı', 'veri']
    ];
    var top = L.slice().sort(function (a, b) { return b.elmas - a.elmas; }).slice(0, 5), max = top[0].elmas;
    return '<div class="serit">' +
      kpi('Toplam elmas', F(topE), 'Kasım, 27 gün') + kpi('Toplam yayın saati', F(sum('saat')) + ' sa', L.length + ' yayıncı') +
      kpi('Aktif yayıncı', aktif + ' / ' + L.length, '15+ geçerli gün') + kpi('Yayın açma oranı', '%' + Math.round(acan / L.length * 100), acan + ' yayıncı bu ay yayın açtı') +
      kpi('Yayıncı kazancı (yaklaşık)', R.usdF(sum('usd')), 'TikTok yayıncıya öder') + kpi('Ödenecek prim', R.tl(sum('prim')), primli.length + ' yayıncı hak etti') + '</div>' +
      '<div class="grid g-2"><div class="card"><h2 class="h">Bugün ilgilenmen gerekenler</h2>' + dikkat.map(function (d) {
        return '<div class="row item" style="padding:2px 0"><span>' + d[0] + '</span><button type="button" class="link" data-a="go" data-tab="' + d[1] + '"' + (d[2] ? ' data-f="' + d[2] + '"' : '') + ' aria-label="' + d[0] + ': aç">Aç</button></div>';
      }).join('') + '</div>' +
      '<div class="card"><h2 class="h">Son 6 ayın elması, milyon</h2><div class="chart">' + R.AY.map(function (a, i) {
        return '<div class="' + (i === 5 ? 'cur' : '') + '"><span class="sm mut">' + (topE * R.K[i] / 1e6).toFixed(2).replace('.', ',') + '</span><i style="height:' + Math.round(R.K[i] * 120) + 'px"></i><span class="sm" style="font-weight:600">' + a.slice(0, 3) + '</span></div>';
      }).join('') + '</div></div></div>' +
      '<div class="grid g-2"><div class="card"><h2 class="h">En çok elmas toplayan 5 yayıncı</h2>' + top.map(function (s) {
        return '<div style="display:grid;grid-template-columns:92px 1fr 72px;gap:10px;align-items:center">' + ad(s) + bar(Math.round(s.elmas / max * 100)) + '<span class="sm" style="text-align:right">' + F(s.elmas) + '</span></div>';
      }).join('') + '</div><div class="card"><h2 class="h">Menajer performansı</h2>' + tbl(['Menajer', 'Yayıncı', 'Aktif', 'Toplam elmas'], R.menajerler.map(function (m) {
        var g = L.filter(function (s) { return s.m === m; });
        return tr(['<strong>' + m + '</strong>', g.length, g.filter(function (s) { return s.durum === 'Aktif'; }).length, F(sum('elmas', g))]);
      }), 380) + '</div></div>';
  };

  function satirlar() {
    var q = S.q.toLocaleLowerCase('tr-TR');
    var fl = L.filter(function (s) { return (S.f === 'Tümü' || s.durum === S.f) && (!q || (s.ad + ' ' + s.k).toLocaleLowerCase('tr-TR').indexOf(q) >= 0); });
    return (fl.length ? tbl(['Yayıncı', 'Menajer', 'Elmas', 'Yaklaşık kazanç', 'Saat', 'Geçerli gün', 'Hedef', 'Seviye', 'Durum', 'Son yayın'], fl.map(function (s) {
      return tr([ad(s) + '<br><span class="sm mut">' + s.k + '</span>', s.m, F(s.elmas), R.usdF(s.usd), s.saat, s.gun + ' / ' + R.BUGUN,
        '<div style="display:flex;align-items:center;gap:8px;min-width:130px"><div style="flex:1">' + bar(s.pct) + '</div><span class="sm">%' + s.pct + '</span></div>', '<strong>' + s.l + '</strong>', pill(s.durum), s.son]);
    }), 1040) : '<p class="mut" style="padding:20px 0">Bu aramaya uyan yayıncı yok.</p>') +
      '<p class="sm mut" style="margin-top:12px" role="status">' + fl.length + ' yayıncı gösteriliyor · Durum kuralı: 15+ geçerli gün Aktif, 5–14 Riskli, 5\'ten az Pasif.</p>';
  }

  V.yayincilar = function () {
    return '<div class="card"><div style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;margin-bottom:14px">' +
      '<label class="f mut" style="flex:0 1 260px">Yayıncı ara<input class="in" id="q" type="search" value="' + esc(S.q) + '" placeholder="Ad ya da @kullanıcı"></label>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px">' + ['Tümü', 'Aktif', 'Riskli', 'Pasif', 'Yeni'].map(function (x) {
        var n = x === 'Tümü' ? L.length : L.filter(function (s) { return s.durum === x; }).length;
        return '<button type="button" class="btn chip" data-a="f" data-f="' + x + '" aria-pressed="' + (x === S.f) + '">' + x + ' · ' + n + '</button>';
      }).join('') + '</div></div><div id="rows">' + satirlar() + '</div></div>';
  };

  V.detay = function () {
    var d = L.filter(function (s) { return s.id === S.sel; })[0] || L[0];
    return '<div><button type="button" class="btn" data-a="go" data-tab="yayincilar">‹ Yayıncı listesi</button></div>' +
      '<div class="card row"><div><p class="isim">' + d.ad + '</p><p class="sm mut">' + d.k + ' · Menajer: ' + d.m + ' · Son yayın: ' + d.son + ' · Katılım: ' + d.katilim + '</p></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">' + pill(d.durum) + '<span class="rozet">Seviye ' + d.l + '</span><a class="btn" href="yayinci.html#y-' + d.id + '">Yayıncının ekranını gör</a></div></div>' +
      '<div class="serit">' + kpi('Bu ay elmas', F(d.elmas), 'Hedefe ulaşma: %' + d.pct) + kpi('Yaklaşık kazanç (TikTok)', R.usdF(d.usd), 'Tahmini, kesin değil') +
      kpi('Yayın saati', d.saat + ' sa', 'Prim şartı: ' + R.SART.saat + ' sa') + kpi('Geçerli gün', d.gun + ' / ' + R.BUGUN, 'Prim şartı: ' + R.SART.gun + ' gün') +
      kpi('Ajans primi', R.tl(d.prim), d.primNot) + kpi('Ajans içi sıra', d.sira + ' / ' + L.length, 'Elmasa göre') + '</div>' +
      '<div class="grid g-2"><div class="card"><h2 class="h">Kasım yayın takvimi</h2>' + days(d) + '</div>' +
      '<div class="card"><h2 class="h">Aylık geçmiş</h2>' + tbl(['Ay', 'Elmas', 'Saat', 'Gün', 'Seviye', 'Prim'], d.gecmis.map(function (g) {
        return tr(['<strong>' + g.ay + '</strong>', F(g.elmas), g.saat, g.gun, g.l, R.tl(g.prim)]);
      }), 420) + '</div></div>' +
      '<div class="grid g-2"><div class="card"><h2 class="h">Menajer notları</h2><p class="item">12 Kas · Akşam 21.00–23.00 arası yayın saati önerildi.</p><p class="item">3 Kas · Aylık hedef görüşmesi yapıldı.</p>' +
      '<label class="f mut" style="margin-top:12px">Yeni not<textarea class="in" rows="2"></textarea></label></div>' +
      '<div class="card"><h2 class="h">Hesap bilgileri</h2><p class="item">Ajansa katılım: ' + d.katilim + '</p><p class="item">Aylık elmas hedefi: ' + F(d.hedef) + '</p><p class="item">Kısıtlama kaydı (son 90 gün): ' + (d.id === 1 ? '1 · itiraz sürüyor' : 'Yok') + '</p><p class="item">Panel girişi: ' + (d.id === 12 ? 'Davet bağlantısı gönderildi' : 'Etkin') + '</p></div></div>';
  };

  V.kazanc = function () {
    var primli = L.filter(function (s) { return s.prim; }), top = sum('prim');
    var od = primli.filter(function (s) { return S.paid[s.id]; }), odT = sum('prim', od);
    return '<div class="serit">' + kpi('Yayıncıların yaklaşık TikTok kazancı', R.usdF(sum('usd')), 'TikTok doğrudan yayıncıya öder') +
      kpi('Bu ay toplam ajans primi', R.tl(top), 'Ajansın yayıncıya ödediği') + kpi('Ödenen', odT ? R.tl(odT) : '0 ₺', od.length + ' yayıncı') + kpi('Bekleyen', (top - odT) ? R.tl(top - odT) : '0 ₺', (primli.length - od.length) + ' yayıncı') + '</div>' +
      '<div class="card"><h2 class="h">Yayıncı bazında kazanç ve prim</h2>' + tbl(['Yayıncı', 'Elmas', 'Yaklaşık kazanç', 'Seviye', 'Prim', 'Not', 'Ödeme', 'İşlem'], L.map(function (s) {
        var p = S.paid[s.id];
        return tr([ad(s), F(s.elmas), R.usdF(s.usd), '<strong>' + s.l + '</strong>', '<strong>' + R.tl(s.prim) + '</strong>', '<span class="sm mut">' + s.primNot + '</span>',
          s.prim ? '<span class="pill ' + (p ? 'ok' : 'wr') + '">' + (p ? 'Ödendi' : 'Bekliyor') + '</span>' : '—',
          s.prim ? '<button type="button" class="btn" data-a="paid" data-id="' + s.id + '" aria-label="' + s.ad + ': ' + (p ? 'ödemeyi geri al' : 'ödendi işaretle') + '">' + (p ? 'Geri al' : 'Ödendi işaretle') + '</button>' : '']);
      }), 960) + '<p class="sm mut" style="margin-top:12px">Yaklaşık kazanç, 1 elmas ≈ 0,005 $ varsayımıyla hesaplanır; kesin tutar TikTok\'un yayıncıya gösterdiği tutardır.</p></div>';
  };

  V.seviye = function () {
    return '<div class="card"><h2 class="h">Seviye ve prim kuralları</h2>' + tbl(['Seviye', 'Aylık elmas eşiği', 'Ek şart', 'Prim', 'Yayıncı sayısı'], [1, 2, 3, 4, 5].map(function (l) {
      return tr(['<strong>Seviye ' + l + '</strong>', l === 1 ? '50.000 altı' : F(R.ESIK[l]) + ' ve üzeri', l === 1 ? '—' : R.SART.gun + ' geçerli gün ve ' + R.SART.saat + ' saat', R.tl(R.PRIM[l]), L.filter(function (s) { return s.l === l; }).length]);
    }), 600) + '<div style="margin-top:14px"><button type="button" class="btn" data-yakinda>Kuralları düzenle</button></div></div>' +
      '<div class="card"><h2 class="h">Bu ayın elmas hedefleri</h2>' + L.map(function (s) {
        return '<div class="hedef-satir" style="display:grid;grid-template-columns:minmax(84px,150px) 1fr minmax(124px,150px);gap:12px;align-items:center;padding:9px 0"><strong>' + s.ad + '</strong>' + bar(s.pct) + '<span class="sm" style="text-align:right">' + F(s.elmas) + ' / ' + F(s.hedef) + '</span></div>';
      }).join('') + '</div>';
  };

  V.veri = function () {
    return '<div class="card" style="border:2px dashed var(--edge2);text-align:center;padding:48px 20px"><h2 class="h">Backstage dosyasını yükle</h2><p class="mut" style="margin-bottom:16px">TikTok LIVE Backstage\'den indirdiğin Excel ya da CSV dosyasını seç. Sistem yayıncıları kullanıcı adına göre eşleştirir.</p>' +
      '<button type="button" class="btn btn-p" data-a="up">Dosya seç</button>' + (S.up ? '<p role="status" style="margin-top:18px;font-weight:600;color:var(--ok)">Demo önizleme: 13 satır okundu · 12 yayıncı eşleşti · 1 satır eşleşmedi (aşağıda)</p>' : '') + '</div>' +
      '<div class="grid g-2"><div class="card"><h2 class="h">Yükleme geçmişi</h2>' + tbl(['Tarih', 'Dönem', 'Satır'], [tr(['24 Kas 2026', 'Kasım (1–23)', 12]), tr(['17 Kas 2026', 'Kasım (1–16)', 12]), tr(['1 Kas 2026', 'Ekim (tam ay)', 11])], 300) + '</div>' +
      '<div class="card"><h2 class="h">Eşleşmeyen satırlar</h2><p style="margin-bottom:12px">Dosyada olup panelde kaydı olmayan yayıncılar burada listelenir.</p><div class="row"><span>@yeniyayinci.demo</span><button type="button" class="btn" data-yakinda>Yayıncı olarak ekle</button></div></div></div>';
  };

  V.talepler = function () {
    return '<div class="card"><h2 class="h">Yayıncı talepleri</h2>' + R.talepler.map(function (t) {
      var y = L[t.yid - 1], d = S.done[t.id];
      return '<div class="row item"><div style="flex:1 1 320px"><p><strong>' + t.tur + ' · ' + y.ad + '</strong></p><p class="sm mut">' + t.m + '</p><p class="sm mut">' + t.t + '</p></div><span class="pill ' + (d ? 'ok' : 'wr') + '">' + (d ? 'Çözüldü' : 'Açık') + '</span>' +
        '<button type="button" class="btn" data-a="done" data-id="' + t.id + '" aria-label="' + t.tur + ', ' + y.ad + ': ' + (d ? 'yeniden aç' : 'çözüldü işaretle') + '">' + (d ? 'Yeniden aç' : 'Çözüldü işaretle') + '</button></div>';
    }).join('') + '</div>';
  };

  V.basvurular = function () {
    return '<div class="card"><h2 class="h">Web sitesinden gelen başvurular</h2>' + R.basvurular.map(function (b) {
      var s = S.bas[b.id] || 'Yeni';
      return '<div class="row item"><div style="flex:1 1 300px"><p><strong>' + b.ad + ' · ' + b.k + '</strong></p><p class="sm mut">Takipçi: ' + b.takipci + ' · ' + b.t + '</p></div><span class="pill ' + (s === 'Yeni' ? 'nw' : s === 'Reddedildi' ? 'of' : 'ok') + '">' + s + '</span>' +
        '<div style="display:flex;gap:8px"><button type="button" class="btn btn-p" data-a="bas" data-id="' + b.id + '" data-v="Davet gönderildi" aria-label="' + b.ad + ': davet gönderildi işaretle">Davet gönderildi</button><button type="button" class="btn" data-a="bas" data-id="' + b.id + '" data-v="Reddedildi" aria-label="' + b.ad + ': reddet">Reddet</button></div></div>';
    }).join('') + '<p class="sm mut" style="margin-top:12px">Gerçek davet TikTok Backstage\'den gönderilir; bu ekran başvurunun takibini tutar.</p></div>';
  };

  V.duyurular = function () {
    return '<form class="card" data-form="duyuru"><h2 class="h">Yeni duyuru</h2><label class="f mut">Duyuru metni<textarea class="in" name="m" rows="3" required></textarea></label>' +
      '<div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:10px;align-items:center"><label class="yan">Kime <select class="in" name="kime"><option>Tüm yayıncılar</option>' + R.menajerler.map(function (m) { return '<option>' + m + ' ekibi</option>'; }).join('') + '</select></label><button type="submit" class="btn btn-p">Yayınla</button></div></form>' +
      '<div class="card"><h2 class="h">Yayınlanan duyurular</h2>' + S.duy.concat(R.duyurular).map(function (x) { return '<div class="item"><p>' + esc(x.m) + '</p><p class="sm mut">' + esc(x.t) + '</p></div>'; }).join('') + '</div>';
  };

  V.ekip = function () {
    return '<div class="card"><h2 class="h">Ekip ve roller</h2>' + tbl(['Kişi', 'Rol', 'Ne görür', 'Yayıncı'], [tr(['<strong>Ajans sahibi</strong>', 'Yönetici', 'Her şey: tüm yayıncılar, primler, ayarlar', L.length])].concat(R.menajerler.map(function (m) {
      return tr(['<strong>' + m + '</strong>', 'Menajer', 'Sadece kendi yayıncıları; prim tutarlarını görmez', L.filter(function (s) { return s.m === m; }).length]);
    })), 560) + '<div style="margin-top:14px"><button type="button" class="btn" data-yakinda>Ekip üyesi davet et</button></div></div>';
  };

  V.oyunlar = function () {
    return '<div class="card"><h2 class="h">Oyunlar sonraki aşamada</h2><p style="max-width:640px;margin-bottom:10px">Roskov yayıncılarına özel etkileşimli oyunlar bu bölümden yönetilecek: hangi yayıncının hangi oyunu açabileceği, yayıncıya özel oyun bağlantıları ve oyun başına kullanım.</p><p class="sm mut">Bu aşamada yalnızca yer ayrıldı.</p></div>';
  };

  function render(focus, sabit) {
    var cur = S.tab === 'detay' ? 'yayincilar' : S.tab;
    $('nav').innerHTML = NAV.map(function (n) { return '<button type="button" class="nav-b" data-a="go" data-tab="' + n[0] + '"' + (n[0] === cur ? ' aria-current="page"' : '') + '>' + n[1] + '</button>'; }).join('');
    $('baslik').textContent = BASLIK[S.tab];
    $('view').classList.toggle('sabit', !!sabit);
    $('view').innerHTML = V[S.tab]();
    var acik = document.querySelector('.nav-b[aria-current=page]'), t = $('nav');
    t.scrollLeft = acik.offsetLeft - t.offsetLeft - (t.clientWidth - acik.offsetWidth) / 2;
    document.title = BASLIK[S.tab] + ' | Roskov ajans paneli';
    if (focus) { var el = document.querySelector(focus); if (el) el.focus(); }
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b) return;
    var a = b.dataset.a, id = b.dataset.id, sel = null;
    if (a === 'go') { S.tab = b.dataset.tab; if (b.dataset.f) S.f = b.dataset.f; sel = '.nav-b[aria-current=page]'; window.scrollTo(0, 0); }
    else if (a === 'open') { S.sel = +id; S.tab = 'detay'; sel = '[data-a=go][data-tab=yayincilar].btn'; window.scrollTo(0, 0); }
    else if (a === 'f') { S.f = b.dataset.f; sel = '[data-a=f][data-f="' + S.f + '"]'; }
    else if (a === 'paid') { S.paid[id] = !S.paid[id]; sel = '[data-a=paid][data-id="' + id + '"]'; }
    else if (a === 'done') { S.done[id] = !S.done[id]; sel = '[data-a=done][data-id="' + id + '"]'; }
    else if (a === 'bas') { S.bas[id] = b.dataset.v; sel = '[data-a=bas][data-id="' + id + '"]'; }
    else if (a === 'up') { S.up = true; sel = '[data-a=up]'; }
    render(sel, a !== 'go' && a !== 'open');
  });
  document.addEventListener('input', function (e) {
    if (e.target.id === 'q') { S.q = e.target.value; $('rows').innerHTML = satirlar(); }
  });
  document.addEventListener('submit', function (e) {
    e.preventDefault();
    if (e.target.dataset.form === 'duyuru') {
      var m = e.target.elements.m.value.trim(); if (!m) return;
      S.duy.unshift({ m: m, t: 'Az önce · ' + e.target.elements.kime.value });
      render('[data-form=duyuru] textarea', true);
    }
  });

  /* Bağlantısı henüz kurulmamış işlemler sessiz kalmaz */
  var haber = $('haber'), saat;
  function yakinda() {
    haber.textContent = 'Demo: bu işlem, panel gerçek verilere bağlanınca çalışacak.';
    haber.classList.add('on'); clearTimeout(saat); saat = setTimeout(function () { haber.classList.remove('on'); }, 2800);
  }
  document.addEventListener('click', function (e) { if (e.target.closest('button[data-yakinda]')) yakinda(); });
  document.addEventListener('change', function (e) { if (e.target.matches('select[data-yakinda]')) { e.target.selectedIndex = 0; yakinda(); } });
  render();
})();
