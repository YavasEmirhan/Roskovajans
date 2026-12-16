/* Roskov — tanıtım sitesi: giriş ekranı, daktilo, el sahnesi, prim hesaplayıcı, başvuru formu */
(function () {
  'use strict';
  var R = window.R, d = document, kok = d.documentElement;
  var $ = function (id) { return d.getElementById(id); };
  var azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Ses: daktilo tuşu, dosyasız ---------- */
  var ses = { acik: false, ctx: null, gurultu: null };
  function sesHazirla() {
    if (ses.ctx) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ses.ctx = new AC();
    var n = Math.floor(ses.ctx.sampleRate * 0.05), b = ses.ctx.createBuffer(1, n, ses.ctx.sampleRate), v = b.getChannelData(0);
    for (var i = 0; i < n; i++) v[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    ses.gurultu = b;
  }
  function tus(tur) {
    if (!ses.acik || !ses.ctx) return;
    var c = ses.ctx, t = c.currentTime, k = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    k.buffer = ses.gurultu;
    k.playbackRate.value = (tur === 'satir' ? 0.45 : 0.9) + Math.random() * 0.25;
    f.type = 'bandpass'; f.frequency.value = tur === 'satir' ? 520 : 2300 + Math.random() * 700; f.Q.value = 0.9;
    g.gain.value = tur === 'satir' ? 0.11 : tur === 'bosluk' ? 0.025 : 0.06;
    k.connect(f); f.connect(g); g.connect(c.destination); k.start(t);
    if (tur !== 'bosluk') {
      var o = c.createOscillator(), og = c.createGain();
      o.frequency.value = tur === 'satir' ? 95 : 150;
      og.gain.setValueAtTime(tur === 'satir' ? 0.07 : 0.03, t);
      og.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
      o.connect(og); og.connect(c.destination); o.start(t); o.stop(t + 0.05);
    }
  }
  var sesDugme = $('ses');
  function sesAyarla(acik) {
    if (acik) { sesHazirla(); if (ses.ctx && ses.ctx.state === 'suspended') ses.ctx.resume(); }
    ses.acik = !!(acik && ses.ctx);
    sesDugme.setAttribute('aria-pressed', ses.acik ? 'true' : 'false');
  }
  sesDugme.addEventListener('click', function () { sesAyarla(!ses.acik); if (ses.acik) tus(); });

  /* ---------- Daktilo ---------- */
  var hero = $('ust'), satirlar = [].slice.call(hero.querySelectorAll('[data-yaz]')), yaziBitti = false, zamanlayici = 0;
  satirlar.forEach(function (el) {
    var m = el.textContent;
    el.textContent = '';
    var sr = d.createElement('span'); sr.className = 'sr'; sr.textContent = m;
    var gor = d.createElement('span'); gor.className = 'gor'; gor.setAttribute('aria-hidden', 'true');
    var kal = d.createElement('span'); kal.className = 'gizli'; kal.setAttribute('aria-hidden', 'true'); kal.textContent = m;
    el.appendChild(sr); el.appendChild(gor); el.appendChild(kal);
    el._m = m; el._gor = gor; el._kal = kal;
  });
  function satirYaz(el, n) { el._gor.textContent = el._m.slice(0, n); el._kal.textContent = el._m.slice(n); }
  function yaziyiBitir() {
    if (yaziBitti) return;
    yaziBitti = true; clearTimeout(zamanlayici);
    satirlar.forEach(function (el) { satirYaz(el, el._m.length); el._gor.classList.remove('imlec'); });
    hero.classList.add('bitti');
  }
  function yaz() {
    var si = 0, ci = 0;
    (function adim() {
      if (yaziBitti) return;
      var el = satirlar[si];
      if (!el) { yaziyiBitir(); return; }
      el._gor.classList.add('imlec');
      if (ci < el._m.length) {
        ci++; satirYaz(el, ci);
        var h = el._m.charAt(ci - 1), hiz = +el.getAttribute('data-hiz') || 34;
        tus(h === ' ' ? 'bosluk' : undefined);
        zamanlayici = setTimeout(adim, hiz * (0.6 + Math.random() * 0.9) + (/[.,]/.test(h) ? 170 : 0));
      } else {
        el._gor.classList.remove('imlec'); tus('satir'); si++; ci = 0;
        zamanlayici = setTimeout(adim, 300);
      }
    })();
  }

  /* ---------- El videosu ve 3D amblem ---------- */
  var video = $('el'), kare = $('kare'), amblemBasladi = false, amblemKod = 0, amblemBekliyor = false;
  function amblemYedek() { $('amb').hidden = true; $('amb-yedek').hidden = false; }
  function amblemCiz() {
    if (amblemKod < 0) { amblemYedek(); return; }
    try { window.RoskovAmblem($('amb'), { mod: 'suzul', cikis: true, halka: false, boy: 0.86 }); }
    catch (e) { amblemYedek(); }
  }
  function amblemBaslat() {
    if (amblemBasladi) return;
    amblemBasladi = true;
    kare.classList.add('sal');
    if (amblemKod) amblemCiz(); else amblemBekliyor = true;
  }
  function amblemKodunuYukle() {
    var s = d.createElement('script');
    s.src = 'assets/js/amblem3d.js';
    s.onload = function () { amblemKod = 1; if (amblemBekliyor) amblemCiz(); };
    s.onerror = function () { amblemKod = -1; if (amblemBekliyor) amblemCiz(); };
    d.head.appendChild(s);
  }
  function elYedek() { video.hidden = true; $('el-yedek').hidden = false; amblemBaslat(); }
  video.addEventListener('ended', amblemBaslat);
  video.addEventListener('error', elYedek, true);

  /* ---------- Açılış ---------- */
  var basladi = false;
  function basla(sesli, hizli) {
    if (basladi) return;
    basladi = true;
    kok.classList.remove('kapi');
    try { sessionStorage.setItem('rk-giris', '1'); } catch (e) {}
    sesAyarla(sesli);
    amblemKodunuYukle();
    if (azHareket) { yaziyiBitir(); elYedek(); return; }
    if (hizli) yaziyiBitir(); else {
      yaz();
      // sahne oynarken ilk dokunuş yazıyı tamamlar
      setTimeout(function () {
        ['pointerdown', 'keydown', 'wheel'].forEach(function (o) {
          window.addEventListener(o, yaziyiBitir, { once: true, passive: true });
        });
      }, 300);
    }
    setTimeout(function () {
      var p = video.play();
      if (p && p.catch) p.catch(elYedek);
    }, hizli ? 200 : 700);
  }
  if (kok.classList.contains('kapi')) {
    var sesli = $('kapi-sesli'), sessiz = $('kapi-sessiz');
    sesli.addEventListener('click', function () { basla(true); });
    sessiz.addEventListener('click', function () { basla(false); });
    $('kapi').addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      if (e.shiftKey && d.activeElement === sesli) { e.preventDefault(); sessiz.focus(); }
      else if (!e.shiftKey && d.activeElement === sessiz) { e.preventDefault(); sesli.focus(); }
    });
    sesli.focus();
  } else {
    basla(false, true);
  }

  if (!R) return;

  /* ---------- Prim hesaplayıcı ---------- */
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
    $('r-not').textContent = not;
  }
  [elmas, gun, saat].forEach(function (el) { el.addEventListener('input', hesap); });
  hesap();

  /* ---------- İletişim ---------- */
  $('i-wa').textContent = R.iletisim.wa;
  $('i-wa2').textContent = R.iletisim.wa;
  $('i-mail').textContent = R.iletisim.mail;

  /* ---------- Başvuru formu ---------- */
  var form = $('basvuru-form');
  var kural = {
    'f-ad': function (el) { return el.value.trim().length >= 3; },
    'f-k': function (el) { return /^@?[\w.]{2,24}$/.test(el.value.trim()); },
    'f-tel': function (el) { var n = el.value.replace(/\D/g, ''); return n.length === 10 || n.length === 11; },
    'f-kat': function (el) { return !!el.value; },
    'f-mus': function (el) { return !!el.value; },
    'f-izin': function (el) { return el.checked; }
  };
  var alanlar = Object.keys(kural);
  function kontrol(id) {
    var el = $(id), ok = kural[id](el);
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
    alanlar.forEach(function (id) { if (!kontrol(id) && !ilk) ilk = $(id); });
    if (ilk) { ilk.focus(); return; }
    form.hidden = true;
    var ok = $('basvuru-ok');
    ok.hidden = false;
    ok.focus();
  });
})();
