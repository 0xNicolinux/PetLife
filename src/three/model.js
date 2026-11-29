// Modelo 3D da estação PetLife, construído só a partir de engineering.js.
// Cada peça declara em que está apoiada (on), para os testes conferirem que nada flutua.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { D, FLOOR, PF, RAMP, TAN, TZ, H_BACK, roofY, DIV_X0, DIV_X1, ROOF_Z, PITCH, TOP_Z, TUBE_Z, YH, WATER_Y, SCOOP_DEG, ASSUME } from '../data/engineering.js';

const BROWSER = typeof document !== 'undefined';
/** Gerador pseudo-aleatório com semente: o modelo sai igual a cada abertura da página. */
const rng = (seed) => { let a = seed; return () => ((a = (a * 16807) % 2147483647) / 2147483647); };
const TAU = Math.PI * 2;

// ---------- texturas desenhadas num canvas (só no navegador; nos testes não há document) ----------
function tex(w, h, draw, { repeat = [1, 1], srgb = true } = {}) {
  if (!BROWSER) return null;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d'); if (!c) return null;
  draw(c, w, h); c.globalAlpha = 1;
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Veio de pinus: faixas de tom, fibras compridas e dois nós. A versão "bump" tem as mesmas linhas, em cinza. */
const drawWood = (mode) => (c, w, h) => {
  const rnd = rng(31), col = mode === 'color';
  c.fillStyle = col ? '#cda371' : '#8c8c8c'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 10; i++) {
    c.globalAlpha = 0.1 + rnd() * 0.12; const dark = rnd() < 0.5;
    c.fillStyle = col ? (dark ? '#a8794a' : '#e3c28f') : (dark ? '#6a6a6a' : '#a8a8a8');
    c.fillRect(0, rnd() * h, w, 4 + rnd() * 16);
  }
  for (let i = 0; i < 130; i++) {
    const y = rnd() * h; c.globalAlpha = 0.05 + rnd() * 0.2; c.lineWidth = 0.5 + rnd() * 1.8;
    const a = rnd() < 0.8; c.strokeStyle = col ? (a ? '#6e4824' : '#f0d9ae') : (a ? '#2e2e2e' : '#d0d0d0');
    c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + (rnd() - 0.5) * 7, w * 0.7, y + (rnd() - 0.5) * 7, w, y); c.stroke();
  }
  for (let k = 0; k < 2; k++) {
    const x = rnd() * w, y = h * (0.25 + rnd() * 0.5);
    for (let j = 6; j > 0; j--) { c.globalAlpha = 0.16; c.strokeStyle = col ? '#5a3a18' : '#222'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(x, y, j * 6, j * 2.4, 0, 0, TAU); c.stroke(); }
    c.globalAlpha = 0.55; c.fillStyle = col ? '#4a2f12' : '#181818'; c.beginPath(); c.ellipse(x, y, 5, 2.4, 0, 0, TAU); c.fill();
  }
};
const drawConcrete = (mode) => (c, w, h) => {
  const rnd = rng(9), col = mode === 'color';
  c.fillStyle = col ? '#a3a59f' : '#808080'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 1800; i++) { c.globalAlpha = 0.08 + rnd() * 0.25; const l = rnd() < 0.5; c.fillStyle = col ? (l ? '#c9cbc5' : '#6f716c') : (l ? '#c0c0c0' : '#505050'); c.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2.5, 1 + rnd() * 2.5); }
};
const drawFibro = (mode) => (c, w, h) => {
  const rnd = rng(17), col = mode === 'color';
  c.fillStyle = col ? '#bdc0b9' : '#808080'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 2400; i++) { c.globalAlpha = 0.06 + rnd() * 0.2; const l = rnd() < 0.5; c.fillStyle = col ? (l ? '#d6d9d2' : '#8e918a') : (l ? '#bbb' : '#555'); c.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); }
  for (let i = 0; i < 36; i++) { const x = rnd() * w; c.globalAlpha = 0.04 + rnd() * 0.06; c.fillStyle = col ? '#6d7068' : '#444'; c.fillRect(x, 0, 1 + rnd() * 5, h); }
};
const drawKibble = (c, w, h) => {
  const rnd = rng(5); c.fillStyle = '#5e3719'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 110; i++) { c.globalAlpha = 0.85; c.fillStyle = ['#8a5430', '#4f2d16', '#9c6a3a', '#6c4222'][Math.floor(rnd() * 4)]; c.beginPath(); c.arc(rnd() * w, rnd() * h, 3 + rnd() * 4, 0, TAU); c.fill(); }
};

export function materials() {
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
  const wc = tex(512, 128, drawWood('color')), wb = tex(512, 128, drawWood('bump'), { srgb: false });
  const withWood = (m, i, rep) => {
    if (wc) {
      m.map = wc.clone(); m.bumpMap = wb.clone(); m.bumpScale = 1.6;
      for (const t of [m.map, m.bumpMap]) { t.repeat.set(...rep); t.offset.set(((i + 1) * 0.37) % 1, ((i + 1) * 0.61) % 1); t.needsUpdate = true; }
    }
    return m;
  };
  const TINTS = [0xffffff, 0xf4e7d4, 0xeacfaa, 0xfff1de, 0xdcc19e, 0xf6dcbc];
  const DARK = [0xd9c3a2, 0xcfb48e, 0xe3cfae, 0xc7ab84];
  const cc = tex(256, 256, drawConcrete('color'), { repeat: [2, 2] }), cb = tex(256, 256, drawConcrete('bump'), { repeat: [2, 2], srgb: false });
  const fc = tex(256, 256, drawFibro('color'), { repeat: [1, 2] }), fb = tex(256, 256, drawFibro('bump'), { repeat: [1, 2], srgb: false });
  const kib = tex(128, 128, drawKibble, { repeat: [3, 5] });
  return {
    boards: TINTS.map((t, i) => withWood(std(t, { roughness: 0.84 }), i, [1.6, 9])),   // tábuas das paredes: UV em metros
    lumber: TINTS.map((t, i) => withWood(std(t, { roughness: 0.84 }), i + 7, [1, 1])), // caibros e sarrafos: UV de 0 a 1 por face
    pallet: DARK.map((t, i) => withWood(std(t, { roughness: 0.9 }), i + 3, [1, 1])),   // palete: madeira mais velha
    concrete: std(cc ? 0xffffff : 0xa3a59f, { map: cc, bumpMap: cb, bumpScale: 1.2, roughness: 0.96 }),
    hole: std(0x262726, { roughness: 1 }),
    fibro: std(fc ? 0xffffff : 0xbdc0b9, { map: fc, bumpMap: fb, bumpScale: 1, roughness: 0.9, side: THREE.DoubleSide }),
    pvc: new THREE.MeshPhysicalMaterial({ color: 0xe9eef2, roughness: 0.3, clearcoat: 0.3, clearcoatRoughness: 0.35, side: THREE.DoubleSide }),
    rubber: std(0x1c1c1c, { roughness: 0.9, side: THREE.DoubleSide }),
    steel: std(0x9aa0a6, { metalness: 0.75, roughness: 0.35 }),
    sign: std(0xffd100, { roughness: 0.55 }),
    water: new THREE.MeshPhysicalMaterial({ color: 0x2c7bd4, roughness: 0.08, transparent: true, opacity: 0.82 }),
    kibble: std(kib ? 0xffffff : 0x7a4a2a, { map: kib, roughness: 0.8 }),
    straw: std(0xffffff, { roughness: 1 }),
    capWater: std(0x1f62b5, { roughness: 0.4 }), capFood: std(0x7a4a2a, { roughness: 0.45 }),
  };
}

