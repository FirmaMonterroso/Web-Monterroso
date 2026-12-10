let THREE, RoomEnvironment;

const seccion = document.querySelector(".recorrido");
const lienzo = seccion && seccion.querySelector(".globo-lienzo");
const paradas = seccion ? [...seccion.querySelectorAll(".parada")] : [];
const puntos = seccion ? [...seccion.querySelectorAll(".riel button")] : [];
const QUIETO = matchMedia("(prefers-reduced-motion: reduce)").matches;
const N = paradas.length;
const RETALHULEU = { lat: 14.536, lon: -91.677 };
const CENTRO_GT = { lat: 15.35, lon: -90.35 };
const CABECERAS = [
  [[14.845, -91.518], [14.966, -91.794], [14.534, -91.503], [15.320, -91.471], [14.911, -91.361]],
  [[14.773, -91.183], [14.661, -90.820], [14.557, -90.733], [14.305, -90.785], [15.031, -91.149]],
  [[14.634, -90.507], [14.278, -90.299], [14.292, -89.895], [14.634, -89.989], [15.103, -90.317]],
  [[15.470, -90.371], [16.927, -89.892], [14.972, -89.530], [14.800, -89.545], [15.727, -88.594], [14.854, -90.069]]
];
const FINO = matchMedia("(hover: hover) and (pointer: fine)").matches;
const lim = (x, a, b) => Math.min(b, Math.max(a, x));
const suave = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const salida = x => 1 - Math.pow(1 - lim(x, 0, 1), 5);
const giroCorto = a => Math.atan2(Math.sin(a), Math.cos(a));

let activa = -1;
function marcar(i) {
  if (i === activa) return;
  activa = i;
  paradas.forEach((p, k) => p.classList.toggle("activa", k === i));
  puntos.forEach((b, k) => b.setAttribute("aria-current", k === i ? "step" : "false"));
  if (seccion) seccion.style.setProperty("--parada", i);
}

function progreso() {
  const r = seccion.getBoundingClientRect();
  const escenario = seccion.querySelector(".escenario").offsetHeight;
  const recorrido = r.height - escenario;
  return recorrido > 0 ? Math.min(1, Math.max(0, -r.top / recorrido)) : 0;
}

puntos.forEach((b, k) => b.addEventListener("click", () => {
  const r = seccion.getBoundingClientRect();
  const escenario = seccion.querySelector(".escenario").offsetHeight;
  const destino = window.scrollY + r.top + (r.height - escenario) * (k / (N - 1)) + 2;
  window.scrollTo({ top: destino, behavior: QUIETO ? "auto" : "smooth" });
}));

if (seccion) {
  marcar(0);
  addEventListener("scroll", () => marcar(Math.round(progreso() * (N - 1))), { passive: true });
}

function webgl() {
  try { const c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); } catch (e) { return false; }
}

function cargarImg(src) {
  return new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = src; });
}

function enEsfera(lat, lon, r) {
  const u = (lon + 180) / 360, v = (90 - lat) / 180;
  const phi = u * Math.PI * 2, theta = v * Math.PI;
  return new THREE.Vector3(-r * Math.cos(phi) * Math.sin(theta), r * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta));
}

