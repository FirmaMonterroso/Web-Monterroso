(function () {
  if (window.PortalFecha) return;
  const IDI = {
    es: { meses: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], cortos: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], dias: ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'], sem: ['L', 'M', 'M', 'J', 'V', 'S', 'D'],
      ver: (d, m, y) => d + ' ' + m + ' ' + y, largo: (w, d, m, y) => w + ' ' + d + ' de ' + m + ' de ' + y, ph: '11 dic 2026', ant: 'Día anterior', sig: 'Día siguiente', cal: 'Abre el calendario', calDe: 'Calendario de ', hoy: 'Hoy', hoyT: 'Pone la fecha de hoy', hoyNo: 'Hoy no se puede escoger aquí', quitar: 'Quitar', quitarT: 'Deja el campo sin fecha', escoger: 'Escoger ', mesAnt: 'Mes anterior', mesSig: 'Mes siguiente', anioAnt: 'Año anterior', anioSig: 'Año siguiente', mesAnio: 'Escoger el mes y el año', de: ' de ', pasa: 'Pasa al ', noLado: 'No hay otro día para escoger hacia ese lado', primero: 'Primero escoja una fecha', tit: 'Escriba la fecha como 11/12/2026 o escójala en el calendario', noExiste: 'Esa fecha no existe. Escríbala como 11/12/2026, 11 dic o solo el día (11)', noVale: f => 'El ' + f + ' no se puede escoger aquí', hoyE: ' (hoy)', fecha: 'fecha' },
    en: { meses: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], cortos: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], dias: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], sem: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
      ver: (d, m, y) => m + ' ' + d + ', ' + y, largo: (w, d, m, y) => w + ', ' + m + ' ' + d + ', ' + y, ph: 'Dec 11, 2026', ant: 'Previous day', sig: 'Next day', cal: 'Opens the calendar', calDe: 'Calendar: ', hoy: 'Today', hoyT: 'Sets today\'s date', hoyNo: 'Today cannot be chosen here', quitar: 'Clear', quitarT: 'Leaves the field empty', escoger: 'Choose ', mesAnt: 'Previous month', mesSig: 'Next month', anioAnt: 'Previous year', anioSig: 'Next year', mesAnio: 'Choose month and year', de: ' ', pasa: 'Goes to ', noLado: 'No other day to choose in that direction', primero: 'Choose a date first', tit: 'Type the date as 12/11/2026 or pick it in the calendar', noExiste: 'That date does not exist. Type it as 12/11/2026, Dec 11 or just the day (11)', noVale: f => f + ' cannot be chosen here', hoyE: ' (today)', fecha: 'date' }
  };
  const en = () => /^en/i.test(document.documentElement.lang || ''), L = () => IDI[en() ? 'en' : 'es'];
  const p2 = n => String(n).padStart(2, '0'), isoD = (y, m, d) => y + '-' + p2(m) + '-' + p2(d);
  const hoyD = () => { const d = new Date(); return isoD(d.getFullYear(), d.getMonth() + 1, d.getDate()); };
  const okD = v => /^\d{4}-\d{2}-\d{2}$/.test(v || '');
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  const diasMes = (y, m) => new Date(y, m, 0).getDate();
  const dow = v => (new Date(v + 'T12:00:00').getDay() + 6) % 7;
  const largoD = v => { const l = L(); return l.largo(l.dias[dow(v)], Number(v.slice(8)), l.meses[Number(v.slice(5, 7)) - 1], v.slice(0, 4)); };
  const verD = v => { if (!okD(v)) return ''; const l = L(); return l.ver(Number(v.slice(8)), l.cortos[Number(v.slice(5, 7)) - 1], v.slice(0, 4)); };
  const masD = (v, n) => { const d = new Date(v + 'T12:00:00'); d.setDate(d.getDate() + n); return isoD(d.getFullYear(), d.getMonth() + 1, d.getDate()); };
  const sinT = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  function leerD(t, ref) {
    let x = sinT(t).trim().replace(/\s+de\s+/g, ' ').replace(/^(lunes|martes|miercoles|jueves|viernes|sabado|domingo|lun|mar|mie|jue|vie|sab|dom|monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tue|wed|thu|fri|sat|sun)\.?,?\s+/, '').replace(/,/g, ' ').replace(/\s+/g, ' ').replace(/[.]+$/, '').trim();
    if (!x) return '';
    if (okD(x)) return x;
    const y0 = Number((ref || hoyD()).slice(0, 4)), m0 = Number((ref || hoyD()).slice(5, 7));
    const mesDe = s => { if (s.length < 3) return -1; const k = IDI.es.meses.findIndex(n => sinT(n).startsWith(s.slice(0, 3))); return k >= 0 ? k : IDI.en.meses.findIndex(n => sinT(n).startsWith(s.slice(0, 3))); };
    let d, m, y, r = x.match(/^(\d{1,2})\s+([a-z]+)(?:\s+(\d{2,4}))?$/), r2 = x.match(/^([a-z]+)\s+(\d{1,2})(?:\s+(\d{2,4}))?$/);
    if (r || r2) { const k = mesDe(r ? r[2] : r2[1]); if (k < 0) return null; d = Number(r ? r[1] : r2[2]); m = k + 1; const yy = r ? r[3] : r2[3]; y = yy ? Number(yy) : y0; }
    else if ((r = x.match(/^(\d{1,2})$/))) { d = Number(r[1]); m = m0; y = y0; }
    else if ((r = x.match(/^(\d{1,2})[\/\-. ](\d{1,2})(?:[\/\-. ](\d{2,4}))?$/) || x.match(/^(\d{2})(\d{2})(\d{4}|\d{2})?$/))) { if (en()) { d = Number(r[2]); m = Number(r[1]); } else { d = Number(r[1]); m = Number(r[2]); } y = r[3] ? Number(r[3]) : y0; }
    else return null;
    if (y < 100) y += 2000;
    if (m < 1 || m > 12 || d < 1 || d > diasMes(y, m)) return null;
    return isoD(y, m, d);
  }
  const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const IZQ = 'm15 6-6 6 6 6', DER = 'm9 6 6 6-6 6', CAL = 'M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z', ABA = 'm6 9 6 6 6-6';
  const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value'), lee = i => desc.get.call(i);
  const etq = i => { const l = i.closest('label'), s = l && l.querySelector(':scope > span'); return (s ? s.textContent : i.getAttribute('aria-label') || L().fecha).trim(); };
  const vale = (i, v) => okD(v) && !(i.min && v < i.min) && !(i.max && v > i.max) && !(i._ok && !i._ok(v));
  const pasoOk = (i, v, n) => { let x = v; for (let k = 0; k < 400; k++) { x = masD(x, n); if ((i.min && x < i.min) || (i.max && x > i.max)) return ''; if (vale(i, x)) return x; } return ''; };
  const suave = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ab = null;
  function cerrar(foco) {
    if (!ab) return; const { pop, fondo, b, i } = ab; ab = null;
    pop.classList.add('pfe-sale'); pop.style.pointerEvents = 'none'; setTimeout(() => pop.remove(), 170);
    if (fondo) { fondo.classList.add('pfe-fondo-sale'); setTimeout(() => fondo.remove(), 170); }
    b.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', ab0.fuera, true); removeEventListener('keydown', ab0.tecla, true); removeEventListener('resize', ab0.tam);
    if (foco) { const t = i._pf && i._pf.querySelector('.pfe-t'); if (t) t.focus({ preventScroll: true }); }
  }
  const ab0 = { fuera: () => {}, tecla: () => {}, tam: () => {} };
  function poner(i, v) { desc.set.call(i, v); const tx = i._pf && i._pf.querySelector('.pfe-t'); if (tx) { tx.value = verD(v); tx.classList.remove('mal'); i._pf.classList.remove('mal'); if (i._msg) i._msg.hidden = true; } pintar(i); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }
  function pintar(i) {
    const w = i._pf; if (!w) return; const v = lee(i), q = i.disabled || i.readOnly;
    const t = w.querySelector('.pfe-t'), cb = w.querySelector('.pfe-b');
    if (document.activeElement !== t) { t.value = verD(v); t.classList.remove('mal'); w.classList.remove('mal'); if (i._msg) i._msg.hidden = true; }
    t.disabled = i.disabled; t.readOnly = i.readOnly; cb.disabled = q;
    const l = L(); t.placeholder = i.getAttribute('data-ph-' + (en() ? 'en' : 'es')) || i.getAttribute('placeholder') || l.ph; t.setAttribute('aria-label', etq(i)); cb.setAttribute('aria-label', l.calDe + etq(i).toLowerCase()); cb.title = l.cal;
    t.title = okD(v) ? cap(largoD(v)) : l.tit;
    w.querySelectorAll('.pfe-f').forEach(f => { const n = okD(v) ? pasoOk(i, v, Number(f.dataset.d)) : ''; f.disabled = q || !n; f.setAttribute('aria-label', Number(f.dataset.d) < 0 ? l.ant : l.sig); f.title = n ? l.pasa + largoD(n) : okD(v) ? l.noLado : l.primero; });
    const hb = w.querySelector('.pfe-hoy'); if (hb) { const h = hoyD(), fuera = !vale(i, h); hb.textContent = l.hoy; hb.disabled = !!(q || fuera); hb.setAttribute('aria-pressed', String(v === h)); hb.title = fuera ? l.hoyNo : l.hoyT; }
  }
  const fl = (d, l, x) => `<button type="button" class="pfe-pf" data-pfe-paso="${d}" aria-label="${l}" title="${l}"${x ? ' disabled' : ''}>${svg(d < 0 ? IZQ : DER)}</button>`;
  function panel(i, st) {
    const { pop } = ab, v = lee(i), h = hoyD(), l = L(), MESES = l.meses, CORTOS = l.cortos;
    let cab, cuerpo;
    if (st.meses) {
      cab = `${fl(-1, l.anioAnt)}<span class="pfe-tit">${st.y}</span>${fl(1, l.anioSig)}`;
      const r = okD(v) ? v : h;
      cuerpo = `<div class="pfe-rej">${CORTOS.map((n, k) => { const m1 = isoD(st.y, k + 1, 1), m2 = isoD(st.y, k + 1, diasMes(st.y, k + 1)), no = (i.max && m1 > i.max) || (i.min && m2 < i.min); return `<button type="button" class="pfe-cel${st.y === Number(r.slice(0, 4)) && k + 1 === Number(r.slice(5, 7)) ? ' es-elegido' : ''}" data-pfe-mes="${k + 1}" title="${cap(MESES[k])}${l.de}${st.y}"${no ? ' disabled' : ''}>${cap(n)}</button>`; }).join('')}</div>`;
    } else {
      const pri = dow(isoD(st.y, st.m, 1)), n = diasMes(st.y, st.m); let c = '';
      for (let k = 0; k < pri; k++) c += '<span></span>';
      for (let d = 1; d <= n; d++) { const x = isoD(st.y, st.m, d); c += `<button type="button" class="pfe-dia${x === v ? ' es-elegido' : ''}${x === h ? ' es-hoy' : ''}" data-pfe-val="${x}" aria-label="${cap(largoD(x))}${x === h ? l.hoyE : ''}" title="${cap(largoD(x))}"${x === v ? ' aria-current="true"' : ''}${vale(i, x) ? '' : ' disabled'}>${d}</button>`; }
      const ant = isoD(st.y, st.m, 1), sig = isoD(st.y, st.m, n);
      cab = `${fl(-1, l.mesAnt, i.min && ant <= i.min)}<button type="button" class="pfe-tit pfe-tit-b" data-pfe-meses title="${l.mesAnio}">${cap(MESES[st.m - 1])} ${st.y}${svg(ABA)}</button>${fl(1, l.mesSig, i.max && sig >= i.max)}`;
      cuerpo = `<div class="pfe-sem" aria-hidden="true">${l.sem.map(x => `<span>${x}</span>`).join('')}</div><div class="pfe-dias">${c}</div>`;
    }
    const hd = vale(i, h);
    const pie = (hd ? `<button type="button" class="m-btn m-btn-secundario m-btn-sm pfe-pie-b" data-pfe-val="${h}" title="${l.hoyT}"${h === v ? ' disabled' : ''}>${l.hoy} <small>${Number(h.slice(8))} ${CORTOS[Number(h.slice(5, 7)) - 1]}</small></button>` : '') + (i.required ? '' : `<button type="button" class="m-btn m-btn-secundario m-btn-sm pfe-pie-b" data-pfe-quitar title="${l.quitarT}"${okD(v) ? '' : ' disabled'}>${l.quitar}</button>`);
    pop.innerHTML = `<div class="pfe-cab">${cab}</div>${cuerpo}${pie ? `<div class="pfe-pie">${pie}</div>` : ''}`;
    pop.querySelectorAll('[data-pfe-paso]').forEach(x => x.addEventListener('click', () => { const d = Number(x.dataset.pfePaso); if (st.meses) st.y += d; else { st.m += d; if (st.m < 1) { st.m = 12; st.y--; } if (st.m > 12) { st.m = 1; st.y++; } } panel(i, st); const f = pop.querySelector(`[data-pfe-paso="${d}"]`); (f && !f.disabled ? f : pop.querySelector('.pfe-dia:not([disabled]), .pfe-cel:not([disabled])') || pop).focus(); }));
    const tm = pop.querySelector('[data-pfe-meses]'); if (tm) tm.addEventListener('click', () => { st.meses = true; panel(i, st)(); });
    pop.querySelectorAll('[data-pfe-mes]').forEach(x => x.addEventListener('click', () => { st.m = Number(x.dataset.pfeMes); st.meses = false; panel(i, st)(); }));
    pop.querySelectorAll('[data-pfe-val]').forEach(x => x.addEventListener('click', () => { cerrar(true); poner(i, x.dataset.pfeVal); }));
    const qb = pop.querySelector('[data-pfe-quitar]'); if (qb) qb.addEventListener('click', () => { cerrar(true); poner(i, ''); });
    return () => (pop.querySelector('.es-elegido:not([disabled])') || pop.querySelector('.es-hoy:not([disabled])') || pop.querySelector('.pfe-dia:not([disabled]), .pfe-cel:not([disabled])') || pop.querySelector('button:not([disabled])')).focus({ preventScroll: true });
  }
  function abrir(i) {
    const w = i._pf, b = w.querySelector('.pfe-b'); if (ab && ab.b === b) { cerrar(true); return; } cerrar();
    const hoja = innerWidth < 600, pop = document.createElement('div');
    pop.className = 'pfe-pop' + (hoja ? ' es-hoja' : '') + (i.dataset.fechaClase ? ' ' + i.dataset.fechaClase : ''); pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', L().escoger + etq(i).toLowerCase());
    let fondo = null; if (hoja) { fondo = document.createElement('div'); fondo.className = 'pfe-fondo' + (i.dataset.fechaClase ? ' ' + i.dataset.fechaClase : ''); document.body.appendChild(fondo); }
    document.body.appendChild(pop);
    if (!hoja) { const r = w.getBoundingClientRect(), an = Math.min(320, innerWidth - 16), alto = 390, abajo = r.bottom + 8 + alto < innerHeight || r.top < alto + 16;
      pop.style.width = an + 'px'; pop.style.left = Math.round(Math.min(Math.max(8, r.right - an), innerWidth - an - 8)) + 'px';
      pop.style.top = Math.round(abajo ? r.bottom + 8 : Math.max(8, r.top - 8 - alto)) + 'px'; pop.style.transformOrigin = (abajo ? 'top' : 'bottom') + ' right'; }
    const v = lee(i);
    ab0.fuera = e => { if (ab && !pop.contains(e.target) && !w.contains(e.target)) cerrar(); };
    ab0.tecla = e => { if (!ab) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cerrar(true); return; } if (!pop.contains(document.activeElement)) return; const c = [...pop.querySelectorAll('.pfe-dia, .pfe-cel')], k = c.indexOf(document.activeElement); if (k < 0) return; const p = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: pop.querySelector('.pfe-dia') ? -7 : -3, ArrowDown: pop.querySelector('.pfe-dia') ? 7 : 3 }[e.key]; if (!p) return; e.preventDefault(); let j = k + p; while (c[j] && c[j].disabled) j += p > 0 ? 1 : -1; if (c[j]) c[j].focus({ preventScroll: true }); };
    ab0.tam = () => cerrar();
    ab = { pop, fondo, b, i };
    document.addEventListener('pointerdown', ab0.fuera, true); addEventListener('keydown', ab0.tecla, true); addEventListener('resize', ab0.tam);
    b.setAttribute('aria-expanded', 'true');
    const r = okD(v) ? v : (i.min && hoyD() < i.min ? i.min : i.max && hoyD() > i.max ? i.max : hoyD());
    panel(i, { y: Number(r.slice(0, 4)), m: Number(r.slice(5, 7)), meses: false })();
  }
  function mejorar(i) {
    if (!i || i._pf) return;
    const w = document.createElement('span'), hoy = i.hasAttribute('data-hoy');
    w.className = 'pfe' + (i.dataset.fechaClase ? ' ' + i.dataset.fechaClase : '');
    w.innerHTML = `<button type="button" class="pfe-f" data-d="-1">${svg(IZQ)}</button><input type="text" class="pfe-t" autocomplete="off" spellcheck="false"><button type="button" class="pfe-f" data-d="1">${svg(DER)}</button>${hoy ? '<button type="button" class="pfe-hoy" aria-pressed="false"></button>' : ''}<button type="button" class="pfe-b" aria-haspopup="dialog" aria-expanded="false">${svg(CAL)}</button>`;
    const msg = document.createElement('small'); msg.className = 'pfe-msg'; msg.setAttribute('role', 'alert'); msg.hidden = true;
    if (hoy) w.querySelectorAll('.pfe-f, .pfe-t').forEach(x => x.classList.add('con-hoy'));
    i._pf = w; i._msg = msg; i.after(w); w.after(msg); i.classList.add('pfe-i'); i.tabIndex = -1; i.setAttribute('aria-hidden', 'true');
    Object.defineProperty(i, 'value', { configurable: true, get() { return lee(this); }, set(x) { desc.set.call(this, x); pintar(this); } });
    const t = w.querySelector('.pfe-t'), cb = w.querySelector('.pfe-b');
    const mal = txt => { t.classList.add('mal'); w.classList.add('mal'); t.title = txt; msg.textContent = txt; msg.hidden = false; };
    const tomar = () => { const v0 = lee(i), r = leerD(t.value, okD(v0) ? v0 : i.min || hoyD()); if (r === null) { mal(L().noExiste); return false; } if (r && !vale(i, r)) { mal(i._noVale ? i._noVale(r) : L().noVale(largoD(r))); return false; } if (r !== v0) poner(i, r); else pintar(i); return true; };
    t.addEventListener('change', tomar);
    t.addEventListener('focus', () => { if (!t.classList.contains('mal')) t.select(); });
    t.addEventListener('blur', () => { if (!t.classList.contains('mal')) t.value = verD(lee(i)); });
    t.addEventListener('input', () => { if (t.classList.contains('mal')) { t.classList.remove('mal'); w.classList.remove('mal'); msg.hidden = true; } });
    t.addEventListener('keydown', e => { if (e.key === 'Enter' && !tomar()) { e.preventDefault(); e.stopImmediatePropagation(); } else if (e.key === 'ArrowDown' && e.altKey) { e.preventDefault(); abrir(i); } });
    cb.addEventListener('click', e => { e.preventDefault(); abrir(i); });
    w.querySelectorAll('.pfe-f').forEach(f => f.addEventListener('click', e => { e.preventDefault(); const v = lee(i); if (!okD(v)) return; const n = pasoOk(i, v, Number(f.dataset.d)); if (n) poner(i, n); }));
    const hb = w.querySelector('.pfe-hoy'); if (hb) hb.addEventListener('click', e => { e.preventDefault(); const h = hoyD(); if (vale(i, h)) poner(i, h); });
    i.addEventListener('focus', () => t.focus());
    i.addEventListener('invalid', () => { w.classList.add('mal'); });
    const l = i.closest('label'); if (l) l.addEventListener('click', e => { if (e.target === l || e.target === l.querySelector(':scope > span')) { e.preventDefault(); t.focus(); } });
    new MutationObserver(() => pintar(i)).observe(i, { attributes: true, attributeFilter: ['disabled', 'readonly', 'min', 'max', 'required'] });
    pintar(i);
  }
  function todos(r) { (r || document).querySelectorAll('input[type=date][data-fecha]').forEach(mejorar); }
  function repintar(i) { if (i && i._pf) { const t = i._pf.querySelector('.pfe-t'); if (document.activeElement !== t) t.value = verD(lee(i)); pintar(i); } }
  window.PortalFecha = { mejorar, todos, cerrar, verD, largoD, repintar };
})();
