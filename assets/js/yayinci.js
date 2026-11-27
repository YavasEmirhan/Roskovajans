/* Roskov yayıncı paneli — demo. Adresteki #y-3 gibi bir ek, gösterilecek demo yayıncıyı seçer. */
(function () {
  'use strict';
  var R = window.R, F = R.F, esc = R.esc, L = R.liste;
  var S = { tab: 'ozet', mine: {} };
  var NAV = [['ozet', 'Özet'], ['kazanc', 'Kazanç'], ['hedef', 'Hedefler'], ['yayin', 'Yayınlarım'], ['duyuru', 'Duyurular'], ['destek', 'Destek'], ['oyun', 'Oyunlar']];
  var $ = function (id) { return document.getElementById(id); };
  var me = function () { var m = /^#y-(\d+)$/.exec(location.hash), id = m ? +m[1] : 1; return L[id - 1] || L[0]; };
  var bar = function (p) { p = Math.min(100, p); return '<div class="bar" style="height:10px" role="img" aria-label="%' + p + '"><i style="width:' + p + '%"></i></div>'; };
  var kpi = function (k, v, n) { return '<div class="card"><p class="k">' + k + '</p><p class="v">' + v + '</p><p class="sm mut">' + n + '</p></div>'; };
  var tbl = function (heads, rows, min) { return '<div class="scroll"><table style="min-width:' + min + 'px"><thead><tr>' + heads.map(function (h) { return '<th scope="col">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (c) { return '<tr>' + c.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; };
  var hedefSatir = function (ad, v, h) { return '<p class="sm mut" style="margin:12px 0 4px">' + ad + ' · ' + F(v) + ' / ' + F(h) + '</p>' + bar(Math.round(v / h * 100)); };

  var V = {};

  V.ozet = function (d) {
    var next = d.l < 5 ? R.ESIK[d.l + 1] : 0, kalan = next - d.elmas;
    return '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr))">' +
      kpi('Bu ay elmas', F(d.elmas), 'Hedef: ' + F(d.hedef) + ' · %' + d.pct) + kpi('Yaklaşık TikTok kazancı', R.usdF(d.usd), 'Tahmini; kesin tutar TikTok bakiyende') +
      kpi('Yayın saati', d.saat + ' sa', 'Prim şartı ' + R.SART.saat + ' sa · ' + (d.saat >= R.SART.saat ? 'tamam' : (R.SART.saat - d.saat) + ' sa kaldı')) +
      kpi('Geçerli gün', d.gun + ' / ' + R.BUGUN, 'Prim şartı ' + R.SART.gun + ' gün · ' + (d.gun >= R.SART.gun ? 'tamam' : (R.SART.gun - d.gun) + ' gün kaldı')) +
      kpi('Ajans primi (tahmini)', d.prim ? R.tl(d.prim) : '0 ₺', d.sart ? 'L' + d.l + ' · ay sonunda kesinleşir' : 'Önce gün ve saat şartı') + '</div>' +
      '<div class="grid g-2"><div class="card">' + (next
        ? '<h2 class="h">Bir sonraki seviye: L' + (d.l + 1) + '</h2><p style="margin-bottom:8px">' + F(next) + ' elmas için <strong>' + F(kalan) + ' elmas</strong> kaldı. L' + (d.l + 1) + ' primi: ' + R.tl(R.PRIM[d.l + 1]) + '</p>' + bar(Math.round(d.elmas / next * 100)) + '<p class="sm mut" style="margin-top:8px">' + F(d.elmas) + ' / ' + F(next) + '</p>'
        : '<h2 class="h">En üst seviyedesin: L5</h2><p>Bu ay 600.000 elmas eşiğini geçtin.</p>') +
      '<h2 class="h" style="margin-top:22px;margin-bottom:0">Bu ayki hedeflerin</h2>' + hedefSatir('Elmas', d.elmas, d.hedef) + hedefSatir('Yayın saati', d.saat, 60) + hedefSatir('Geçerli gün', d.gun, 20) + '</div>' +
      '<div class="card"><h2 class="h">Kasım yayın takvimin</h2><div class="days">' + d.gunler.map(function (g) { return '<span class="' + (g.dk >= 60 ? 'd2' : g.dk >= 30 ? 'd1' : '') + '" title="' + g.n + ' Kasım: ' + (g.dk ? g.dk + ' dk' : 'yayın yok') + '">' + g.n + '</span>'; }).join('') + '</div>' +
      '<p class="sm mut" style="margin-top:10px">Beyaz: 60 dk ve üzeri · Gri: 30–59 dk (geçerli gün) · Koyu: 30 dk altı ya da yayın yok</p><p style="margin-top:16px">Ajans içi sıralaman: <strong>' + d.sira + ' / ' + L.length + '</strong></p></div></div>' +
      '<div class="card row"><div style="flex:1 1 320px"><h2 class="h" style="margin-bottom:4px">Son duyuru</h2><p>' + R.duyurular[0].m + '</p></div><button type="button" class="btn" data-tab="duyuru">Tüm duyurular</button></div>';
  };

  V.kazanc = function (d) {
    return '<div class="card"><h2 class="h">Aylık kazanç dökümü</h2>' + tbl(['Ay', 'Elmas', 'Yaklaşık TikTok kazancı', 'Seviye', 'Ajans primi', 'Prim durumu'], d.gecmis.map(function (g, i) {
      return ['<strong>' + g.ay + '</strong>', F(g.elmas), R.usdF(Math.round(g.elmas * 0.005)), 'L' + g.l, '<strong>' + R.tl(g.prim) + '</strong>', g.prim ? '<span class="pill ' + (i ? 'ok' : 'wr') + '">' + (i ? 'Ödendi' : 'Ay sonunda') + '</span>' : '—'];
    }), 640) + '</div><div class="grid g-2"><div class="card"><h2 class="h">TikTok kazancın</h2><p class="mut">Hediyelerden gelen elmas kazancını TikTok doğrudan sana öder; ajans bu paraya dokunmaz. Buradaki dolar tutarı 1 elmas ≈ 0,005 $ varsayımıyla hesaplanan bir tahmindir. Kesin tutar TikTok uygulamasındaki bakiye ekranındadır.</p></div>' +
      '<div class="card"><h2 class="h">Ajans primin</h2><p class="mut">Prim, ay sonunda ulaştığın seviyeye göre Roskov tarafından ödenir. Şart: en az ' + R.SART.gun + ' geçerli gün ve ' + R.SART.saat + ' saat yayın. Primler takip eden ayın ilk haftasında ödenir.</p></div></div>';
  };

  V.hedef = function (d) {
    return '<div class="card"><h2 class="h">Seviye merdiveni</h2>' + [5, 4, 3, 2, 1].map(function (l) {
      var on = l === d.l, esik = l === 5 ? '600.000 elmas ve üzeri' : l === 1 ? '50.000 elmasın altı' : F(R.ESIK[l]) + ' – ' + F(R.ESIK[l + 1] - 1) + ' elmas';
      return '<div class="lvl' + (on ? ' on' : '') + '"><div><p class="disp" style="font-size:18px">L' + l + '</p><p class="sm">' + esik + '</p></div><div style="text-align:right"><p><strong>' + (R.PRIM[l] ? 'Prim: ' + R.tl(R.PRIM[l]) : 'Prim yok') + '</strong></p><p class="sm">' + (on ? 'Şu an buradasın' : l === d.l + 1 ? F(R.ESIK[l] - d.elmas) + ' elmas kaldı' : '') + '</p></div></div>';
    }).join('') + '<p class="sm mut">Tüm seviyelerde prim için şart: ' + R.SART.gun + ' geçerli gün ve ' + R.SART.saat + ' saat yayın. Geçerli gün, en az 30 dakika yayın yaptığın gündür.</p></div>';
  };

  V.yayin = function (d) {
    var son = d.gunler.filter(function (g) { return g.dk; }).reverse().slice(0, 10);
    return '<div class="card"><h2 class="h">Son yayınların</h2>' + (son.length ? tbl(['Tarih', 'Süre', 'Elmas', 'Geçerli gün'], son.map(function (g) {
      return ['<strong>' + R.gunAd(g.n) + '</strong>', R.sure(g.dk), F(g.elmas), g.dk >= 30 ? 'Sayıldı' : 'Sayılmadı (30 dk altı)'];
    }), 480) : '<p class="mut">Bu ay henüz yayın yok. İlk yayınından sonra burada görünecek.</p>') + '</div>';
  };

  V.duyuru = function () {
    return '<div class="card"><h2 class="h">Ajans duyuruları</h2>' + R.duyurular.map(function (x) { return '<div class="item"><p>' + x.m + '</p><p class="sm mut">' + x.t.split(' · ')[0] + '</p></div>'; }).join('') + '</div>';
  };

  V.destek = function (d) {
    var base = R.talepler.filter(function (t) { return t.yid === d.id; }).map(function (t) { return { tur: t.tur, m: t.m, t: t.t, d: 'Açık' }; });
    var all = (S.mine[d.id] || []).concat(base);
    return '<div class="grid g-2"><form class="card" id="talep" style="display:flex;flex-direction:column;gap:12px"><h2 class="h" style="margin:0">Yeni talep</h2>' +
      '<label class="f">Konu<select class="in" name="tur"><option>Ban itirazı</option><option>Destek</option><option>Hedef değişikliği</option><option>Ayrılma talebi</option></select></label>' +
      '<label class="f">Mesajın<textarea class="in" name="m" rows="4" required></textarea></label><div><button type="submit" class="btn btn-p">Talebi gönder</button></div></form>' +
      '<div class="card"><h2 class="h">Taleplerim</h2>' + (all.length ? all.map(function (t) {
        return '<div class="item row" style="align-items:flex-start"><div style="flex:1 1 200px"><p><strong>' + esc(t.tur) + '</strong></p><p class="sm mut">' + esc(t.m) + '</p><p class="sm mut">' + esc(t.t) + '</p></div><span class="pill wr">' + t.d + '</span></div>';
      }).join('') : '<p class="mut">Açık talebin yok.</p>') + '<p class="sm mut" style="margin-top:12px">Menajerin ' + d.m + ' · WhatsApp: ' + R.iletisim.wa + '</p></div></div>';
  };

  V.oyun = function () {
    return '<div class="card"><h2 class="h">Oyunlar · yakında</h2><p style="max-width:620px;margin-bottom:10px">İzleyicilerinin yorum ve hediyeyle katıldığı, Roskov yayıncılarına özel etkileşimli oyunlar burada listelenecek. Her oyun için sana özel bir bağlantı olacak; bağlantıyı TikTok LIVE Studio\'ya ekleyip yayında kullanacaksın.</p><p class="sm mut">Bu bölüm sonraki aşamada açılacak.</p></div>';
  };

  function render(focus) {
    var d = me();
    $('selam').textContent = 'Merhaba ' + d.ad.split(' ')[0];
    $('alt').textContent = d.k + ' · Menajerin: ' + d.m + ' · Kasım 2026';
    $('seviye').textContent = 'Seviye L' + d.l;
    $('kim').value = d.id;
    $('tabs').innerHTML = NAV.map(function (n) { return '<button type="button" class="tab-b" data-tab="' + n[0] + '"' + (n[0] === S.tab ? ' aria-current="page"' : '') + '>' + n[1] + '</button>'; }).join('');
    $('view').innerHTML = V[S.tab](d);
    if (focus) { var el = document.querySelector(focus); if (el) el.focus(); }
  }

  $('kim').innerHTML = L.map(function (s) { return '<option value="' + s.id + '">' + s.ad + '</option>'; }).join('');
  $('kim').addEventListener('change', function (e) { location.hash = 'y-' + e.target.value; });
  window.addEventListener('hashchange', function () { render(); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-tab]'); if (!b) return;
    S.tab = b.dataset.tab; render('.tab-b[aria-current=page]');
  });
  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'talep') return;
    e.preventDefault();
    var d = me(), m = e.target.elements.m.value.trim(); if (!m) return;
    (S.mine[d.id] = S.mine[d.id] || []).unshift({ tur: e.target.elements.tur.value, m: m, t: 'Az önce', d: 'Açık' });
    render('#talep textarea');
  });
  render();
})();
