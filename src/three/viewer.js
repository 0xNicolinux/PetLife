// Visualizador 3D: cena, câmera, rótulos de medida, vista explodida e toque nas peças.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildStation } from './model.js';
import { esc, nf, $ } from '../page/format.js';

const HOME = { p: new THREE.Vector3(0.7, 1.3, 4.5), t: new THREE.Vector3(0.12, 0.5, 0.0) };

/** Rótulos: [âncora em model.anchors, texto, lado ('l' = à esquerda da estação), destaque]. */
const labelsFor = (K) => [
  ['agua', 'Boca da água', 'l', false],
  ['boca', 'Boca da ração', '', false],
  ['tampa', 'Abasteça por trás: tampa com dobradiça', '', true, 'Abasteça por trás'],
  ['divisoria', 'Divisória: abrigo de um lado, comida do outro', '', false],
  ['porta', 'Porta 30 × 40 cm', 'l', false],
  ['piso', 'Piso a 28 cm do chão', 'l', false],
  ['beiral', `Telhado cai ${nf(K.roofDeg)}° para o fundo, beiral de ${nf(K.eave.front * 100)} cm`, 'l', false, `Beiral de ${nf(K.eave.front * 100)} cm`],
  ['placa', 'Placa do cuidador', 'l', false],
]