// ---------- paredes de tábuas horizontais ----------
const P = PITCH, GAP = D.boardGap, BEV = 0.003;   // passo das tábuas, junta entre elas e chanfro

/** Mantém só o que está abaixo da reta v = s·u + c. */
function clipTop(poly, s, c) {
  const out = [], f = (p) => p[1] - (s * p[0] + c);
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], fa = f(a), fb = f(b);
    if (fa <= 0) out.push(a);
    if ((fa < 0 && fb > 0) || (fa > 0 && fb < 0)) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return out;
}
const area = (p) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;

/**
 * Divide uma parede em fileiras de tábuas. u0 e u1 são as pontas, top = {s, c} é o topo (v = s·u + c),
 * vmin é a altura da primeira fileira e cuts são aberturas (a porta). A última fileira sobe até o topo.
 */
function rowsFor({ u0, u1, top, vmin = 0, cuts = [] }) {
  const out = [], vmax = Math.max(top.s * u0 + top.c, top.s * u1 + top.c);
  for (let k = Math.round(vmin / P); k * P < vmax - 0.01; k++) {
    const last = vmax - (k + 1) * P < 0.05;
    const v0 = k * P + GAP / 2, vTop = (k + 1) * P - GAP / 2, v1 = last ? 9 : vTop;
    let segs = [[u0, u1]];
    for (const c of cuts) if (v0 >= c.v0 - 1e-6 && vTop <= c.v1 + 1e-6)
      segs = segs.flatMap(([a, b]) => [[a, Math.min(b, c.u0)], [Math.max(a, c.u1), b]].filter(([x, y]) => y - x > 0.01));
    for (const [a, b] of segs) {
      const poly = clipTop([[a, v0], [b, v0], [b, v1], [a, v1]], top.s, top.c);
      if (poly.length >= 3 && area(poly) > 2e-4) out.push({ k, poly });
    }
    if (last) break;
  }
  return out;
}

/** Tábua: polígono (u, v) em metros, extrudado com espessura D.box.t e cantos chanfrados. */
function boardGeometry(poly) {
  const shape = new THREE.Shape(poly.map(([u, v]) => new THREE.Vector2(u, v)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: D.box.t - 2 * BEV, bevelEnabled: true, bevelThickness: BEV, bevelSize: BEV, bevelOffset: -BEV, bevelSegments: 1, curveSegments: 1 });
  g.translate(0, 0, BEV);
  return g;
}

/** Passos da montagem: cada peça diz em qual entra. A página de montagem mostra um passo de cada vez. */
export const STEPS = ['blocos', 'palete', 'paredes', 'pisos', 'rampa', 'tampa', 'tubos', 'telhado', 'placa'];

