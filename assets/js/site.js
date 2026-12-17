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

  if (azHareket) { goster(metin.length); elYedek(); return; }

  /* Kaydırma geçişi: amblemin yıldız boşluğuna yaklaş, siyaha gir */
  var pin = d.getElementById('pin'), kareEl = d.getElementById('kare'), perde = d.getElementById('perde'), bekleyen = false, sonP = -1;
  function sinir(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function gecis() {
    bekleyen = false;
    var r = pin.getBoundingClientRect(), yol = r.height - (window.innerHeight - 69);
    var p = sinir((69 - r.top) / yol);
    if (p === sonP) return;
    sonP = p;
    kareEl.style.transform = p ? 'scale(' + Math.exp(p * 3.7).toFixed(3) + ')' : '';
    h.style.opacity = sinir(1 - p * 3.2);
    h.style.transform = p ? 'translateX(' + (-p * 60).toFixed(1) + 'px)' : '';
    perde.style.opacity = sinir((p - 0.62) / 0.26);
  }
  window.addEventListener('scroll', function () { if (!bekleyen) { bekleyen = true; requestAnimationFrame(gecis); } }, { passive: true });
  window.addEventListener('resize', gecis);
  gecis();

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
  var kare = d.getElementById('kare'), bos = d.getElementById('el-bos'), kodHazir = false, videoBitti = false, devralindi = false;
  function devral() {
    if (devralindi || !kodHazir || !videoBitti) return;
    devralindi = true;
    try { window.RoskovAmblem(d.getElementById('amb'), { mod: 'suzul', halka: false }); }
    catch (e) { return; } // WebGL yoksa video son karesinde kalır
    bos.hidden = false;
    requestAnimationFrame(function () { requestAnimationFrame(function () { kare.classList.add('canli'); }); });
  }
  video.addEventListener('ended', function () { videoBitti = true; devral(); });
  var kod = d.createElement('script');
  kod.src = 'assets/js/amblem3d.js';
  kod.onload = function () { kodHazir = true; devral(); };
  d.head.appendChild(kod);

  var p = video.play();
  if (p && p.catch) p.catch(elYedek);
})();
