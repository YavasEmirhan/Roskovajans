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

  if (azHareket) { goster(metin.length); elYedek(); return; }

  goster(0);
  gor.classList.add('imlec');
  var n = 0;
  function adim() {
    n++; goster(n);
    if (n < metin.length) setTimeout(adim, metin.charAt(n - 1) === ' ' ? 150 : 62 + Math.random() * 50);
    else setTimeout(function () { gor.classList.remove('imlec'); }, 2200);
  }
  setTimeout(adim, 500);

  var p = video.play();
  if (p && p.catch) p.catch(elYedek);
})();
