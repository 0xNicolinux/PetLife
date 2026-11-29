// Modelos 3D das outras ideias estudadas (seção "Outras ideias"): estação simples, módulos separados (v0.2) e alimentador eletrônico (v0.2 e v0.3).
// Um só visualizador troca de modelo pelas abas, em vez de um contexto WebGL por modelo.
// São esquemas: só as medidas que os documentos do projeto trazem são exatas; as demais proporções são aproximadas e a página diz isso.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { darkStage } from './lights.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { materials, buildStation } from './model.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

/** Ferramentas de desenho. `box` e `cyl` apoiam a peça em y (base); `pipe` liga dois pontos; `tube` segue uma curva. */
function kit(M) {
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o });
  const C = {
    plastic: std(0xe9ecef, { roughness: 0.45 }), plasticBlue: std(0x2f6fbf, { roughness: 0.45 }),
    black: std(0x1d1f22, { roughness: 0.6 }), green: std(0x1f7a4d, { roughness: 0.5 }), solar: std(0x1b2a4a, { roughness: 0.3, metalness: 0.4 }),
    red: std(0xc43c2b, { roughness: 0.5 }), yellow: std(0xffd100, { roughness: 0.5 }), mesh: std(0x6c7075, { roughness: 0.6, side: THREE.DoubleSide, transparent: true, opacity: 0.8 }),
    wire: std(0x2b2d31, { roughness: 0.8 }),
  };
  const g = new THREE.Group();
  const box = (w, h, d, mat, x, y, z, r = 0.003, parent = g) => {
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4)), mat); m.position.set(x, y + h / 2, z); parent.add(m); return m;
  };
  const cyl = (r, h, mat, x, y, z, open = false, parent = g) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 40, 1, open), mat); m.position.set(x, y + h / 2, z); parent.add(m); return m;
  };
  const pipe = (a, b, r, mat, open = true, parent = g) => {
    const len = a.distanceTo(b), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 32, 1, open), mat);
    m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); parent.add(m); return m;
  };
  const tube = (pts, r, mat, parent = g) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, r, 8), mat); parent.add(m); return m; };
  return { C, g, box, cyl, pipe, tube, M };
}

const pal = (M, i) => M.pallet[i % M.pallet.length];
const lum = (M, i) => M.lumber[i % M.lumber.length];

/** Palete: 3 tábuas embaixo, 9 calços, 3 travessas e 7 tábuas em cima (144 mm de altura). */
function pallet(k, x, y, z) {
  const { box, M } = k;
  for (let i = 0; i < 3; i++) box(1.2, 0.022, 0.1, pal(M, i), x, y, z - 0.45 + i * 0.45);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) box(0.1, 0.08, 0.1, pal(M, i + j), x - 0.55 + j * 0.55, y + 0.022, z - 0.45 + i * 0.45);
  for (let i = 0; i < 3; i++) box(1.2, 0.022, 0.1, pal(M, i + 2), x, y + 0.102, z - 0.45 + i * 0.45);
  for (let i = 0; i < 7; i++) box(0.105, 0.02, 1.0, pal(M, i), x - 0.55 + i * (1.1 / 6), y + 0.124, z);
}

