/* Roskov — tanıtım sitesi: örnek panel, prim hesaplayıcı, başvuru formu */
(function () {
  'use strict';
  var R = window.R, $ = function (id) { return document.getElementById(id); };
  if (!R) return;

  /* Örnek panel: demo verideki 1 numaralı yayıncı */
  var y = R.liste[0];
  $('p-elmas').textContent = R.F(y.elmas);
  $('p-saat').textContent = y.saat + ' sa';
  $('p-gun').textContent = y.gun + ' gün';
  $('p-prim').textContent = y.prim ? R.F(y.prim) + ' ₺' : 'Şart bekleniyor';
  $('p-bar').style.width = y.pct + '%';
  $('p-hedef').textContent = 'L' + y.l + ' seviyesi, hedefin %' + y.pct + '’i tamam';
  $('p-cal').innerHTML = y.gunler.map(function (g) {
    return '<i class="' + (g.dk >= 120 ? 'b' : g.dk >= 30 ? 'a' : '') + '"></i>';
  }).join('');

  /* Prim hesaplayıcı */
  var elmas = $('c-elmas'), gun = $('c-gun'), saat = $('c-saat');
  var rungs = $('r-rungs').children;
  function hesap() {
    var e = +elmas.value, g = +gun.value, s = +saat.value, l = R.lv(e);
    $('o-elmas').textContent = R.F(e);
    $('o-gun').textContent = g;
    $('o-saat').textContent = s;
    $('r-lv').textContent = 'L' + l;
    for (var i = 0; i < rungs.length; i++) rungs[i].className = i < l ? 'on' : '';
    var eksik = [];
    if (g < R.SART.gun) eksik.push((R.SART.gun - g) + ' geçerli gün');
    if (s < R.SART.saat) eksik.push((R.SART.saat - s) + ' saat');
    var prim = R.PRIM[l], not;
    if (!prim) {
      $('r-prim').textContent = 'Prim L2 ile başlar';
      not = 'L2 için ' + R.F(R.ESIK[2] - e) + ' elmas daha gerekiyor.';
    } else if (eksik.length) {
      $('r-prim').textContent = R.F(prim) + ' ₺ seni bekliyor';
      not = 'Almak için ' + eksik.join(' ve ') + ' daha gerekiyor.';
    } else {
      $('r-prim').textContent = R.F(prim) + ' ₺ prim';
      not = l < 5 ? 'Şartların tamam. L' + (l + 1) + ' için ' + R.F(R.ESIK[l + 1] - e) + ' elmas daha.' : 'Şartların tamam. En üst seviyedesin.';
    }
    $('r-not').textContent = not + ' Şart: ayda en az ' + R.SART.gun + ' geçerli gün ve ' + R.SART.saat + ' saat.';
  }
  [elmas, gun, saat].forEach(function (el) { el.addEventListener('input', hesap); });
  hesap();

  /* İletişim */
  $('i-wa').textContent = R.iletisim.wa;
  $('i-mail').textContent = R.iletisim.mail;

  /* Başvuru formu */
  var form = $('basvuru-form');
  var kural = {
    'f-ad': function (v) { return v.trim().length >= 3; },
    'f-k': function (v) { return /^@?[\w.]{2,24}$/.test(v.trim()); },
    'f-tel': function (v) { var d = v.replace(/\D/g, ''); return d.length === 10 || d.length === 11; }
  };
  function kontrol(id) {
    var el = $(id), ok = id === 'f-izin' ? el.checked : kural[id](el.value);
    $('e-' + id.slice(2)).hidden = ok;
    if (id !== 'f-izin') el.setAttribute('aria-invalid', ok ? 'false' : 'true');
    return ok;
  }
  ['f-ad', 'f-k', 'f-tel'].forEach(function (id) {
    $(id).addEventListener('blur', function () { if ($(id).value) kontrol(id); });
  });
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var ilk = null;
    ['f-ad', 'f-k', 'f-tel', 'f-izin'].forEach(function (id) { if (!kontrol(id) && !ilk) ilk = $(id); });
    if (ilk) { ilk.focus(); return; }
    form.hidden = true;
    var ok = $('basvuru-ok');
    ok.hidden = false;
    ok.focus();
  });
})();
