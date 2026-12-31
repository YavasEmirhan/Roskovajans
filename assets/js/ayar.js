/* Site ayarları: yalnızca bu dosya doldurulur, site gerisini kendisi günceller. */
window.ROSKOV_AYAR = {
  yayinda: false, // gerçek yayında true: demo şeridi, [Eksik] yazıları ve demo panel bağlantıları gizlenir
  whatsapp: '',   // ülke koduyla, yalnızca rakam. Örnek: 905XXXXXXXXX
  instagram: '',  // kullanıcı adı, @ olmadan
  tiktok: ''      // kullanıcı adı, @ olmadan
};
if (window.ROSKOV_AYAR.yayinda) document.documentElement.classList.add('yayinda');
