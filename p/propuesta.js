(function () {
  var d = document.documentElement;
  var nodo = document.getElementById('propuesta');
  var P0 = null;
  try { P0 = JSON.parse(nodo ? nodo.textContent : 'null'); } catch (e) { P0 = null; }
  var N = (window.SITIO || {}).nube || {};
  var cod = (new URLSearchParams(location.search).get('c') || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 32);
  var rpc = function (fn, args, siempre) {
    var op = { method: 'POST', headers: { 'apikey': N.llave, 'Content-Type': 'application/json' }, body: JSON.stringify(args) };
    if (siempre) op.keepalive = true;
    return fetch(N.url + '/rest/v1/rpc/' + fn, op).then(function (r) { return r.ok ? r.json() : null; });
  };
  var wa0 = String((window.SITIO || {}).whatsapp || '50242204487').replace(/\D/g, '');
  var sol = '<svg class="sol" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var luna = '<svg class="luna" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  document.body.innerHTML = '<a class="saltar" href="#papel">Ir a la propuesta</a>' +
    '<header class="pw-barra"><div class="pw"><a class="pw-logo" href="/"><img src="/img/logo.webp" width="760" height="301" alt="Firma de Auditoría Monterroso, Auditores &amp; Consultores"></a>' +
    '<div class="pw-ajustes"><span class="pw-cod" id="codigo"></span><button class="pw-tema" type="button" data-accion="tema" aria-label="Cambiar entre claro y oscuro" title="Cambiar entre claro y oscuro">' + sol + luna + '</button></div></div></header>' +
    '<main><div class="pw-portada"><div class="pw"><div class="solo-papel"><img src="/marca/logo.webp" width="640" height="254" alt=""></div>' +
    '<span class="pw-ceja pw-entra" id="ceja"></span><h1 class="pw-titulo pw-entra" id="titulo"></h1><p class="pw-sub pw-entra d2" id="sub"></p><dl class="pw-datos pw-entra d3" id="meta" hidden></dl><div class="pw-vencida" id="vencida" role="status" hidden></div></div></div>' +
    '<div class="pw pw-cuerpo" id="cuerpo" hidden><aside class="pw-lado"><div><nav id="nav"><ol class="pw-indice" id="indice"></ol></nav><div class="pw-hacer" id="lado"></div></div></aside><article id="papel" tabindex="-1"></article></div></main>' +
    '<footer class="pw-pie"><div class="pw"><span>Firma de Auditoría MONTERROSO, Auditores &amp; Consultores</span><a href="https://wa.me/' + wa0 + '" target="_blank" rel="noopener">WhatsApp ' + wa0.slice(-8, -4) + '-' + wa0.slice(-4) + '</a></div></footer>' +
    '<div class="pw-movil" id="barra-movil" hidden></div>';
  document.querySelector('[data-accion="tema"]').addEventListener('click', function () {
    var t = d.getAttribute('data-tema') === 'oscuro' ? 'claro' : 'oscuro';
    d.setAttribute('data-tema', t);
    try { localStorage.setItem('fm-tema', t); } catch (e) {}
  });

  if (P0 && P0.codigo) { pintar(P0, false); return; }
  if (cod && N.url && N.llave && window.fetch) {
    d.classList.add('prop-cargando');
    document.getElementById('sub').textContent = 'Abriendo su propuesta…';
    rpc('web_propuesta_ver', { p_codigo: cod })
      .then(function (p) { d.classList.remove('prop-cargando'); if (p && p.codigo) pintar(p, true); else noHay(); })
      .catch(function () { d.classList.remove('prop-cargando'); noHay(); });
  } else {
    noHay();
  }

  function noHay() {
    document.title = 'Propuesta no disponible · Firma de Auditoría Monterroso';
    document.body.classList.add('sin-barra');
    document.getElementById('ceja').textContent = 'Propuesta';
    var h = document.getElementById('titulo'); h.textContent = 'Esta propuesta ya no está disponible'; h.classList.add('largo');
    var sub = document.getElementById('sub'); sub.textContent = 'Escríbanos y le mandamos la vigente.';
    var b = document.createElement('a');
    b.className = 'boton'; b.target = '_blank'; b.rel = 'noopener';
    b.href = 'https://wa.me/' + wa0 + '?text=' + encodeURIComponent('Buenas, quisiera que me manden la propuesta vigente.');
    b.textContent = 'Pedir la vigente por WhatsApp';
    sub.parentNode.appendChild(b);
  }

  function pintar(P, enNube) {

  var L = {
    es: {
      tipo: { auditoria: 'Propuesta de auditoría', servicios: 'Propuesta de servicios' },
      para: { auditoria: 'Propuesta de auditoría para', servicios: 'Propuesta para' }, nit: 'NIT', fecha: 'Fecha', vence: 'Vigente hasta', codigo: 'Código', contenido: 'Contenido',
      quienes: 'Quiénes somos', empezamos: 'Cómo empezamos', hacemos: 'Qué hacemos por usted', cifras: [['24+', 'años de experiencia'], ['70+', 'clientes activos']],
      desde: 'desde', interesa: 'Me interesa este plan', verPlanes: 'Ver los planes', notaDesde: 'Es el precio más bajo de cada plan. Su cuota final se la confirmamos por escrito cuando sepamos su régimen y cuántas facturas tiene al mes.',
      msjInteresa: 'Buenas, me interesa el plan {p} de la propuesta {c} ({t}) de la Firma Monterroso. Quisiera saber mi cuota.', yaInteres: 'Ya nos avisó que le interesa el plan {p}. Le escribiremos para confirmarle su cuota.',
      firmaDe: 'Atentamente',
      resumen: 'Resumen', alcance: 'Qué haremos', entregables: 'Lo que usted recibe', calendario: 'Calendario',
      requisitos: 'Lo que necesitamos de usted', honorarios: 'Honorarios', notas: 'Condiciones', 
      concepto: 'Concepto', monto: 'Monto',
      per: { unico: 'Pago único', mensual: 'Mensual', trimestral: 'Trimestral', anual: 'Anual' },
      totalPer: { unico: 'Total', unicoVarios: 'Total pago único', mensual: 'Total mensual', trimestral: 'Total trimestral', anual: 'Total anual' },
      subtotal: 'Subtotal', iva: 'IVA 12 %', ivaInc: 'IVA incluido', exento: 'Exento de IVA',
      anticipo: 'Anticipo', saldo: 'Saldo', formaPago: 'Forma de pago',
      aceptar: 'Aceptar por WhatsApp', pdf: 'Guardar PDF', preguntar: 'Hacer una pregunta', preguntarC: 'Preguntar',
      vencida: 'Esta propuesta venció el {f}. Escríbanos y le mandamos una actualizada.',
      msjAceptar: 'Buenas, acepto la propuesta {c} ({t}) de la Firma Monterroso.',
      msjAceptarPlan: 'Buenas, acepto la propuesta {c} ({t}) de la Firma Monterroso, con el plan {p}.',
      planes: 'Elija su plan', recomendado: 'Recomendado', alMes: 'al mes', masIva: 'más IVA', conIva: 'con IVA', ivaIncl: 'IVA incluido', exentoC: 'exento de IVA',
      elegir: 'Elegir este plan', elegido: 'Plan elegido', aceptarPlan: 'Aceptar el plan {p}', antesElija: 'Elija un plan para aceptar',
      faltaPlan: 'Elija uno de los planes y después toque «Aceptar».', yaEligio: 'Usted aceptó el plan {p}.',
      msjPregunta: 'Buenas, tengo una pregunta sobre la propuesta {c} ({t}).',
      pedir: 'Pedir una actualizada', msjPedir: 'Buenas, la propuesta {c} ya venció. ¿Me pueden mandar una actualizada?',
      tema: 'Cambiar entre claro y oscuro',
      meses: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
      fmtFecha: function (dd, m, a) { return dd + ' de ' + m + ' de ' + a; },
      sello: 'REVISADO<br>FIRMA<br>MONTERROSO'
    },
    en: {
      tipo: { auditoria: 'Audit proposal', servicios: 'Service proposal' },
      para: { auditoria: 'Audit proposal for', servicios: 'Proposal for' }, nit: 'Tax ID', fecha: 'Date', vence: 'Valid until', codigo: 'Code', contenido: 'Contents',
      quienes: 'Who we are', empezamos: 'How we start', hacemos: 'What we do for you', cifras: [['24+', 'years of experience'], ['70+', 'active clients']],
      desde: 'from', interesa: 'I am interested in this plan', verPlanes: 'See the plans', notaDesde: 'This is the lowest price for each plan. We will confirm your final fee in writing once we know your tax regime and how many invoices you have per month.',
      msjInteresa: 'Hello, I am interested in the {p} plan of proposal {c} ({t}) from the Monterroso Firm. I would like to know my fee.', yaInteres: 'You already told us you are interested in the {p} plan. We will write to confirm your fee.',
      firmaDe: 'Sincerely',
      resumen: 'Summary', alcance: 'What we will do', entregables: 'What you receive', calendario: 'Schedule',
      requisitos: 'What we need from you', honorarios: 'Fees', notas: 'Terms', 
      concepto: 'Item', monto: 'Amount',
      per: { unico: 'One-time', mensual: 'Monthly', trimestral: 'Quarterly', anual: 'Yearly' },
      totalPer: { unico: 'Total', unicoVarios: 'One-time total', mensual: 'Monthly total', trimestral: 'Quarterly total', anual: 'Yearly total' },
      subtotal: 'Subtotal', iva: 'VAT 12 %', ivaInc: 'VAT included', exento: 'VAT exempt',
      anticipo: 'Advance', saldo: 'Balance', formaPago: 'Payment terms',
      aceptar: 'Accept on WhatsApp', pdf: 'Save PDF', preguntar: 'Ask a question', preguntarC: 'Ask',
      vencida: 'This proposal expired on {f}. Message us and we will send you an updated one.',
      msjAceptar: 'Hello, I accept proposal {c} ({t}) from the Monterroso Firm.',
      msjAceptarPlan: 'Hello, I accept proposal {c} ({t}) from the Monterroso Firm, with the {p} plan.',
      planes: 'Choose your plan', recomendado: 'Recommended', alMes: 'per month', masIva: 'plus VAT', conIva: 'with VAT', ivaIncl: 'VAT included', exentoC: 'VAT exempt',
      elegir: 'Choose this plan', elegido: 'Chosen plan', aceptarPlan: 'Accept the {p} plan', antesElija: 'Choose a plan to accept',
      faltaPlan: 'Choose one of the plans, then tap «Accept».', yaEligio: 'You accepted the {p} plan.',
      msjPregunta: 'Hello, I have a question about proposal {c} ({t}).',
      pedir: 'Ask for an updated one', msjPedir: 'Hello, proposal {c} has expired. Could you send me an updated one?',
      tema: 'Switch between light and dark',
      meses: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      fmtFecha: function (dd, m, a) { return m + ' ' + dd + ', ' + a; },
      sello: 'REVIEWED<br>MONTERROSO<br>FIRM'
    }
  };
  var lang = P.idioma === 'en' ? 'en' : 'es';
  var T = L[lang];
  d.lang = lang;

  var $ = function (id) { return document.getElementById(id); };
  var el = function (tag, cls, txt) { var x = document.createElement(tag); if (cls) x.className = cls; if (txt != null) x.textContent = txt; return x; };
  var r2 = function (n) { return Math.round((Number(n) || 0) * 100) / 100; };
  var Q = function (n) { return 'Q ' + r2(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var fecha = function (s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || ''));
    return m ? T.fmtFecha(+m[3], T.meses[+m[2] - 1], m[1]) : String(s || '');
  };
  var poner = function (tpl, o) { return tpl.replace(/\{(\w)\}/g, function (_, k) { return o[k] == null ? '' : o[k]; }); };
  var wa = String(P.whatsapp || '50242204487').replace(/\D/g, '');
  var enlaceWa = function (msj) { return 'https://wa.me/' + wa + '?text=' + encodeURIComponent(msj); };
  var check = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  var titulo = String(P.titulo || '');
  document.title = (titulo ? titulo + ' · ' : '') + 'Firma de Auditoría Monterroso';
  var tipo = T.para[P.tipo] ? P.tipo : 'servicios';
  var cli = P.cliente || {};
  var nombre = String(cli.nombre || '').trim();
  $('ceja').textContent = nombre ? T.para[tipo] : T.tipo[tipo];
  var h1 = $('titulo');
  h1.textContent = nombre || titulo;
  if (h1.textContent.length > 26) h1.classList.add('largo');
  $('sub').textContent = nombre ? titulo : '';
  $('sub').hidden = !nombre || !titulo;
  $('codigo').textContent = P.codigo || '';

  var meta = $('meta');
  var dato = function (k, v) { if (!v) return; var s = el('div'); s.appendChild(el('dt', null, k)); s.appendChild(el('dd', null, v)); meta.appendChild(s); meta.hidden = false; };
  dato(T.fecha, fecha(P.fecha));
  dato(T.vence, fecha(P.vence));
  dato(T.nit, cli.nit);
  if (cli.ciudad) dato(lang === 'en' ? 'City' : 'Ciudad', cli.ciudad);

  var hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  var mv = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(P.vence || ''));
  var vencida = mv ? new Date(+mv[1], +mv[2] - 1, +mv[3]) < hoy : false;
  if (vencida) { var v = $('vencida'); v.textContent = poner(T.vencida, { f: fecha(P.vence) }); v.hidden = false; }

  $('cuerpo').hidden = false;
  var papel = $('papel'), indice = $('indice'), nSec = 0, secs = [];
  $('nav').setAttribute('aria-label', T.contenido);
  var seccion = function (nombreS, id) {
    nSec++;
    var num = (nSec < 10 ? '0' : '') + nSec, s = el('section', 'sec'), cab = el('div', 'sec-cab'), n = el('span', 'sec-num', num);
    s.id = id || 's' + nSec; n.setAttribute('aria-hidden', 'true');
    cab.appendChild(n); cab.appendChild(el('h2', null, nombreS)); s.appendChild(cab); papel.appendChild(s);
    var li = el('li'), a = el('a'); a.href = '#' + s.id; var sn = el('span', null, num); sn.setAttribute('aria-hidden', 'true'); a.appendChild(sn); a.appendChild(document.createTextNode(nombreS)); li.appendChild(a); indice.appendChild(li);
    secs.push({ s: s, a: a });
    return s;
  };
  var lista = function (items, uno) {
    var ul = el('ul', 'puntos' + (uno ? ' uno' : ''));
    items.forEach(function (it) {
      var li = el('li'); li.innerHTML = check;
      var tx = el('span', null, typeof it === 'string' ? it : it.t || '');
      if (it && it.d) tx.appendChild(el('small', null, it.d));
      li.appendChild(tx); ul.appendChild(li);
    });
    return ul;
  };
  var pasos = function (items) {
    var ol = el('ol', 'pasos' + (items.some(function (c) { return c.cuando; }) ? ' con-fecha' : ''));
    items.forEach(function (c, i) {
      var li = el('li'), n = el('span', 'n', String(i + 1)), tx = el('div');
      n.setAttribute('aria-hidden', 'true');
      tx.appendChild(el('b', null, typeof c === 'string' ? c : c.t || '')); if (c.d) tx.appendChild(el('small', null, c.d));
      li.appendChild(n); li.appendChild(tx); if (c.cuando) li.appendChild(el('span', 'cuando', c.cuando));
      ol.appendChild(li);
    });
    return ol;
  };
  var parrafos = function (s, x) { (Array.isArray(x) ? x : [x]).forEach(function (t) { if (t) s.appendChild(el('p', 'txt', t)); }); };
  var arr = function (x) { return Array.isArray(x) ? x.filter(Boolean) : []; };
  var desde = !!P.desde;

  if (arr(P.quienes).length) {
    if (P.resumen) papel.appendChild(el('p', 'pw-intro', P.resumen));
    var sq = seccion(T.quienes); parrafos(sq, arr(P.quienes));
    var cf = el('div', 'cifras');
    T.cifras.forEach(function (c) { var x = el('div'); x.appendChild(el('b', null, c[0])); x.appendChild(el('span', null, c[1])); cf.appendChild(x); });
    sq.appendChild(cf);
  } else if (P.resumen) parrafos(seccion(T.resumen), P.resumen);
  if (arr(P.alcance).length) seccion(arr(P.quienes).length ? T.hacemos : T.alcance).appendChild(lista(arr(P.alcance)));
  if (arr(P.entregables).length) seccion(T.entregables).appendChild(lista(arr(P.entregables)));
  if (arr(P.calendario).length) seccion(T.calendario).appendChild(pasos(arr(P.calendario)));
  if (arr(P.requisitos).length) seccion(T.requisitos).appendChild(pasos(arr(P.requisitos)));

  var H = P.honorarios || {};
  var lineas = arr(H.lineas);
  if (lineas.length) {
    var s = seccion(T.honorarios);
    var tabla = el('table', 'tabla');
    var th = el('thead'); var trh = el('tr'); trh.appendChild(el('th', null, T.concepto)); trh.appendChild(el('th', null, T.monto)); th.appendChild(trh); tabla.appendChild(th);
    var tb = el('tbody'); var por = {}; var orden = [];
    lineas.forEach(function (l) {
      var per = T.per[l.periodo] ? l.periodo : 'unico';
      var cant = Number(l.cantidad) > 0 ? Number(l.cantidad) : 1;
      var imp = r2(cant * (Number(l.monto) || 0));
      if (!(per in por)) { por[per] = 0; orden.push(per); }
      por[per] = r2(por[per] + imp);
      var tr = el('tr'); var td = el('td', null, l.t || '');
      var det = [l.d, cant > 1 ? cant + ' × ' + Q(l.monto) : ''].filter(Boolean).join(' · ');
      if (det) td.appendChild(el('small', null, det));
      var tdm = el('td'); tdm.appendChild(el('span', 'mon', Q(imp)));
      if (orden.length > 1 || per !== 'unico' || lineas.some(function (x) { return x.periodo && x.periodo !== 'unico'; })) tdm.appendChild(el('span', 'per', T.per[per]));
      tr.appendChild(td); tr.appendChild(tdm); tb.appendChild(tr);
    });
    tabla.appendChild(tb);
    var tf = el('tfoot');
    var fila = function (k, v, cls) { var tr = el('tr', cls || ''); tr.appendChild(el('td', null, k)); var t2 = el('td'); t2.appendChild(el('span', 'mon', v)); tr.appendChild(t2); tf.appendChild(tr); };
    var iva = H.iva === 'incluido' || H.iva === 'exento' ? H.iva : 'mas';
    var totales = {};
    orden.forEach(function (per) {
      var base = por[per], total = base;
      if (iva === 'mas') { var i = r2(base * 0.12); total = r2(base + i); if (orden.length === 1) { fila(T.subtotal, Q(base)); fila(T.iva, Q(i)); } }
      if (iva === 'incluido' && orden.length === 1) fila(T.ivaInc, Q(r2(base - base / 1.12)));
      if (iva === 'exento' && orden.length === 1) fila(T.exento, Q(0));
      totales[per] = total;
      fila(per === 'unico' && orden.length > 1 ? T.totalPer.unicoVarios : T.totalPer[per], Q(total), 'total');
    });
    tabla.appendChild(tf);
    s.appendChild(tabla);
    if (orden.length > 1) s.appendChild(el('p', 'pie-tabla', iva === 'mas' ? '+ ' + T.iva : iva === 'incluido' ? T.ivaInc : T.exento));
    var pago = el('dl', 'pago'); var hay = false;
    var caja = function (k, v) { var b = el('div'); b.appendChild(el('dt', null, k)); b.appendChild(el('dd', null, v)); pago.appendChild(b); hay = true; };
    var ant = Number(H.anticipo) || 0;
    if (ant > 0 && totales.unico) { var a = r2(totales.unico * ant / 100); caja(T.anticipo + ' ' + ant + ' %', Q(a)); caja(T.saldo, Q(r2(totales.unico - a))); }
    if (H.forma_pago) caja(T.formaPago, H.forma_pago);
    if (hay) s.appendChild(pago);
  }

  var planes = arr(P.planes).filter(function (x) { return x && x.nombre; }).slice(0, 3);
  var elegido = null, avisoPlan = null, cajasPlan = [];
  var anotar = function (p) { if (enNube) rpc('web_propuesta_aceptar', { p_codigo: P.codigo, p_plan: p }, true).catch(function () {}); };
  if (planes.length >= 2 || (desde && planes.length)) {
    var sp = seccion(T.planes, 'planes');
    var ivaP = H.iva === 'incluido' || H.iva === 'exento' ? H.iva : 'mas';
    var grupo = el('div', 'planes'); grupo.style.setProperty('--n', planes.length);
    if (!desde) { grupo.setAttribute('role', 'radiogroup'); grupo.setAttribute('aria-label', T.planes); }
    var previo = P.plan ? String(P.plan).trim().toLowerCase() : '';
    planes.forEach(function (pl) {
      var lab = el(desde ? 'div' : 'label', 'plan' + (pl.recomendado ? ' rec' : '')), inp = null;
      var mio = previo && previo === String(pl.nombre).trim().toLowerCase();
      if (!desde) {
        inp = el('input'); inp.type = 'radio'; inp.name = 'plan'; inp.value = pl.nombre;
        if (vencida || P.aceptada) inp.disabled = true;
        if (mio) inp.checked = true;
        lab.appendChild(inp);
      }
      if (mio) elegido = pl.nombre;
      var nm = el(desde ? 'h3' : 'div', 'plan-nom'); nm.appendChild(el('span', null, pl.nombre)); if (pl.recomendado) nm.appendChild(el('span', 'plan-rec', T.recomendado)); lab.appendChild(nm);
      var cu = r2(pl.cuota);
      if (desde) lab.appendChild(el('span', 'plan-desde', T.desde));
      var pr = el('div', 'plan-precio'); pr.appendChild(el('span', 'mon', Q(cu))); lab.appendChild(pr);
      lab.appendChild(el('small', 'plan-iva', T.alMes + ', ' + (ivaP === 'mas' ? T.masIva : ivaP === 'incluido' ? T.ivaIncl : T.exentoC)));
      if (!desde && ivaP === 'mas') lab.appendChild(el('small', 'plan-iva', Q(r2(cu * 1.12)) + ' ' + T.conIva));
      var inc = arr(pl.incluye);
      if (inc.length) lab.appendChild(lista(inc, true));
      if (desde) {
        if (!vencida) {
          var bi = el('a', 'boton' + (pl.recomendado || planes.length === 1 ? '' : ' secundario'), T.interesa); bi.target = '_blank'; bi.rel = 'noopener';
          bi.setAttribute('aria-label', T.interesa + ': ' + pl.nombre);
          bi.href = enlaceWa(poner(T.msjInteresa, { c: P.codigo || '', t: titulo, p: pl.nombre }));
          bi.addEventListener('click', function () { anotar(pl.nombre); avisoPlan.textContent = poner(T.yaInteres, { p: pl.nombre }); });
          lab.appendChild(bi);
        }
      } else {
        var el2 = el('span', 'plan-elegir'); el2.setAttribute('aria-hidden', 'true'); lab.appendChild(el2);
        inp.addEventListener('change', function () { if (inp.checked) { elegido = pl.nombre; ponerPlan(); } });
        cajasPlan.push({ lab: lab, inp: inp, el2: el2 });
      }
      grupo.appendChild(lab);
    });
    sp.appendChild(grupo);
    avisoPlan = el('p', 'plan-aviso'); avisoPlan.setAttribute('role', 'status'); sp.appendChild(avisoPlan);
    if (P.aceptada && elegido) avisoPlan.textContent = poner(desde ? T.yaInteres : T.yaEligio, { p: elegido });
    if (desde) sp.appendChild(el('p', 'nota-precio', T.notaDesde));
    if (H.forma_pago) { var pg = el('dl', 'pago'); var bx = el('div'); bx.appendChild(el('dt', null, T.formaPago)); bx.appendChild(el('dd', null, H.forma_pago)); pg.appendChild(bx); sp.appendChild(pg); }
  }

  if (arr(P.pasos).length) seccion(T.empezamos).appendChild(pasos(arr(P.pasos)));

  if (arr(P.notas).length) {
    var ul = el('ul', 'notas');
    arr(P.notas).forEach(function (n) { ul.appendChild(el('li', null, n)); });
    seccion(T.notas).appendChild(ul);
  }

  var F = P.firma || {};
  var fw = el('div', 'cierre'), nm = el('div');
  nm.appendChild(el('small', null, T.firmaDe)); nm.appendChild(el('b', null, F.nombre || 'Lic. Victor A. Monterroso V.')); nm.appendChild(el('span', null, F.cargo || (lang === 'en' ? 'Certified Public Accountant and Auditor' : 'Contador Público y Auditor')));
  var se = el('div', 'sello'); se.setAttribute('aria-hidden', 'true'); se.innerHTML = T.sello;
  fw.appendChild(nm); fw.appendChild(se); papel.appendChild(fw);
  papel.appendChild(el('div', 'pw-fin')).id = 'acciones';

  var datos = { c: P.codigo || '', t: titulo };
  var botonesAceptar = [];
  var ponerPlan = function () {
    cajasPlan.forEach(function (k) { k.el2.textContent = k.inp.checked ? T.elegido : T.elegir; k.lab.classList.toggle('si', k.inp.checked); });
    botonesAceptar.forEach(function (a) {
      if (elegido) { a.textContent = poner(T.aceptarPlan, { p: elegido }); a.href = enlaceWa(poner(T.msjAceptarPlan, { c: datos.c, t: datos.t, p: elegido })); a.removeAttribute('aria-disabled'); }
      else { a.textContent = T.antesElija; a.href = '#'; a.setAttribute('aria-disabled', 'true'); }
    });
    if (avisoPlan && elegido && !P.aceptada) avisoPlan.textContent = '';
  };
  var irPlanes = function (ev) { ev.preventDefault(); $('planes').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); };
  $('barra-movil').hidden = false;
  var acciones = [$('lado'), $('acciones'), $('barra-movil')];
  acciones.forEach(function (box, idx) {
    if (!box) return;
    var a1 = el('a', 'boton pri');
    a1.target = '_blank'; a1.rel = 'noopener';
    if (vencida) { a1.textContent = T.pedir; a1.href = enlaceWa(poner(T.msjPedir, datos)); }
    else if (desde) { a1.textContent = T.verPlanes; a1.href = '#planes'; a1.removeAttribute('target'); a1.addEventListener('click', irPlanes); }
    else {
      a1.textContent = T.aceptar; a1.href = enlaceWa(poner(T.msjAceptar, datos));
      if (cajasPlan.length) {
        botonesAceptar.push(a1);
        a1.addEventListener('click', function (ev) {
          if (!elegido) { ev.preventDefault(); avisoPlan.textContent = T.faltaPlan; var g = avisoPlan.parentNode; g.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); var f = cajasPlan[0].inp; setTimeout(function () { f.focus({ preventScroll: true }); }, 350); return; }
          if (enNube) rpc('web_propuesta_aceptar', { p_codigo: P.codigo, p_plan: elegido }, true).then(function (r) { if (!r) return rpc('web_propuesta_aceptar', { p_codigo: P.codigo }, true); }).catch(function () {});
        });
      } else if (enNube) a1.addEventListener('click', function () { rpc('web_propuesta_aceptar', { p_codigo: P.codigo }, true).catch(function () {}); });
    }
    box.appendChild(a1);
    if (!vencida) { var a2 = el('a', 'boton secundario', idx === 2 ? T.preguntarC : T.preguntar); a2.target = '_blank'; a2.rel = 'noopener'; a2.href = enlaceWa(poner(T.msjPregunta, datos)); box.appendChild(a2); }
    if (idx === 2) return;
    var b = el('button', 'boton secundario', T.pdf); b.type = 'button'; b.addEventListener('click', function () { window.print(); }); box.appendChild(b);
  });

  if (cajasPlan.length) ponerPlan();

  var bt = document.querySelector('[data-accion="tema"]');
  bt.setAttribute('aria-label', T.tema); bt.title = T.tema;
  if (secs.length < 3) $('nav').hidden = true;
  var marcar = function () {
    var linea = 140, k = 0;
    secs.forEach(function (x, i) { if (x.s.getBoundingClientRect().top <= linea) k = i; });
    if (innerHeight + scrollY >= d.scrollHeight - 4) k = secs.length - 1;
    secs.forEach(function (x, i) { if (i === k) x.a.setAttribute('aria-current', 'true'); else x.a.removeAttribute('aria-current'); });
  };
  var pend = false;
  addEventListener('scroll', function () { if (pend) return; pend = true; requestAnimationFrame(function () { pend = false; marcar(); }); }, { passive: true });
  marcar();
  }
})();
