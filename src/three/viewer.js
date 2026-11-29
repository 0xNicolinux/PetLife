// Visualizador 3D: cena, câmera guiada pela página, vista "por dentro", medidas e rótulos.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildStation } from './model.js';
import { esc, $ } from '../page/format.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const VFOV = 28;

/** Pontos de vista: centro, raio do que cabe na tela e direção da câmera a partir do centro. */
const VIEWS = {
  inicio:    { c: [0.0, 0.55, 0.3], r: 1.62, d: [0.34, 0.4, 0.86] },
  base:      { c: [0.0, 0.3, 0.05], r: 1.2, d: [0.5, 0.26, 0.82] },
  acesso:    { c: [-0.05, 0.2, 0.7], r: 0.95, d: [0.42, 0.34, 0.9] },
  abrigo:    { c: [-0.4, 0.55, 0.02], r: 0.72, d: [-0.12, 1.0, 0.5] },
  divisoria: { c: [0.05, 0.6, 0.0], r: 0.95, d: [0.72, 0.5, 0.5] },
  comida:    { c: [0.4, 0.58, 0.0], r: 0.7, d: [0.22, 0.6, 0.78] },
  tubos:     { c: [0.38, 0.6, -0.04], r: 0.56, d: [0.12, 0.3, 0.95] },
  abastecer: { c: [0.3, 0.45, -0.7], r: 1.0, d: [1.0, 0.42, -0.32] },
  telhado:   { c: [0.0, 1.0, 0.0], r: 1.05, d: [0.38, 0.58, 0.72] },
};