export function buildStation() {
  const M = materials();
  const root = new THREE.Group();
  const parts = [];
  const fade = { roof: [], front: [], forro: [], pvc: [] };   // peças que somem ou ficam transparentes na vista "por dentro"
  const rnd = rng(2026);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const { x0: X0, x1: X1, z0: Z0, z1: Z1, t, hF } = D.box;
  const G = { base: 'Base', casa: 'Abrigo', telhado: 'Telhado', tubos: 'Comida e água', tampa: 'Tampa de trás', sinal: 'Placa' };
  const cm = (m) => Math.round(m * 100);
  const PT = D.pallet.top, PB = D.pallet.bot, PL = D.pallet.link, TA = D.pallet.taco;

  const add = (obj, meta) => {
    obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = !o.userData.noRecv; } });
    obj.userData.meta = meta; root.add(obj); parts.push({ mesh: obj, meta }); return obj;
  };
  /** Cada malha da peça ganha o seu material, para poder mudar a opacidade sem afetar as outras. */
  const fadeable = (obj, set) => obj.traverse((o) => {
    if (!o.isMesh) return;
    o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone();
    fade[set].push(o);
  });
  /** Caixa de cantos suaves, com y = base da peça. */
  const rbox = (w, h, d, mat, x, y, z, r = 0.003) => {
    const rr = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4);
    const g = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, rr), mat); g.position.set(x, y + h / 2, z); return g;
  };
  const pal = (i) => M.pallet[i % M.pallet.length];

  // ---------- base: blocos e palete PBR ----------
  const B = D.block, PX = D.pallet.x0 + D.pallet.w / 2, EX0 = D.pallet.x0 + D.pallet.w;
  D.blockXs.forEach((bx, i) => D.blockZs.forEach((bz, j) => {
    const blk = rbox(B.w, B.h, B.d, M.concrete, bx, 0, bz, 0.004);
    // deitado, os dois furos do bloco atravessam de frente a fundo e aparecem nas faces compridas
    for (const hx of [-0.095, 0.095]) for (const sz of [-1, 1]) {
      const hole = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.085), M.hole);
      hole.position.set(hx, 0, sz * (B.d / 2 + 0.0008)); hole.rotation.y = sz > 0 ? 0 : Math.PI; blk.add(hole);
    }
    add(blk, { id: `bloco-${i}-${j}`, step: 0, group: G.base, chap: 'base', name: 'Bloco de concreto deitado', fn: 'Um sob cada tábua de baixo do palete: afasta a madeira da umidade e da enxurrada.', on: 'chão' });
  }));
  const yB = B.h, yT = yB + PB.t, yL = yT + TA.h, yTop = yL + PL.t;      // alturas das camadas do palete
  const tacoX = [-1, 0, 1].map((k) => PX + k * (D.pallet.w / 2 - TA.w / 2));
  D.blockZs.forEach((z, j) => add(rbox(D.pallet.w, PB.t, PB.w, pal(j), PX, yB, z, 0.002), { id: `palete-baixo${j}`, step: 1, group: G.base, chap: 'base', name: 'Palete: tábua de baixo (1,20 m × 125 mm)', fn: 'Apoiada nos blocos.', on: 'blocos', wood: { kind: 'base' } }));
  tacoX.forEach((x, i) => D.blockZs.forEach((z, j) => add(rbox(TA.w, TA.h, TA.w, pal(i + j + 1), x, yT, z, 0.002), { id: `palete-taco${i}${j}`, step: 1, group: G.base, chap: 'base', name: 'Palete: taco de 125 × 125 × 80 mm', fn: 'Separa as tábuas do palete.', on: `palete-baixo${j}`, wood: { kind: 'base' } })));
  tacoX.forEach((x, i) => add(rbox(PL.w, PL.t, D.pallet.d, pal(i + 2), x, yL, 0, 0.002), { id: `palete-ligacao${i}`, step: 1, group: G.base, chap: 'base', name: 'Palete: tábua de ligação (1,00 m × 125 mm)', fn: 'Amarra os tacos e segura as tábuas de cima.', on: 'tacos', wood: { kind: 'base' } }));
  TOP_Z.forEach((z, i) => add(rbox(D.pallet.w, PT.t, PT.w, pal(i), PX, yTop, z, 0.002), { id: `palete-piso${i}`, step: 1, group: G.base, chap: 'base', name: 'Palete: tábua de cima (1,20 m × 95 mm)', fn: `Piso a ${cm(FLOOR)} cm do chão.`, on: 'tábuas de ligação', wood: { kind: 'base' } }));
  // extensão: uma faixa de palete montada com peças de outro palete, apoiada na parte de fora dos blocos da direita
  const exc = EX0 + D.ext / 2, exT = EX0 + D.ext - TA.w / 2 - 0.01;
  D.blockZs.forEach((z, j) => {
    add(rbox(D.ext, PB.t, PB.w, pal(j + 1), exc, yB, z, 0.002), { id: `ext-baixo${j}`, step: 1, group: G.base, chap: 'base', name: 'Extensão: pedaço de tábua de baixo, 30 cm', fn: 'Mesma camada do palete, sobre o bloco.', on: `bloco-1-${j}`, wood: { kind: 'wide', m: D.ext } });
    add(rbox(TA.w, TA.h, TA.w, pal(j + 2), exT, yT, z, 0.002), { id: `ext-taco${j}`, step: 1, group: G.base, chap: 'base', name: 'Extensão: taco de palete', fn: 'Dá a mesma altura do palete.', on: `ext-baixo${j}`, wood: { kind: 'taco' } });
  });
  add(rbox(PL.w, PL.t, D.pallet.d, pal(3), exT, yL, 0, 0.002), { id: 'ext-ligacao', step: 1, group: G.base, chap: 'base', name: 'Extensão: tábua de ligação de 1,00 m', fn: 'Amarra os três tacos da extensão.', on: 'tacos da extensão', wood: { kind: 'wide', m: PL.l } });
  TOP_Z.forEach((z, i) => add(rbox(D.ext, PT.t, PT.w, pal(i + 1), exc, yTop, z, 0.002), { id: `ext-piso${i}`, step: 1, group: G.base, chap: 'base', name: 'Extensão: tábua de cima cortada com 30 cm', fn: 'Continua o piso até a parede direita, parafusada na tábua de ligação e encostada no palete.', on: 'ext-ligacao', wood: { kind: 'top', m: D.ext } }));

  // ---------- paredes ----------
  const wall = ({ id, name, fn, group, chap, rows, pos, rotY = 0, seed, set, mats = M.boards, step = 2, extra = {} }) => {
    const g = new THREE.Group();
    let m = 0;
    rows.forEach(({ k, poly }, i) => {
      const geo = boardGeometry(poly); if (rotY) geo.rotateY(rotY);
      g.add(new THREE.Mesh(geo, mats[(k * 5 + i * 3 + seed) % mats.length]));
      const us = poly.map((p) => p[0]); m += Math.max(...us) - Math.min(...us);
    });
    g.position.set(...pos);
    add(g, { id, group, chap, name, fn, on: 'piso', step, wood: { kind: 'top', m }, ...extra });
    if (set) fadeable(g, set);
    return g;
  };
  const dx0 = D.door.x0, dy0 = D.door.sill, door = { u0: dx0, u1: dx0 + D.door.w, v0: dy0, v1: dy0 + D.door.h };
  wall({ id: 'frente', group: G.casa, chap: 'abrigo', set: 'front', seed: 1, pos: [0, FLOOR, Z1 - t],
    rows: rowsFor({ u0: X0, u1: DIV_X1, top: { s: 0, c: hF }, cuts: [door] }),
    name: `Frente do abrigo com porta ${cm(D.door.w)} × ${cm(D.door.h)} cm`, fn: `Porta longe da comida, ${cm(D.door.sill)} cm acima do piso para a água do chão não entrar.` });
  wall({ id: 'verga', group: G.tubos, chap: 'comida', set: 'front', seed: 2, pos: [0, FLOOR, Z1 - t],
    rows: rowsFor({ u0: DIV_X1, u1: X1, top: { s: 0, c: hF }, vmin: D.lintel }),
    name: 'Verga da abertura da comida', fn: `Fecha a frente do compartimento de ${cm(D.lintel)} cm para cima: segura a chuva de frente e deixa o animal entrar por baixo.` });
  wall({ id: 'fundo', group: G.casa, chap: 'abrigo', seed: 3, pos: [0, FLOOR, Z0],
    rows: rowsFor({ u0: X0, u1: DIV_X1, top: { s: 0, c: H_BACK } }), name: 'Fundo do abrigo', fn: 'Tábuas de palete na horizontal, bem juntas.' });
  const zi0 = Z0 + t, zi1 = Z1 - t, sideTopL = { s: TAN, c: H_BACK + TZ * TAN };
  const sideRows = () => rowsFor({ u0: zi0, u1: zi1, top: sideTopL });
  wall({ id: 'lado-esq', group: G.casa, chap: 'abrigo', seed: 4, pos: [X0 + t, FLOOR, 0], rotY: -Math.PI / 2, rows: sideRows(), name: 'Parede esquerda do abrigo', fn: 'Tábuas de palete; isopor por dentro em lugar frio.' });
  wall({ id: 'divisoria', group: G.casa, chap: 'divisoria', seed: 5, pos: [DIV_X0 + t, FLOOR, 0], rotY: -Math.PI / 2, rows: sideRows(), name: 'Divisória', fn: 'Separa o abrigo da comida: quem come não fica na porta de quem dorme, e o cheiro de ração não entra no abrigo.' });
  wall({ id: 'lado-dir', group: G.tubos, chap: 'comida', seed: 6, pos: [X1, FLOOR, 0], rotY: -Math.PI / 2, rows: sideRows(), name: 'Parede direita do compartimento', fn: 'Fecha a comida e a água contra chuva com vento de lado.' });

  // prumos de canto de 5 × 5 cm, por dentro das paredes: seguram as terças
  const post = 0.05;
  for (const [x, z, h, n] of [[X0 + t, zi1 - post, hF, 'frente-esq'], [X1 - t - post, zi1 - post, hF, 'frente-dir'], [X0 + t, zi0, H_BACK, 'fundo-esq'], [X1 - t - post, zi0, H_BACK, 'fundo-dir']])
    add(rbox(post, h, post, M.lumber[2], x + post / 2, FLOOR, z + post / 2, 0.002), { id: `prumo-${n}`, step: 2, group: G.casa, chap: 'abrigo', name: 'Prumo de caibro 5 × 5 cm', fn: 'Segura a terça do telhado no canto.', on: 'piso' });

  // moldura e cortina de tiras na porta
  const fw = 0.03, fz = Z1 + 0.004;
  for (const [w, h, x, y, n] of [[fw, door.v1 - door.v0 + 2 * fw, door.u0 - fw / 2, door.v0 - fw, 'esq'], [fw, door.v1 - door.v0 + 2 * fw, door.u1 + fw / 2, door.v0 - fw, 'dir'], [door.u1 - door.u0 + 2 * fw, fw, (door.u0 + door.u1) / 2, door.v1, 'topo']])
    add(rbox(w, h, 0.008, M.lumber[3], x, FLOOR + y, fz, 0.001), { id: `moldura-${n}`, step: 2, group: G.casa, chap: 'abrigo', name: 'Moldura da porta', fn: 'Esconde o corte das tábuas e protege a borda da porta.', on: 'frente' });
  for (let i = 0; i < 5; i++) add(rbox(0.05, D.door.h - 0.03, 0.004, M.rubber, dx0 + 0.03 + i * 0.06, FLOOR + dy0 + 0.01, Z1 - 0.009, 0.001),
    { id: `cortina${i}`, step: 3, group: G.casa, chap: 'abrigo', name: 'Cortina de tiras', fn: 'Tiras flexíveis e soltas, para o animal passar.', on: 'pendurada' });
  for (const p of parts) if (/^(moldura|cortina)/.test(p.meta.id)) fadeable(p.mesh, 'front');

  // forro do abrigo, de tábuas lado a lado: limita a altura e esconde o vão sob a telha
  {
    const fwid = DIV_X0 - X0 - t, n = Math.ceil((zi1 - zi0) / PITCH), g = new THREE.Group();
    for (let i = 0; i < n; i++) { const d = Math.min(PT.w, zi1 - zi0 - i * PITCH); g.add(rbox(fwid, PT.t, d, M.lumber[(i + 4) % M.lumber.length], (X0 + t + DIV_X0) / 2, FLOOR + D.ceil, zi1 - i * PITCH - d / 2, 0.002)); }
    add(g, { id: 'forro', step: 3, group: G.casa, chap: 'abrigo', name: `Forro do abrigo a ${cm(D.ceil)} cm`, fn: 'Limita a altura do abrigo: abrigos grandes perdem calor rápido (Alley Cat Allies).', on: 'paredes', wood: { kind: 'top', m: n * fwid } });
    fadeable(g, 'forro');
  }

  // palha no chão do abrigo
  {
    const geo = new THREE.CylinderGeometry(0.0022, 0.0022, 1, 5); geo.rotateZ(Math.PI / 2);
    const N = 900, straw = new THREE.InstancedMesh(geo, M.straw, N), o = new THREE.Object3D(), col = new THREE.Color();
    const xMin = X0 + t + 0.012, xMax = DIV_X0 - 0.012, zMin = zi0 + 0.012, zMax = zi1 - 0.012;
    for (let i = 0; i < N; i++) {
      const px = xMin + 0.06 + rnd() * (xMax - xMin - 0.12), pz = zMin + 0.06 + rnd() * (zMax - zMin - 0.12), yaw = rnd() * Math.PI;
      const room = 2 * Math.min(Math.min(px - xMin, xMax - px) / Math.max(0.05, Math.abs(Math.cos(yaw))), Math.min(pz - zMin, zMax - pz) / Math.max(0.05, Math.abs(Math.sin(yaw))));
      o.position.set(px, FLOOR + 0.006 + rnd() * rnd() * 0.06, pz);
      o.rotation.set((rnd() - 0.5) * 0.3, yaw, (rnd() - 0.5) * 0.2, 'YXZ');
      o.scale.set(Math.min(0.16 + rnd() * 0.2, room * 0.9), 1, 1); o.updateMatrix(); straw.setMatrixAt(i, o.matrix);
      straw.setColorAt(i, col.setHSL(0.115 + rnd() * 0.03, 0.55 + rnd() * 0.15, 0.5 + rnd() * 0.15));
    }
    add(straw, { id: 'palha', step: 3, group: G.casa, chap: 'abrigo', name: 'Palha seca', fn: 'Cama do abrigo. A Humane World recomenda palha, não cobertor: o cobertor guarda umidade.', on: 'piso' });
  }

  // ---------- telhado: terças e duas telhas caindo para o fundo ----------
  for (const [z, h, id] of [[TZ, hF, 'terca-frente'], [-TZ, H_BACK, 'terca-fundo']])
    add(rbox(X1 - X0, D.terca, D.terca, M.lumber[1], 0, FLOOR + h, z, 0.002), { id, step: 7, group: G.telhado, chap: 'telhado', name: 'Terça: caibro 5 × 5 cm', fn: 'Apoio da telha. A Brasilit pede apoio de pelo menos 4 cm de largura e a telha de 1,53 m precisa de 2.', on: id === 'terca-frente' ? 'frente e verga' : 'fundo e prumo' });
  const th = Math.atan(TAN), THICK = 0.006, WL = 0.177;
  const sheet = (width, xc, id, name, lift) => {
    const amp = D.roof.amp, N = Math.round(width / (WL / 12)), yAt = (x) => (amp * (1 + Math.cos(((x - width / 2) / WL) * TAU))) / 2, pts = [];
    for (let i = 0; i <= N; i++) { const x = (width * i) / N; pts.push(new THREE.Vector2(x, yAt(x))); }
    for (let i = N; i >= 0; i--) { const x = (width * i) / N; pts.push(new THREE.Vector2(x, yAt(x) + THICK)); }
    let g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: D.roof.l, bevelEnabled: false, curveSegments: 1 });
    g.translate(-width / 2, 0, -D.roof.l / 2);
    g.applyMatrix4(new THREE.Matrix4().makeBasis(V(1, 0, 0), V(0, Math.cos(th), -Math.sin(th)), V(0, Math.sin(th), Math.cos(th))));
    g = toCreasedNormals(g, Math.PI / 4);
    const m = new THREE.Mesh(g, M.fibro); m.position.set(xc, roofY(0) + lift, 0); m.userData.noRecv = true;
    add(m, { id, step: 7, group: G.telhado, chap: 'telhado', name, fn: 'Fibrocimento 6 mm. Cai para o fundo, longe da porta e da comida.', on: 'terças' });
    fadeable(m, 'roof');
    return m;
  };
  const rx0 = D.roof.x0, cx0 = rx0 + D.roof.w - D.roof.lap;
  sheet(D.roof.w, rx0 + D.roof.w / 2, 'telha', 'Telha 1,53 × 1,10 m', 0);
  sheet(D.roof.cutW, cx0 + D.roof.cutW / 2, 'telha-corte', `Telha 1,53 m cortada com ${cm(D.roof.cutW)} cm`, THICK);
  {   // parafusos de telha na crista da onda, sobre as duas terças
    const sg = new THREE.CylinderGeometry(0.011, 0.011, 0.008, 12), spots = [];
    for (const [xc, w] of [[rx0 + D.roof.w / 2, D.roof.w], [cx0 + D.roof.cutW / 2, D.roof.cutW]])
      for (let j = -3; j <= 3; j++) if (Math.abs(j * WL) <= w / 2 - 0.05) for (const z of [TZ, -TZ]) spots.push([xc + j * WL, z, xc === rx0 + D.roof.w / 2 ? 0 : THICK]);
    const scr = new THREE.InstancedMesh(sg, M.steel, spots.length), o = new THREE.Object3D();
    spots.forEach(([x, z, lift], i) => { o.position.set(x, roofY(z) + D.roof.amp + THICK + 0.004 + lift, z); o.rotation.set(-th, 0, 0); o.updateMatrix(); scr.setMatrixAt(i, o.matrix); });
    scr.userData.noRecv = true;
    add(scr, { id: 'telha-parafusos', step: 7, group: G.telhado, chap: 'telhado', name: 'Parafusos de telha', fn: 'Prendem a telha na terça, sempre na crista da onda, com arruela de vedação.', on: 'terças' });
    fadeable(scr, 'roof');
  }

  // ---------- piso solto do compartimento da comida: tábuas lado a lado sobre o palete e a extensão ----------
  const TR = D.tray, trayX0 = DIV_X1, trayX1 = X1 - t, trayW = trayX1 - trayX0;
  for (let i = 0; i < TR.boards; i++) {
    const zc = TR.z0 - TR.bw / 2 - i * (TR.bw + TR.gap);
    add(rbox(trayW, TR.h, TR.bw, pal(i + 2), (trayX0 + trayX1) / 2, FLOOR, zc, 0.002), { id: `piso-comida${i}`, step: 3, group: G.tubos, chap: 'comida', name: 'Piso do compartimento: tábua solta', fn: `${TR.boards} tábuas soltas de ${cm(trayW)} cm sobre o palete: a ração que cai e a água que respinga não passam para baixo, e cada tábua sai para lavar.`, on: 'palete e extensão', wood: { kind: 'top', m: trayW } });
  }

  // ---------- rampa: tábuas sobre quatro caibros na inclinação, na frente da porta e do compartimento ----------
  {
    const R2 = RAMP, n = new THREE.Vector2(Math.sin(R2.a), Math.cos(R2.a));   // normal da rampa: (z, y)
    const tdir = new THREE.Vector2(Math.cos(R2.a), -Math.sin(R2.a));          // desce para a frente
    const top = new THREE.Vector2(Z1, R2.rise);                               // canto de cima da superfície
    const ca = Math.cos(R2.a), ta = Math.tan(R2.a), sw = R2.stringer;
    const yUnder = (z) => R2.rise - R2.t / ca - (z - Z1) * ta;               // face de baixo das tábuas
    const zTop0 = Z1 + yUnder(Z1) / ta, zBot0 = Z1 + (yUnder(Z1) - sw / ca) / ta;
    const xs0 = Array.from({ length: R2.stringers }, (_, i) => R2.x0 + 0.06 + (i * (R2.w - 0.12 - sw)) / (R2.stringers - 1) + sw / 2);
    for (const [i, x] of xs0.entries()) {
      const shape = new THREE.Shape([new THREE.Vector2(Z1, yUnder(Z1)), new THREE.Vector2(Z1, yUnder(Z1) - sw / ca), new THREE.Vector2(zBot0, 0), new THREE.Vector2(zTop0, 0)]);
      const g = new THREE.ExtrudeGeometry(shape, { depth: sw, bevelEnabled: false }); g.rotateY(-Math.PI / 2); g.translate(x + sw / 2, 0, 0);
      add(new THREE.Mesh(g, M.lumber[i % M.lumber.length]), { id: `rampa-viga${i}`, step: 4, group: G.base, chap: 'acesso', name: 'Rampa: caibro 5 × 5 cm na inclinação', fn: 'Cortado nas duas pontas: encosta na frente do palete em cima e apoia no chão embaixo. Segura as tábuas.', on: 'chão' });
    }
    for (let i = 0; i < R2.boards; i++) {
      const s0 = R2.bw / 2 + i * (R2.bw + R2.gap), c = top.clone().addScaledVector(tdir, s0).addScaledVector(n, -R2.t / 2);
      const m = new THREE.Mesh(new RoundedBoxGeometry(R2.w, R2.t, R2.bw, 2, 0.002), pal(i + 1));
      m.position.set(R2.x0 + R2.w / 2, c.y, c.x); m.rotation.x = R2.a;
      add(m, { id: `rampa-tabua${i}`, step: 4, group: G.base, chap: 'acesso', name: 'Rampa: tábua de cima de palete, 1,20 m', fn: `Sobe ${cm(R2.rise)} cm em ${cm(R2.run)} cm, a ${R2.deg.toFixed(0)}°.`, on: 'vigas da rampa', wood: { kind: 'top', m: R2.w } });
    }
    const yEnd = R2.rise - R2.t / ca, zEnd = Z1 + yEnd / ta;
    for (let i = 0; i < R2.landing; i++) {   // patamar: tábuas planas no chão, na continuação da rampa
      const m = new THREE.Mesh(new RoundedBoxGeometry(R2.w, R2.t, R2.bw, 2, 0.002), pal(i + 3));
      m.position.set(R2.x0 + R2.w / 2, R2.t / 2, zEnd + R2.gap + R2.bw / 2 + i * (R2.bw + R2.gap));
      add(m, { id: `patamar-tabua${i}`, step: 4, group: G.base, chap: 'acesso', name: 'Patamar: tábua de palete no chão', fn: `Chão firme de ${cm(R2.apron)} cm antes da rampa: o animal chega, ajeita a pata e sobe.`, on: 'chão', wood: { kind: 'top', m: R2.w } });
    }
    for (const i of [1, 3, 5, 7]) {   // ripas transversais: pegada para a pata
      const s0 = R2.bw / 2 + i * (R2.bw + R2.gap), c = top.clone().addScaledVector(tdir, s0).addScaledVector(n, 0.007);
      const m = new THREE.Mesh(new RoundedBoxGeometry(R2.w - 0.06, 0.014, 0.03, 2, 0.002), M.lumber[(i + 2) % M.lumber.length]);
      m.position.set(R2.x0 + R2.w / 2, c.y, c.x); m.rotation.x = R2.a;
      add(m, { id: `rampa-ripa${i}`, step: 4, group: G.base, chap: 'acesso', name: 'Rampa: ripa de pegada', fn: 'Dá apoio à pata e evita escorregar, sobretudo molhada.', on: `rampa-tabua${i}` });
    }
  }

  // ---------- tampa de trás: sai inteira, levando os dois tubos ----------
  const lidX0 = DIV_X1 + 0.002, lidX1 = X1 - 0.002, LID_H = H_BACK - 0.04;   // 4 cm de folga embaixo da terça: a tampa sobe um pouco para sair
  wall({ id: 'tampa', group: G.tampa, chap: 'abastecer', seed: 7, pos: [0, FLOOR, Z0], mats: M.pallet, step: 5, extra: { lid: true },
    rows: rowsFor({ u0: lidX0, u1: lidX1, top: { s: 0, c: LID_H } }), name: 'Tampa de trás', fn: 'Sai inteira, para trás, com os dois tubos presos nela. Fica em pé: assim a água não derrama.' });
  for (const [i, x] of [lidX0 + 0.11, lidX1 - 0.11].entries())
    add(rbox(0.12, 0.03, 0.03, M.steel, x, FLOOR + 0.42, Z0 - 0.03, 0.006), { id: `puxador${i}`, step: 5, group: G.tampa, chap: 'abastecer', name: 'Puxador', fn: 'Para levantar e carregar a tampa com os tubos.', on: 'tampa', lid: true });
  for (const [i, x] of [lidX0 + 0.015, lidX1 - 0.015].entries())
    add(rbox(0.03, 0.08, 0.012, M.lumber[5], x, FLOOR + LID_H - 0.06, Z0 - 0.012, 0.002), { id: `tramela${i}`, step: 5, group: G.tampa, chap: 'abastecer', name: 'Tramela', fn: 'Gira para cima e solta a tampa.', on: i ? 'parede direita' : 'fundo do abrigo' });
  add(rbox(0.08, 0.025, 0.012, M.steel, (lidX0 + lidX1) / 2, FLOOR + LID_H - 0.1, Z0 - 0.012, 0.002), { id: 'ferrolho', step: 5, group: G.tampa, chap: 'abastecer', name: 'Ferrolho', fn: 'Tranca a tampa. Aceita cadeado.', on: 'tampa', lid: true });
  const tacoZ = Z0 + t + TA.h / 2;
  for (const [id, x] of Object.entries(D.tubeX)) for (const [j, y] of D.holder.ys.entries())
    add(rbox(TA.w, TA.w, TA.h, pal(j + 1), x, FLOOR + y, tacoZ, 0.002), { id: `taco-${id}${j}`, step: 5, group: G.tampa, chap: 'abastecer', name: 'Taco de palete parafusado na tampa', fn: 'Afasta o tubo da tampa: a cinta abraça o tubo e o taco.', on: 'tampa', lid: true, wood: { kind: 'taco' } });

  // ---------- comedouro e bebedouro de PVC ----------
  const ro = D.pipe.od / 2, ri = D.pipe.id / 2, roJ = 0.056, R = D.bendR;
  const TUBE_X = D.tubeX, yh = YH;
  const cylBetween = (a, b, r, mat = M.pvc, open = true) => {
    const len = a.distanceTo(b), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 32, 1, open), mat);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
    return m;
  };
  const arcPt = (x, cz, cy, a) => V(x, cy + R * Math.sin(a), cz + R * Math.cos(a));
  const arc = (x, cz, cy, a0, a1, r = roJ) => {
    const pts = []; for (let i = 0; i <= 16; i++) pts.push(arcPt(x, cz, cy, a0 + ((a1 - a0) * i) / 16));
    return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 32, false), M.pvc);
  };
  const ring = (c, dir, r = roJ + 0.0045) => cylBetween(c.clone().addScaledVector(dir, -0.014), c.clone().addScaledVector(dir, 0.014), r);
  /** Tubo aberto cuja ponta é cortada por um plano. `cut(θ)` dá, para cada ponto da borda, até onde o tubo vai. */
  const cutTube = (e, dir, up, r, cut) => {
    const X = new THREE.Vector3().crossVectors(dir, up).normalize(), N = 48, pos = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2, u = up.clone().multiplyScalar(Math.cos(a)).addScaledVector(X, Math.sin(a)).multiplyScalar(r);
      for (const s of [-0.01, cut(a)]) pos.push(...e.clone().addScaledVector(dir, s).add(u).toArray());
    }
    for (let i = 0; i < N; i++) { const a = 2 * i, b = 2 * i + 1, c = 2 * i + 2, d = 2 * i + 3; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return new THREE.Mesh(g, M.pvc);
  };
  const outlets = {};
  const vy0 = yh + R - 0.01, len = D.pipe.len, z0 = TUBE_Z, z1 = z0 + R;
  function riser(id, x, label, fill) {
    const mk = (obj, meta, set = 'pvc') => { add(obj, { group: G.tubos, chap: 'tubos', step: 6, lid: true, ...meta }); fadeable(obj, set); return obj; };
    mk(arc(x, z1, yh + R, Math.PI, 1.5 * Math.PI), { id: `${id}-j90`, name: 'Joelho de 90°: o tubo encaixa aqui', fn: 'Leva o conteúdo do tubo para a frente. O tubo entra com anel de borracha, sem cola, e sai para lavar.', on: 'piso' });
    mk(cylBetween(V(x, vy0, z0), V(x, vy0 + len, z0), ro), { id: `${id}-tubo`, name: `Tubo de 100 mm × ${cm(len)} cm (${label})`, fn: fill, on: `${id}-j90` });
    const capM = id === 'agua' ? M.capWater : M.capFood;
    add(cylBetween(V(x, vy0 + len - 0.025, z0), V(x, vy0 + len + 0.02, z0), roJ, capM, false), { id: `${id}-cap`, step: 6, lid: true, group: G.tubos, chap: 'tubos', name: id === 'agua' ? 'Tampão azul: fica fechado' : 'Tampão marrom: a ração entra aqui', fn: id === 'agua' ? 'Precisa vedar: é o vácuo no alto do tubo que segura a água. A água entra por baixo, com o tubo de cabeça para baixo.' : 'Abre para encher de ração.', on: `${id}-tubo` });
    const path = [V(x, vy0 + len - 0.03, z0), V(x, yh + R, z0)];
    for (let i = 1; i <= 12; i++) path.push(arcPt(x, z1, yh + R, Math.PI + (0.5 * Math.PI * i) / 12));
    return { mk, path };
  }
  // água: joelho 90°, pedaço reto, joelho 45° e boca a 45°, cortada na horizontal
  {
    const x = TUBE_X.agua, { mk, path } = riser('agua', x, 'água', `Até ${(Math.PI * ri * ri * len * 1000).toFixed(1).replace('.', ',')} L.`);
    const z2 = z1 + D.mouth.straight, dir = V(0, Math.SQRT1_2, Math.SQRT1_2);
    mk(cylBetween(V(x, yh, z1 - 0.01), V(x, yh, z2 + 0.01), ro), { id: 'agua-curto', name: `Pedaço de tubo de ${cm(D.mouth.straight)} cm`, fn: 'Liga os dois joelhos.', on: 'agua-j90' });
    mk(arc(x, z2, yh + R, -0.5 * Math.PI, -0.25 * Math.PI), { id: 'agua-j45', name: 'Joelho de 45°', fn: 'Levanta a boca acima do nível da água.', on: 'agua-curto' });
    const e = arcPt(x, z2, yh + R, -0.25 * Math.PI), ML = D.mouth.len, m = e.clone().addScaledVector(dir, ML);
    mk(cutTube(e, dir, V(0, Math.SQRT1_2, -Math.SQRT1_2).negate(), ro, (a) => ML + ro * Math.cos(a)), { id: 'agua-boca', name: 'Boca da água, cortada como uma colher', fn: 'A borda de baixo avança e a de cima é cortada: o animal bebe de cima. A borda fica acima do nível de equilíbrio.', on: 'agua-j45' });
    const rings = new THREE.Group();
    for (const [c, d] of [[V(x, vy0 + 0.02, z0), V(0, 1, 0)], [V(x, yh, z1), V(0, 0, 1)], [V(x, yh, z2), V(0, 0, 1)], [e, dir]]) rings.add(ring(c, d));
    mk(rings, { id: 'agua-aneis', name: 'Emendas dos tubos', fn: 'Onde um tubo ou joelho encaixa no outro.', on: 'agua-tubo' });
    add(cylBetween(V(x, vy0 - 0.012, z0), V(x, vy0 + 0.016, z0), roJ + 0.0075, M.capWater, false), { id: 'agua-junta', step: 6, lid: true, group: G.tubos, chap: 'tubos', name: 'Junta do bocal, com anel de borracha', fn: 'Aqui o bocal sai do tubo para encher, com o tubo de cabeça para baixo.', on: 'agua-j90' });
    path.push(V(x, yh, z2)); for (let i = 1; i <= 8; i++) path.push(arcPt(x, z2, yh + R, -0.5 * Math.PI + (0.25 * Math.PI * i) / 8));
    outlets.agua = { mouth: m, dir, rimLow: m.y, elbowEnd: e, x, z0, path };
  }
  // ração: joelho 90° e colher horizontal, cortada na diagonal do alto do tubo, no joelho, até o fundo, na ponta
  {
    const x = TUBE_X.racao, { mk, path } = riser('racao', x, 'ração', 'A ração entra pelo tampão marrom e desce sozinha conforme o animal come.');
    const SL = D.scoop.len, e = V(x, yh, z1);
    mk(cutTube(e, V(0, 0, 1), V(0, 1, 0), ro, (a) => (SL * (1 - Math.cos(a))) / 2), { id: 'racao-boca', name: 'Colher da ração, cortada na diagonal', fn: `O corte desce ${SCOOP_DEG.toFixed(0)}°, menos que o ângulo em que a ração para: ela escorre até o meio da colher e para, à vista do animal, sem cair pela ponta.`, on: 'racao-j90' });
    mk(ring(e, V(0, 0, 1)), { id: 'racao-aneis', name: 'Emenda da colher', fn: 'A colher encaixa no joelho.', on: 'racao-j90' });
    outlets.racao = { mouth: V(x, yh, z1 + 0.09), x, z0, path, scoopStart: e.clone(), scoopEnd: e.clone().add(V(0, 0, SL)) };
  }
  const waterY = WATER_Y, mw = outlets.agua, mf = outlets.racao;
  const wc = mw.elbowEnd.clone().addScaledVector(mw.dir, Math.max(0, (waterY - mw.elbowEnd.y) / Math.SQRT1_2));
  const inner = (o, end, mat, id, name, fn) => {
    const curve = new THREE.CatmullRomCurve3([...o.path, end], false, 'centripetal');
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, ri * 0.985, 20, false), mat);
    add(m, { id, step: 6, lid: true, group: G.tubos, chap: 'tubos', name, fn, on: 'dentro do tubo' });
    return m;
  };
  inner(mw, wc.clone().addScaledVector(mw.dir, -0.01), M.water, 'agua-conteudo', 'Água dentro do tubo', 'O tubo vedado em cima segura a água; ela só desce quando o animal bebe.');
  inner(mf, V(mf.x, yh, z1 - 0.005), M.kibble, 'racao-conteudo', 'Ração dentro do tubo', 'Desce conforme o animal come.');
  const wsurf = new THREE.Mesh(new THREE.CircleGeometry(ri * 0.97, 32), M.water);
  wsurf.rotation.x = -Math.PI / 2; wsurf.scale.set(1, Math.SQRT2 * 0.97, 1); wsurf.position.copy(wc);
  add(wsurf, { id: 'agua-nivel', step: 6, lid: true, group: G.tubos, chap: 'tubos', name: 'Nível da água na boca', fn: 'Para sozinho onde o ar consegue entrar no tubo.', on: 'líquido' });
  {   // ração na colher: a superfície desce no ângulo de repouso a partir do alto do joelho
    const run = (2 * ri) / Math.tan((ASSUME.repose * Math.PI) / 180), N = 24, pos = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const s = (i / N) * run, y = yh + ri - s * Math.tan((ASSUME.repose * Math.PI) / 180), dy = Math.max(-ri, Math.min(ri, y - yh)), w = Math.sqrt(Math.max(0, ri * ri - dy * dy)) * 0.97;
      pos.push(mf.x - w, y, z1 + s, mf.x + w, y, z1 + s);
    }
    for (let i = 0; i < N; i++) { const a = 2 * i; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const uv = []; for (let i = 0; i <= N; i++) uv.push(0, i / N, 1, i / N); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    add(new THREE.Mesh(g, M.kibble), { id: 'racao-monte', step: 6, lid: true, group: G.tubos, chap: 'tubos', name: 'Ração na colher', fn: `Para sozinha a cerca de ${cm(run)} cm do joelho, quando encosta no fundo do tubo.`, on: 'grãos' });
  }
  // cintas em volta de cada tubo e do seu taco
  for (const [id, x] of Object.entries(TUBE_X)) for (const [j, y] of D.holder.ys.entries()) {
    const g = new THREE.Group(), yc = FLOOR + y + TA.w / 2;
    const band = new THREE.Mesh(new THREE.TorusGeometry(ro + 0.003, 0.004, 6, 28), M.steel); band.rotation.x = Math.PI / 2; band.position.set(x, yc, z0); g.add(band);
    for (const s of [-1, 1]) g.add(rbox(0.008, 0.02, z0 - tacoZ + 0.01, M.steel, x + s * (ro + 0.003), yc - 0.01, (z0 + tacoZ) / 2, 0.001));
    add(g, { id: `fita-${id}${j}`, step: 6, lid: true, group: G.tubos, chap: 'tubos', name: 'Cinta com fecho rápido', fn: 'Abraça o tubo e o taco. Abra as duas de um tubo para tirar só ele.', on: `${id}-tubo` });
  }

  // ---------- placa de animal comunitário ----------
  const signCv = BROWSER ? document.createElement('canvas') : null;
  const drawSign = () => {
    const c = signCv.getContext('2d'); c.fillStyle = '#ffd100'; c.fillRect(0, 0, 512, 320); c.fillStyle = '#000';
    c.font = '800 64px "Archivo Variable", "Arial Narrow", sans-serif'; c.fillText('Pet', 32, 92); c.fillText('comunitário', 32, 164);
    c.font = '500 30px "Public Sans Variable", Arial, sans-serif'; c.fillText('Cuidador:', 32, 214); c.fillRect(190, 220, 290, 3);
    c.fillText('Contato:', 32, 258); c.fillRect(170, 264, 310, 3);
    c.fillText('Ração para:', 32, 302); c.fillRect(210, 308, 270, 3);
  };
  let signMat = M.sign, signTex = null;
  if (signCv && signCv.getContext('2d')) {
    signCv.width = 512; signCv.height = 320; drawSign();
    signTex = new THREE.CanvasTexture(signCv); signTex.colorSpace = THREE.SRGBColorSpace; signTex.anisotropy = 8;
    signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.55 });
  }
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.125, 0.006), [M.sign, M.sign, M.sign, M.sign, signMat, M.sign]);
  const SIGN_X = (dx0 + D.door.w + DIV_X0) / 2;
  sign.position.set(SIGN_X, FLOOR + 0.62, Z1 + 0.003);
  add(sign, { id: 'placa', step: 8, group: G.sinal, chap: 'telhado', name: 'Placa “Pet comunitário”', fn: 'Nome e contato do cuidador e a ração usada.', on: 'frente' });
  fadeable(sign, 'front');

  // ---------- vista separada, âncoras dos rótulos e medidas ----------
  const explode = { [G.base]: V(0, -0.05, 0), [G.casa]: V(0, 0.08, 0), [G.telhado]: V(0, 0.32, 0), [G.tubos]: V(0.10, 0.05, 0.25), [G.tampa]: V(0, 0.05, -0.3), [G.sinal]: V(0, 0.08, 0.2) };
  for (const p of parts) p.base = p.mesh.position.clone();
  const capY = vy0 + len + 0.02;
  const frontEave = V(rx0 + 0.12, roofY(ROOF_Z[1] - 0.04) + D.roof.amp, ROOF_Z[1] - 0.04);
  const anchors = {
    piso: [V(X0 + 0.14, FLOOR, Z1), null],
    bloco: [V(D.blockXs[0] - 0.1, B.h * 0.5, D.blockZs[2] + B.d / 2), 'bloco-0-2'],
    porta: [V(dx0 + D.door.w / 2, FLOOR + dy0 + D.door.h, Z1 + 0.01), 'frente'],
    palha: [V(-0.5, FLOOR + 0.05, 0.12), 'palha'],
    interior: [V(-0.3, FLOOR + 0.5, Z0 + t), 'fundo'],
    divisoria: [V(D.box.div, FLOOR + 0.78, Z1 - t), 'divisoria'],
    verga: [V((DIV_X1 + X1) / 2, FLOOR + D.lintel, Z1), 'verga'],
    tampa: [V((DIV_X1 + X1) / 2, FLOOR + 0.6, Z0), 'tampa'],
    puxador: [V(lidX0 + 0.11, FLOOR + 0.45, Z0 - 0.03), 'puxador0'],
    tramela: [V(lidX1 - 0.015, FLOOR + LID_H - 0.02, Z0 - 0.012), 'tramela1'],
    enchaAgua: [V(TUBE_X.agua, capY, z0), 'agua-cap'],
    junta: [V(TUBE_X.agua, vy0, z0), 'agua-junta'],
    enchaRacao: [V(TUBE_X.racao, capY, z0), 'racao-cap'],
    boca: [mf.mouth.clone().add(V(0, ro, 0)), 'racao-boca'],
    agua: [mw.mouth.clone().add(V(0, 0, 0.02)), 'agua-boca'],
    taco: [V(TUBE_X.racao, FLOOR + D.holder.ys[1] + TA.w / 2, tacoZ), 'taco-racao1'],
    beiral: [frontEave, 'telha'],
    queda: [V(rx0 + 0.45, roofY(0.05) + D.roof.amp + THICK, 0.05), 'telha'],
    placa: [V(SIGN_X, FLOOR + 0.70, Z1), 'placa'],
    rampa: [V(RAMP.x0 + 0.62, 0.17, Z1 + RAMP.run * 0.45), 'rampa-tabua4'],
    rampaTopo: [V(RAMP.x0 + 0.2, FLOOR + PF, Z1 + 0.02), 'rampa-tabua0'],
    bandeja: [V((DIV_X1 + X1 - t) / 2, FLOOR + PF, Z1 - 0.2), 'piso-comida2'],
  };
  // linhas de cota: [início, fim, texto, direção do traço de chamada]
  const off = 0.14;
  const dims = [
    [V(X0, 0, Z1 + off), V(X1, 0, Z1 + off), `${(X1 - X0).toFixed(2).replace('.', ',')} m`, V(0, 0, -1)],
    [V(X1 + off, 0, Z0), V(X1 + off, 0, Z1), `${(Z1 - Z0).toFixed(2).replace('.', ',')} m`, V(-1, 0, 0)],
    [V(X0 - off, 0, Z1), V(X0 - off, FLOOR, Z1), `${cm(FLOOR)} cm`, V(1, 0, 0)],
    [V(X0 - off, FLOOR, Z1), V(X0 - off, FLOOR + hF, Z1), `${cm(hF)} cm`, V(1, 0, 0)],
    [V(RAMP.x0 + RAMP.w + 0.08, 0, Z1), V(RAMP.x0 + RAMP.w + 0.08, 0, Z1 + RAMP.run), `${cm(RAMP.run)} cm`, V(-1, 0, 0)],
  ];
  return {
    root, parts, explode, anchors, dims, fade, M, refreshSign: () => { if (signTex) { drawSign(); signTex.needsUpdate = true; } },
    info: { yh, waterY, outlets, tubeX: TUBE_X, tubeZ: z0, roJ, ri, ro, R, capY },
  };
}
