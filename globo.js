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
const GUATEMALA = [[14.53, -92.23], [14.3, -91.9], [14.05, -91.5], [13.92, -91.0], [13.91, -90.6], [13.82, -90.3], [13.73, -90.1], [13.9, -89.95], [14.12, -89.72], [14.43, -89.35], [14.6, -89.15], [14.9, -88.95], [15.2, -88.65], [15.72, -88.21], [15.68, -88.45], [15.75, -88.62], [15.83, -88.75], [15.89, -88.91], [15.9, -89.22], [17.82, -89.15], [17.82, -90.98], [17.25, -90.98], [17.25, -91.44], [16.9, -91.2], [16.5, -90.8], [16.07, -90.44], [16.07, -91.73], [15.26, -92.21], [14.85, -92.15]];
const LUGARES = [
  ["Retalhuleu", 14.536, -91.677, 0, 1],
  ["Quetzaltenango", 14.845, -91.518, 1, -1],
  ["Huehuetenango", 15.320, -91.471, 1, 1],
  ["Escuintla", 14.305, -90.785, 2, -1],
  ["Santa Cruz del Quiché", 15.031, -91.149, 2, 1],
  ["Ciudad de Guatemala", 14.634, -90.507, 3, -1],
  ["Jutiapa", 14.292, -89.895, 3, 1],
  ["Cobán", 15.470, -90.371, 4, -1],
  ["Flores, Petén", 16.927, -89.892, 4, 1],
  ["Puerto Barrios", 15.727, -88.594, 4, 1]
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
  b.filter = "blur(" + (W / 1024 * 0.8).toFixed(1) + "px)";
  b.drawImage(mascara, 0, 0, W, H);
  b.filter = "none";
  const datos = b.getImageData(0, 0, W, H);
  const color = b.createImageData(W, H);
  const rugo = b.createImageData(W, H);
  for (let i = 0; i < datos.data.length; i += 4) {
    const tierra = suave(0.4, 0.6, 1 - datos.data[i] / 255);
    const costa = Math.min(1, tierra * (1 - tierra) * 4);
    color.data[i] = Math.min(255, 58 + tierra * 172 + costa * 60);
    color.data[i + 1] = Math.min(255, 35 + tierra * 136 + costa * 52);
    color.data[i + 2] = Math.min(255, 16 + tierra * 68 + costa * 34);
    color.data[i + 3] = 255;
    const r = 60 + tierra * 70;
    rugo.data[i] = rugo.data[i + 1] = rugo.data[i + 2] = r;
    rugo.data[i + 3] = 255;
  }
  b.putImageData(color, 0, 0);
  b.strokeStyle = "rgba(233, 207, 159, .12)";
  b.lineWidth = 1.2 * W / 2048;
  for (let lat = -60; lat <= 60; lat += 30) { const y = (90 - lat) / 180 * H; b.beginPath(); b.moveTo(0, y); b.lineTo(W, y); b.stroke(); }
  for (let lon = -180; lon < 180; lon += 30) { const x = (lon + 180) / 360 * W; b.beginPath(); b.moveTo(x, 0); b.lineTo(x, H); b.stroke(); }
  const xy = ([la, lo]) => [(lo + 180) / 360 * W, (90 - la) / 180 * H];
  b.beginPath();
  GUATEMALA.forEach((q, k) => { const [x, y] = xy(q); if (k) b.lineTo(x, y); else b.moveTo(x, y); });
  b.closePath();
  b.fillStyle = "rgba(255, 232, 175, .5)";
  b.fill();
  b.save();
  b.shadowColor = "rgba(255, 228, 170, .9)";
  b.shadowBlur = 6 * W / 2048;
  b.strokeStyle = "rgba(255, 240, 205, .95)";
  b.lineJoin = "round";
  b.lineWidth = 1.6 * W / 2048;
  b.stroke();
  b.restore();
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
  const esfera = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), oro);
  inclinacion.add(esfera);

  const borde = (radio, lado, fuerza, potencia) => new THREE.Mesh(new THREE.SphereGeometry(radio, 96, 64), new THREE.ShaderMaterial({
    uniforms: { tono: { value: new THREE.Color("#F2DCA8") }, fuerza: { value: fuerza }, potencia: { value: potencia }, apagar: { value: 1 } },
    vertexShader: "varying vec3 vN; varying vec3 vV; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }",
    fragmentShader: "uniform vec3 tono; uniform float fuerza; uniform float potencia; uniform float apagar; varying vec3 vN; varying vec3 vV; void main() { float f = pow(1.0 - abs(dot(vN, vV)), potencia); gl_FragColor = vec4(tono, f * fuerza * apagar); }",
    side: lado, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  }));
  const halo = borde(1.022, THREE.BackSide, 0.5, 7);
  const brillo = borde(1.002, THREE.FrontSide, 0.32, 2.6);
  conjunto.add(halo);
  inclinacion.add(brillo);

  const sol = new THREE.Vector3(-0.6, 0.3, 0.75).normalize();
  const noche = new THREE.Mesh(new THREE.SphereGeometry(1.0015, 96, 64), new THREE.ShaderMaterial({
    uniforms: { sol: { value: sol }, tono: { value: new THREE.Color("#F2CF8C") }, apagar: { value: 1 } },
    vertexShader: "varying vec3 vW; void main() { vW = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform vec3 sol; uniform vec3 tono; uniform float apagar; varying vec3 vW; void main() { float d = dot(normalize(vW), sol); float n = 1.0 - smoothstep(-0.06, 0.2, d); float l = exp(-pow((d - 0.06) / 0.07, 2.0)); gl_FragColor = vec4(tono * l * 1.5, max(n * 0.82, l * 0.32) * apagar); }",
    transparent: true, depthWrite: false
  }));
  noche.renderOrder = -1;
  inclinacion.add(noche);

  const brilloTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255, 250, 235, 1)"); g.addColorStop(0.18, "rgba(255, 226, 160, .85)"); g.addColorStop(0.5, "rgba(233, 180, 90, .22)"); g.addColorStop(1, "rgba(233, 180, 90, 0)");
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const luzCiudad = (pos, tam) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: brilloTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    sp.position.copy(pos);
    sp.scale.setScalar(tam);
    sp.renderOrder = 2;
    return sp;
  };

  const nPolvo = innerWidth < 760 ? 220 : 420;
  const polvoPos = new Float32Array(nPolvo * 3);
  for (let k = 0; k < nPolvo; k++) {
    const rr = 1.55 + Math.random() * 1.6, a = Math.random() * Math.PI * 2, b = Math.acos(Math.random() * 2 - 1);
    polvoPos[k * 3] = rr * Math.sin(b) * Math.cos(a);
    polvoPos[k * 3 + 1] = rr * Math.cos(b) * 0.7;
    polvoPos[k * 3 + 2] = rr * Math.sin(b) * Math.sin(a);
  }
  const polvoGeo = new THREE.BufferGeometry();
  polvoGeo.setAttribute("position", new THREE.BufferAttribute(polvoPos, 3));
  const polvoMat = new THREE.PointsMaterial({ color: 0xf2dca8, size: 0.012, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const polvo = new THREE.Points(polvoGeo, polvoMat);
  escena.add(polvo);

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
  const luzRet = luzCiudad(enEsfera(RETALHULEU.lat, RETALHULEU.lon, 1.004), 0.05);
  esfera.add(luzRet);

  const aros = new THREE.Group();
  conjunto.add(aros);
  const matAro = () => { const x = laton.clone(); x.transparent = true; return x; };
  const matMeridiano = matAro(), matHorizonte = matAro(), matEcliptica = matAro();
  const matMarcas = latonOscuro.clone(); matMarcas.transparent = true;
  const meridiano = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.007, 12, 200), matMeridiano);
  const horizonte = new THREE.Group();
  const horizonteAro = new THREE.Mesh(new THREE.TorusGeometry(1.34, 0.011, 12, 240), matHorizonte);
  const marcas = new THREE.InstancedMesh(new THREE.BoxGeometry(0.005, 0.034, 0.008), matMarcas, 72);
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
  const ecliptica = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.004, 10, 220), matEcliptica);
  aros.add(meridiano, horizonte, ecliptica);

  const tonoRuta = new THREE.Color("#FFF4DC");
  const chispaMat = new THREE.MeshBasicMaterial({ color: 0xfff1cf, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const chispaGeo = new THREE.SphereGeometry(0.0085, 12, 10);
  const aroDestGeo = new THREE.RingGeometry(0.008, 0.0105, 32);
  const matRuta = new THREE.MeshBasicMaterial({ color: tonoRuta, transparent: true, opacity: 0.95, depthWrite: false });
  const puntoGeo = new THREE.SphereGeometry(0.0034, 16, 12);
  const origen = enEsfera(RETALHULEU.lat, RETALHULEU.lon, 1.001);
  const tandas = CABECERAS.map(lista => lista.map(([la, lo]) => {
    const destino = enEsfera(la, lo, 1.001);
    const ang = origen.angleTo(destino);
    const ctrl = origen.clone().add(destino).normalize().multiplyScalar(1.001 + 0.004 + ang * 0.6);
    const curva = new THREE.QuadraticBezierCurve3(origen, ctrl, destino);
    const geo = new THREE.TubeGeometry(curva, 96, 0.0011, 6, false);
    const total = geo.index.count;
    geo.setDrawRange(0, 0);
    const tubo = new THREE.Mesh(geo, matRuta);
    const punto = new THREE.Mesh(puntoGeo, matRuta);
    punto.position.copy(destino);
    punto.scale.setScalar(0.001);
    const chispa = new THREE.Mesh(chispaGeo, chispaMat);
    chispa.visible = false;
    const aroDest = new THREE.Mesh(aroDestGeo, new THREE.MeshBasicMaterial({ color: 0xf2dca8, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
    aroDest.position.copy(destino);
    aroDest.lookAt(destino.clone().multiplyScalar(2));
    const luzC = luzCiudad(enEsfera(la, lo, 1.004), 0.03);
    esfera.add(tubo, punto, chispa, aroDest, luzC);
    return { geo, total, punto, curva, chispa, aroDest, luzC };
  }));

  const caja = lienzo.parentElement;
  const capa = document.createElement("div");
  capa.className = "globo-nombres";
  caja.appendChild(capa);
  const nombres = LUGARES.map(([n, la, lo, k, lado]) => {
    const e = document.createElement("span");
    e.className = "globo-nombre" + (lado < 0 ? " izq" : "");
    e.textContent = n;
    capa.appendChild(e);
    return { e, k, pos: enEsfera(la, lo, 1.004), op: -1 };
  });
  const vW = new THREE.Vector3(), vC = new THREE.Vector3();

  const escenario = seccion.querySelector(".escenario");
  const ANCHO = matchMedia("(min-width: 760px)");
  const tramos = [...document.querySelectorAll(".stats, .creds, main > section.section, .frase, .cta-section, .site-footer")];
  let topSticky = parseFloat(getComputedStyle(escenario).top) || 0;
  addEventListener("resize", () => { topSticky = parseFloat(getComputedStyle(escenario).top) || 0; }, { passive: true });
  let viaja = false, ladoX = 1, cV = 0;
  const dejarViaje = () => {
    viaja = false;
    lienzo.classList.remove("viaja");
    ["left", "top", "width", "height", "transform", "opacity"].forEach(k => lienzo.style.removeProperty(k));
  };
  const viajar = dt => {
    const rS = seccion.getBoundingClientRect();
    const fin = rS.bottom - (topSticky + escenario.offsetHeight);
    if (QUIETO || !ANCHO.matches || fin >= 0) { if (viaja) dejarViaje(); return false; }
    const cr = caja.getBoundingClientRect(), w = caja.offsetWidth, h = caja.offsetHeight;
    const top = cr.top - fin;
    if (!viaja) {
      viaja = true;
      lienzo.classList.add("viaja");
    }
    lienzo.style.left = cr.left.toFixed(1) + "px";
    lienzo.style.top = top.toFixed(1) + "px";
    lienzo.style.width = w + "px";
    lienzo.style.height = h + "px";
    const medio = innerHeight * 0.5;
    let idx = -1, contacto = false;
    for (let k = 0; k < tramos.length; k++) {
      const b = tramos[k].getBoundingClientRect();
      if (b.bottom < 0) continue;
      if (b.top <= medio || idx < 0) { idx = k; contacto = tramos[k].classList.contains("cta-section") || tramos[k].classList.contains("site-footer"); }
      if (b.top > medio) break;
    }
    const k = 1 - Math.exp(-dt / 520);
    ladoX += ((contacto ? -1 : idx % 2 ? -1 : 1) - ladoX) * k;
    cV += ((contacto ? 1 : 0) - cV) * k;
    const t = suave(0, innerHeight * 0.75, -fin);
    const D = Math.min(w, h) / 1.5;
    const diam = Math.min(innerWidth * 0.24, innerHeight * 0.36, 300) * (1 - cV) + Math.min(innerWidth * 0.5, innerHeight * 0.74, 620) * cV;
    const sc = Math.min(1, diam / D);
    const orilla = diam * (0.2 + cV * 0.12);
    const cx = (ladoX + 1) / 2 * (innerWidth - orilla) + (1 - ladoX) / 2 * orilla;
    const cy = innerHeight * (0.56 + cV * 0.2);
    const sx = cr.left + w / 2, sy = top + h / 2;
    const x = (cx - sx) * t, y = (cy - sy) * t, e = 1 + (sc - 1) * t;
    const op = 1 + ((0.42 - cV * 0.04) * Math.min(1, Math.abs(ladoX) * 1.4) - 1) * t;
    lienzo.style.transform = "translate(" + x.toFixed(1) + "px, " + y.toFixed(1) + "px) scale(" + e.toFixed(4) + ")";
    lienzo.style.opacity = op.toFixed(3);
    return true;
  };

  let zLejos = 7;
  const Z_CERCA = 1.72;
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
      if (!visible && !viaja) return;
      mx = lim(e.clientX / innerWidth * 2 - 1, -1, 1);
      my = lim(e.clientY / innerHeight * 2 - 1, -1, 1);
      pedir();
    }, { passive: true });
  }

  let dragX = 0, dragY = 0, velX = 0, velY = 0, arrastra = false, px = 0, py = 0, pt = 0;
  lienzo.addEventListener("pointerdown", e => {
    if (e.button !== 0) return;
    arrastra = true; px = e.clientX; py = e.clientY; pt = performance.now(); velX = velY = 0;
    lienzo.setPointerCapture(e.pointerId);
    lienzo.classList.add("arrastra");
    pedir();
  });
  lienzo.addEventListener("pointermove", e => {
    if (!arrastra) return;
    const ahora = performance.now(), dtp = Math.max(8, ahora - pt);
    const dx = (e.clientX - px) * 0.0062, dy = (e.clientY - py) * 0.0045;
    dragX += dx;
    dragY = lim(dragY + dy, -0.7, 0.7);
    velX = dx / dtp * 16; velY = dy / dtp * 16;
    px = e.clientX; py = e.clientY; pt = ahora;
    pedir();
  });
  const soltar = e => {
    if (!arrastra) return;
    arrastra = false;
    lienzo.classList.remove("arrastra");
    if (performance.now() - pt > 90) velX = velY = 0;
    try { lienzo.releasePointerCapture(e.pointerId); } catch (x) {}
    pedir();
  };
  lienzo.addEventListener("pointerup", soltar);
  lienzo.addEventListener("pointercancel", soltar);

  let pedido = false;
  const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(cuadro); } };
  addEventListener("scroll", pedir, { passive: true });

  function cuadro(t) {
    pedido = false;
    const dt = previo ? Math.min(64, t - previo) : 16;
    const enViaje = viajar(dt);
    if (!visible && !enViaje) { previo = 0; return; }
    if (!inicio) inicio = t;
    previo = t;
    const meta = progreso() * (N - 1);
    actual = QUIETO ? 0 : actual + (meta - actual) * (1 - Math.exp(-dt / 340));
    const f = actual;
    const cerca = QUIETO ? 0 : suave(0.15, 0.95, f) * (1 - suave(N - 1.95, N - 1.15, f));

    if (!QUIETO) {
      giro = giroCorto(giro + dt * 0.00011 * (1 - cerca) * (1 - cV));
      giro -= giroCorto(giro) * Math.min(1, dt / 260) * Math.max(cerca, cV * 0.4);
      const k = 1 - Math.exp(-dt / 420);
      rx += (my * 0.07 - rx) * k;
      ry += (mx * 0.11 - ry) * k;
    }

    if (!arrastra) {
      const fr = Math.exp(-dt / 380);
      dragX += velX * (dt / 16); dragY = lim(dragY + velY * (dt / 16), -0.7, 0.7);
      velX *= fr; velY *= fr;
      dragY *= Math.exp(-dt / 1400);
      if (cerca > 0.02 || cV > 0.02) dragX = giroCorto(dragX) * Math.exp(-dt / 500 * Math.max(cerca, cV));
    }
    camara.position.z = zLejos + (Z_CERCA - zLejos) * cerca;
    const llega = QUIETO ? 1 : salida((t - inicio) / 1600);
    conjunto.rotation.set(rx, ry + (1 - llega) * 0.9, 0);
    conjunto.scale.setScalar(0.9 + 0.1 * llega);
    const az = -1.05 + f * 0.32 - cV * 0.6, el = 0.3;
    sol.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    luz.position.copy(sol).multiplyScalar(6);
    noche.material.uniforms.apagar.value = llega;
    halo.material.uniforms.apagar.value = llega * (1 - cerca * 0.55);
    brillo.material.uniforms.apagar.value = llega;
    polvoMat.opacity = 0.55 * llega * (1 - cerca);
    polvo.visible = polvoMat.opacity > 0.01;
    polvo.rotation.y = (QUIETO ? 0 : t * 0.000025) + f * 0.12;
    esfera.rotation.y = frenteR + (frenteC - frenteR) * cerca + giro + Math.sin(f * 1.3) * 0.05 * cerca + dragX;
    inclinacion.rotation.x = 0.18 * (1 - cerca) + latC * cerca + dragY;
    inclinacion.rotation.z = -0.41 * (1 - cerca);
    pin.scale.setScalar((1 - cerca * 0.84) * (1 + cV * 0.4));
    luzRet.material.opacity = llega * (0.8 + 0.2 * Math.sin(t * 0.0021));
    const px = (camara.position.z - 1) * 2 * Math.tan(camara.fov * Math.PI / 360) / Math.max(1, lienzo.clientHeight);
    luzRet.scale.setScalar(px * (26 + cV * 14));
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

    chispaMat.opacity = 0.95;
    tandas.forEach((lista, b) => {
      const pr = QUIETO ? 1 : suave(b + 0.35, b + 1, f);
      lista.forEach((r, i) => {
        const pi = QUIETO ? 1 : lim(pr * 1.25 - i * 0.06, 0, 1);
        r.geo.setDrawRange(0, Math.floor(r.total * pi / 3) * 3);
        r.punto.scale.setScalar(Math.max(0.001, suave(0.85, 1, pi)) * Math.min(1, px * 4 / 0.0068));
        const lista2 = pi >= 1 && !QUIETO;
        r.chispa.visible = lista2;
        if (lista2) { r.chispa.position.copy(r.curva.getPoint(((t * 0.00042) + i * 0.19 + b * 0.07) % 1)); r.chispa.scale.setScalar(Math.min(1, px * 5 / 0.017)); }
        const ola = QUIETO ? 0 : ((t * 0.0005) + i * 0.23) % 1;
        r.aroDest.scale.setScalar((1 + ola * 2.2) * Math.min(1, px * 9 / 0.021));
        r.aroDest.material.opacity = pi >= 1 ? (1 - ola) * 0.7 : 0;
        r.luzC.material.opacity = suave(0.7, 1, pi) * (QUIETO ? 0.9 : 0.72 + 0.28 * Math.sin(t * 0.0024 + i * 1.7 + b * 2.3));
        r.luzC.scale.setScalar(px * 15);
      });
    });

    const pulso = QUIETO ? 0.5 : (t * 0.0006) % 1;
    onda.scale.setScalar(1 + pulso * 1.6);
    ondaMat.opacity = (1 - pulso) * 0.85;

    renderer.render(escena, camara);
    seccion.classList.add("listo");
    const cw = lienzo.clientWidth, ch = lienzo.clientHeight;
    nombres.forEach(o => {
      const act = viaja ? 0 : QUIETO ? (o.k === 0 ? 1 : 0) : 1 - suave(0.28, 0.6, Math.abs(f - o.k));
      let op = 0;
      if (act > 0.01) {
        vW.copy(o.pos).applyMatrix4(esfera.matrixWorld);
        vC.copy(camara.position).sub(vW).normalize();
        op = act * llega * suave(0.12, 0.4, vW.clone().normalize().dot(vC));
        if (op > 0.01) {
          vW.project(camara);
          o.e.style.transform = "translate(" + ((vW.x + 1) / 2 * cw).toFixed(1) + "px, " + ((1 - vW.y) / 2 * ch).toFixed(1) + "px)";
        }
      }
      if (Math.abs(op - o.op) > 0.004) { o.e.style.opacity = op.toFixed(3); o.op = op; }
    });
    const quieto = Math.abs(meta - actual) < 0.001 && Math.abs(mx * 0.11 - ry) < 0.0005 && Math.abs(my * 0.07 - rx) < 0.0005 && t - inicio > 1300;
    if (!QUIETO || !quieto || arrastra || Math.abs(velX) + Math.abs(velY) > 0.0002) pedir();
  }
  pedir();
}

if (seccion && lienzo) {
  if (!webgl()) seccion.classList.add("sin-3d");
  else {
    let arrancado = false;
    const arrancar = () => {
      if (arrancado) return;
      arrancado = true;
      io.disconnect();
      removeEventListener("scroll", pasado);
      iniciar().catch(() => seccion.classList.add("sin-3d"));
    };
    const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) arrancar(); }, { rootMargin: "600px 0px" });
    const pasado = () => { if (seccion.getBoundingClientRect().bottom < innerHeight) arrancar(); };
    io.observe(seccion);
    addEventListener("scroll", pasado, { passive: true });
    pasado();
  }
}
