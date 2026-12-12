(() => {
  let C = null;
  const F = { emp: '', cal: [], citas: [], msj: [], falta: {}, ocup: {}, ocupLeido: 0, mes: '', dia: '', cita: { dia: '', hora: '' }, cargado: 0, t: null, verMsj: false, mesL: [], fal: [], mesAb: '', imp: [], impA: 0 };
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
    der: '<path d="m9 6 6 6-6 6"/>',
    mes: '<rect x="4.5" y="4" width="15" height="17" rx="2"/><path d="M9 4V2.8h6V4"/><path d="m8.5 13 2.3 2.3 4.7-4.8"/>',
    subir: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
    listo: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    imp: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2Z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    reloj: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.5 2"/>',
    raya: '<path d="M7 12h10"/>',
    punto: '<circle cx="12" cy="12" r="3.2"/>',
    alerta: '<path d="M12 7.5v6"/><path d="M12 17h.01"/><circle cx="12" cy="12" r="9"/>',
    ojo: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'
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
  const dLeer = () => { let x = C.leer(DK + F.emp, null); if (!x || !Array.isArray(x.cal)) { x = semilla(); C.poner(DK + F.emp, x); } if (!Array.isArray(x.mesL)) { Object.assign(x, semillaMes()); C.poner(DK + F.emp, x); } if (!Array.isArray(x.imp)) { x.imp = semillaImp(); C.poner(DK + F.emp, x); } return x; };
  const dPoner = x => C.poner(DK + F.emp, x);

  async function uno(k, fn) { try { const v = await fn(); F.falta[k] = false; return v; } catch (er) { if (sinTabla(er)) { F.falta[k] = true; return []; } throw er; } }
  async function cargar(emp, forzar) {
    if (emp !== F.emp) { F.emp = emp; F.cargado = 0; F.mes = ''; F.dia = ''; F.cita = { dia: '', hora: '' }; F.ocup = {}; F.ocupLeido = 0; }
    if (!forzar && Date.now() - F.cargado < 20000) return;
    if (demo()) { const x = dLeer(); F.cal = x.cal; F.citas = x.citas; F.msj = x.msj; F.mesL = x.mesL || []; F.fal = x.fal || []; F.imp = x.imp || []; F.cargado = Date.now(); return; }
    const sb = C.D.sb, desde = masDias(hoy(), -120);
    const [cal, citas, msj, mesL, fal, imp] = await Promise.all([
      uno('cal', async () => { const { data, error } = await sb.from('comun_calendario').select('clave, fecha, titulo, periodo, estado, detalle').eq('empresa_id', emp).gte('fecha', desde).order('fecha').limit(400); if (error) throw error; return data || []; }),
      uno('cit', async () => { const { data, error } = await sb.rpc('comun_citas_mias', { p_empresa: emp }); if (error) throw error; return data || []; }),
      uno('msj', async () => { const { data, error } = await sb.from('comun_mensajes').select('id, de, nombre, texto, creado, leido').eq('empresa_id', emp).order('creado', { ascending: false }).limit(200); if (error) throw error; return (data || []).reverse(); }),
      uno('mes', async () => { const { data, error } = await sb.from('comun_mes_cliente').select('periodo, etapas, actualizado').eq('empresa_id', emp).order('periodo', { ascending: false }).limit(3); if (error) throw error; return data || []; }),
      uno('fal', async () => { const { data, error } = await sb.from('comun_mes_falta').select('id, periodo, tipo, texto, creado, mandado_en, mandado_nota, archivo_nombre, recibido_en').eq('empresa_id', emp).gte('periodo', perMas(hoy().slice(0, 7), -4)).order('creado').limit(200); if (error) throw error; return data || []; }),
      uno('imp', async () => { const { data, error } = await sb.from('comun_impuestos').select('clave, anio, periodo, impuesto, orden, estado, monto, formulario, presentado, pagado, vence, docs').eq('empresa_id', emp).gte('anio', new Date().getFullYear() - 1).order('periodo').limit(1000); if (error) throw error; return data || []; })
    ]);
    F.cal = cal; F.citas = citas; F.msj = msj; F.mesL = mesL; F.fal = fal; F.imp = imp; F.cargado = Date.now();
  }

  const sinLeer = () => F.msj.filter(m => m.de === 'firma' && !m.leido).length;
  const proxVence = () => F.cal.filter(x => x.estado === 'pendiente' && x.fecha >= hoy()).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const vencidos = () => F.cal.filter(x => x.estado === 'pendiente' && x.fecha < hoy());
  const citasVivas = () => F.citas.filter(c => (c.estado === 'pendiente' || c.estado === 'confirmada') && new Date(c.inicio).getTime() > Date.now() - 36e5).sort((a, b) => String(a.inicio).localeCompare(String(b.inicio)));
  const docsNuevos = () => (C.docs() || []).filter(x => Date.now() - new Date(x.publicado).getTime() < 15 * 864e5);

  function nav() {
    const n = sinLeer();
    return [...(mesSinTabla() ? [] : [['#/mes', 'mes', 'Su mes', falPend().length]]), ...(impSinTabla() ? [] : [['#/impuestos', 'imp', 'Sus impuestos', impVencidos().length]]), ['#/vencimientos', 'vence', 'Vencimientos', 0], ['#/citas', 'citas', 'Citas', 0], ['#/mensajes', 'mensajes', 'Mensajes', n]];
  }
  const TIT = { '#/vencimientos': 'Calendario de vencimientos', '#/citas': 'Citas con la firma', '#/mensajes': 'Mensajes con la firma', '#/mes': 'Su mes', '#/impuestos': 'Sus impuestos' };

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
    const fpn = mesSinTabla() ? 0 : falPend().length; if (fpn) res.push(C.pl(fpn, 'documento por mandar a la firma', 'documentos por mandar a la firma'));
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
      ${kpis}${tarjetaMes()}<div class="pf-dos">${cVen}${cMsj}</div>${C.tarjetaDocs()}${C.tarjetaPagos()}`;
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

  function vista(ruta) { return ruta === 'impuestos' ? vistaImp() : ruta === 'mes' ? vistaMes() : ruta === 'vencimientos' ? vistaCal() : ruta === 'citas' ? vistaCitas() : vistaMsj(); }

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
    navMes();
    enlazarImp(raiz);
    raiz.querySelectorAll('[data-pf-mande]').forEach(b => b.addEventListener('click', () => hojaMande(b.dataset.pfMande)));
    raiz.querySelectorAll('[data-pf-per]').forEach(x => x.addEventListener('toggle', () => { if (x.open) F.mesAb = x.dataset.pfPer; }));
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
    F.fal.forEach(x => { if (x.recibido_en) { const t = Date.parse(x.recibido_en) || 0; if (ahora - t < 7 * 864e5) L.push({ id: 'rec:' + x.id, ic: 'listo', tono: 'ok', tit: 'La firma recibió lo que mandó', det: x.texto, sub: perTxt(x.periodo), t, ir: '#/mes', ver: 'Su mes' }); } else if (!x.mandado_en) L.push({ id: 'falta:' + x.id, ic: 'doc', tono: 'medio', tit: 'La firma necesita que le mande', det: x.texto, sub: perTxt(x.periodo), t: Date.parse(x.creado || '') || ahora, ir: '#/mes', ver: 'Su mes' }); });
    F.cal.forEach(x => { if (x.estado !== 'pendiente') return; const d = diasA(x.fecha); if (d < 0 || d > 3) return; L.push({ id: 'vence:' + x.clave, ic: 'vence', tono: d <= 1 ? 'mal' : 'medio', tit: d === 0 ? 'Vence hoy' : d === 1 ? 'Vence mañana' : `Vence en ${d} días`, det: x.titulo, sub: may(fLarga(x.fecha)), t: ahora, ir: '#/vencimientos', ver: 'Vencimientos' }); });
    return L;
  }
  const MES_EST = { ok: ['Hecho', 'La firma ya terminó esta etapa'], falta: ['En proceso', 'La firma está trabajando esta etapa'], pend: ['Pendiente', 'La firma todavía no empieza esta etapa'], na: ['No aplica', 'Esta etapa no lleva este mes'] };
  const MES_TIPOS = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'application/pdf'];
  const MES_MAX = 25 * 1024 * 1024;
  const perTxt = p => { const [y, m] = String(p).split('-').map(Number); return m ? may(MESES[m - 1]) + ' ' + y : String(p); };
  const perMas = (p, n) => { const [y, m] = String(p).split('-').map(Number), d = new Date(y, m - 1 + n, 1); return d.getFullYear() + '-' + pad(d.getMonth() + 1); };
  const mesSinTabla = () => !!(F.falta.mes && F.falta.fal);
  const falPend = () => F.fal.filter(x => !x.mandado_en && !x.recibido_en);
  const ordFal = x => x.recibido_en ? 2 : x.mandado_en ? 1 : 0;
  const falDe = p => F.fal.filter(x => x.periodo === p).sort((a, b) => (ordFal(a) - ordFal(b)) || String(a.creado || '').localeCompare(String(b.creado || '')));
  const periodosMes = () => [...new Set([...F.mesL.map(x => x.periodo), ...F.fal.filter(x => !x.recibido_en).map(x => x.periodo)])].filter(Boolean).sort().reverse().slice(0, 3);
  function semillaMes() {
    const p0 = perMas(hoy().slice(0, 7), -1), p1 = perMas(p0, -1), p2 = perMas(p0, -2), E = ['Documentos recibidos', 'Compras y ventas', 'Bancos y planilla', 'Impuestos', 'Revisión y entrega'];
    const et = l => E.map((t, i) => ({ k: 'f' + (i + 1), t, est: l[i] })), ah = Date.now(), d = n => new Date(ah - n * 864e5).toISOString();
    return {
      mesL: [{ periodo: p0, etapas: et(['ok', 'falta', 'pend', 'pend', 'pend']), actualizado: d(0.2) }, { periodo: p1, etapas: et(['ok', 'ok', 'ok', 'ok', 'falta']), actualizado: d(6) }, { periodo: p2, etapas: et(['ok', 'ok', 'na', 'ok', 'ok']), actualizado: d(30) }],
      fal: [
        { id: 'df1', periodo: p0, tipo: 'estados', texto: 'Estados de cuenta · Banrural y BI', creado: d(1) },
        { id: 'df2', periodo: p0, tipo: 'planilla', texto: 'Planilla', creado: d(1) },
        { id: 'df3', periodo: p1, tipo: 'facturas', texto: 'Facturas en papel', creado: d(20), mandado_en: d(18), archivo_nombre: 'facturas-octubre.pdf', recibido_en: d(17) }
      ]
    };
  }
  function etapasHtml(r) {
    const L = r && Array.isArray(r.etapas) ? r.etapas : [];
    if (!L.length) return '<p class="m-texto-suave">La firma todavía no empieza este mes.</p>';
    return `<ol class="pf-et" aria-label="Etapas del mes">${L.map((e, i) => { const s = MES_EST[e.est] || MES_EST.pend; return `<li class="pf-et-p" data-est="${esc(MES_EST[e.est] ? e.est : 'pend')}" title="${esc(s[1])}"><span class="pf-et-n" aria-hidden="true">${e.est === 'ok' ? sv('listo') : i + 1}</span><span class="pf-et-t"><b>${esc(e.t || 'Etapa ' + (i + 1))}</b><small>${s[0]}</small></span></li>`; }).join('')}</ol>`;
  }
  function resumenMes(p) {
    const r = F.mesL.find(x => x.periodo === p), L = r && Array.isArray(r.etapas) ? r.etapas : [], ap = L.filter(e => e.est !== 'na'), ok = ap.filter(e => e.est === 'ok').length, pend = falDe(p).filter(x => !x.mandado_en && !x.recibido_en).length;
    return { r, pend, txt: [L.length ? (ap.length && ok === ap.length ? 'Terminado' : `${ok} de ${ap.length} etapas hechas`) : 'Sin empezar', pend ? C.pl(pend, 'documento por mandar', 'documentos por mandar') : ''].filter(Boolean).join(' · ') };
  }
  function filaFal(x) {
    const rec = !!x.recibido_en, man = !!x.mandado_en;
    const chip = rec ? `<span class="aud-chip ok" title="La firma ya lo tiene">Recibido</span>` : man ? `<span class="aud-chip medio" title="La firma lo revisa y lo marca como recibido">Mandado el ${esc(fCorta(diaGT(x.mandado_en)))}</span>` : '';
    const det = man ? [x.archivo_nombre ? 'Adjuntó ' + x.archivo_nombre : 'Sin archivo adjunto', x.mandado_nota ? '«' + x.mandado_nota + '»' : ''].filter(Boolean).join(' · ') : 'Falta que lo mande';
    const btn = rec ? '' : `<button type="button" class="m-btn ${man ? 'm-btn-secundario' : 'm-btn-primario'} m-btn-sm" data-pf-mande="${esc(x.id)}" title="${man ? 'Mande otro archivo o cambie la nota' : 'Le avisa a la firma que ya lo mandó; puede adjuntar la foto o el PDF'}">${man ? 'Mandar otra vez' : 'Ya lo mandé'}</button>`;
    return `<div class="pf-fal${rec ? ' hecho' : ''}"><span class="pf-fal-i" aria-hidden="true">${sv(rec ? 'listo' : 'carpeta')}</span><span class="pf-v-t"><b>${esc(x.texto)}</b><small>${esc(det)}</small></span><span class="pa-chips">${chip}${btn}</span></div>`;
  }
  function vistaMes() {
    const cab = `<section class="aud-card pa-tarjeta"><h2>Su mes</h2><p class="m-texto-suave">En qué va la firma con su contabilidad de cada mes y lo que falta que usted mande. Cuando lo mande, toque «Ya lo mandé»; si lo tiene a la mano, adjunte la foto o el PDF y le llega directo a la firma.</p></section>`;
    if (mesSinTabla()) return cab + falta('Esta parte se está terminando de conectar. Mientras tanto, pregunte por Mensajes qué le falta mandar.');
    const P = periodosMes();
    if (!P.length) return cab + falta('La firma todavía no ha publicado el avance de su mes.');
    const ab = P.includes(F.mesAb) ? F.mesAb : P[0];
    return cab + P.map(p => { const z = resumenMes(p), fs = falDe(p); return `<details class="aud-card pa-tarjeta pf-mes" data-pf-per="${esc(p)}"${p === ab ? ' open' : ''}><summary title="Abre o cierra ${esc(perTxt(p).toLowerCase())}"><span class="pf-mes-tit"><b>${esc(perTxt(p))}</b><small>${esc(z.txt)}</small></span>${z.pend ? `<span class="aud-chip medio">${z.pend} por mandar</span>` : ''}<span class="pf-mes-fl" aria-hidden="true">${sv('der')}</span></summary><div class="pf-mes-c">${etapasHtml(z.r)}<h3 class="pf-mes-h">Lo que falta que mande</h3>${fs.length ? `<div class="pf-fals">${fs.map(filaFal).join('')}</div>` : '<p class="m-texto-suave">No le falta mandar nada de este mes.</p>'}</div></details>`; }).join('');
  }
  function navMes() {
    const a = document.querySelector('#menu a[href="#/mes"]'); if (!a) return;
    const n = falPend().length; let s = a.querySelector('.pf-nav-n');
    if (!n) { if (s) s.remove(); return; }
    if (!s) { s = document.createElement('span'); s.className = 'pf-nav-n'; const t = a.querySelector('.m-txt'); if (t) t.after(s); else a.appendChild(s); }
    s.textContent = String(n); s.title = n + ' por mandar';
  }
  function tarjetaMes() {
    if (mesSinTabla()) return '';
    const P = periodosMes(); if (!P.length) return '';
    const p = P[0], z = resumenMes(p), fp = falPend().slice(0, 3), mas = falPend().length - fp.length;
    return `<section class="aud-card pa-tarjeta pf-sec pf-mes-ini"><div class="aud-in-lcab"><h3>${sv('mes')}<span>Su mes · ${esc(perTxt(p))}</span></h3><a class="m-btn m-btn-fantasma m-btn-sm" href="#/mes" title="Abre el avance de sus meses">Ver su mes</a></div><p class="m-texto-suave pf-mes-res">${esc(z.txt)}</p>${etapasHtml(z.r)}${fp.length ? `<div class="pf-fals">${fp.map(filaFal).join('')}</div>${mas > 0 ? `<p class="m-texto-suave">Y ${C.pl(mas, 'más', 'más')} en <a href="#/mes">Su mes</a>.</p>` : ''}` : ''}</section>`;
  }
  function hojaMande(id) {
    const x = F.fal.find(z => String(z.id) === String(id)); if (!x || !C.hoja) return;
    let arch = null, url = '';
    const f = C.hoja('Ya lo mandé', `<p class="pf-mh-q"><b>${esc(x.texto)}</b><small>${esc(perTxt(x.periodo))}</small></p><p class="m-texto-suave">Si lo tiene a la mano, adjunte la foto o el PDF y le llega directo a la firma. Si lo mandó por otro lado (correo, WhatsApp o en papel), solo avise aquí.</p>
      <label class="pp-zona" data-pfm-zona><input type="file" class="sr-only" data-pfm-arch accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif,application/pdf"><span class="pp-zona-t">${sv('subir')}<b data-pfm-zt>Adjuntar foto o PDF</b><small>Opcional · hasta 25 MB · también puede arrastrarlo aquí</small></span></label><div class="pf-mh-prev" data-pfm-prev></div>
      <label class="m-campo pa-campo"><span>Nota para la firma (opcional)</span><textarea class="m-entrada" rows="2" maxlength="500" data-pfm-nota placeholder="Por ejemplo: el de BI se lo mando el lunes">${esc(x.mandado_nota || '')}</textarea></label>`,
      `<button type="button" class="m-btn m-btn-secundario m-btn-sm" data-cerrar title="Regresa sin avisar nada">Cancelar</button><button type="button" class="m-btn m-btn-primario m-btn-sm" data-pfm-si title="Le avisa a la firma que ya lo mandó">Avisar a la firma</button>`);
    const $ = s => f.querySelector(s), inp = $('[data-pfm-arch]'), zona = $('[data-pfm-zona]');
    const prev = () => { $('[data-pfm-zt]').textContent = arch ? 'Cambiar el archivo' : 'Adjuntar foto o PDF'; $('[data-pfm-prev]').innerHTML = !arch ? '' : /^image\/(jpeg|png|webp)$/.test(arch.type) ? `<img class="pp-prev" src="${url}" alt="Vista del archivo que va a mandar">` : `<div class="pp-prev pp-prev-doc">${sv('carpeta')}<b>${esc(arch.name)}</b><small>${arch.size < 1048576 ? Math.max(1, Math.round(arch.size / 1024)) + ' KB' : (arch.size / 1048576).toFixed(1) + ' MB'}${/heic|heif/i.test(arch.type + arch.name) ? ' · foto del iPhone: se ve completa en la firma' : ''}</small></div>`; };
    const tomar = fl => { if (!fl) return; const t = fl.type || (/\.(heic|heif)$/i.test(fl.name) ? 'image/heic' : ''); if (!MES_TIPOS.includes(t)) { C.aviso('Ese archivo no es una foto ni un PDF.', 'mal', 6000); return; } if (fl.size > MES_MAX) { C.aviso('El archivo pesa más de 25 MB. Mande un PDF más liviano o tome la foto otra vez.', 'mal', 7000); return; } if (url) URL.revokeObjectURL(url); arch = t === fl.type ? fl : new File([fl], fl.name, { type: t }); url = URL.createObjectURL(arch); prev(); };
    inp.addEventListener('change', () => tomar(inp.files[0]));
    zona.addEventListener('dragover', e => { e.preventDefault(); zona.setAttribute('data-sobre', ''); });
    zona.addEventListener('dragleave', () => zona.removeAttribute('data-sobre'));
    zona.addEventListener('drop', e => { e.preventDefault(); zona.removeAttribute('data-sobre'); tomar(e.dataTransfer.files[0]); });
    $('[data-pfm-nota]').focus({ preventScroll: true });
    $('[data-pfm-si]').addEventListener('click', async ev => {
      const b = ev.currentTarget, nota = C.limpio($('[data-pfm-nota]').value).slice(0, 500);
      b.disabled = true;
      try {
        if (demo()) { const d = dLeer(), y = (d.fal || []).find(z => String(z.id) === String(x.id)); if (y) { y.mandado_en = new Date().toISOString(); y.mandado_nota = nota || null; if (arch) y.archivo_nombre = arch.name; } dPoner(d); }
        else {
          let ruta = null;
          if (arch) {
            const ext = ((/\.([a-z0-9]{2,5})$/i.exec(arch.name) || [])[1] || (arch.type === 'application/pdf' ? 'pdf' : 'jpg')).toLowerCase();
            ruta = `${F.emp}/${x.id}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
            const up = await C.D.sb.storage.from('comun-mandados').upload(ruta, arch, { contentType: arch.type, upsert: false });
            if (up.error) throw C.traducir(up.error);
          }
          const { error } = await C.D.sb.rpc('comun_ya_lo_mande', { p_id: x.id, p_nota: nota || null, p_archivo: ruta, p_nombre: arch ? arch.name.slice(0, 200) : null, p_tipo: arch ? arch.type : null });
          if (error) { if (ruta) await C.D.sb.storage.from('comun-mandados').remove([ruta]).catch(() => null); throw C.traducir(error); }
        }
        f.cerrar(); if (url) URL.revokeObjectURL(url);
        C.aviso(arch ? 'Listo: su archivo va a la firma y ya le avisamos.' : 'Listo: le avisamos a la firma que ya lo mandó.', 'ok', 6000);
        F.cargado = 0; await C.pintar(true);
      } catch (e) { C.aviso(C.traducir(e).message, 'mal', 8000); }
      finally { b.disabled = false; }
    });
  }
  const IMP_EST = { pagado: ['Pagado', 'ok', 'La firma lo presentó y quedó pagado'], presentado: ['Presentado', 'ok', 'La firma ya lo presentó'], proceso: ['En proceso', 'medio', 'La firma lo está preparando para presentarlo'], sinmov: ['Sin movimiento', 'nada', 'Se presentó sin movimiento'], pendiente: ['Pendiente', '', 'Todavía no se presenta'], vencido: ['Vencido', 'mal', 'Pasó la fecha y todavía no se marca como presentado'] };
  const IMP_DOC = { decl: 'Declaración', boleta: 'Boleta', pago: 'Boleta de pago' }, IMP_DOC_IGSS = { decl: 'Planilla', boleta: 'Recibo' };
  const impSinTabla = () => !!F.falta.imp;
  const qImp = n => 'Q ' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const estImp = x => x.estado === 'pendiente' && x.vence && x.vence < hoy() ? 'vencido' : IMP_EST[x.estado] ? x.estado : 'pendiente';
  const impVencidos = () => F.imp.filter(x => estImp(x) === 'vencido');
  const impAnios = () => { const a = new Date().getFullYear(); return [a, a - 1].filter(y => y === a || F.imp.some(x => Number(x.anio) === y)); };
  const PESO_IMP = { vencido: 6, pendiente: 5, proceso: 4, presentado: 2, pagado: 1, sinmov: 0 };
  function semillaImp() {
    const h = new Date(), a = h.getFullYear(), mh = h.getMonth() + 1, L = [], d = (y, m, k) => y + '-' + pad(m) + '-' + pad(k);
    const sig = (y, m) => m === 12 ? [y + 1, 1] : [y, m + 1];
    for (const y of [a - 1, a]) for (let m = 1; m <= (y === a ? mh : 12); m++) {
      const [vy, vm] = sig(y, m), venc = d(vy, vm, 28), per = y + '-' + pad(m), viejo = y < a || m < mh - 1, previo = y === a && m === mh - 1;
      const pone = (imp, orden, est, monto, docs) => L.push({ clave: imp + '|' + per, anio: y, periodo: per, impuesto: imp, orden, estado: est, monto: est === 'pagado' || est === 'presentado' ? monto : null, formulario: est === 'pagado' || est === 'presentado' ? String(1300000000 + y * 13 + m * 7 + orden) : null, presentado: est === 'pagado' || est === 'presentado' || est === 'sinmov' ? d(vy, vm, 18) : null, pagado: est === 'pagado' ? d(vy, vm, 20) : null, vence: venc, docs: est === 'pendiente' ? [] : docs });
      pone('IVA', 0, viejo ? 'pagado' : previo ? 'proceso' : 'pendiente', 1180 + ((m * 137) % 900), [{ k: 'decl', nombre: '1 Declaracion IVA.pdf' }, { k: 'boleta', nombre: '1 Boleta IVA.pdf' }]);
      if (m % 3 === 0) { pone('ISO', 1, viejo ? 'pagado' : 'pendiente', 2450, [{ k: 'decl', nombre: '2 Declaracion ISO.pdf' }, { k: 'boleta', nombre: '2 Boleta ISO.pdf' }]); pone('ISR', 2, viejo ? 'presentado' : 'pendiente', 0, [{ k: 'decl', nombre: '3 Declaracion ISR.pdf' }]); }
      pone('Retenciones de IVA', 4, viejo ? (m % 4 === 0 ? 'sinmov' : 'pagado') : 'pendiente', 310 + m * 12, [{ k: 'decl', nombre: '5 Declaracion RetIVA.pdf' }, { k: 'boleta', nombre: '5 Boleta RetIVA.pdf' }]);
      pone('IGSS', 40, viejo ? 'pagado' : 'pendiente', 3260.5, [{ k: 'decl', nombre: 'Planilla IGSS.pdf' }, { k: 'boleta', nombre: 'Recibo IGSS.pdf' }]);
    }
    const ig = L.find(x => x.impuesto === 'IGSS' && x.periodo === (mh === 1 ? (a - 1) + '-12' : a + '-' + pad(mh - 1))); if (ig) ig.vence = masDias(hoy(), -3);
    return L;
  }
  function filasImp(anio) {
    const L = F.imp.filter(x => Number(x.anio) === anio), por = new Map();
    L.forEach(x => { const k = x.impuesto; if (!por.has(k)) por.set(k, { nom: k, orden: Number(x.orden) || 0, m: {} }); const f = por.get(k); f.orden = Math.min(f.orden, Number(x.orden) || 0); const mm = Number(String(x.periodo).slice(5, 7)); (f.m[mm] = f.m[mm] || []).push(x); });
    return [...por.values()].sort((a, b) => a.orden - b.orden || a.nom.localeCompare(b.nom));
  }
  const estCelda = l => l.map(estImp).sort((a, b) => PESO_IMP[b] - PESO_IMP[a])[0];
  const ICO_EST = { pagado: 'listo', presentado: 'listo', proceso: 'reloj', sinmov: 'raya', pendiente: 'punto', vencido: 'alerta' };
  function cuadroImp(anio) {
    const R = filasImp(anio), hasta = anio === new Date().getFullYear() ? new Date().getMonth() + 1 : 12;
    if (!R.length) return `<p class="m-texto-suave">La firma todavía no ha publicado los impuestos de ${anio}.</p>`;
    const T = F.imp.filter(x => Number(x.anio) === anio), cuenta = k => T.filter(x => estImp(x) === k).length;
    const ley = ['pagado', 'presentado', 'proceso', 'pendiente', 'vencido', 'sinmov'].filter(k => cuenta(k)).map(k => `<span class="pf-ic-ley" data-est="${k}"><span class="pf-ic-ico" aria-hidden="true">${sv(ICO_EST[k])}</span>${IMP_EST[k][0]} · ${cuenta(k)}</span>`).join('');
    const cab = `<div class="pf-ic-f pf-ic-cab" aria-hidden="true"><span class="pf-ic-n">Impuesto</span><span class="pf-ic-ms">${MESES.map(m => `<span>${may(m.slice(0, 3))}</span>`).join('')}</span></div>`;
    const fila = r => `<div class="pf-ic-f" role="group" aria-label="${esc(r.nom)} de ${anio}"><span class="pf-ic-n">${esc(r.nom)}</span><span class="pf-ic-ms">${MESES.map((mn, i) => {
      const m = i + 1, l = r.m[m] || [], et = `<small class="pf-ic-mes">${may(mn.slice(0, 3))}</small>`;
      if (!l.length) return `<span class="pf-ic-c vacio" title="${m > hasta ? 'Todavía no llega ' + mn : 'No lleva ' + esc(r.nom) + ' en ' + mn}">${et}<span class="pf-ic-ico" aria-hidden="true"></span></span>`;
      const e = estCelda(l), s = IMP_EST[e];
      return `<button type="button" class="pf-ic-c" data-est="${e}" data-pf-impc="${anio}|${m}|${esc(r.nom)}" aria-label="${esc(r.nom)}, ${mn} de ${anio}: ${s[0]}" title="${esc(r.nom)} de ${mn}: ${s[0]}. Toque para ver el monto, el formulario y los documentos">${et}<span class="pf-ic-ico" aria-hidden="true">${sv(ICO_EST[e])}</span><small class="pf-ic-et">${s[0]}</small></button>`;
    }).join('')}</span></div>`;
    return `<div class="pf-ic-leys">${ley}</div><div class="pf-ic">${cab}${R.map(fila).join('')}</div>`;
  }
  function vistaImp() {
    const cab = `<section class="aud-card pa-tarjeta"><h2>Sus impuestos</h2><p class="m-texto-suave">Cada impuesto con sus meses: lo pagado, lo presentado y lo que falta. Toque un mes para ver el monto a pagar, el número de formulario, las fechas y abrir la declaración o la boleta.</p></section>`;
    if (impSinTabla()) return cab + falta('Esta parte se está terminando de conectar. Mientras tanto, sus vencimientos están en el calendario.');
    const A = impAnios(), anio = A.includes(F.impA) ? F.impA : A[0];
    const sel = A.length > 1 ? `<div class="pa-btns pa-dcs-fil pf-ic-anios" role="group" aria-label="Año">${A.map(y => `<button type="button" class="pa-dcs-c" data-pf-impa="${y}" aria-pressed="${y === anio}" title="Muestra los impuestos de ${y}">${y}</button>`).join('')}</div>` : '';
    return cab + `<section class="aud-card pa-tarjeta pf-imps" data-pf-imps>${sel}<div data-pf-impz>${cuadroImp(anio)}</div></section>`;
  }
  function fechaImp(f) { const d = dd(f); return `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`; }
  function hojaImp(anio, m, nom) {
    const l = F.imp.filter(x => Number(x.anio) === anio && Number(String(x.periodo).slice(5, 7)) === m && x.impuesto === nom); if (!l.length || !C.hoja) return;
    const igss = /igss/i.test(nom), bloque = x => {
      const e = estImp(x), s = IMP_EST[e], dl = igss ? IMP_DOC_IGSS : IMP_DOC, docs = Array.isArray(x.docs) ? x.docs : [];
      const dato = (t, v) => v ? `<div class="pf-id-d"><dt>${t}</dt><dd>${esc(v)}</dd></div>` : '';
      const monto = x.monto == null ? '' : Number(x.monto) > 0 ? qImp(x.monto) : 'Sin pago (Q 0.00)';
      return `<div class="pf-id"><p class="pf-id-est"><span class="aud-chip ${s[1]}" data-est="${e}">${s[0]}</span><small>${esc(s[2])}</small></p>
        <dl class="pf-id-l">${dato('Monto a pagar', monto)}${dato('Formulario', x.formulario)}${dato('Presentado el', x.presentado && fechaImp(x.presentado))}${dato('Pagado el', x.pagado && fechaImp(x.pagado))}${e === 'pendiente' || e === 'vencido' || e === 'proceso' ? dato(e === 'vencido' ? 'Venció el' : 'Vence el', x.vence && fechaImp(x.vence)) : ''}</dl>
        ${x.monto != null && Number(x.monto) > 0 ? '<p class="m-texto-suave pf-id-nota">El monto ya tiene restadas las retenciones.</p>' : ''}
        ${docs.length ? `<div class="pa-btns pf-id-docs">${docs.map(z => { const base = String(z.k).replace(/\d+$/, ''), n = String(z.k).slice(base.length); const t = (dl[base] || 'Documento') + (n ? ' ' + n : ''); return `<button type="button" class="m-btn m-btn-secundario m-btn-sm" data-pf-impdoc="${esc(z.archivo || '')}" data-nombre="${esc(z.nombre || '')}" title="Abre «${esc(z.nombre || t)}»">${sv('ojo')}<span>Ver ${esc(t.toLowerCase())}</span></button>`; }).join('')}</div>` : e === 'pendiente' || e === 'vencido' ? '' : '<p class="m-texto-suave">La firma todavía no ha subido la declaración ni la boleta.</p>'}</div>`;
    };
    const f = C.hoja(`${nom} · ${may(MESES[m - 1])} ${anio}`, l.map(bloque).join(''), '<button type="button" class="m-btn m-btn-secundario m-btn-sm" data-cerrar title="Regresa al cuadro">Cerrar</button>');
    f.querySelectorAll('[data-pf-impdoc]').forEach(b => b.addEventListener('click', () => abrirImpDoc(b)));
  }
  async function abrirImpDoc(b) {
    if (demo()) { C.aviso('En la demostración no hay archivo que abrir.', '', 3500); return; }
    const ruta = b.dataset.pfImpdoc; if (!ruta) return;
    const v = window.open('', '_blank'); if (v) v.opener = null;
    b.disabled = true;
    try {
      const { data, error } = await C.D.sb.storage.from('comun-impuestos').createSignedUrl(ruta, 300);
      if (error || !data) throw C.traducir(error || new Error('No se encontró el archivo.'));
      if (v) v.location = data.signedUrl; else window.open(data.signedUrl, '_blank', 'noopener');
    } catch (e) { if (v) v.close(); C.aviso(C.traducir(e).message, 'mal', 7000); }
    finally { b.disabled = false; }
  }
  function enlazarImp(raiz) {
    const z = raiz.querySelector('[data-pf-imps]'); if (!z) return;
    z.addEventListener('click', e => {
      const a = e.target.closest('[data-pf-impa]');
      if (a) { F.impA = Number(a.dataset.pfImpa); const y = window.scrollY; z.querySelectorAll('[data-pf-impa]').forEach(x => x.setAttribute('aria-pressed', String(x === a))); const c = z.querySelector('[data-pf-impz]'); c.style.minHeight = c.offsetHeight + 'px'; c.innerHTML = cuadroImp(F.impA); requestAnimationFrame(() => { c.style.minHeight = ''; }); window.scrollTo(0, y); return; }
      const c = e.target.closest('[data-pf-impc]'); if (!c) return;
      const [y, m, ...n] = c.dataset.pfImpc.split('|'); hojaImp(Number(y), Number(m), n.join('|'));
    });
  }
  window.PortalFirma = { iniciar: ctx => { C = ctx; Object.assign(C.ICO, ICO); }, cargar, inicio, tarjetas, vista, enlazar, nav, TIT, sinLeer, campana };
})();
