(function () {
  var D = document, W = window;
  var cab = D.querySelector('.site-header');
  var marca = D.querySelector('.brand-link');
  var mImg = marca && marca.querySelector('.logo-img');
  var caja = D.querySelector('.hero .hero-logo');
  var hImg = caja && caja.querySelector('.logo-img');
  if (!cab || !mImg || !hImg) { if (marca) marca.classList.add('llego'); return; }
  var QUIETO = W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var vuela = hImg.cloneNode(false);
  vuela.className = 'logo-vuela';
  vuela.alt = '';
  vuela.removeAttribute('data-t-alt');
  vuela.setAttribute('aria-hidden', 'true');
  vuela.removeAttribute('loading');
  cab.appendChild(vuela);
  var meta = null, pedido = false, estado = -1;
  var suave = function (a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function medir() {
    var r = mImg.getBoundingClientRect();
    meta = { x: r.left, y: r.top, w: r.width, h: r.height };
  }

  function poner(p) {
    var llego = p >= 1;
    if (llego !== (estado === 1)) {
      marca.classList.toggle('llego', llego);
      estado = llego ? 1 : 0;
    }
    if (llego) {
      marca.style.removeProperty('--placa');
      vuela.style.visibility = 'hidden';
      hImg.style.visibility = 'hidden';
      caja.style.setProperty('--viaje', '1');
      return;
    }
    marca.style.setProperty('--placa', suave(0.72, 1, p).toFixed(3));
    caja.style.setProperty('--viaje', p.toFixed(3));
    if (p <= 0 || QUIETO) {
      vuela.style.visibility = 'hidden';
      hImg.style.visibility = '';
      return;
    }
    var h = hImg.getBoundingClientRect();
    var c = cab.getBoundingClientRect();
    if (!h.width) return;
    var e = 1 - (1 - p) * (1 - p);
    var x = h.left + (meta.x - h.left) * e;
    var y = meta.y + (h.top - meta.y) * (1 - e);
    var w = h.width + (meta.w - h.width) * e;
    vuela.style.width = h.width + 'px';
    vuela.style.transform = 'translate(' + (x - c.left).toFixed(1) + 'px, ' + (y - c.top).toFixed(1) + 'px) scale(' + (w / h.width).toFixed(4) + ')';
    vuela.style.opacity = getComputedStyle(caja).opacity;
    vuela.style.filter = 'drop-shadow(0 ' + (12 * (1 - e)).toFixed(1) + 'px ' + (34 * (1 - e)).toFixed(1) + 'px rgba(0, 0, 0, ' + (0.6 * (1 - e)).toFixed(2) + '))';
    vuela.style.visibility = 'visible';
    hImg.style.visibility = 'hidden';
  }

  function cuadro() {
    pedido = false;
    if (!meta) medir();
    var h = hImg.getBoundingClientRect();
    var centro = h.top + h.height / 2 + W.scrollY - (meta.y + meta.h / 2);
    var tramo = Math.max(120, centro);
    var p = Math.min(1, Math.max(0, W.scrollY / tramo));
    if (QUIETO) p = p >= 1 ? 1 : 0;
    poner(p);
  }

  function pedir() { if (!pedido) { pedido = true; W.requestAnimationFrame(cuadro); } }
  W.addEventListener('scroll', pedir, { passive: true });
  W.addEventListener('resize', function () { meta = null; pedir(); }, { passive: true });
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { meta = null; pedir(); });
  W.addEventListener('load', function () { meta = null; pedir(); });
  pedir();
})();
