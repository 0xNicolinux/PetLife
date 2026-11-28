// Modelos 3D das outras ideias estudadas (seção "Outras ideias"): módulos separados (v0.2) e alimentador eletrônico (v0.2 e v0.3).
// São esquemas: só as medidas que os documentos do projeto trazem são exatas (marcadas com "doc" nos comentários).
// As proporções das demais peças são aproximadas e a página diz isso.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { materials, buildStation } from './model.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

/** Ferramentas de desenho: caixa com y = base, cilindro com y = base, e uma pilha de peças que vira um grupo. */
function kit(M) {
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o });
  const C = {
    plastic: std(0xe9ecef, { roughness: 0.45 }), plasticBlue: std(0x2f6fbf, { roughness: 0.45 }), plasticTrans: new THREE.MeshPhysicalMaterial({ color: 0xcfe6ff, roughness: 0.1, transparent: true, opacity: 0.45 }),
    black: std(0x1d1f22, { roughness: 0.6 }), green: std(0x1f7a4d, { roughness: 0.5 }), solar: std(0x1b2a4a, { roughness: 0.3, metalness: 0.4 }),
    red: std(0xc43c2b, { roughness: 0.5 }), yellow: std(0xffd100, { roughness: 0.5 }), mesh: std(0x6c7075, { roughness: 0.6, side: THREE.DoubleSide, transparent: true, opacity: 0.8 }),
  };
  const g = new THREE.Group();
  const box = (w, h, d, mat, x, y, z, r = 0.003, parent = g) => {
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4)), mat); m.position.set(x, y + h / 2, z); parent.add(m); return m;
  };
  const cyl = (r, h, mat, x, y, z, open = false, parent = g) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 40, 1, open), mat); m.position.set(x, y + h / 2, z); parent.add(m); return m;
  };
  return { C, g, box, cyl, M };
}

const pal = (M, i) => M.pallet[i % M.pallet.length];
const lum = (M, i) => M.lumber[i % M.lumber.length];

/** Palete simples: 7 tábuas em cima, 3 travessas e 3 tábuas embaixo. */
function pallet(k, x, y, z) {
  const { box, M } = k;
  for (let i = 0; i < 3; i++) box(1.2, 0.02, 0.1, pal(M, i), x, y, z - 0.45 + i * 0.45);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) box(0.1, 0.08, 0.1, pal(M, i + j), x - 0.55 + j * 0.55, y + 0.02, z - 0.45 + i * 0.45);
  for (let i = 0; i < 3; i++) box(1.2, 0.022, 0.1, pal(M, i + 2), x, y + 0.1, z - 0.45 + i * 0.45);
  for (let i = 0; i < 7; i++) box(0.105, 0.022, 1.0, pal(M, i), x - 0.55 + i * (1.1 / 6), y + 0.122, z);
}

/** Módulo 1: palete sobre 4 blocos em pé (piso a 33 cm, doc), paredes de tábuas em escama, forro e telha 1,22 × 1,10 m sobre calços de 10 cm (doc). */
function shelter(k, cx) {
  const { box, cyl, M, C } = k;
  const BH = 0.19;                                           // bloco em pé: 14 × 19 × 39 cm, 19 cm de altura (piso = 19 + 14,4 ≈ 33 cm)
  for (const dx of [-0.55, 0.55]) for (const dz of [-0.3, 0.3]) box(0.14, BH, 0.39, M.concrete, cx + dx, 0, dz, 0.004);
  const y0 = BH; pallet(k, cx, y0, 0);
  const floor = y0 + 0.144, wallH = 0.75, rows = 8, bh = wallH / rows;   // altura das paredes: aproximada
  for (let i = 0; i < rows; i++) {
    const y = floor + i * bh, lap = i * 0.006;
    box(1.2, bh + 0.01, 0.018, M.boards[i % M.boards.length], cx, y, -0.5 + lap * 0.2, 0.002);   // fundo
    box(0.018, bh + 0.01, 1.0, M.boards[(i + 2) % M.boards.length], cx - 0.6, y, 0, 0.002);
    box(0.018, bh + 0.01, 1.0, M.boards[(i + 3) % M.boards.length], cx + 0.6, y, 0, 0.002);
    if (y + bh > floor + 0.10 && y < floor + 0.50) {          // porta: duas partes da frente em volta da abertura
      box(0.45, bh + 0.01, 0.018, M.boards[(i + 1) % M.boards.length], cx - 0.375, y, 0.5, 0.002);
      box(0.45, bh + 0.01, 0.018, M.boards[(i + 4) % M.boards.length], cx + 0.375, y, 0.5, 0.002);
    } else box(1.2, bh + 0.01, 0.018, M.boards[(i + 1) % M.boards.length], cx, y, 0.5, 0.002);
  }
  box(1.18, 0.02, 0.98, M.lumber[2], cx, floor + wallH, 0, 0.002);       // forro
  const tilt = (8 * Math.PI) / 180, roof = new THREE.Group();
  for (const dx of [-0.5, 0.5]) box(0.06, 0.10, 1.0, lum(M, 3), dx, 0, 0, 0.002, roof);   // calços de 10 cm
  const telha = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.018, 1.10), M.fibro); telha.position.y = 0.10 + 0.009; roof.add(telha);
  roof.position.set(cx, floor + wallH + 0.02, 0); roof.rotation.z = -tilt;                // cai para o módulo da água
  k.g.add(roof);
  return { x: cx, top: floor + wallH + 0.3 };
}

