(function () {
  var D = document, W = window, R = D.documentElement;
  var S = W.SITIO || { whatsapp: '50242204487', mensajes: { es: {}, en: {} }, calendario: [] };
  var QUIETO = W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return D.getElementById(id); };
  var g = function (s, r) { return (r || D).querySelector(s); };
  var gg = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  var lang = function () { return R.getAttribute('data-idioma') === 'en' ? 'en' : 'es'; };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function iniciales(n) { return (n || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0] || ''; }).join('').toUpperCase(); }
  var tToast = null;
  function toast(m) { var t = $('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tToast); tToast = setTimeout(function () { t.classList.remove('show'); }, 2600); }

  var EN = {
    'saltar': 'Skip to content',
    'n1': 'Services', 'n2': 'Proposals', 'n4': 'Calendar', 'n5': 'FAQ', 'n6': 'Contact', 'n7': 'Business card',
    'n-cta': 'Book a meeting', 'idioma-largo': 'Español',
    'h-ceja': 'Auditors &amp; Consultants',
    'h-h1': 'Tax clarity for <em>decisions</em> that matter.',
    'h-sub': 'Audit, consulting, tax defense and accounting, with ongoing technical support for your company\'s decisions.',
    'h-b1': 'Book a meeting', 'h-b2': 'Message us on WhatsApp',
    'h-trust': 'Well-supported opinions · Constant communication · SAT compliance',
    'st1': 'Years of experience', 'st2': 'Active clients', 'st3': 'SAT compliance',
    'cr1': 'Licensed <b>Public Accountants and Auditors</b>', 'cr2': 'Tax defense before the <b>SAT</b> and the <b>Comptroller</b>', 'cr3': 'Filings at the <b>Mercantile Registry, IGSS and MINTRAB</b>', 'cr4': 'Private sector, <b>NGOs, municipalities and churches</b>',
    'r0-k': 'A quick tour', 'r0-h': 'From Retalhuleu, <em>for all of Guatemala.</em>', 'r0-p': 'We serve you at the office, on WhatsApp and online. Scroll down and we will show you what we do.',
    'r1-k': '01 · Audits', 'r1-h': 'An audit with no surprises at the end.', 'r1-p': 'We review during the year, tell you what to adjust before closing and deliver the signed opinion.', 'r1-1': 'Tax and financial', 'r1-2': 'Operational', 'r1-3': 'NGOs and churches',
    'r2-k': '02 · Consulting', 'r2-h': 'Your business, in order from the inside.', 'r2-p': 'IGSS, payroll, contracts, inventory, costs and tax planning. And we train your team.', 'r2-1': 'Tax planning', 'r2-2': 'Processes and HR', 'r2-3': 'Training',
    'r3-k': '03 · Tax defense', 'r3-h': 'Did you get a letter from the SAT?', 'r3-p': 'We read it, tell you what they are asking for and prepare your defense before the SAT or the Comptroller.', 'r3-1': 'Requests', 'r3-2': 'Hearings', 'r3-3': 'Pre-audits',
    'r4-k': '04 · Accounting', 'r4-h': 'Your books up to date and your taxes on time.', 'r4-p': 'VAT, income tax, payroll and IGSS. We remind you before every deadline.', 'r4-1': 'Authorized books', 'r4-2': 'VAT and income tax', 'r4-3': 'Payroll and IGSS',
    'r5-k': '05 · Filings', 'r5-h': 'SAT, Mercantile Registry and vehicles.', 'r5-p': 'Registrations, regime changes, trade licenses and vehicle transfers. We check everything first and fill in the forms for you.', 'r5-1': 'Tax ID and regime', 'r5-2': 'Trade licenses', 'r5-3': 'Vehicle transfers',
    'r-ver': 'Meet who will serve you',
    's-k': 'What we do', 's-h': 'Four areas, one technical standard', 's-p': 'Audit, consulting, tax defense and accounting for private companies, government entities, NGOs, churches and schools.',
    'f1-h': 'Audits', 'f1-p': 'We make the most of your company\'s resources by evaluating and implementing internal controls and measuring the cost/benefit of each process.', 'f1-1': 'Tax and financial compliance', 'f1-2': 'Operational and administrative', 'f1-3': 'Private sector, government, NGOs and churches',
    'f2-h': 'Consulting', 'f2-p': 'Financial, accounting, administrative and labor advice: IGSS, payroll, contracts, inventory control, costs, break-even points and tax planning.', 'f2-1': 'Training for managers and staff', 'f2-2': 'Process and HR reorganization', 'f2-3': 'Software for finance and accounting',
    'f3-h': 'Tax and administrative defense', 'f3-p': 'We prepare and carry out your defense against SAT and Comptroller General adjustments and fines.', 'f3-1': 'SAT requests', 'f3-2': 'Hearings and evidence periods', 'f3-3': 'Pre-audits',
    'f4-h': 'General accounting', 'f4-p': 'Commercial, cost and service accounting, and for bank procedures; accounting reconstruction and VAT and income tax regimes.', 'f4-1': 'Payroll and IGSS', 'f4-2': 'Registrations: Mercantile Registry, SAT, IGSS, MINTRAB', 'f4-3': 'Reports for NGOs, municipalities and cooperatives',
    'c-k': 'SAT calendar', 'c-h': 'The dates you cannot miss', 'c-p': 'These are the next ones. If we keep your books, we remind you before each one.', 'c-b': 'Send me reminders',
    'w-k': 'How we work', 'w-h': 'A clear method, no surprises', 'w-p': 'Every engagement follows the same four stages, with defined deliverables and communication at each one.',
    'w1-h': 'Diagnosis', 'w1-p': 'We review your accounting, tax and labor situation and identify risks, scope and priorities.',
    'w2-h': 'Online proposal', 'w2-p': 'We send you a link with objectives, schedule, deliverables and fees. You accept it from your phone.',
    'w3-h': 'Execution', 'w3-p': 'Fieldwork and internal control evaluation, with constant communication about the findings.',
    'w4-h': 'Opinion and follow-up', 'w4-p': 'A well-supported report, actionable recommendations and support before the SAT, IGSS or Comptroller.',
    'p-k': 'Online proposals', 'p-h': 'Your proposal, in one link', 'p-p': 'We send you a link with what we will do, what it costs and how it is paid. You review it on your phone, ask us anything and accept it with one tap.', 'p-1': 'Financial statement audits', 'p-2': 'Monthly accounting services', 'p-3': 'VAT, deposit and validity stated clearly', 'p-b': 'Request my proposal',
    'hj-ceja': 'Service proposal', 'hj-tit': 'External audit of financial statements', 'hj-f1': 'Planning and diagnosis', 'hj-f2': 'Fieldwork', 'hj-f3': 'Signed opinion', 'hj-tot': 'Total', 'hj-acep': 'Accept proposal', 'm-b2': 'Request my reports', 't-i': 'VAT payable',
    'e-k': 'Every month', 'e-h': 'What you get <em>every month.</em>', 'e-p': 'No need to ask. We send it all together and in order, with what you need to make decisions and stay at ease with the SAT.', 'e-b': 'I want you to keep my books', 'e-c1': 'Monthly delivery', 'e-c2': 'November', 'e-pie': 'All together in one delivery, on WhatsApp or by email.', 'e1-h': 'Tax returns filed', 'e1-p': 'VAT, income tax and withholdings, with the SAT receipt.', 'e2-h': 'Books up to date', 'e2-p': 'Purchases, sales, journal and ledger, ready for any review.', 'e3-h': 'Result of the month', 'e3-p': 'What you sold, what you spent and what you kept.', 'e4-h': 'Payroll and IGSS', 'e4-p': 'Calculated and filed on time, if you have employees.', 'e5-h': 'Deadline reminders', 'e5-p': 'Before every deadline, on WhatsApp.',
    'pie-t': 'Audit, consulting, tax defense and accounting, from Retalhuleu for all of Guatemala.', 'pie-h1': 'Services', 'pie-s1': 'Audits', 'pie-s2': 'SAT defense', 'pie-s3': 'Accounting', 'pie-s4': 'Advisory', 'pie-h2': 'The firm', 'pie-f1': 'Who will serve you', 'pie-f2': 'How we work', 'pie-f3': 'SAT calendar', 'pie-f4': 'FAQ', 'pie-h3': 'Office', 'pie-hor1': 'Monday to Friday, 8:00 to 17:30', 'pie-hor2': 'Saturday, 8:00 to 12:00',
    'q-k': 'Frequently asked questions', 'q-h': 'What people usually ask us',
    'k-k': 'Who will serve you', 'k-p': 'Public Accountant and Auditor, in charge of every engagement. Tap the card to see both sides and save the contact to your phone.', 'k-hint': 'Tap to flip', 'k-d1': 'Licensed Public Accountant and Auditor', 'k-d2': 'In charge of every engagement, start to finish', 'k-d3': 'In Retalhuleu and online for all of Guatemala', 'k-b1': 'Save contact', 'k-b2': 'Share',
    'a-k': 'Book a meeting', 'a-h': 'Book an hour with the CPA', 'a-p': 'One hour, at the office or by video call. Choose the day and we confirm on WhatsApp.', 'a-1': 'Choose the day and time', 'a-2': 'Leave your details and the topic', 'a-3': 'We confirm the meeting', 'a-dia': 'Day', 'a-hora': 'Time', 'a-e-hora': 'Choose a time.', 'a-nom': 'Name', 'a-tel': 'Phone', 'a-tema': 'What would you like to talk about?', 'a-b': 'Request the meeting on WhatsApp', 'a-ok-h': 'Your meeting is ready to send', 'a-ok-p': 'We opened WhatsApp with your meeting already written. Just send it and we will confirm.',
    'k2-h': 'Let\'s talk about your next audit', 'k2-p': 'Tell us about your situation and we will reply with a clear proposal. No commitment.', 'k2-esc': 'Also here', 'k2-tel': 'Phone', 'sb1': 'Call', 'sb3': 'Email', 'sb4': 'Location',
    'l-nom': 'Full name', 'l-emp': 'Company', 'l-nit': 'Tax ID (NIT, optional)', 'l-tel': 'Phone', 'l-cor': 'Email', 'l-msg': 'How can we help?', 'l-b': 'Send to the firm', 'l-ok-h': 'We got your message', 'l-ok-p': 'It is already with the firm. We will reply by phone, WhatsApp or email during office hours.', 'l-env': 'Sending…', 'l-err': 'It could not be sent. Check your connection and try again, or write to us on WhatsApp.', 'l-mucho': 'You have sent several messages in a short time. Write to us on WhatsApp and we will reply right away.', 'l-wa': 'Write on WhatsApp',
    'e-nombre': 'Please enter your name.', 'e-tel': 'Please check the phone number.', 'e-nit': 'Please check the Tax ID.', 'e-correo': 'Please enter a valid email.',
    'portal': 'Client portal', 'wa-txt': 'Let\'s talk', 'cerrar': 'Close', 'tb-prox': 'Next deadline',
    'rl0': 'Start', 'rl1': 'Audits', 'rl2': 'Consulting', 'rl3': 'Tax defense', 'rl4': 'Accounting', 'rl5': 'Filings',
    'u-aud': 'Audit · progress', 'u-a1': 'Planning and diagnosis', 'u-a2': 'Internal control review', 'u-a3': 'Fieldwork', 'u-a4': 'Signed opinion',
    'u-cos': 'Cost by area', 'u-req': 'SAT request', 'u-d1': 'Received', 'u-d2': 'Reviewed', 'u-d3': 'Response', 'u-d4': 'Resolved',
    'u-lib': 'Sales ledger · November', 'u-al-dia': 'up to date', 'u-l1': 'Taxable sales', 'u-l2': 'Output VAT', 'u-l3': 'Input VAT',
    'cc-d': 'days', 'cc-h': 'hours', 'cc-m': 'minutes',
    'fr-p': 'An audit should not bring <em>surprises</em> at the end of the year.', 'q-b': 'Ask another question',
    'n8': 'The firm', 'k2-k': 'Contact', 'ct1': 'Book a meeting', 'ct2': 'Write to us',
    'nc-t': 'What do you need today?', 'nc1': 'An audit', 'nc2': 'I got something from the SAT', 'nc3': 'Bookkeeping', 'nc4': 'Advice',
    'f-wa': 'Ask on WhatsApp',
    'se-k': 'Who we work for', 'se-h': 'Every sector has <em>its own rules.</em>', 'se-p': 'A company is not an NGO or a municipality. Pick yours and see what we usually do.', 'se-b': 'Talk about my case',
    'se1': 'Companies', 'se2': 'NGOs and associations', 'se3': 'Municipalities', 'se4': 'Churches and schools',
    'se1-h': 'Corporations, shops and professionals', 'se1-p': 'Books up to date, taxes on time and financial statements that work for the bank, the partners and the SAT.', 'se1-1': 'Financial statement audit', 'se1-2': 'VAT, income tax, payroll and IGSS', 'se1-3': 'Defense against SAT adjustments and fines', 'se1-4': 'Accounting for bank applications',
    'se2-h': 'NGOs, associations, COCODES and committees', 'se2-p': 'Clear accounts for those who donate and those who oversee, with reports that make sense.', 'se2-1': 'Financial reports for donors', 'se2-2': 'Audit of the organization', 'se2-3': 'Accounting and SAT obligations', 'se2-4': 'Registrations and updates',
    'se3-h': 'Municipalities and government entities', 'se3-p': 'Support before the Comptroller General, from the reports to the hearings.', 'se3-1': 'Financial reports', 'se3-2': 'Operational and administrative audit', 'se3-3': 'Defense before the Comptroller', 'se3-4': 'Staff training',
    'se4-h': 'Churches, schools and cooperatives', 'se4-p': 'Order in offerings, tuition or contributions, with the accounting and reports your board needs.', 'se4-1': 'Accounting and reports for the board', 'se4-2': 'Audit', 'se4-3': 'Payroll and IGSS', 'se4-4': 'SAT obligations',
    'c-ics': 'Add to my calendar', 'c-ics-n': 'Deadlines for the next 12 months, with a reminder two days before. Works on iPhone, Android and Outlook.',
    'mp-h': 'The client portal opens soon', 'mp-p': 'In the meantime, we send your reports on WhatsApp.'
  };
  var EN_ARIA = {
    'inicio': 'Monterroso Audit Firm, home', 'nav': 'Main navigation', 'idioma': 'Switch to Spanish', 'menu': 'Open menu',
    'stats': 'The firm in numbers', 'creds': 'Credentials', 'r-riel': 'Tour stops', 'r-p0': 'Start', 'r-p1': 'Audits', 'r-p2': 'Consulting', 'r-p3': 'Tax defense', 'r-p4': 'Accounting', 'r-p5': 'Filings',
    'k-aria': 'Business card of Víctor A. Monterroso. Activate to flip it.', 'frase': 'Our principle', 'se-tabs': 'Sectors', 'ct-tabs': 'Way to contact us', 'wa-aria': 'Message us on WhatsApp'
  };
  var EN_ALT = { 'logo-alt': 'Logo of the Monterroso Audit Firm' };
  var EN_FAQ = [
    ['How long does an audit take?', 'It depends on the size and the state of the information, but a typical small or mid-sized company engagement takes 3 to 6 weeks from the delivery of the documents.'],
    ['Do you work with my current accountant?', 'Yes. The audit is independent and we coordinate with your team or outside accountant without replacing them.'],
    ['Do you handle SAT and Comptroller requests?', 'Yes. We prepare and carry out the tax and administrative defense against adjustments and fines, hearings, evidence periods and pre-audits.'],
    ['Do you keep books and payroll?', 'Yes: general accounting, payroll and IGSS, registration with the IGSS and the Ministry of Labor, and accounting reconstruction for the general and small taxpayer regimes.'],
    ['Do you serve NGOs, municipalities and churches?', 'Yes. We provide accounting services and financial reports to NGOs, municipalities, associations, community councils, civic committees, churches, cooperatives and schools.'],
    ['How do you quote your services?', 'With a free diagnosis meeting we define the scope and send you a written proposal with a fixed fee.']
  ];
  var ES_FAQ = [
    ['¿Cuánto tarda una auditoría?', 'Depende del tamaño y del estado de la información, pero un encargo típico de una pequeña o mediana empresa toma entre 3 y 6 semanas desde la entrega de la documentación.'],
    ['¿Trabajan con mi contador actual?', 'Sí. La auditoría es independiente y coordinamos con su equipo o contador externo, sin reemplazarlo.'],
    ['¿Atienden requerimientos de la SAT y la Contraloría?', 'Sí. Preparamos y desarrollamos la defensa fiscal y administrativa ante ajustes y multas, evacuación de audiencias, periodos de prueba y pre-fiscalizaciones.'],
    ['¿Llevan contabilidad y planillas?', 'Sí: contabilidad general, planillas de sueldos e IGSS, inscripción al IGSS y Ministerio de Trabajo, y reconstrucciones contables para régimen general y pequeño contribuyente.'],
    ['¿Atienden ONG, municipalidades e iglesias?', 'Sí. Damos servicios contables e informes financieros a ONG, municipalidades, asociaciones, COCODES, comités cívicos, iglesias, cooperativas y colegios.'],
    ['¿Cómo cotizan el servicio?', 'Con una reunión de diagnóstico sin costo definimos el alcance y le enviamos una propuesta cerrada por escrito.']
  ];
  var TX = {
    es: {
      hoy: 'Hoy', manana: 'Mañana', faltan: 'Faltan {n} días',
      guardado: 'Contacto guardado (.vcf)', copiado: 'Datos de contacto copiados', noCompartir: 'Su navegador no deja compartir',
      dias: ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'], diasL: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], cab: ['LU', 'MA', 'MI', 'JU', 'VI', 'SÁ', 'DO'], dia1: 'día', diaN: 'días', venc1: 'vencimiento', vencN: 'vencimientos', meses: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
      ocupada: 'Ocupada', yaOcupada: 'Esa hora se acaba de ocupar. Por WhatsApp le proponemos otra.', icsListo: 'Listo: abra el archivo para agregar las fechas', icsNombre: 'calendario-sat-monterroso.ics', icsVence: 'vence', icsAviso: 'Mañana vence', icsAviso2: 'En dos días vence',
      temas: { aud: 'Quisiera información para una auditoría.', sat: 'Me llegó algo de la SAT y quisiera que lo revisen.', cont: 'Quisiera que lleven mi contabilidad.', ase: 'Quisiera una asesoría.' },
      ariaIdioma: 'Cambiar a inglés', etiquetaIdioma: 'ES · <b>EN</b>', menuAbrir: 'Abrir el menú', menuCerrar: 'Cerrar el menú'
    },
    en: {
      hoy: 'Today', manana: 'Tomorrow', faltan: 'In {n} days',
      guardado: 'Contact saved (.vcf)', copiado: 'Contact details copied', noCompartir: 'Your browser cannot share',
      dias: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], diasL: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], cab: ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'], dia1: 'day', diaN: 'days', venc1: 'deadline', vencN: 'deadlines', meses: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      ocupada: 'Taken', yaOcupada: 'That time was just taken. We will offer you another one on WhatsApp.', icsListo: 'Done: open the file to add the dates', icsNombre: 'monterroso-sat-calendar.ics', icsVence: 'due', icsAviso: 'Due tomorrow', icsAviso2: 'Due in two days',
      temas: { aud: 'I would like information about an audit.', sat: 'I received something from the SAT and would like you to review it.', cont: 'I would like you to keep my books.', ase: 'I would like some advice.' },
      ariaIdioma: 'Switch to Spanish', etiquetaIdioma: '<b>ES</b> · EN', menuAbrir: 'Open menu', menuCerrar: 'Close menu'
    }
  };
  var tx = function (k) { return TX[lang()][k]; };

  var original = new Map();
  function aplicarIdioma(l) {
    R.setAttribute('data-idioma', l);
    R.setAttribute('lang', l);
    try { localStorage.setItem('fm-idioma', l); } catch (e) {}
    gg('[data-t]').forEach(function (el) {
      var k = el.getAttribute('data-t');
      if (!original.has(el)) original.set(el, el.innerHTML);
      el.innerHTML = l === 'en' && EN[k] != null ? EN[k] : original.get(el);
    });
    gg('[data-t-aria]').forEach(function (el) {
      var k = el.getAttribute('data-t-aria');
      if (!el.hasAttribute('data-es-aria')) el.setAttribute('data-es-aria', el.getAttribute('aria-label') || '');
      el.setAttribute('aria-label', l === 'en' && EN_ARIA[k] ? EN_ARIA[k] : el.getAttribute('data-es-aria'));
    });
    gg('[data-t-alt]').forEach(function (el) {
      var k = el.getAttribute('data-t-alt');
      if (!el.hasAttribute('data-es-alt')) el.setAttribute('data-es-alt', el.getAttribute('alt') || '');
      el.setAttribute('alt', l === 'en' && EN_ALT[k] ? EN_ALT[k] : el.getAttribute('data-es-alt'));
    });
    gg('.chip.idioma').forEach(function (b) { b.setAttribute('aria-label', tx('ariaIdioma')); b.firstElementChild.innerHTML = tx('etiquetaIdioma'); });
    enlacesWA();
    pintarCalendario();
    pintarFaq();
    pintarDias();
    var mb = g('.menu-btn');
    if (mb) mb.setAttribute('aria-label', mb.getAttribute('aria-expanded') === 'true' ? tx('menuCerrar') : tx('menuAbrir'));
    if (W.ScrollTrigger) W.ScrollTrigger.refresh();
  }


  function wa(clave, texto) {
    var m = texto || ((S.mensajes[lang()] || {})[clave]) || (S.mensajes.es || {})[clave] || '';
    return 'https://wa.me/' + S.whatsapp + (m ? '?text=' + encodeURIComponent(m) : '');
  }
  function enlacesWA() { gg('[data-wa]').forEach(function (a) { a.setAttribute('href', wa(a.getAttribute('data-wa'))); }); aplicarNecesita(false); pintarAviso(); }

  function nube(fn, args, siempre) {
    var N = S.nube || {};
    if (!N.url || !N.llave || !W.fetch) return Promise.resolve(null);
    var op = { method: 'POST', headers: { 'apikey': N.llave, 'Content-Type': 'application/json' }, body: JSON.stringify(args || {}) };
    if (siempre) op.keepalive = true;
    return fetch(N.url + '/rest/v1/rpc/' + fn, op).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  var ajustes = null;
  function pintarAviso() {
    var av = $('aviso-nube'); if (!av) return;
    var en = lang() === 'en', A = ajustes || {};
    var txt = A.aviso_activo ? (en ? A.aviso_en || A.aviso_es : A.aviso_es) : '';
    if (!txt) { av.hidden = true; return; }
    g('.av-txt', av).textContent = txt;
    var bt = (en ? A.aviso_boton_en || A.aviso_boton_es : A.aviso_boton_es) || '';
    g('.av-btn', av).textContent = bt;
    g('.av-btn', av).hidden = !bt;
    var url = A.aviso_enlace || '';
    if (/^https?:\/\//.test(url) || /^#[\w-]+$/.test(url)) { av.setAttribute('href', url); if (url.charAt(0) !== '#') { av.target = '_blank'; av.rel = 'noopener'; } }
    else { av.setAttribute('href', wa('hola')); av.target = '_blank'; av.rel = 'noopener'; }
    av.hidden = false;
  }
  function leerAjustes() {
    var N = S.nube || {};
    if (!N.url || !N.llave || !W.fetch) return;
    fetch(N.url + '/rest/v1/web_ajustes?select=*&id=eq.1', { headers: { 'apikey': N.llave } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (f) {
        if (!f || !f[0]) return;
        ajustes = f[0];
        if (ajustes.portal_url && /^https:\/\//.test(ajustes.portal_url)) S.portal = ajustes.portal_url;
        pintarAviso();
      }).catch(function () {});
  }

  var NEC = { aud: ['sv-aud', 'n-aud'], sat: ['sv-sat', 'n-sat'], cont: ['sv-cont', 'n-cont'], ase: ['sv-ase', 'n-ase'] };
  var necSel = null;
  function aplicarNecesita(ir) {
    if (!necSel) return;
    var n = NEC[necSel], tema = TX[lang()].temas[necSel];
    gg('[data-wa="hola"]').forEach(function (a) { a.setAttribute('href', wa(n[1])); });
    ['ct-tema', 'lf-mensaje'].forEach(function (id) { var t = $(id); if (t && (t.value.trim() === '' || t.dataset.auto === '1')) { t.value = tema; t.dataset.auto = '1'; } });
    gg('.feature').forEach(function (f) { f.classList.toggle('elegido', f.id === n[0]); });
    if (ir) { var c = $(n[0]); if (c) c.scrollIntoView({ behavior: QUIETO ? 'auto' : 'smooth', block: 'start' }); }
  }
  gg('[data-necesita]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
  D.addEventListener('click', function (e) {
    var b = e.target.closest('[data-necesita]'); if (!b) return;
    necSel = b.getAttribute('data-necesita');
    gg('[data-necesita]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    aplicarNecesita(true);
  });
  ['ct-tema', 'lf-mensaje'].forEach(function (id) { var t = $(id); if (t) t.addEventListener('input', function () { t.dataset.auto = '0'; }); });

  function activarTab(b) {
    var lista = b.closest('[role="tablist"]');
    gg('[role="tab"]', lista).forEach(function (t) {
      var on = t === b;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      var p = $(t.getAttribute('aria-controls')); if (p) p.hidden = !on;
    });
  }
  gg('[role="tablist"]').forEach(function (lista) {
    var tabs = gg('[role="tab"]', lista);
    lista.addEventListener('click', function (e) { var b = e.target.closest('[role="tab"]'); if (b) activarTab(b); });
    lista.addEventListener('keydown', function (e) {
      var i = tabs.indexOf(D.activeElement); if (i < 0) return;
      var k = e.key, n = k === 'ArrowRight' ? i + 1 : k === 'ArrowLeft' ? i - 1 : k === 'Home' ? 0 : k === 'End' ? tabs.length - 1 : null;
      if (n === null) return;
      e.preventDefault(); n = (n + tabs.length) % tabs.length; tabs[n].focus(); activarTab(tabs[n]);
    });
  });
  D.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="#cita"]'); if (!a) return;
    e.preventDefault();
    activarTab($('ct-t-cita'));
    cerrarMenu();
    g('.contacto-caja').scrollIntoView({ behavior: QUIETO ? 'auto' : 'smooth', block: 'start' });
  });

  D.addEventListener('click', function (e) {
    var b = e.target.closest('[data-accion]');
    if (!b) return;
    var acc = b.getAttribute('data-accion');
    if (acc === 'idioma') { e.preventDefault(); aplicarIdioma(lang() === 'en' ? 'es' : 'en'); cerrarMenu(); }
    else if (acc === 'portal') {
      if (S.portal) { b.setAttribute('href', S.portal); return; }
      e.preventDefault(); abrirModal('modal-portal', b);
    }
  });

  var header = $('siteHeader');
  var alBajar = function () { header.classList.toggle('scrolled', W.scrollY > 8); };
  alBajar();
  W.addEventListener('scroll', alBajar, { passive: true });

  var menuBtn = g('.menu-btn'), panel = $('panel-menu');
  function cerrarMenu() { if (!panel.classList.contains('abierto')) return; panel.classList.remove('abierto'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', tx('menuAbrir')); }
  menuBtn.addEventListener('click', function () {
    var ab = !panel.classList.contains('abierto');
    panel.classList.toggle('abierto', ab);
    menuBtn.setAttribute('aria-expanded', ab ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', ab ? tx('menuCerrar') : tx('menuAbrir'));
    if (ab) { var p = g('a', panel); if (p) p.focus(); }
  });
  gg('a', panel).forEach(function (a) { a.addEventListener('click', cerrarMenu); });
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('abierto')) { cerrarMenu(); menuBtn.focus(); } });
  D.addEventListener('click', function (e) { if (panel.classList.contains('abierto') && !e.target.closest('#panel-menu') && !e.target.closest('.menu-btn')) cerrarMenu(); });

  function quitarCarga() {
    var c = $('carga');
    if (!R.classList.contains('cargando') || c.classList.contains('fuera')) return;
    c.classList.add('fuera');
    setTimeout(function () { R.classList.remove('cargando'); c.classList.remove('fuera'); }, QUIETO ? 10 : 620);
  }
  if (R.classList.contains('cargando')) {
    var inicio = Date.now();
    var listo = function () { setTimeout(quitarCarga, Math.max(0, (QUIETO ? 400 : 1150) - (Date.now() - inicio))); };
    if (D.readyState === 'complete') listo(); else W.addEventListener('load', listo);
    setTimeout(quitarCarga, 2400);
  }

  $('year').textContent = new Date().getFullYear();

  var antes = null;
  function abrirModal(id, desde) {
    antes = desde || D.activeElement;
    var m = $(id);
    m.classList.add('open');
    var f = focusables(m);
    if (f.length) setTimeout(function () { f[0].focus(); }, 40);
  }
  function cerrarModal(id) {
    $(id).classList.remove('open');
    if (!g('.modal-bg.open') && antes) { var t = antes; antes = null; try { t.focus(); } catch (e) {} }
  }
  function focusables(box) {
    return gg('a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', box).filter(function (el) { return el.offsetParent !== null; });
  }
  gg('[data-close]').forEach(function (b) { b.addEventListener('click', function () { cerrarModal(b.getAttribute('data-close')); }); });
  gg('.modal-bg').forEach(function (bg) { bg.addEventListener('mousedown', function (e) { if (e.target === bg) cerrarModal(bg.id); }); });
  D.addEventListener('keydown', function (e) {
    var abiertos = gg('.modal-bg.open');
    if (!abiertos.length) return;
    var open = abiertos[abiertos.length - 1];
    if (e.key === 'Escape') { cerrarModal(open.id); return; }
    if (e.key === 'Tab') {
      var f = focusables(open); if (!f.length) return;
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && D.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && D.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
  (function redesBase() {
    gg('#social-brand .sbi[data-net="facebook"]').forEach(function (a) { if (S.facebook) { a.href = S.facebook; a.hidden = false; } });
    gg('#social-brand .sbi[data-net="instagram"]').forEach(function (a) { if (S.instagram) { a.href = S.instagram; a.hidden = false; } });
  })();

  function pintarFaq() {
    var filas = lang() === 'en' ? EN_FAQ : ES_FAQ;
    $('faq-list').innerHTML = filas.map(function (r) { return '<details name="faq"><summary>' + esc(r[0]) + '</summary><div class="faq-a">' + esc(r[1]) + '</div></details>'; }).join('');
  }

  function habil(d) { var w = d.getDay(); return w !== 0 && w !== 6; }
  function ultimoHabil(y, m) { var d = new Date(y, m + 1, 0); while (!habil(d)) d.setDate(d.getDate() - 1); return d; }
  function habilN(y, m, n) { var d = new Date(y, m, 1), c = 0; while (true) { if (habil(d)) { c++; if (c === n) return d; } d.setDate(d.getDate() + 1); } }
  function fechasDe(r, y) {
    var out = [];
    for (var m = 0; m < 12; m++) {
      if (r.regla === 'ultimoHabilMesSiguiente') out.push([ultimoHabil(y, m), m - 1]);
      if (r.regla === 'habilDiezMesSiguiente') out.push([habilN(y, m, 10), m - 1]);
      if (r.regla === 'dia20MesSiguiente') out.push([new Date(y, m, 20), m - 1]);
      if (r.regla === 'ultimoHabilTrimestre' && m % 3 === 0) out.push([ultimoHabil(y, m), m - 1]);
    }
    if (r.regla === 'fija') out.push([new Date(y, r.mes - 1, r.dia), null]);
    if (r.regla === 'finFebrero') out.push([new Date(y, 2, 0), null]);
    return out;
  }
  function pintarCalendario() {
    var lista = $('cal-lista'); if (!lista) return;
    var hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    var l = lang(), meses = TX[l].meses, todas = [];
    (S.calendario || []).forEach(function (r) {
      [hoy.getFullYear(), hoy.getFullYear() + 1].forEach(function (y) {
        fechasDe(r, y).forEach(function (p) {
          if (p[0] < hoy) return;
          var mesAnt = p[1] == null ? '' : meses[(p[1] + 12) % 12];
          var tit = (r[l] || r.es)[0].replace('{mes}', mesAnt), des = (r[l] || r.es)[1];
          todas.push({ f: p[0], tit: l === 'en' ? tit.charAt(0).toUpperCase() + tit.slice(1) : tit, des: des });
        });
      });
    });
    todas.sort(function (a, b) { return a.f - b.f; });
    lista.innerHTML = todas.slice(0, 5).map(function (x) {
      var dias = Math.round((x.f - hoy) / 864e5);
      var falta = dias === 0 ? tx('hoy') : dias === 1 ? tx('manana') : tx('faltan').replace('{n}', dias);
      var corto = l === 'en' ? meses[x.f.getMonth()].slice(0, 3) : meses[x.f.getMonth()].slice(0, 3);
      return '<li class="cal-item' + (dias <= 7 ? ' pronto' : '') + '"><span class="cal-fecha"><b>' + x.f.getDate() + '</b><small>' + corto + '</small></span><div><h3>' + esc(x.tit) + '</h3><p>' + esc(x.des) + '</p></div><span class="cal-falta">' + falta + '</span></li>';
    }).join('');
    proximo = todas[0] || null;
    vencimientos = todas;
    pintarProximo(hoy);
    pintarMes(hoy, todas);
  }
  var proximo = null, tReloj = null, vencimientos = [];
  function icsDia(d) { return d.getFullYear() + dos(d.getMonth() + 1) + dos(d.getDate()); }
  function icsTxt(t) { return String(t).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
  function icsDoblar(l) { var out = []; while (l.length > 60) { out.push(l.slice(0, 60)); l = ' ' + l.slice(60); } out.push(l); return out.join('\r\n'); }
  function armarIcs() {
    var t = TX[lang()], hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    var tope = new Date(hoy); tope.setFullYear(tope.getFullYear() + 1);
    var n = new Date(), sello = n.getUTCFullYear() + dos(n.getUTCMonth() + 1) + dos(n.getUTCDate()) + 'T' + dos(n.getUTCHours()) + dos(n.getUTCMinutes()) + dos(n.getUTCSeconds()) + 'Z';
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Firma de Auditoria Monterroso//Calendario SAT//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:' + icsTxt(lang() === 'en' ? 'SAT deadlines · Monterroso' : 'Vencimientos SAT · Monterroso')];
    vencimientos.filter(function (x) { return x.f <= tope; }).forEach(function (x, i) {
      var sig = new Date(x.f); sig.setDate(sig.getDate() + 1);
      L.push('BEGIN:VEVENT', 'UID:' + icsDia(x.f) + '-' + i + '@monterroso.com.gt', 'DTSTAMP:' + sello, 'DTSTART;VALUE=DATE:' + icsDia(x.f), 'DTEND;VALUE=DATE:' + icsDia(sig), 'SUMMARY:' + icsTxt(x.tit + ' · ' + t.icsVence), 'DESCRIPTION:' + icsTxt(x.des + '\nFirma de Auditoría Monterroso · WhatsApp 4220-4487'), 'TRANSP:TRANSPARENT',
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsTxt(t.icsAviso2 + ': ' + x.tit), 'TRIGGER:-P2DT15H', 'END:VALARM',
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsTxt(t.icsAviso + ': ' + x.tit), 'TRIGGER:-PT15H', 'END:VALARM', 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.map(icsDoblar).join('\r\n') + '\r\n';
  }
  var bIcs = $('cal-ics');
  if (bIcs) bIcs.addEventListener('click', function () {
    var blob = new Blob([armarIcs()], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    if (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) { W.location.href = url; }
    else { var a = D.createElement('a'); a.href = url; a.download = tx('icsNombre'); D.body.appendChild(a); a.click(); a.remove(); }
    toast(tx('icsListo'));
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  });
  function fechaLarga(f) {
    var t = TX[lang()];
    return lang() === 'en' ? t.diasL[f.getDay()] + ', ' + t.meses[f.getMonth()] + ' ' + f.getDate() : t.diasL[f.getDay()] + ' ' + f.getDate() + ' de ' + t.meses[f.getMonth()];
  }
  function pintarProximo(hoy) {
    if (!proximo) return;
    var t = TX[lang()], dias = Math.round((proximo.f - hoy) / 864e5);
    if ($('tb-dias')) {
      $('tb-dias').textContent = dias;
      $('tb-dias-l').textContent = dias === 1 ? t.dia1 : t.diaN;
      $('tb-que').textContent = proximo.tit;
      $('tb-fecha').textContent = fechaLarga(proximo.f);
      $('tb-arco').style.setProperty('--falta', String(Math.min(94, Math.round(dias / 31 * 100))));
    }
    if ($('cc-que')) {
      $('cc-que').textContent = proximo.tit;
      $('cc-fecha').textContent = fechaLarga(proximo.f) + ' · ' + proximo.des;
      reloj();
      clearInterval(tReloj);
      tReloj = setInterval(reloj, 30000);
    }
  }
  function dos(n) { return (n < 10 ? '0' : '') + n; }
  function reloj() {
    if (!proximo) return;
    var fin = new Date(proximo.f); fin.setHours(23, 59, 59, 0);
    var r = Math.max(0, fin - new Date()), m = Math.floor(r / 6e4);
    $('cc-d').textContent = dos(Math.floor(m / 1440));
    $('cc-h').textContent = dos(Math.floor(m % 1440 / 60));
    $('cc-m').textContent = dos(m % 60);
  }
  function pintarMes(hoy, todas) {
    var box = $('cal-mes'); if (!box) return;
    var t = TX[lang()], y = hoy.getFullYear(), m = hoy.getMonth();
    var marcas = {};
    todas.forEach(function (x) { if (x.f.getFullYear() === y && x.f.getMonth() === m) marcas[x.f.getDate()] = 1; });
    var n = Object.keys(marcas).length;
    var vacios = (new Date(y, m, 1).getDay() + 6) % 7, total = new Date(y, m + 1, 0).getDate();
    var h = '<div class="cm-cab"><b>' + t.meses[m] + ' ' + y + '</b><small>' + n + ' ' + (n === 1 ? t.venc1 : t.vencN) + '</small></div><div class="cm-grid">';
    h += t.cab.map(function (c) { return '<span class="cm-d">' + c + '</span>'; }).join('');
    for (var i = 0; i < vacios; i++) h += '<span></span>';
    for (var d = 1; d <= total; d++) {
      var c = marcas[d] ? 'vence' : d < hoy.getDate() ? 'paso' : '';
      if (d === hoy.getDate()) c += ' hoy';
      h += '<span class="' + c.trim() + '">' + d + '</span>';
    }
    box.innerHTML = h + '</div>';
  }

  var bc = $('bizcard');
  function girar() { bc.classList.toggle('flipped'); bc.setAttribute('aria-pressed', bc.classList.contains('flipped') ? 'true' : 'false'); }
  bc.addEventListener('click', girar);
  bc.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); girar(); } });
  function vcard() {
    var tel = '+502 5471 0367', mail = S.correo, web = S.web;
    var dir = 'Residenciales San Francisco  Boulevard Centenario  Cantón Ocosito I  Retalhuleu';
    return ['BEGIN:VCARD', 'VERSION:3.0', 'FN:Lic. Víctor A. Monterroso V.', 'N:Monterroso V.;Víctor A.;;Lic.;', 'ORG:Firma de Auditoría Monterroso · Auditores & Consultores', 'TITLE:Contador Público y Auditor', 'TEL;TYPE=CELL,VOICE:' + tel, 'TEL;TYPE=WORK,MSG:+502 4220 4487', 'EMAIL;TYPE=INTERNET:' + mail, 'ADR;TYPE=WORK:;;' + dir + ';Retalhuleu;;;Guatemala', 'URL:' + web, 'END:VCARD'].join('\r\n');
  }
  $('bizcard-save').addEventListener('click', function () {
    var url = URL.createObjectURL(new Blob([vcard()], { type: 'text/vcard;charset=utf-8' }));
    var a = D.createElement('a'); a.href = url; a.download = 'Victor_Monterroso.vcf';
    D.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    toast(tx('guardado'));
  });
  $('bizcard-share').addEventListener('click', async function () {
    var web = S.web;
    var texto = 'Lic. Víctor A. Monterroso V. · Contador Público y Auditor\n' + web;
    var file = null;
    try { file = new File([vcard()], 'Victor_Monterroso.vcf', { type: 'text/vcard' }); } catch (e) {}
    if (navigator.canShare && file && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Firma de Auditoría Monterroso', text: texto }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    if (navigator.share) { try { await navigator.share({ title: 'Firma de Auditoría Monterroso', text: texto, url: web }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(texto + '\n' + S.correo + ' · +502 5471-0367'); toast(tx('copiado')); } catch (e) { toast(tx('noCompartir')); }
  });

  var REGLAS = {
    nombre: { req: true, test: function (v) { return v.length >= 2; } },
    correo: { req: false, test: function (v) { return v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); } },
    telefono: { req: false, test: function (v) { return v === '' || /^[\d+\s()\-]{8,}$/.test(v); } },
    nit: { req: false, test: function (v) { return v === '' || /^c\.?\s?f\.?$/i.test(v) || /^\d{1,12}\s?-?\s?[\dkK]$/.test(v); } }
  };
  function validar(form, nombres) {
    var malo = null;
    nombres.forEach(function (n) {
      var inp = form.elements[n]; if (!inp) return;
      var r = REGLAS[n.indexOf('tel') === 0 ? 'telefono' : n] || REGLAS.nombre;
      var req = inp.required || r.req;
      var v = inp.value.trim();
      var ok = (!req && v === '') || (v !== '' && r.test(v));
      var f = inp.closest('.field');
      f.classList.toggle('invalid', !ok);
      inp.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok && !malo) malo = inp;
    });
    return malo;
  }
  gg('form.lead input').forEach(function (inp) {
    inp.addEventListener('blur', function () { if (inp.value.trim() !== '' || inp.required) validar(inp.form, [inp.name]); });
    inp.addEventListener('input', function () { if (inp.closest('.field').classList.contains('invalid')) validar(inp.form, [inp.name]); });
  });

  function abrirWA(url, caja) {
    var win = W.open(url, '_blank', 'noopener');
    if (!win) g('p', caja).innerHTML += ' <a class="btn small" target="_blank" rel="noopener" href="' + esc(url) + '">WhatsApp</a>';
  }

  var form = $('lead-form');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var malo = validar(form, ['nombre', 'nit', 'telefono', 'correo']);
    if (malo) { malo.focus(); return; }
    var en = lang() === 'en';
    var nombre = form.nombre.value.trim(), empresa = form.empresa.value.trim(), tel = form.telefono.value.trim(), correo = form.correo.value.trim(), mensaje = form.mensaje.value.trim(), nit = form.nit.value.trim().toUpperCase();
    var texto = (en ? 'Hello, I am ' : 'Buenas, soy ') + nombre + (empresa ? ' (' + empresa + ')' : '') + '.' + (mensaje ? ' ' + mensaje : '') + (nit ? ' · NIT ' + nit : '') + (correo ? ' · ' + correo : '') + (tel ? ' · ' + tel : '');
    var datos = { p_nombre: nombre, p_empresa: empresa, p_telefono: tel, p_correo: correo, p_tema: necSel, p_mensaje: mensaje, p_idioma: lang() };
    if (nit) datos.p_nit = nit;
    var bt = $('lf-enviar'), msg = $('form-msg'), wl = $('form-wa'), bl = g('[data-t="l-b"]', bt), txtB = bl.textContent;
    if (bt.disabled) return;
    bt.disabled = true; bl.textContent = lang() === 'en' ? EN['l-env'] : 'Enviando…'; msg.classList.remove('show');
    nube('web_mandar_mensaje', datos, true).then(function (r) {
      bt.disabled = false; bl.textContent = txtB;
      if (r && r.ok) { form.hidden = true; var ok = $('form-success'); ok.classList.add('show'); ok.focus(); return; }
      var en2 = lang() === 'en', e = g('[data-t="l-err"]', msg);
      e.textContent = r && r.motivo === 'muchas' ? (en2 ? EN['l-mucho'] : 'Ya nos mandó varios mensajes seguidos. Escríbanos por WhatsApp y le respondemos de una vez.') : (en2 ? EN['l-err'] : 'No se pudo enviar. Revise su internet e intente otra vez, o escríbanos por WhatsApp.');
      wl.href = wa(null, texto); msg.classList.add('show');
    });
  });

  var cita = { dia: null, hora: null };
  function pascuaC(y) { var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1; return new Date(y, mes - 1, dia); }
  var FER_CITA = ['01-01', '05-01', '06-30', '09-15', '10-20', '11-01', '12-25'], MEDIO_CITA = ['12-24', '12-31'];
  function mdCita(d) { return ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function feriadoCita(d) { if (FER_CITA.indexOf(mdCita(d)) >= 0) return true; var dif = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - pascuaC(d.getFullYear())) / 864e5); return dif >= -3 && dif <= -1; }
  function habilCita(d) { return habil(d) && !feriadoCita(d); }
  var HORAS_BASE = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];
  function claveDia(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function proximosDias() {
    var res = [], d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 1);
    while (res.length < 10) { if (habilCita(d)) res.push(new Date(d)); d.setDate(d.getDate() + 1); }
    return res;
  }
  var ocupadas = {};
  function claveGT(iso) {
    var d = new Date(new Date(iso).getTime() - 6 * 3600000);
    return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2) + ' ' + ('0' + d.getUTCHours()).slice(-2) + ':' + ('0' + d.getUTCMinutes()).slice(-2);
  }
  function leerOcupadas() {
    var dias = proximosDias(); if (!dias.length) return;
    nube('web_horas_ocupadas', { p_desde: claveDia(dias[0]), p_hasta: claveDia(dias[dias.length - 1]) }).then(function (lista) {
      if (!Array.isArray(lista)) return;
      ocupadas = {};
      lista.forEach(function (x) { ocupadas[claveGT(x)] = true; });
      if (cita.hora && ocupadas[cita.dia + ' ' + cita.hora]) cita.hora = null;
      pintarHoras();
    });
  }
  function horasDe(dia) {
    var k = claveDia(dia);
    var hs = MEDIO_CITA.indexOf(mdCita(dia)) >= 0 ? HORAS_BASE.filter(function (h) { return h < '12:00'; }) : HORAS_BASE;
    return hs.map(function (h) { return { txt: h, ocupada: !!(ocupadas && ocupadas[k + ' ' + h]) }; });
  }
  var diaIn = $('cita-dia');
  if (diaIn && W.PortalFecha) {
    diaIn._ok = function (f) { return proximosDias().some(function (d) { return claveDia(d) === f; }); };
    diaIn._noVale = function (f) { return lang() === 'en' ? 'There are no meetings on ' + PortalFecha.largoD(f) + '. Please choose another day.' : 'El ' + PortalFecha.largoD(f) + ' no hay citas: escoja otro día.'; };
    PortalFecha.mejorar(diaIn);
    diaIn.addEventListener('change', function () { if (!diaIn.value || diaIn.value === cita.dia) return; cita.dia = diaIn.value; cita.hora = null; pintarHoras(); });
  }
  function pintarDias() {
    var dias = proximosDias(), en = lang() === 'en';
    if (diaIn && W.PortalFecha) {
      var d0 = claveDia(dias[0]), d1 = claveDia(dias[dias.length - 1]);
      diaIn.min = d0; diaIn.max = d1;
      if (!cita.dia || cita.dia < d0 || cita.dia > d1) cita.dia = d0, cita.hora = null;
      diaIn.value = cita.dia; PortalFecha.repintar(diaIn);
      var ay = $('cita-dia-ayuda'); if (ay) ay.textContent = en ? 'Monday to Friday, except holidays, through ' + PortalFecha.largoD(d1) + '.' : 'De lunes a viernes, sin feriados, hasta el ' + PortalFecha.largoD(d1) + '.';
      pintarHoras(); return;
    }
    var box = $('cita-dias'); if (!box) return;
    var t = TX[lang()];
    box.innerHTML = dias.map(function (d) {
      var k = claveDia(d);
      return '<button type="button" data-dia="' + k + '" aria-pressed="' + (cita.dia === k ? 'true' : 'false') + '" aria-label="' + esc(t.dias[d.getDay()] + ' ' + d.getDate() + ' ' + t.meses[d.getMonth()]) + '"><small>' + t.dias[d.getDay()] + '</small><b>' + d.getDate() + '</b><small>' + t.meses[d.getMonth()].slice(0, 3) + '</small></button>';
    }).join('');
    if (!cita.dia && dias.length) cita.dia = claveDia(dias[0]), g('button', box).setAttribute('aria-pressed', 'true');
    pintarHoras();
  }
  function diaSel() { var p = (cita.dia || '').split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function pintarHoras() {
    var box = $('cita-horas'); if (!cita.dia) { box.innerHTML = ''; return; }
    var hs = horasDe(diaSel());
    var t = TX[lang()];
    box.innerHTML = hs.map(function (h) { return '<button type="button" data-hora="' + h.txt + '" aria-pressed="' + (cita.hora === h.txt ? 'true' : 'false') + '"' + (h.ocupada ? ' disabled title="' + esc(t.ocupada) + '" aria-label="' + h.txt + ', ' + esc(t.ocupada) + '"' : '') + '>' + h.txt + '</button>'; }).join('');
  }
  if ($('cita-dias')) $('cita-dias').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    cita.dia = b.getAttribute('data-dia'); cita.hora = null;
    gg('button', this).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    pintarHoras();
  });
  $('cita-horas').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    cita.hora = b.getAttribute('data-hora');
    gg('button', this).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    $('cita-hora-campo').classList.remove('invalid');
  });
  var formCita = $('cita-form');
  formCita.addEventListener('submit', function (e) {
    e.preventDefault();
    var sinHora = !cita.hora;
    $('cita-hora-campo').classList.toggle('invalid', sinHora);
    var malo = validar(formCita, ['nombre', 'telefono']);
    if (sinHora) { var hb = g('#cita-horas button'); if (hb) hb.focus(); return; }
    if (malo) { malo.focus(); return; }
    var d = diaSel(), t = TX[lang()], en = lang() === 'en';
    var cuando = t.dias[d.getDay()] + ' ' + d.getDate() + ' ' + t.meses[d.getMonth()] + ', ' + cita.hora;
    var nombre = formCita.nombre.value.trim(), tel = formCita.telefono.value.trim(), tema = formCita.tema.value.trim();
    var texto = (en ? 'Hello, I would like a meeting on ' : 'Buenas, quisiera una cita el ') + cuando + '. ' + (en ? 'Name: ' : 'Nombre: ') + nombre + ' · ' + tel + (tema ? ' · ' + tema : '');
    formCita.hidden = true;
    var ok = $('cita-ok'); ok.classList.add('show'); ok.focus();
    nube('web_pedir_cita', { p_inicio: cita.dia + 'T' + cita.hora + ':00-06:00', p_nombre: nombre, p_telefono: tel, p_tema: tema, p_servicio: necSel, p_idioma: lang() }, true).then(function (r) {
      if (r && r.motivo === 'ocupada') { var nota = document.createElement('p'); nota.className = 'cita-nota'; nota.textContent = t.yaOcupada; ok.appendChild(nota); }
    });
    abrirWA(wa(null, texto), ok);
  });

  var flot = g('.wa-flotante');
  if ('IntersectionObserver' in W && flot) {
    var tapa = new IntersectionObserver(function (ents) {
      var visible = ents.some(function (en) { return en.isIntersecting; });
      flot.classList.toggle('oculto', visible);
    }, { rootMargin: '0px 0px -20% 0px' });
    [g('.hero'), $('cita'), $('contacto')].forEach(function (s) { if (s) tapa.observe(s); });
  }

  var MAPA = { servicios: 'servicios', sectores: 'servicios', recorrido: 'recorrido', tarjeta: 'recorrido', proceso: 'recorrido', principio: 'recorrido', entrega: 'recorrido', propuestas: 'recorrido', calendario: 'calendario', faq: 'calendario', contacto: 'contacto' };
  var navA = gg('.nav a.navlink, .panel-menu > a');
  function marcar(id) {
    navA.forEach(function (a) { var on = !!id && a.getAttribute('href') === '#' + id; a.classList.toggle('is-active', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  if ('IntersectionObserver' in W) {
    var navIO = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) marcar(MAPA[en.target.id] || ''); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    [g('.hero')].concat(Object.keys(MAPA).map($)).forEach(function (s) { if (s) navIO.observe(s); });
  }
  var avance = g('.nav-avance'), tAv = false;
  function pintarAvance() {
    tAv = false;
    var h = D.documentElement.scrollHeight - W.innerHeight;
    avance.style.setProperty('--avance', h > 0 ? Math.min(1, Math.max(0, W.scrollY / h)).toFixed(4) : '0');
  }
  if (avance) {
    W.addEventListener('scroll', function () { if (!tAv) { tAv = true; W.requestAnimationFrame(pintarAvance); } }, { passive: true });
    W.addEventListener('resize', pintarAvance);
    pintarAvance();
  }

  function contar(el, meta) {
    var m = String(meta).match(/^([^\d]*)(\d+(?:[.,]\d+)?)(.*)$/);
    if (!m || !W.gsap || QUIETO) { el.textContent = meta; return; }
    var o = { v: 0 }, fin = parseFloat(m[2].replace(',', '.')), dec = (m[2].split(/[.,]/)[1] || '').length;
    W.gsap.to(o, { v: fin, duration: 1.3, ease: 'power2.out', onUpdate: function () { el.textContent = m[1] + o.v.toFixed(dec) + m[3]; }, onComplete: function () { el.textContent = meta; } });
  }
  var animado = false;
  function animaciones() {
    if (animado) return; animado = true;
    var G = W.gsap, ST = W.ScrollTrigger;
    if (!G || !ST) {
      R.classList.add('sin-gsap');
      gg('.feature').forEach(function (f) { f.classList.add('lit'); });
      gg('.decor').forEach(function (d) { d.style.opacity = .9; });
      var bl = g('.nightsky .bg-lineas'); if (bl) bl.style.opacity = .14;
      return;
    }
    G.registerPlugin(ST);
    if (QUIETO) {
      G.set('[data-anim], .reveal', { opacity: 1 });
      G.set('#bgPhoto', { opacity: .34 });
      G.set('.nightsky .bg-ground', { opacity: .58 });
      G.set('.nightsky .bg-watermark', { opacity: .06 });
      G.set('.nightsky .bg-lineas', { opacity: .14 });
      gg('.feature').forEach(function (f) { f.classList.add('lit'); });
      return;
    }
    G.set('[data-anim], .reveal', { opacity: 1 });
    var tl = G.timeline({ defaults: { ease: 'power3.out' }, delay: R.classList.contains('cargando') ? 1 : 0 });
    tl.from('.hero .eyebrow', { opacity: 0, y: 16, duration: .5 })
      .from('.hero .hero-logo', { opacity: 0, y: 26, scale: .94, duration: .9, ease: 'expo.out' }, '-=0.2')
      .from('.hero h1', { opacity: 0, y: 22, duration: .7 }, '-=0.5')
      .from('.hero .sub', { opacity: 0, y: 18, duration: .6 }, '-=0.45')
      .from('.hero-actions', { opacity: 0, y: 16, duration: .55 }, '-=0.4')
      .from('.hero-trust', { opacity: 0, y: 12, duration: .5 }, '-=0.35');
    G.to('.hero .hero-logo', { y: -8, duration: 4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    G.from('#bgPhoto', { opacity: 0, duration: 1.4, ease: 'power1.out' });
    G.fromTo('#bgPhoto', { yPercent: 0, scale: 1.04 }, { yPercent: 9, scale: 1.16, ease: 'none', scrollTrigger: { trigger: D.body, start: 'top top', end: 'bottom bottom', scrub: .8 } });
    G.to('#bgPhoto', { xPercent: -2, duration: 22, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    var marca = { trigger: D.body, start: 'top top', end: function () { return '+=' + Math.round(W.innerHeight * 1.4); }, scrub: .5 };
    G.to('#bgPhoto', { opacity: .30, ease: 'none', immediateRender: false, scrollTrigger: marca });
    G.fromTo('.nightsky .bg-ground', { opacity: 0 }, { opacity: .58, ease: 'none', scrollTrigger: marca });
    G.fromTo('.nightsky .bg-watermark', { opacity: 0, yPercent: 5 }, { opacity: .075, yPercent: 0, ease: 'none', scrollTrigger: marca });
    G.to('.nightsky .bg-watermark', { scale: 1.03, duration: 20, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    G.fromTo('.nightsky .bg-lineas', { opacity: .05 }, { opacity: .16, ease: 'none', scrollTrigger: marca });
    gg('.ui-cols').forEach(function (c) { G.from(c.children, { scaleY: .15, duration: .8, stagger: .06, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 85%' } }); });
    gg('.steps .step').forEach(function (st) { G.from(st, { opacity: 0, y: 20, duration: .6, ease: 'power2.out', scrollTrigger: { trigger: st, start: 'top 86%' } }); });
    G.from('.frase p', { opacity: 0, y: 30, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '.frase', start: 'top 75%' } });
    gg('.section, .cta-section').forEach(function (sec) {
      var items = gg('.reveal', sec);
      if (items.length) G.from(items, { opacity: 0, y: 26, duration: .6, stagger: .08, ease: 'power2.out', scrollTrigger: { trigger: sec, start: 'top 82%' } });
    });
    gg('.bento').forEach(function (grid) {
      G.from(grid.children, { opacity: 0, y: 30, scale: .97, duration: .55, stagger: .08, ease: 'power2.out', scrollTrigger: { trigger: grid, start: 'top 80%', onEnter: function () { gg('.feature', grid).forEach(function (f) { f.classList.add('lit'); }); } } });
    });
    ST.batch('#stats-row .num', { start: 'top 90%', onEnter: function (els) { els.forEach(function (el) { contar(el, el.dataset.target); }); } });
    [['.decor-lupa', 3], ['.decor-munecos', -2]].forEach(function (p) {
      var el = g(p[0]); if (!el) return;
      var sec = el.closest('section');
      G.to(el, { opacity: .9, duration: 1.1, ease: 'power2.out', scrollTrigger: { trigger: sec, start: 'top 78%' } });
      G.to(el, { y: '+=16', rotation: p[1], duration: 5.5, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      G.fromTo(el, { yPercent: 8 }, { yPercent: -10, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: .8 } });
    });
    ST.refresh();
  }
  if (D.readyState === 'complete') animaciones(); else W.addEventListener('load', animaciones);
  setTimeout(function () { if (!animado) animaciones(); }, 4000);

  pintarCalendario();
  pintarFaq();
  pintarDias();
  enlacesWA();
  leerAjustes();
  leerOcupadas();
  if (lang() === 'en') aplicarIdioma('en');
})();
