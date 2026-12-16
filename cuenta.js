(function () {
  var c = document.querySelector('.cuenta'); if (!c) return;
  var b = c.querySelector('.cuenta-btn'), m = c.querySelector('.cuenta-menu'), R = document.documentElement;
  var TX = {
    es: { aria: 'Entrar a un portal', t: 'Entrar a', p1: 'Portal de clientes', p1s: 'ONE Control · sus documentos, citas y pagos', p2: 'Portal de auditoría', p2s: 'M ONE Assurance · su auditoría con la firma', p3: 'AuditOS', p3s: 'Solo para el equipo de la firma' },
    en: { aria: 'Sign in to a portal', t: 'Sign in to', p1: 'Client portal', p1s: 'ONE Control · your documents, meetings and payments', p2: 'Audit portal', p2s: 'M ONE Assurance · your audit with the firm', p3: 'AuditOS', p3s: 'For the firm’s team only' }
  };
  var traducir = function () {
    var x = TX[R.getAttribute('data-idioma') === 'en' ? 'en' : 'es'];
    c.querySelectorAll('[data-cu]').forEach(function (e) { var k = e.getAttribute('data-cu'); if (k === 'aria') e.setAttribute('aria-label', x.aria); else e.textContent = x[k]; });
  };
  var t = 0;
  var abrir = function () {
    clearTimeout(t); m.hidden = false; b.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(function () { m.classList.add('abierto'); });
  };
  var cerrar = function (foco) {
    if (m.hidden) return;
    m.classList.remove('abierto'); b.setAttribute('aria-expanded', 'false');
    t = setTimeout(function () { m.hidden = true; }, 160);
    if (foco) b.focus();
  };
  b.addEventListener('click', function () { if (m.hidden || !m.classList.contains('abierto')) abrir(); else cerrar(); });
  document.addEventListener('click', function (e) { if (!c.contains(e.target)) cerrar(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.hidden) cerrar(true); });
  c.addEventListener('focusout', function (e) { if (e.relatedTarget && !c.contains(e.relatedTarget)) cerrar(); });
  new MutationObserver(traducir).observe(R, { attributes: true, attributeFilter: ['data-idioma'] });
  traducir();
})();