export function initViewer(stage, K) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { renderer = null; }
  if (!renderer) { $('#nogl').hidden = false; return null; }

  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  stage.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, 0.05, 50);
  const S = buildStation();
  scene.add(S.root);
  // luz: reflexo de ambiente suave (PVC e telha), sol quente de um lado e chão de asfalto que recebe a sombra
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.5; pm.dispose();
  scene.add(new THREE.HemisphereLight(0xdfe6ee, 0x3a3630, 0.7));
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.6);
  sun.position.set(2.8, 4.2, 3.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4, near: 0.5, far: 12 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.01; scene.add(sun);
  const fade = document.createElement('canvas'); fade.width = fade.height = 128;
  { const c = fade.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(0.55, '#fff'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }
  const ground = new THREE.Mesh(new THREE.CircleGeometry(3.2, 72), new THREE.MeshStandardMaterial({ color: 0x2b2e32, roughness: 1, metalness: 0, transparent: true, alphaMap: new THREE.CanvasTexture(fade) }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.002; ground.receiveShadow = true; scene.add(ground);
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.5 }));
  shade.rotation.x = -Math.PI / 2; shade.receiveShadow = true; scene.add(shade);

  const ctl = new OrbitControls(cam, renderer.domElement);
  Object.assign(ctl, { enableDamping: true, minDistance: 1.8, maxDistance: 8, maxPolarAngle: Math.PI * 0.49, enablePan: false });
  const home = () => {
    const asp = stage.clientWidth / stage.clientHeight;
    cam.position.copy(HOME.p).sub(HOME.t).multiplyScalar(asp < 1.2 ? 1.45 / Math.sqrt(asp) : 1).add(HOME.t);
    ctl.target.copy(HOME.t); ctl.update();
  };
  const resize = () => { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  new ResizeObserver(resize).observe(stage); resize(); home();

  // ---------- rótulos ----------
  const labEl = $('#labels');
  labEl.innerHTML = labelsFor(K).map(([k, t, side, hot, short]) => `<span data-k="${k}" class="${side}${hot ? ' fill' : ''}"><b>${esc(t)}</b>${short ? `<i>${esc(short)}</i>` : ''}</span>`).join('');
  const labs = [...labEl.children];
  const byId = Object.fromEntries(S.parts.map((p) => [p.meta.id, p]));
  const tmp = new THREE.Vector3();
  let showDims = true, exploded = false, ex = 0;
  function placeLabels() {
    const w = stage.clientWidth, h = stage.clientHeight;
    for (const el of labs) {
      const [v, pid] = S.anchors[el.dataset.k];
      tmp.copy(v);
      const p = pid && byId[pid];
      if (p) tmp.add(p.mesh.position.clone().sub(p.base));
      tmp.project(cam);
      el.style.opacity = showDims && tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1.05 ? 1 : 0;
      let x = ((tmp.x + 1) / 2) * w; const ew = el.offsetWidth;
      x = el.classList.contains('l') ? Math.max(ew + 28, x) : Math.min(w - ew - 18, x);
      el.style.transform = `translate(${x}px, ${((1 - tmp.y) / 2) * h}px)`;
    }
  }

  // ---------- controles ----------
  const press = (el, on) => el.setAttribute('aria-pressed', String(on));
  $('#t-dim').addEventListener('click', (e) => { showDims = !showDims; press(e.currentTarget, showDims); });
  $('#t-exp').addEventListener('click', (e) => { exploded = !exploded; press(e.currentTarget, exploded); });
  $('#t-reset').addEventListener('click', () => { exploded = false; press($('#t-exp'), false); clearGlow(); home(); });

  // ---------- toque numa peça ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), card = $('#part');
  let down = null, sel = null;
  const clearSel = () => { if (sel) { sel.material = sel.userData.mat; sel = null; } };
  renderer.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const hit = ray.intersectObjects(S.parts.map((p) => p.mesh), false)[0];
    clearSel();
    if (!hit) { card.hidden = true; return; }
    sel = hit.object; sel.userData.mat = sel.material;
    const hl = (m) => { const c = m.clone(); c.emissive = new THREE.Color(0xffe600); c.emissiveIntensity = 0.35; return c; };
    sel.material = Array.isArray(sel.material) ? sel.material.map(hl) : hl(sel.material);
    const m = sel.userData.meta;
    card.innerHTML = `<p class="g">${esc(m.group)}</p><h3>${esc(m.name)}</h3><p>${esc(m.fn)}</p><button type="button">Fechar</button>`;
    card.hidden = false;
  });
  card.addEventListener('click', (e) => { if (e.target.closest('button')) { card.hidden = true; clearSel(); } });

  // ---------- laço ----------
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let t0 = performance.now(), idle = 0, fly = null;
  ctl.addEventListener('start', () => { idle = -1; fly = null; });
  renderer.setAnimationLoop((now) => {
    const dt = Math.min(0.05, (now - t0) / 1000); t0 = now;
    ex += ((exploded ? 1 : 0) - ex) * Math.min(1, dt * 6);
    for (const p of S.parts) p.mesh.position.copy(p.base).addScaledVector(S.explode[p.meta.group], ex);
    if (fly) {
      fly.k = Math.min(1, fly.k + dt / 0.7); const e = 1 - (1 - fly.k) ** 3;
      cam.position.lerpVectors(fly.p0, fly.p1, e); ctl.target.lerpVectors(fly.t0, fly.t1, e);
      if (fly.k === 1) fly = null;
    }
    if (!still && idle >= 0) { idle += dt; ctl.autoRotate = idle > 1.2; ctl.autoRotateSpeed = 0.6; } else ctl.autoRotate = false;
    ctl.update();
    renderer.render(scene, cam);
    placeLabels();
  });
  // ---------- destacar um conjunto de peças a partir do texto da página ----------
  const GROUPS = {
    casa: (id) => /^(frente|fundo|lado-esq|cortina|forro|divisoria)/.test(id),
    racao: (id) => id.startsWith('racao-'),
    agua: (id) => id.startsWith('agua-'),
    nicho: (id) => /^(verga|lado-dir|tampa|travessa|divisoria)/.test(id),
    telhado: (id) => /^(telha|terca|placa)/.test(id),
  };
  let glow = [];
  const clearGlow = () => { for (const m of glow) m.material = m.userData.matGlow; glow = []; };
  function focus(key) {
    const pick = GROUPS[key]; if (!pick) return;
    clearSel(); clearGlow(); card.hidden = true;
    const box3 = new THREE.Box3();
    for (const p of S.parts) if (pick(p.meta.id)) {
      box3.expandByObject(p.mesh);
      p.mesh.userData.matGlow = p.mesh.material;
      const hl = (m) => { const c = m.clone(); c.emissive = new THREE.Color(0xffe600); c.emissiveIntensity = 0.45; return c; };
      p.mesh.material = Array.isArray(p.mesh.material) ? p.mesh.material.map(hl) : hl(p.mesh.material);
      glow.push(p.mesh);
    }
    const c = box3.getCenter(new THREE.Vector3());
    const r = box3.getSize(new THREE.Vector3()).length();
    const dir = cam.position.clone().sub(ctl.target).normalize();
    const p1 = c.clone().addScaledVector(dir, Math.max(1.1, r * 1.6));
    idle = -1;
    if (still) { cam.position.copy(p1); ctl.target.copy(c); ctl.update(); }
    else fly = { k: 0, p0: cam.position.clone(), p1, t0: ctl.target.clone(), t1: c };
    clearTimeout(focus.t); focus.t = setTimeout(clearGlow, 5000);
  }
  return { scene, camera: cam, station: S, focus };
}
