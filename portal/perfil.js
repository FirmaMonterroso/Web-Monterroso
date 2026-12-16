window.PortalPerfil = (() => {
  let C = null;
  const P = { uid: null, fila: null, leido: false, sinTabla: false, saltado: false, t: null, ultTema: '' };
  const DK = 'm1a.perfil';
  const AVISOS = [['correo', 'Por correo', 'Le escribimos a su correo cuando hay algo nuevo'], ['whatsapp', 'Por WhatsApp', 'Le mandamos un mensaje a su teléfono'], ['portal', 'Solo en el portal', 'Lo ve aquí cuando entra, sin correo ni mensajes']];
  const MODOS = [['claro', 'Claro'], ['oscuro', 'Oscuro'], ['auto', 'Automático']];
  const T = () => window.MonterrosoTema || null;
  const sinAc = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const sinTabla = er => /does not exist|schema cache|PGRST20\d|42P01|could not find the table/i.test(String(er && (er.message || er.code) || ''));
  const iniciales = t => String(t || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase() || 'M';
  const demo = () => C.D.demo;
  const leerDemo = () => { try { return JSON.parse(localStorage.getItem(DK + '.' + (C.D.uid || 'demo'))); } catch (e) { return null; } };
  const ponerDemo = v => { try { localStorage.setItem(DK + '.' + (C.D.uid || 'demo'), JSON.stringify(v)); } catch (e) { return; } };

  function temaTexto(d) {
    const t = T(); if (!t) return '';
    const r = document.documentElement, k = (d && (d.guardado || d.clave)) || r.dataset.tema || 'vino', m = (d && d.modo) || t.modo() || 'claro', l = (d && d.letra) || t.letraActual();
    return k + ':' + m + (l && l !== 'normal' ? ':' + l : '');
  }
  function aplicarTema(txt) {
    const t = T(); if (!t || !txt) return;
    const [k, m, l] = String(txt).split(':');
    if (!t.TEMAS[k] && !t.COLORES.includes(k)) return;
    P.ultTema = txt;
    if (t.actual() !== k || t.modo() !== m) t.aplicar(k, m || undefined);
    if ((l || 'normal') !== t.letraActual()) t.letra(l || 'normal');
  }

  async function cargar() {
    const uid = demo() ? 'demo' : C.D.uid;
    if (P.leido && P.uid === uid) return P.fila;
    P.uid = uid; P.fila = null; P.sinTabla = false; P.saltado = false; P.leido = false;
    if (demo()) P.fila = leerDemo();
    else if (uid) {
      const r = await C.D.sb.from('comun_perfil').select('*').eq('usuario_id', uid).maybeSingle();
      if (r.error) { if (sinTabla(r.error)) P.sinTabla = true; else throw C.traducir(r.error); }
      else P.fila = r.data || null;
    }
    P.leido = true;
    if (P.fila && P.fila.tema_color) aplicarTema(P.fila.tema_color);
    return P.fila;
  }
  const falta = () => P.leido && !P.fila && !P.sinTabla && !P.saltado;
  async function guardar(campos) {
    const fila = Object.assign({}, P.fila || {}, campos, { usuario_id: demo() ? 'demo' : C.D.uid });
    if (demo()) { ponerDemo(fila); P.fila = fila; return fila; }
    if (P.sinTabla) { P.fila = fila; return fila; }
    const r = await C.D.sb.from('comun_perfil').upsert(fila, { onConflict: 'usuario_id' }).select('*').single();
    if (r.error) { if (sinTabla(r.error)) { P.sinTabla = true; P.fila = fila; return fila; } throw C.traducir(r.error); }
    P.fila = r.data; return r.data;
  }
  document.addEventListener('monterroso:tema', ev => {
    if (!C || !P.leido || (!demo() && !C.D.uid)) return;
    const txt = temaTexto(ev.detail); if (!txt || txt === P.ultTema) return;
    P.ultTema = txt;
    if (!P.fila && !P.sinTabla && !demo() && falta()) return;
    clearTimeout(P.t); P.t = setTimeout(() => guardar({ tema_color: txt }).catch(e => C.aviso('No se pudo guardar su color: ' + C.traducir(e).message, 'mal', 6000)), 450);
  });

  const nombre = () => (P.fila && P.fila.nombre) || '';
  function avatar(m, cls) {
    const f = P.fila && P.fila.foto, n = nombre() || (m && (m.nombre || m.empresa)) || '';
    return `<span class="m-avatar pa-av${cls ? ' ' + cls : ''}" aria-hidden="true">${f ? `<img src="${C.esc(f)}" alt="">` : C.esc(iniciales(n))}</span>`;
  }

  function htmlColores() {
    const t = T();
    if (!t) return '<p class="m-texto-suave">Los colores no se pudieron cargar en este equipo.</p>';
    const act = t.actual(), md = t.modo() || 'claro', sw = v => `<span class="pa-sp-sw" style="background:${C.esc(v.bg)}"><i style="background:${C.esc(v.primary)}"></i><i style="background:${C.esc(v.accent)}"></i></span>`;
    const grupos = (t.GRUPOS || [['Colores', t.COLORES]]).map(([g, ks], i) => {
      const vis = ks.filter(k => t.COLORES.includes(k)), abierto = vis.includes(act) || (i === 0 && !t.COLORES.includes(act));
      return `<details class="pa-sp-g" data-sp-g${abierto ? ' open data-sp-abierto' : ''}><summary title="Abrir o cerrar ${C.esc(g)}"><span>${C.esc(g)}</span><small>${vis.length}</small></summary><div class="pa-sp-temas">${vis.map(k => { const c = t.version(k, 'claro'), o = t.version(k, 'oscuro'); return `<button type="button" class="pa-sp-tema" data-sp-tema="${C.esc(k)}" data-sp-q="${C.esc(sinAc(c.par + ' ' + g + ' ' + k))}" aria-pressed="${act === k}" title="Usar ${C.esc(c.par)}"><span class="pa-sp-par" aria-hidden="true">${sw(c)}${sw(o)}</span><span class="pa-sp-tn">${C.esc(c.par)}</span></button>`; }).join('')}</div></details>`;
    }).join('');
    return `<div class="pa-sp-fila"><span class="pa-sp-etq" id="spModoE">Claro u oscuro</span><div class="pa-sp-chips" role="radiogroup" aria-labelledby="spModoE">${MODOS.map(([k, n]) => `<button type="button" role="radio" class="pa-sp-chip" data-sp-modo="${k}" aria-checked="${md === k}" title="${k === 'auto' ? 'Sigue lo que tiene su equipo' : 'Siempre ' + n.toLowerCase()}">${n}</button>`).join('')}</div></div>
      <label class="m-campo pa-campo pa-sp-busca"><span>Buscar un color</span><input class="m-entrada" type="search" data-sp-busca placeholder="verde, azul, rosa, café…" autocomplete="off" title="Escriba el nombre de un color o de un grupo"></label>
      <p class="m-texto-suave pa-sp-nada" data-sp-nada hidden>Ningún color con ese nombre. Pruebe con «verde», «azul» o «rosa».</p>
      <div class="pa-sp-grupos">${grupos}</div>
      ${t.LETRAS ? `<div class="pa-sp-fila"><span class="pa-sp-etq" id="spLetraE">Tamaño de la letra</span><div class="pa-sp-chips" role="radiogroup" aria-labelledby="spLetraE">${Object.entries(t.LETRAS).map(([k, n]) => `<button type="button" role="radio" class="pa-sp-chip" data-sp-letra="${k}" aria-checked="${t.letraActual() === k}" title="Letra ${n.toLowerCase()}">${n}</button>`).join('')}</div></div>` : ''}`;
  }
  function htmlDatos(m, enHoja) {
    const f = P.fila || {}, nom = f.nombre || (m && m.nombre) || '', av = f.avisos || 'correo';
    return `<section class="pa-sp-sec" aria-labelledby="spT1"><h3 id="spT1"><span class="pa-sp-n" aria-hidden="true">1</span>Sus colores</h3><p class="m-texto-suave">Los mismos colores de M ONE. Cada uno tiene su versión clara y oscura; toque uno y el portal cambia al momento.</p>${htmlColores()}</section>
      <section class="pa-sp-sec" aria-labelledby="spT2"><h3 id="spT2"><span class="pa-sp-n" aria-hidden="true">2</span>Sus datos</h3>
        <div class="pa-sp-foto"><span data-sp-av>${avatar(m, 'pa-av-g')}</span><div class="pa-sp-fbtn"><label class="m-btn m-btn-secundario m-btn-sm pa-sp-subir" title="Escoja una foto suya"><input type="file" accept="image/*" data-sp-foto class="sr-only">Subir una foto</label><button type="button" class="m-btn m-btn-fantasma m-btn-sm" data-sp-inic title="Quita la foto y deja sus iniciales"${f.foto ? '' : ' hidden'}>Usar mis iniciales</button></div></div>
        <div class="pa-sp-campos"><label class="m-campo pa-campo"><span>Su nombre</span><input class="m-entrada" name="sp_nombre" autocomplete="name" maxlength="120" value="${C.esc(nom)}" required></label>
        <label class="m-campo pa-campo"><span>Su teléfono</span><input class="m-entrada" name="sp_tel" type="tel" inputmode="tel" autocomplete="tel" maxlength="30" value="${C.esc(f.telefono || '')}"><small>Para que la firma le pueda llamar o escribir.</small></label></div>
        <p class="erp-error pa-error" data-sp-error role="alert" hidden></p></section>
      <section class="pa-sp-sec" aria-labelledby="spT3"><h3 id="spT3"><span class="pa-sp-n" aria-hidden="true">3</span>Sus avisos</h3><p class="m-texto-suave">Cómo quiere enterarse cuando la firma le publique algo o le escriba.</p>
        <div class="pa-sp-avisos" role="radiogroup" aria-labelledby="spT3">${AVISOS.map(([k, n, d]) => `<button type="button" role="radio" class="pa-sp-aviso" data-sp-aviso="${k}" aria-checked="${av === k}" title="${C.esc(d)}"><b>${n}</b><small>${d}</small></button>`).join('')}</div>${enHoja && window.PortalAvisos ? window.PortalAvisos.linea() : ''}</section>`;
  }

  const leerFoto = file => new Promise((ok, mal) => {
    if (!file || !/^image\//.test(file.type || '')) { mal(new Error('Escoja una imagen (JPG o PNG).')); return; }
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const s = Math.min(im.naturalWidth, im.naturalHeight), c = document.createElement('canvas'); c.width = c.height = 256; c.getContext('2d').drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, 0, 0, 256, 256); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.82)); };
    im.onerror = () => { URL.revokeObjectURL(url); mal(new Error('No se pudo leer esa imagen. Pruebe con una foto JPG o PNG.')); };
    im.src = url;
  });

  function enlazar(raiz, m) {
    const t = T(), st = { foto: P.fila ? P.fila.foto || null : null, avisos: (P.fila && P.fila.avisos) || 'correo' }, er = raiz.querySelector('[data-sp-error]');
    const marcar = (sel, el) => raiz.querySelectorAll(sel).forEach(x => x.setAttribute(x.getAttribute('role') === 'radio' ? 'aria-checked' : 'aria-pressed', String(x === el)));
    const pintaAv = () => { const n = raiz.querySelector('[name=sp_nombre]').value, a = raiz.querySelector('[data-sp-av]'); a.innerHTML = `<span class="m-avatar pa-av pa-av-g" aria-hidden="true">${st.foto ? `<img src="${C.esc(st.foto)}" alt="">` : C.esc(iniciales(n || (m && m.empresa)))}</span>`; raiz.querySelector('[data-sp-inic]').hidden = !st.foto; };
    raiz.querySelectorAll('[data-sp-tema]').forEach(b => {
      b.addEventListener('click', () => { if (!t) return; if (t.vistaPrevia) t.vistaPrevia(null); t.aplicar(b.dataset.spTema, t.modo() || undefined); marcar('[data-sp-tema]', b); });
      if (t && t.vistaPrevia && matchMedia('(hover: hover) and (pointer: fine)').matches) { b.addEventListener('mouseenter', () => t.vistaPrevia(b.dataset.spTema)); b.addEventListener('mouseleave', () => t.vistaPrevia(null)); }
    });
    raiz.querySelectorAll('[data-sp-modo]').forEach(b => b.addEventListener('click', () => { if (!t) return; t.aplicar(t.actual(), b.dataset.spModo); marcar('[data-sp-modo]', b); }));
    raiz.querySelectorAll('[data-sp-letra]').forEach(b => b.addEventListener('click', () => { if (!t) return; t.letra(b.dataset.spLetra); marcar('[data-sp-letra]', b); }));
    raiz.querySelectorAll('[data-sp-aviso]').forEach(b => b.addEventListener('click', () => { st.avisos = b.dataset.spAviso; marcar('[data-sp-aviso]', b); er.hidden = true; }));
    const bq = raiz.querySelector('[data-sp-busca]'), nada = raiz.querySelector('[data-sp-nada]');
    if (bq) bq.addEventListener('input', () => { const pal = sinAc(bq.value).split(/\s+/).filter(Boolean); let hay = 0;
      raiz.querySelectorAll('[data-sp-g]').forEach(d => { let n = 0; d.querySelectorAll('[data-sp-q]').forEach(b => { const ok = pal.every(p => b.dataset.spQ.includes(p)); b.hidden = !ok; if (ok) n++; }); d.hidden = !n; d.querySelector('summary small').textContent = n; d.open = pal.length ? n > 0 : d.hasAttribute('data-sp-abierto'); hay += n; });
      nada.hidden = hay > 0; });
    raiz.querySelector('[data-sp-foto]').addEventListener('change', async e => { const fl = e.target.files && e.target.files[0]; e.target.value = ''; if (!fl) return; try { st.foto = await leerFoto(fl); er.hidden = true; pintaAv(); } catch (x) { er.textContent = C.traducir(x).message; er.hidden = false; } });
    raiz.querySelector('[data-sp-inic]').addEventListener('click', () => { st.foto = null; pintaAv(); });
    raiz.querySelector('[name=sp_nombre]').addEventListener('input', () => { if (!st.foto) pintaAv(); });
    return {
      datos() {
        const nom = C.limpio(raiz.querySelector('[name=sp_nombre]').value), tel = C.limpio(raiz.querySelector('[name=sp_tel]').value);
        const mal = (txt, campo) => { er.textContent = txt; er.hidden = false; if (campo) { campo.setAttribute('aria-invalid', 'true'); campo.focus(); } return null; };
        raiz.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid'));
        if (nom.length < 2) return mal('Escriba su nombre.', raiz.querySelector('[name=sp_nombre]'));
        if (tel && tel.replace(/\D/g, '').length < 8) return mal('Revise su teléfono: debe tener por lo menos 8 números.', raiz.querySelector('[name=sp_tel]'));
        if (st.avisos === 'whatsapp' && !tel) return mal('Para recibir avisos por WhatsApp escriba su teléfono.', raiz.querySelector('[name=sp_tel]'));
        er.hidden = true;
        return { nombre: nom, telefono: tel || null, foto: st.foto, avisos: st.avisos, tema_color: temaTexto(), bienvenida_lista: true };
      }
    };
  }

  function bienvenida(op) {
    const m = C.emp() || ((C.yo() || {}).empresas || [])[0] || {};
    C.app.innerHTML = `<div class="erp-luces" aria-hidden="true"></div><main class="pa-bv"><section class="m-tarjeta pa-bv-t" aria-labelledby="spTit">
      <div class="pa-bv-cab">${C.monePortada()}<div>${op && op.paso ? `<span class="m-etiqueta">Paso ${C.esc(op.paso)}</span>` : ''}<h1 class="m-titulo-3" id="spTit">Su portal</h1><p class="m-texto-suave">Déjelo a su gusto. Todo se puede cambiar después desde su nombre, abajo a la izquierda.</p></div></div>
      <form class="pa-sp" data-sp novalidate>${htmlDatos(m)}</form>
      <div class="pa-bv-pie"><button type="button" class="m-btn m-btn-fantasma" data-sp-saltar title="Entra al portal y lo deja como está">Saltar por ahora</button><button type="button" class="m-btn m-btn-primario" data-sp-ok title="Guarda lo que escogió y entra al portal">Guardar y entrar</button></div>
      <p class="m-acceso-pie">${C.esc(C.CFG.nombre || 'ONE Control')} · Un servicio de ${C.esc(C.CFG.firma || 'Auditores & Consultores MONTERROSO')}</p></section></main>`;
    const raiz = C.app.querySelector('[data-sp]'), ctl = enlazar(raiz, m), ok = C.app.querySelector('[data-sp-ok]'), sal = C.app.querySelector('[data-sp-saltar]');
    window.scrollTo(0, 0);
    const fin = () => { if (op && op.alFin) op.alFin(); };
    ok.addEventListener('click', async () => { const d = ctl.datos(); if (!d) return; ok.disabled = true; ok.textContent = 'Guardando…';
      try { await guardar(d); C.aviso('Listo: su portal quedó a su gusto.', 'ok'); fin(); } catch (x) { const er = raiz.querySelector('[data-sp-error]'); er.textContent = C.traducir(x).message; er.hidden = false; ok.disabled = false; ok.textContent = 'Guardar y entrar'; } });
    sal.addEventListener('click', async () => { sal.disabled = true; P.saltado = true; try { await guardar({ tema_color: temaTexto(), bienvenida_lista: true }); } catch (x) { void x; } fin(); });
    raiz.addEventListener('submit', e => { e.preventDefault(); ok.click(); });
  }

  function hoja() {
    const m = C.emp() || {}, otras = ((C.yo() || {}).empresas || []).length > 1;
    const f = C.hoja('Su portal', `<div class="pa-sp-cab">${avatar(m, 'pa-av-g')}<div><b>${C.esc(nombre() || m.nombre || m.empresa || '')}</b><small class="m-texto-suave">${C.esc((C.yo() || {}).correo || '')}${m.empresa ? ' · ' + C.esc(m.empresa) : ''}</small></div>${otras ? '<button type="button" class="m-btn m-btn-secundario m-btn-sm" data-sp-empresa title="Cambia a otra empresa a la que tiene acceso">Cambiar de empresa</button>' : ''}</div>
      ${P.sinTabla && !demo() ? '<p class="pa-sp-nota" role="note">Por ahora lo que escoja se guarda solo en este equipo.</p>' : '<p class="m-texto-suave">Los colores se guardan solos en su usuario y se ven igual en cualquier equipo.</p>'}
      <form class="pa-sp pa-sp-hoja" data-sp novalidate>${htmlDatos(m, true)}</form>`,
      '<button type="button" class="m-btn m-btn-secundario m-btn-sm" data-cerrar title="Cierra sin guardar sus datos">Cerrar</button><button type="button" class="m-btn m-btn-primario m-btn-sm" data-sp-ok title="Guarda sus datos y sus avisos">Guardar</button>');
    f.querySelector('.pa-hoja').classList.add('pa-hoja-sp');
    const raiz = f.querySelector('[data-sp]'), ctl = enlazar(raiz, m), ok = f.querySelector('[data-sp-ok]');
    const be = f.querySelector('[data-sp-empresa]'); if (be) be.addEventListener('click', () => { f.cerrar(); C.escogerEmpresa(); });
    ok.addEventListener('click', async () => { const d = ctl.datos(); if (!d) return; ok.disabled = true;
      try { await guardar(d); f.cerrar(); C.aviso('Guardado.', 'ok'); C.repintar(); } catch (x) { const er = raiz.querySelector('[data-sp-error]'); er.textContent = C.traducir(x).message; er.hidden = false; } finally { ok.disabled = false; } });
    raiz.addEventListener('submit', e => { e.preventDefault(); ok.click(); });
    return f;
  }

  const sinCol = er => /avisos_vistos|PGRST204|42703|schema cache|column/i.test(String(er && (er.message || er.code) || ''));
  const vistos = emp => { const v = P.fila && P.fila.avisos_vistos; return v && Array.isArray(v[emp]) ? v[emp] : []; };
  async function guardarVistos(emp, arr) {
    if (demo() || P.sinVistos || !P.fila || !('avisos_vistos' in P.fila) || !C.D.uid) return;
    const v = Object.assign({}, P.fila.avisos_vistos || {}, { [emp]: arr });
    const r = await C.D.sb.from('comun_perfil').update({ avisos_vistos: v }).eq('usuario_id', C.D.uid);
    if (r.error) { if (sinCol(r.error)) P.sinVistos = true; return; }
    P.fila.avisos_vistos = v;
  }
  async function releerVistos() {
    if (demo() || P.sinVistos || !P.fila || !('avisos_vistos' in P.fila) || !C.D.uid) return;
    const r = await C.D.sb.from('comun_perfil').select('avisos_vistos').eq('usuario_id', C.D.uid).maybeSingle();
    if (r.error) { if (sinCol(r.error)) P.sinVistos = true; return; }
    if (r.data && r.data.avisos_vistos) P.fila.avisos_vistos = r.data.avisos_vistos;
  }
  return { iniciar: ctx => { C = ctx; }, cargar, falta, guardar, bienvenida, hoja, avatar, nombre, temaTexto, vistos, guardarVistos, releerVistos };
})();
