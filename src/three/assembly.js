// Montagem em 3D: as peças de cada passo descem até o lugar, uma depois da outra, de baixo para cima.
// Os passos vêm de STEPS no modelo; cada peça diz em qual entra (meta.step).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildStation, STEPS } from './model.js';
import { darkStage } from './lights.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
/** Câmera de cada passo: centro, raio do que precisa caber e direção. Sem telhado, os passos de dentro são vistos de cima. */
const VIEWS = [
  { c: [0, 0.12, 0.05], r: 0.95, d: [0.5, 0.62, 0.72] },
  { c: [0, 0.2, 0.05], r: 0.95, d: [0.5, 0.55, 0.75] },
  { c: [0, 0.6, 0], r: 1.12, d: [0.45, 0.45, 0.8] },
  { c: [0.05, 0.45, 0.05], r: 0.95, d: [0.25, 0.9, 0.45] },
  { c: [0.1, 0.32, 0.65], r: 1.3, d: [0.6, 0.42, 0.72] },
  { c: [0.35, 0.42, -0.95], r: 0.8, d: [0.85, 0.5, -0.45] },
  { c: [0.38, 0.42, -0.9], r: 0.72, d: [1.0, 0.45, 0.18] },
  { c: [0, 0.72, 0.1], r: 1.35, d: [0.42, 0.5, 0.78] },
  { c: [0.05, 0.5, 0.1], r: 1.5, d: [0.75, 0.42, 0.55] },
];

export function initAssembly(host) {
  const st = darkStage(host);
  if (!st) return null;
  const { renderer, scene, cam } = st;
  const S = buildStation(); scene.add(S.root);
  if (document.fonts) document.fonts.ready.then(() => S.refreshSign());
  const ctl = new OrbitControls(cam, renderer.domElement);
  Object.assign(ctl, { enableDamping: true, dampingFactor: 0.08, enableZoom: false, enablePan: false, maxPolarAngle: Math.PI * 0.49, minPolarAngle: 0.2 });
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const byStep = STEPS.map((_, i) => S.parts.filter((p) => p.meta.step === i).sort((a, b) => a.base.y - b.base.y || a.base.x - b.base.x));

  let cur = -1, t0 = 0, fly = null;
  const place = (i) => {
    const v = VIEWS[i], vf = (cam.fov * Math.PI) / 180, hf = 2 * Math.atan(Math.tan(vf / 2) * cam.aspect);
    const dist = (v.r * 1.05) / Math.sin(Math.min(vf, hf) / 2), t = V(...v.c);
    return { p: t.clone().add(V(...v.d).normalize().multiplyScalar(dist)), t };
  };
  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    if (cur >= 0 && !fly) { const g = place(cur); cam.position.copy(g.p); ctl.target.copy(g.t); ctl.update(); }
  };
  new ResizeObserver(resize).observe(host);
  ctl.addEventListener('start', () => { fly = null; });

  // brilho amarelo nas peças do passo, depois que elas assentam
  const GLOW = new THREE.MeshBasicMaterial({ color: 0xffd100, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  let glow = [];
  const clearGlow = () => { for (const [o, ov] of glow) o.remove(ov); glow = []; };
  const addGlow = (i) => {
    clearGlow();
    for (const p of byStep[i]) p.mesh.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.userData.ov) return;
      const ov = new THREE.Mesh(o.geometry, GLOW); ov.userData.ov = true; ov.renderOrder = 2; o.add(ov); glow.push([o, ov]);
    });
  };

  const DROP = 0.45, DUR = 0.55;
  // a tampa e os tubos são montados fora, atrás da estação, e só entram no último passo
  const OUT = V(0, 0.03, -0.62), LAST = STEPS.length - 1, LID_FROM = STEPS.indexOf('tampa');
  const restOf = (p, i) => (p.meta.lid && i >= LID_FROM && i < LAST ? p.base.clone().add(OUT) : p.base.clone());
  const delayOf = (i) => Math.min(0.07, 1.4 / Math.max(1, byStep[i].length));
  const landedAt = (i) => (byStep[i].length - 1) * delayOf(i) + DUR;

  /** Mostra os passos até i; o passo i entra animado quando se avança um passo só. */
  function go(i, animate = true) {
    i = Math.max(0, Math.min(STEPS.length - 1, i));
    const forward = animate && !still && i === cur + 1;
    cur = i; t0 = performance.now() / 1000;
    for (const p of S.parts) {
      p.mesh.visible = p.meta.step <= i; p.mesh.position.copy(restOf(p, i));
      if (forward && p.meta.step === i) p.mesh.position.y += DROP;
      if (forward && i === LAST && p.meta.lid) p.mesh.position.add(OUT);
    }
    moving = forward && i === LAST ? S.parts.filter((p) => p.meta.lid) : [];
    GLOW.opacity = 0; addGlow(i);
    if (!forward) GLOW.opacity = still ? 0 : 0.35;
    animating = forward;
    const g = place(i);
    if (still || fly === undefined) { cam.position.copy(g.p); ctl.target.copy(g.t); ctl.update(); fly = null; } else fly = g;
  }
  let animating = false, moving = [];

  let on = true; new IntersectionObserver((es) => { on = es[es.length - 1].isIntersecting; }).observe(host);
  let last = performance.now();
  renderer.setAnimationLoop((nowMs) => {
    const dt = Math.min(0.1, (nowMs - last) / 1000); last = nowMs;
    if (!on || cur < 0) return;
    const now = nowMs / 1000, el = now - t0;
    if (animating) {
      const d = delayOf(cur);
      byStep[cur].forEach((p, k) => {
        const u = Math.min(1, Math.max(0, (el - k * d) / DUR)), e = 1 - (1 - u) ** 3;
        p.mesh.position.y = p.base.y + DROP * (1 - e);
      });
      moving.forEach((p) => { const u = Math.min(1, Math.max(0, el / 1.4)), e = u * u * (3 - 2 * u); p.mesh.position.copy(p.base).addScaledVector(OUT, 1 - e); });
      if (el > Math.max(landedAt(cur), moving.length ? 1.4 : 0)) { animating = false; t0 = now; GLOW.opacity = 0.5; }
    } else if (GLOW.opacity > 0) { GLOW.opacity = Math.max(0, GLOW.opacity - dt * 0.45); if (GLOW.opacity === 0) clearGlow(); }
    if (fly) {
      const k = 1 - Math.exp(-dt * 3.5);
      cam.position.lerp(fly.p, k); ctl.target.lerp(fly.t, k);
      if (cam.position.distanceTo(fly.p) < 0.004) fly = null;
    }
    ctl.update();
    renderer.render(scene, cam);
  });
  resize(); fly = undefined; go(0, false);
  return { go, get step() { return cur; }, get busy() { return animating; } };
}