export function initViewer(stage, chapters) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { renderer = null; }
  if (!renderer) { $('#nogl').hidden = false; return null; }

  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  stage.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(VFOV, 1, 0.05, 50);
  const S = buildStation();
  scene.add(S.root);
  if (document.fonts) document.fonts.ready.then(() => S.refreshSign());

  // luz para fundo escuro: reflexo de ambiente baixo, céu frio, chão quase preto e um sol de fim de tarde com sombra marcada
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.42; pm.dispose();
  scene.add(new THREE.HemisphereLight(0xdfe7f0, 0x262b2f, 0.75));
  const rim = new THREE.DirectionalLight(0x9fc4ff, 0.6); rim.position.set(-3, 2.5, -3); scene.add(rim);
  const sun = new THREE.DirectionalLight(0xffefd8, 2.6);
  sun.position.set(2.6, 4.6, 3.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4, near: 0.5, far: 12 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.012; sun.shadow.radius = 5; scene.add(sun);
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.45 }));
  shade.rotation.x = -Math.PI / 2; shade.receiveShadow = true; scene.add(shade);
  {   // sombra de contato: escurece o chão colado nos blocos e no palete
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 192;
    const c = cv.getContext('2d'); c.filter = 'blur(14px)'; c.fillStyle = '#000'; c.fillRect(56, 44, 144, 104);
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, opacity: 0.7, depthWrite: false }));
    blob.rotation.x = -Math.PI / 2; blob.position.set(0, 0.002, 0.02); scene.add(blob);
  }

  // ---------- câmera ----------
  const ctl = new OrbitControls(cam, renderer.domElement);
  Object.assign(ctl, { enableDamping: true, dampingFactor: 0.08, enableZoom: false, enablePan: false, maxPolarAngle: Math.PI * 0.49, minPolarAngle: 0.25 });
  renderer.domElement.style.touchAction = 'pan-y';   // arrastar na vertical rola a página; na horizontal gira o modelo
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let viewName = 'inicio', fly = null;
  const place = (name) => {
    const v = VIEWS[name] || VIEWS.inicio, asp = cam.aspect;
    const vf = (VFOV * Math.PI) / 180, hf = 2 * Math.atan(Math.tan(vf / 2) * asp);
    const dist = (v.r * 1.05) / Math.sin(Math.min(vf, hf) / 2);
    const t = V(...v.c);
    return { p: t.clone().add(V(...v.d).normalize().multiplyScalar(dist)), t };
  };
  const goTo = (name, instant) => {
    viewName = name; const g = place(name);
    if (instant || still) { cam.position.copy(g.p); ctl.target.copy(g.t); ctl.update(); fly = null; }
    else fly = g;
  };
  const resize = () => {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    if (!fly) goTo(viewName, true);
  };
  new ResizeObserver(resize).observe(stage); resize();
  ctl.addEventListener('start', () => { fly = null; });

  // ---------- estado da vista ----------
  const st = { inside: false, explode: false, dims: false, open: false };
  let openAmt = 0;
  let inside = 0, ex = 0;
  const press = (el, on) => el.setAttribute('aria-pressed', String(on));
  const tools = { inside: $('#t-in'), explode: $('#t-exp'), dims: $('#t-dim') };
  const set = (k, v) => { st[k] = v; press(tools[k], v); };
  for (const k of Object.keys(tools)) tools[k].addEventListener('click', () => set(k, !st[k]));

  // opacidade das peças que somem por dentro: telhado, frente e forro somem; o PVC fica transparente
  const setOpacity = (list, o, floor = 0) => {
    for (const m of list) {
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      for (const mt of mats) { mt.opacity = o; mt.transparent = o < 0.995; mt.depthWrite = o > 0.5; }
      m.visible = o > floor + 0.02;
    }
  };

  // ---------- cotas ----------
  const dimGroup = new THREE.Group(); dimGroup.visible = false; scene.add(dimGroup);
  const dimEls = [];
  {
    const pts = [], off = 0.14;
    for (const [a, b, , back] of S.dims) {
      pts.push(a, b, a, a.clone().addScaledVector(back, off * 0.8), b, b.clone().addScaledVector(back, off * 0.8));
    }
    dimGroup.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xcfd4d8 })));
    const lay = $('#callouts');
    for (const [a, b, text] of S.dims) {
      const el = document.createElement('span'); el.className = 'dim'; el.textContent = text; lay.appendChild(el);
      dimEls.push([el, a.clone().add(b).multiplyScalar(0.5)]);
    }
  }

  // ---------- rótulos do capítulo ----------
  const coEl = $('#callouts');
  let labs = [], activeId = 'inicio';
  const byId = Object.fromEntries(S.parts.map((p) => [p.meta.id, p]));
  const tmp = new THREE.Vector3();
  function showCallouts(list) {
    for (const el of labs) el.remove();
    labs = list.map(([k, text, side = 'r']) => {
      const el = document.createElement('span'); el.className = `co co-${side}`; el.dataset.k = k; el.dataset.side = side;
      el.innerHTML = `<i></i><b>${esc(text)}</b>`; coEl.appendChild(el); return el;
    });
  }
  function project(v, partId) {
    tmp.copy(v);
    const p = partId && byId[partId];
    if (p) tmp.add(p.mesh.position.clone().sub(p.base));
    tmp.project(cam); return tmp;
  }
  function placeOverlays() {
    const w = stage.clientWidth, h = stage.clientHeight;
    const taken = [];
    for (const el of labs) {
      const [v, pid] = S.anchors[el.dataset.k];
      const q = project(v, pid), on = q.z < 1 && Math.abs(q.x) < 1.02 && Math.abs(q.y) < 1.02;
      const x = ((q.x + 1) / 2) * w, y = ((1 - q.y) / 2) * h, lab = el.lastElementChild, lw = lab.offsetWidth;
      let side = el.dataset.side;
      if (side === 'r' && x + 20 + lw > w - 8) side = 'l'; else if (side === 'l' && x - 20 - lw < 8) side = 'r';
      el.className = `co co-${side}`;
      const bx = side === 'r' ? x : x - 20 - lw, box = [bx, y - 14, bx + lw + 20, y + 14];
      const clash = on && taken.some((b) => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1]);
      if (on && !clash) taken.push(box);
      el.style.opacity = on && !clash ? 1 : 0; el.style.transform = `translate(${x}px, ${y}px)`;
    }
    for (const [el, v] of dimEls) {
      const q = project(v, null), x = ((q.x + 1) / 2) * w, y = ((1 - q.y) / 2) * h;
      el.style.opacity = st.dims && q.z < 1 ? 1 : 0; el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    }
  }

  // ---------- brilho rápido nas peças do capítulo ----------
  const GLOW = new THREE.MeshBasicMaterial({ color: 0xffd100, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  let glow = [], glowStart = 0;
  const clearGlow = () => { for (const [o, ov] of glow) o.remove(ov); glow = []; GLOW.opacity = 0; };
  function flash(chap) {
    clearGlow();
    if (!chap || chap === 'inicio') return;
    for (const p of S.parts) if (p.meta.chap === chap) p.mesh.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.userData.ov) return;
      const ov = new THREE.Mesh(o.geometry, GLOW); ov.userData.ov = true; ov.raycast = () => {}; ov.renderOrder = 2;
      o.add(ov); glow.push([o, ov]);
    });
    glowStart = performance.now();
  }

  // ---------- capítulo ativo: câmera, vista e rótulos ----------
  function setChapter(id) {
    const ch = chapters.find((c) => c.id === id); if (!ch || id === activeId) return;
    activeId = id;
    const v = ch.view || {};
    set('inside', !!v.inside); set('explode', !!v.explode); set('dims', !!v.dims); st.open = !!v.open;
    goTo(v.cam || 'inicio', false);
    showCallouts(ch.callouts || []);
    flash(id);
  }
  showCallouts([]);

  // ---------- toque ou clique numa peça ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), card = $('#part');
  let down = null;
  const shown = (o) => { for (let n = o; n; n = n.parent) { if (n.visible === false) return false; if (n.isMesh && n.material && !Array.isArray(n.material) && n.material.opacity < 0.5) return false; } return true; };
  const partOf = (o) => { for (let n = o; n; n = n.parent) if (n.userData.meta) return n; return null; };
  renderer.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const hit = ray.intersectObjects(S.parts.map((p) => p.mesh), true).find((h) => shown(h.object));
    const root = hit && partOf(hit.object);
    if (!root) { card.hidden = true; return; }
    const m = root.userData.meta;
    card.innerHTML = `<p class="g">${esc(m.group)}</p><h3>${esc(m.name)}</h3><p>${esc(m.fn)}</p><button type="button">Fechar</button>`;
    card.hidden = false;
  });
  card.addEventListener('click', (e) => { if (e.target.closest('button')) card.hidden = true; });

  // ---------- laço de desenho ----------
  let t0 = performance.now(), onScreen = true;
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(stage);
  renderer.setAnimationLoop((now) => {
    const dt = Math.min(0.25, (now - t0) / 1000); t0 = now;
    if (!onScreen) return;
    inside += ((st.inside ? 1 : 0) - inside) * Math.min(1, dt * 7);
    ex += ((st.explode ? 1 : 0) - ex) * Math.min(1, dt * 6);
    if (Math.abs(inside - (st.inside ? 1 : 0)) < 0.004) inside = st.inside ? 1 : 0;
    setOpacity(S.fade.roof, 1 - inside); setOpacity(S.fade.front, 1 - inside); setOpacity(S.fade.forro, 1 - inside);
    setOpacity(S.fade.pvc, 1 - 0.8 * inside, -1);
    openAmt += ((st.open ? 1 : 0) - openAmt) * Math.min(1, dt * 2.2);
    if (Math.abs(openAmt - (st.open ? 1 : 0)) < 0.004) openAmt = st.open ? 1 : 0;
    // a tampa sobe 3 cm e depois recua, levando os dois tubos; as tramelas giram antes
    const ease = (x) => x * x * (3 - 2 * x), lift = 0.03 * ease(Math.min(1, openAmt * 2.5)), back = -0.62 * ease(Math.max(0, (openAmt - 0.4) / 0.6));
    for (const p of S.parts) {
      p.mesh.position.copy(p.base).addScaledVector(S.explode[p.meta.group], ex);
      if (p.meta.lid) { p.mesh.position.y += lift; p.mesh.position.z += back; }
      if (/^tramela/.test(p.meta.id)) p.mesh.rotation.z = (p.meta.id.endsWith('0') ? 1 : -1) * Math.min(1, openAmt * 3) * Math.PI / 2;
    }
    dimGroup.visible = st.dims;
    if (fly) {
      const k = 1 - Math.exp(-dt * 4.5);
      cam.position.lerp(fly.p, k); ctl.target.lerp(fly.t, k);
      if (cam.position.distanceTo(fly.p) < 0.004 && ctl.target.distanceTo(fly.t) < 0.004) fly = null;
    }
    if (glow.length) { const g = (now - glowStart) / 1300; GLOW.opacity = 0.5 * Math.max(0, 1 - g); if (g > 1) clearGlow(); }
    ctl.update();
    renderer.render(scene, cam);
    placeOverlays();
  });
  return { scene, camera: cam, station: S, setChapter, state: st };
}
