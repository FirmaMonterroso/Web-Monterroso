(function () {
  'use strict';
  const FL = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  const limpio = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  let ab = null, num = 0;

  function cerrar() {
    if (!ab) return;
    const x = ab; ab = null;
    document.removeEventListener('pointerdown', x.fuera, true); removeEventListener('keydown', x.tecla, true); removeEventListener('resize', x.lugar); document.removeEventListener('scroll', x.lugar, true);
    x.pop.remove(); x.ancla.setAttribute('aria-expanded', 'false'); x.ancla.removeAttribute('aria-activedescendant');
  }
  function abrir(ancla, ops, actual, alEscoger) {
    cerrar(); if (!ops.length) return;
    const pop = document.createElement('div'), id = 'pl' + (++num); let k = ops.findIndex(o => o[0] === actual);
    pop.className = 'pl-pop'; pop.id = id; pop.setAttribute('role', 'listbox'); pop.setAttribute('aria-label', ancla.getAttribute('aria-label') || 'Opciones');
    ops.forEach(([v, t], j) => { const o = document.createElement('div'); o.className = 'pl-op'; o.id = id + '-' + j; o.setAttribute('role', 'option'); o.setAttribute('aria-selected', String(v === actual)); o.textContent = t; pop.appendChild(o); });
    document.body.appendChild(pop);
    const marcar = j => { k = j; [...pop.children].forEach((o, n) => o.classList.toggle('pl-aqui', n === j)); const o = pop.children[j]; if (!o) return; ancla.setAttribute('aria-activedescendant', o.id); if (o.offsetTop < pop.scrollTop) pop.scrollTop = o.offsetTop - 6; else if (o.offsetTop + o.offsetHeight > pop.scrollTop + pop.clientHeight) pop.scrollTop = o.offsetTop + o.offsetHeight - pop.clientHeight + 6; };
    const escoger = j => { const o = ops[j]; cerrar(); if (o) alEscoger(o[0]); };
    const lugar = () => {
      if (!ancla.isConnected) { cerrar(); return; }
      const r = ancla.getBoundingClientRect(), abajo = innerHeight - r.bottom - 14, arriba = r.top - 14, sube = abajo < 190 && arriba > abajo;
      pop.style.width = r.width + 'px'; pop.style.left = Math.max(8, Math.min(r.left, innerWidth - r.width - 8)) + 'px'; pop.style.maxHeight = Math.max(96, Math.min(280, sube ? arriba : abajo)) + 'px';
      pop.style.top = sube ? 'auto' : r.bottom + 6 + 'px'; pop.style.bottom = sube ? innerHeight - r.top + 6 + 'px' : 'auto'; pop.classList.toggle('pl-sube', sube);
    };
    ab = { pop, ancla, lugar: e => { if (!e || e.target !== pop) lugar(); },
      fuera: e => { if (!pop.contains(e.target) && !ancla.contains(e.target)) cerrar(); },
      tecla: e => {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cerrar(); return; }
        if (e.key === 'Tab') { cerrar(); return; }
        if (e.key === 'Enter' && k >= 0) { e.preventDefault(); e.stopPropagation(); escoger(k); return; }
        const p = { ArrowDown: Math.min(ops.length - 1, k + 1), ArrowUp: Math.max(0, k - 1) }[e.key] ?? (ancla.tagName === 'BUTTON' ? { Home: 0, End: ops.length - 1, ' ': -2 }[e.key] : undefined);
        if (p === undefined) return; e.preventDefault(); e.stopPropagation(); if (p === -2) escoger(k); else marcar(p);
      } };
    pop.addEventListener('pointerdown', e => e.preventDefault());
    pop.addEventListener('click', e => { const o = e.target.closest('.pl-op'); if (o) escoger([...pop.children].indexOf(o)); });
    document.addEventListener('pointerdown', ab.fuera, true); addEventListener('keydown', ab.tecla, true); addEventListener('resize', ab.lugar); document.addEventListener('scroll', ab.lugar, true);
    ancla.setAttribute('aria-expanded', 'true'); ancla.setAttribute('aria-controls', id); lugar(); if (k >= 0) marcar(k);
  }
  const nombre = el => { const s = el.closest('label') && el.closest('label').querySelector('span'); return el.getAttribute('aria-label') || (s ? s.textContent.trim() : 'Opciones'); };
  function deSelect(s) {
    s.dataset.pl = '1'; s.classList.add('pl-oculto'); s.tabIndex = -1; s.setAttribute('aria-hidden', 'true');
    const b = document.createElement('button'), t = document.createElement('span'), n = nombre(s); b.type = 'button'; b.className = 'm-entrada pl-b'; b.innerHTML = FL; b.prepend(t);
    const ver = () => { const o = s.options[s.selectedIndex]; t.textContent = o ? o.textContent : ''; b.setAttribute('aria-label', n + ': ' + t.textContent); };
    b.setAttribute('role', 'combobox'); b.setAttribute('aria-haspopup', 'listbox'); b.setAttribute('aria-expanded', 'false'); ver(); s.after(b);
    const ir = () => abrir(b, [...s.options].map(o => [o.value, o.textContent]), s.value, v => { s.value = v; ver(); s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); });
    b.addEventListener('click', () => { if (ab && ab.ancla === b) cerrar(); else ir(); });
    b.addEventListener('keydown', e => { if (!ab && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); ir(); } });
    s.addEventListener('focus', () => b.focus({ preventScroll: true })); s.addEventListener('change', ver);
  }
  function deEntrada(i) {
    const d = document.getElementById(i.getAttribute('list')), ops = d ? [...d.options].map(o => o.value) : [];
    i.dataset.pl = '1'; i.removeAttribute('list'); if (!ops.length) return;
    i.setAttribute('role', 'combobox'); i.setAttribute('aria-autocomplete', 'list'); i.setAttribute('aria-expanded', 'false'); i.setAttribute('autocomplete', 'off');
    let puesto = false;
    const ir = todo => { if (puesto) return; const q = limpio(i.value).trim(), L = ops.filter(o => todo || !q || (limpio(o).includes(q) && limpio(o) !== q)); if (!L.length) { if (ab && ab.ancla === i) cerrar(); return; } abrir(i, L.map(o => [o, o]), i.value, v => { puesto = true; i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); puesto = false; i.focus({ preventScroll: true }); }); };
    i.addEventListener('click', () => { if (!ab) ir(true); }); i.addEventListener('input', () => ir(false));
    i.addEventListener('keydown', e => { if (!ab && e.key === 'ArrowDown') { e.preventDefault(); ir(true); } });
  }
  const buscar = () => { document.querySelectorAll('select.m-entrada:not([data-pl])').forEach(deSelect); document.querySelectorAll('input[list]:not([data-pl])').forEach(deEntrada); if (ab && !ab.ancla.isConnected) cerrar(); };
  new MutationObserver(buscar).observe(document.body, { childList: true, subtree: true }); buscar();
})();