function mapas(mascara) {
  const W = innerWidth < 760 ? 2048 : 4096, H = W / 2;
  const base = document.createElement("canvas");
  base.width = W; base.height = H;
  const b = base.getContext("2d");
  b.imageSmoothingQuality = "high";
  b.filter = "blur(" + (W / 1024 * 1.1).toFixed(1) + "px)";
  b.drawImage(mascara, 0, 0, W, H);
  b.filter = "none";
  const datos = b.getImageData(0, 0, W, H);
  const color = b.createImageData(W, H);
  const rugo = b.createImageData(W, H);
  for (let i = 0; i < datos.data.length; i += 4) {
    const tierra = suave(0.3, 0.7, 1 - datos.data[i] / 255);
    color.data[i] = 62 + tierra * 176;
    color.data[i + 1] = 38 + tierra * 140;
    color.data[i + 2] = 18 + tierra * 72;
    color.data[i + 3] = 255;
    const r = 60 + tierra * 70;
    rugo.data[i] = rugo.data[i + 1] = rugo.data[i + 2] = r;
    rugo.data[i + 3] = 255;
  }
  b.putImageData(color, 0, 0);
  b.strokeStyle = "rgba(233, 207, 159, .22)";
  b.lineWidth = 1.6 * W / 2048;
  for (let lat = -60; lat <= 60; lat += 30) { const y = (90 - lat) / 180 * H; b.beginPath(); b.moveTo(0, y); b.lineTo(W, y); b.stroke(); }
  for (let lon = -180; lon < 180; lon += 30) { const x = (lon + 180) / 360 * W; b.beginPath(); b.moveTo(x, 0); b.lineTo(x, H); b.stroke(); }
  const rc = document.createElement("canvas");
  rc.width = W; rc.height = H;
  rc.getContext("2d").putImageData(rugo, 0, 0);
  return { color: base, rugosidad: rc };
}