/** Módulo 1: palete sobre 4 blocos em pé (piso a 33 cm, doc), paredes de tábuas, forro e telha de 1,22 × 1,10 m sobre calços de 10 cm (doc). */
function shelter(k, cx) {
  const { box, M } = k;
  const BH = 0.19;                                           // bloco em pé: 14 × 19 × 39 cm; 19 + 14,4 ≈ 33 cm de piso
  for (const dx of [-0.55, 0.55]) for (const dz of [-0.3, 0.3]) box(0.14, BH, 0.39, M.concrete, cx + dx, 0, dz, 0.004);
  pallet(k, cx, BH, 0);
  const floor = BH + 0.144, wallH = 0.75, rows = 8, bh = wallH / rows;   // altura das paredes: aproximada
  for (let i = 0; i < rows; i++) {
    const y = floor + i * bh;
    box(1.2, bh + 0.01, 0.018, M.boards[i % M.boards.length], cx, y, -0.5, 0.002);
    box(0.018, bh + 0.01, 1.0, M.boards[(i + 2) % M.boards.length], cx - 0.6, y, 0, 0.002);
    box(0.018, bh + 0.01, 1.0, M.boards[(i + 3) % M.boards.length], cx + 0.6, y, 0, 0.002);
    if (y + bh > floor + 0.10 && y < floor + 0.50) {          // porta: a frente se divide em volta da abertura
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
  return { top: V(cx, floor + wallH + 0.42, 0), piso: V(cx - 0.62, floor, 0.5), telha: V(cx, floor + wallH + 0.2, 0.55) };
}

/** Módulo 2: telha própria de 1,22 × 1,10 m (doc) caindo para uma calha com tela. A calha desce por um cano até um T:
 *  embaixo, o descarte de 100 mm × 40 cm (doc) enche primeiro com a água suja do telhado e a bola sobe e fecha;
 *  só então a água segue pelo braço do T até a bombona de 50 L, no cavalete de 28 cm (doc), que alimenta o bebedouro de boia. */
function water(k, cx) {
  const { box, cyl, pipe, M, C, tube } = k;
  const tilt = (10 * Math.PI) / 180, g = new THREE.Group(); g.position.set(cx, 0, 0); k.g.add(g);
  const roofY = 1.08, half = 0.61, lowX = half * Math.cos(tilt), lowY = roofY - half * Math.sin(tilt);
  for (const dz of [-0.45, 0.45]) {   // quatro postes até a face de baixo da telha
    box(0.05, roofY + half * 0.9 * Math.sin(tilt) - 0.01, 0.05, lum(M, 1), -half * 0.9, 0, dz, 0.002, g);
    box(0.05, roofY - half * 0.9 * Math.sin(tilt) - 0.01, 0.05, lum(M, 2), half * 0.9, 0, dz, 0.002, g);
  }
  const roof = new THREE.Group(); roof.position.set(0, roofY, 0); roof.rotation.z = -tilt;
  roof.add(new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.018, 1.10), M.fibro)); g.add(roof);
  // calha de meia-cana logo abaixo da borda baixa, com tela em cima
  const gx = lowX + 0.02, gy = lowY - 0.05, gz0 = -0.58, gz1 = 0.6;
  const calha = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, gz1 - gz0, 24, 1, true, Math.PI / 2, Math.PI), M.pvc);
  calha.rotation.x = Math.PI / 2; calha.rotation.z = Math.PI; calha.position.set(gx, gy, (gz0 + gz1) / 2); g.add(calha);
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(0.09, gz1 - gz0), C.mesh); tela.rotation.x = -Math.PI / 2; tela.position.set(gx, gy + 0.002, (gz0 + gz1) / 2); g.add(tela);
  // cano de descida até o T, descarte embaixo e braço até a bombona
  const yT = 0.82, dz = gz1 - 0.04;
  pipe(V(gx, gy - 0.03, dz), V(gx, yT, dz), 0.025, M.pvc, true, g);
  cyl(0.055, 0.12, M.pvc, gx, yT - 0.06, dz, false, g);                         // T
  cyl(0.05, 0.40, M.pvc, gx, yT - 0.46, dz, true, g);          // descarte de 100 mm × 40 cm
  cyl(0.055, 0.03, M.pvc, gx, yT - 0.49, dz, false, g);                          // tampão de baixo, com dreno
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.035, 24, 16), C.yellow); ball.position.set(gx, yT - 0.12, dz); g.add(ball);
  const bx = gx + 0.42, r = 0.20, h = 0.05 / (Math.PI * r * r);                   // 50 L num cilindro de 40 cm: medida da bombona aproximada
  pipe(V(gx + 0.05, yT, dz), V(bx, yT, dz), 0.025, M.pvc, true, g);
  pipe(V(bx, yT, dz), V(bx, 0.28 + h + 0.005, dz), 0.025, M.pvc, true, g);
  for (const z of [-0.11, 0.11]) { box(0.39, 0.14, 0.19, M.concrete, bx, 0, dz + z, 0.004, g); box(0.39, 0.14, 0.19, M.concrete, bx, 0.14, dz + z, 0.004, g); }
  cyl(r, h, C.plasticBlue, bx, 0.28, dz, false, g);
  cyl(0.06, 0.02, C.plasticBlue, bx, 0.28 + h, dz, false, g);
  // mangueira da bombona até o bebedouro de boia
  const wx = bx + 0.5, wz = dz - 0.55;
  tube([V(bx + r, 0.33, dz), V(bx + r + 0.12, 0.3, dz - 0.05), V(wx, 0.07, wz + 0.25), V(wx, 0.07, wz + 0.12)], 0.009, C.black, g);
  box(0.28, 0.08, 0.26, C.plastic, wx, 0, wz, 0.02, g);
  cyl(0.11, 0.05, M.water, wx, 0.025, wz, false, g);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.028, 16, 12), C.yellow); fl.position.set(wx + 0.05, 0.09, wz + 0.05); g.add(fl);
  return { top: V(cx, roofY + 0.25, 0), calha: V(cx + gx, gy + 0.03, -0.35), descarte: V(cx + gx, yT - 0.3, dz), bola: V(cx + gx, yT - 0.12, dz), bombona: V(cx + bx, 0.28 + h + 0.08, dz), cavalete: V(cx + bx, 0.2, dz + 0.2), boia: V(cx + wx, 0.14, wz) };
}

