window.PortalPagos = (() => {
  let C = null;
  const P = { emp: '', planes: [], avisos: [], t: 0, falta: false, guia: null };
  const PROD = { mone: 'M ONE', mone_web: 'M ONE Web', rrhh: 'Monterroso RRHH', auditos: 'AuditOS', assurance: 'M ONE Assurance', personalizado: 'Servicio de la firma' };
  const ALERTA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 2.5 20h19z"/><path d="M12 10v4M12 17h.01"/></svg>';
  const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const TIPOS = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'application/pdf'];
  const MAX = 10 * 1024 * 1024;
  const K_DEMO = 'm1a.demo.pagos';
  const SVG = {
    birrete: '<path d="M2 9.5 12 5l10 4.5-10 4.5L2 9.5Z"/><path d="M6 11.5V16c0 1.4 2.7 3 6 3s6-1.6 6-3v-4.5M22 9.5V15"/>',
    pagos: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6.5 15h4"/>',
    subir: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
    whatsapp: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8L4 20Z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.3-1.3-2-1-.8.8a4 4 0 0 1-2-2l.8-.8-1-2L9.5 9.5"/>',
    archivo: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5"/>'
  };
  const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SVG[k]}</svg>`;
  const esc = t => C.esc(t), Q = n => C.qq(Math.round((Number(n) || 0) * 100) / 100), num = v => C.num(v);
  const r2 = n => Math.round((Number(n) || 0) * 100) / 100;
  const fecha = s => { if (!s) return '—'; const [y, m, d] = String(s).slice(0, 10).split('-'); return d ? `${d}/${m}/${y}` : String(s); };
  const finMes = (y, m) => new Date(y, m + 1, 0);
  const isoD = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const mesTxt = m => { const [y, k] = String(m).split('-').map(Number); return k ? MES[k - 1] + ' ' + y : String(m); };
  const mesesTxt = l => { const s = (l || []).slice().sort(); if (!s.length) return ''; return s.length === 1 ? mesTxt(s[0]) : mesTxt(s[0]) + ' a ' + mesTxt(s[s.length - 1]); };
  const prod = x => PROD[x.producto] || 'Servicio de la firma';
  const vivos = () => P.planes.filter(x => x.estado !== 'cancelada');
  const metaMes = x => r2(num(x.cuota) * (x.periodicidad === 'anual' ? 11 / 12 : 1));
  const cobra = x => !!(num(x.cuota) > 0) && x.estado !== 'incluido' && x.estado !== 'pausada';
  const diasA = f => Math.round((new Date(String(f).slice(0, 10) + 'T00:00:00') - new Date(C.hoy() + 'T00:00:00')) / 864e5);

  function hastaCon(x, monto) {
    const m = metaMes(x); if (!(m > 0)) return null;
    const n = Math.floor((r2(monto) + 0.009) / m); if (n < 1) return null;
    let y, k;
    if (x.pagado_hasta) { const d = new Date(x.pagado_hasta + 'T00:00:00'); y = d.getFullYear(); k = d.getMonth() + 1; }
    else { const d = new Date(); y = d.getFullYear(); k = d.getMonth(); }
    return { n, hasta: isoD(finMes(y, k + n - 1)) };
  }
  function estado(x) {
    if (x.estado === 'incluido') return ['Incluido en sus honorarios', 'ok', 'No tiene cuota aparte'];
    if (x.estado === 'pausada') return ['En pausa', '', 'La firma lo dejó en pausa'];
    if (x.estado === 'cancelada') return ['Cancelado', '', ''];
    const ph = x.pagado_hasta, d = ph ? diasA(ph) : null;
    if (x.estado === 'al_dia') return ['Al día', 'ok', ph ? 'Pagado hasta el ' + fecha(ph) : ''];
    if (x.estado === 'por_vencer') return [d > 0 ? `Vence en ${d} ${d === 1 ? 'día' : 'días'}` : 'Vence hoy', 'medio', 'Pagado hasta el ' + fecha(ph)];
    if (x.estado === 'gracia') return [`Venció el ${fecha(ph)}`, 'medio', x.gracia_hasta ? `Tiene hasta el ${fecha(x.gracia_hasta)}: todo le sigue funcionando` : 'Todo le sigue funcionando'];
    return [`Venció el ${fecha(ph)}`, 'mal', 'Todo le sigue funcionando y sus datos no se pierden.'];
  }
  const pendiente = x => P.avisos.some(a => String(a.suscripcion_id) === String(x.id) && a.estado === 'por_revisar') || (x.pagos || []).some(p => p.estado === 'por_revisar');
  function nivelBanda(x) {
    if (!cobra(x) || pendiente(x)) return null;
    if (!x.pagado_hasta) return x.estado === 'atrasado' ? 'mal' : x.estado === 'gracia' ? 'amb' : null;
    const d = diasA(x.pagado_hasta), g = x.dias_gracia == null ? 15 : num(x.dias_gracia);
    if (d >= 0) return d <= 7 ? 'suave' : null;
    return -d <= g || (x.gracia_hasta && diasA(x.gracia_hasta) >= 0) ? 'amb' : 'mal';
  }
  const ORD_B = { mal: 0, amb: 1, suave: 2 };
  const claveB = x => 'm1a.banda.' + x.id + '.' + x.pagado_hasta;
  function banda(ruta) {
    if (ruta === 'pagos') return '';
    const L = vivos().map(x => ({ x, n: nivelBanda(x) })).filter(o => o.n && !(o.n === 'suave' && C.leer(claveB(o.x), '') === C.hoy())).sort((a, b) => ORD_B[a.n] - ORD_B[b.n]);
    if (!L.length) return '';
    const { x, n } = L[0], ph = x.pagado_hasta, d = ph ? diasA(ph) : null, otros = L.length - 1;
    const t = n === 'suave' ? `Su plan de ${prod(x)} vence ${d === 0 ? 'hoy' : d === 1 ? 'mañana' : 'el ' + fecha(ph)}.`
      : n === 'amb' ? `Su plan de ${prod(x)} venció${ph ? ' el ' + fecha(ph) : ''}. ${x.gracia_hasta ? 'Tiene hasta el ' + fecha(x.gracia_hasta) + ': todo' : 'Todo'} le sigue funcionando.`
      : `Su plan de ${prod(x)} venció${ph ? ' el ' + fecha(ph) : ''}. Registre su pago para ponerse al día; sus datos no se pierden.`;
    return `<div class="pp-banda" data-t="${n}" role="${n === 'mal' ? 'alert' : 'status'}"><span class="pp-banda-i" aria-hidden="true">${n === 'suave' ? C.ico('pagos') : ALERTA}</span><p>${esc(t)}${otros ? ` <a href="#/pagos" title="Abre su plan, sus pagos y sus facturas">${otros === 1 ? 'Y 1 servicio más' : 'Y ' + otros + ' servicios más'}</a>` : ''}</p><div class="pp-banda-b"><button type="button" class="m-btn ${n === 'suave' ? 'm-btn-secundario' : 'm-btn-primario'} m-btn-sm" data-pp-pagar="${esc(x.id)}" title="Envíe la foto o el PDF de su depósito para que la firma lo confirme">Registrar su pago</button>${n === 'suave' ? `<button type="button" class="pp-banda-x" data-pp-banda-x="${esc(x.id)}" aria-label="No mostrar este aviso hoy" title="No mostrar este aviso hoy">×</button>` : ''}</div></div>`;
  }
  const EST_AV = { por_revisar: ['Por revisar', 'medio', 'La firma lo confirma en un día hábil'], confirmado: ['Confirmado', 'ok', 'Ya está aplicado a su plan'], corregido: ['Confirmado', 'ok', 'La firma corrigió algún dato al confirmarlo'], revisar_con_cliente: ['Lo revisamos con usted', 'mal', 'La firma le escribirá'] };

  function demoSemilla() {
    const h = new Date(), mm = n => isoD(finMes(h.getFullYear(), h.getMonth() + n)), dia = n => isoD(new Date(Date.now() + n * 864e5)), mes = n => { const d = new Date(h.getFullYear(), h.getMonth() + n, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
    const como = { quien: 'Lic. Victor A. Monterroso V.', whatsapp: '50242204487', cuentas: [{ banco: 'Banco Industrial', numero: '3-123-45678-9', tipo: 'Monetaria', a_nombre: 'Victor Alfonso Monterroso Velásquez' }, { banco: 'Banrural', numero: '4-456-78901-2', tipo: 'Monetaria', a_nombre: 'Victor Alfonso Monterroso Velásquez' }] };
    return {
      planes: [
        { id: 'dp1', empresa_id: C.DEMO_EMP, producto: 'mone', plan_nombre: 'Hasta 10 empresas', cuota: 900, periodicidad: 'mensual', pagado_hasta: mm(-1), estado: 'gracia', dias_gracia: 15, gracia_hasta: dia(9), se_detiene: ['ia', 'robots'], como_pagar: como, facturas: [{ serie: 'A1B2', numero: '1003', monto: 900, fecha: dia(-35) }, { serie: 'A1B2', numero: '0988', monto: 900, fecha: dia(-66) }], pagos: [{ fecha: dia(-35), monto: 900, meses: [mes(-1)], ref: '448812', aviso: 'da1' }, { fecha: dia(-66), monto: 900, meses: [mes(-2)], ref: '448100', aviso: '' }] },
        { id: 'dp2', empresa_id: C.DEMO_EMP, producto: 'rrhh', plan_nombre: 'Hasta 30 empleados', cuota: 450, periodicidad: 'anual', pagado_hasta: mm(5), estado: 'al_dia', dias_gracia: 15, gracia_hasta: null, se_detiene: [], como_pagar: como, facturas: [{ serie: 'A1B2', numero: '0950', monto: 4950, fecha: dia(-190) }], pagos: [{ fecha: dia(-190), monto: 4950, meses: [], ref: '90311207', aviso: '' }] }
      ],
      avisos: [{ id: 'da1', empresa_id: C.DEMO_EMP, suscripcion_id: 'dp1', monto: 900, fecha: dia(-35), banco: 'Banco Industrial', referencia: '448812', meses: 1, anual: false, archivo: null, estado: 'confirmado', motivo: null, corregido: null, creado: new Date(Date.now() - 35 * 864e5).toISOString(), enviado_nombre: 'Usuario de demostración' }]
    };
  }
  const demo = () => { let x = C.leer(K_DEMO, null); if (!x || !Array.isArray(x.planes)) { x = demoSemilla(); C.poner(K_DEMO, x); } return x; };

  async function cargar(emp, forzar) {
    if (!forzar && P.emp === emp && Date.now() - P.t < 20000) return;
    P.emp = emp;
    if (C.D.demo) { const x = demo(); P.planes = x.planes.filter(p => p.empresa_id === C.demoReal(emp)); P.avisos = x.avisos.filter(a => a.empresa_id === C.demoReal(emp)); P.t = Date.now(); return; }
    const sinTabla = er => /does not exist|schema cache|PGRST205|42P01/i.test(String(er && (er.message || er.code) || ''));
    const [a, b] = await Promise.all([
      C.D.sb.from('comun_suscripciones').select('*').eq('empresa_id', emp),
      C.D.sb.from('comun_pagos_avisados').select('id, suscripcion_id, monto, fecha, banco, referencia, meses, anual, archivo, archivo_tipo, estado, motivo, corregido, creado, enviado_nombre').eq('empresa_id', emp).order('creado', { ascending: false }).limit(200)
    ]);
    P.falta = sinTabla(a.error) || sinTabla(b.error);
    if (a.error && !P.falta) throw C.traducir(a.error);
    P.planes = a.error ? [] : a.data || []; P.avisos = b.error ? [] : b.data || []; P.t = Date.now();
  }

  const pagosLista = () => {
    const L = [], ya = new Set();
    P.avisos.forEach(a => { ya.add(String(a.id)); const x = P.planes.find(p => p.id === a.suscripcion_id); L.push({ a, x, fecha: a.fecha, monto: num(a.monto), ref: a.referencia || '', meses: '', estado: a.estado, motivo: a.motivo, cor: a.corregido, archivo: a.archivo, creado: a.creado }); });
    P.planes.forEach(x => (x.pagos || []).forEach(p => { if (p.aviso && ya.has(String(p.aviso))) { const y = L.find(z => z.a && String(z.a.id) === String(p.aviso)); if (y) y.meses = mesesTxt(p.meses); return; } L.push({ x, fecha: p.fecha, monto: num(p.monto), ref: p.ref || '', meses: mesesTxt(p.meses), estado: p.estado || 'confirmado', motivo: p.motivo || '', archivo: null }); }));
    return L.sort((m, n) => String(n.fecha).localeCompare(String(m.fecha)));
  };
  function filaPago(z) {
    const e = EST_AV[z.estado] || EST_AV.confirmado, cor = z.cor && typeof z.cor === 'object' ? z.cor : null;
    const corTxt = cor ? [cor.monto != null ? 'monto ' + Q(cor.monto) : '', cor.fecha ? 'fecha ' + fecha(cor.fecha) : '', cor.referencia != null && cor.referencia !== '' ? 'boleta ' + cor.referencia : '', cor.banco ? cor.banco : ''].filter(Boolean).join(' · ') : '';
    const mostrado = cor && cor.monto != null ? cor.monto : z.monto;
    const sub = [fecha(cor && cor.fecha ? cor.fecha : z.fecha), z.ref ? 'boleta ' + (cor && cor.referencia ? cor.referencia : z.ref) : '', z.x ? prod(z.x) : ''].filter(Boolean).join(' · ');
    return `<div class="aud-in-fila pa-fila pp-pago"><span class="aud-in-n"><b>${Q(mostrado)}</b><small>${esc(sub)}</small>${z.meses ? `<small>Se aplicó a ${esc(z.meses)}</small>` : ''}${z.estado === 'revisar_con_cliente' && z.motivo ? `<small class="pp-motivo">${esc(z.motivo)}</small>` : ''}${corTxt ? `<small>La firma lo corrigió: ${esc(corTxt)}</small>` : ''}</span>
      <span class="pa-chips"><span class="aud-chip ${e[1]}" title="${esc(e[2])}">${esc(e[0])}</span>${z.archivo ? `<button type="button" class="m-btn m-btn-secundario m-btn-sm pp-ojo" data-pp-comp="${esc(z.a.id)}" title="Abre el comprobante que envió" aria-label="Ver el comprobante">${C.ico('ojo')}</button>` : ''}</span></div>`;
  }
  function cuentasHtml(x) {
    const cp = x.como_pagar || {}, L = cp.cuentas || [];
    return `${L.length ? `<ul class="pp-cuentas">${L.map(b => `<li><b>${esc(b.banco)}</b><span>${esc([b.tipo, b.numero].filter(Boolean).join(' · '))}</span>${b.a_nombre ? `<small>A nombre de ${esc(b.a_nombre)}</small>` : ''}</li>`).join('')}</ul>` : '<p class="m-texto-suave">Pida a la firma las cuentas para depositar.</p>'}${cp.whatsapp ? `<div class="pa-btns"><a class="m-btn m-btn-secundario m-btn-sm" href="https://wa.me/${esc(cp.whatsapp)}?text=${encodeURIComponent('Hola, tengo una consulta sobre el pago de ' + prod(x) + '.')}" target="_blank" rel="noopener" title="Abre WhatsApp de cobros${cp.quien ? ' (' + esc(cp.quien) + ')' : ''}">${svg('whatsapp')}<span>WhatsApp de cobros</span></a></div>` : ''}`;
  }
  function tarjetaPlan(x, i) {
    const e = estado(x), cuota = num(x.cuota) > 0 ? (x.periodicidad === 'anual' ? `${Q(num(x.cuota) * 11)} al año · 12 meses por el precio de 11` : `${Q(x.cuota)} al mes`) : 'Sin cuota aparte';
    const ph = x.estado === 'incluido' ? 'Incluido en sus honorarios' : x.pagado_hasta ? 'Pagado hasta el ' + fecha(x.pagado_hasta) : 'Sin pagos todavía';
    const cp = x.como_pagar || {};
    return `<section class="aud-card pa-tarjeta pp-plan"${i === 0 ? ' data-pp-g="plan"' : ''}>
      <div class="aud-in-lcab"><span class="aud-eti">${esc(prod(x))}</span><span class="aud-chip ${e[1]}" title="${esc(e[2])}">${esc(e[0])}</span></div>
      <h3>${esc(x.plan_nombre)}</h3>
      <p class="pp-ph"><b>${esc(ph)}</b><small>${esc(cuota)}</small></p>
      ${e[2] && x.estado !== 'al_dia' ? `<p class="m-texto-suave pp-est">${esc(e[2])}</p>` : ''}
      ${cobra(x) ? `<div class="pa-btns"><button type="button" class="m-btn m-btn-primario" data-pp-pagar="${esc(x.id)}"${i === 0 ? ' data-pp-g="pagar"' : ''} title="Envíe la foto o el PDF de su depósito para que la firma lo confirme">${svg('subir')}<span>Registrar su pago</span></button></div>` : ''}
      <details class="pp-mas"${i === 0 ? ' data-pp-g="cuentas"' : ''}><summary>Cómo pagar${cp.quien ? ' · ' + esc(cp.quien) : ''}</summary>${cuentasHtml(x)}</details>
      <details class="pp-mas"><summary>Cambiar de plan</summary><p class="m-texto-suave">Cuéntenos qué necesita y la firma le propone el plan que le queda. Nada cambia hasta que usted lo apruebe.</p>${cp.whatsapp ? `<div class="pa-btns"><a class="m-btn m-btn-secundario m-btn-sm" href="https://wa.me/${esc(cp.whatsapp)}?text=${encodeURIComponent(`Hola, quiero cambiar mi plan de ${prod(x)} («${x.plan_nombre}»). Me interesa: `)}" target="_blank" rel="noopener" title="Abre WhatsApp con la solicitud ya escrita">${svg('whatsapp')}<span>Pedir el cambio por WhatsApp</span></a></div>` : '<p class="m-texto-suave">Pídalo a la firma.</p>'}</details>
    </section>`;
  }
  function vista() {
    const V = vivos(), L = pagosLista(), F = V.flatMap(x => (x.facturas || []).map(f => Object.assign({ x }, f))).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
    const cab = `<section class="aud-card pa-tarjeta pp-cab"><div><h2>Mi plan y pagos</h2><p class="m-texto-suave">Hasta cuándo está pagado cada servicio de la firma, sus pagos y sus facturas. Para pagar, deposite en una de las cuentas y registre aquí la foto o el PDF del comprobante.</p></div><button type="button" class="m-btn m-btn-secundario m-btn-sm pp-dudas" data-pp-guia title="Un recorrido corto por esta página">${svg('birrete')}<span>¿Tiene dudas?</span></button></section>`;
    if (P.falta) return cab + '<section class="aud-card pa-tarjeta"><p class="m-texto-suave">Esta parte del portal se está terminando de conectar. Mientras tanto, envíe su comprobante por WhatsApp.</p></section>';
    if (!V.length) return cab + '<section class="aud-card pa-tarjeta"><p class="m-texto-suave">Todavía no hay un plan publicado para su empresa. Si ya pagó, envíe su comprobante a la firma por WhatsApp.</p></section>';
    return cab + `<div class="pp-planes">${V.map(tarjetaPlan).join('')}</div>
      <section class="aud-card pa-tarjeta" data-pp-g="pagos"><div class="aud-in-lcab"><h3>Pagos</h3><span class="m-texto-suave">${C.pl(L.length, 'pago', 'pagos')}</span></div>${L.length ? `<div class="aud-in-lista">${L.slice(0, 40).map(filaPago).join('')}</div>` : '<p class="m-texto-suave">Aquí saldrán sus pagos: primero «Por revisar» y, cuando la firma lo confirme, «Confirmado».</p>'}</section>
      <section class="aud-card pa-tarjeta"><div class="aud-in-lcab"><h3>Facturas</h3><span class="m-texto-suave">${C.pl(F.length, 'factura', 'facturas')}</span></div>${F.length ? `<div class="aud-in-lista">${F.slice(0, 40).map(f => { const wa = (f.x.como_pagar || {}).whatsapp; return `<div class="aud-in-fila pa-fila"><span class="aud-in-n"><b>Factura ${esc([f.serie, f.numero].filter(Boolean).join('-'))}</b><small>${esc(fecha(f.fecha))} · ${esc(prod(f.x))}</small></span><span class="pa-chips"><b class="pp-monto">${Q(f.monto)}</b>${wa ? `<a class="m-btn m-btn-secundario m-btn-sm" href="https://wa.me/${esc(wa)}?text=${encodeURIComponent(`Hola, ¿me pueden enviar el PDF de la factura ${[f.serie, f.numero].filter(Boolean).join('-')}?`)}" target="_blank" rel="noopener" title="Pide el PDF de esta factura por WhatsApp">${svg('archivo')}<span>Pedir PDF</span></a>` : ''}</span></div>`; }).join('')}</div>` : '<p class="m-texto-suave">Cuando la firma confirme un pago, aquí sale su factura.</p>'}</section>`;
  }
  function tarjeta() {
    const V = vivos().filter(x => x.estado !== 'incluido'); if (!V.length) return '';
    const peor = V.slice().sort((a, b) => ['atrasado', 'gracia', 'por_vencer', 'al_dia', 'pausada'].indexOf(a.estado) - ['atrasado', 'gracia', 'por_vencer', 'al_dia', 'pausada'].indexOf(b.estado))[0], e = estado(peor);
    return `<section class="aud-card pa-tarjeta pp-ini"><div class="aud-in-lcab"><h3>Mi plan y pagos</h3><span class="aud-chip ${e[1]}" title="${esc(e[2])}">${esc(e[0])}</span></div><p class="m-texto-suave">${esc(prod(peor))} · ${esc(peor.pagado_hasta ? 'pagado hasta el ' + fecha(peor.pagado_hasta) : 'sin pagos todavía')}${V.length > 1 ? ' · ' + C.pl(V.length - 1, 'servicio más', 'servicios más') : ''}</p><div class="pa-btns"><a class="m-btn m-btn-secundario m-btn-sm" href="#/pagos" title="Abre su plan, sus pagos y sus facturas">Ver mi plan y pagos</a></div></section>`;
  }

  function hojaPagar(x) {
    const cp = x.como_pagar || {}, anual = x.periodicidad === 'anual', base = anual ? r2(num(x.cuota) * 11) : r2(num(x.cuota));
    let paso = 1, arch = null, url = '';
    const bancos = [...new Set((cp.cuentas || []).map(b => b.banco).filter(Boolean))];
    const f = C.hoja('Registrar su pago · ' + prod(x), `<div class="pp-pasos" aria-hidden="true"><span data-p="1">1 · Comprobante</span><span data-p="2">2 · Datos</span><span data-p="3">3 · Enviar</span></div><div class="pp-paso-c"></div>`, `<button type="button" class="m-btn m-btn-secundario m-btn-sm" data-pp-atras title="Regresa al paso anterior">Atrás</button><button type="button" class="m-btn m-btn-primario m-btn-sm" data-pp-sig title="Sigue al siguiente paso">Siguiente</button>`);
    f.querySelector('.pa-hoja').classList.add('pp-hoja');
    const $ = s => f.querySelector(s), cuerpo = $('.pp-paso-c');
    const v = { meses: anual ? 12 : 1, monto: base, fecha: C.hoy(), banco: bancos.length === 1 ? bancos[0] : '', ref: '' };
    const aviso = t => C.aviso(t, 'mal', 6000);
    const prev = () => !arch ? '' : /^image\/(jpeg|png|webp)$/.test(arch.type) ? `<img class="pp-prev" src="${url}" alt="Vista del comprobante">` : `<div class="pp-prev pp-prev-doc">${svg('archivo')}<b>${esc(arch.name)}</b><small>${(arch.size / 1048576).toFixed(1)} MB${/heic|heif/i.test(arch.type + arch.name) ? ' · foto del iPhone: se ve completa en la firma' : ''}</small></div>`;
    const hastaTxt = () => { const h = hastaCon(x, v.monto); return h ? `Con ${Q(v.monto)} queda pagado hasta el ${fecha(h.hasta)}${anual && h.n >= 12 ? ' (12 meses por el precio de 11)' : ''}.` : `Con ${Q(v.monto)} no alcanza un mes completo (${Q(metaMes(x))} por mes).`; };
    function pintar() {
      f.querySelectorAll('.pp-pasos [data-p]').forEach(s => s.toggleAttribute('data-act', Number(s.dataset.p) === paso));
      $('[data-pp-atras]').hidden = paso === 1;
      const sig = $('[data-pp-sig]'); sig.textContent = paso === 3 ? 'Enviar pago' : 'Siguiente'; sig.title = paso === 3 ? 'Envía el pago a la firma para que lo confirme' : 'Sigue al siguiente paso';
      if (paso === 1) {
        cuerpo.innerHTML = `<p class="m-texto-suave">Tome la foto completa, derecha y sin sombra, o suba el PDF de su transferencia. JPG, PNG, HEIC o PDF, hasta 10 MB.</p>
          <label class="pp-zona" data-pp-zona><input type="file" id="ppArch" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif,application/pdf" class="sr-only"><span class="pp-zona-t">${svg('subir')}<b>${arch ? 'Cambiar el comprobante' : 'Tomar foto o escoger archivo'}</b><small>También puede arrastrarlo aquí</small></span></label>${prev()}`;
        const inp = $('#ppArch'), zona = $('[data-pp-zona]');
        const tomar = fl => { if (!fl) return; const t = fl.type || (/\.(heic|heif)$/i.test(fl.name) ? 'image/heic' : ''); if (!TIPOS.includes(t)) { aviso('Ese archivo no es una foto ni un PDF.'); return; } if (fl.size > MAX) { aviso('El archivo pesa más de 10 MB. Tome la foto otra vez o mande un PDF más liviano.'); return; } if (url) URL.revokeObjectURL(url); arch = t === fl.type ? fl : new File([fl], fl.name, { type: t }); url = URL.createObjectURL(arch); pintar(); };
        inp.addEventListener('change', () => tomar(inp.files[0]));
        zona.addEventListener('dragover', e => { e.preventDefault(); zona.setAttribute('data-sobre', ''); });
        zona.addEventListener('dragleave', () => zona.removeAttribute('data-sobre'));
        zona.addEventListener('drop', e => { e.preventDefault(); zona.removeAttribute('data-sobre'); tomar(e.dataTransfer.files[0]); });
      } else if (paso === 2) {
        cuerpo.innerHTML = `<div class="pp-campos">
            ${anual ? '' : `<label class="m-campo pa-campo"><span>Meses que paga</span><select class="m-entrada" id="ppMeses">${Array.from({ length: 12 }, (_, i) => i + 1).map(n => `<option value="${n}" ${n === v.meses ? 'selected' : ''}>${n} ${n === 1 ? 'mes' : 'meses'} · ${Q(base * n)}</option>`).join('')}</select></label>`}
            <label class="m-campo pa-campo"><span>Monto depositado (Q)</span><input class="m-entrada" id="ppMonto" inputmode="decimal" value="${v.monto.toFixed(2)}" required><small>${anual ? `El año: ${Q(base)}` : `La cuota: ${Q(base)} al mes`}</small></label>
            <label class="m-campo pa-campo"><span>Fecha del depósito</span><input class="m-entrada" type="date" data-fecha data-hoy id="ppFecha" value="${esc(v.fecha)}" max="${C.hoy()}" required></label>
            <label class="m-campo pa-campo"><span>Banco</span><input class="m-entrada" id="ppBanco" list="ppBancos" value="${esc(v.banco)}" placeholder="Por ejemplo: Banco Industrial"><datalist id="ppBancos">${bancos.map(b => `<option value="${esc(b)}">`).join('')}</datalist></label>
            <label class="m-campo pa-campo"><span>Número de boleta o referencia</span><input class="m-entrada" id="ppRef" value="${esc(v.ref)}" maxlength="60" required autocomplete="off"><small>En la boleta sale como «No. de boleta», «Referencia» o «Autorización».</small></label>
          </div><p class="pp-hasta" role="status">${esc(hastaTxt())}</p>${(cp.cuentas || []).length ? `<details class="pp-mas"><summary>Cuentas para depositar</summary>${cuentasHtml(x)}</details>` : ''}`;
        if (window.PortalFecha) { const pf = $('#ppFecha'); pf._noVale = () => 'La fecha del depósito no puede ser de mañana en adelante.'; PortalFecha.mejorar(pf); }
        const leerV = () => { v.monto = r2(num($('#ppMonto').value)); v.fecha = $('#ppFecha').value; v.banco = C.limpio($('#ppBanco').value); v.ref = C.limpio($('#ppRef').value); $('.pp-hasta').textContent = hastaTxt(); };
        const ms = $('#ppMeses'); if (ms) ms.addEventListener('change', () => { v.meses = Number(ms.value); $('#ppMonto').value = (base * v.meses).toFixed(2); leerV(); });
        ['#ppMonto', '#ppFecha', '#ppBanco', '#ppRef'].forEach(s => $(s).addEventListener('input', leerV));
        cuerpo.querySelectorAll('input').forEach((i, k, l) => i.addEventListener('keydown', e => { if (e.key !== 'Enter') return; e.preventDefault(); if (k < l.length - 1) l[k + 1].focus(); else $('[data-pp-sig]').click(); }));
      } else {
        const h = hastaCon(x, v.monto);
        cuerpo.innerHTML = `<div class="pp-resumen">${prev()}<dl><div><dt>Servicio</dt><dd>${esc(prod(x))} · ${esc(x.plan_nombre)}</dd></div><div><dt>Monto</dt><dd>${Q(v.monto)}</dd></div><div><dt>Fecha del depósito</dt><dd>${esc(window.PortalFecha ? PortalFecha.verD(v.fecha) : fecha(v.fecha))}</dd></div>${v.banco ? `<div><dt>Banco</dt><dd>${esc(v.banco)}</dd></div>` : ''}<div><dt>Boleta o referencia</dt><dd>${esc(v.ref)}</dd></div><div><dt>Meses</dt><dd>${h ? `${h.n} ${h.n === 1 ? 'mes' : 'meses'} · pagado hasta el ${esc(fecha(h.hasta))}` : 'Menos de un mes'}</dd></div></dl></div><p class="m-texto-suave">La firma lo compara con su estado de cuenta y lo confirma en un día hábil. Después le llega su factura.</p>`;
      }
    }
    function valido() {
      if (paso === 1 && !arch) { aviso('Suba la foto o el PDF del comprobante.'); return false; }
      if (paso === 2) {
        if (!(v.monto > 0)) { aviso('Escriba el monto depositado.'); $('#ppMonto').focus(); return false; }
        if (!v.fecha || v.fecha > C.hoy()) { aviso('La fecha del depósito no puede ser de mañana en adelante.'); $('#ppFecha').focus(); return false; }
        if (!v.ref) { aviso('Escriba el número de boleta o referencia.'); $('#ppRef').focus(); return false; }
      }
      return true;
    }
    async function enviar(b) {
      b.disabled = true;
      try {
        const n = hastaCon(x, v.monto), meses = Math.max(1, Math.min(24, n ? n.n : 1));
        if (C.D.demo) {
          const d = demo(), ya = d.avisos.find(a => a.empresa_id === C.demoReal(P.emp) && String(a.referencia).trim().toUpperCase() === v.ref.toUpperCase() && Math.abs(num(a.monto) - v.monto) < 0.01 && a.estado !== 'revisar_con_cliente');
          if (ya) { C.aviso(`Este pago ya lo había enviado el ${fecha(String(ya.creado).slice(0, 10))}. No se envió otra vez.`, '', 7000); return; }
          d.avisos.unshift({ id: 'da' + Date.now().toString(36), empresa_id: C.demoReal(P.emp), suscripcion_id: x.id, monto: v.monto, fecha: v.fecha, banco: v.banco || null, referencia: v.ref, meses, anual, archivo: null, estado: 'por_revisar', motivo: null, corregido: null, creado: new Date().toISOString(), enviado_nombre: 'Usuario de demostración' });
          C.poner(K_DEMO, d);
        } else {
          const ext = (/\.([a-z0-9]{2,5})$/i.exec(arch.name) || [])[1] || (arch.type === 'application/pdf' ? 'pdf' : 'jpg');
          const ruta = `${P.emp}/${C.D.uid}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext.toLowerCase()}`;
          const up = await C.D.sb.storage.from('comun-comprobantes').upload(ruta, arch, { contentType: arch.type, upsert: false });
          if (up.error) throw C.traducir(up.error);
          const r = await C.D.rpc('comun_pago_avisar', { p_empresa: P.emp, p_suscripcion: x.id, p_monto: v.monto, p_fecha: v.fecha, p_banco: v.banco || null, p_referencia: v.ref, p_meses: meses, p_anual: anual && meses >= 12, p_archivo: ruta, p_archivo_tipo: arch.type });
          if (r && r.ya) { await C.D.sb.storage.from('comun-comprobantes').remove([ruta]).catch(() => null); C.aviso(`Este pago ya lo había enviado el ${fecha(String(r.creado || '').slice(0, 10))}. No se envió otra vez.`, '', 7000); return; }
        }
        f.cerrar(); if (url) URL.revokeObjectURL(url);
        C.aviso('Recibido. La firma lo confirma en un día hábil y le llega su factura.', 'ok', 6500);
        P.t = 0; await C.pintar(true);
      } catch (e) { C.aviso(C.traducir(e).message, 'mal', 8000); }
      finally { b.disabled = false; }
    }
    $('[data-pp-atras]').addEventListener('click', () => { if (paso > 1) { paso--; pintar(); } });
    $('[data-pp-sig]').addEventListener('click', e => { if (!valido()) return; if (paso < 3) { paso++; pintar(); const p = cuerpo.querySelector('input, select'); if (p) p.focus({ preventScroll: true }); } else enviar(e.currentTarget); });
    pintar();
  }

  async function verComp(id, b) {
    const a = P.avisos.find(z => String(z.id) === String(id)); if (!a || !a.archivo) return;
    if (C.D.demo) { C.aviso('En la demostración no hay archivo que abrir.', '', 3500); return; }
    const w = window.open('', '_blank'); if (w) w.opener = null;
    b.disabled = true;
    try { const { data, error } = await C.D.sb.storage.from('comun-comprobantes').createSignedUrl(a.archivo, 300); if (error || !data) throw C.traducir(error || new Error('Ese comprobante ya no está en el portal; la firma lo guarda.')); if (w) w.location = data.signedUrl; else window.open(data.signedUrl, '_blank', 'noopener'); }
    catch (e) { if (w) w.close(); C.aviso(C.traducir(e).message, 'mal', 7000); }
    finally { b.disabled = false; }
  }

  const PASOS = [
    ['plan', 'Aquí ve hasta cuándo está pagado cada servicio y en qué estado va: «Al día», «Vence en…» o «Venció el…».'],
    ['pagar', 'Con «Registrar su pago» envía la foto o el PDF de su depósito. Tómela completa, derecha y sin sombra.'],
    ['pagar', 'Le pedimos el monto, la fecha, el banco y el número de boleta: en la boleta sale como «No. de boleta», «Referencia» o «Autorización».'],
    ['pagos', 'Después de enviarlo sale «Por revisar». Cuando la firma lo confirma pasa a «Confirmado» y le llega su factura.'],
    ['plan', 'Si se atrasa, tiene días de gracia y todo le sigue funcionando. Después se detiene solo lo que dice su plan; sus datos nunca se pierden.'],
    ['cuentas', 'En «Cómo pagar» están las cuentas para depositar y el WhatsApp de cobros.']
  ];
  function guia() {
    cerrarGuia();
    let i = 0;
    const g = document.createElement('div'); g.className = 'pp-guia'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-label', 'Recorrido de Mi plan y pagos');
    document.body.appendChild(g); P.guia = g;
    const ir = () => {
      document.querySelectorAll('.pp-foco').forEach(e => e.classList.remove('pp-foco'));
      const [k, t] = PASOS[i], el = document.querySelector(`[data-pp-g="${k}"]`);
      if (el) { el.classList.add('pp-foco'); if (el.tagName === 'DETAILS') el.open = true; el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
      g.innerHTML = `<div class="pp-guia-c"><span class="aud-eti">${svg('birrete')} Paso ${i + 1} de ${PASOS.length}</span><p>${esc(t)}</p><div class="pa-btns pa-btns-lados"><button type="button" class="m-btn m-btn-secundario m-btn-sm" data-g="fin" title="Cierra el recorrido">Cerrar</button><span class="pa-btns">${i ? '<button type="button" class="m-btn m-btn-secundario m-btn-sm" data-g="ant" title="Paso anterior">Anterior</button>' : ''}<button type="button" class="m-btn m-btn-primario m-btn-sm" data-g="sig" title="${i === PASOS.length - 1 ? 'Termina el recorrido' : 'Siguiente paso'}">${i === PASOS.length - 1 ? 'Listo' : 'Siguiente'}</button></span></div></div>`;
      g.querySelector('[data-g="sig"]').focus({ preventScroll: true });
    };
    g.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; if (b.dataset.g === 'fin' || (b.dataset.g === 'sig' && i === PASOS.length - 1)) { cerrarGuia(); return; } i += b.dataset.g === 'sig' ? 1 : -1; ir(); });
    g.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarGuia(); });
    ir();
  }
  function cerrarGuia() { document.querySelectorAll('.pp-foco').forEach(e => e.classList.remove('pp-foco')); if (P.guia) { P.guia.remove(); P.guia = null; const b = document.querySelector('[data-pp-guia]'); if (b) b.focus({ preventScroll: true }); } }

  function enlazar(raiz) {
    raiz.querySelectorAll('[data-pp-pagar]').forEach(b => b.addEventListener('click', () => { const x = P.planes.find(p => String(p.id) === b.dataset.ppPagar); if (x) hojaPagar(x); }));
    raiz.querySelectorAll('[data-pp-comp]').forEach(b => b.addEventListener('click', () => verComp(b.dataset.ppComp, b)));
    const g = raiz.querySelector('[data-pp-guia]'); if (g) g.addEventListener('click', guia);
    raiz.querySelectorAll('[data-pp-banda-x]').forEach(b => b.addEventListener('click', () => { const x = P.planes.find(p => String(p.id) === b.dataset.ppBandaX); if (x) C.poner(claveB(x), C.hoy()); const z = b.closest('.pp-banda'); if (z) z.remove(); }));
    if (!raiz.querySelector('.pp-cab')) cerrarGuia();
  }

  function campana() {
    const L = [], ahora = Date.now();
    P.avisos.forEach(a => {
      const x = P.planes.find(p => p.id === a.suscripcion_id), t = Date.parse(a.creado || '') || Date.parse(String(a.fecha) + 'T12:00:00') || 0;
      if (!t || ahora - t > 45 * 864e5) return;
      const de = `${Q(a.monto)} del ${fecha(a.fecha)}${a.banco ? ' · ' + a.banco : ''}`;
      if (a.estado === 'confirmado' || a.estado === 'corregido') L.push({ id: 'pago:' + a.id + ':ok', ic: 'pago', tono: 'ok', tit: 'La firma confirmó su pago', det: de, sub: x ? prod(x) : '', t, ir: '#/pagos', ver: 'Mi plan y pagos' });
      else if (a.estado === 'revisar_con_cliente') L.push({ id: 'pago:' + a.id + ':rev', ic: 'revisar', tono: 'mal', tit: 'Revisemos su pago', det: a.motivo || 'La firma necesita revisarlo con usted.', sub: de, t, ir: '#/pagos', ver: 'Mi plan y pagos' });
    });
    vivos().forEach(x => {
      const n = nivelBanda(x); if (!n) return;
      const ph = x.pagado_hasta, d = ph ? diasA(ph) : null;
      L.push({ id: 'plan:' + x.id + ':' + n + ':' + (ph || ''), ic: 'plan', tono: n === 'mal' ? 'mal' : 'medio',
        tit: n === 'suave' ? `Su plan vence ${d === 0 ? 'hoy' : d === 1 ? 'mañana' : 'en ' + d + ' días'}` : n === 'amb' ? 'Su plan está en días de gracia' : 'Su plan venció',
        det: prod(x) + (x.plan_nombre ? ' · ' + x.plan_nombre : ''),
        sub: n === 'amb' ? (x.gracia_hasta ? 'Tiene hasta el ' + fecha(x.gracia_hasta) + '; todo le sigue funcionando' : 'Todo le sigue funcionando') : n === 'mal' ? 'Registre su pago para ponerse al día; sus datos no se pierden' : 'Pagado hasta el ' + fecha(ph),
        t: ahora, ir: '#/pagos', ver: 'Mi plan y pagos' });
    });
    return L;
  }
  return { iniciar: ctx => { C = ctx; }, cargar, vista, tarjeta, banda, enlazar, cerrarGuia, campana, hay: () => vivos().length > 0 };
})();