/** Módulo 2: telha própria de 1,34 m² (1,22 × 1,10, doc), calha de meia-cana com tela, cano de descarte de 100 mm × 40 cm com bola (doc),
 *  bombona de 50 L em cavalete de 28 cm (doc) e bebedouro de boia. */
function water(k, cx) {
  const { box, cyl, M, C } = k;
  const tilt = (10 * Math.PI) / 180, g = new THREE.Group(); g.position.set(cx, 0, 0); k.g.add(g);
  for (const dz of [-0.45, 0.45]) { box(0.05, 0.9, 0.05, lum(M, 1), -0.55, 0, dz, 0.002, g); box(0.05, 0.62, 0.05, lum(M, 2), 0.45, 0, dz, 0.002, g); }
  const roof = new THREE.Group(); roof.position.set(-0.05, 0.82, 0); roof.rotation.z = -tilt;
  const t = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.018, 1.10), M.fibro); roof.add(t); g.add(roof);
  const gx = -0.05 + 0.61 * Math.cos(tilt) + 0.01, gy = 0.82 - 0.61 * Math.sin(tilt) - 0.03;
  const calha = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.10, 24, 1, true, Math.PI / 2, Math.PI), M.pvc);   // meia-cana
  calha.rotation.x = Math.PI / 2; calha.position.set(gx, gy, 0); calha.rotation.z = Math.PI; g.add(calha);
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 1.1), C.mesh); tela.rotation.x = -Math.PI / 2; tela.position.set(gx, gy + 0.045, 0); g.add(tela);
  // descarte: cano de 100 mm × 40 cm na ponta da calha, com bola que sobe e fecha quando enche
  const dz = 0.55, dx = gx + 0.08;
  cyl(0.05, 0.40, M.pvc, dx, gy - 0.46, dz, true, g);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.035, 24, 16), C.yellow); ball.position.set(dx, gy - 0.40, dz); g.add(ball);
  // cavalete de 2 blocos deitados (28 cm, doc), bombona de 50 L e bebedouro de boia
  const bx = dx + 0.55;
  for (const z of [-0.12, 0.12]) { box(0.39, 0.14, 0.19, M.concrete, bx, 0, dz + z, 0.004, g); box(0.39, 0.14, 0.19, M.concrete, bx, 0.14, dz + z, 0.004, g); }
  const r = 0.20, h = 0.05 / (Math.PI * r * r);      // 50 L num cilindro de 40 cm de diâmetro: a medida da bombona é aproximada
  cyl(r, h, C.plasticBlue, bx, 0.28, dz, false, g);
  const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(bx + r, 0.34, dz), V(bx + 0.55, 0.3, dz), V(bx + 0.6, 0.08, dz - 0.2), V(bx + 0.55, 0.06, dz - 0.5)]), 24, 0.008, 8), C.black); g.add(hose);
  box(0.28, 0.07, 0.28, C.plastic, bx + 0.55, 0, dz - 0.62, 0.02, g);
  cyl(0.11, 0.04, M.water, bx + 0.55, 0.045, dz - 0.62, false, g);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), C.yellow); fl.position.set(bx + 0.55, 0.1, dz - 0.62); g.add(fl);
  return { x: cx + 0.65, top: 1.0, bombona: V(cx + bx, 0.28 + h + 0.05, dz), calha: V(cx + gx, gy + 0.1, 0), descarte: V(cx + dx, gy - 0.5, dz), boia: V(cx + bx + 0.55, 0.17, dz - 0.62) };
}