/** Alimentador por gravidade: balde de padaria de 20 L (doc) em cavalete, com saída embaixo e pote. */
function feederGravity(k, cx) {
  const { box, cyl, pipe, M, C } = k;
  const r = 0.15, h = 0.02 / (Math.PI * r * r);      // 20 L num cilindro de 30 cm de diâmetro: a medida do balde é aproximada
  for (const dz of [-0.14, 0.14]) { box(0.05, 0.5, 0.05, lum(M, 2), cx - 0.18, 0, dz, 0.002); box(0.05, 0.5, 0.05, lum(M, 3), cx + 0.18, 0, dz, 0.002); }
  box(0.46, 0.03, 0.40, lum(M, 4), cx, 0.5, 0, 0.002);
  cyl(r, h, C.plastic, cx, 0.53, 0); cyl(0.155, 0.015, C.plastic, cx, 0.53 + h, 0);
  pipe(V(cx, 0.55, 0), V(cx, 0.4, 0.17), 0.03, M.pvc);
  box(0.30, 0.07, 0.30, C.plastic, cx, 0, 0.27, 0.02);
  cyl(0.13, 0.02, M.kibble, cx, 0.06, 0.27);
  return { top: V(cx, 0.53 + h + 0.2, 0), pote: V(cx, 0.1, 0.5) };
}

/** Ideia 2: três módulos independentes lado a lado. */
export function buildModulos() {
  const M = materials(), k = kit(M);
  const s = shelter(k, -2.4), w = water(k, -0.85), f = feederGravity(k, 1.75);
  const labels = [
    [s.top, '1 Abrigo'], [s.piso, 'Piso a 33 cm'], [s.telha, 'Telha de 1,22 × 1,10 m'],
    [w.top, '2 Água da chuva'], [w.calha, 'Calha com tela'], [w.descarte, 'Descarte de 100 mm × 40 cm'], [w.bola, 'Bola fecha quando enche'], [w.bombona, 'Bombona de 50 L'], [w.cavalete, 'Cavalete de 28 cm'], [w.boia, 'Bebedouro de boia'],
    [f.top, '3 Alimentador por gravidade'], [f.pote, 'Balde de 20 L'],
  ];
  return { root: k.g, labels, dir: V(0.3, 0.42, 0.85), dirNarrow: V(0.9, 0.5, 0.45) };
}

/** Ideia 3: alimentador com dosador (nível B, doc): balde de 20 L, disco dosador com servo, Arduino Nano e três sensores,
 *  painel solar de 20 W e bateria de 7 Ah. As caixas, os sensores e o painel são ilustrativos. */
