(() => {
  const CFG = window.PORTAL_CONFIG || {};
  const SB = CFG.supabase || {};
  const URL_SB = String(SB.url || '').trim().replace(/\/+$/, '');
  const LLAVE = String(SB.llave || '').trim();
  const NUBE = !!(URL_SB && LLAVE);
  const ES_FIRMA = document.body.dataset.pagina === 'firma' || /\/firma\/?$/.test(location.pathname);
  const SB_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
  const SB_SRI = 'sha384-GFr3yTh5lJznCbZfpTtXnwboFsxqtTQoeTZCRHhE0579KrRmlCzen5AA8ohaB5ug';
  const K = { modo: 'm1a.modo', demo: 'm1a.demo', emp: 'm1a.empresa', env: 'm1a.envios.', bor: 'm1a.borrador.' };
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const MC = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const DS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const DEN = [['200', 'Billete Q 200', 200], ['100', 'Billete Q 100', 100], ['50', 'Billete Q 50', 50], ['20', 'Billete Q 20', 20], ['10', 'Billete Q 10', 10], ['5', 'Billete Q 5', 5], ['1b', 'Billete Q 1', 1], ['1', 'Moneda Q 1', 1], ['0.50', 'Moneda 50 centavos', 0.5], ['0.25', 'Moneda 25 centavos', 0.25], ['0.10', 'Moneda 10 centavos', 0.1], ['0.05', 'Moneda 5 centavos', 0.05], ['0.01', 'Moneda 1 centavo', 0.01]];
  const EST_ACC = { abierto: ['Sin empezar', 'medio'], proceso: ['En proceso', 'medio'], implementado: ['Implementada', 'ok'], aceptado: ['Riesgo aceptado', ''] };
  const TIPO_TXT = { checklist: 'Checklist de la visita', plan: 'Respuesta al plan de acción', requerimiento: 'Respuesta a un requerimiento', arqueo: 'Arqueo de caja', conteo: 'Conteo de inventario', autoeval: 'Autoevaluación de control interno' };
  const CONSTANCIA = 'Firmo electrónicamente este documento conforme al Decreto 47-2008 del Congreso de la República de Guatemala, Ley para el Reconocimiento de las Comunicaciones y Firmas Electrónicas. Declaro que leí su contenido, que lo que respondí es cierto, que los datos que escribo son míos y verdaderos, y que acepto que esta firma tenga para mí el mismo valor que mi firma manuscrita.';

  const $app = document.getElementById('app');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nl = s => esc(s).replace(/\n/g, '<br>');
  const num = v => { const n = parseFloat(String(v == null ? '' : v).replace(/[^\d.-]/g, '')); return isFinite(n) ? n : 0; };
  const qq = n => (n < 0 ? '−' : '') + 'Q ' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const hoy = () => iso(new Date());
  const dd = f => { const [y, m, d] = String(f).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
  const fLarga = f => { const d = dd(f); return `${DS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`; };
  const fCorta = f => { const d = dd(f); return `${d.getDate()} ${MC[d.getMonth()]} ${d.getFullYear()}`; };
  const fHora = t => { const d = new Date(t); if (isNaN(d)) return ''; return d.toLocaleString('es-GT', { timeZone: 'America/Guatemala', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }); };
  const pl = (n, u, v) => `${n} ${n === 1 ? u : v}`;
  const leer = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } };
  const poner = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return; } };
  const quitar = k => { try { localStorage.removeItem(k); } catch (e) { return; } };
  const limpio = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const soloDig = s => String(s == null ? '' : s).replace(/\D/g, '');

  async function sha(t) {
    if (!(window.crypto && crypto.subtle)) return '';
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(t)));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  }

  const ICO = {
    inicio: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
    calendario: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    plan: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3 6 1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17"/>',
    envios: '<path d="M3 13h5l2 3h4l2-3h5"/><path d="M5 5h14l2 8v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6Z"/>',
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    luna: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>',
    salir: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4"/><path d="M10 17l5-5-5-5M15 12H3"/>',
    documentos: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    ojo: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    bajar: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    carpeta: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
    pagos: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6.5 15h4"/>'
  };
  const ico = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;

  function modoActual() { if (window.MonterrosoTema) return document.documentElement.dataset.modo === 'oscuro' ? 'oscuro' : 'claro'; const m = leer(K.modo, ''); return m === 'oscuro' ? 'oscuro' : 'claro'; }
  function aplicarModo() { const m = modoActual(); if (!window.MonterrosoTema) document.documentElement.dataset.modo = m; const t = document.querySelector('meta[name="theme-color"]'); if (t) t.content = (window.MonterrosoTema && getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()) || (m === 'oscuro' ? '#170f12' : '#f7f2ea'); }
  aplicarModo();
  document.addEventListener('monterroso:tema', () => { aplicarModo(); poner(K.modo, modoActual()); const b = document.getElementById('bTema'); if (b) b.title = modoActual() === 'oscuro' ? 'Cambia a modo claro' : 'Cambia a modo oscuro'; });

  function aviso(t, tipo, ms) {
    const caja = document.getElementById('avisos'); if (!caja) return;
    const el = document.createElement('div'); el.className = 'pa-aviso' + (tipo ? ' ' + tipo : ''); el.textContent = t; caja.appendChild(el);
    setTimeout(() => el.remove(), ms || 4200);
  }
  function hoja(titulo, cuerpo, botones) {
    const raiz = document.getElementById('hojas');
    const f = document.createElement('div'); f.className = 'pa-fondo';
    f.innerHTML = `<div class="pa-hoja" role="dialog" aria-modal="true" aria-label="${esc(titulo)}"><h3>${esc(titulo)}</h3><div class="pa-hoja-c">${cuerpo}</div><div class="pa-btns pa-btns-fin">${botones}</div></div>`;
    raiz.appendChild(f);
    const cerrar = () => { f.remove(); document.removeEventListener('keydown', tecla); };
    const tecla = e => { if (e.key === 'Escape') cerrar(); };
    document.addEventListener('keydown', tecla);
    f.addEventListener('click', e => { if (e.target === f || e.target.closest('[data-cerrar]')) cerrar(); });
    const pri = f.querySelector('input, textarea, select, button'); if (pri) pri.focus({ preventScroll: true });
    f.cerrar = cerrar;
    return f;
  }
  function confirmar(titulo, texto, boton, alSi) {
    const f = hoja(titulo, `<p>${texto}</p>`, `<button type="button" class="m-btn m-btn-secundario m-btn-sm" data-cerrar title="Regresa sin hacer nada">Cancelar</button><button type="button" class="m-btn m-btn-primario m-btn-sm" data-si title="${esc(boton)}">${esc(boton)}</button>`);
    f.querySelector('[data-si]').addEventListener('click', async ev => { const b = ev.currentTarget; b.disabled = true; try { const r = await alSi(); if (r !== false) f.cerrar(); } finally { b.disabled = false; } });
  }
  const SES_FIN = 'Su sesión terminó. Vuelva a entrar con su correo y contraseña.', SIN_PERM = 'Esto no se pudo abrir con su acceso. Salga y vuelva a entrar; si sigue, avise a la firma.';
  const traducir = e => {
    const m = String((e && (e.message || e.error_description)) || e || '');
    if (/invalid login credentials/i.test(m)) return new Error('El correo o la contraseña no son correctos.');
    if (/email not confirmed/i.test(m)) return new Error('Su acceso falta confirmarlo. Avise a la firma.');
    if (/password should be at least/i.test(m)) return new Error('La contraseña debe tener por lo menos 8 letras o números.');
    if (/rate limit|too many/i.test(m)) return new Error('Se hicieron muchos intentos seguidos. Espere unos minutos.');
    if (/failed to fetch|networkerror|load failed/i.test(m)) return new Error('No hay conexión con la nube. Revise su internet.');
    if (/jwt expired|invalid jwt|PGRST30[13]|not authenticated|refresh token/i.test(m + ' ' + String(e && e.code || ''))) return new Error(SES_FIN);
    if (/permission denied|row-level security/i.test(m)) return new Error(SIN_PERM);
    const ing = (m.match(/\b(the|for|not|does|could|failed|denied|invalid|column|relation|violates|unexpected|function|table|duplicate|key|null|value|fetch|request|permission|exist|found|unauthorized|error)\b/gi) || []).length;
    if (ing >= 2 || /\bPGRST\d+\b/.test(m)) return new Error('No se pudo completar en este momento. Intente otra vez; si sigue, avise a la firma.');
    return new Error(m || 'Algo falló. Intente otra vez.');
  };

  const DEMO_EMP = 'demo-empresa', DEMO_AUD = 'demo-auditoria', DEMO_AREA = 'demo-empresa-area', DEMO_FIRMA = 'demo-firma';
  function demoDocs() {
    const h = Date.now(), d = n => new Date(h + n * 864e5).toISOString();
    return [
      { empresa_id: DEMO_EMP, id: 'dd1', carpeta: 'Estados financieros', titulo: 'Estados financieros a octubre', nombre: 'Estados financieros Oct.pdf', tipo: 'application/pdf', tamano: 482304, nota: 'Incluye el balance general y el estado de resultados.', publicado: d(-10), vence: d(80) },
      { empresa_id: DEMO_EMP, id: 'dd2', carpeta: 'Impuestos', titulo: 'IVA de septiembre', nombre: 'IVA Sep.pdf', tipo: 'application/pdf', tamano: 119808, nota: '', publicado: d(-25), vence: d(5) },
      { empresa_id: DEMO_EMP, id: 'dd3', carpeta: 'Informes', titulo: 'Informe de auditoría interna del tercer trimestre', nombre: 'Informe T3.pdf', tipo: 'application/pdf', tamano: 903168, nota: '', publicado: d(-3), vence: d(170) },
      { empresa_id: DEMO_FIRMA, id: 'dd4', carpeta: 'Planilla', titulo: 'Planilla de noviembre', nombre: 'Planilla Nov.xlsx', tipo: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', tamano: 58368, nota: 'Revise los descuentos de IGSS antes de pagar.', publicado: d(-1), vence: d(29) },
      { empresa_id: DEMO_FIRMA, id: 'dd5', carpeta: 'Estados financieros', titulo: 'Estados financieros a octubre', nombre: 'Estados financieros Oct.pdf', tipo: 'application/pdf', tamano: 402304, nota: '', publicado: d(-12), vence: d(78) }
    ];
  }
  const demoReal = e => e === DEMO_AREA ? DEMO_EMP : e;
  const demoAreaDe = e => e === DEMO_AREA ? 'a-teso' : '';
  function demoAE(d) {
    const ae = (id, aid, area, Q) => ({ empresa_id: DEMO_EMP, id: 'ae:' + id, auditoria_id: DEMO_AUD, clase: 'visita', area_id: aid, datos: { tipo: 'autoeval', autoeval_id: id, titulo: 'Autoevaluación de control interno', area_id: aid, area, per: String(new Date().getFullYear()), periodo: 'Año ' + new Date().getFullYear(), lim: d(20), fecha: d(20), estado: 'autoeval', secciones: Q.map(([t, L]) => [t, L.map(x => x[1])]), qids: Q.map(([, L]) => L.map(x => x[0])), comps: Q.map(([, , c]) => c) } });
    const amb = ['Ambiente de control', [['g1', '¿Las funciones de cada puesto del área están por escrito y el personal las conoce?'], ['g2', '¿El personal del área firmó el código de ética o el reglamento interno?']], 'amb'];
    const rie = ['Evaluación de riesgos', [['g3', '¿El área tiene identificados por escrito sus riesgos principales?'], ['g4', '¿Cuando cambia algo importante (personal, sistema, leyes) se revisan los riesgos?']], 'rie'];
    const inf = ['Información y comunicación', [['g5', '¿La información que produce el área llega completa y a tiempo a contabilidad?'], ['g6', '¿El personal sabe a quién avisar si ve un error o un posible fraude?']], 'inf'];
    const sup = ['Actividades de supervisión', [['g7', '¿El jefe del área revisa el trabajo de su equipo y deja constancia?'], ['g8', '¿Lo que señaló la auditoría anterior ya se corrigió?']], 'sup'];
    return [
      ae('dae1', 'a-teso', 'Tesorería: caja y bancos', [amb, rie, ['Actividades de control', [['t1', '¿El efectivo que se recibe se deposita completo a más tardar el día hábil siguiente?'], ['t2', '¿Las conciliaciones bancarias se hacen cada mes y las firma otra persona?'], ['t3', '¿Los pagos llevan dos firmas o dos autorizaciones según el monto?'], ['t4', '¿La caja chica se arquea sin aviso por alguien que no la maneja?']], 'act'], inf, sup]),
      ae('dae2', 'a-ventas', 'Ventas y cobros', [amb, rie, ['Actividades de control', [['v1', '¿Toda venta tiene su factura FEL el mismo día?'], ['v2', '¿Las anulaciones y notas de crédito las autoriza alguien distinto de quien vende?'], ['v3', '¿Los créditos a clientes tienen límite aprobado y se respeta?']], 'act'], inf, sup])
    ];
  }
  function demoSemilla() {
    const d = n => { const x = new Date(); x.setDate(x.getDate() + n); while (x.getDay() === 0 || x.getDay() === 6) x.setDate(x.getDate() + 1); return iso(x); };
    const teso = [['Tesorería: caja y bancos', ['¿El efectivo del día se deposita completo y a tiempo?', '¿Las conciliaciones bancarias del último mes están hechas, firmadas y revisadas?', '¿Los cheques y transferencias llevan dos firmas o dos autorizaciones según la política?', '¿La chequera y los tokens bancarios están bajo llave y con responsable?', '¿Los vales de caja chica tienen factura y autorización?']]];
    const ventas = [['Ventas y cobros', ['¿Toda venta del día tiene su factura FEL?', '¿Las anulaciones y notas de crédito tienen autorización y motivo escrito?', '¿El cierre de caja del día cuadra con lo facturado?', '¿Los créditos a clientes tienen límite aprobado y se respetan?']]];
    const bod = [['Bodega e inventarios', ['¿Las entradas a bodega tienen documento de recepción firmado?', '¿Las salidas tienen requisición o factura?', '¿La bodega tiene acceso restringido y responsable?', '¿Se hacen conteos periódicos y se ajustan con autorización?']]];
    const vis = (id, f, aid, area, sec, est) => ({ empresa_id: DEMO_EMP, id: `v:${id}:${aid}`, auditoria_id: DEMO_AUD, clase: 'visita', area_id: aid, datos: { visita_id: id, fecha: f, estado: est || 'programada', area_id: aid, area, quien: 'Lic. Antonio Monterroso', secciones: sec } });
    return {
      empresa: 'Empresa de Ejemplo, S. A.',
      pub: [
        vis('dv1', d(-12), 'a-teso', 'Tesorería: caja y bancos', teso, 'hecha'),
        vis('dv2', d(5), 'a-teso', 'Tesorería: caja y bancos', teso),
        vis('dv2', d(5), 'a-ventas', 'Ventas y cobros', ventas),
        vis('dv3', d(19), 'a-bod', 'Bodega e inventarios', bod),
        vis('dv4', d(40), 'a-ventas', 'Ventas y cobros', ventas),
        { empresa_id: DEMO_EMP, id: 'h:dh1', auditoria_id: DEMO_AUD, clase: 'recomendacion', area_id: 'a-teso', datos: { hallazgo_id: 'dh1', n: 1, titulo: 'Las conciliaciones bancarias no se firman ni se revisan', area: 'Tesorería: caja y bancos', nivel: 'Alto', cond: 'Las conciliaciones de agosto a octubre están hechas pero nadie las revisó ni firmó.', recom: 'Que el contador firme cada conciliación al terminarla y que la gerencia la revise y firme dentro de los 10 días siguientes al cierre del mes.', acciones: [{ id: 'dc1', accion: 'Firmar y revisar las conciliaciones de cada mes', resp: 'Contador general', cargo: 'Contabilidad', fecha: d(10), estado: 'abierto' }, { id: 'dc2', accion: 'Revisar las conciliaciones atrasadas de agosto a octubre', resp: 'Gerente financiero', cargo: 'Finanzas', fecha: d(-3), estado: 'proceso', vencida: true }] } },
        { empresa_id: DEMO_EMP, id: 'h:dh2', auditoria_id: DEMO_AUD, clase: 'recomendacion', area_id: 'a-bod', datos: { hallazgo_id: 'dh2', n: 2, titulo: 'Las salidas de bodega no llevan requisición', area: 'Bodega e inventarios', nivel: 'Medio', cond: 'De 20 salidas revisadas, 7 no tenían requisición firmada.', recom: 'Que toda salida de bodega lleve requisición firmada por el jefe del área que pide.', acciones: [{ id: 'dc3', accion: 'Usar el formato de requisición en toda salida', resp: 'Encargado de bodega', cargo: 'Bodega', fecha: d(25), estado: 'abierto' }] } },
        { empresa_id: DEMO_EMP, id: 'r:dr1', auditoria_id: DEMO_AUD, clase: 'requerimiento', area_id: 'a-teso', datos: { req_id: 'dr1', texto: 'Envíen el saldo de cada cuenta bancaria al cierre de noviembre y quién firma en cada una.', area: 'Tesorería: caja y bancos', lim: d(4) } },
        { empresa_id: DEMO_EMP, id: 'r:dr2', auditoria_id: DEMO_AUD, clase: 'requerimiento', area_id: null, datos: { req_id: 'dr2', texto: '¿Hubo cambios de personal en puestos que manejan dinero o inventario este mes? Indiquen quién entró y quién salió.', area: '', lim: d(8) } },
        { empresa_id: DEMO_EMP, id: 'f:arqueo', auditoria_id: DEMO_AUD, clase: 'formulario', area_id: null, datos: { tipo: 'arqueo', titulo: 'Arqueo de caja' } },
        { empresa_id: DEMO_EMP, id: 'f:conteo', auditoria_id: DEMO_AUD, clase: 'formulario', area_id: null, datos: { tipo: 'conteo', titulo: 'Conteo de inventario' } },
        ...demoAE(d)
      ],
      buzon: [], recibos: []
    };
  }
  const demoDatos = () => {
    let x = leer(K.demo, null); if (!x || !Array.isArray(x.pub)) { x = demoSemilla(); poner(K.demo, x); }
    if (!Array.isArray(x.docs)) { x.docs = demoDocs(); poner(K.demo, x); }
    if (!x.pub.some(p => /^ae:/.test(String(p.id || '')))) { const d = n => { const y = new Date(); y.setDate(y.getDate() + n); while (y.getDay() === 0 || y.getDay() === 6) y.setDate(y.getDate() + 1); return iso(y); }; x.pub.push(...demoAE(d)); poner(K.demo, x); }
    return x;
  };

  const portalesDe = r => {
    if (!r) return r;
    const M = new Map(), sin = [];
    (r.empresas || []).forEach(e => {
      const s = e.sistema || 'assurance'; if (s === 'mone' && !sin.includes(e.empresa)) sin.push(e.empresa); if (s !== 'assurance' && s !== 'firma') return;
      const docs = e.rol !== 'area', y = M.get(e.empresa_id);
      if (!y) M.set(e.empresa_id, Object.assign({}, e, { aud: s === 'assurance', docs, firma: s === 'firma' && docs }));
      else if (s === 'assurance' && !y.aud) M.set(e.empresa_id, Object.assign({}, e, { aud: true, docs: y.docs || docs, firma: y.firma }));
      else { y.docs = y.docs || docs; if (s === 'firma' && docs) y.firma = true; }
    });
    return Object.assign({}, r, { empresas: [...M.values()], sinAbrir: sin });
  };
  const D = {
    sb: null, demo: !NUBE, uid: '', temp: !NUBE && /[?&]temporal\b/.test(location.search),
    async iniciar() {
      if (D.demo) return;
      if (!(window.supabase && window.supabase.createClient)) await new Promise((ok, mal) => { const s = document.createElement('script'); s.src = SB_JS; s.integrity = SB_SRI; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = () => mal(new Error('No se pudo abrir la conexión con la nube. Revise su internet.')); document.head.appendChild(s); });
      D.sb = window.supabase.createClient(URL_SB, LLAVE, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'm1a-portal-auth' } });
      D.sb.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') setTimeout(hojaClaveNueva, 50); if (ev === 'SIGNED_OUT' && D.uid) setTimeout(fueraSesion, 0); });
      const { data } = await D.sb.auth.getSession();
      D.uid = data && data.session ? data.session.user.id : '';
      D.temp = !!(data && data.session && (data.session.user.user_metadata || {}).clave_temporal);
    },
    async rpc(fn, args) { const { data, error } = await D.sb.rpc(fn, args); if (error) throw traducir(error); return data; },
    async hola() {
      if (D.demo) return portalesDe({ correo: 'demostracion@ejemplo.com', empresas: [{ empresa_id: DEMO_EMP, empresa: demoDatos().empresa, rol: 'admin', nombre: 'Usuario de demostración' }, { empresa_id: DEMO_AREA, empresa: demoDatos().empresa, rol: 'area', area_id: 'a-teso', area: 'Tesorería: caja y bancos', nombre: 'Ana Lucía Ramírez' }, { empresa_id: DEMO_FIRMA, empresa: 'Comercial Ejemplo, S. A.', rol: 'admin', nombre: 'Usuario de demostración', sistema: 'firma' }] });
      if (!D.uid) return null;
      return D.rpc('comun_hola', {}).then(portalesDe);
    },
    async entrar(correo, clave) { const r = await D.sb.auth.signInWithPassword({ email: limpio(correo).toLowerCase(), password: clave }); if (r.error) throw traducir(r.error); D.uid = r.data.user.id; D.temp = !!((r.data.user.user_metadata || {}).clave_temporal); return D.hola(); },
    async aceptar(correo, codigo, clave, nombre) {
      const email = limpio(correo).toLowerCase();
      const confirmar = async () => { const c = await D.sb.rpc('comun_confirmar_codigo', { p_correo: email, p_codigo: codigo }); if (c.error || c.data !== true) throw new Error('Su acceso quedó creado, pero falta confirmarlo. Revise el código o avise a la firma.'); const z = await D.sb.auth.signInWithPassword({ email, password: clave }); if (z.error) throw traducir(z.error); return z; };
      let r = await D.sb.auth.signInWithPassword({ email, password: clave });
      if (r.error && /email not confirmed/i.test(r.error.message || '')) r = await confirmar();
      if (r.error) {
        if (!/invalid login credentials/i.test(r.error.message || '')) throw traducir(r.error);
        let s = await D.sb.auth.signUp({ email, password: clave, options: { data: { nombre: limpio(nombre) }, emailRedirectTo: location.origin + location.pathname } });
        if (s.error) { if (/already (been )?registered|already exists/i.test(s.error.message || '')) throw new Error('Ese correo ya tiene acceso: escriba la contraseña que ya usa.'); throw traducir(s.error); }
        if (!s.data.session) s = await confirmar();
        r = s;
      }
      D.uid = r.data.user.id;
      const h = await D.rpc('comun_aceptar', { p_codigo: codigo, p_nombre: limpio(nombre) }); if (h && h.error) throw new Error(h.error); return portalesDe(h);
    },
    async olvide(correo) { const r = await D.sb.auth.resetPasswordForEmail(limpio(correo).toLowerCase(), { redirectTo: location.origin + location.pathname }); if (r.error) throw traducir(r.error); },
    async claveNueva(clave) { if (D.demo) { D.temp = false; return; } const r = await D.sb.auth.updateUser({ password: clave, data: { clave_temporal: false } }); if (r.error) throw traducir(r.error); D.temp = false; },
    async salir() { if (window.PortalAvisos) await window.PortalAvisos.salir(); D.uid = ''; if (!D.demo) await D.sb.auth.signOut(); },
    async publicado(emp) {
      if (D.demo) { const a = demoAreaDe(emp); return demoDatos().pub.filter(p => p.empresa_id === demoReal(emp) && (!a || !p.area_id || p.area_id === a)); }
      const { data, error } = await D.sb.from('assurance_publicado').select('id, auditoria_id, clase, area_id, datos, publicado').eq('empresa_id', emp);
      if (error) throw traducir(error); return data || [];
    },
    async buzon(emp) {
      if (D.demo) return demoDatos().buzon.filter(b => b.empresa_id === demoReal(emp));
      const { data, error } = await D.sb.from('assurance_buzon').select('id, tipo, ref, hash, enviado, enviado_nombre').eq('empresa_id', emp).order('enviado', { ascending: false }).limit(200);
      if (error) throw traducir(error); return data || [];
    },
    async documentos(emp) {
      if (D.demo) return (demoDatos().docs || []).filter(x => x.empresa_id === demoReal(emp));
      const { data, error } = await D.sb.from('comun_documentos').select('id, carpeta, titulo, nombre, tipo, tamano, nota, vence, publicado').eq('empresa_id', emp).order('publicado', { ascending: false }).limit(500);
      if (error) throw error; return data || [];
    },
    async abrirDoc(id, bajar) {
      const x = await D.rpc('comun_documento_abrir', { p_id: id, p_descarga: !!bajar });
      if (!x || !x.archivo) throw new Error('Este documento ya no está disponible. Pídalo a la firma.');
      const { data, error } = await D.sb.storage.from('comun-documentos').createSignedUrl(x.archivo, 300, bajar ? { download: x.nombre || true } : undefined);
      if (error || !data || !data.signedUrl) throw traducir(error || new Error('No se pudo abrir el documento. Intente otra vez.'));
      return data.signedUrl;
    },
    async recibos(emp) {
      if (D.demo) return demoDatos().recibos.filter(b => b.empresa_id === demoReal(emp));
      const { data, error } = await D.sb.from('assurance_recibos').select('id, fecha, hash').eq('empresa_id', emp).order('fecha', { ascending: false }).limit(500);
      if (error) throw traducir(error); return data || [];
    },
    async enviar(emp, aud, tipo, ref, datos) {
      if (D.demo) {
        const x = demoDatos(), id = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), hash = await sha(JSON.stringify(datos)), en = new Date().toISOString();
        const pr = x.pub.find(p => p.id === ref); x.buzon.push({ id, empresa_id: demoReal(emp), auditoria_id: aud, tipo, ref, area_id: pr ? pr.area_id : null, hash, datos, enviado: en, enviado_nombre: emp === DEMO_AREA ? 'Ana Lucía Ramírez' : 'Usuario de demostración' }); poner(K.demo, x);
        setTimeout(() => { const y = demoDatos(), i = y.buzon.findIndex(b => b.id === id); if (i < 0) return; const b = y.buzon.splice(i, 1)[0]; y.recibos.push({ id: b.id, empresa_id: b.empresa_id, fecha: new Date().toISOString(), hash: b.hash }); poner(K.demo, y); if (/^#\/(envios)?$/.test(location.hash || '#/')) pintar(); }, 6000);
        return { id, hash, enviado: en };
      }
      return D.rpc('assurance_enviar', { p_empresa: emp, p_auditoria: aud, p_tipo: tipo, p_ref: ref || '', p_datos: datos });
    }
  };

  const S = { yo: null, emp: null, pub: [], buzon: [], recibos: [], docs: [], docC: '', docQ: '', cargado: 0 };
  const rolTxt = m => m.rol === 'admin' ? 'Administrador de la empresa' : m.rol === 'usuario' ? 'Usuario de la empresa' : 'Encargado de área' + (m.area ? ' · ' + m.area : '');
  const conAud = () => !S.emp || S.emp.aud !== false;
  const esAE = p => !!(p && p.clase === 'visita' && p.datos && p.datos.tipo === 'autoeval');
  const deClase = c => S.pub.filter(p => p.clase === c && !esAE(p));
  const autoevals = () => S.pub.filter(esAE).sort((a, b) => String(a.datos.area || '').localeCompare(String(b.datos.area || '')));
  const veArea = p => !S.emp || S.emp.rol === 'admin' || !S.emp.area_id || !p.area_id || p.area_id === S.emp.area_id;
  const audActual = () => { const p = S.pub[0]; return p ? p.auditoria_id : ''; };
  const misEnvios = () => leer(K.env + (D.uid || 'demo') + '.' + (S.emp ? S.emp.empresa_id : ''), []);
  const guardarEnvio = x => { const k = K.env + (D.uid || 'demo') + '.' + S.emp.empresa_id, l = leer(k, []); l.unshift(x); poner(k, l.slice(0, 300)); };
  const borKey = k => K.bor + (S.emp ? S.emp.empresa_id : '') + '.' + k;

  function fueraSesion() {
    if (!S.yo) return;
    D.uid = ''; S.yo = null; S.emp = null;
    if (window.PortalAvisos) window.PortalAvisos.fuera();
    if (window.PortalCampana) window.PortalCampana.cerrar(false);
    document.querySelectorAll('#hojas .pa-fondo, .pa-aviso').forEach(x => x.remove());
    history.replaceState(null, '', location.pathname + location.search);
    vistaEntrar(SES_FIN);
  }
  const AVC = { t: '', en: 0 };
  async function avisoCarga(er, fondo) {
    const t = traducir(er).message;
    if ((t === SES_FIN || t === SIN_PERM) && !D.demo && D.sb) { const { data } = await D.sb.auth.getSession().catch(() => ({})); if (!(data && data.session)) { fueraSesion(); return; } }
    if (fondo || (t === AVC.t && Date.now() - AVC.en < 4000)) return;
    AVC.t = t; AVC.en = Date.now(); aviso(t, 'mal', 7000);
  }
  async function cargar(forzar, fondo) {
    if (!S.emp) return;
    if (!forzar && Date.now() - S.cargado < 20000) return;
    if (!D.demo && D.sb) { const { data } = await D.sb.auth.getSession(); if (!(data && data.session)) { fueraSesion(); return; } }
    const e = S.emp.empresa_id;
    const aud = conAud(), sinTabla = er => /does not exist|schema cache|PGRST205|42P01/i.test(String(er && (er.message || er.code) || ''));
    const docs = S.emp.docs ? D.documentos(e).catch(er => { if (!sinTabla(er)) avisoCarga(er, fondo); return []; }) : [];
    const [pub, bz, rc, dc] = await Promise.all([aud ? D.publicado(e) : [], aud ? D.buzon(e) : [], aud ? D.recibos(e) : [], docs]);
    S.pub = pub.filter(veArea); S.buzon = bz; S.recibos = rc; S.docs = dc; S.cargado = Date.now();
    if (S.emp && verPagos()) await window.PortalPagos.cargar(e, forzar).catch(er => avisoCarga(er, fondo));
    if (S.emp && PF()) await window.PortalFirma.cargar(e, forzar).catch(er => avisoCarga(er, fondo));
  }

  const estadoEnvio = x => {
    if (S.buzon.some(b => b.id === x.id)) return ['En camino a la firma', 'medio', ''];
    const r = S.recibos.find(b => b.id === x.id);
    if (r) return ['Recibido por la firma', 'ok', fHora(r.fecha)];
    if (Date.now() - new Date(x.enviado).getTime() > 30 * 864e5) return ['Recibido por la firma', 'ok', 'El recibo ya no se muestra después de 30 días'];
    return ['Recibido por la firma', 'ok', ''];
  };
  const ultimoDe = ref => misEnvios().find(x => x.ref === ref);

  const TIT = { '#/': 'Inicio', '#/calendario': 'Calendario de visitas', '#/plan': 'Plan de acción', '#/envios': 'Mis envíos', '#/autoeval': 'Autoevaluación de control interno', '#/documentos': 'Documentos', '#/pagos': 'Mi plan y pagos' };
  const verPagos = () => !!(window.PortalPagos && S.emp && S.emp.rol === 'admin');
  const PF = () => !!(window.PortalFirma && S.emp && S.emp.firma);
  const iniciales = t => String(t || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase() || 'M';
  const botonModo = () => `<button type="button" id="bTema" data-modo title="${modoActual() === 'oscuro' ? 'Cambia a modo claro' : 'Cambia a modo oscuro'}" aria-label="Cambiar entre claro y oscuro"><svg class="ico-luna" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO.luna}</svg><svg class="ico-sol" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO.sol}</svg></button>`;
  const mone = (sub, cls) => `<span class="erp-mone ${cls || 'erp-mone-menu'}" role="img" aria-label="M ONE ${esc(sub)}"><span class="m-logo" aria-hidden="true"></span><span class="erp-mone-t" aria-hidden="true"><b>ONE</b><small>${esc(sub)}</small></span></span>`;
  const monePortada = () => `<span class="erp-mone erp-mone-acceso" role="img" aria-label="M ONE · Monterroso"><span class="m-logo" aria-hidden="true"></span><span class="erp-mone-t" aria-hidden="true"><b><i>O</i><i>N</i><i>E</i></b><small>MONTERROSO</small></span></span>`;
  const cinta = t => `<div class="pa-cinta" role="note"><b>Falta conectar la nube.</b><span>${t}</span></div>`;
  function marco(cuerpo, ruta) {
    const m = S.emp, otras = (S.yo && S.yo.empresas || []).length > 1;
    const aud = m.aud !== false;
    const fir = PF() ? window.PortalFirma.nav() : [], docN = m.docs ? [['#/documentos', 'documentos', 'Documentos']] : [], pag = verPagos() ? [['#/pagos', 'pagos', 'Mi plan y pagos']] : [];
    const grupos = aud ? [['Portal del cliente', [['#/', 'inicio', 'Inicio'], ['#/calendario', 'calendario', 'Calendario'], ['#/plan', 'plan', 'Plan de acción'], ['#/envios', 'envios', 'Mis envíos'], ...(fir.length ? [] : [...docN, ...pag])]], ...(fir.length ? [['Con la firma', [fir[0], ...docN, ...fir.slice(1), ...pag]]] : [])]
      : [['Portal del cliente', fir.length ? [['#/', 'inicio', 'Inicio'], fir[0], ...docN, ...fir.slice(1), ...pag] : [...(m.docs ? [['#/', 'documentos', 'Documentos']] : []), ...pag]]];
    const tit = (window.PortalFirma && window.PortalFirma.TIT[ruta]) || (ruta === '#/pagos' || ruta === '#/documentos' ? TIT[ruta] : aud || PF() ? TIT[ruta] || 'Inicio' : 'Documentos');
    return `<div class="erp-luces" aria-hidden="true"></div><div class="m-app" id="vApp" data-lateral="">
      <nav class="m-lateral" aria-label="Menú del portal" data-aud="" data-aud-mod="assurance">${mone(aud ? 'Assurance' : 'Firma')}
        <div id="menu">${grupos.map(([g, L]) => `<div class="m-grupo">${g}</div>` + L.map(([h, i, t, n]) => `<a href="${h}" title="Abre ${t.toLowerCase()}" ${ruta === h ? 'aria-current="page"' : ''}>${ico(i)}<span class="m-txt">${t}</span>${n ? `<span class="pf-nav-n" title="${n} ${h === '#/mes' ? 'por mandar' : h === '#/impuestos' ? 'vencidos' : 'sin leer'}">${n}</span>` : ''}<svg class="m-flecha" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></a>`).join('')).join('')}</div>
        ${window.PortalApp ? window.PortalApp.menu() : ''}<div class="m-lateral-pie"><button type="button" class="erp-perfil-btn" id="bPerfil" ${window.PortalPerfil ? 'data-perfil title="Su portal: sus colores, sus datos y sus avisos"' : otras ? 'data-empresa title="Cambia a otra empresa a la que tiene acceso"' : `title="${esc(m.empresa)} · ${esc(rolTxt(m))}"`}>${window.PortalPerfil ? window.PortalPerfil.avatar(m) : `<span class="m-avatar" aria-hidden="true">${esc(iniciales(m.nombre || m.empresa))}</span>`}<span class="m-txt"><b>${esc((window.PortalPerfil && window.PortalPerfil.nombre()) || m.nombre || m.empresa)}</b><span>${esc(rolTxt(m))}</span></span></button>${botonModo()}<button type="button" id="bSalir" data-salir title="Cierra su sesión en este equipo" aria-label="Salir">${ico('salir')}</button></div>
      </nav>
      <header class="erp-barra-mes" id="barraMes" data-enc="1" data-aud=""><button type="button" id="bmMenu" class="erp-bm-menu" data-menu aria-expanded="false" title="Abre el menú" aria-label="Abrir el menú"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
        <div class="aud-bm" role="group"><span class="erp-bm-etq">Empresa</span><span class="aud-bm-elegir"><span>${esc(m.empresa)}</span></span></div>
        <div class="erp-bm-donde" id="bmDonde"><span>Portal del cliente</span><i>›</i><b>${esc(tit)}</b></div>${window.PortalCampana ? window.PortalCampana.boton() : ''}</header>
      <main id="contenido" class="m-contenido"><div class="aud-vista">
        <div class="m-encabezado-pantalla"><div><span class="m-etiqueta">${esc(aud ? CFG.auditoria || 'M ONE Assurance' : 'Portal de la firma')}</span><span class="erp-enc-tit" role="heading" aria-level="1"><b>${esc(tit)}</b><button type="button" class="erp-recargar" data-recargar title="Trae lo último que publicó la firma" aria-label="Actualizar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg></button></span></div></div>
        <div class="aud-app aud-in pa-cuerpo">${D.demo ? cinta('Esto es una demostración con datos de ejemplo: lo que llene y envíe se queda en este equipo.') : ''}${cuerpo}</div>
      </div></main>
    </div><div class="erp-menu-velo" data-menu-velo></div>`;
  }

  function vistaInicio() {
    const V = deClase('visita'), H = deClase('recomendacion'), R = deClase('requerimiento'), F = deClase('formulario'), h0 = hoy();
    const prox = V.filter(p => p.datos.estado === 'programada' && p.datos.fecha >= h0).sort((a, b) => a.datos.fecha.localeCompare(b.datos.fecha));
    const accAb = H.flatMap(p => (p.datos.acciones || []).filter(c => c.estado === 'abierto' || c.estado === 'proceso'));
    const reqPend = R.filter(p => !ultimoDe(p.id));
    const camino = misEnvios().filter(x => S.buzon.some(b => b.id === x.id)).length;
    const nombre = ((window.PortalPerfil && window.PortalPerfil.nombre()) || S.emp.nombre || '').split(' ')[0];
    const pend = [
      ...reqPend.map(p => ({ h: '#/req/' + encodeURIComponent(p.id), t: p.datos.texto, s: `Requerimiento${p.datos.lim ? ' · para el ' + fCorta(p.datos.lim) : ''}${p.datos.area ? ' · ' + p.datos.area : ''}`, c: p.datos.lim && p.datos.lim < h0 ? ['Atrasado', 'mal'] : ['Por responder', 'medio'] })),
      ...H.flatMap(p => (p.datos.acciones || []).filter(c => (c.estado === 'abierto' || c.estado === 'proceso') && c.fecha && c.fecha <= iso(new Date(Date.now() + 30 * 864e5))).map(c => ({ h: '#/rec/' + encodeURIComponent(p.id), t: c.accion, s: `Plan de acción · ${p.datos.area || ''} · vence el ${fCorta(c.fecha)}`, c: c.fecha < h0 ? ['Vencida', 'mal'] : ['Por vencer', 'medio'] }))),
      ...prox.filter(p => (p.datos.secciones || []).length && !ultimoDe(p.id) && p.datos.fecha <= iso(new Date(Date.now() + 21 * 864e5))).map(p => ({ h: '#/visita/' + encodeURIComponent(p.id), t: 'Checklist de ' + p.datos.area, s: 'Visita del ' + fLarga(p.datos.fecha), c: ['Puede llenarlo antes', ''] })),
      ...autoevals().filter(p => !ultimoDe(p.id)).map(p => ({ h: '#/autoeval/' + encodeURIComponent(p.id), t: 'Autoevaluación de ' + p.datos.area, s: `Control interno · ${p.datos.periodo || ''}${p.datos.lim ? ' · para el ' + fCorta(p.datos.lim) : ''}`, c: estadoAE(p) }))
    ];
    const kp = (h, v, t, s) => `<a class="aud-card aud-kpi pa-kpi" href="${h}" title="${esc(s)}"><span class="aud-eti">${t}</span><b>${v}</b><small>${esc(s)}</small></a>`;
    return `<section class="aud-card aud-heroe"><div class="aud-heroe-t"><span class="aud-eti">${esc(CFG.sub || 'Portal del cliente')}</span><h2>${nombre ? 'Hola, ' + esc(nombre) : 'Bienvenido'}</h2><p class="m-texto-suave">Aquí ve las visitas de auditoría interna, las recomendaciones abiertas y lo que la firma le pide. Lo que llene llega a la firma; no se suben documentos.</p></div></section>
      <div class="aud-kpis">${kp('#/calendario', prox.length ? fCorta(prox[0].datos.fecha).split(' ').slice(0, 2).join(' ') : '—', 'Próxima visita', prox.length ? prox[0].datos.area : 'Sin visitas publicadas')}${kp('#/plan', accAb.length, 'Acciones abiertas', pl(H.length, 'recomendación', 'recomendaciones'))}${kp('#/', reqPend.length, 'Requerimientos', reqPend.length ? 'Por responder' : 'Todo respondido')}${kp('#/envios', camino, 'En camino', camino ? 'Todavía no los recibe la firma' : 'Todo recibido')}</div>
      <section class="aud-card pa-tarjeta"><div class="aud-in-lcab"><h3>Lo que le pide la firma</h3><span class="m-texto-suave">${pl(pend.length, 'pendiente', 'pendientes')}</span></div>
        ${pend.length ? `<div class="aud-in-lista">${pend.map(x => `<a class="aud-in-fila pa-fila pa-fila-btn" href="${x.h}" title="Abre para responder"><span class="aud-in-n"><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span><span class="aud-in-est pa-chips"><span class="aud-chip ${x.c[1]}">${x.c[0]}</span><span class="pa-flecha" aria-hidden="true">›</span></span></a>`).join('')}</div>` : '<p class="m-texto-suave">No hay nada pendiente por ahora.</p>'}</section>
      ${tarjetaAE()}
      ${PF() ? window.PortalFirma.tarjetas() : ''}
      ${tarjetaDocs()}
      ${verPagos() ? window.PortalPagos.tarjeta() : ''}
      ${F.length ? `<section class="aud-card pa-tarjeta"><h3>Formularios</h3><p class="m-texto-suave">Para los arqueos y conteos que hace la empresa entre visitas. La firma los revisa en la siguiente visita.</p><div class="pa-btns">${F.map(p => `<a class="m-btn m-btn-secundario" href="#/${p.datos.tipo === 'arqueo' ? 'arqueo' : 'conteo'}" title="Abre el formulario de ${esc((p.datos.titulo || '').toLowerCase())}">${esc(p.datos.titulo || TIPO_TXT[p.datos.tipo])}</a>`).join('')}</div></section>` : ''}`;
  }

  const preguntasAE = v => (v.secciones || []).flatMap(([t, Q], si) => Q.map((q, qi) => ({ k: ((v.qids || [])[si] || [])[qi] || si + '.' + qi, t: q, c: (v.comps || [])[si] || '', s: t, si })));
  const borradorAE = p => { const b = leer(borKey(p.id), {}), R = b.r || {}; return preguntasAE(p.datos).filter(q => R[q.k] && R[q.k].r).length; };
  function estadoAE(p) {
    const u = ultimoDe(p.id); if (u) return ['Enviada', 'ok'];
    const n = borradorAE(p), tot = preguntasAE(p.datos).length;
    if (p.datos.lim && p.datos.lim < hoy()) return ['Atrasada', 'mal'];
    return n ? [`A medias · ${n} de ${tot}`, 'medio'] : ['Por contestar', 'medio'];
  }
  function tarjetaAE() {
    const L = autoevals(); if (!L.length) return '';
    const adm = S.emp.rol === 'admin';
    return `<section class="aud-card pa-tarjeta"><div class="aud-in-lcab"><h3>${adm ? 'Autoevaluación por área' : 'Autoevaluación de su área'}</h3><span class="m-texto-suave">${pl(L.filter(p => !ultimoDe(p.id)).length, 'por enviar', 'por enviar')}</span></div>
      <p class="m-texto-suave">${adm ? 'Un cuestionario corto de control interno por área. Cada encargado contesta el de su área; usted puede ver y contestar todos.' : 'Un cuestionario corto sobre cómo se controla el trabajo de su área. Conteste con franqueza: lo que no se cumple ayuda a mejorar.'} Puede guardar y seguir después; lo contestado se queda en este equipo hasta que lo envíe.</p>
      <div class="aud-in-lista">${L.map(p => { const v = p.datos, u = ultimoDe(p.id), c = estadoAE(p), n = preguntasAE(v).length; return `<a class="aud-in-fila pa-fila pa-fila-btn" href="#/autoeval/${encodeURIComponent(p.id)}" title="${u ? 'Abre la autoevaluación que ya envió; puede mandar otra' : 'Abre la autoevaluación para contestarla'}"><span class="aud-in-n"><b>${esc(v.area)}</b><small>${esc(v.periodo || '')} · ${pl(n, 'pregunta', 'preguntas')}${v.lim ? ' · para el ' + esc(fCorta(v.lim)) : ''}${u ? ' · enviada el ' + esc(fHora(u.enviado)) : ''}</small></span><span class="aud-in-est pa-chips"><span class="aud-chip ${c[1]}">${esc(c[0])}</span><span class="pa-flecha" aria-hidden="true">›</span></span></a>`; }).join('')}</div></section>`;
  }

  const CARP_DOC = ['Estados financieros', 'Impuestos', 'Informes', 'Contratos', 'Planilla', 'Otros'];
  const tamTxt = b => { const n = +b || 0; return n >= 1048576 ? (n / 1048576).toFixed(1).replace(/\.0$/, '') + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; };
  const nrmD = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const docVis = x => (!S.docC || x.carpeta === S.docC) && (!S.docQ || nrmD([x.titulo, x.nombre, x.carpeta, x.nota].join(' ')).includes(nrmD(S.docQ)));
  function filaDoc(x, lista) {
    const dias = Math.ceil((new Date(x.vence) - Date.now()) / 864e5), fl = t => fCorta(iso(new Date(t)));
    const ext = (String(x.nombre || '').split('.').pop() || '').toLowerCase(), tp = ext === 'pdf' ? 'pdf' : /^xlsx?$|^csv$/.test(ext) ? 'xls' : /^docx?$/.test(ext) ? 'doc' : /^(png|jpe?g|webp|heic)$/.test(ext) ? 'img' : /^(zip|rar)$/.test(ext) ? 'zip' : 'otro';
    return `<div class="aud-in-fila pa-fila pa-dcs" data-doc="${esc(x.id)}"${lista && !docVis(x) ? ' hidden' : ''}><span class="pa-dcs-tipo" data-t="${tp}" aria-hidden="true">${tp === 'otro' ? 'DOC' : tp.toUpperCase()}</span><span class="aud-in-n"><b>${esc(x.titulo)}</b><small>${esc(x.carpeta)} · ${esc(x.nombre)} · ${tamTxt(x.tamano)}</small><small>Publicado el ${esc(fl(x.publicado))} · lo puede ver hasta el ${esc(fl(x.vence))}</small>${x.nota ? `<small class="pa-dcs-nota">${nl(x.nota)}</small>` : ''}</span>
      <span class="pa-chips pa-dcs-acc">${dias <= 7 ? `<span class="aud-chip medio" title="Se quita de aquí el ${esc(fl(x.vence))}; descárguelo si lo necesita">Vence pronto</span>` : ''}<button type="button" class="m-btn m-btn-secundario m-btn-sm pa-dcs-b" data-doc-ver="${esc(x.id)}" title="Abre ${esc(x.titulo)} en otra pestaña">${ico('ojo')}<span>Ver</span></button><button type="button" class="m-btn m-btn-sm m-btn-salida pa-dcs-b" data-doc-bajar="${esc(x.id)}" title="Guarda ${esc(x.nombre)} en este equipo">${ico('bajar')}<span>Descargar</span></button></span></div>`;
  }
  function vistaDocumentos() {
    const L = S.docs, hay = CARP_DOC.filter(c => L.some(x => x.carpeta === c));
    if (S.docC && !hay.includes(S.docC)) S.docC = '';
    const intro = `<section class="aud-card pa-tarjeta"><h2>Documentos</h2><p class="m-texto-suave">Lo que la firma le comparte: estados financieros, impuestos, informes y demás. Cada documento se puede ver por un tiempo; después se quita de aquí, pero la firma lo sigue guardando. Si necesita uno que ya no está, pídalo a la firma.</p></section>`;
    if (!L.length) return intro + '<section class="aud-card pa-tarjeta"><p class="m-texto-suave">La firma todavía no le ha compartido documentos.</p></section>';
    const fil = hay.length > 1 ? `<div class="pa-btns pa-dcs-fil" role="group" aria-label="Carpetas">${[['', 'Todas', L.length], ...hay.map(c => [c, c, L.filter(x => x.carpeta === c).length])].map(([k, t, n]) => `<button type="button" class="pa-dcs-c" data-doc-c="${esc(k)}" aria-pressed="${S.docC === k}" title="${k ? 'Muestra solo ' + esc(t) : 'Muestra todos los documentos'}">${esc(t)} · ${n}</button>`).join('')}</div>` : '';
    const busca = L.length > 12 ? `<label class="m-campo pa-campo pa-dcs-q"><span class="sr-only">Buscar documentos</span><input class="m-entrada" type="search" id="docQ" placeholder="Buscar por título, carpeta o nota" value="${esc(S.docQ)}" autocomplete="off"></label>` : '';
    const n = L.filter(docVis).length;
    const gr = [...new Set(L.map(x => x.carpeta))].sort((a, b) => (CARP_DOC.indexOf(a) + 1 || 99) - (CARP_DOC.indexOf(b) + 1 || 99));
    return intro + `<section class="aud-card pa-tarjeta pa-dcs-lista">${fil}${busca}<div class="aud-in-lista" data-doc-lista>${gr.map(c => { const G = L.filter(x => x.carpeta === c); return `<div class="pa-dcs-g" data-doc-g${G.some(docVis) ? '' : ' hidden'}><h4 class="pa-dcs-gt">${ico('carpeta')}<span>${esc(c)}</span><small>· ${G.length}</small></h4>${G.map(x => filaDoc(x, true)).join('')}</div>`; }).join('')}</div><p class="m-texto-suave" data-doc-nada${n ? ' hidden' : ''}>No hay documentos con ese filtro.</p></section>`;
  }
  function tarjetaDocs() {
    if (!S.emp.docs || !S.docs.length) return '';
    const L = S.docs.slice(0, 3);
    return `<section class="aud-card pa-tarjeta"><div class="aud-in-lcab"><h3>Documentos de la firma</h3><span class="m-texto-suave">${pl(S.docs.length, 'documento', 'documentos')}</span></div><div class="aud-in-lista">${L.map(x => filaDoc(x, false)).join('')}</div>${S.docs.length > L.length ? `<div class="pa-btns"><a class="m-btn m-btn-secundario m-btn-sm" href="#/documentos" title="Abre todos los documentos que le compartió la firma">Ver todos · ${S.docs.length}</a></div>` : ''}</section>`;
  }
  function filtrarDocs() {
    let n = 0;
    document.querySelectorAll('[data-doc-lista] [data-doc]').forEach(f => { const x = S.docs.find(d => d.id === f.dataset.doc), v = !!x && docVis(x); f.hidden = !v; if (v) n++; });
    document.querySelectorAll('[data-doc-c]').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.docC === S.docC)));
    document.querySelectorAll('[data-doc-g]').forEach(g => { g.hidden = !g.querySelector('[data-doc]:not([hidden])'); });
    const z = document.querySelector('[data-doc-nada]'); if (z) z.hidden = n > 0;
  }
  async function abrirDoc(b) {
    const bajar = 'docBajar' in b.dataset, id = b.dataset.docVer || b.dataset.docBajar;
    if (D.demo) { aviso('En la demostración no hay archivo que abrir.', '', 3500); return; }
    const v = bajar ? null : window.open('', '_blank');
    if (v) v.opener = null;
    b.disabled = true;
    try {
      const u = await D.abrirDoc(id, bajar);
      if (bajar) { const a = document.createElement('a'); a.href = u; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); }
      else if (v) v.location = u; else window.open(u, '_blank', 'noopener');
    } catch (e) { if (v) v.close(); aviso(traducir(e).message, 'mal', 7000); }
    finally { b.disabled = false; }
  }

  function vistaCalendario() {
    const V = deClase('visita').slice().sort((a, b) => a.datos.fecha.localeCompare(b.datos.fecha));
    if (!V.length) return '<section class="aud-card pa-tarjeta"><h2>Calendario de visitas</h2><p class="m-texto-suave">La firma todavía no ha publicado visitas.</p></section>';
    const porVis = new Map(); V.forEach(p => { const k = p.datos.visita_id; if (!porVis.has(k)) porVis.set(k, []); porVis.get(k).push(p); });
    const meses = new Map(); [...porVis.values()].forEach(l => { const m = l[0].datos.fecha.slice(0, 7); if (!meses.has(m)) meses.set(m, []); meses.get(m).push(l); });
    const h0 = hoy();
    return `<section class="aud-card pa-tarjeta"><h2>Calendario de visitas</h2><p class="m-texto-suave">Las visitas de auditoría interna que la firma programó. Antes de cada visita puede llenar el checklist de su área; el auditor lo revisa con usted.</p></section>
      ${[...meses.entries()].map(([m, L]) => { const d0 = dd(m + '-01'); return `<section class="aud-card pa-tarjeta pa-mes"><h3>${MESES[d0.getMonth()].replace(/^./, c => c.toUpperCase())} ${d0.getFullYear()}</h3>${L.map(l => { const v = l[0].datos, d = dd(v.fecha), hecha = v.estado === 'hecha' || v.fecha < h0;
        return `<div class="pa-dia${hecha ? ' hecha' : ''}"><span class="pa-dia-f"><small>${DS[d.getDay()].slice(0, 3)}</small><b>${d.getDate()}</b></span><div class="aud-in-n"><b>${esc(l.map(x => x.datos.area).join(' · '))}</b><small>${hecha ? (v.estado === 'hecha' ? 'Visita hecha' : 'Fecha pasada') : 'Programada'}${v.quien ? ' · ' + esc(v.quien) : ''}</small>
          ${!hecha ? `<div class="pa-btns">${l.filter(x => (x.datos.secciones || []).length).map(x => { const u = ultimoDe(x.id); return `<a class="m-btn m-btn-secundario m-btn-sm" href="#/visita/${encodeURIComponent(x.id)}" title="Abre el checklist de ${esc(x.datos.area)} para llenarlo antes de la visita">${u ? 'Checklist enviado · ver' : 'Llenar el checklist'}${l.length > 1 ? ' · ' + esc(x.datos.area) : ''}</a>`; }).join('')}</div>` : ''}</div></div>`; }).join('')}</section>`; }).join('')}`;
  }

  function vistaPlan() {
    const H = deClase('recomendacion').slice().sort((a, b) => (+a.datos.n || 0) - (+b.datos.n || 0)), h0 = hoy();
    if (!H.length) return '<section class="aud-card pa-tarjeta"><h2>Plan de acción</h2><p class="m-texto-suave">No hay recomendaciones abiertas publicadas.</p></section>';
    const nv = n => n === 'Alto' ? 'mal' : n === 'Medio' ? 'medio' : 'ok';
    return `<section class="aud-card pa-tarjeta"><h2>Plan de acción</h2><p class="m-texto-suave">Las recomendaciones de la auditoría interna que siguen abiertas. Cuente cómo van: el avance, lo que ya hicieron y si necesitan otra fecha. La firma lo revisa en la siguiente visita.</p></section>
      ${H.map(p => { const x = p.datos, u = ultimoDe(p.id); return `<section class="aud-card pa-tarjeta"><div class="aud-in-lcab"><span class="aud-eti">Hallazgo ${esc(x.n)}${x.area ? ' · ' + esc(x.area) : ''}</span>${x.nivel ? `<span class="aud-chip ${nv(x.nivel)}">Riesgo ${esc(x.nivel.toLowerCase())}</span>` : ''}</div><h3>${esc(x.titulo)}</h3>${x.recom ? `<p><b>Recomendación:</b> ${nl(x.recom)}</p>` : ''}
        <div class="aud-in-lista">${(x.acciones || []).map(c => { const ve = (c.estado === 'abierto' || c.estado === 'proceso') && c.fecha && c.fecha < h0, e = EST_ACC[c.estado] || EST_ACC.abierto; return `<div class="aud-in-fila pa-fila"><span class="aud-in-n"><b>${esc(c.accion)}</b><small>${esc([c.resp, c.cargo].filter(Boolean).join(' · ') || 'Sin responsable')}${c.fecha ? ' · para el ' + fCorta(c.fecha) : ''}</small></span><span class="aud-chip ${ve ? 'mal' : e[1]}">${ve ? 'Vencida' : e[0]}</span></div>`; }).join('')}</div>
        <div class="pa-btns">${u ? `<span class="m-texto-suave">Último avance enviado el ${esc(fHora(u.enviado))}</span>` : ''}<a class="m-btn m-btn-secundario ${u ? '' : 'pa-btn-primario'} m-btn-sm" href="#/rec/${encodeURIComponent(p.id)}" title="Abre el formulario para contar cómo va esta recomendación">${u ? 'Enviar otro avance' : 'Contar cómo va'}</a></div></section>`; }).join('')}`;
  }

  function vistaEnvios() {
    const L = misEnvios();
    const otros = S.emp.rol === 'admin' ? S.buzon.filter(b => !L.some(x => x.id === b.id)) : [];
    return `<section class="aud-card pa-tarjeta"><h2>Mis envíos</h2><p class="m-texto-suave">Lo que envió desde este equipo. «En camino» quiere decir que la firma todavía no lo baja a su sistema; «Recibido por la firma» ya quedó guardado allá y se borró de la nube. El recibo se ve por 30 días.</p>
      <div class="pa-btns"><button type="button" class="m-btn m-btn-secundario m-btn-sm" data-recargar title="Vuelve a preguntar a la nube si la firma ya recibió sus envíos">Actualizar</button></div></section>
      <section class="aud-card pa-tarjeta">${L.length ? `<div class="aud-in-lista">${L.map(x => { const [t, c, s] = estadoEnvio(x); return `<div class="aud-in-fila pa-fila"><span class="aud-in-n"><b>${esc(x.titulo || TIPO_TXT[x.tipo])}</b><small>Enviado el ${esc(fHora(x.enviado))}${s ? ' · ' + esc(s) : ''}</small><small class="pa-cifra" title="Código de integridad del envío (SHA-256)">${esc((x.hash || '').slice(0, 16))}…</small></span><span class="aud-chip ${c}">${t}</span></div>`; }).join('')}</div>` : '<p class="m-texto-suave">Todavía no ha enviado nada desde este equipo.</p>'}</section>
      ${otros.length ? `<section class="aud-card pa-tarjeta"><h3>En camino de otras personas de la empresa</h3><div class="aud-in-lista">${otros.map(b => `<div class="aud-in-fila pa-fila"><span class="aud-in-n"><b>${esc(TIPO_TXT[/^ae:/.test(String(b.ref || '')) ? 'autoeval' : b.tipo] || b.tipo)}</b><small>${esc(b.enviado_nombre || '')} · ${esc(fHora(b.enviado))}</small></span><span class="aud-chip medio">En camino</span></div>`).join('')}</div></section>` : ''}`;
  }

  const volver = (h, t) => `<a class="m-btn m-btn-fantasma m-btn-sm" href="${h}" title="Regresa sin enviar; lo escrito queda guardado en este equipo">‹ ${t}</a>`;
  const pieEnviar = (txt, tit) => `<div class="pa-btns pa-btns-fin"><button type="submit" class="m-btn m-btn-primario" title="${esc(tit)}">${esc(txt)}</button></div>`;

  function vistaVisita(id) {
    const p = S.pub.find(x => x.id === id && x.clase === 'visita' && !esAE(x)); if (!p) return noEsta();
    const v = p.datos, b = leer(borKey(id), {}), u = ultimoDe(id);
    return `${volver('#/calendario', 'Calendario')}<section class="aud-card pa-tarjeta"><span class="aud-eti">Checklist · visita del ${esc(fLarga(v.fecha))}</span><h2>${esc(v.area)}</h2><p class="m-texto-suave">Conteste lo que sabe. Si algo no se cumple, escriba qué pasa. El auditor lo revisa con usted el día de la visita.${u ? ' Ya envió este checklist el ' + esc(fHora(u.enviado)) + '; si lo envía otra vez, la firma ve los dos.' : ''}</p></section>
      <form class="aud-card pa-tarjeta pa-form" data-form="checklist" data-ref="${esc(id)}">${(v.secciones || []).map(([t, Q], si) => `${t && t !== v.area ? `<p class="pa-sec">${esc(t)}</p>` : ''}${Q.map((q, qi) => { const k = si + '.' + qi, x = b[k] || {}; return `<fieldset class="pa-q pa-fs"><legend class="sr-only">${esc(q)}</legend><b>${esc(q)}</b><div class="pa-opciones">${[['si', 'Sí'], ['no', 'No'], ['na', 'No aplica']].map(([r, t2]) => `<label class="pa-op ${r}"><input type="radio" name="r${k}" value="${r}" ${x.r === r ? 'checked' : ''} data-k="${k}"><span>${t2}</span></label>`).join('')}</div><label class="m-campo pa-campo"><span class="sr-only">Nota</span><input class="m-entrada" data-n="${k}" value="${esc(x.n || '')}" placeholder="${x.r === 'no' ? 'Qué pasa (obligatorio si es No)' : 'Nota (opcional)'}"></label></fieldset>`; }).join('')}`).join('')}
        <p class="erp-error pa-error" data-error hidden></p>${pieEnviar('Enviar el checklist', 'Envía sus respuestas a la firma')}</form>`;
  }

  const OP_AE = [['si', 'Sí'], ['parte', 'En parte'], ['no', 'No'], ['na', 'No aplica']];
  const notaAE = r => r === 'no' || r === 'parte' ? 'Qué pasa (obligatorio)' : 'Comentario (opcional)';
  function vistaAutoeval(id) {
    const p = S.pub.find(x => x.id === id && esAE(x)); if (!p) return noEsta();
    const v = p.datos, b = leer(borKey(id), {}), R = b.r || {}, u = ultimoDe(id), Q = preguntasAE(v);
    const quien = b.quien != null ? b.quien : (S.emp.nombre || ''), cargo = b.cargo != null ? b.cargo : '';
    let sec = -1;
    return `${volver('#/', 'Inicio')}<section class="aud-card pa-tarjeta"><span class="aud-eti">Autoevaluación de control interno · ${esc(v.periodo || '')}${v.lim ? ' · para el ' + esc(fLarga(v.lim)) : ''}</span><h2>${esc(v.area)}</h2><p class="m-texto-suave">Son ${pl(Q.length, 'pregunta', 'preguntas')} sobre cómo se controla el trabajo de su área, ordenadas por los cinco componentes del control interno (COSO 2013). Conteste «Sí», «En parte», «No» o «No aplica». Si contesta «No» o «En parte», cuente qué pasa. Lo que contesta se guarda en este equipo mientras llena: puede seguir después.${u ? ' Ya la envió el ' + esc(fHora(u.enviado)) + '; si la envía otra vez, la firma ve las dos.' : ''}</p></section>
      <form class="aud-card pa-tarjeta pa-form" data-form="autoeval" data-ref="${esc(id)}" novalidate>
        <div class="pa-dos"><label class="m-campo pa-campo"><span>Quién contesta</span><input class="m-entrada" data-h="quien" value="${esc(quien)}" autocomplete="name" required></label><label class="m-campo pa-campo"><span>Cargo</span><input class="m-entrada" data-h="cargo" value="${esc(cargo)}" autocomplete="organization-title" placeholder="Por ejemplo: Jefe de tesorería" required></label></div>
        <div class="pa-ae-avance" data-avance aria-live="polite"></div>
        ${Q.map(q => { const x = R[q.k] || {}, cab = q.si !== sec ? (sec = q.si, `<p class="pa-sec">${esc(q.s)}</p>`) : ''; return `${cab}<fieldset class="pa-q pa-fs"><legend class="sr-only">${esc(q.t)}</legend><b>${esc(q.t)}</b><div class="pa-opciones">${OP_AE.map(([r, t2]) => `<label class="pa-op ${r}"><input type="radio" name="r${esc(q.k)}" value="${r}" ${x.r === r ? 'checked' : ''} data-k="${esc(q.k)}"><span>${t2}</span></label>`).join('')}</div><label class="m-campo pa-campo"><span class="sr-only">Comentario</span><input class="m-entrada" data-n="${esc(q.k)}" value="${esc(x.n || '')}" placeholder="${notaAE(x.r)}"></label></fieldset>`; }).join('')}
        <p class="erp-error pa-error" data-error hidden></p>
        <div class="pa-btns pa-btns-fin"><button type="button" class="m-btn m-btn-secundario" data-seguir title="Guarda lo contestado en este equipo y regresa al inicio; puede seguir después">Guardar y seguir después</button><button type="submit" class="m-btn m-btn-primario" title="Envía la autoevaluación a la firma">Enviar la autoevaluación</button></div></form>`;
  }

  function vistaRec(id) {
    const p = S.pub.find(x => x.id === id && x.clase === 'recomendacion'); if (!p) return noEsta();
    const x = p.datos, b = leer(borKey(id), {}), A0 = (b.acc || {});
    return `${volver('#/plan', 'Plan de acción')}<section class="aud-card pa-tarjeta"><span class="aud-eti">Hallazgo ${esc(x.n)}${x.area ? ' · ' + esc(x.area) : ''}</span><h2>${esc(x.titulo)}</h2>${x.cond ? `<p><b>Lo que se encontró:</b> ${nl(x.cond)}</p>` : ''}${x.recom ? `<p><b>Recomendación:</b> ${nl(x.recom)}</p>` : ''}</section>
      <form class="aud-card pa-tarjeta pa-form" data-form="plan" data-ref="${esc(id)}">
        <label class="m-campo pa-campo"><span>Respuesta de la administración</span><textarea class="m-entrada" data-h="resp_h" rows="3" placeholder="Si están de acuerdo con el hallazgo y qué van a hacer">${esc(b.resp_h || '')}</textarea><small>Opcional. Va con el hallazgo al informe.</small></label>
        ${(x.acciones || []).map(c => { const a = A0[c.id] || {}; return `<fieldset class="pa-tr-c"><legend class="pa-ancho pa-leyenda">${esc(c.accion)}<br><small class="m-texto-suave">${esc([c.resp, c.cargo].filter(Boolean).join(' · '))}${c.fecha ? ' · para el ' + esc(fCorta(c.fecha)) : ''}</small></legend>
          <label class="m-campo pa-campo"><span>Avance</span><select class="m-entrada" data-a="${esc(c.id)}|avance">${[0, 25, 50, 75, 100].map(n => `<option value="${n}" ${+(a.avance != null ? a.avance : (c.estado === 'implementado' ? 100 : 0)) === n ? 'selected' : ''}>${n} %</option>`).join('')}</select></label>
          <label class="m-campo pa-campo"><span>Cómo va</span><select class="m-entrada" data-a="${esc(c.id)}|estado">${[['abierto', 'Sin empezar'], ['proceso', 'En proceso'], ['implementado', 'Ya está hecha']].map(([k, t]) => `<option value="${k}" ${(a.estado || c.estado) === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
          <label class="m-campo pa-campo pa-ancho"><span>Qué han hecho</span><textarea class="m-entrada" data-a="${esc(c.id)}|texto" rows="2" placeholder="Por ejemplo: ya se firmaron las conciliaciones de octubre y noviembre">${esc(a.texto || '')}</textarea></label>
          <label class="m-campo pa-campo pa-ancho"><span>¿Necesitan otra fecha?</span><input type="date" class="m-entrada" data-a="${esc(c.id)}|fecha" value="${esc(a.fecha || '')}"><small>Déjelo vacío si la fecha sigue igual. La firma decide si la cambia.</small></label></fieldset>`; }).join('')}
        <p class="m-texto-suave">Si ya está hecha, el auditor la cierra cuando vea la evidencia en la siguiente visita.</p>
        <p class="erp-error pa-error" data-error hidden></p>${pieEnviar('Enviar el avance', 'Envía el avance del plan de acción a la firma')}</form>`;
  }

  function vistaReq(id) {
    const p = S.pub.find(x => x.id === id && x.clase === 'requerimiento'); if (!p) return noEsta();
    const x = p.datos, b = leer(borKey(id), {}), u = ultimoDe(id);
    return `${volver('#/', 'Inicio')}<section class="aud-card pa-tarjeta"><span class="aud-eti">Requerimiento de la firma${x.lim ? ' · para el ' + esc(fLarga(x.lim)) : ''}</span><h2 class="pa-h1-req">${nl(x.texto)}</h2>${x.area ? `<p class="m-texto-suave">${esc(x.area)}</p>` : ''}${u ? `<p class="m-texto-suave">Ya respondió el ${esc(fHora(u.enviado))}. Puede mandar otra respuesta si hace falta.</p>` : ''}</section>
      <form class="aud-card pa-tarjeta pa-form" data-form="requerimiento" data-ref="${esc(id)}"><label class="m-campo pa-campo"><span>Su respuesta</span><textarea class="m-entrada" data-h="texto" rows="6" required>${esc(b.texto || '')}</textarea><small>Escriba los datos; no se suben archivos. Si la firma necesita ver un documento, lo revisa en la visita.</small></label><p class="erp-error pa-error" data-error hidden></p>${pieEnviar('Enviar la respuesta', 'Envía su respuesta a la firma')}</form>`;
  }

  function vistaArqueo() {
    const b = leer(borKey('arqueo'), {}), c = b.c || {};
    return `${volver('#/', 'Inicio')}<section class="aud-card pa-tarjeta"><span class="aud-eti">Formulario</span><h2>Arqueo de caja</h2><p class="m-texto-suave">Cuente el efectivo por denominación y escriba el saldo que dice el sistema. La diferencia sale sola.</p></section>
      <form class="aud-card pa-tarjeta pa-form" data-form="arqueo">
        <div class="pa-dos"><label class="m-campo pa-campo"><span>Caja o fondo</span><input class="m-entrada" data-h="caja" value="${esc(b.caja || '')}" placeholder="Caja general, caja chica…" required></label><label class="m-campo pa-campo"><span>Responsable de la caja</span><input class="m-entrada" data-h="quien" value="${esc(b.quien || '')}" required></label>
        <label class="m-campo pa-campo"><span>Fecha</span><input type="date" class="m-entrada" data-h="fecha" value="${esc(b.fecha || hoy())}" required></label><label class="m-campo pa-campo"><span>Hora</span><input type="time" class="m-entrada" data-h="hora" value="${esc(b.hora || '')}"></label></div>
        <div class="pa-tabla" role="table" aria-label="Denominaciones"><div class="pa-tr pa-th" role="row"><span role="columnheader">Denominación</span><span role="columnheader">Cantidad</span><span role="columnheader">Subtotal</span></div>
          ${DEN.map(([k, n, v]) => `<div class="pa-tr" role="row"><span role="cell">${n}</span><span role="cell"><input class="m-entrada" inputmode="numeric" data-den="${k}" value="${esc(c[k] || '')}" aria-label="Cantidad de ${n}"></span><span role="cell" class="pa-cifra" data-sub="${k}">${qq(num(c[k]) * v)}</span></div>`).join('')}</div>
        <div class="pa-dos"><label class="m-campo pa-campo"><span>Cheques recibidos (Q)</span><input class="m-entrada" inputmode="decimal" data-h="cheq" value="${esc(b.cheq || '')}"></label><label class="m-campo pa-campo"><span>Vales y comprobantes (Q)</span><input class="m-entrada" inputmode="decimal" data-h="vales" value="${esc(b.vales || '')}"></label>
        <label class="m-campo pa-campo"><span>Saldo según el sistema (Q)</span><input class="m-entrada" inputmode="decimal" data-h="libros" value="${esc(b.libros || '')}" required></label></div>
        <div class="pa-total" data-total></div>
        <label class="m-campo pa-campo"><span>Nota</span><textarea class="m-entrada" data-h="nota" rows="2" placeholder="Si hay diferencia, por qué">${esc(b.nota || '')}</textarea></label>
        <p class="erp-error pa-error" data-error hidden></p>${pieEnviar('Enviar el arqueo', 'Envía el arqueo a la firma')}</form>`;
  }

  function vistaConteo() {
    const b = leer(borKey('conteo'), {}), F = (b.fil && b.fil.length ? b.fil : Array.from({ length: 5 }, () => ({})));
    return `${volver('#/', 'Inicio')}<section class="aud-card pa-tarjeta"><span class="aud-eti">Formulario</span><h2>Conteo de inventario</h2><p class="m-texto-suave">Escoja unos productos, cuéntelos y compare con lo que dice el sistema.</p></section>
      <form class="aud-card pa-tarjeta pa-form" data-form="conteo">
        <div class="pa-dos"><label class="m-campo pa-campo"><span>Bodega o ubicación</span><input class="m-entrada" data-h="bod" value="${esc(b.bod || '')}" required></label><label class="m-campo pa-campo"><span>Fecha</span><input type="date" class="m-entrada" data-h="fecha" value="${esc(b.fecha || hoy())}" required></label></div>
        <div class="pa-tabla" data-filas>${F.map((f, i) => filaConteo(f, i)).join('')}</div>
        <div class="pa-btns"><button type="button" class="m-btn m-btn-secundario m-btn-sm" data-masfila title="Agrega otro producto al conteo">＋ Otro producto</button></div>
        <div class="pa-total" data-total></div>
        <label class="m-campo pa-campo"><span>Nota</span><textarea class="m-entrada" data-h="nota" rows="2">${esc(b.nota || '')}</textarea></label>
        <p class="erp-error pa-error" data-error hidden></p>${pieEnviar('Enviar el conteo', 'Envía el conteo a la firma')}</form>`;
  }
  const filaConteo = (f, i) => `<fieldset class="pa-tr-c" data-fila="${i}"><legend class="sr-only">Producto ${i + 1}</legend><label class="m-campo pa-campo"><span>Código</span><input class="m-entrada" data-f="${i}|cod" value="${esc(f.cod || '')}"></label><label class="m-campo pa-campo"><span>Producto</span><input class="m-entrada" data-f="${i}|des" value="${esc(f.des || '')}"></label><label class="m-campo pa-campo"><span>Según el sistema</span><input class="m-entrada" inputmode="decimal" data-f="${i}|sis" value="${esc(f.sis || '')}"></label><label class="m-campo pa-campo"><span>Contado</span><input class="m-entrada" inputmode="decimal" data-f="${i}|fis" value="${esc(f.fis || '')}"></label><label class="m-campo pa-campo pa-ancho"><span>Costo unitario (Q)</span><input class="m-entrada" inputmode="decimal" data-f="${i}|cos" value="${esc(f.cos || '')}"></label></fieldset>`;

  const noEsta = () => `${volver('#/', 'Inicio')}<section class="aud-card pa-tarjeta"><h2>Ya no está publicado</h2><p class="m-texto-suave">La firma actualizó lo publicado y esto ya no aparece. Regrese al inicio.</p></section>`;

  function totArqueo(b) { const c = b.c || {}, ef = DEN.reduce((s, [k, , v]) => s + num(c[k]) * v, 0), tot = ef + num(b.cheq) + num(b.vales), dif = tot - num(b.libros); return { ef, tot, dif, con: String(b.libros || '').trim() !== '' }; }
  function totConteo(b) { const F = (b.fil || []).filter(f => f.des || f.cod); let con = 0, dq = 0; F.forEach(f => { const d = num(f.fis) - num(f.sis); if (d) { con++; dq += d * num(f.cos); } }); return { n: F.length, con, dq }; }

  function leerForm(form) {
    const tipo = form.dataset.form, ref = form.dataset.ref || '', b = {};
    form.querySelectorAll('[data-h]').forEach(el => { b[el.dataset.h] = el.value; });
    if (tipo === 'checklist' || tipo === 'autoeval') { const r = {}; form.querySelectorAll('input[type=radio]:checked').forEach(el => { r[el.dataset.k] = { r: el.value }; }); form.querySelectorAll('[data-n]').forEach(el => { const k = el.dataset.n; if (el.value.trim()) r[k] = Object.assign(r[k] || {}, { n: el.value.trim() }); }); if (tipo === 'checklist') return r; b.r = r; }
    if (tipo === 'plan') { b.acc = {}; form.querySelectorAll('[data-a]').forEach(el => { const [id, k] = el.dataset.a.split('|'); (b.acc[id] = b.acc[id] || {})[k] = el.value; }); }
    if (tipo === 'arqueo') { b.c = {}; form.querySelectorAll('[data-den]').forEach(el => { if (el.value.trim()) b.c[el.dataset.den] = el.value.trim(); }); }
    if (tipo === 'conteo') { b.fil = []; form.querySelectorAll('[data-f]').forEach(el => { const [i, k] = el.dataset.f.split('|'); (b.fil[+i] = b.fil[+i] || {})[k] = el.value; }); b.fil = b.fil.filter(Boolean); }
    void ref; return b;
  }
  const claveBor = form => form.dataset.form === 'arqueo' || form.dataset.form === 'conteo' ? form.dataset.form : form.dataset.ref;

  function refrescarTotales(form) {
    if (form.dataset.form === 'autoeval') {
      const a = form.querySelector('[data-avance]'); if (!a) return;
      const tot = form.querySelectorAll('fieldset.pa-q').length, n = form.querySelectorAll('input[type=radio]:checked').length, pc = tot ? Math.round(n / tot * 100) : 0;
      a.innerHTML = `<span>${n} de ${tot} contestadas</span><span class="pa-ae-barra" aria-hidden="true"><i style="transform:scaleX(${pc / 100})"></i></span>`;
      return;
    }
    const t = form.querySelector('[data-total]'); if (!t) return;
    const b = leerForm(form);
    if (form.dataset.form === 'arqueo') {
      form.querySelectorAll('[data-sub]').forEach(el => { const d = DEN.find(x => x[0] === el.dataset.sub); el.textContent = qq(num((b.c || {})[d[0]]) * d[2]); });
      const x = totArqueo(b); t.innerHTML = `<span>Efectivo ${qq(x.ef)} · total ${qq(x.tot)}</span>${x.con ? `<span class="${Math.abs(x.dif) < 0.005 ? 'ok' : 'mal'}">Diferencia ${qq(x.dif)}</span>` : '<span>Escriba el saldo del sistema</span>'}`;
    } else { const x = totConteo(b); t.innerHTML = `<span>${pl(x.n, 'producto contado', 'productos contados')}</span><span class="${x.con ? 'mal' : 'ok'}">${x.con ? `${pl(x.con, 'no cuadra', 'no cuadran')} · ${qq(x.dq)}` : 'Todo cuadra'}</span>`; }
  }

  async function enviarForm(form) {
    const tipo = form.dataset.form, ref = form.dataset.ref || '', err = form.querySelector('[data-error]'), b = leerForm(form);
    const mal = t => { err.textContent = t; err.hidden = false; err.scrollIntoView({ block: 'nearest' }); };
    err.hidden = true;
    let datos = null, titulo = TIPO_TXT[tipo];
    if (tipo === 'checklist') {
      const p = S.pub.find(x => x.id === ref); const v = p.datos, total = (v.secciones || []).reduce((s, [, Q]) => s + Q.length, 0), r = Object.keys(b).filter(k => b[k].r).length;
      if (!r) return mal('Conteste por lo menos una pregunta.');
      const sinNota = Object.entries(b).filter(([, x]) => x.r === 'no' && !x.n).length;
      if (sinNota) return mal(`Escriba qué pasa en ${pl(sinNota, 'la respuesta «No»', 'las respuestas «No»')}.`);
      datos = { visita_id: v.visita_id, area_id: v.area_id || 'rutina', area: v.area, fecha: v.fecha, contestadas: r, total, r: b };
      titulo = `Checklist de ${v.area} · visita del ${fCorta(v.fecha)}`;
    }
    if (tipo === 'autoeval') {
      const p = S.pub.find(x => x.id === ref); if (!p) return mal('Esta autoevaluación ya no está publicada. Actualice la página.');
      const v = p.datos, Q = preguntasAE(v), R = b.r || {};
      if (!limpio(b.quien)) return mal('Escriba quién contesta.');
      if (!limpio(b.cargo)) return mal('Escriba su cargo.');
      const falta = Q.filter(q => !(R[q.k] && R[q.k].r)).length;
      if (falta) return mal(falta === 1 ? 'Falta 1 pregunta por contestar.' : `Faltan ${falta} preguntas por contestar.`);
      const sinNota = Q.filter(q => (R[q.k].r === 'no' || R[q.k].r === 'parte') && !limpio(R[q.k].n)).length;
      if (sinNota) return mal(`Falta contar qué pasa en ${pl(sinNota, 'respuesta', 'respuestas')} «No» o «En parte».`);
      const r = {}; Q.forEach(q => { r[q.k] = { r: R[q.k].r, n: String(R[q.k].n || '').trim(), t: q.t, c: q.c }; });
      const cu = Q.filter(q => r[q.k].r !== 'na'), pts = cu.reduce((s, q) => s + (r[q.k].r === 'si' ? 1 : r[q.k].r === 'parte' ? 0.5 : 0), 0);
      datos = { autoeval_id: v.autoeval_id, area_id: v.area_id || p.area_id || '', area: v.area, per: v.per || '', periodo: v.periodo || '', quien: limpio(b.quien), cargo: limpio(b.cargo), contestadas: Q.length, total: Q.length, fortaleza: cu.length ? Math.round(pts / cu.length * 100) : null, r };
      titulo = `Autoevaluación de ${v.area} · ${v.periodo || ''}`;
    }
    if (tipo === 'plan') {
      const p = S.pub.find(x => x.id === ref), x = p.datos;
      const acc = (x.acciones || []).map(c => { const a = (b.acc || {})[c.id] || {}; return { accion_id: c.id, avance: +a.avance || 0, estado: a.estado || c.estado, texto: limpio(a.texto), fecha: a.fecha || '' }; });
      const cambio = acc.filter((a, i) => a.texto || a.fecha || a.avance > 0 || a.estado !== (x.acciones[i] || {}).estado);
      if (!cambio.length && !limpio(b.resp_h)) return mal('Cuente cómo va por lo menos una acción.');
      datos = { hallazgo_id: x.hallazgo_id, n: x.n, titulo: x.titulo, resp_h: String(b.resp_h || '').trim(), acciones: acc };
      titulo = `Avance del hallazgo ${x.n}: ${x.titulo}`;
    }
    if (tipo === 'requerimiento') {
      const p = S.pub.find(x => x.id === ref); if (!String(b.texto || '').trim()) return mal('Escriba su respuesta.');
      datos = { req_id: p.datos.req_id, pregunta: p.datos.texto, texto: String(b.texto).trim() };
      titulo = 'Respuesta: ' + String(p.datos.texto).slice(0, 70);
    }
    if (tipo === 'arqueo') {
      if (!limpio(b.caja) || !limpio(b.quien)) return mal('Escriba la caja y su responsable.');
      if (!Object.keys(b.c || {}).length && !num(b.cheq) && !num(b.vales)) return mal('Escriba lo que contó.');
      if (String(b.libros || '').trim() === '') return mal('Escriba el saldo según el sistema.');
      const t = totArqueo(b); datos = { caja: limpio(b.caja), quien: limpio(b.quien), fecha: b.fecha, hora: b.hora || '', c: b.c, cheq: b.cheq || '', vales: b.vales || '', libros: b.libros, nota: String(b.nota || '').trim(), efectivo: t.ef, total: t.tot, diferencia: Math.round(t.dif * 100) / 100 };
      titulo = `Arqueo de ${limpio(b.caja)} · ${fCorta(b.fecha || hoy())}`;
    }
    if (tipo === 'conteo') {
      const F = (b.fil || []).filter(f => limpio(f.des) || limpio(f.cod));
      if (!limpio(b.bod)) return mal('Escriba la bodega o ubicación.');
      if (!F.length) return mal('Escriba por lo menos un producto.');
      if (F.some(f => String(f.fis || '').trim() === '')) return mal('Falta lo contado en algún producto.');
      const t = totConteo(b); datos = { bod: limpio(b.bod), fecha: b.fecha, fil: F.map(f => ({ cod: limpio(f.cod), des: limpio(f.des), sis: f.sis || '', fis: f.fis || '', cos: f.cos || '' })), nota: String(b.nota || '').trim(), no_cuadran: t.con, diferencia: Math.round(t.dq * 100) / 100 };
      titulo = `Conteo de ${limpio(b.bod)} · ${fCorta(b.fecha || hoy())}`;
    }
    const btn = form.querySelector('[type=submit]'); btn.disabled = true;
    try {
      const r = await D.enviar(S.emp.empresa_id, audActual(), tipo === 'autoeval' ? 'checklist' : tipo, ref, datos);
      guardarEnvio({ id: r.id, hash: r.hash, enviado: r.enviado, tipo, ref, titulo });
      quitar(borKey(claveBor(form)));
      S.cargado = 0;
      const f = hoja('Enviado', `<div class="pa-sello"><b>Su envío va en camino a la firma.</b><span>Cuando la firma lo baje a su sistema, en «Mis envíos» dirá «Recibido por la firma».</span><span class="m-texto-suave">Código de integridad</span><span class="pa-cifra">${esc(r.hash || 'Se calcula en la nube')}</span></div>`, '<button type="button" class="m-btn m-btn-primario" data-cerrar title="Cierra este aviso">Listo</button>');
      f.querySelector('[data-cerrar]').addEventListener('click', () => { location.hash = tipo === 'plan' ? '#/plan' : tipo === 'checklist' ? '#/calendario' : tipo === 'autoeval' ? '#/' : '#/envios'; });
    } catch (e) { mal(traducir(e).message); }
    finally { btn.disabled = false; }
  }

  function enlazarForm() {
    const form = $app.querySelector('form[data-form]'); if (!form) return;
    const k = borKey(claveBor(form)); let t = null;
    const guardarBor = () => { clearTimeout(t); t = setTimeout(() => poner(k, leerForm(form)), 300); };
    form.addEventListener('input', e => { guardarBor(); if (form.dataset.form === 'autoeval' || e.target.matches('[data-den], [data-h], [data-f]')) refrescarTotales(form); });
    form.addEventListener('change', e => { guardarBor(); const el = e.target; if (el.type === 'radio') { const n = form.querySelector(`[data-n="${el.dataset.k}"]`); if (n) n.placeholder = form.dataset.form === 'autoeval' ? notaAE(el.value) : el.value === 'no' ? 'Qué pasa (obligatorio si es No)' : 'Nota (opcional)'; } });
    form.addEventListener('submit', e => { e.preventDefault(); enviarForm(form); });
    const mas = form.querySelector('[data-masfila]');
    if (mas) mas.addEventListener('click', () => { const box = form.querySelector('[data-filas]'), i = box.querySelectorAll('[data-fila]').length; if (i >= 60) { aviso('Máximo 60 productos por conteo.', 'mal'); return; } box.insertAdjacentHTML('beforeend', filaConteo({}, i)); const n = box.querySelector(`[data-f="${i}|cod"]`); if (n) n.focus(); });
    refrescarTotales(form);
  }

  const PA_OJO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>', PA_OJO_NO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
  let paCampoN = 0;
  const campoClave = (nombre, etiqueta, auto, ayuda) => { const id = 'paClave' + (++paCampoN); return `<div class="m-campo pa-campo"><label for="${id}">${esc(etiqueta)}</label><div class="m-clave pa-clave"><input class="m-entrada" id="${id}" type="password" name="${nombre}" autocomplete="${auto}"${auto === 'new-password' ? ' minlength="8"' : ''} required><button type="button" data-ver-clave aria-label="Mostrar contraseña" aria-pressed="false" title="Muestra u oculta la contraseña">${PA_OJO}</button></div>${ayuda ? `<small>${esc(ayuda)}</small>` : ''}</div>`; };
  document.addEventListener('click', e => { const b = e.target.closest('[data-ver-clave]'); if (!b) return; const i = b.parentElement.querySelector('input'); const ver = i.type === 'password'; i.type = ver ? 'text' : 'password'; b.innerHTML = ver ? PA_OJO_NO : PA_OJO; b.setAttribute('aria-pressed', String(ver)); b.setAttribute('aria-label', ver ? 'Ocultar contraseña' : 'Mostrar contraseña'); i.focus(); const n = i.value.length; try { i.setSelectionRange(n, n); } catch { return; } });
  document.addEventListener('input', e => { const i = e.target; if (!i.closest || !i.matches('.pa-form [aria-invalid]')) return; i.removeAttribute('aria-invalid'); const er = i.closest('.pa-form').querySelector('.pa-error'); if (er) er.hidden = true; });
  const PA_FALTA = { correo: 'Escriba su correo.', codigo: 'Escriba el código que le dio la firma.', nombre: 'Escriba su nombre.', clave: 'Escriba su contraseña.', clave2: 'Escriba otra vez la contraseña.' };
  function revisarForm(fm) {
    const er = fm.querySelector('.pa-error'); fm.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid'));
    for (const i of fm.querySelectorAll('input[required]')) {
      const v = i.value.trim(); let m = '';
      if (!v) m = PA_FALTA[i.name] || 'Llene este campo.';
      else if (i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) m = 'Ese correo no parece completo: revise que tenga @ y el dominio.';
      else if (i.minLength > 0 && i.value.length < i.minLength) m = `La contraseña lleva por lo menos ${i.minLength} letras o números.`;
      if (m) { i.setAttribute('aria-invalid', 'true'); if (er) { er.textContent = m; er.hidden = false; } i.focus(); return false; }
    }
    if (er) er.hidden = true; return true;
  }
  const correoEscrito = () => { const i = $app.querySelector('[data-entrar] [name=correo]'); return ((i && i.value) || (S.yo && S.yo.correo) || '').trim(); };
  function vistaEntrar(msg) {
    const demo = D.demo;
    $app.innerHTML = `<div class="erp-luces" aria-hidden="true"></div><div class="m-acceso pa-entrar"><div class="m-acceso-marca" aria-hidden="true"></div><div class="m-acceso-forma"><section class="m-tarjeta"><div>${monePortada()}<h1 class="m-titulo-3">${esc(CFG.sub || 'Portal del cliente')}</h1></div>
      ${demo ? `<div class="pa-cinta pa-cinta-r"><b>Falta conectar la nube.</b><span>Mientras tanto puede ver una demostración con datos de ejemplo.</span></div>
        <div class="pa-btns"><button type="button" class="m-btn m-btn-primario pa-ancho-total" data-demo title="Abre el portal con datos de ejemplo; nada sale de este equipo">Ver la demostración</button></div>`
      : `<form class="pa-form" data-entrar novalidate><div class="m-campo pa-campo"><label for="paCorreo">Correo</label><input class="m-entrada" id="paCorreo" type="email" name="correo" autocomplete="username" inputmode="email" autocapitalize="off" spellcheck="false" required></div>${campoClave('clave', 'Contraseña', 'current-password')}${msg ? `<p class="erp-error pa-error" role="alert">${esc(msg)}</p>` : '<p class="erp-error pa-error" data-error role="alert" hidden></p>'}
        <button type="submit" class="m-btn m-btn-primario" title="Entra con su correo y contraseña">Entrar</button><p class="m-texto-suave pa-nota">¿Primera vez? Entre con el correo y la contraseña temporal que le dio la firma; al entrar escoge la suya.</p></form>
        <div class="pa-btns pa-btns-lados"><button type="button" class="m-btn m-btn-fantasma m-btn-sm" data-olvide title="Le llega un correo para poner una contraseña nueva">Olvidé mi contraseña</button><details class="pa-mas"><summary class="m-btn m-btn-fantasma m-btn-sm" title="Otras formas de entrar">Más</summary><div class="pa-mas-c"><button type="button" class="m-btn m-btn-secundario m-btn-sm" data-codigo title="Solo si la firma le dio un código en lugar de usuario y contraseña">Tengo un código de invitación</button></div></details></div>`}
      ${window.PortalApp ? window.PortalApp.boton() : ''}
      <p class="m-acceso-pie">${esc(CFG.nombre || 'ONE Control')} · Un servicio de ${esc(CFG.firma || 'Auditores & Consultores MONTERROSO')}</p></section></div></div>`;
    const f = $app.querySelector('[data-entrar]');
    if (f) f.addEventListener('submit', async e => { e.preventDefault(); if (!revisarForm(f)) return; const b = f.querySelector('[type=submit]'); b.disabled = true; b.textContent = 'Entrando…'; try { S.yo = await D.entrar(f.correo.value, f.clave.value); await arrancar(); } catch (x) { const el = f.querySelector('.pa-error'); el.textContent = x.message; el.hidden = false; } finally { b.disabled = false; b.textContent = 'Entrar'; } });
    const dm = $app.querySelector('[data-demo]'); if (dm) dm.addEventListener('click', async () => { S.yo = await D.hola(); await arrancar(); });
    const cd = $app.querySelector('[data-codigo]'); if (cd) cd.addEventListener('click', hojaCodigo);
    const ol = $app.querySelector('[data-olvide]'); if (ol) ol.addEventListener('click', hojaOlvide);
  }
  function hojaCodigo() {
    const f = hoja('Tengo un código de invitación', `<form class="pa-form" data-acep novalidate><p class="m-texto-suave">Con el código que le dio la firma crea su contraseña. Si ya tiene acceso a otra empresa, escriba la contraseña que ya usa.</p>
      <label class="m-campo pa-campo"><span>Su correo</span><input class="m-entrada" type="email" name="correo" autocomplete="username" required></label>
      <label class="m-campo pa-campo"><span>Código</span><input class="m-entrada" name="codigo" autocapitalize="characters" autocomplete="one-time-code" required></label>
      <label class="m-campo pa-campo"><span>Su nombre</span><input class="m-entrada" name="nombre" autocomplete="name" required></label>
      ${campoClave('clave', 'Contraseña', 'new-password', 'Por lo menos 8 letras o números. Si ya tiene acceso a otra empresa, la misma que ya usa.')}<p class="erp-error pa-error" data-error role="alert" hidden></p></form>`,
      '<button type="button" class="m-btn m-btn-secundario m-btn-sm" data-cerrar title="Regresa sin entrar">Cancelar</button><button type="button" class="m-btn m-btn-primario m-btn-sm" data-ok title="Crea su acceso y entra">Entrar</button>');
    const fm = f.querySelector('form');
    { const c0 = correoEscrito(); if (c0) { fm.correo.value = c0; setTimeout(() => fm.codigo.focus(), 60); } }
    const ir = async () => { const b = f.querySelector('[data-ok]'), er = fm.querySelector('[data-error]'); if (!revisarForm(fm)) return; b.disabled = true; try { S.yo = await D.aceptar(fm.correo.value, fm.codigo.value, fm.clave.value, fm.nombre.value); f.cerrar(); aviso('Bienvenido.', 'ok'); await arrancar(); } catch (x) { er.textContent = x.message; er.hidden = false; } finally { b.disabled = false; } };
    f.querySelector('[data-ok]').addEventListener('click', ir); fm.addEventListener('submit', e => { e.preventDefault(); ir(); });
  }
  function hojaOlvide() {
    setTimeout(() => { const i = document.querySelector('.pa-hoja input[name=correo]'), c0 = correoEscrito(); if (i && c0 && !i.value) i.value = c0; }, 0);
    const f = hoja('Olvidé mi contraseña', '<form class="pa-form" novalidate><label class="m-campo pa-campo"><span>Su correo</span><input class="m-entrada" type="email" name="correo" autocomplete="username" inputmode="email" autocapitalize="off" spellcheck="false" required></label><p class="m-texto-suave">Le llega un correo con un enlace. ' + (window.PortalApp && window.PortalApp.enIphone() ? 'Se abre en Safari: ponga ahí su contraseña nueva y después regrese a esta app y entre con ella.' : 'Al abrirlo, aquí mismo pone su contraseña nueva.') + '</p><p class="erp-error pa-error" data-error role="alert" hidden></p></form>',
      '<button type="button" class="m-btn m-btn-secundario m-btn-sm" data-cerrar title="Regresa sin mandar el correo">Cancelar</button><button type="button" class="m-btn m-btn-primario m-btn-sm" data-ok title="Manda el correo para cambiar la contraseña">Mandar el correo</button>');
    const fm = f.querySelector('form'), ir = async () => { if (!revisarForm(fm)) return; const b = f.querySelector('[data-ok]'); b.disabled = true; try { await D.olvide(fm.correo.value); f.cerrar(); aviso('Listo: revise su correo.', 'ok', 6000); } catch (x) { const er = fm.querySelector('[data-error]'); er.textContent = x.message; er.hidden = false; } finally { b.disabled = false; } };
    f.querySelector('[data-ok]').addEventListener('click', ir); fm.addEventListener('submit', e => { e.preventDefault(); ir(); });
  }
  function hojaClaveNueva() {
    const f = hoja('Contraseña nueva', `<form class="pa-form" novalidate>${campoClave('clave', 'Contraseña nueva', 'new-password', 'Por lo menos 8 letras o números.')}<p class="erp-error pa-error" data-error role="alert" hidden></p></form>`,
      '<button type="button" class="m-btn m-btn-primario m-btn-sm" data-ok title="Guarda su contraseña nueva">Guardar</button>');
    const fm = f.querySelector('form'), ir = async () => { if (!revisarForm(fm)) return; try { await D.claveNueva(fm.clave.value); f.cerrar(); aviso('Contraseña cambiada.', 'ok'); S.yo = await D.hola(); await arrancar(); } catch (x) { const er = fm.querySelector('[data-error]'); er.textContent = x.message; er.hidden = false; } };
    f.querySelector('[data-ok]').addEventListener('click', ir); fm.addEventListener('submit', e => { e.preventDefault(); ir(); });
  }

  function vistaPrimeraClave() {
    $app.innerHTML = `<div class="erp-luces" aria-hidden="true"></div><div class="m-acceso pa-entrar"><div class="m-acceso-marca" aria-hidden="true"></div><div class="m-acceso-forma"><section class="m-tarjeta"><div>${monePortada()}${window.PortalPerfil ? '<span class="m-etiqueta">Paso 1 de 2</span>' : ''}<h1 class="m-titulo-3">Escoja su contraseña</h1></div>
      <p class="m-texto-suave">Entró con la contraseña temporal que le dio la firma. Ponga ahora la suya: solo usted la sabe y con ella entra de aquí en adelante.</p>
      <form class="pa-form" data-primera novalidate>${campoClave('clave', 'Contraseña nueva', 'new-password', 'Por lo menos 8 letras o números.')}${campoClave('clave2', 'Escríbala otra vez', 'new-password')}<p class="erp-error pa-error" data-error role="alert" hidden></p>
        <button type="submit" class="m-btn m-btn-primario" title="Guarda su contraseña y entra al portal">Guardar y entrar</button></form>
      <div class="pa-btns pa-btns-fin"><button type="button" class="m-btn m-btn-fantasma m-btn-sm" data-salir3 title="Cierra la sesión sin cambiar la contraseña">Salir</button></div>
      <p class="m-acceso-pie">${esc(CFG.nombre || 'ONE Control')} · Un servicio de ${esc(CFG.firma || 'Auditores & Consultores MONTERROSO')}</p></section></div></div>`;
    const f = $app.querySelector('[data-primera]'), er = f.querySelector('.pa-error');
    f.addEventListener('submit', async e => {
      e.preventDefault(); if (!revisarForm(f)) return;
      if (f.clave.value !== f.clave2.value) { f.clave2.setAttribute('aria-invalid', 'true'); er.textContent = 'Las dos contraseñas no son iguales: escríbalas otra vez.'; er.hidden = false; f.clave2.focus(); return; }
      const b = f.querySelector('[type=submit]'); b.disabled = true; b.textContent = 'Guardando…';
      try { await D.claveNueva(f.clave.value); aviso('Listo: su contraseña quedó guardada.', 'ok'); S.trasClave = true; await arrancar(); } catch (x) { er.textContent = x.message; er.hidden = false; b.disabled = false; b.textContent = 'Guardar y entrar'; }
    });
    $app.querySelector('[data-salir3]').addEventListener('click', async () => { await D.salir(); S.yo = null; vistaEntrar(); });
    setTimeout(() => { const i = f.querySelector('input'); if (i) i.focus(); }, 60);
  }

  function escogerEmpresa() {
    const L = (S.yo && S.yo.empresas) || [];
    const f = hoja('¿A qué empresa entra?', `<div class="aud-in-lista">${L.map(m => `<button type="button" class="aud-in-fila pa-fila pa-fila-btn" data-e="${esc(m.empresa_id)}" title="Entra a ${esc(m.empresa)}"><span class="aud-in-n"><b>${esc(m.empresa)}</b><small>${esc(rolTxt(m))}</small></span><span class="pa-flecha" aria-hidden="true">›</span></button>`).join('')}</div>`, '');
    f.querySelectorAll('[data-e]').forEach(b => b.addEventListener('click', async () => { S.emp = L.find(m => m.empresa_id === b.dataset.e); poner(K.emp, S.emp.empresa_id); f.cerrar(); S.cargado = 0; S.docC = ''; S.docQ = ''; location.hash = '#/'; await pintar(); }));
  }

  async function arrancar() {
    if (!S.yo) { vistaEntrar(); return; }
    if (D.temp) { vistaPrimeraClave(); return; }
    const L = S.yo.empresas || [], N = S.yo.sinAbrir || [];
    if (!L.length) { $app.innerHTML = `<div class="erp-luces" aria-hidden="true"></div><div class="m-acceso pa-entrar"><div class="m-acceso-marca" aria-hidden="true"></div><div class="m-acceso-forma"><section class="m-tarjeta"><div>${monePortada()}<h1 class="m-titulo-3">${N.length ? 'Su sistema todavía no está disponible' : 'Sin acceso'}</h1></div>${N.length ? `<p class="m-texto-suave">Su usuario (${esc(S.yo.correo || '')}) tiene acceso a M ONE Web de ${N.length > 3 ? N.length + ' empresas.' : N.map((n, i) => (i ? (i === N.length - 1 ? ' y ' : ', ') : '') + `<b>${esc(n)}</b>${i === N.length - 1 && !/\.$/.test(n) ? '.' : ''}`).join('')} Mientras ese sistema abre, pida a la firma el acceso al Portal de la firma: entra con este mismo correo y ve sus documentos y pagos.</p>` : `<p class="m-texto-suave">Su usuario (${esc(S.yo.correo || '')}) todavía no tiene acceso a ninguna empresa. Pida a la firma que le dé acceso.</p>`}<div class="pa-btns"><button type="button" class="m-btn m-btn-primario" data-codigo2 title="Escriba el código que le dio la firma">Tengo un código</button><button type="button" class="m-btn m-btn-secundario" data-salir2 title="Cierra la sesión">Salir</button></div></section></div></div>`; $app.querySelector('[data-codigo2]').addEventListener('click', hojaCodigo); $app.querySelector('[data-salir2]').addEventListener('click', async () => { await D.salir(); S.yo = null; vistaEntrar(); }); return; }
    if (window.PortalPerfil) { await window.PortalPerfil.cargar().catch(() => null); if (window.PortalPerfil.falta()) { const tras = !!S.trasClave; S.trasClave = false; window.PortalPerfil.bienvenida({ paso: tras ? '2 de 2' : '', alFin: () => arrancar() }); return; } }
    const g = (window.PortalAvisos && L.some(m => m.empresa_id === window.PortalAvisos.empresa(true)) && window.PortalAvisos.empresa()) || leer(K.emp, ''); S.emp = L.find(m => m.empresa_id === g) || L[0];
    if (!/^#\//.test(location.hash)) history.replaceState(null, '', location.pathname + location.search + '#/');
    await pintar(true);
    if (window.PortalAvisos) window.PortalAvisos.sincronizar().then(() => { const z = document.getElementById('contenido'), b = window.PortalAvisos.banda((location.hash || '#/').slice(2)); if (z && b && !z.querySelector('.pv-banda')) pintar(); });
  }
  async function irAviso(e, r) {
    const m = ((S.yo && S.yo.empresas) || []).find(x => x.empresa_id === e);
    if (m && (!S.emp || S.emp.empresa_id !== e)) { S.emp = m; poner(K.emp, e); S.cargado = 0; S.docC = ''; S.docQ = ''; }
    if (location.hash !== r) history.replaceState(null, '', location.pathname + location.search + r);
    await pintar(true);
  }

  async function pintar(forzar) {
    if (!S.yo || !S.emp) return;
    const h = location.hash || '#/', m = /^#\/(\w+)(?:\/(.+))?$/.exec(h) || [], ruta = m[1] || '', id = m[2] ? decodeURIComponent(m[2]) : '';
    try { await cargar(forzar); } catch (e) { avisoCarga(e); }
    if (!S.yo || !S.emp) return;
    const y = window.scrollY;
    let cuerpo = '', nav = '#/';
    if (ruta === 'pagos' && verPagos()) { cuerpo = window.PortalPagos.vista(); nav = '#/pagos'; }
    else if (PF() && /^(impuestos|mes|vencimientos|citas|mensajes)$/.test(ruta)) { cuerpo = window.PortalFirma.vista(ruta); nav = '#/' + ruta; }
    else if (PF() && !conAud()) { if (ruta === 'documentos') { cuerpo = vistaDocumentos(); nav = '#/documentos'; } else cuerpo = window.PortalFirma.inicio(); }
    else if (!conAud()) cuerpo = S.emp.docs ? vistaDocumentos() : '<section class="aud-card pa-tarjeta"><h2>Sin documentos</h2><p class="m-texto-suave">Su acceso todavía no incluye documentos. Pídalo a la firma.</p></section>';
    else if (!ruta) cuerpo = vistaInicio();
    else if (ruta === 'documentos') { cuerpo = S.emp.docs ? vistaDocumentos() : vistaInicio(); nav = S.emp.docs ? h : '#/'; }
    else if (ruta === 'calendario') { cuerpo = vistaCalendario(); nav = h; }
    else if (ruta === 'plan') { cuerpo = vistaPlan(); nav = h; }
    else if (ruta === 'envios') { cuerpo = vistaEnvios(); nav = h; }
    else if (ruta === 'visita') { cuerpo = vistaVisita(id); nav = '#/calendario'; }
    else if (ruta === 'rec') { cuerpo = vistaRec(id); nav = '#/plan'; }
    else if (ruta === 'autoeval') { cuerpo = vistaAutoeval(id); nav = '#/autoeval'; }
    else if (ruta === 'req') cuerpo = vistaReq(id);
    else if (ruta === 'arqueo') cuerpo = vistaArqueo();
    else if (ruta === 'conteo') cuerpo = vistaConteo();
    else cuerpo = vistaInicio();
    if (window.PortalApp) cuerpo = window.PortalApp.banda(ruta) + cuerpo;
    if (window.PortalAvisos) cuerpo = window.PortalAvisos.banda(ruta) + cuerpo;
    if (verPagos() && window.PortalPagos.banda) cuerpo = window.PortalPagos.banda(ruta) + cuerpo;
    const ya = document.getElementById('vApp'), clave = S.emp.empresa_id + '|' + modoActual();
    if (ya && !ya.classList.contains('pa-sin-menu') && S.marcoDe === clave) {
      const t = document.createElement('div'); t.innerHTML = marco(cuerpo, nav);
      document.getElementById('contenido').replaceWith(t.querySelector('#contenido'));
      const dn = document.getElementById('bmDonde'); if (dn) dn.replaceWith(t.querySelector('#bmDonde'));
      document.querySelectorAll('#menu a').forEach(x => { if (x.getAttribute('href') === nav) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
    } else { $app.innerHTML = marco(cuerpo, nav); S.marcoDe = clave; }
    enlazarForm();
    if (window.PortalPagos) window.PortalPagos.enlazar(document.getElementById('contenido'));
    if (window.PortalFirma) window.PortalFirma.enlazar(PF() ? document.getElementById('contenido') : null);
    if (window.PortalCampana) window.PortalCampana.actualizar();
    const dq = document.getElementById('docQ'); if (dq) dq.addEventListener('input', () => { S.docQ = dq.value; filtrarDocs(); });
    if (S.ultRuta === h) window.scrollTo(0, y); else window.scrollTo(0, 0);
    S.ultRuta = h;
  }

  $app.addEventListener('click', async e => {
    if (e.target.closest('[data-menu-velo]') || e.target.closest('#menu a')) { const ap = document.getElementById('vApp'); if (ap) ap.removeAttribute('data-menu-abierto'); const v = $app.querySelector('[data-menu-velo]'); if (v) v.classList.remove('ver'); const mb = document.getElementById('bmMenu'); if (mb) mb.setAttribute('aria-expanded', 'false'); }
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if ('perfil' in b.dataset) { window.PortalPerfil.hoja(); return; }
    if ('modo' in b.dataset) { if (window.MonterrosoTema) window.MonterrosoTema.alternarModo(); else { poner(K.modo, modoActual() === 'oscuro' ? 'claro' : 'oscuro'); aplicarModo(); } b.title = modoActual() === 'oscuro' ? 'Cambia a modo claro' : 'Cambia a modo oscuro'; return; }
    if ('menu' in b.dataset) { const ap = document.getElementById('vApp'), ab = !ap.hasAttribute('data-menu-abierto'); ap.toggleAttribute('data-menu-abierto', ab); b.setAttribute('aria-expanded', String(ab)); const v = $app.querySelector('[data-menu-velo]'); if (v) v.classList.toggle('ver', ab); return; }
    if ('salir' in b.dataset) { confirmar('¿Salir?', 'Se cierra su sesión en este equipo. Lo que dejó a medias se queda guardado aquí.', 'Salir', async () => { await D.salir(); S.yo = null; S.emp = null; location.hash = ''; vistaEntrar(); }); return; }
    if ('empresa' in b.dataset) { escogerEmpresa(); return; }
    if ('docC' in b.dataset) { S.docC = b.dataset.docC; filtrarDocs(); return; }
    if ('docVer' in b.dataset || 'docBajar' in b.dataset) { abrirDoc(b); return; }
    if ('seguir' in b.dataset) { const f = b.closest('form[data-form]'); if (!f) return; poner(borKey(claveBor(f)), leerForm(f)); aviso('Guardado en este equipo. Puede seguir cuando quiera.', 'ok'); location.hash = '#/'; return; }
    if ('recargar' in b.dataset) { b.disabled = true; await pintar(true); aviso('Actualizado.', 'ok', 2000); }
  });
  window.addEventListener('hashchange', () => { if (!ES_FIRMA) pintar(); });

  async function rpcAnon(fn, args) {
    const h = { 'Content-Type': 'application/json', apikey: LLAVE }; if (/^eyJ/.test(LLAVE)) h.Authorization = 'Bearer ' + LLAVE;
    let r; try { r = await fetch(URL_SB + '/rest/v1/rpc/' + fn, { method: 'POST', headers: h, body: JSON.stringify(args) }); } catch (e) { throw new Error('No hay conexión con la nube. Revise su internet.'); }
    const j = await r.json().catch(() => null);
    if (!r.ok) throw new Error((j && (j.message || j.hint)) || 'La nube no respondió (' + r.status + '). Intente otra vez.');
    return j;
  }

  const FIRMA_DEMO = () => JSON.stringify({ v: 1, tipo: 'entrevista', ref: 'CI-E.1', titulo: 'Entrevista · Gerente general', entidad: 'Empresa de Ejemplo, S. A.', periodo: String(new Date().getFullYear()), trabajo: 'M ONE Assurance · Auditoría interna', firma: 'Auditores & Consultores MONTERROSO', entrevistado: { nombre: 'María José Pérez López', cargo: 'Gerente general' }, fecha: hoy(), lugar: 'Oficinas de la empresa', preguntas: [{ tema: 'Ambiente de control', q: '¿Quién autoriza los pagos mayores a Q 10,000.00?', r: 'La gerencia general, con firma conjunta del gerente financiero.' }, { tema: 'Fraude', q: '¿Sabe de algún caso de fraude o irregularidad en el último año?', r: 'No. Se revisó un faltante de caja en marzo y se aclaró el mismo día.' }, { tema: 'Cumplimiento', q: '¿Hay requerimientos de la SAT o del IGSS sin atender?', r: 'Ninguno pendiente.' }] });

  function lienzo(cv) {
    const ctx = cv.getContext('2d'); let dib = false, ult = null, trazos = 0;
    const estilo = () => { ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1f1a1b'; };
    const ajustar = () => {
      const r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
      if (!w || !h || (cv.width === w && cv.height === h)) return;
      const antes = trazos ? cv.toDataURL('image/png') : null;
      cv.width = w; cv.height = h; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); estilo();
      if (antes) { const im = new Image(); im.onload = () => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(im, 0, 0, w, h); ctx.restore(); }; im.src = antes; }
    };
    const pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); dib = true; ult = pos(e); try { cv.setPointerCapture(e.pointerId); } catch (x) { void x; } ctx.beginPath(); ctx.arc(ult.x, ult.y, 1.2, 0, Math.PI * 2); ctx.fillStyle = '#1f1a1b'; ctx.fill(); trazos++; cv.dispatchEvent(new Event('trazo')); });
    cv.addEventListener('pointermove', e => { if (!dib) return; e.preventDefault(); const L = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; (L.length ? L : [e]).forEach(ev => { const p = pos(ev); ctx.beginPath(); ctx.moveTo(ult.x, ult.y); ctx.quadraticCurveTo(ult.x, ult.y, (ult.x + p.x) / 2, (ult.y + p.y) / 2); ctx.lineTo(p.x, p.y); ctx.stroke(); ult = p; }); });
    const fin = () => { dib = false; ult = null; };
    cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin); cv.addEventListener('pointerleave', fin);
    window.addEventListener('resize', ajustar); ajustar();
    return { vacio: () => trazos === 0, borrar: () => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.restore(); trazos = 0; cv.dispatchEvent(new Event('trazo')); }, png: () => {
      const s = Math.min(1, 900 / cv.width), o = document.createElement('canvas'); o.width = Math.round(cv.width * s); o.height = Math.round(cv.height * s); const c2 = o.getContext('2d'); c2.drawImage(cv, 0, 0, o.width, o.height); return o.toDataURL('image/png'); } };
  }

  function cuiValido(d) {
    if (!/^\d{13}$/.test(d)) return false;
    const dep = +d.slice(9, 11), mun = +d.slice(11, 13), MUN = [17, 8, 16, 16, 13, 14, 19, 8, 24, 21, 9, 30, 32, 21, 8, 17, 14, 5, 11, 11, 7, 17];
    if (dep < 1 || dep > 22 || mun < 1 || mun > MUN[dep - 1]) return false;
    let t = 0; for (let i = 0; i < 8; i++) t += +d[i] * (i + 2);
    return t % 11 === +d[8];
  }

  async function paginaFirma() {
    const t = new URLSearchParams(location.search).get('t') || '';
    const cab = `<header class="erp-barra-mes pa-firma-barra" id="barraMes">${mone('Assurance')}<div class="erp-bm-donde"><span>Firma de documento</span><i>›</i><b>${esc(CFG.firma || 'Auditores & Consultores MONTERROSO')}</b></div><span class="pa-firma-modo">${botonModo()}</span></header>`;
    const avisoNube = NUBE ? '' : cinta('Esto es una demostración: el documento es de ejemplo y la firma no sale de este equipo.');
    const caja = c => { $app.innerHTML = `<div class="erp-luces" aria-hidden="true"></div><div class="m-app pa-sin-menu" id="vApp">${cab}<main id="contenido" class="m-contenido"><div class="aud-vista"><div class="m-encabezado-pantalla"><div><span class="m-etiqueta">${esc(CFG.auditoria || 'M ONE Assurance')}</span><span class="erp-enc-tit" role="heading" aria-level="1"><b>Firma de documento</b></span></div></div><div class="aud-app aud-in pa-cuerpo">${avisoNube}${c}</div></div></main></div>`; };
    let info;
    try {
      if (!NUBE) { const doc = FIRMA_DEMO(); info = { estado: 'pendiente', empresa: 'Empresa de Ejemplo, S. A.', documento: doc, doc_hash: await sha(doc), vence: new Date(Date.now() + 15 * 864e5).toISOString() }; }
      else { if (!t) throw new Error('El enlace no está completo. Pida otro a la firma.'); info = await rpcAnon('assurance_firma_ver', { p_token: t }); }
    } catch (e) { caja(`<section class="aud-card pa-tarjeta"><h2>No se puede abrir</h2><p>${esc(e.message)}</p></section>`); return; }
    let doc = {}; try { doc = JSON.parse(info.documento); } catch (e) { doc = {}; }
    const local = await sha(info.documento), integro = local && local === info.doc_hash;
    const verDoc = `<section class="aud-card pa-tarjeta pa-doc"><span class="aud-eti">${esc(info.empresa || doc.entidad || '')}</span><h2>${esc(doc.titulo || 'Documento')}</h2>
      <dl><dt>Entidad</dt><dd>${esc(doc.entidad || info.empresa || '')}</dd>${doc.trabajo ? `<dt>Trabajo</dt><dd>${esc(doc.trabajo)}${doc.periodo ? ' · ' + esc(doc.periodo) : ''}</dd>` : ''}${doc.fecha ? `<dt>Fecha de la entrevista</dt><dd>${esc(fLarga(doc.fecha))}</dd>` : ''}${doc.lugar ? `<dt>Lugar o medio</dt><dd>${esc(doc.lugar)}</dd>` : ''}${doc.entrevistador ? `<dt>Entrevistó</dt><dd>${esc(doc.entrevistador)}</dd>` : ''}</dl>
      <div>${(doc.preguntas || []).map((q, i) => `<div class="pa-preg"><b>${i + 1}. ${esc(q.q)}</b><p>${esc(q.r || '—')}</p></div>`).join('')}</div>
      ${doc.obs ? `<p><b>Observaciones:</b> ${nl(doc.obs)}</p>` : ''}
      <p class="m-texto-suave">Código de integridad del documento (SHA-256): <span class="pa-cifra">${esc(info.doc_hash)}</span> · ${integro ? '<b class="pa-ok">comprobado en este equipo</b>' : local ? '<b class="pa-mal">no coincide: no firme y avise a la firma</b>' : 'este equipo no lo pudo comprobar'}</p></section>`;
    if (info.estado === 'firmada') { caja(`${verDoc}<section class="aud-card pa-tarjeta"><div class="pa-sello"><b>Este documento ya está firmado${info.nombre ? ' por ' + esc(info.nombre) : ''}.</b><span>${esc(fHora(info.firmado))}</span><span class="m-texto-suave">Código de la firma</span><span class="pa-cifra">${esc(info.firma_hash || '')}</span></div></section>`); return; }
    const e0 = doc.entrevistado || {};
    caja(`${verDoc}<form class="aud-card pa-tarjeta pa-form" data-firmar><h3>Su firma</h3><p class="m-texto-suave">Revise que lo escrito arriba sea lo que respondió. Si algo no está bien, no firme y avise a la firma.${info.vence ? ' Este enlace vence el ' + esc(fHora(info.vence)) + '.' : ''}</p>
      <label class="m-campo pa-campo"><span>Nombre completo</span><input class="m-entrada" name="nombre" autocomplete="name" value="${esc(e0.nombre || '')}" required></label>
      <div class="pa-dos"><label class="m-campo pa-campo"><span>Cargo</span><input class="m-entrada" name="cargo" autocomplete="organization-title" value="${esc(e0.cargo || '')}" required></label>
      <label class="m-campo pa-campo"><span>DPI (CUI)</span><input class="m-entrada" name="dpi" inputmode="numeric" autocomplete="off" maxlength="17" placeholder="13 números" required><small data-dpi>Los 13 números de su DPI, sin espacios.</small></label></div>
      <div class="pa-lienzo-caja"><span class="pa-lz-t" id="lzt">Firme aquí con el dedo o el lápiz</span><canvas class="pa-lienzo" aria-labelledby="lzt" role="img"></canvas><div class="pa-btns pa-btns-lados"><span class="m-texto-suave" data-lzest>Recuadro vacío</span><button type="button" class="m-btn m-btn-secundario m-btn-sm" data-borrar title="Borra la firma del recuadro para hacerla otra vez">Borrar la firma</button></div></div>
      <label class="pa-constancia"><input type="checkbox" name="acepto" required><span>${esc(CONSTANCIA)}</span></label>
      <p class="erp-error pa-error" data-error hidden></p>
      <div class="pa-btns pa-btns-fin"><button type="submit" class="m-btn m-btn-primario" title="Firma el documento con sus datos y su firma dibujada" ${integro || !local ? '' : 'disabled'}>Firmar el documento</button></div></form>`);
    const f = $app.querySelector('[data-firmar]'), L = lienzo(f.querySelector('canvas')), est = f.querySelector('[data-lzest]'), er = f.querySelector('[data-error]');
    f.querySelector('canvas').addEventListener('trazo', () => { est.textContent = L.vacio() ? 'Recuadro vacío' : 'Firma lista'; });
    f.querySelector('[data-borrar]').addEventListener('click', () => L.borrar());
    f.dpi.addEventListener('input', () => { const d = soloDig(f.dpi.value), s = f.querySelector('[data-dpi]'); s.textContent = d.length < 13 ? `Los 13 números de su DPI, sin espacios (lleva ${d.length}).` : d.length > 13 ? 'Tiene más de 13 números.' : cuiValido(d) ? 'DPI con formato válido.' : 'Revise el número: no parece un DPI válido.'; });
    f.addEventListener('submit', async e => {
      e.preventDefault(); er.hidden = true;
      const nombre = limpio(f.nombre.value), cargo = limpio(f.cargo.value), dpi = soloDig(f.dpi.value), mal = t2 => { er.textContent = t2; er.hidden = false; er.scrollIntoView({ block: 'nearest' }); };
      if (nombre.length < 5 || !nombre.includes(' ')) return mal('Escriba su nombre completo.');
      if (cargo.length < 2) return mal('Escriba su cargo.');
      if (dpi.length !== 13) return mal('El DPI lleva 13 números.');
      if (+dpi.slice(9, 11) < 1 || +dpi.slice(9, 11) > 22) return mal('Revise el DPI: el departamento no existe.');
      if (L.vacio()) return mal('Falta su firma en el recuadro.');
      if (!f.acepto.checked) return mal('Falta marcar la constancia de firma electrónica.');
      const firmar = async () => {
        const b = f.querySelector('[type=submit]'); b.disabled = true;
        const imagen = L.png();
        try {
          let r;
          if (!NUBE) { const en = new Date().toISOString().slice(0, 19) + 'Z'; r = { firmado: en, doc_hash: info.doc_hash, firma_hash: await sha([info.doc_hash, nombre, cargo, dpi, en, await sha(imagen)].join('|')) }; }
          else r = await rpcAnon('assurance_firma_firmar', { p_token: t, p_firma: { nombre, cargo, dpi, imagen, acepto: true, equipo: navigator.userAgent.slice(0, 200), zona: (Intl.DateTimeFormat().resolvedOptions().timeZone || ''), constancia: CONSTANCIA } });
          const yo = await sha([r.doc_hash || info.doc_hash, nombre, cargo, dpi, r.firmado, await sha(imagen)].join('|'));
          f.outerHTML = `<section class="aud-card pa-tarjeta"><div class="pa-sello"><b>Documento firmado.</b><span>${esc(nombre)} · ${esc(cargo)}</span><span>${esc(fHora(r.firmado))} (hora de Guatemala)</span><img class="pa-firma-img" src="${imagen}" alt="Su firma"><span class="m-texto-suave">Código de la firma (SHA-256)${yo && yo === r.firma_hash ? ' · comprobado en este equipo' : ''}</span><span class="pa-cifra">${esc(r.firma_hash)}</span></div><p class="m-texto-suave">Ya puede cerrar esta página. El documento firmado llega a la firma y se borra de la nube en cuanto lo guardan.</p></section>`;
        } catch (x) { b.disabled = false; mal(x.message); }
      };
      if (!cuiValido(dpi)) { confirmar('¿El DPI está bien?', `El número ${esc(dpi)} no parece un DPI válido. Revíselo. Si está seguro de que es el suyo, puede firmar igual.`, 'Firmar igual', firmar); return; }
      firmar();
    });
  }

  if (window.PortalFirma) window.PortalFirma.iniciar({ esc, nl, pl, limpio, leer, poner, aviso, hoja, confirmar, traducir, D, ICO, emp: () => S.emp, docs: () => S.docs, tarjetaDocs: () => tarjetaDocs(), tarjetaPagos: () => verPagos() ? window.PortalPagos.tarjeta() : '', pintar: f => pintar(f) });
  if (window.PortalPerfil) window.PortalPerfil.iniciar({ esc, limpio, aviso, hoja, traducir, D, CFG, app: $app, emp: () => S.emp, yo: () => S.yo, monePortada, escogerEmpresa, repintar: () => { S.marcoDe = ''; pintar(); } });
  if (window.PortalCampana) window.PortalCampana.iniciar({ esc, leer, poner, aviso, D, emp: () => S.emp, docs: () => S.docs, PF, verPagos, rutaDocs: () => (conAud() || PF()) ? '#/documentos' : '#/', refrescar: () => cargar(true, true), pintar: f => pintar(f) });
  if (window.PortalPagos) window.PortalPagos.iniciar({ esc, num, qq, hoy, leer, poner, limpio, pl, ico, aviso, hoja, traducir, demoReal, DEMO_EMP, D, pintar: f => pintar(f) });

  if (window.PortalAvisos && !ES_FIRMA) window.PortalAvisos.iniciar({ esc, leer, poner, aviso, hoja, traducir, D, CFG, yo: () => S.yo, ir: irAviso });
  if (window.PortalApp && !ES_FIRMA) window.PortalApp.iniciar({ esc, leer, poner, aviso, hoja, CFG });

  (async () => {
    if (ES_FIRMA) { await paginaFirma(); return; }
    try { await D.iniciar(); S.yo = await D.hola(); } catch (e) { S.yo = null; if (!D.demo) { vistaEntrar(traducir(e).message); return; } }
    await arrancar();
  })();
})();
