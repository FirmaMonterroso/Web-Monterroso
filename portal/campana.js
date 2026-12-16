window.PortalCampana = (() => {
  let C = null;
  const B = { abierto: false, panel: null, velo: null, ultN: -1, guardar: null, pend: null, t: null, visto: 0 };
  const SV = {
    campana: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    cita: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="m9.5 15 2 2 3.5-3.5"/>',
    citaNo: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="m10 13.5 4 4M14 13.5l-4 4"/>',
    msj: '<path d="M20 15a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2Z"/><path d="M8 9h8M8 12.5h5"/>',
    pago: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19"/><path d="m14 15 1.6 1.6L19 13.2"/>',
    revisar: '<path d="M12 3 2.5 20h19z"/><path d="M12 10v4M12 17h.01"/>',
    vence: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    plan: '<path d="M12 3 2.5 20h19z"/><path d="M12 10v4M12 17h.01"/>',
    listo: '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.2 2.4 2.4 4.6-4.8"/>'
  };
  const sv = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SV[k] || SV.campana}</svg>`;
  const esc = t => C.esc(t);
  const ORD = { mal: 0, medio: 1, ok: 2, info: 2 };
  const MES3 = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  function hace(t) {
    if (!t) return '';
    const s = (Date.now() - t) / 1000;
    if (s < 0) return '';
    if (s < 90) return 'Hace un momento';
    if (s < 3600) return `Hace ${Math.round(s / 60)} min`;
    const d0 = new Date(); d0.setHours(0, 0, 0, 0);
    if (t >= d0.getTime()) return `Hace ${Math.round(s / 3600)} h`;
    if (t >= d0.getTime() - 864e5) return 'Ayer';
    const dias = Math.ceil((d0.getTime() - t) / 864e5);
    if (dias < 7) return `Hace ${dias} días`;
    const d = new Date(t); return `${d.getDate()} ${MES3[d.getMonth()]}`;
  }
  const emp = () => C && C.emp();
  const kLoc = () => 'm1a.campana.' + (C.D.uid || 'demo') + '.' + (emp() ? emp().empresa_id : '');
  const perfil = () => window.PortalPerfil;
  function vistos() {
    const e = emp(); if (!e) return new Set();
    const loc = C.leer(kLoc(), []), rem = perfil() && perfil().vistos ? perfil().vistos(e.empresa_id) : [];
    return new Set([...(Array.isArray(loc) ? loc : []), ...rem]);
  }
  function lista() {
    const e = emp(); if (!e) return [];
    const L = [], ahora = Date.now();
    if (e.docs) (C.docs() || []).forEach(d => {
      const t = Date.parse(d.publicado || ''); if (!t || ahora - t > 30 * 864e5) return;
      L.push({ id: 'doc:' + d.id, ic: 'doc', tono: 'info', tit: 'La firma publicó un documento', det: d.titulo || d.nombre || 'Documento', sub: d.carpeta || '', t, ir: C.rutaDocs(), ver: 'Documentos' });
    });
    if (window.PortalFirma && C.PF() && window.PortalFirma.campana) L.push(...window.PortalFirma.campana());
    if (window.PortalPagos && C.verPagos() && window.PortalPagos.campana) L.push(...window.PortalPagos.campana());
    const v = vistos();
    L.forEach(a => { a.nuevo = !a.leido && !v.has(a.id); });
    return L.sort((a, b) => (b.nuevo - a.nuevo) || (ORD[a.tono] - ORD[b.tono]) || ((b.t || 0) - (a.t || 0)));
  }
  const nuevos = () => lista().filter(a => a.nuevo);
  function boton() {
    const e = emp(); if (!e || !(e.docs || C.PF() || C.verPagos())) return '';
    return `<button type="button" class="pc-campana" data-campana aria-haspopup="dialog" aria-expanded="false" aria-label="Avisos" title="Sus avisos: documentos, citas, mensajes y pagos">${sv('campana')}<span class="pc-n" hidden></span></button>`;
  }
  function actualizar() {
    if (!C) return;
    const n = nuevos().length;
    document.querySelectorAll('[data-campana]').forEach(b => {
      const s = b.querySelector('.pc-n'); if (!s) return;
      s.hidden = !n; s.textContent = n > 9 ? '9+' : String(n);
      b.setAttribute('aria-label', n ? `Avisos · ${n} ${n === 1 ? 'nuevo' : 'nuevos'}` : 'Avisos');
      if (n > B.ultN && B.ultN >= 0) { s.classList.remove('pc-pop'); void s.offsetWidth; s.classList.add('pc-pop'); }
    });
    B.ultN = n;
    if (B.abierto) pintarPanel();
  }
  function marcar(ids) {
    if (!emp() || !ids.length) return;
    const s = vistos(); ids.forEach(i => s.add(i));
    const arr = [...s].slice(-300), e = emp().empresa_id;
    C.poner(kLoc(), arr);
    clearTimeout(B.guardar);
    B.guardar = setTimeout(() => { if (perfil() && perfil().guardarVistos) perfil().guardarVistos(e, arr).catch(() => null); }, 500);
    actualizar();
  }
  const fila = a => `<li class="pc-item" data-t="${a.tono}"${a.nuevo ? ' data-nuevo' : ''}><button type="button" data-pc-ir="${esc(a.id)}" title="Abre ${esc(a.ver || 'la pantalla')}${a.nuevo ? ' y lo marca como visto' : ''}"><span class="pc-i">${sv(a.ic)}</span><span class="pc-tx"><b>${esc(a.tit)}</b>${a.det ? `<span>${esc(a.det)}</span>` : ''}${a.sub ? `<small>${esc(a.sub)}</small>` : ''}</span><span class="pc-lado">${a.nuevo ? '<i class="pc-punto" aria-label="Nuevo"></i>' : ''}${a.t && a.ic !== 'vence' && a.ic !== 'plan' ? `<time>${esc(hace(a.t))}</time>` : ''}</span></button></li>`;
  function pintarPanel() {
    const p = B.panel; if (!p) return;
    const L = lista(), N = L.filter(a => a.nuevo), V = L.filter(a => !a.nuevo).slice(0, 20);
    const abierto = p.querySelector('details.pc-vistos');
    const det = abierto ? abierto.open : false;
    p.innerHTML = `<div class="pc-cab"><div><h2 id="pcTit">Avisos</h2><span class="pc-cuenta">${N.length ? `${N.length} ${N.length === 1 ? 'nuevo' : 'nuevos'}` : 'Nada nuevo'}</span></div>${N.length ? '<button type="button" class="m-btn m-btn-secundario m-btn-sm" data-pc-todos title="Deja todos los avisos como vistos; siguen en «Ya vistos»">Marcar todos como vistos</button>' : ''}</div>
      <div class="pc-cuerpo">${N.length ? `<ul class="pc-l">${N.map(fila).join('')}</ul>` : `<div class="pc-vacio">${sv('listo')}<b>Está al día</b><p>Aquí le avisamos cuando la firma publique un documento, confirme una cita, le responda o confirme un pago, y cuando algo esté por vencer.</p></div>`}
      ${V.length ? `<details class="pc-vistos"${det ? ' open' : ''}><summary>Ya vistos · ${V.length}</summary><ul class="pc-l">${V.map(fila).join('')}</ul></details>` : ''}</div>${window.PortalAvisos ? window.PortalAvisos.linea() : ''}`;
  }
  function colocar() {
    const p = B.panel, b = document.querySelector('[data-campana][aria-expanded="true"]') || document.querySelector('[data-campana]');
    if (!p || !b) return;
    const hoja = window.innerWidth < 600;
    p.classList.toggle('pc-hoja', hoja); B.velo.classList.toggle('pc-hoja', hoja);
    if (hoja) { p.style.top = ''; p.style.right = ''; p.style.maxHeight = ''; return; }
    const r = b.getBoundingClientRect(), top = Math.round(r.bottom + 8);
    p.style.top = top + 'px';
    p.style.right = Math.max(12, Math.round(window.innerWidth - r.right)) + 'px';
    p.style.maxHeight = Math.max(240, Math.min(580, window.innerHeight - top - 16)) + 'px';
  }
  function abrir(b) {
    if (B.abierto) { cerrar(true); return; }
    B.abierto = true;
    document.querySelectorAll('[data-campana]').forEach(x => x.setAttribute('aria-expanded', String(x === b)));
    const v = document.createElement('div'); v.className = 'pc-velo'; v.setAttribute('data-pc-velo', '');
    const p = document.createElement('div'); p.className = 'pc-panel'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-labelledby', 'pcTit');
    document.body.append(v, p); B.velo = v; B.panel = p;
    pintarPanel(); colocar();
    requestAnimationFrame(() => { v.classList.add('ver'); p.classList.add('ver'); const f = p.querySelector('[data-pc-ir], [data-pc-todos]'); if (f) f.focus({ preventScroll: true }); });
  }
  function cerrar(foco) {
    if (!B.abierto) return;
    B.abierto = false;
    const p = B.panel, v = B.velo; B.panel = null; B.velo = null;
    const b = document.querySelector('[data-campana][aria-expanded="true"]');
    document.querySelectorAll('[data-campana]').forEach(x => x.setAttribute('aria-expanded', 'false'));
    [p, v].forEach(x => { if (!x) return; x.classList.remove('ver'); x.classList.add('sale'); setTimeout(() => x.remove(), 200); });
    if (foco && b) b.focus({ preventScroll: true });
  }
  function ir(id) {
    const a = lista().find(x => x.id === id); if (!a) { cerrar(true); return; }
    if (a.nuevo) marcar([a.id]);
    cerrar(false);
    if (a.ir && location.hash !== a.ir) location.hash = a.ir;
    else if (a.ir) C.pintar(true);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-campana]');
    if (b) { e.preventDefault(); abrir(b); return; }
    if (!B.abierto) return;
    const g = e.target.closest('[data-pc-ir]');
    if (g) { ir(g.dataset.pcIr); return; }
    if (e.target.closest('[data-pc-todos]')) { marcar(nuevos().map(a => a.id)); C.aviso('Listo: todos sus avisos quedaron como vistos.', 'ok', 2600); const f = B.panel && (B.panel.querySelector('[data-pc-ir]') || B.panel.querySelector('.pc-vistos > summary')); if (f) f.focus({ preventScroll: true }); return; }
    if (e.target.closest('[data-pc-velo]') || !e.target.closest('.pc-panel')) cerrar(false);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && B.abierto) { e.stopPropagation(); cerrar(true); } }, true);
  window.addEventListener('resize', () => { if (B.abierto) colocar(); });
  async function refrescar() {
    if (!C || !emp() || B.ocupado) return;
    B.ocupado = true;
    try { await C.refrescar(); if (perfil() && perfil().releerVistos) await perfil().releerVistos().catch(() => null); } catch (x) { } finally { B.ocupado = false; }
    actualizar();
  }
  function vigilar() {
    const h = document.getElementById('hojas');
    if (h) new MutationObserver(() => { if (B.abierto && h.querySelector('.pa-fondo')) cerrar(false); }).observe(h, { childList: true, subtree: true });
    clearInterval(B.t);
    B.t = setInterval(() => { if (document.visibilityState === 'visible' && !B.abierto) refrescar(); }, 180000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - B.visto > 60000) refrescar(); if (document.visibilityState !== 'visible') B.visto = Date.now(); });
  }
  return { iniciar: ctx => { C = ctx; vigilar(); }, boton, actualizar, marcar, cerrar, refrescar, nuevos: () => nuevos().length };
})();
