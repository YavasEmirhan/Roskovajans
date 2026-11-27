/* Arka plan: logodaki dört köşeli yıldızlardan esinlenen, yavaşça parlayıp sönen ışıltılar. */
(function () {
  'use strict';
  var c = document.createElement('canvas'); c.id = 'fx'; c.setAttribute('aria-hidden', 'true');
  document.body.prepend(c);
  var x = c.getContext('2d'), stars = [], W, H, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var n = +(document.body.dataset.stars || 46);
  function size() {
    var d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
    stars = []; for (var i = 0; i < n; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, r: 1.5 + Math.random() * 5, p: Math.random() * 6.28, s: .4 + Math.random() * 1.1, hot: Math.random() < .14 });
  }
  function star(s, a) {
    x.globalAlpha = a; x.fillStyle = s.hot ? '#FF3D6E' : '#fff'; x.beginPath();
    var r = s.r, q = r * .16;
    x.moveTo(s.x, s.y - r); x.quadraticCurveTo(s.x + q, s.y - q, s.x + r, s.y); x.quadraticCurveTo(s.x + q, s.y + q, s.x, s.y + r);
    x.quadraticCurveTo(s.x - q, s.y + q, s.x - r, s.y); x.quadraticCurveTo(s.x - q, s.y - q, s.x, s.y - r); x.fill();
  }
  function draw(t) {
    x.clearRect(0, 0, W, H);
    for (var i = 0; i < stars.length; i++) { var s = stars[i]; star(s, still ? .35 : .08 + .5 * Math.pow((Math.sin(t / 1000 * s.s + s.p) + 1) / 2, 3)); }
    if (!still) requestAnimationFrame(draw);
  }
  size(); addEventListener('resize', function () { size(); if (still) draw(0); });
  draw(0);
})();