/** Módulo 3, nível A: balde de padaria de 20 L (doc) com saída embaixo e pote, por gravidade. */
function feederGravity(k, cx) {
  const { box, cyl, M, C } = k;
  const r = 0.15, h = 0.02 / (Math.PI * r * r);      // 20 L num cilindro de 30 cm de diâmetro: a medida do balde é aproximada
  for (const dz of [-0.14, 0.14]) box(0.05, 0.5, 0.05, lum(M, 2), cx - 0.18, 0, dz, 0.002);
  for (const dz of [-0.14, 0.14]) box(0.05, 0.5, 0.05, lum(M, 3), cx + 0.18, 0, dz, 0.002);
  box(0.46, 0.03, 0.40, lum(M, 4), cx, 0.5, 0, 0.002);
  cyl(r, h, C.plastic, cx, 0.53, 0);
  cyl(0.15, 0.015, C.plastic, cx, 0.53 + h, 0);
  cyl(0.03, 0.08, M.pvc, cx, 0.42, 0, true);
  box(0.30, 0.07, 0.30, C.plastic, cx, 0, 0.5, 0.02);
  cyl(0.13, 0.02, M.kibble, cx, 0.06, 0.5);
}

/** Ideia 2: três módulos independentes lado a lado. */
export function buildModulos() {
  const M = materials(), k = kit(M);
  const s = shelter(k, -1.6), w = water(k, -0.3);
  feederGravity(k, 2.45);
  const labels = [[V(s.x, 1.35, 0), '1 Abrigo'], [V(w.x, 1.05, 0), '2 Água da chuva'], [V(2.45, 0.95, 0), '3 Alimentador']];
  const bb = new THREE.Box3().setFromObject(k.g);
  return { root: k.g, labels, center: bb.getCenter(V(0, 0, 0)), radius: bb.getSize(V(0, 0, 0)).length() / 2 * 0.62 };
}

/** Ideia 3: alimentador com dosador (nível B, doc): balde de 20 L, disco dosador com servo, Arduino Nano e três sensores,
 *  painel solar de 20 W e bateria de 7 Ah. As caixas e o painel são ilustrativos. */
export function buildEletronica() {
  const M = materials(), k = kit(M), { box, cyl, C } = k;
  const r = 0.15, h = 0.02 / (Math.PI * r * r);
  for (const dz of [-0.16, 0.16]) for (const dx of [-0.2, 0.2]) box(0.05, 0.62, 0.05, lum(M, 2 + (dx > 0 ? 1 : 0)), dx, 0, dz, 0.002);
  box(0.5, 0.03, 0.44, lum(M, 4), 0, 0.62, 0, 0.002);
  cyl(r, h, C.plastic, 0, 0.65, 0); cyl(0.15, 0.015, C.plastic, 0, 0.65 + h, 0);
  cyl(0.1, 0.022, C.black, 0, 0.585, 0);                              // disco dosador sob o balde
  box(0.05, 0.04, 0.05, C.black, 0.12, 0.575, 0, 0.004);               // servo
  cyl(0.032, 0.14, M.pvc, 0.0, 0.43, 0.03, true);                      // bica
  box(0.30, 0.07, 0.30, C.plastic, 0, 0, 0.5 - 0.1, 0.02);            // pote
  cyl(0.12, 0.02, M.kibble, 0, 0.06, 0.4);
  // caixa estanque com o Arduino Nano (45 × 18 mm) e a bateria
  box(0.28, 0.2, 0.14, C.plastic, 0.5, 0.1, -0.05, 0.01);
  box(0.045, 0.018, 0.018, C.green, 0.47, 0.30, -0.05, 0.002);
  box(0.15, 0.09, 0.065, C.black, 0.52, 0.0, -0.05, 0.006).position.y += 0.0;
  // sensores sobre o pote: presença (PIR), distância (ultrassônico) e infravermelho
  box(0.5, 0.03, 0.03, lum(M, 3), 0, 0.5, 0.55, 0.002);
  for (const dx of [-0.22, 0.22]) box(0.04, 0.5, 0.04, lum(M, 2), dx, 0, 0.55, 0.002);
  const pir = new THREE.Mesh(new THREE.SphereGeometry(0.03, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), C.plastic); pir.position.set(-0.1, 0.5, 0.58); k.g.add(pir);
  box(0.045, 0.02, 0.012, C.solar, 0.03, 0.47, 0.58, 0.002);
  for (const dx of [0.012, 0.046]) { const e = cyl(0.008, 0.012, C.black, 0.03 - 0.012 + dx, 0.5, 0.592); e.rotation.x = Math.PI / 2; e.position.z = 0.592; }
  box(0.02, 0.02, 0.02, C.red, 0.13, 0.47, 0.58, 0.002);
  // painel de 20 W num poste, inclinado para o norte (11° em Aracaju); as medidas do painel são ilustrativas
  box(0.06, 0.9, 0.06, lum(M, 3), 0.95, 0, -0.35, 0.002);
  const panel = box(0.5, 0.025, 0.36, C.solar, 0.95, 0.9, -0.35, 0.004); panel.rotation.x = (11 * Math.PI) / 180; panel.position.y += 0.02;
  const wire = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0.95, 0.9, -0.35), V(0.95, 0.3, -0.3), V(0.75, 0.15, -0.1), V(0.64, 0.15, -0.05)]), 24, 0.006, 8), C.black); k.g.add(wire);
  const labels = [[V(0, 1.0, 0), 'Balde de 20 L'], [V(0.5, 0.32, -0.05), 'Arduino e bateria'], [V(0.95, 1.15, -0.35), 'Painel de 20 W'], [V(-0.1, 0.62, 0.58), 'Sensores']];
  const bb = new THREE.Box3().setFromObject(k.g);
  return { root: k.g, labels, center: bb.getCenter(V(0, 0, 0)), radius: bb.getSize(V(0, 0, 0)).length() / 2 * 0.72 };
}