async function iniciar() {
  THREE = await import("three");
  ({ RoomEnvironment } = await import("/vendor/RoomEnvironment.js"));
  const mascara = await cargarImg("/globo/tierra.webp");
  const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const escena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  escena.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

  const camara = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  camara.position.set(0, 0, 7);

  const luz = new THREE.DirectionalLight(0xffe2b0, 2.4);
  luz.position.set(-3, 2.5, 4);
  const tono = (n, d) => { const v = getComputedStyle(seccion).getPropertyValue(n).trim(); return new THREE.Color(v || d); };
  const contra = new THREE.DirectionalLight(tono("--globo-contraluz", "#5eb0ff"), 1.5);
  contra.position.set(3.5, -1, -2.5);
  escena.add(luz, contra, new THREE.AmbientLight(0x13233a, 0.7));

  const { color, rugosidad } = mapas(mascara);
  const mapa = new THREE.CanvasTexture(color);
  mapa.colorSpace = THREE.SRGBColorSpace;
  mapa.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const rmapa = new THREE.CanvasTexture(rugosidad);
  const oro = new THREE.MeshStandardMaterial({ map: mapa, roughnessMap: rmapa, roughness: 1, metalness: 1, envMapIntensity: 1.15 });
  const laton = new THREE.MeshStandardMaterial({ color: 0xc9a467, metalness: 1, roughness: 0.32, envMapIntensity: 1.2 });
  const latonOscuro = new THREE.MeshStandardMaterial({ color: 0x9a7444, metalness: 1, roughness: 0.42 });

  const conjunto = new THREE.Group();
  escena.add(conjunto);

  const inclinacion = new THREE.Group();
  conjunto.add(inclinacion);
  const esfera = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), oro);
  inclinacion.add(esfera);

  const pinPos = enEsfera(RETALHULEU.lat, RETALHULEU.lon, 1);
  const pin = new THREE.Group();
  pin.position.copy(pinPos);
  pin.lookAt(pinPos.clone().multiplyScalar(2));
  const tonoPin = tono("--globo-pin", "#3b93f7");
  const azul = new THREE.MeshStandardMaterial({ color: tonoPin, emissive: tonoPin, emissiveIntensity: 0.6, roughness: 0.35, metalness: 0.2 });
  const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.035, 24, 16), azul);
  cabeza.position.z = 0.012;
  const ondaMat = new THREE.MeshBasicMaterial({ color: 0xf7f2ea, transparent: true, opacity: 0.8, depthWrite: false });
  const onda = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.062, 48), ondaMat);
  onda.position.z = 0.004;
  pin.add(cabeza, onda);
  esfera.add(pin);

  const aros = new THREE.Group();
  conjunto.add(aros);
  const matAro = () => { const x = laton.clone(); x.transparent = true; return x; };
  const matMeridiano = matAro(), matHorizonte = matAro(), matEcliptica = matAro();
  const matMarcas = latonOscuro.clone(); matMarcas.transparent = true;
  const meridiano = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.016, 16, 160), matMeridiano);
  const horizonte = new THREE.Group();
  const horizonteAro = new THREE.Mesh(new THREE.TorusGeometry(1.34, 0.028, 16, 200), matHorizonte);
  const marcas = new THREE.InstancedMesh(new THREE.BoxGeometry(0.008, 0.05, 0.012), matMarcas, 72);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
  for (let k = 0; k < 72; k++) {
    const a = k / 72 * Math.PI * 2;
    p.set(Math.cos(a) * 1.4, Math.sin(a) * 1.4, 0);
    q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), a - Math.PI / 2);
    s.set(1, k % 6 === 0 ? 1.7 : 1, 1);
    m.compose(p, q, s);
    marcas.setMatrixAt(k, m);
  }
  horizonte.add(horizonteAro, marcas);
  const ecliptica = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.009, 12, 180), matEcliptica);
  aros.add(meridiano, horizonte, ecliptica);

  const tonoRuta = new THREE.Color("#FFFFFF");
  const matRuta = new THREE.MeshBasicMaterial({ color: tonoRuta, transparent: true, opacity: 0.95, depthWrite: false });
  const puntoGeo = new THREE.SphereGeometry(0.0034, 16, 12);
  const origen = enEsfera(RETALHULEU.lat, RETALHULEU.lon, 1.001);
  const tandas = CABECERAS.map(lista => lista.map(([la, lo]) => {
    const destino = enEsfera(la, lo, 1.001);
    const ang = origen.angleTo(destino);
    const ctrl = origen.clone().add(destino).normalize().multiplyScalar(1.001 + 0.004 + ang * 0.6);
    const curva = new THREE.QuadraticBezierCurve3(origen, ctrl, destino);
    const geo = new THREE.TubeGeometry(curva, 56, 0.0014, 6, false);
    const total = geo.index.count;
    geo.setDrawRange(0, 0);
    const tubo = new THREE.Mesh(geo, matRuta);
    const punto = new THREE.Mesh(puntoGeo, matRuta);
    punto.position.copy(destino);
    punto.scale.setScalar(0.001);
    esfera.add(tubo, punto);
    return { geo, total, punto };
  }));

  let zLejos = 7;
  const Z_CERCA = 1.95;
  const ajustar = () => {
    const w = lienzo.clientWidth, h = lienzo.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camara.aspect = w / h;
    const radio = 1.5;
    const vfov = camara.fov * Math.PI / 180;
    const dv = radio / Math.sin(vfov / 2);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camara.aspect);
    const dh = radio / Math.sin(hfov / 2);
    zLejos = Math.max(dv, dh);
    camara.position.z = zLejos;
    camara.updateProjectionMatrix();
  };
  ajustar();
  new ResizeObserver(ajustar).observe(lienzo);

  const frenteDe = v => Math.atan2(-v.x, v.z);
  const frenteR = frenteDe(pinPos);
  const centroPos = enEsfera(CENTRO_GT.lat, CENTRO_GT.lon, 1);
  const frenteC = frenteDe(centroPos);
  const latC = CENTRO_GT.lat * Math.PI / 180;
  let actual = QUIETO ? 0 : progreso() * (N - 1);
  let giro = 0, previo = 0, inicio = 0;
  let mx = 0, my = 0, rx = 0, ry = 0;
  let visible = true;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; if (visible) pedir(); }).observe(seccion);

  if (FINO && !QUIETO) {
    addEventListener("pointermove", e => {
      if (!visible) return;
      mx = lim(e.clientX / innerWidth * 2 - 1, -1, 1);
      my = lim(e.clientY / innerHeight * 2 - 1, -1, 1);
      pedir();
    }, { passive: true });
  }

  let pedido = false;
  const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(cuadro); } };
  addEventListener("scroll", pedir, { passive: true });

  function cuadro(t) {
    pedido = false;
    if (!visible) { previo = 0; return; }
    if (!inicio) inicio = t;
    const dt = previo ? Math.min(64, t - previo) : 16;
    previo = t;
    const meta = progreso() * (N - 1);
    actual = QUIETO ? 0 : actual + (meta - actual) * (1 - Math.exp(-dt / 220));
    const f = actual;
    const cerca = QUIETO ? 0 : suave(0.15, 0.95, f) * (1 - suave(N - 1.95, N - 1.15, f));

    if (!QUIETO) {
      giro = giroCorto(giro + dt * 0.00011 * (1 - cerca));
      giro -= giroCorto(giro) * Math.min(1, dt / 260) * cerca;
      const k = 1 - Math.exp(-dt / 420);
      rx += (my * 0.07 - rx) * k;
      ry += (mx * 0.11 - ry) * k;
    }

    camara.position.z = zLejos + (Z_CERCA - zLejos) * cerca;
    conjunto.rotation.set(rx, ry, 0);
    esfera.rotation.y = frenteR + (frenteC - frenteR) * cerca + giro + Math.sin(f * 1.3) * 0.05 * cerca;
    inclinacion.rotation.x = 0.18 * (1 - cerca) + latC * cerca;
    inclinacion.rotation.z = -0.41 * (1 - cerca);
    pin.scale.setScalar(1 - cerca * 0.84);
    lienzo.style.setProperty("--lente", (100 - cerca * 40).toFixed(1) + "%");

    const deriva = QUIETO ? 0 : t * 0.00004;
    meridiano.rotation.set(0, 0.5 + f * 0.35 + deriva * 0.6, 0);
    horizonte.rotation.set(Math.PI / 2 - 0.32 - f * 0.05, 0, f * 0.2 + deriva * 0.3);
    ecliptica.rotation.set(Math.PI / 2 - 0.85 + Math.sin(f * 0.9) * 0.18, 0.41, -f * 0.25 - deriva * 0.8);
    aros.rotation.y = -0.18 + f * 0.06;
    aros.scale.setScalar(1 + cerca * 0.35);
    const entra = k => QUIETO ? 1 : salida((t - inicio - k * 70) / 900);
    [[meridiano, [matMeridiano]], [horizonte, [matHorizonte, matMarcas]], [ecliptica, [matEcliptica]]].forEach(([aro, mats], k) => {
      const e = entra(k);
      aro.scale.setScalar(0.72 + 0.28 * e);
      aro.rotation.z += (1 - e) * 1.1;
      const o = e * (1 - cerca * 0.94);
      mats.forEach(x => { x.opacity = o; });
      aro.visible = o > 0.02;
    });

    tandas.forEach((lista, b) => {
      const pr = QUIETO ? 1 : suave(b + 0.35, b + 1, f);
      lista.forEach((r, i) => {
        const pi = QUIETO ? 1 : lim(pr * 1.25 - i * 0.06, 0, 1);
        r.geo.setDrawRange(0, Math.floor(r.total * pi / 3) * 3);
        r.punto.scale.setScalar(Math.max(0.001, suave(0.85, 1, pi)));
      });
    });

    const pulso = QUIETO ? 0.5 : (t * 0.0006) % 1;
    onda.scale.setScalar(1 + pulso * 1.6);
    ondaMat.opacity = (1 - pulso) * 0.85;

    renderer.render(escena, camara);
    seccion.classList.add("listo");
    const quieto = Math.abs(meta - actual) < 0.001 && Math.abs(mx * 0.11 - ry) < 0.0005 && Math.abs(my * 0.07 - rx) < 0.0005 && t - inicio > 1300;
    if (!QUIETO || !quieto) pedir();
  }
  pedir();
}

if (seccion && lienzo) {
  if (!webgl()) seccion.classList.add("sin-3d");
  else {
    const io = new IntersectionObserver(e => {
      if (e.some(x => x.isIntersecting)) { io.disconnect(); iniciar().catch(() => seccion.classList.add("sin-3d")); }
    }, { rootMargin: "600px 0px" });
    io.observe(seccion);
  }
}