export function buildEletronica() {
  const M = materials(), k = kit(M), { box, cyl, pipe, tube, C } = k;
  const r = 0.15, h = 0.02 / (Math.PI * r * r);
  for (const dz of [-0.16, 0.16]) for (const dx of [-0.2, 0.2]) box(0.05, 0.62, 0.05, lum(M, 2 + (dx > 0 ? 1 : 0)), dx, 0, dz, 0.002);
  box(0.5, 0.03, 0.44, lum(M, 4), 0, 0.62, 0, 0.002);
  cyl(r, h, C.plastic, 0, 0.65, 0); cyl(0.158, 0.02, C.plastic, 0, 0.65 + h, 0);
  tube([V(-0.15, 0.65 + h - 0.03, 0), V(-0.1, 0.65 + h + 0.12, 0), V(0.1, 0.65 + h + 0.12, 0), V(0.15, 0.65 + h - 0.03, 0)], 0.004, C.black);
  for (const dz of [-0.16, 0.16]) box(0.4, 0.04, 0.03, lum(M, 5), 0, 0.2, dz, 0.002);
  cyl(0.1, 0.022, C.black, 0, 0.598, 0);                               // disco dosador sob o balde
  box(0.06, 0.045, 0.05, C.black, 0.13, 0.553, 0, 0.004);               // servo
  pipe(V(0, 0.59, 0.02), V(0, 0.15, 0.42), 0.032, M.pvc);              // bica inclinada até o pote
  box(0.30, 0.07, 0.30, C.plastic, 0, 0, 0.44, 0.02);                  // pote
  cyl(0.12, 0.02, M.kibble, 0, 0.06, 0.44);
  // sensores num poste ao lado do pote, voltados para ele: presença (PIR), distância (ultrassônico) e infravermelho
  box(0.04, 0.36, 0.04, lum(M, 3), -0.36, 0, 0.44, 0.002);
  const sens = box(0.12, 0.07, 0.045, C.plastic, -0.36, 0.34, 0.44, 0.006);
  const pir = new THREE.Mesh(new THREE.SphereGeometry(0.022, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), C.plastic); pir.rotation.z = -Math.PI / 2; pir.position.set(-0.36 + 0.06, 0.375, 0.44); k.g.add(pir);
  for (const dz of [-0.025, 0.025]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.014, 20), C.black); e.rotation.z = Math.PI / 2; e.position.set(-0.36 + 0.063, 0.345, 0.44 + dz); k.g.add(e); }
  box(0.016, 0.016, 0.016, C.red, -0.36 + 0.06, 0.322, 0.44, 0.002);
  // painel de 20 W num poste; a caixa estanque com o Arduino Nano e a bateria de 7 Ah fica no mesmo poste, longe da enxurrada
  const px = 0.95, pz = -0.25;
  box(0.06, 1.0, 0.06, lum(M, 3), px, 0, pz, 0.002);
  const panel = box(0.5, 0.025, 0.36, C.solar, px, 1.0, pz + 0.04, 0.004); panel.rotation.x = (15 * Math.PI) / 180;
  box(0.04, 0.05, 0.12, C.black, px, 0.98, pz + 0.02, 0.003);                       // suporte do painel
  const cx = px, cy = 0.5, cz = pz + 0.1;
  box(0.24, 0.2, 0.12, C.plastic, cx, cy, cz, 0.012);                                 // caixa estanque
  box(0.26, 0.012, 0.14, C.plastic, cx, cy + 0.2, cz, 0.004);                         // aba contra chuva
  box(0.12, 0.02, 0.006, C.green, cx - 0.04, cy + 0.12, cz + 0.061, 0.002);
  box(0.15, 0.095, 0.006, C.black, cx + 0.0, cy + 0.02, cz + 0.061, 0.002);
  // fios: painel → caixa pelo poste; da caixa, por um conduíte rente ao chão, até o servo e os sensores
  tube([V(px + 0.02, 0.98, pz + 0.04), V(px + 0.04, 0.8, pz + 0.04), V(cx + 0.05, cy + 0.2, cz)], 0.006, C.wire);
  pipe(V(cx - 0.05, cy, cz), V(cx - 0.05, 0.02, cz), 0.012, C.black);
  pipe(V(cx - 0.05, 0.02, cz), V(0.05, 0.02, cz), 0.012, C.black);
  tube([V(0.05, 0.02, cz), V(0.17, 0.02, 0.02), V(0.17, 0.3, 0.02), V(0.15, 0.55, 0.02)], 0.005, C.wire);
  tube([V(0.05, 0.02, cz), V(-0.1, 0.012, 0.3), V(-0.33, 0.012, 0.44), V(-0.34, 0.3, 0.44)], 0.005, C.wire);
  const labels = [
    [V(0, 1.05, 0), 'Balde de 20 L com tampa'], [V(0.13, 0.5, 0.05), 'Disco dosador e servo'], [V(0, 0.42, 0.3), 'Bica até o pote'],
    [V(-0.36, 0.45, 0.44), 'Sensores: presença, distância e infravermelho'],
    [V(cx, cy + 0.26, cz), 'Arduino Nano e bateria de 7 Ah em caixa estanque'], [V(px, 1.2, pz), 'Painel solar de 20 W'],
  ];
  return { root: k.g, labels, dir: V(0.35, 0.4, 0.85) };
}

/** Ideia 1: a mesma estação desta página. */
export function buildSimples() {
  const S = buildStation(); S.root.updateMatrixWorld(true);
  return { root: S.root, labels: [], dir: V(0.55, 0.42, 0.85), refreshSign: S.refreshSign };
}

