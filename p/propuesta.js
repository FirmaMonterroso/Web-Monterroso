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
  if (P0 && P0.codigo) { pintar(P0, false); return; }
  if (cod && N.url && N.llave && window.fetch) {
    d.classList.add('prop-cargando');
    rpc('web_propuesta_ver', { p_codigo: cod })
      .then(function (p) { d.classList.remove('prop-cargando'); if (p && p.codigo) pintar(p, true); else noHay(); })
      .catch(function () { d.classList.remove('prop-cargando'); noHay(); });
  } else {
    noHay();
  }

  function noHay() {
    document.title = 'Propuesta no disponible · Firma de Auditoría Monterroso';
    var c = document.getElementById('ceja'); if (c) c.textContent = 'Propuesta';
    var h = document.getElementById('titulo'); if (h) h.textContent = 'Esta propuesta ya no está disponible';
    var a = document.getElementById('acciones');
    if (a) {
      var b = document.createElement('a');
      b.className = 'boton'; b.target = '_blank'; b.rel = 'noopener';
      b.href = 'https://wa.me/' + String((window.SITIO || {}).whatsapp || '50242204487').replace(/\D/g, '') + '?text=' + encodeURIComponent('Buenas, quisiera que me manden la propuesta vigente.');
      b.textContent = 'Pedir la vigente por WhatsApp';
      a.appendChild(b);
    }
  }

  function pintar(P, enNube) {

  var L = {
    es: {
      tipo: { auditoria: 'Propuesta de auditoría', servicios: 'Propuesta de servicios' },
      para: 'Para', nit: 'NIT', fecha: 'Fecha', vence: 'Vigente hasta', codigo: 'Código',
      resumen: 'Resumen', alcance: 'Qué haremos', entregables: 'Lo que usted recibe', calendario: 'Calendario',
      requisitos: 'Lo que necesitamos de usted', honorarios: 'Honorarios', notas: 'Condiciones', firma: 'Atentamente',
      concepto: 'Concepto', monto: 'Monto',
      per: { unico: 'Pago único', mensual: 'Mensual', trimestral: 'Trimestral', anual: 'Anual' },
      totalPer: { unico: 'Total', unicoVarios: 'Total pago único', mensual: 'Total mensual', trimestral: 'Total trimestral', anual: 'Total anual' },
      subtotal: 'Subtotal', iva: 'IVA 12 %', ivaInc: 'IVA incluido', exento: 'Exento de IVA',
      anticipo: 'Anticipo', saldo: 'Saldo', formaPago: 'Forma de pago',
      aceptar: 'Aceptar por WhatsApp', pdf: 'Guardar PDF', preguntar: 'Hacer una pregunta',
      vencida: 'Esta propuesta venció el {f}. Escríbanos y le mandamos una actualizada.',
      msjAceptar: 'Buenas, acepto la propuesta {c} ({t}) de la Firma Monterroso.',
      msjPregunta: 'Buenas, tengo una pregunta sobre la propuesta {c} ({t}).',
      pedir: 'Pedir una actualizada', msjPedir: 'Buenas, la propuesta {c} ya venció. ¿Me pueden mandar una actualizada?',
      tema: 'Cambiar entre claro y oscuro',
      meses: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
      fmtFecha: function (dd, m, a) { return dd + ' de ' + m + ' de ' + a; },
      sello: 'REVISADO<br>FIRMA<br>MONTERROSO'
    },
    en: {
      tipo: { auditoria: 'Audit proposal', servicios: 'Service proposal' },
      para: 'For', nit: 'Tax ID', fecha: 'Date', vence: 'Valid until', codigo: 'Code',
      resumen: 'Summary', alcance: 'What we will do', entregables: 'What you receive', calendario: 'Schedule',
      requisitos: 'What we need from you', honorarios: 'Fees', notas: 'Terms', firma: 'Sincerely',
      concepto: 'Item', monto: 'Amount',
      per: { unico: 'One-time', mensual: 'Monthly', trimestral: 'Quarterly', anual: 'Yearly' },
      totalPer: { unico: 'Total', unicoVarios: 'Total pago único', mensual: 'Monthly total', trimestral: 'Quarterly total', anual: 'Yearly total' },
      subtotal: 'Subtotal', iva: 'VAT 12 %', ivaInc: 'VAT included', exento: 'VAT exempt',
      anticipo: 'Advance', saldo: 'Balance', formaPago: 'Payment terms',
      aceptar: 'Accept on WhatsApp', pdf: 'Save PDF', preguntar: 'Ask a question',
      vencida: 'This proposal expired on {f}. Message us and we will send you an updated one.',
      msjAceptar: 'Hello, I accept proposal {c} ({t}) from the Monterroso Firm.',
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
  var check = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  var titulo = String(P.titulo || '');
  document.title = (titulo ? titulo + ' · ' : '') + 'Firma de Auditoría Monterroso';
  $('ceja').textContent = T.tipo[P.tipo] || T.tipo.servicios;
  var h1 = $('titulo');
  var partes = titulo.split(' ');
  if (partes.length > 2) {
    var corte = Math.ceil(partes.length / 2);
    h1.appendChild(document.createTextNode(partes.slice(0, corte).join(' ') + ' '));
    h1.appendChild(el('b', null, partes.slice(corte).join(' ')));
  } else {
    h1.textContent = titulo;
  }
  $('codigo').textContent = P.codigo || '';

  var cli = P.cliente || {};
  var meta = $('meta');
  var dato = function (k, v) { if (!v) return; var s = el('span'); s.appendChild(document.createTextNode(k + ': ')); s.appendChild(el('b', null, v)); meta.appendChild(s); };
  dato(T.para, [cli.nombre, cli.ciudad].filter(Boolean).join(' · '));
  dato(T.nit, cli.nit);
  dato(T.fecha, fecha(P.fecha));
  dato(T.vence, fecha(P.vence));

  var hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  var mv = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(P.vence || ''));
  var vencida = mv ? new Date(+mv[1], +mv[2] - 1, +mv[3]) < hoy : false;
  if (vencida) { var v = $('vencida'); v.textContent = poner(T.vencida, { f: fecha(P.vence) }); v.classList.add('si'); }

  var papel = $('papel');
  var seccion = function (nombre) { var s = el('section'); s.appendChild(el('h2', null, nombre)); papel.appendChild(s); return s; };
  var lista = function (items, numerada) {
    var ul = el(numerada ? 'ol' : 'ul', 'filas');
    items.forEach(function (it, i) {
      var li = el('li');
      var ic = el('span', numerada ? 'num' : 'check'); ic.setAttribute('aria-hidden', 'true');
      if (numerada) ic.textContent = String(i + 1); else ic.innerHTML = check;
      var tx = el('span', null, typeof it === 'string' ? it : it.t || '');
      if (it && it.d) tx.appendChild(el('small', null, it.d));
      li.appendChild(ic); li.appendChild(tx); ul.appendChild(li);
    });
    return ul;
  };
  var arr = function (x) { return Array.isArray(x) ? x.filter(Boolean) : []; };

  if (P.resumen) seccion(T.resumen).appendChild(el('p', 'texto', P.resumen));
  if (arr(P.alcance).length) seccion(T.alcance).appendChild(lista(arr(P.alcance)));
  if (arr(P.entregables).length) seccion(T.entregables).appendChild(lista(arr(P.entregables)));
  if (arr(P.calendario).length) {
    var ol = el('ol', 'calendario');
    arr(P.calendario).forEach(function (c, i) {
      var li = el('li');
      var n = el('span', 'num', String(i + 1)); n.setAttribute('aria-hidden', 'true');
      var tx = el('span', null, c.t || ''); if (c.d) tx.appendChild(el('small', null, c.d));
      li.appendChild(n); li.appendChild(tx); li.appendChild(el('span', 'cuando', c.cuando || ''));
      ol.appendChild(li);
    });
    seccion(T.calendario).appendChild(ol);
  }
  if (arr(P.requisitos).length) seccion(T.requisitos).appendChild(lista(arr(P.requisitos), true));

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
      if (orden.length > 1 || per !== 'unico' || lineas.some(function (x) { return x.periodo && x.periodo !== 'unico'; })) { tdm.appendChild(el('br')); tdm.appendChild(el('span', 'per', T.per[per])); }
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
    if (orden.length > 1) s.appendChild(el('p', 'texto', iva === 'mas' ? '+ ' + T.iva : iva === 'incluido' ? T.ivaInc : T.exento)).style.fontSize = 'var(--t-xs)';
    var pago = el('div', 'pago'); var hay = false;
    var caja = function (k, v) { var b = el('div'); b.appendChild(el('small', null, k)); b.appendChild(el('b', null, v)); pago.appendChild(b); hay = true; };
    var ant = Number(H.anticipo) || 0;
    if (ant > 0 && totales.unico) { var a = r2(totales.unico * ant / 100); caja(T.anticipo + ' ' + ant + ' %', Q(a)); caja(T.saldo, Q(r2(totales.unico - a))); }
    if (H.forma_pago) caja(T.formaPago, H.forma_pago);
    if (hay) s.appendChild(pago);
  }

  if (arr(P.notas).length) {
    var ul = el('ul', 'notas');
    arr(P.notas).forEach(function (n) { ul.appendChild(el('li', null, n)); });
    seccion(T.notas).appendChild(ul);
  }

  var F = P.firma || {};
  var sf = seccion(T.firma);
  var fw = el('div', 'firma');
  var nm = el('div', 'nombre'); nm.appendChild(el('b', null, F.nombre || 'Lic. Victor A. Monterroso V.')); nm.appendChild(el('span', null, F.cargo || (lang === 'en' ? 'Certified Public Accountant and Auditor' : 'Contador Público y Auditor')));
  var se = el('div', 'sello'); se.setAttribute('aria-hidden', 'true'); se.innerHTML = T.sello;
  fw.appendChild(nm); fw.appendChild(se); sf.appendChild(fw);

  var datos = { c: P.codigo || '', t: titulo };
  var acciones = [$('acciones'), $('barra-movil')];
  acciones.forEach(function (box, idx) {
    if (!box) return;
    var a1 = el('a', 'boton');
    a1.target = '_blank'; a1.rel = 'noopener';
    if (vencida) { a1.textContent = T.pedir; a1.href = enlaceWa(poner(T.msjPedir, datos)); }
    else {
      a1.textContent = T.aceptar; a1.href = enlaceWa(poner(T.msjAceptar, datos));
      if (enNube) a1.addEventListener('click', function () { rpc('web_propuesta_aceptar', { p_codigo: P.codigo }, true).catch(function () {}); });
    }
    box.appendChild(a1);
    if (idx === 0 && !vencida) { var a2 = el('a', 'boton secundario', T.preguntar); a2.target = '_blank'; a2.rel = 'noopener'; a2.href = enlaceWa(poner(T.msjPregunta, datos)); box.appendChild(a2); }
    var b = el('button', 'boton secundario', T.pdf); b.type = 'button'; b.addEventListener('click', function () { window.print(); }); box.appendChild(b);
  });

  var bt = document.querySelector('[data-accion="tema"]');
  if (bt) {
    bt.setAttribute('aria-label', T.tema);
    bt.addEventListener('click', function () {
      var t = d.getAttribute('data-tema') === 'oscuro' ? 'claro' : 'oscuro';
      d.setAttribute('data-tema', t);
      try { localStorage.setItem('fm-tema', t); } catch (e) {}
    });
  }
  }
})();
