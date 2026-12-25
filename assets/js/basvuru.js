/* Roskov — başvuru formu: bilgiler hiçbir yere kaydedilmez, WhatsApp mesajına dönüşür */
(function () {
  'use strict';
  var d = document, ayar = window.ROSKOV_AYAR || {};
  var form = d.getElementById('basvuru-form'), ad = d.getElementById('kadi'), figur = d.getElementById('figur');
  var adHata = d.getElementById('kadi-hata'), turHata = d.getElementById('tur-hata'), durum = d.getElementById('durum');
  var onAd = d.getElementById('on-ad'), onTur = d.getElementById('on-tur');
  var numara = String(ayar.whatsapp || '').replace(/\D/g, '');

  // Profil bağlantısı yapıştırılsa da yalnızca kullanıcı adı kalır
  function temizAd() {
    var v = ad.value.trim(), m = v.match(/tiktok\.com\/@([^/?#\s]+)/i);
    return (m ? m[1] : v).replace(/^@+/, '');
  }
  function tur() { var s = form.querySelector('input[name=tur]:checked'); return s ? s.value : ''; }

  var sonmeSaati;
  function parla() {
    figur.classList.add('parlak');
    clearTimeout(sonmeSaati);
    sonmeSaati = setTimeout(function () { figur.classList.remove('parlak'); }, 900);
  }
  function onizle() {
    onAd.textContent = temizAd() ? '@' + temizAd() : '…';
    onTur.textContent = tur() || '…';
  }
  function hata(kutu, alan, yazi) {
    kutu.textContent = yazi;
    alan.setAttribute('aria-invalid', yazi ? 'true' : 'false');
  }
  function adKontrol() {
    var v = temizAd();
    var y = !v ? 'TikTok kullanıcı adını yaz.' : /^[\w.]{2,24}$/.test(v) ? '' : 'Kullanıcı adında yalnızca harf, rakam, nokta ve alt çizgi olur.';
    hata(adHata, ad, y);
    return !y;
  }

  var turler = d.getElementById('turler');
  form.addEventListener('input', function (e) {
    onizle(); parla(); durum.textContent = '';
    if (e.target === ad && adHata.textContent) adKontrol();
    if (e.target.name === 'tur') hata(turHata, turler, '');
  });
  ad.addEventListener('blur', function () { ad.value = temizAd(); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var adTamam = adKontrol(), t = tur();
    hata(turHata, turler, t ? '' : 'Bir yayın türü seç.');
    if (!adTamam) { ad.focus(); return; }
    if (!t) { form.querySelector('input[name=tur]').focus(); return; }
    if (!numara) { durum.textContent = 'Başvuru hattı henüz açılmadı. [Eksik: WhatsApp numarası]'; return; }
    var mesaj = 'Merhaba, Roskov\'a başvurmak istiyorum.\nTikTok kullanıcı adım: @' + temizAd() + '\nYayın türüm: ' + t;
    window.open('https://wa.me/' + numara + '?text=' + encodeURIComponent(mesaj), '_blank', 'noopener');
    durum.textContent = 'WhatsApp açıldı. Başvurun, mesajı gönderince bize ulaşır.';
  });
  onizle();

  /* Footer'daki hesaplar */
  var sosyal = d.getElementById('sosyal');
  function hesap(ad, adres) {
    var a = d.createElement('a');
    a.href = adres; a.target = '_blank'; a.rel = 'noopener'; a.textContent = ad;
    sosyal.appendChild(a);
  }
  if (numara) hesap('WhatsApp', 'https://wa.me/' + numara);
  if (ayar.instagram) hesap('Instagram', 'https://www.instagram.com/' + encodeURIComponent(ayar.instagram));
  if (ayar.tiktok) hesap('TikTok', 'https://www.tiktok.com/@' + encodeURIComponent(ayar.tiktok));
  if (sosyal.children.length) d.getElementById('sosyal-eksik').hidden = true;
})();
