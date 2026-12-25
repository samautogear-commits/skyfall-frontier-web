// Google AdSense. The script connects the site; fixed ad boxes show only when AD_SLOT is filled in.
const AD_CLIENT = 'ca-pub-6605010417006486';
const AD_SLOT = '';    // the number of one ad unit
if (AD_CLIENT) {
  const s = document.createElement('script');
  s.async = true; s.crossOrigin = 'anonymous';
  s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + AD_CLIENT;
  document.head.append(s);
}
if (AD_CLIENT && AD_SLOT) {
  for (const box of document.querySelectorAll('.ad')) {
    box.hidden = false;
    box.innerHTML = '<small>Advertisement</small><ins class="adsbygoogle" style="display:block" data-ad-format="auto" data-full-width-responsive="true"></ins>';
    const i = box.querySelector('ins'); i.dataset.adClient = AD_CLIENT; i.dataset.adSlot = AD_SLOT;
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  }
}
