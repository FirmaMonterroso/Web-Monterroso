(function () {
  const ua = navigator.userAgent || '';
  const IPAD = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const IOS = IPAD || /iPhone|iPod/.test(ua);
  const ANDROID = /Android/.test(ua);
  const MAC = /Macintosh/.test(ua) && !IPAD;
  const METIDO = /FBAN|FBAV|FB_IAB|Instagram|Line\/|WhatsApp|LinkedInApp|; wv\)/.test(ua);
  const SAFARI = /Safari\//.test(ua) && !/Chrom|CriOS|Edg|FxiOS|OPR|OPiOS|Android|GSA/.test(ua);
  const FIREFOX = /Firefox\//.test(ua);
  const K = 'm1a.app.aviso';
  let C = null, ev = null, hecha = false, pintada = false;

  const esApp = () => navigator.standalone === true || ['standalone', 'minimal-ui', 'fullscreen', 'window-controls-overlay'].some(m => matchMedia('(display-mode: ' + m + ')').matches);
  const nombre = () => (C && C.CFG && C.CFG.nombre) || 'ONE Control';
  const sePuede = () => !!C && !hecha && !esApp();

  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; });
  window.addEventListener('appinstalled', () => { ev = null; hecha = true; quitarBotones(); if (C) { C.poner(K, 1); C.aviso('Listo: ' + nombre() + ' ya está en este equipo. Ábralo desde su icono.', 'ok', 7000); } });
  window.addEventListener('offline', () => { if (C) C.aviso('Se quedó sin internet. Lo que ve sigue aquí; para abrir o mandar algo, espere a que regrese.', 'mal', 7000); });
  window.addEventListener('online', () => { if (C) C.aviso('Ya regresó el internet.', 'ok', 3000); });
  if ('serviceWorker' in navigator && window.isSecureContext) window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js', { scope: './', updateViaCache: 'none' }).catch(() => null); });

  const svg = (d, n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${n || 1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    app: '<rect x="6" y="2.5" width="12" height="19" rx="2.6"/><path d="M12 7v7M9 11.2l3 3 3-3"/>',
    comp: '<path d="M12 15V3.5M8.2 7 12 3.2 15.8 7"/><path d="M8 10H6.5A1.5 1.5 0 0 0 5 11.5v7A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5H16"/>',
    mas: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>',
    rayas: '<path d="M5 8h14M5 12h10M5 16h10"/>',
    puntos: '<path d="M12 5.5v.01M12 12v.01M12 18.5v.01"/>',
    bajar: '<path d="M12 4v10M8 10.5l4 4 4-4M5 19.5h14"/>',
    compu: '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M12 7.5v5M9.8 10.5 12 12.7l2.2-2.2M8.5 20h7"/>',
    atras: '<path d="m14.5 6-6 6 6 6"/>'
  };
  const icono = () => `<img class="pi-icono" src="marca/iconos/app-180.png" width="60" height="60" alt="">`;
  const barra = (izq, der) => `<span class="pi-dib pi-barra">${izq}<span class="pi-dir">monterroso.com.gt</span>${der}</span>`;
  const aqui = k => `<i class="pi-aqui">${svg(I[k], k === 'puntos' ? 3 : 1.9)}</i>`;
  const gris = k => `<i>${svg(I[k])}</i>`;
  const opcion = (t, k) => `<span class="pi-dib pi-op"><b>${t}</b>${svg(I[k])}</span>`;
  const agregar = () => `<span class="pi-dib pi-agr"><img src="marca/iconos/app-180.png" width="30" height="30" alt=""><b>${C.esc(nombre())}</b><em>Agregar</em></span>`;
  const final = () => `<span class="pi-dib pi-fin"><img src="marca/iconos/app-180.png" width="46" height="46" alt=""><small>${C.esc(nombre())}</small></span>`;

  const MIO = IOS ? 'ios' : ANDROID ? 'android' : 'compu';
  const EQUIPOS = [['ios', 'iPhone o iPad'], ['android', 'Android'], ['compu', 'Computadora']];
  const SITIO = 'monterroso.com.gt/portal';
  function pasos(eq) {
    const mio = eq === MIO, abre = n => mio ? [] : [[`Abra ${SITIO} en ${n}.`, '']];
    const abrir = ['Ábralo desde su icono y entre con su correo y su contraseña. Solo se lo pide la primera vez.', final()];
    if (METIDO && mio) return [[`Está viendo el portal dentro de otra aplicación. Toque el menú y escoja «Abrir en ${IOS ? 'Safari' : 'Chrome'}» o «Abrir en el navegador».`, barra('', aqui('puntos'))], ['Cuando se abra ahí, toque otra vez «Instalar la app».', '']];
    if (eq === 'ios' && (SAFARI || !mio)) return [...abre('Safari'),
      ['Toque el botón que está junto a la dirección y escoja «Compartir». En algunos modelos «Compartir» ya está a la vista.', barra(aqui('rayas'), '') + opcion('Compartir', 'comp')],
      ['Toque «Ver más», o baje en la lista, y escoja «Agregar a Inicio».', opcion('Agregar a Inicio', 'mas')],
      ['Toque «Agregar». Deje encendido «Abrir como app web».', agregar()], abrir];
    if (eq === 'ios') return [
      ['Toque «Compartir», junto a la dirección.', barra('', aqui('comp'))],
      ['Toque «Ver más», o baje en la lista, y escoja «Agregar a Inicio».', opcion('Agregar a Inicio', 'mas')],
      ['Toque «Agregar».', agregar()], abrir];
    if (eq === 'android') return [...abre('Chrome'),
      ['Toque el menú del navegador, el de los tres puntos o las tres rayas.', barra('', aqui('puntos'))],
      ['Escoja «Instalar app» o «Agregar a la pantalla principal».', opcion('Instalar app', 'bajar')],
      ['Confirme con «Instalar».', agregar().replace('>Agregar<', '>Instalar<')], abrir];
    if (mio && MAC && SAFARI) return [
      ['Arriba, en la barra de la Mac, abra «Archivo».', '<span class="pi-dib pi-menu"><b>Safari</b><b class="pi-aqui">Archivo</b><b>Edición</b><b>Visualización</b></span>'],
      ['Escoja «Agregar al Dock…» y toque «Agregar».', opcion('Agregar al Dock…', 'mas')], abrir];
    if (mio && FIREFOX) return [[`Firefox no instala páginas como app en la computadora. Abra monterroso.com.gt/portal en Chrome o en Edge${MAC ? ', o en Safari,' : ''} y toque «Instalar la app».`, barra('', aqui('compu'))]];
    return [...abre('Chrome o en Edge'),
      ['Toque el icono de instalar, al final de la dirección. Si no está, abra el menú de los tres puntos y busque «Instalar».', barra('', aqui('compu') + gris('puntos'))],
      ['Confirme con «Instalar».', agregar().replace('>Agregar<', '>Instalar<')],
      [`Si ya lo había instalado, ábralo desde su icono: ${C.esc(nombre())}.`, final()]];
  }
  function ventana() {
    const lista = eq => `<ol class="pi-pasos" data-pi-lista="${eq}"${eq === MIO ? '' : ' inert'}>${pasos(eq).map(([t, d]) => `<li><div><p>${t}</p>${d ? `<div class="pi-dibs" aria-hidden="true">${d}</div>` : ''}</div></li>`).join('')}</ol>`;
    const f = C.hoja('Instalar ' + nombre(), `<div class="pi-equipos" role="group" aria-label="Su equipo">${EQUIPOS.map(([k, n]) => `<button type="button" data-pi-eq="${k}" aria-pressed="${k === MIO}" title="Muestra los pasos para ${n}">${n}</button>`).join('')}</div><div class="pi-listas">${EQUIPOS.map(([k]) => lista(k)).join('')}</div>`, '<button type="button" class="m-btn m-btn-primario" data-cerrar title="Cierra esta ventana">Entendido</button>');
    f.addEventListener('click', e => {
      const b = e.target.closest('[data-pi-eq]'); if (!b) return;
      f.querySelectorAll('[data-pi-eq]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      b.focus({ preventScroll: true });
      f.querySelectorAll('[data-pi-lista]').forEach(x => { x.inert = x.dataset.piLista !== b.dataset.piEq; });
    });
    const marcado = () => f.querySelector('[data-pi-eq][aria-pressed="true"]').focus({ preventScroll: true });
    marcado(); requestAnimationFrame(marcado);
    const h = f.querySelector('.pa-hoja'); if (h) { h.classList.add('pi-hoja'); h.scrollTop = 0; }
  }
  async function instalar() {
    if (!sePuede()) return;
    if (!ev) { ventana(); return; }
    const e = ev; ev = null;
    try { await e.prompt(); await e.userChoice; } catch (x) { ventana(); }
  }
  function quitarBotones() { document.querySelectorAll('[data-pi]').forEach(x => x.remove()); }

  const boton = () => sePuede() ? `<button type="button" class="m-btn m-btn-fantasma m-btn-sm pi-entrada" data-pi data-instalar title="Pone el portal como una app en este equipo">${svg(I.app)}<span>Instalar la app</span></button>` : '';
  const menu = () => sePuede() ? `<button type="button" class="pi-menu-b" data-pi data-instalar title="Pone el portal como una app en este equipo">${svg(I.app)}<span>Instalar la app</span></button>` : '';
  function banda(ruta) {
    if (ruta || !sePuede() || C.leer(K, 0)) return '';
    if (!ev && !IOS && !ANDROID && !(MAC && SAFARI)) return '';
    return `<div class="pp-banda pi-banda" data-pi role="status">${icono()}<p><b>Tenga su portal a un toque.</b> Póngalo como app en ${IPAD ? 'su iPad' : IOS || ANDROID ? 'su teléfono' : 'su computadora'}.</p><div class="pp-banda-b"><button type="button" class="m-btn m-btn-primario m-btn-sm" data-instalar title="Pone el portal como una app en este equipo">Instalar la app</button><button type="button" class="pp-banda-x" data-pi-no aria-label="No mostrar más este aviso" title="No mostrar más este aviso. El botón queda en el menú">×</button></div></div>`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-instalar], [data-pi-no]'); if (!b || !C) return;
    if ('piNo' in b.dataset) { C.poner(K, 1); const z = b.closest('.pi-banda'); if (z) z.remove(); return; }
    if (b.closest('.pi-banda')) C.poner(K, 1);
    instalar();
  });

  window.PortalApp = { iniciar: c => { C = c; }, esApp, boton, menu, banda, enIphone: () => IOS && esApp() };
})();
