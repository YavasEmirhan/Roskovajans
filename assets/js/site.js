/* Roskov — ana sayfa: el videosu ve soldan sağa yazılan mesaj */
(function () {
  'use strict';
  var d = document, azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var video = d.getElementById('el'), yedek = d.getElementById('el-yedek'), h = d.getElementById('mesaj');

  /* Mesaj: yer baştan ayrılır, harfler sırayla görünür; sayfa kaymaz */
  var metin = h.textContent;
  h.textContent = '';
  var sr = d.createElement('span'); sr.className = 'sr'; sr.textContent = metin;
  var gor = d.createElement('span'); gor.className = 'gor'; gor.setAttribute('aria-hidden', 'true');
  var kal = d.createElement('span'); kal.className = 'gizli'; kal.setAttribute('aria-hidden', 'true');
  h.appendChild(sr); h.appendChild(gor); h.appendChild(kal);
  function goster(n) { gor.textContent = metin.slice(0, n); kal.textContent = metin.slice(n); }

  function elYedek() { video.hidden = true; yedek.hidden = false; }
  // Ekrana uymayan kaynak atlanırken de hata olayı üretir; yalnızca son kaynağın hatası gerçek hatadır
  var kaynaklar = video.querySelectorAll('source');
  kaynaklar[kaynaklar.length - 1].addEventListener('error', elYedek);
  video.addEventListener('error', elYedek);

  /* İkinci bölümdeki bloklar görünür oldukça gelir */
  var bloklar = [].slice.call(d.querySelectorAll('.blok'));
  if ('IntersectionObserver' in window && !azHareket) {
    var gozcu = new IntersectionObserver(function (g) {
      g.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('gel'); gozcu.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    bloklar.forEach(function (b) { gozcu.observe(b); });
  } else bloklar.forEach(function (b) { b.classList.add('gel'); });

  /* 3B kod sayfa oturunca, parça parça hazırlanır: önce amblem, sonra adım nesneleri.
     Böylece hemen kaydırmaya başlayan ziyaretçi takılma hissetmez. */
  var adimlar = [].slice.call(d.querySelectorAll('.steps li')), secNesne = null, seciliAdim = -1, amblem = null, amblemHazir = false;
  var bosta = window.requestIdleCallback ? function (f) { requestIdleCallback(f, { timeout: 1500 }); } : function (f) { setTimeout(f, 200); };
  function nesnesiz() { d.documentElement.classList.remove('nesneli'); }
  function nesneleriKur() {
    bosta(function () {
      try {
        secNesne = window.RoskovNesneler([].slice.call(d.querySelectorAll('.nesne')));
        secNesne.hazir.then(function () { d.documentElement.classList.add('cizili'); }, nesnesiz);
        if (seciliAdim > -1) secNesne(seciliAdim);
      } catch (e) { nesnesiz(); } // WebGL yoksa adımlar numarayla kalır
    });
  }
  bosta(function () {
    var kod = d.createElement('script');
    kod.src = 'assets/js/amblem3d.js';
    kod.onerror = nesnesiz;
    kod.onload = function () {
      if (azHareket) { nesneleriKur(); return; }
      bosta(function () {
        try {
          amblem = window.RoskovAmblem(d.getElementById('amb'));
          amblem.hazir.then(function () { amblemHazir = true; devral(); nesneleriKur(); }, nesneleriKur);
        } catch (e) { nesneleriKur(); } // WebGL yoksa video son karesinde kalır
      });
    };
    d.head.appendChild(kod);
  });

  /* Ekranın ortasından geçen öğeyi bildirir */
  function ortadaki(ogeler, aralik, is) {
    if (!('IntersectionObserver' in window)) return;
    var g = new IntersectionObserver(function (l) { l.forEach(function (e) { is(e.target, e.isIntersecting); }); }, { rootMargin: aralik });
    ogeler.forEach(function (o) { g.observe(o); });
  }
  var figur = d.getElementById('figur');
  ortadaki([figur], '-25% 0px -25% 0px', function (o, icinde) { if (icinde) o.classList.add('acik'); });
  ortadaki(adimlar, '-50% 0px -50% 0px', function (li, icinde) {
    li.classList.toggle('secili', icinde);
    var i = adimlar.indexOf(li);
    if (icinde) seciliAdim = i; else if (seciliAdim === i) seciliAdim = -1; else return;
    if (secNesne) secNesne(seciliAdim);
  });

  /* Panel turu: hangi durak ortadaysa telefonda o ekran açılır */
  var tel = d.getElementById('tel'), duraklar = [].slice.call(d.querySelectorAll('[data-ekran]:not(.tel)'));
  var mobil = matchMedia('(max-width: 1000px)').matches;
  var cizgi = mobil ? Math.round(Math.min(86, (tel.offsetHeight + 190) / innerHeight * 100)) : 50; // mobilde telefonun hemen altı
  ortadaki(duraklar, '-' + cizgi + '% 0px -' + (100 - cizgi) + '% 0px', function (o, icinde) {
    o.classList.toggle('secili', icinde);
    if (icinde) tel.dataset.ekran = o.dataset.ekran;
  });

  /* Kalpler */
  var kalp = d.getElementById('kalp'), kalpYazi = d.getElementById('kalp-yazi'), kalpSayi = 0, ucan = 0, svg = kalp.querySelector('svg');
  function kalpUcur() {
    if (azHareket || ucan > 24 || !kalp.animate) return;
    var k = svg.cloneNode(true), x = (Math.random() - 0.5) * 90, b = 0.8 + Math.random() * 0.9, don = (Math.random() - 0.5) * 50;
    k.setAttribute('class', 'ucan'); kalp.appendChild(k); ucan++;
    k.animate([
      { transform: 'translate(0,0) scale(.3)', opacity: 0 },
      { transform: 'translate(' + x * 0.35 + 'px,-70px) scale(' + b + ') rotate(' + don * 0.4 + 'deg)', opacity: 1, offset: 0.2 },
      { transform: 'translate(' + x + 'px,-' + (260 + Math.random() * 120) + 'px) scale(' + b * 0.8 + ') rotate(' + don + 'deg)', opacity: 0 }
    ], { duration: 1900 + Math.random() * 900, easing: 'cubic-bezier(.22,.7,.4,1)' }).onfinish = function () { k.remove(); ucan--; };
  }
  kalp.addEventListener('click', function () {
    kalpSayi++; kalpYazi.textContent = kalpSayi + ' kalp'; kalpUcur(); setTimeout(kalpUcur, 90); setTimeout(kalpUcur, 190);
    figur.classList.add('parlak'); clearTimeout(kalp.son); kalp.son = setTimeout(function () { figur.classList.remove('parlak'); }, 500);
  });

  if (azHareket) { goster(metin.length); elYedek(); return; }

  /* Kaydırmaya bağlı sahneler. Hedef kaydırmadan okunur, görüntü ona yumuşayarak yaklaşır:
     fare tekerleği adım adım gelse de geçiş akıcı kalır. Hareket durunca döngü de durur. */
  var pin = d.getElementById('pin'), kareEl = d.getElementById('kare'), perde = d.getElementById('perde'), turBol = d.getElementById('panel');
  var hedefP = 0, p = -1, hedefT = 0, t = -9, istek = 0, once = 0;
  function sinir(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function oku() {
    var r = pin.getBoundingClientRect(), q = turBol.getBoundingClientRect(), y = window.innerHeight;
    hedefP = sinir((69 - r.top) / (r.height - (y - 69)));
    hedefT = sinir((y - q.top) / (q.height + y)) * 2 - 1;
  }
  function ciz() {
    var kapali = p > 0.82;
    kareEl.style.transform = p ? 'scale(' + Math.exp(p * 3.7).toFixed(4) + ')' : '';
    kareEl.style.visibility = kapali ? 'hidden' : '';
    h.style.opacity = sinir(1 - p * 3.2);
    h.style.transform = p ? 'translate3d(' + (-p * 60).toFixed(2) + 'px,0,0)' : '';
    perde.style.opacity = sinir((p - 0.5) / 0.3);
    if (devralindi) amblem.oynat(!kapali);
    tel.style.transform = 'perspective(1400px) rotateY(' + (-t * 22).toFixed(2) + 'deg) rotateX(' + (t * 4).toFixed(2) + 'deg)';
  }
  function dongu(simdi) {
    var dt = once ? Math.min(0.05, (simdi - once) / 1000) : 0.016, k = 1 - Math.exp(-dt * 11);
    once = simdi;
    var bitti = Math.abs(hedefP - p) < 0.0004 && Math.abs(hedefT - t) < 0.0004;
    if (bitti) { p = hedefP; t = hedefT; } else { p += (hedefP - p) * k; t += (hedefT - t) * k; }
    ciz();
    if (bitti) { istek = 0; once = 0; } else istek = requestAnimationFrame(dongu);
  }
  function uyan() { oku(); if (!istek) istek = requestAnimationFrame(dongu); }
  window.addEventListener('scroll', uyan, { passive: true });
  window.addEventListener('resize', uyan);
  oku(); p = hedefP; t = hedefT; ciz();

  goster(0);
  gor.classList.add('imlec');
  var n = 0;
  function adim() {
    n++; goster(n);
    if (n < metin.length) setTimeout(adim, metin.charAt(n - 1) === ' ' ? 150 : 62 + Math.random() * 50);
    else setTimeout(function () { gor.classList.remove('imlec'); }, 2200);
  }
  setTimeout(adim, 500);

  /* Video bitince: aynı karede kodla çizilen amblem devralır, süzülür; el hafifçe salınır */
  var kare = d.getElementById('kare'), bos = d.getElementById('el-bos'), videoBitti = false, devralindi = false;
  function devral() {
    if (devralindi || !amblemHazir || !videoBitti) return;
    devralindi = true;
    amblem.oynat(p <= 0.82);
    bos.hidden = false;
    requestAnimationFrame(function () { requestAnimationFrame(function () { kare.classList.add('canli'); setTimeout(function () { video.style.visibility = 'hidden'; }, 500); }); });
  }
  video.addEventListener('ended', function () { videoBitti = true; devral(); });
  var oynat = video.play();
  if (oynat && oynat.catch) oynat.catch(elYedek);
})();
