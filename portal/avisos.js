window.PortalAvisos = (() => {
  const ua = navigator.userAgent || '';
  const IPAD = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const IOS = IPAD || /iPhone|iPod/.test(ua);
  const ANDROID = /Android/.test(ua);
  const RUTAS = /^#\/(documentos|impuestos|citas|mensajes|pagos|mes|vencimientos)$/;
  const TEMAS = [
    ['documentos', 'Documentos e impuestos', 'Cuando la firma publica algo suyo'],
    ['citas', 'Citas y mensajes', 'Cita confirmada o cancelada, y cuando la firma le escribe'],
    ['pagos', 'Pagos y su plan', 'Pago confirmado o por revisar, y su plan por vencer'],
    ['pendientes', 'Pendientes y fechas', 'Lo que falta mandar y lo que vence en los próximos días']
  ];
  const K = { banda: 'm1a.avisos.banda', si: u => 'm1a.avisos.' + u, demo: 'm1a.demo.avisos' };
  const A = { puede: false, activo: false, temas: {}, equipos: [], listo: false, f: null, ocupado: false };
  let C = null, pend = null;

  const h0 = /^(#\/\w+)~(.+)$/.exec(location.hash);
  if (h0) { let e = ''; try { e = decodeURIComponent(h0[2]); } catch (x) { e = ''; } if (RUTAS.test(h0[1])) pend = { r: h0[1], e }; history.replaceState(null, '', location.pathname + location.search + (pend ? h0[1] : '#/')); }

  const demo = () => C.D.demo;
  const esApp = () => !!(window.PortalApp && window.PortalApp.esApp());
  const llave = () => (C && C.CFG && C.CFG.avisos) || '';
  const puede = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && window.isSecureContext;
  const lista = () => !!C && (demo() || !!llave());
  const hay = () => lista() && (demo() || A.puede);
  const iosSinApp = () => IOS && !esApp();
  const bloqueado = () => 'Notification' in window && Notification.permission === 'denied';
  const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    campana: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
    reloj: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    candado: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    listo: '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.2 2.4 2.4 4.6-4.8"/>'
  };
  const esteEquipo = () => IPAD ? 'este iPad' : IOS ? 'este iPhone' : ANDROID ? 'este teléfono' : 'esta computadora';
  function nombreEquipo() {
    const nav = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Navegador';
    if (IPAD) return 'iPad'; if (IOS) return 'iPhone';
    return (ANDROID ? 'Teléfono Android' : /Windows/.test(ua) ? 'Windows' : /Macintosh/.test(ua) ? 'Mac' : 'Computadora') + ' · ' + nav;
  }
  const deB64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const enB64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const conTope = (p, ms) => Promise.race([p, new Promise((_, mal) => setTimeout(() => mal(new Error('El equipo no respondió. Intente otra vez.')), ms))]);
  const registro = async () => conTope(navigator.serviceWorker.ready, 8000);
  const suscripcion = async () => { if (!puede()) return null; const r = await navigator.serviceWorker.getRegistration('./'); return r ? r.pushManager.getSubscription() : null; };

  const dLeer = () => Object.assign({ activo: false, temas: { documentos: true, citas: true, pagos: true, pendientes: true } }, C.leer(K.demo, {}));
  const dEstado = () => { const d = dLeer(); return { activo: d.activo, temas: d.temas, equipos: d.activo ? [{ id: 'd1', equipo: nombreEquipo(), creado: new Date().toISOString(), este: true }, ...(d.otro === false ? [] : [{ id: 'd2', equipo: 'iPhone', creado: new Date(Date.now() - 9 * 864e5).toISOString(), este: false }])] : [] }; };
  const tomar = e => { A.puede = demo() || !!(e && e.puede); A.activo = !!(e && e.activo); A.temas = (e && e.temas) || {}; A.equipos = (e && e.equipos) || []; A.listo = true; };

  async function suscribir() {
    const r = await registro();
    let s = await r.pushManager.getSubscription();
    const suya = s && s.options && s.options.applicationServerKey ? enB64(s.options.applicationServerKey) : '';
    if (s && suya && suya !== llave()) { await s.unsubscribe(); s = null; }
    if (!s) s = await conTope(r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: deB64(llave()) }), 20000);
    const k = s.toJSON().keys || {};
    try { tomar(await C.D.rpc('comun_avisos_activar', { p_endpoint: s.endpoint, p_p256dh: k.p256dh, p_auth: k.auth, p_equipo: nombreEquipo() })); }
    catch (e) { await s.unsubscribe().catch(() => null); throw e; }
    return r;
  }
  async function sincronizar() {
    if (!lista()) return;
    if (demo()) { tomar(dEstado()); repintar(); return; }
    const uid = C.D.uid; if (!uid) return;
    try {
      const s = await suscripcion();
      const e = await C.D.rpc('comun_avisos_estado', { p_endpoint: s ? s.endpoint : null });
      if (uid !== C.D.uid) return;
      if (s && !e.activo) { await s.unsubscribe().catch(() => null); C.poner(K.si(uid), 0); }
      tomar(e);
      if (!s && e.puede && puede() && !iosSinApp() && Notification.permission === 'granted' && C.leer(K.si(uid), 0)) await suscribir();
    } catch (x) { if (!A.equipos.length) A.listo = false; }
    repintar();
  }
  function repintar() {
    document.querySelectorAll('[data-pv-linea]').forEach(x => { x.outerHTML = linea(); });
    if (A.activo) document.querySelectorAll('.pv-banda').forEach(x => x.remove());
  }

  async function activar(b) {
    if (A.ocupado) return; A.ocupado = true;
    const t = b.textContent; b.disabled = true; b.textContent = 'Activando…'; error('');
    try {
      if (demo()) { C.poner(K.demo, Object.assign(dLeer(), { activo: true })); tomar(dEstado()); }
      else {
        const p = await Notification.requestPermission();
        if (p !== 'granted') { if (p === 'denied') { pintar(); return; } throw new Error('No se activaron: falta tocar «Permitir» en la pregunta de su equipo.'); }
        const r = await suscribir();
        C.poner(K.si(C.D.uid), 1);
        r.showNotification('Sus avisos quedaron activos', { body: 'Así le van a llegar en ' + esteEquipo() + '.', icon: 'marca/iconos/app-192-completo.png', tag: 'avisos-listo', lang: 'es', data: { r: '#/', e: '' } }).catch(() => null);
      }
      pintar(); repintar();
    } catch (x) { error(traducir(x)); }
    finally { A.ocupado = false; if (b.isConnected) { b.disabled = false; b.textContent = t; } }
  }
  const traducir = x => /push service|AbortError|registration failed/i.test(String(x && (x.name + ' ' + x.message))) ? 'Su navegador no pudo activar los avisos. Revise su internet o pruebe con Chrome, Edge o Safari.' : C.traducir(x).message;
  async function apagar(id) {
    const este = !id;
    try {
      if (demo()) { const d = dLeer(); if (este) d.activo = false; else d.otro = false; C.poner(K.demo, d); tomar(dEstado()); }
      else if (este) await soltar();
      else { await C.D.rpc('comun_avisos_quitar', { p_endpoint: null, p_id: id }); A.equipos = A.equipos.filter(x => x.id !== id); }
      pintar(); repintar();
      C.aviso(este ? 'Listo: ya no le llegan avisos en ' + esteEquipo() + '.' : 'Listo: ese equipo ya no recibe avisos.', 'ok', 3500);
    } catch (x) { error(traducir(x)); }
  }
  async function soltar() {
    const s = await suscripcion(), uid = C.D.uid;
    if (uid) C.poner(K.si(uid), 0);
    if (s) { const e = s.endpoint; await s.unsubscribe().catch(() => null); await C.D.rpc('comun_avisos_quitar', { p_endpoint: e, p_id: null }); }
    A.activo = false; A.equipos = A.equipos.filter(x => !x.este);
  }
  async function salir() { if (!lista() || demo()) return; try { await conTope(soltar(), 4000); } catch (x) { } A.puede = false; A.activo = false; A.equipos = []; A.listo = false; }
  async function fuera() { A.puede = false; A.activo = false; A.equipos = []; A.listo = false; if (A.f) A.f.cerrar(); if (!C || demo()) return; try { const s = await suscripcion(); if (s) await s.unsubscribe(); } catch (x) { } }

  const error = t => { const e = A.f && A.f.querySelector('[data-pv-error]'); if (e) { e.textContent = t; e.hidden = !t; } };
  const punto = (ic, t, d) => `<li><span class="pv-ic">${svg(I[ic])}</span><span><b>${t}</b><small>${d}</small></span></li>`;
  const btn = (c, at, t, ti) => `<button type="button" class="m-btn ${c} m-btn-sm" ${at} title="${ti}">${t}</button>`;
  function contenido() {
    const cerrar = btn('m-btn-secundario', 'data-cerrar', 'Cerrar', 'Cierra esta ventana');
    if (iosSinApp() && !demo()) return [`<p>En ${IPAD ? 'el iPad' : 'el iPhone'} los avisos funcionan con el portal puesto como app. Instálela, ábrala desde su icono y ahí toque «Activar avisos».</p>`, cerrar + btn('m-btn-primario', 'data-instalar data-cerrar', 'Instalar la app', 'Le muestra cómo poner el portal como app')];
    if (!puede() && !demo()) return ['<p>Este navegador no puede mostrar avisos. Abra el portal en Chrome, Edge o Safari al día y actívelos ahí.</p>', cerrar];
    if (bloqueado() && !demo()) {
      const p = IOS ? ['Abra Ajustes en su ' + (IPAD ? 'iPad' : 'iPhone') + ' y toque «Notificaciones».', 'Busque «ONE Control» y encienda «Permitir notificaciones».'] : ANDROID ? ['Mantenga el dedo sobre el icono de la app y toque «Información». Si usa el navegador, toque el icono junto a la dirección.', 'Entre en «Notificaciones» o «Permisos» y permítalas.'] : ['Toque el icono que está junto a la dirección de la página.', 'En «Notificaciones» escoja «Permitir».'];
      return [`<p>Los avisos del portal están bloqueados en ${esteEquipo()}. Se permiten desde su equipo:</p><ol class="pv-pasos">${p.map(x => `<li>${x}</li>`).join('')}<li>Regrese al portal y toque «Ya los permití».</li></ol>`, cerrar + btn('m-btn-primario', 'data-pv-otra', 'Ya los permití', 'Vuelve a revisar si ya se pueden activar')];
    }
    if (!A.activo) return [`<p>Le avisamos en la pantalla de ${esteEquipo()}, aunque el portal esté cerrado.</p>
      <ul class="pv-puntos">${punto('campana', 'Solo lo suyo', 'Documentos, citas, mensajes, pagos, pendientes y fechas. Después escoge cuáles.')}${punto('reloj', 'En horario de oficina', 'De lunes a viernes de 8:00 a 17:30 y los sábados de 8:00 a 12:00.')}${punto('candado', 'Discretos', 'No muestran montos, NIT ni nombres de documentos.')}</ul>
      <p class="m-texto-suave">Al tocar «Activar avisos», su equipo le pregunta si lo permite.</p>`, btn('m-btn-secundario', 'data-cerrar', 'Ahora no', 'Cierra sin activar nada') + btn('m-btn-primario', 'data-pv-activar', 'Activar avisos', 'Su equipo le pregunta si permite los avisos')];
    const otros = A.equipos.filter(x => !x.este);
    return [`<p class="pv-si">${svg(I.listo)}<span>Activos en ${esteEquipo()}.</span></p>
      <div class="pv-temas" role="group" aria-label="Qué avisos quiere recibir">${TEMAS.map(([k, n, d]) => `<button type="button" role="switch" class="pv-tema" data-pv-tema="${k}" aria-checked="${A.temas[k] !== false}" title="Enciende o apaga estos avisos en todos sus equipos"><span><b>${n}</b><small>${d}</small></span><i aria-hidden="true"></i></button>`).join('')}</div>
      <p class="m-texto-suave">Llegan de lunes a viernes de 8:00 a 17:30 y los sábados de 8:00 a 12:00.</p>
      ${otros.length ? `<div class="pv-otros"><h4>También en</h4><ul>${otros.map(x => `<li><span>${C.esc(x.equipo)}</span>${btn('m-btn-fantasma', `data-pv-quitar="${C.esc(x.id)}"`, 'Quitar', 'Ese equipo deja de recibir avisos')}</li>`).join('')}</ul></div>` : ''}`,
      btn('m-btn-secundario', 'data-pv-apagar', 'Apagar aquí', 'Deja de mandar avisos a este equipo') + btn('m-btn-primario', 'data-cerrar', 'Listo', 'Cierra esta ventana')];
  }
  function pintar() {
    const f = A.f; if (!f) return; const [c, b] = contenido(), z = f.querySelector('.pa-hoja-c');
    z.innerHTML = c + '<p class="erp-error pa-error" data-pv-error role="alert" hidden></p>';
    f.querySelector('.pa-btns-fin').innerHTML = b;
  }
  const tecla = e => { if (e.key === 'Escape' && A.f) { e.stopImmediatePropagation(); A.f.cerrar(); } };
  function abrir() {
    if (!hay() || A.f) return;
    if (window.PortalCampana) window.PortalCampana.cerrar(false);
    const f = C.hoja('Avisos en su equipo', '', ''), cierra = f.cerrar;
    f.querySelector('.pa-hoja').classList.add('pv-hoja');
    A.f = f; f.cerrar = () => { A.f = null; window.removeEventListener('keydown', tecla, true); cierra(); };
    f.addEventListener('click', e => { if (A.f && (e.target === f || e.target.closest('[data-cerrar]'))) { e.stopImmediatePropagation(); f.cerrar(); } }, true);
    window.addEventListener('keydown', tecla, true);
    f.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      if ('pvActivar' in b.dataset) activar(b);
      else if ('pvApagar' in b.dataset) { b.disabled = true; await apagar(); b.disabled = false; }
      else if (b.dataset.pvQuitar) { b.disabled = true; await apagar(b.dataset.pvQuitar); }
      else if ('pvOtra' in b.dataset) { if (bloqueado()) error('Todavía aparecen bloqueados. Si ya los permitió, cierre el portal y ábralo otra vez.'); else pintar(); }
      else if (b.dataset.pvTema) tema(b);
    });
    pintar();
    const p = f.querySelector('.pa-btns-fin .m-btn-primario'); if (p) p.focus({ preventScroll: true });
  }
  async function tema(b) {
    const k = b.dataset.pvTema, v = b.getAttribute('aria-checked') !== 'true';
    b.setAttribute('aria-checked', String(v)); A.temas[k] = v; error('');
    try { if (demo()) C.poner(K.demo, Object.assign(dLeer(), { temas: Object.assign({}, A.temas) })); else await C.D.rpc('comun_avisos_temas_guardar', { p_temas: { [k]: v } }); }
    catch (x) { A.temas[k] = !v; if (b.isConnected) b.setAttribute('aria-checked', String(!v)); error(traducir(x)); }
  }

  function linea() {
    if (!hay()) return '';
    return `<button type="button" class="pv-linea" data-pv-linea data-pv-abrir${A.activo ? ' data-si' : ''} title="${A.activo ? 'Escoja qué avisos recibe o apáguelos' : 'Reciba estos avisos aunque el portal esté cerrado'}">${svg(I[A.activo ? 'listo' : 'campana'])}<span><b>${A.activo ? 'Avisos activos en ' + esteEquipo() : 'Activar avisos en ' + esteEquipo()}</b><small>${A.activo ? 'Toque para escoger cuáles o apagarlos' : 'Le llegan aunque el portal esté cerrado'}</small></span></button>`;
  }
  function banda(ruta) {
    if (ruta || !hay() || !A.listo || A.activo || !esApp() || !puede() || bloqueado() || C.leer(K.banda, 0)) return '';
    return `<div class="pp-banda pv-banda" role="status"><span class="pp-banda-i" aria-hidden="true">${svg(I.campana)}</span><p><b>Entérese sin abrir el portal.</b> Le avisamos cuando la firma publique algo, le escriba o tenga una fecha cerca.</p><div class="pp-banda-b"><button type="button" class="m-btn m-btn-primario m-btn-sm" data-pv-abrir title="Le explica qué le llega y a qué horas antes de activarlos">Activar avisos</button><button type="button" class="pp-banda-x" data-pv-no aria-label="No mostrar más este aviso" title="No mostrar más este aviso. Queda en la campanita">×</button></div></div>`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-pv-abrir], [data-pv-no]'); if (!b || !C) return;
    e.preventDefault();
    if ('pvNo' in b.dataset) { C.poner(K.banda, 1); const z = b.closest('.pv-banda'); if (z) z.remove(); return; }
    abrir();
  });
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => {
    const d = e.data && e.data.portalAvisos; if (!d || !C) return;
    if (d.tipo === 'nuevo') { if (window.PortalCampana && window.PortalCampana.refrescar) window.PortalCampana.refrescar(); return; }
    if (d.tipo !== 'ir') return;
    pend = { r: RUTAS.test(d.r) ? d.r : '#/', e: String(d.e || '') };
    if (C.yo()) C.ir(pend.e, pend.r); else history.replaceState(null, '', location.pathname + location.search + pend.r);
  });
  return {
    iniciar: c => { C = c; }, sincronizar, salir, fuera, linea, banda, abrir,
    empresa: ver => { const e = pend ? pend.e : ''; if (!ver) pend = null; return e; }
  };
})();
