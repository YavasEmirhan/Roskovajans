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
  var adimlar = [].slice.call(d.querySelectorAll('.steps li')), secNesne = null, seciliAdim = -1, sahne = null, sahneHazir = false, cagriIcinde = false, cagriUstunde = false;
  var bosta = window.requestIdleCallback ? function (f) { requestIdleCallback(f, { timeout: 1500 }); } : function (f) { setTimeout(f, 200); };
  function nesneSec() { if (secNesne) secNesne(seciliAdim > -1 ? seciliAdim : cagriIcinde ? 3 : -1, cagriUstunde); }
  function sahnesiz() { d.documentElement.classList.remove('sahneli'); nesneleriKur(); if (!azHareket) uyan(); }
  function nesnesiz() { d.documentElement.classList.remove('nesneli'); }
  function nesneleriKur() {
    // Kamera uçarken hazırlık yapılmaz; başlangıçta ya da varışta beklenir
    if (sahneHazir && p > 0.002 && !indi) { setTimeout(nesneleriKur, 200); return; }
    bosta(function () {
      try {
        secNesne = window.RoskovNesneler([].slice.call(d.querySelectorAll('.nesne')));
        secNesne.hazir.then(function () { d.documentElement.classList.add('cizili'); }, nesnesiz);
        nesneSec();
      } catch (e) { nesnesiz(); } // WebGL yoksa adımlar numarayla kalır
    });
  }
  setTimeout(function () {
    var kod = d.createElement('script');
    kod.src = 'assets/js/amblem3d.js';
    kod.onerror = function () { nesnesiz(); d.documentElement.classList.remove('sahneli'); };
    kod.onload = function () {
      if (azHareket) { nesneleriKur(); return; }
      bosta(function () {
        try {
          var kucuk = matchMedia('(max-width: 700px)').matches;
          sahne = window.RoskovSahne(d.getElementById('sahne'), { el: 'assets/img/hero-el' + (kucuk ? '-720' : '') + '.webp', derinlik: 'assets/img/hero-el-derinlik.png', figur: figur.querySelector('img').getAttribute('src') });
          olcu();
          sahne.hazir.then(function () { sahneHazir = true; devral(); nesneleriKur(); }, sahnesiz);
        } catch (e) { sahne = null; sahnesiz(); } // WebGL yoksa geçiş yumuşak bir kararmaya döner
      });
    };
    d.head.appendChild(kod);
  }, 0);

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
    nesneSec();
  });
  var cagri = d.getElementById('cagri');
  ortadaki([cagri], '-8% 0px -8% 0px', function (o, icinde) { cagriIcinde = icinde; nesneSec(); });
  ['pointerenter', 'focus'].forEach(function (o) { cagri.addEventListener(o, function () { cagriUstunde = true; nesneSec(); }); });
  ['pointerleave', 'blur'].forEach(function (o) { cagri.addEventListener(o, function () { cagriUstunde = false; nesneSec(); }); });
  /* Sayfa sonundaki isim: ışık işaretçiyi izler */
  var isim = d.getElementById('isim');
  isim.parentNode.addEventListener('pointermove', function (e) {
    var k = isim.getBoundingClientRect();
    isim.style.setProperty('--x', ((e.clientX - k.left) / k.width * 100).toFixed(1) + '%');
    isim.style.setProperty('--y', ((e.clientY - k.top) / k.height * 100).toFixed(1) + '%');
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
  var pin = d.getElementById('pin'), kareEl = d.getElementById('kare'), tuval = d.getElementById('sahne'), kok = d.documentElement, turBol = d.getElementById('panel');
  var hedefP = 0, p = -1, hedefT = 0, t = -9, istek = 0, once = 0, UST = 69, kayma = 0, figKayma = 0, merkez = [0, 0];
  function sinir(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function oku() {
    var r = pin.getBoundingClientRect(), q = turBol.getBoundingClientRect(), y = window.innerHeight;
    hedefP = sinir((UST - r.top) / (r.height - (y - UST)));
    hedefT = sinir((y - q.top) / (q.height + y)) * 2 - 1;
    kayma = Math.max(0, r.top - UST);
    // Uçuş bitip sayfa akmaya devam ederse sahnedeki figür, sayfadakiyle birlikte kayar
    figKayma = hedefP === 1 && figHedef ? Math.min(0, figur.getBoundingClientRect().top - figHedef.y) : 0;
  }
  /* Sahnenin ölçüleri sayfadan alınır: açılış sabitken el ve amblem, uçuş bittiğinde figür nerede duruyorsa orada */
  var figHedef = null;
  function kutu(o, dy) { var k = o.getBoundingClientRect(); return { x: k.left, y: k.top + dy, w: k.width, h: k.height }; }
  function olcu() {
    if (!sahne) return;
    var heroUst = d.getElementById('hero').getBoundingClientRect().top, r = pin.getBoundingClientRect();
    var sonKaydirma = scrollY + r.top + r.height - innerHeight, ustSinir = parseFloat(getComputedStyle(figur.parentNode).top) || 0;
    var fk = figur.getBoundingClientRect(), izgara = figur.closest('.arka-grid').getBoundingClientRect();
    figHedef = { x: fk.left, y: Math.max(izgara.top + scrollY - sonKaydirma, ustSinir), w: fk.width, h: fk.height };
    sahne.olc({ W: d.documentElement.clientWidth, H: innerHeight, el: kutu(kareEl, UST - heroUst), amb: kutu(d.getElementById('amb-yer'), UST - heroUst), fig: figHedef });
  }
  var indi = null;
  function ciz() {
    var yeni = p > 0.9996;
    if (yeni !== indi) { indi = yeni; kok.classList.toggle('indi', yeni); if (yeni) figur.classList.add('acik'); }
    kok.classList.toggle('varis', p > 0.9);
    if (sahneHazir && !devralindi && p > 0.002) devral(true);
    if (devralindi) {
      // Yazı da aynı uzaydadır: kamera yaklaştıkça büyüyüp yanımızdan geçer
      var D = sahne.D() * 0.86, c = sahne.YOL() * sahne.ilerleme(p), o = c < D * 0.7 ? D / (D - c) : 9;
      h.style.transformOrigin = merkez[0] + 'px ' + merkez[1] + 'px';
      h.style.transform = p ? 'scale(' + o.toFixed(4) + ')' : '';
      h.style.opacity = sinir(1 - (o - 1.12) / 0.75);
      h.style.visibility = o > 2.2 ? 'hidden' : '';
      tuval.style.transform = 'translate3d(0,' + (kayma + figKayma).toFixed(1) + 'px,0)';
      sahne.ilerle(p); sahne.oynat(!indi);
    } else {
      h.style.opacity = sinir(1 - p * 3); kareEl.style.opacity = sinir(1 - p * 2.2);
      kareEl.style.transform = p ? 'scale(' + (1 + p * 0.25).toFixed(4) + ')' : '';
    }
    tel.style.transform = 'perspective(1400px) rotateY(' + (-t * 22).toFixed(2) + 'deg) rotateX(' + (t * 4).toFixed(2) + 'deg)';
  }
  function dongu(simdi) {
    var dt = once ? Math.min(0.05, (simdi - once) / 1000) : 0.016, k = 1 - Math.exp(-dt * 8), k2 = 1 - Math.exp(-dt * 11);
    once = simdi;
    var bitti = Math.abs(hedefP - p) < 0.0004 && Math.abs(hedefT - t) < 0.0004;
    if (bitti) { p = hedefP; t = hedefT; } else { p += (hedefP - p) * k; t += (hedefT - t) * k2; }
    ciz();
    if (bitti) { istek = 0; once = 0; } else istek = requestAnimationFrame(dongu);
  }
  function uyan() { oku(); if (!istek) istek = requestAnimationFrame(dongu); }
  window.addEventListener('scroll', uyan, { passive: true });
  function yazidanOlc() { var a = h.style.transform; h.style.transform = ''; var k = h.getBoundingClientRect(), u = d.getElementById('hero').getBoundingClientRect().top; merkez = [document.documentElement.clientWidth / 2 - k.left, innerHeight / 2 - (k.top - u + UST)]; h.style.transform = a; }
  var olcSaat;
  window.addEventListener('resize', function () { clearTimeout(olcSaat); olcSaat = setTimeout(function () { yazidanOlc(); olcu(); uyan(); }, 80); });
  yazidanOlc(); d.fonts && d.fonts.ready.then(yazidanOlc);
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

  /* Video bitince ya da ziyaretçi kaydırmaya başlayınca görüntüyü aynı karede 3B sahne devralır */
  var videoBitti = false, devralindi = false;
  function devral(hemen) {
    if (devralindi || !sahneHazir || !(videoBitti || hemen || p > 0.002)) return;
    devralindi = true;
    kareEl.style.transform = ''; olcu(); ciz();
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      kok.classList.add('ucus'); setTimeout(function () { video.pause(); kareEl.style.visibility = 'hidden'; }, 420);
    }); });
  }
  video.addEventListener('ended', function () { videoBitti = true; devral(); });
  var oynat = video.play();
  if (oynat && oynat.catch) oynat.catch(function () { elYedek(); videoBitti = true; devral(); });
})();