/** Ideia 1: a mesma estação desta página. */
export function buildSimples() {
  const S = buildStation(); S.root.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(S.root);
  return { root: S.root, labels: [], center: bb.getCenter(V(0, 0, 0)), radius: bb.getSize(V(0, 0, 0)).length() / 2 * 0.66, refreshSign: S.refreshSign };
}

const BUILDERS = { simples: buildSimples, modulos: buildModulos, eletronica: buildEletronica };

/** Abre um visualizador pequeno dentro de `host`. Gira devagar até a pessoa mexer; para quando sai da tela. */
export function initIdeaViewer(host, key) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { host.dataset.nogl = '1'; return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.domElement.setAttribute('aria-hidden', 'true'); renderer.domElement.style.touchAction = 'pan-y';
  host.prepend(renderer.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 0.05, 60);
  const built = BUILDERS[key]();
  built.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  scene.add(built.root);
  if (built.refreshSign && document.fonts) document.fonts.ready.then(built.refreshSign);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.6; pm.dispose();
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcdd2d6, 0.9));
  const sun = new THREE.DirectionalLight(0xfff3e2, 2.2); sun.position.set(2.6, 4.6, 3.4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 14 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.012; scene.add(sun);
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.2 })); shade.rotation.x = -Math.PI / 2; shade.receiveShadow = true; scene.add(shade);

  const ctl = new OrbitControls(cam, renderer.domElement);
  Object.assign(ctl, { enableDamping: true, dampingFactor: 0.08, enableZoom: false, enablePan: false, maxPolarAngle: Math.PI * 0.49, minPolarAngle: 0.35 });
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  ctl.autoRotate = !still; ctl.autoRotateSpeed = 0.9;
  let held = false;
  ctl.addEventListener('start', () => { held = true; ctl.autoRotate = false; });
  const labEls = built.labels.map(([, t]) => { const el = document.createElement('span'); el.className = 'dim idea-lab'; el.textContent = t; host.append(el); return el; });
  const fit = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    const vf = (28 * Math.PI) / 180, hf = 2 * Math.atan(Math.tan(vf / 2) * cam.aspect), dist = (built.radius * 1.12) / Math.sin(Math.min(vf, hf) / 2);
    const dir = held ? cam.position.clone().sub(ctl.target).normalize() : V(0.5, 0.42, 0.85).normalize();
    ctl.target.copy(built.center); cam.position.copy(built.center).addScaledVector(dir, dist); ctl.update();
  };
  new ResizeObserver(fit).observe(host); fit();
  let on = true; new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(host);
  const tmp = V(0, 0, 0);
  renderer.setAnimationLoop(() => {
    if (!on) return;
    ctl.update();
    const w = host.clientWidth, h = host.clientHeight;
    built.labels.forEach(([p], i) => { tmp.copy(p).project(cam); labEls[i].style.transform = `translate(${((tmp.x + 1) / 2) * w}px, ${((1 - tmp.y) / 2) * h}px) translate(-50%, -50%)`; labEls[i].style.opacity = tmp.z < 1 ? 1 : 0; });
    renderer.render(scene, cam);
  });
}
