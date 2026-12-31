// "Add to cart" + bottom bar on product pages; uses the same cart as the home page.
(function () {
  var slug = location.pathname.replace(/\/$/, '').split('/').pop().replace(/\.html$/, '');
  var order = document.getElementById('order');
  var css = document.createElement('style');
  css.textContent = '.pc-add{display:block;width:100%;margin:0 0 10px;padding:15px;border:0;border-radius:99px;background:#4b2bd6;color:#fff;font-family:inherit;font-size:17px;font-weight:700;cursor:pointer}' +
    '.pc-nav{position:fixed;bottom:0;left:0;right:0;z-index:30;display:flex;justify-content:space-around;background:#fff;border-top:1px solid #e6e4ef;padding:12px 0 calc(12px + env(safe-area-inset-bottom))}.pc-nav a{color:#15132b;font-weight:700;font-size:14px;text-decoration:none}body{padding-bottom:64px}.xfab,.fab,a[aria-label=WhatsApp]{display:none!important}';
  document.head.appendChild(css);
  var nav = document.createElement('nav');
  nav.className = 'pc-nav';
  nav.innerHTML = '<a href="/">الرئيسية</a><a href="/#cart">🛒 العربة</a><a href="https://wa.me/971542503114">واتساب</a>';
  document.body.appendChild(nav);
  if (!order) return;
  fetch('/catalog.json').then(function (r) { return r.json(); }).then(function (cat) {
    var ids = slug === 'premium-business-cards' ? ['premium-cards', 'gloss-cards'] : [slug];
    var list = cat.products.filter(function (p) { return ids.indexOf(p.id) > -1; });
    if (!list.length) return; // not sold through the cart (WhatsApp only)
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'pc-add'; b.textContent = 'أضف للعربة';
    order.parentNode.insertBefore(b, order);
    b.addEventListener('click', function () {
      var on = document.querySelector('label.op input:checked');
      var vid = on && on.closest('label').getAttribute('data-id');
      var hit = null;
      list.forEach(function (p) { p.variants.forEach(function (v) { if (v.id === vid) hit = { p: p, v: v }; }); });
      if (!hit) { b.textContent = 'اختر أحد الخيارات أولاً'; return; }
      var cart = [];
      try { cart = JSON.parse(localStorage.getItem('igCart') || '[]'); } catch (e) {}
      var line = cart.filter(function (c) { return c.id === hit.p.id && c.v === vid; })[0];
      if (line) line.n = Math.min(50, line.n + 1); else cart.push({ id: hit.p.id, v: vid, n: 1 });
      try { localStorage.setItem('igCart', JSON.stringify(cart)); } catch (e) { return; }
      if (window.fbq) fbq('track', 'AddToCart', { content_ids: [hit.p.id], currency: 'AED', value: hit.v.price });
      location.href = '/#more';
    });
  });
})();
