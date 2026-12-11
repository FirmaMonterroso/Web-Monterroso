(() => {
  let C = null;
  const F = { emp: '', cal: [], citas: [], msj: [], falta: {}, ocup: {}, ocupLeido: 0, mes: '', dia: '', cita: { dia: '', hora: '' }, cargado: 0, t: null, verMsj: false };
  const HORAS = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const DS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const D3 = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  const DK = 'm1a.firma.';
  const ICO = {
    vence: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="m9 15 2 2 4-4"/>',
    citas: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',
    mensajes: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12Z"/><path d="M8.5 11h7M8.5 14.5h4.5"/>',
    carpeta: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
    mandar: '<path d="M4 12 20 4l-4 16-4-7Z"/><path d="m12 13 8-9"/>',
    izq: '<path d="m15 6-6 6 6 6"/>',
    der: '<path d="m9 6 6 6-6 6"/>'
  };
  const sv = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;
  const esc = s => C.esc(s);
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const dd = f => { const [y, m, d] = String(f).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
  const hoy = () => iso(new Date());
  const masDias = (f, n) => { const d = dd(f); d.setDate(d.getDate() + n); return iso(d); };
  const diasA = f => Math.round((dd(f) - dd(hoy())) / 864e5);
  const fLarga = f => { const d = dd(f); return `${DS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`; };
  const fCorta = f => { const d = dd(f); return `${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`; };
  const may = t => t.charAt(0).toUpperCase() + t.slice(1);
  const pascua = y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1; return new Date(y, mes - 1, dia); };
  const FER_FIJOS = ['01-01', '05-01', '06-30', '09-15', '10-20', '11-01', '12-25'], MEDIO_DIA = ['12-24', '12-31'];
  const feriado = d => { const md = pad(d.getMonth() + 1) + '-' + pad(d.getDate()); if (FER_FIJOS.includes(md)) return true; const p = pascua(d.getFullYear()), dif = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - p) / 864e5); return dif >= -3 && dif <= -1; };
  const medioDia = d => MEDIO_DIA.includes(pad(d.getMonth() + 1) + '-' + pad(d.getDate()));
  const habil = d => d.getDay() !== 0 && d.getDay() !== 6 && !feriado(d);
  const horasDe = f => medioDia(dd(f)) ? HORAS.filter(h => h < '12:00') : HORAS;
  const claveGT = t => { const d = new Date(new Date(t).getTime() - 6 * 3600000); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()) + ' ' + pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()); };
  const horaGT = t => claveGT(t).slice(11);
  const diaGT = t => claveGT(t).slice(0, 10);
  const sinTabla = er => /does not exist|schema cache|PGRST20\d|42P01|42883|could not find the function/i.test(String(er && (er.message || er.code) || ''));
  const demo = () => C.D.demo;

  function proximosDias() { const r = [], d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 1); while (r.length < 10) { if (habil(d)) r.push(iso(d)); d.setDate(d.getDate() + 1); } return r; }
  function ultimoHabil(y, m) { const d = new Date(y, m + 1, 0); while (!habil(d)) d.setDate(d.getDate() - 1); return iso(d); }
  function habilN(y, m, n) { const d = new Date(y, m, 1); let c = 0; while (true) { if (habil(d)) { c++; if (c === n) return iso(d); } d.setDate(d.getDate() + 1); } }

  function semilla() {
    const h = new Date(), L = [], y0 = h.getFullYear(), m0 = h.getMonth();
    for (let k = -2; k <= 3; k++) {
      const x = new Date(y0, m0 + k, 1), y = x.getFullYear(), m = x.getMonth(), per = iso(new Date(y, m - 1, 1)).slice(0, 7), nom = MESES[(m + 11) % 12];
      const pone = (clave, fecha, titulo, detalle) => L.push({ clave: clave + '-' + per, fecha, titulo, periodo: per, detalle, estado: fecha < hoy() ? (clave === 'iva' ? 'pagado' : 'presentado') : 'pendiente' });
      pone('iva', ultimoHabil(y, m), 'IVA mensual', 'Declaración y pago del IVA de ' + nom);
      pone('ret', habilN(y, m, 15), 'Retenciones de IVA', 'Constancias de retención de ' + nom);
      pone('igss', habilN(y, m, 20), 'Planilla del IGSS', 'Cuotas del IGSS de ' + nom);
      if ([0, 3, 6, 9].includes(m)) pone('isr', ultimoHabil(y, m), 'ISR trimestral', 'Pago a cuenta del ISR del trimestre');
    }
    const prox = L.filter(x => x.estado === 'pendiente').sort((a, b) => a.fecha.localeCompare(b.fecha))[0]; if (prox && diasA(prox.fecha) > 3) prox.estado = 'presentado';
    const dc = proximosDias(), ahora = Date.now();
    return {
      cal: L,
      citas: [{ id: 'dc1', codigo: 'K4M2Q9', inicio: dc[2] + 'T10:00:00-06:00', duracion_min: 60, tema: 'Revisar el cierre del año', estado: 'confirmada' }],
      msj: [
        { id: 'dm1', de: 'cliente', nombre: 'Usuario de demostración', texto: 'Buenas tardes, ¿ya tienen los estados financieros de octubre?', creado: new Date(ahora - 3 * 864e5).toISOString(), leido: null },
        { id: 'dm2', de: 'firma', nombre: 'Auditores & Consultores MONTERROSO', texto: 'Buenos días. Sí, ya se los publicamos en Documentos › Estados financieros. Cualquier duda nos escribe por aquí.', creado: new Date(ahora - 2 * 864e5).toISOString(), leido: null }
      ]
    };
  }
  const dLeer = () => { let x = C.leer(DK + F.emp, null); if (!x || !Array.isArray(x.cal)) { x = semilla(); C.poner(DK + F.emp, x); } return x; };
  const dPoner = x => C.poner(DK + F.emp, x);

  async function uno(k, fn) { try { const v = await fn(); F.falta[k] = false; return v; } catch (er) { if (sinTabla(er)) { F.falta[k] = true; return []; } throw er; } }
  async function cargar(emp, forzar) {
    if (emp !== F.emp) { F.emp = emp; F.cargado = 0; F.mes = ''; F.dia = ''; F.cita = { dia: '', hora: '' }; F.ocup = {}; F.ocupLeido = 0; }
    if (!forzar && Date.now() - F.cargado < 20000) return;
    if (demo()) { const x = dLeer(); F.cal = x.cal; F.citas = x.citas; F.msj = x.msj; F.cargado = Date.now(); return; }
    const sb = C.D.sb, desde = masDias(hoy(), -120);
    const [cal, citas, msj] = await Promise.all([
      uno('cal', async () => { const { data, error } = await sb.from('comun_calendario').select('clave, fecha, titulo, periodo, estado, detalle').eq('empresa_id', emp).gte('fecha', desde).order('fecha').limit(400); if (error) throw error; return data || []; }),
      uno('cit', async () => { const { data, error } = await sb.rpc('comun_citas_mias', { p_empresa: emp }); if (error) throw error; return data || []; }),
      uno('msj', async () => { const { data, error } = await sb.from('comun_mensajes').select('id, de, nombre, texto, creado, leido').eq('empresa_id', emp).order('creado', { ascending: false }).limit(200); if (error) throw error; return (data || []).reverse(); })
    ]);
    F.cal = cal; F.citas = citas; F.msj = msj; F.cargado = Date.now();
  }

  const sinLeer = () => F.msj.filter(m => m.de === 'firma' && !m.leido).length;
  const proxVence = () => F.cal.filter(x => x.estado === 'pendiente' && x.fecha >= hoy()).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const vencidos = () => F.cal.filter(x => x.estado === 'pendiente' && x.fecha < hoy());
  const citasVivas = () => F.citas.filter(c => (c.estado === 'pendiente' || c.estado === 'confirmada') && new Date(c.inicio).getTime() > Date.now() - 36e5).sort((a, b) => String(a.inicio).localeCompare(String(b.inicio)));
  const docsNuevos = () => (C.docs() || []).filter(x => Date.now() - new Date(x.publicado).getTime() < 15 * 864e5);

  function nav() {
    const n = sinLeer();
    return [['#/vencimientos', 'vence', 'Vencimientos', 0], ['#/citas', 'citas', 'Citas', 0], ['#/mensajes', 'mensajes', 'Mensajes', n]];
  }
  const TIT = { '#/vencimientos': 'Calendario de vencimientos', '#/citas': 'Citas con la firma', '#/mensajes': 'Mensajes con la firma' };

  function estadoV(x) {
    if (x.estado === 'pagado') return ['Pagado', 'ok', 'La firma lo presentó y quedó pagado'];
    if (x.estado === 'presentado') return ['Presentado', 'ok', 'La firma ya lo presentó'];
    const d = diasA(x.fecha);
    if (d < 0) return ['Venció', 'mal', 'Venció el ' + fLarga(x.fecha) + ' y todavía no se marca como presentado'];
    if (d === 0) return ['Vence hoy', 'medio', 'Vence hoy'];
    if (d <= 7) return [`En ${d} ${d === 1 ? 'día' : 'días'}`, 'medio', 'Vence el ' + fLarga(x.fecha)];
    return ['Pendiente', '', 'Vence el ' + fLarga(x.fecha)];
  }
  const filaV = x => { const e = estadoV(x), d = dd(x.fecha); return `<div class="pf-v ${x.estado !== 'pendiente' ? 'hecho' : ''}" data-pf-v="${esc(x.fecha)}"><span class="pf-v-f" aria-hidden="true"><small>${D3[d.getDay()]}</small><b>${d.getDate()}</b><small>${MESES[d.getMonth()].slice(0, 3)}</small></span><span class="pf-v-t"><b>${esc(x.titulo)}</b><small>${esc(x.detalle || (x.periodo ? 'Del período ' + x.periodo : ''))}</small></span><span class="aud-chip ${e[1]}" title="${esc(e[2])}">${esc(e[0])}</span></div>`; };
  const falta = t => `<section class="aud-card pa-tarjeta"><p class="m-texto-suave">${esc(t)}</p></section>`;

  function saludo() { const h = +new Intl.DateTimeFormat('en-US', { timeZone: 'America/Guatemala', hour: 'numeric', hour12: false }).format(new Date()); return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'; }

  function inicio() {
    const emp = C.emp(), nombre = String((window.PortalPerfil && window.PortalPerfil.nombre()) || emp.nombre || '').split(' ')[0], pv = proxVence(), vc = vencidos(), nl = sinLeer(), cv = citasVivas(), dn = docsNuevos(), D = C.docs() || [];
    const res = [];
    if (vc.length) res.push(C.pl(vc.length, 'impuesto vencido sin marcar', 'impuestos vencidos sin marcar'));
    const q15 = pv.filter(x => diasA(x.fecha) <= 15).length; if (q15) res.push(C.pl(q15, 'vencimiento en los próximos 15 días', 'vencimientos en los próximos 15 días'));
    if (nl) res.push(C.pl(nl, 'mensaje sin leer', 'mensajes sin leer'));
    if (dn.length) res.push(C.pl(dn.length, 'documento nuevo', 'documentos nuevos'));
    const kp = (h, i, t, v, s, tono) => `<a class="aud-card pf-kpi" href="${h}" title="${esc(s)}"${tono ? ` data-tono="${tono}"` : ''}><span class="pf-kpi-i">${sv(i)}</span><span class="pf-kpi-t">${esc(t)}</span><b>${esc(v)}</b><small>${esc(s)}</small></a>`;
    const p0 = pv[0], c0 = cv[0];
    const kpis = `<div class="pf-kpis">${kp('#/vencimientos', 'vence', 'Próximo vencimiento', p0 ? fCorta(p0.fecha) : '—', p0 ? p0.titulo + (diasA(p0.fecha) <= 7 ? ' · ' + estadoV(p0)[0].toLowerCase() : '') : F.falta.cal ? 'Se está conectando' : 'Nada pendiente', p0 && diasA(p0.fecha) <= 7 ? 'medio' : '')}
      ${kp('#/documentos', 'carpeta', 'Documentos', String(D.length), dn.length ? C.pl(dn.length, 'nuevo en 15 días', 'nuevos en 15 días') : 'Lo que le comparte la firma')}
      ${kp('#/mensajes', 'mensajes', 'Mensajes', nl ? String(nl) : String(F.msj.length), nl ? 'Sin leer' : F.msj.length ? 'Conversación con la firma' : 'Escríbale a la firma', nl ? 'nuevo' : '')}
      ${kp('#/citas', 'citas', 'Próxima cita', c0 ? fCorta(diaGT(c0.inicio)) : '—', c0 ? horaGT(c0.inicio) + ' · ' + (c0.estado === 'confirmada' ? 'confirmada' : 'por confirmar') : 'Pida una cuando la necesite')}</div>`;
    const ven = pv.slice(0, 5), ult = F.msj.slice(-2);
    const cVen = `<section class="aud-card pa-tarjeta pf-sec"><div class="aud-in-lcab"><h3>${sv('vence')}<span>Lo que viene</span></h3><a class="m-btn m-btn-fantasma m-btn-sm" href="#/vencimientos" title="Abre el calendario de vencimientos">Ver calendario</a></div>${vc.length ? `<div class="pf-vs">${vc.slice(0, 3).map(filaV).join('')}</div>` : ''}${ven.length ? `<div class="pf-vs">${ven.map(filaV).join('')}</div>` : `<p class="m-texto-suave">${F.falta.cal ? 'El calendario se está terminando de conectar.' : 'No hay vencimientos pendientes publicados.'}</p>`}</section>`;
    const cMsj = `<section class="aud-card pa-tarjeta pf-sec"><div class="aud-in-lcab"><h3>${sv('mensajes')}<span>Mensajes</span></h3><a class="m-btn m-btn-fantasma m-btn-sm" href="#/mensajes" title="Abre la conversación con la firma">${nl ? 'Leer · ' + nl : 'Escribir'}</a></div>${ult.length ? `<div class="pf-mini">${ult.map(m => `<p class="pf-mini-m" data-de="${esc(m.de)}"><b>${esc(m.de === 'firma' ? 'La firma' : m.nombre || 'Usted')}</b><span>${esc(m.texto)}</span></p>`).join('')}</div>` : '<p class="m-texto-suave">Escríbale a la firma lo que necesite: le contestan aquí mismo.</p>'}</section>`;
    return `<section class="aud-card pf-heroe"><div class="pf-heroe-t"><span class="aud-eti">${esc(may(fLarga(hoy())))}</span><h2>${esc(saludo())}${nombre ? ', ' + esc(nombre) : ''}</h2><p>${res.length ? esc(res.join(' · ')) + '.' : 'Todo está al día.'}</p></div><div class="pa-btns pf-heroe-b"><a class="m-btn m-btn-primario" href="#/mensajes" title="Escríbale a la firma">${sv('mensajes')}<span>Escribir a la firma</span></a><a class="m-btn m-btn-secundario" href="#/citas" title="Pida una reunión con la firma">${sv('citas')}<span>Pedir una cita</span></a></div></section>
      ${kpis}<div class="pf-dos">${cVen}${cMsj}</div>${C.tarjetaDocs()}${C.tarjetaPagos()}`;
  }

  function tarjetas() {
    const pv = proxVence().slice(0, 3), nl = sinLeer();
    return `<section class="aud-card pa-tarjeta pf-sec"><div class="aud-in-lcab"><h3>${sv('vence')}<span>Impuestos que vienen</span></h3><a class="m-btn m-btn-fantasma m-btn-sm" href="#/vencimientos" title="Abre el calendario de vencimientos">Ver calendario</a></div>${pv.length ? `<div class="pf-vs">${pv.map(filaV).join('')}</div>` : '<p class="m-texto-suave">No hay vencimientos pendientes publicados.</p>'}${nl ? `<div class="pa-btns"><a class="m-btn m-btn-secundario m-btn-sm" href="#/mensajes" title="Abre los mensajes de la firma">${sv('mensajes')}<span>${C.pl(nl, 'mensaje sin leer', 'mensajes sin leer')}</span></a></div>` : ''}</section>`;
  }

  function calMes() {
    const m = F.mes || hoy().slice(0, 7), [y, mm] = m.split('-').map(Number), pri = new Date(y, mm - 1, 1), n = new Date(y, mm, 0).getDate(), vac = (pri.getDay() + 6) % 7;
    const del = F.cal.filter(x => x.fecha.slice(0, 7) === m), h0 = hoy();
    const celdas = [];
    for (let i = 0; i < vac; i++) celdas.push('<span class="pf-c pf-c-v" aria-hidden="true"></span>');
    for (let d = 1; d <= n; d++) {
      const f = `${m}-${pad(d)}`, L = del.filter(x => x.fecha === f), fin = !habil(dd(f));
      const tono = L.length ? (L.some(x => estadoV(x)[1] === 'mal') ? 'mal' : L.some(x => x.estado === 'pendiente') ? 'pend' : 'ok') : '';
      celdas.push(L.length ? `<button type="button" class="pf-c${f === h0 ? ' hoy' : ''}${fin ? ' fin' : ''}" data-pf-dia="${f}" aria-pressed="${F.dia === f}" data-tono="${tono}" title="${esc(L.map(x => x.titulo + ' · ' + estadoV(x)[0]).join('\n'))}" aria-label="${esc(may(fLarga(f)) + ': ' + L.map(x => x.titulo).join(', '))}"><span>${d}</span><i aria-hidden="true">${L.slice(0, 3).map(() => '<em></em>').join('')}</i></button>` : `<span class="pf-c${f === h0 ? ' hoy' : ''}${fin ? ' fin' : ''}"><span>${d}</span></span>`);
    }
    const lista = (F.dia ? del.filter(x => x.fecha === F.dia) : del).sort((a, b) => a.fecha.localeCompare(b.fecha));
    const venc = del.filter(x => x.estado === 'pendiente' && x.fecha < h0).length, pend = del.filter(x => x.estado === 'pendiente' && x.fecha >= h0).length;
    return `<div class="pf-cal-cab"><button type="button" class="pf-cal-n" data-pf-mes="-1" title="Mes anterior" aria-label="Mes anterior">${sv('izq')}</button><h3>${may(MESES[mm - 1])} ${y}</h3><button type="button" class="pf-cal-n" data-pf-mes="1" title="Mes siguiente" aria-label="Mes siguiente">${sv('der')}</button>${m !== h0.slice(0, 7) ? '<button type="button" class="m-btn m-btn-fantasma m-btn-sm" data-pf-mes="0" title="Regresa a este mes">Este mes</button>' : ''}</div>
      <div class="pf-cal-g" role="grid" aria-label="Días de ${MESES[mm - 1]}">${['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'].map(t => `<span class="pf-c-d" aria-hidden="true">${t}</span>`).join('')}${celdas.join('')}</div>
      <div class="pf-cal-l"><div class="aud-in-lcab"><h4>${F.dia ? esc(may(fLarga(F.dia))) : 'Todo el mes'}</h4><span class="m-texto-suave">${F.dia ? '<button type="button" class="m-btn m-btn-fantasma m-btn-sm" data-pf-dia="" title="Muestra todo el mes">Ver todo el mes</button>' : esc(del.length ? C.pl(del.length, 'vencimiento', 'vencimientos') + (venc ? ' · ' + C.pl(venc, 'vencido sin marcar', 'vencidos sin marcar') : '') + (pend ? ' · ' + C.pl(pend, 'pendiente', 'pendientes') : '') + (venc || pend ? '' : ' · todo presentado') : 'Sin vencimientos')}</span></div>${lista.length ? `<div class="pf-vs">${lista.map(filaV).join('')}</div>` : '<p class="m-texto-suave">No hay vencimientos publicados este mes.</p>'}</div>`;
  }
  function vistaCal() {
    const cab = `<section class="aud-card pa-tarjeta"><h2>Calendario de vencimientos</h2><p class="m-texto-suave">Las fechas en que vence cada impuesto de su empresa, ya con los días inhábiles. La firma marca cada uno cuando lo presenta.</p><div class="pf-ley" aria-hidden="true"><span data-tono="pend">Pendiente</span><span data-tono="ok">Presentado</span><span data-tono="mal">Venció sin marcar</span></div></section>`;
    if (F.falta.cal) return cab + falta('El calendario se está terminando de conectar. Mientras tanto, pregunte sus fechas a la firma por Mensajes.');
    return cab + `<section class="aud-card pa-tarjeta pf-cal" data-pf-cal>${calMes()}</section>`;
  }

  const ESTC = { pendiente: ['Por confirmar', 'medio', 'La firma la confirma pronto'], confirmada: ['Confirmada', 'ok', 'La firma lo espera'], cancelada: ['Cancelada', '', 'Esta cita se canceló'] };
  function filaCita(c) {
    const e = ESTC[c.estado] || ESTC.pendiente, f = diaGT(c.inicio), ya = new Date(c.inicio).getTime() < Date.now(), puede = !ya && (c.estado === 'pendiente' || c.estado === 'confirmada') && new Date(c.inicio).getTime() - Date.now() > 2 * 36e5;
    return `<div class="pf-v pf-ci${c.estado === 'cancelada' || ya ? ' hecho' : ''}"><span class="pf-v-f" aria-hidden="true"><small>${D3[dd(f).getDay()]}</small><b>${dd(f).getDate()}</b><small>${MESES[dd(f).getMonth()].slice(0, 3)}</small></span><span class="pf-v-t"><b>${esc(horaGT(c.inicio))} · ${esc(may(DS[dd(f).getDay()]))}</b><small>${esc(c.tema || 'Reunión con la firma')}${c.codigo ? ' · código ' + esc(c.codigo) : ''}</small></span><span class="pa-chips"><span class="aud-chip ${e[1]}" title="${esc(e[2])}">${e[0]}</span>${puede ? `<button type="button" class="m-btn m-btn-secundario m-btn-sm" data-pf-cancelar="${esc(c.id)}" title="Cancela esta cita y libera la hora">Cancelar</button>` : ''}</span></div>`;
  }
  function horasHtml() {
    const d = F.cita.dia;
    if (!d) return '<p class="m-texto-suave pf-h-nada">Escoja primero el día.</p>';
    return `<div class="pf-horas" role="group" aria-label="Horas libres del ${esc(fLarga(d))}">${horasDe(d).map(h => { const oc = !!F.ocup[d + ' ' + h]; return `<button type="button" class="pf-h" data-pf-hora="${h}" aria-pressed="${F.cita.hora === h}"${oc ? ' disabled title="Esa hora ya está ocupada"' : ` title="Pide la cita a las ${h}"`}>${h}</button>`; }).join('')}</div>`;
  }
  function vistaCitas() {
    const cab = `<section class="aud-card pa-tarjeta"><h2>Citas con la firma</h2><p class="m-texto-suave">Pida una reunión en la oficina o por videollamada. La firma la confirma y le avisa; si no puede llegar, cancélela aquí con al menos dos horas.</p></section>`;
    if (F.falta.cit) return cab + falta('Las citas desde el portal se están terminando de conectar. Mientras tanto, pídala por Mensajes o por WhatsApp.');
    const V = citasVivas(), P = F.citas.filter(c => !V.includes(c)).slice(-5).reverse(), dias = proximosDias(), lleno = V.length >= 3;
    const pedir = lleno ? '<p class="m-texto-suave">Ya tiene tres citas por venir. Cancele una si necesita otra fecha.</p>' : `<form class="pa-form pf-pedir" data-pf-pedir novalidate>
      <div class="pf-paso"><span class="pf-paso-n">1</span><b>Día</b></div><div class="pf-cdia"><label class="m-campo pa-campo"><span class="sr-only">Día de la cita</span><input type="date" data-fecha id="pfCitaDia" min="${dias[0]}" max="${dias[dias.length - 1]}" value="${esc(F.cita.dia)}" placeholder="Escoja el día" required></label><small class="m-texto-suave">De lunes a viernes, sin feriados, hasta el ${esc(fLarga(dias[dias.length - 1]))}.</small></div>
      <div class="pf-paso"><span class="pf-paso-n">2</span><b>Hora</b><small class="m-texto-suave">Hora de Guatemala</small></div><div data-pf-horas>${horasHtml()}</div>
      <div class="pf-paso"><span class="pf-paso-n">3</span><b>De qué quiere hablar</b><small class="m-texto-suave">Opcional</small></div><label class="m-campo pa-campo"><span class="sr-only">Tema de la cita</span><textarea class="m-entrada" name="tema" maxlength="1000" rows="3" placeholder="Por ejemplo: revisar el cierre del año"></textarea></label>
      <p class="erp-error pa-error" data-error role="alert" hidden></p>
      <div class="pa-btns pa-btns-fin"><button type="submit" class="m-btn m-btn-primario" title="Manda la cita a la firma para que la confirme">${sv('citas')}<span>Pedir la cita</span></button></div></form>`;
    return cab + `<div class="pf-dos pf-dos-citas"><section class="aud-card pa-tarjeta"><h3 class="pf-h3">${sv('citas')}<span>Pedir una cita</span></h3>${pedir}</section>
      <section class="aud-card pa-tarjeta"><div class="aud-in-lcab"><h3 class="pf-h3">${sv('vence')}<span>Mis citas</span></h3><span class="m-texto-suave">${V.length ? C.pl(V.length, 'por venir', 'por venir') : ''}</span></div>${V.length ? `<div class="pf-vs">${V.map(filaCita).join('')}</div>` : '<p class="m-texto-suave">No tiene citas por venir.</p>'}${P.length ? `<details class="pf-antes"><summary>Anteriores · ${P.length}</summary><div class="pf-vs">${P.map(filaCita).join('')}</div></details>` : ''}</section></div>`;
  }

  const hMsj = m => { const t = new Date(m.creado), h = diaGT(t); return (h === hoy() ? '' : fCorta(h) + ' · ') + horaGT(t); };
  function burbujas() {
    if (!F.msj.length) return '<p class="m-texto-suave pf-hilo-vacio">Todavía no hay mensajes. Escriba lo que necesite: la firma le contesta aquí.</p>';
    let dia = '';
    return F.msj.map(m => { const d = diaGT(m.creado), sep = d !== dia ? `<p class="pf-sep"><span>${esc(d === hoy() ? 'Hoy' : may(fLarga(d)))}</span></p>` : ''; dia = d; return `${sep}<div class="pf-b" data-de="${esc(m.de)}" data-pf-m="${esc(m.id)}"><b>${esc(m.de === 'firma' ? m.nombre || 'La firma' : m.nombre || 'Usted')}</b><p>${C.nl(m.texto)}</p><small>${esc(hMsj(m))}${m.de === 'firma' && !m.leido ? ' · nuevo' : ''}</small></div>`; }).join('');
  }
  function vistaMsj() {
    const cab = `<section class="aud-card pa-tarjeta"><h2>Mensajes con la firma</h2><p class="m-texto-suave">Escríbale a la firma lo que necesite: una duda, un documento, una corrección. Lo leen en la oficina y le contestan aquí mismo.</p></section>`;
    if (F.falta.msj) return cab + falta('Los mensajes se están terminando de conectar. Mientras tanto, escríbale a la firma por WhatsApp.');
    return cab + `<section class="aud-card pa-tarjeta pf-chat"><div class="pf-hilo" data-pf-hilo aria-live="polite">${burbujas()}</div>
      <form class="pf-escribir" data-pf-escribir novalidate><label class="m-campo pa-campo"><span class="sr-only">Su mensaje</span><textarea class="m-entrada" name="texto" maxlength="3000" rows="2" placeholder="Escriba su mensaje" data-pf-texto>${esc(C.leer(DK + 'b.' + F.emp, ''))}</textarea></label><button type="submit" class="m-btn m-btn-primario" title="Manda el mensaje a la firma (Ctrl + Enter)">${sv('mandar')}<span>Mandar</span></button></form>
      <p class="m-texto-suave pf-chat-pie">Enter baja de línea; Ctrl + Enter lo manda.</p></section>`;
  }

  function vista(ruta) { return ruta === 'vencimientos' ? vistaCal() : ruta === 'citas' ? vistaCitas() : vistaMsj(); }

  async function leerOcup() {
    const dias = proximosDias();
    if (Date.now() - F.ocupLeido < 30000) return;
    F.ocupLeido = Date.now();
    try {
      let L = [];
      if (demo()) L = F.citas.filter(c => c.estado !== 'cancelada').map(c => c.inicio).concat([dias[0] + 'T09:00:00-06:00', dias[1] + 'T14:00:00-06:00']);
      else { const { data, error } = await C.D.sb.rpc('web_horas_ocupadas', { p_desde: dias[0], p_hasta: dias[dias.length - 1] }); if (error) throw error; L = data || []; }
      F.ocup = {}; L.forEach(t => { F.ocup[claveGT(t)] = true; });
      if (F.cita.hora && F.ocup[F.cita.dia + ' ' + F.cita.hora]) F.cita.hora = '';
      const z = document.querySelector('[data-pf-horas]'); if (z) z.innerHTML = horasHtml();
    } catch (e) { F.ocupLeido = 0; }
  }

  const MOT = { acceso: 'Su acceso no permite esto. Avise a la firma.', fecha: 'Esa fecha ya no se puede: escoja otra.', muchas: 'Ya tiene tres citas por venir.', ocupada: 'Esa hora se acaba de ocupar: escoja otra.', vacio: 'Escriba su mensaje.', tarde: 'Faltan menos de dos horas: para cancelarla avise a la firma por Mensajes o WhatsApp.', estado: 'Esa cita ya no se puede cancelar.' };
  async function rpc(fn, args) { const { data, error } = await C.D.sb.rpc(fn, args); if (error) throw C.traducir(error); if (data && data.ok === false) throw new Error(MOT[data.motivo] || 'No se pudo. Intente otra vez.'); return data; }

  async function pedirCita(fm) {
    const er = fm.querySelector('[data-error]'), b = fm.querySelector('[type=submit]'), mal = t => { er.textContent = t; er.hidden = false; };
    er.hidden = true;
    if (!F.cita.dia) { const t = fm.querySelector('.pfe-t'); if (t) t.focus({ preventScroll: true }); return mal('Escoja el día.'); }
    if (!F.cita.hora) return mal('Escoja la hora.');
    const inicio = F.cita.dia + 'T' + F.cita.hora + ':00-06:00', tema = C.limpio(fm.tema.value).slice(0, 1000);
    b.disabled = true;
    try {
      let r;
      if (demo()) { if (F.ocup[F.cita.dia + ' ' + F.cita.hora]) throw new Error(MOT.ocupada); const x = dLeer(); r = { codigo: Math.random().toString(36).slice(2, 8).toUpperCase() }; x.citas.push({ id: 'dc' + Date.now().toString(36), codigo: r.codigo, inicio, duracion_min: 60, tema, estado: 'pendiente' }); dPoner(x); }
      else r = await rpc('comun_cita_pedir', { p_empresa: F.emp, p_inicio: inicio, p_tema: tema });
      C.aviso(`Cita pedida para el ${fLarga(F.cita.dia)} a las ${F.cita.hora}. La firma se la confirma.`, 'ok', 6000);
      F.cita = { dia: '', hora: '' }; F.ocupLeido = 0; await C.pintar(true);
    } catch (x) { mal(C.traducir(x).message); if (/ocup/i.test(x.message)) { F.ocupLeido = 0; leerOcup(); } } finally { b.disabled = false; }
  }
  function cancelarCita(id) {
    const c = F.citas.find(x => String(x.id) === String(id)); if (!c) return;
    C.confirmar('¿Cancelar la cita?', `La cita del ${esc(fLarga(diaGT(c.inicio)))} a las ${esc(horaGT(c.inicio))} se cancela y la hora queda libre.`, 'Cancelar la cita', async () => {
      try {
        if (demo()) { const x = dLeer(), y = x.citas.find(z => String(z.id) === String(id)); if (y) y.estado = 'cancelada'; dPoner(x); }
        else await rpc('comun_cita_cancelar', { p_id: id });
        C.aviso('Cita cancelada.', 'ok'); F.ocupLeido = 0; if (window.PortalCampana) window.PortalCampana.marcar(['cita:' + id + ':no']); await C.pintar(true);
      } catch (x) { C.aviso(C.traducir(x).message, 'mal', 7000); return false; }
    });
  }

  function hiloAbajo(suave) { const h = document.querySelector('[data-pf-hilo]'); if (!h) return; if (suave && !matchMedia('(prefers-reduced-motion: reduce)').matches) h.scrollTo({ top: h.scrollHeight, behavior: 'smooth' }); else h.scrollTop = h.scrollHeight; }
  function repintarHilo(nuevos) {
    const h = document.querySelector('[data-pf-hilo]'); if (!h) return;
    const abajo = h.scrollHeight - h.scrollTop - h.clientHeight < 60;
    h.innerHTML = burbujas();
    (nuevos || []).forEach(id => { const el = h.querySelector(`[data-pf-m="${CSS.escape(String(id))}"]`); if (el) el.classList.add('pf-b-nueva'); });
    if (abajo || (nuevos && nuevos.length)) hiloAbajo(true);
  }
  async function marcarLeidos() {
    if (!sinLeer()) return;
    const ahora = new Date().toISOString();
    try {
      if (demo()) { const x = dLeer(); x.msj.forEach(m => { if (m.de === 'firma' && !m.leido) m.leido = ahora; }); dPoner(x); }
      else await C.D.sb.rpc('comun_mensajes_leidos', { p_empresa: F.emp });
      F.msj.forEach(m => { if (m.de === 'firma' && !m.leido) m.leido = ahora; });
      document.querySelectorAll('#menu a[href="#/mensajes"] .pf-nav-n').forEach(n => n.remove());
    } catch (e) { return; }
  }
  async function mandar(fm) {
    const ta = fm.texto, txt = String(ta.value || '').trim(), b = fm.querySelector('[type=submit]');
    if (!txt) { ta.setAttribute('aria-invalid', 'true'); ta.focus({ preventScroll: true }); C.aviso(MOT.vacio, 'mal'); return; }
    b.disabled = true;
    try {
      let id;
      if (demo()) { const x = dLeer(); id = 'dm' + Date.now().toString(36); const yo = C.emp(); x.msj.push({ id, de: 'cliente', nombre: yo.nombre || 'Usted', texto: txt, creado: new Date().toISOString(), leido: null }); dPoner(x); F.msj = x.msj; }
      else { const r = await rpc('comun_mensaje_mandar', { p_empresa: F.emp, p_texto: txt }); id = r.id; F.cargado = 0; await cargar(F.emp, true); }
      ta.value = ''; ta.removeAttribute('aria-invalid'); C.poner(DK + 'b.' + F.emp, ''); repintarHilo([id]); ta.focus({ preventScroll: true });
    } catch (x) { C.aviso(C.traducir(x).message, 'mal', 7000); } finally { b.disabled = false; }
  }
  async function refrescarMsj() {
    if (!F.verMsj || document.hidden || !/^#\/mensajes/.test(location.hash)) return;
    const antes = new Set(F.msj.map(m => String(m.id)));
    try { F.cargado = 0; await cargar(F.emp, true); } catch (e) { return; }
    const nuevos = F.msj.filter(m => !antes.has(String(m.id))).map(m => m.id);
    if (nuevos.length) { repintarHilo(nuevos); marcarLeidos(); }
  }

  function enlazar(raiz) {
    clearInterval(F.t); F.t = null; F.verMsj = false;
    if (!raiz) return;
    const cal = raiz.querySelector('[data-pf-cal]');
    if (cal) cal.addEventListener('click', e => {
      const b = e.target.closest('[data-pf-mes], [data-pf-dia]'); if (!b) return;
      if ('pfMes' in b.dataset) { const k = +b.dataset.pfMes, m = F.mes || hoy().slice(0, 7); if (k === 0) F.mes = hoy().slice(0, 7); else { const d = dd(m + '-01'); d.setMonth(d.getMonth() + k); F.mes = iso(d).slice(0, 7); } F.dia = ''; }
      else F.dia = F.dia === b.dataset.pfDia ? '' : b.dataset.pfDia;
      const y = window.scrollY, foco = b.dataset.pfMes != null ? `[data-pf-mes="${b.dataset.pfMes}"]` : F.dia ? `[data-pf-dia="${F.dia}"]` : null;
      cal.style.minHeight = Math.max(cal.offsetHeight, parseFloat(cal.style.minHeight) || 0) + 'px'; cal.innerHTML = calMes(); window.scrollTo(0, y);
      const f = foco && cal.querySelector(foco); if (f) f.focus({ preventScroll: true });
    });
    const fp = raiz.querySelector('[data-pf-pedir]');
    if (fp) {
      leerOcup();
      const di = fp.querySelector('#pfCitaDia');
      if (di && window.PortalFecha) {
        di._ok = f => proximosDias().includes(f);
        di._noVale = f => `El ${fLarga(f)} no hay citas: escoja otro día.`;
        PortalFecha.mejorar(di);
        di.addEventListener('change', () => { if (di.value === F.cita.dia) return; F.cita.dia = di.value; F.cita.hora = ''; fp.querySelector('[data-pf-horas]').innerHTML = horasHtml(); fp.querySelector('[data-error]').hidden = true; leerOcup(); });
      }
      fp.addEventListener('click', e => {
        const d = e.target.closest('[data-pf-cdia]'), h = e.target.closest('[data-pf-hora]');
        if (d) { F.cita.dia = d.dataset.pfCdia; F.cita.hora = ''; fp.querySelectorAll('[data-pf-cdia]').forEach(x => x.setAttribute('aria-pressed', String(x === d))); fp.querySelector('[data-pf-horas]').innerHTML = horasHtml(); fp.querySelector('[data-error]').hidden = true; leerOcup(); }
        if (h && !h.disabled) { F.cita.hora = h.dataset.pfHora; fp.querySelectorAll('[data-pf-hora]').forEach(x => x.setAttribute('aria-pressed', String(x === h))); fp.querySelector('[data-error]').hidden = true; }
      });
      fp.addEventListener('submit', e => { e.preventDefault(); pedirCita(fp); });
    }
    raiz.querySelectorAll('[data-pf-cancelar]').forEach(b => b.addEventListener('click', () => cancelarCita(b.dataset.pfCancelar)));
    const fe = raiz.querySelector('[data-pf-escribir]');
    if (fe) {
      F.verMsj = true; hiloAbajo(false); marcarLeidos();
      const ta = fe.texto;
      ta.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); mandar(fe); } });
      ta.addEventListener('input', () => { ta.removeAttribute('aria-invalid'); C.poner(DK + 'b.' + F.emp, ta.value.slice(0, 3000)); });
      fe.addEventListener('submit', e => { e.preventDefault(); mandar(fe); });
      F.t = setInterval(refrescarMsj, 30000);
    }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refrescarMsj(); });

  function campana() {
    const L = [], ahora = Date.now();
    F.msj.forEach(m => { if (m.de !== 'firma') return; const t = Date.parse(m.creado || ''); if (!t || ahora - t > 15 * 864e5) return; L.push({ id: 'msj:' + m.id, ic: 'msj', tono: 'info', tit: 'La firma le escribió', det: String(m.texto || '').replace(/\s+/g, ' ').slice(0, 120), t, ir: '#/mensajes', ver: 'Mensajes', leido: !!m.leido }); });
    F.citas.forEach(c => {
      const ti = Date.parse(c.inicio), cu = `${may(fLarga(diaGT(c.inicio)))} a las ${horaGT(c.inicio)}`, t = Date.parse(c.cambio || '') || 0;
      if (c.estado === 'confirmada' && ti > ahora) L.push({ id: 'cita:' + c.id + ':ok', ic: 'cita', tono: 'ok', tit: 'La firma confirmó su cita', det: cu, sub: c.tema || '', t, ir: '#/citas', ver: 'Citas' });
      else if (c.estado === 'cancelada' && ti > ahora - 864e5) L.push({ id: 'cita:' + c.id + ':no', ic: 'citaNo', tono: 'mal', tit: 'Su cita quedó cancelada', det: cu, sub: 'Puede pedir otra en Citas', t, ir: '#/citas', ver: 'Citas' });
    });
    F.cal.forEach(x => { if (x.estado !== 'pendiente') return; const d = diasA(x.fecha); if (d < 0 || d > 3) return; L.push({ id: 'vence:' + x.clave, ic: 'vence', tono: d <= 1 ? 'mal' : 'medio', tit: d === 0 ? 'Vence hoy' : d === 1 ? 'Vence mañana' : `Vence en ${d} días`, det: x.titulo, sub: may(fLarga(x.fecha)), t: ahora, ir: '#/vencimientos', ver: 'Vencimientos' }); });
    return L;
  }
  window.PortalFirma = { iniciar: ctx => { C = ctx; Object.assign(C.ICO, ICO); }, cargar, inicio, tarjetas, vista, enlazar, nav, TIT, sinLeer, campana };
})();
