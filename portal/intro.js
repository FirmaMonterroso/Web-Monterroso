(function () {
  const v = document.getElementById('paCarga');
  if (!v) return;
  const raiz = document.documentElement, app = document.getElementById('app');
  const suave = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const t0 = performance.now(), TOPE = 8000, DUR = suave ? 200 : 560;
  raiz.classList.add('pa-carga-espera');
  let fase = 0;
  const listo = () => app && !app.querySelector('.m-cargando');
  function finCarga() {
    let fin = performance.now();
    try {
      for (const a of v.getAnimations({ subtree: true })) {
        const ct = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : null;
        if (!ct || !isFinite(ct.endTime)) continue;
        const cur = a.currentTime == null ? 0 : a.currentTime;
        fin = Math.max(fin, performance.now() + Math.max(0, ct.endTime - cur));
      }
    } catch (e) { return performance.now(); }
    return Math.min(fin, performance.now() + 2600);
  }
  function quitar() { if (fase === 3) return; fase = 3; v.remove(); }
  function salir() {
    if (fase >= 2) return; fase = 2;
    v.dataset.sale = 'va';
    raiz.classList.remove('pa-carga-espera');
    if (app && app.animate) app.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DUR, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' });
    setTimeout(quitar, Math.max(DUR, 320) + 80);
  }
  function revisar() {
    if (fase) return;
    if (performance.now() - t0 >= TOPE) { salir(); return; }
    if (!listo()) { setTimeout(revisar, 120); return; }
    fase = 1;
    setTimeout(salir, Math.max(0, finCarga() - performance.now()) + 60);
  }
  revisar();
})();
