/* Roskov tanıtım sitesi: temsili canlı yayın ekranı, sayaçlar, seviye merdiveni, kaydırma animasyonları. */
(function () {
  'use strict';
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s) { return document.querySelector(s); };
  var F = function (n) { return Math.round(n).toLocaleString('tr-TR'); };

  /* Temsili canlı yayın ekranı */
  var chat = $('#chat'), screen = $('#screen'), vw = $('#vw');
  var MSG = [['aylin', 'selam herkese'], ['mert34', 'HALAY başlasın'], ['baran', 'bugün enerji çok iyi'], ['elifnur', 'gül gönderdim'], ['ozan', 'takipteyim'], ['seda', 'yayın kaça kadar?'], ['kerem', 'bu ay L5 gelir'], ['irem', 'Roskov ailesi burada'], ['tuna', 'ses çok iyi'], ['derya', 'bir tur daha']];
  var GIFT = ['Aylin · Gül x5', 'Kerem · Yıldız x10', 'Seda · Elmas x3', 'Ozan · Gül x20'];
  var ICON = ['<path d="M12 21C5 15.5 2 12 2 8.5A5 5 0 0 1 12 6a5 5 0 0 1 10 2.5c0 3.5-3 7-10 12.5z" fill="#FF3D6E"/>', '<path d="M12 1c.8 6.2 4.8 10.2 11 11-6.2.8-10.2 4.8-11 11-.8-6.2-4.8-10.2-11-11 6.2-.8 10.2-4.8 11-11z" fill="#fff"/>', '<path d="M6 3h12l5 6-11 12L1 9z" fill="#9CC2FF"/>'];
  var mi = 0, gi = 0, viewers = 1284;
  function say() {
    var m = MSG[mi++ % MSG.length], p = document.createElement('p');
    p.innerHTML = '<b>' + m[0] + '</b>' + m[1]; chat.appendChild(p);
    while (chat.children.length > 5) chat.removeChild(chat.firstChild);
  }
  function fly() {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'fly'); s.innerHTML = ICON[Math.floor(Math.random() * ICON.length)];
    s.style.setProperty('--dx', (Math.random() * 60 - 40) + 'px'); s.style.setProperty('--rot', (Math.random() * 50 - 25) + 'deg');
    s.style.right = (10 + Math.random() * 26) + 'px';
    screen.appendChild(s); setTimeout(function () { s.remove(); }, 3000);
  }
  function gift() {
    var g = document.createElement('div'); g.className = 'gift'; g.textContent = GIFT[gi++ % GIFT.length];
    screen.appendChild(g); setTimeout(function () { g.remove(); }, 3200);
  }
  for (var i = 0; i < 4; i++) say();
  if (!still) {
    setInterval(say, 1500); setInterval(fly, 420); setInterval(gift, 4200); gift();
    setInterval(function () { viewers = Math.max(1100, Math.min(1500, viewers + Math.round(Math.random() * 40 - 18))); vw.textContent = F(viewers); }, 1200);
  }

  /* Sayaçlar */
  function count(el) {
    var to = +el.dataset.count, pre = el.dataset.pre || '', suf = el.dataset.suf || '';
    if (still) { el.textContent = pre + F(to) + suf; return; }
    var t0 = performance.now();
    (function step(t) { var k = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - k, 3); el.textContent = pre + F(to * e) + suf; if (k < 1) requestAnimationFrame(step); })(t0);
  }

  /* Kaydırınca beliren bölümler */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('on');
      e.target.querySelectorAll('[data-count]').forEach(count);
      if (e.target.matches('[data-count]')) count(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: .15 });
  document.querySelectorAll('.rv, .chip-f [data-count]').forEach(function (el) { io.observe(el); });

  /* Seviye merdiveni */
  var LV = [
    ['L1', '50.000 elmasın altı', 'Başlangıç. Prim yok; hedef düzenli yayın alışkanlığı.'],
    ['L2', '50.000 – 149.999 elmas', 'Aylık prim: 1.500 ₺'],
    ['L3', '150.000 – 299.999 elmas', 'Aylık prim: 4.000 ₺'],
    ['L4', '300.000 – 599.999 elmas', 'Aylık prim: 9.000 ₺'],
    ['L5', '600.000 elmas ve üzeri', 'Aylık prim: 20.000 ₺']
  ];
  var lad = $('#ladder'), info = $('#lad-info');
  function pick(i) {
    lad.querySelectorAll('button').forEach(function (b, j) { b.setAttribute('aria-pressed', j === i); });
    info.innerHTML = '<strong class="ub" style="font-size:22px;color:#fff">' + LV[i][0] + '</strong><span>' + LV[i][1] + '</span><span style="color:#fff;font-weight:600">' + LV[i][2] + '</span>';
  }
  lad.innerHTML = LV.map(function (l, i) { return '<button type="button" aria-pressed="false" style="height:' + (110 + i * 46) + 'px" data-i="' + i + '"><b>' + l[0] + '</b><small>' + l[1] + '</small></button>'; }).join('');
  lad.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) pick(+b.dataset.i); });
  pick(3);

  /* Başvuru formu (demo) */
  $('#basvuru-form').addEventListener('submit', function (e) { e.preventDefault(); $('#basvuru-ok').hidden = false; });
})();