const BUILDERS = { simples: buildSimples, modulos: buildModulos, eletronica: buildEletronica };

/** Distância da câmera em que a caixa inteira cabe na tela, com margem (busca por bissecção). */
function fitDistance(box, cam, center, dir, margin = 0.9) {
  const pts = []; for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) pts.push(V(x, y, z));
  const fits = (d) => {
    cam.position.copy(center).addScaledVector(dir, d); cam.lookAt(center); cam.updateMatrixWorld(true);
    return pts.every((p) => { const q = p.clone().project(cam); return Math.abs(q.x) <= margin && Math.abs(q.y) <= margin && q.z < 1; });
  };
  let lo = 0.3, hi = 60; for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (fits(mid)) hi = mid; else lo = mid; }
  return hi;
}

/** Abre um só visualizador em `host` e devolve `show(chave)`. Gira devagar até a pessoa mexer; para quando sai da tela. */
export function initIdeaViewer(host) {
  const st = darkStage(host, { half: 6 });
  if (!st) { host.dataset.nogl = '1'; return { show() {} }; }
  const { renderer, scene, cam } = st;

  const ctl = new OrbitControls(cam, renderer.domElement);
  Object.assign(ctl, { enableDamping: true, dampingFactor: 0.08, enableZoom: false, enablePan: false, maxPolarAngle: Math.PI * 0.49, minPolarAngle: 0.35 });
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  ctl.autoRotate = !still; ctl.autoRotateSpeed = 0.8;
  let held = false;
  ctl.addEventListener('start', () => { held = true; ctl.autoRotate = false; });

  const cache = {}; let cur = null, labEls = [];
  const fit = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h || !cur) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    const box = new THREE.Box3().setFromObject(cur.root), center = box.getCenter(V(0, 0, 0));
    const base = w / h < 1.1 && cur.dirNarrow ? cur.dirNarrow : cur.dir;   // em tela vertical, uma vista mais diagonal deixa a fileira maior
    const dir = held ? cam.position.clone().sub(ctl.target).normalize() : base.clone().normalize();
    const d = fitDistance(box, cam, center, dir, cur.labels.length ? 0.9 : 0.92);
    ctl.target.copy(center); cam.position.copy(center).addScaledVector(dir, d); ctl.update();
  };
  new ResizeObserver(fit).observe(host);
  let on = true; new IntersectionObserver((es) => { on = es[es.length - 1].isIntersecting; }).observe(host);   // vale a entrada mais recente da fila

  /** Troca o modelo mostrado; o primeiro desenho de cada um acontece na primeira vez que é pedido. */
  function show(key) {
    if (!BUILDERS[key]) return;
    if (cur) scene.remove(cur.root);
    labEls.forEach((el) => el.remove()); labEls = [];
    if (!cache[key]) {
      const b = BUILDERS[key](); b.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      if (b.refreshSign && document.fonts) document.fonts.ready.then(b.refreshSign);
      cache[key] = b;
    }
    cur = cache[key]; scene.add(cur.root);
    labEls = cur.labels.map(([, t]) => { const el = document.createElement('span'); el.className = 'dim idea-lab'; el.textContent = t; host.append(el); return el; });
    held = false; ctl.autoRotate = !still; fit();
  }

  const tmp = V(0, 0, 0);
  renderer.setAnimationLoop(() => {
    if (!on || !cur) return;
    ctl.update();
    const w = host.clientWidth, h = host.clientHeight, placed = [];
    cur.labels.forEach(([p], i) => {
      const el = labEls[i]; tmp.copy(p).project(cam);
      const lw = el.offsetWidth, lh = el.offsetHeight;
      const x = Math.min(Math.max(((tmp.x + 1) / 2) * w, lw / 2 + 6), w - lw / 2 - 6), y = Math.min(Math.max(((1 - tmp.y) / 2) * h, lh / 2 + 6), h - lh / 2 - 6);
      const r = { x0: x - lw / 2, x1: x + lw / 2, y0: y - lh / 2, y1: y + lh / 2 };
      const clash = placed.some((q) => r.x0 < q.x1 + 4 && r.x1 > q.x0 - 4 && r.y0 < q.y1 + 2 && r.y1 > q.y0 - 2);   // rótulo que bate noutro some, em vez de empilhar
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`; el.style.opacity = tmp.z < 1 && !clash ? 1 : 0;
      if (!clash && tmp.z < 1) placed.push(r);
    });
    renderer.render(scene, cam);
  });
  return { show };
}
