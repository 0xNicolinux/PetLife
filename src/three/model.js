// Modelo 3D da estação PetLife, construído só a partir de engineering.js.
// Cada peça declara em que está apoiada (on), para o teste conferir que nada flutua.
import * as THREE from 'three';
import { D, FLOOR, TAN, TZ, H_BACK, roofY, sideTop, DIV_X0, DIV_X1, ROOF_Z } from '../data/engineering.js';

/** Veio de madeira desenhado num canvas; só no navegador (nos testes não há document). */
function grain(base, dark) {
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
  const c = cv.getContext('2d'); if (!c) return null;
  c.fillStyle = base; c.fillRect(0, 0, 256, 256);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 90; i++) { c.strokeStyle = dark; c.globalAlpha = 0.05 + rnd() * 0.18; c.lineWidth = 0.5 + rnd() * 1.8; const y = rnd() * 256; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(80, y + (rnd() - 0.5) * 7, 170, y + (rnd() - 0.5) * 7, 256, y + (rnd() - 0.5) * 4); c.stroke(); }
  c.globalAlpha = 1;
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(2, 2); t.anisotropy = 4;
  return t;
}

export function materials() {
  const m = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
  const wood = (base, dark, o = {}) => { const map = grain(base, dark); return m(map ? 0xffffff : base, { map, roughness: 0.8, ...o }); };
  return {
    concrete: m(0x8f918c, { roughness: 0.95 }), pine: wood('#c89b5f', '#7c5426'), pineDark: wood('#a87b43', '#5e3d17'), pineEnd: m(0xb3854c),
    fibro: m(0xb4b7b1, { side: THREE.DoubleSide, roughness: 0.9 }), pvc: m(0xf1f1ec, { roughness: 0.38, side: THREE.DoubleSide }),
    rubber: m(0x2c2c2c, { side: THREE.DoubleSide }), steel: m(0x8e9296, { metalness: 0.6, roughness: 0.4 }),
    sign: m(0xffd100, { roughness: 0.6 }), water: m(0x1f62b5, { roughness: 0.1, transparent: true, opacity: 0.85 }),
    kibble: m(0x7a4a2a), seam: m(0x6d4b24),
    capWater: m(0x1f62b5, { roughness: 0.45 }), capFood: m(0x7a4a2a, { roughness: 0.5 }),
  };
}


export function buildStation() {
  const M = materials();
  const root = new THREE.Group();
  const parts = [];
  const add = (mesh, meta) => { mesh.castShadow = true; mesh.receiveShadow = !mesh.userData.noRecv; mesh.userData.meta = meta; root.add(mesh); parts.push({ mesh, meta }); return mesh; };
  const box = (w, h, d, mat, x, y, z) => { const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); g.position.set(x, y + h / 2, z); return g; };
  const G = { base: 'Base', casa: 'Abrigo', telhado: 'Telhado', tubos: 'Comida e água', sinal: 'Placa' };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const { x0: X0, x1: X1, z0: Z0, z1: Z1, t, hF } = D.box;

  // ---------- base: blocos, palete e extensão do piso ----------
  const B = D.block, PX = D.pallet.x0 + D.pallet.w / 2;
  D.blockXs.forEach((bx, i) => { for (const [sz, end] of [[-1, 'fundo'], [1, 'frente']])
    add(box(B.w, B.h, B.d, M.concrete, bx, 0, sz * D.blockZ), { id: `bloco-${i}-${end}`, group: G.base, name: 'Bloco de concreto deitado', fn: 'Apoia a borda do palete (ou a ponta da extensão) e afasta a madeira da umidade e da enxurrada.', on: 'chão' }); });
  const xs = [-0.55, 0, 0.55].map((x) => x + PX), zs = [-0.45, 0, 0.45];
  xs.forEach((x, i) => add(box(0.10, 0.02, 1.0, M.pineDark, x, B.h, 0), { id: `palete-base${i}`, group: G.base, name: 'Palete: tábua de baixo', fn: 'Base do palete.', on: i === 1 ? 'travessas' : 'blocos' }));
  xs.forEach((x, i) => zs.forEach((z, j) => add(box(0.10, 0.08, 0.10, M.pineEnd, x, B.h + 0.02, z), { id: `palete-taco${i}${j}`, group: G.base, name: 'Palete: taco', fn: 'Separa as tábuas do palete.', on: `palete-base${i}` })));
  zs.forEach((z, j) => add(box(D.pallet.w, 0.022, 0.10, M.pineDark, PX, B.h + 0.10, z), { id: `palete-travessa${j}`, group: G.base, name: 'Palete: travessa', fn: 'Amarra os tacos.', on: 'tacos' }));
  Array.from({ length: 7 }, (_, i) => PX - 0.55 + i * (1.1 / 6)).forEach((x, i) =>
    add(box(0.10, 0.022, 1.0, M.pine, x, B.h + 0.122, 0), { id: `palete-piso${i}`, group: G.base, name: 'Palete: tábua do piso', fn: 'Piso a 28 cm do chão.', on: 'travessas' }));
  // extensão: duas vigas de 30 cm parafusadas na borda do palete, apoiadas no bloco da ponta, e duas tábuas de piso
  const EX0 = D.pallet.x0 + D.pallet.w;
  for (const z of [-D.blockZ, D.blockZ]) add(box(D.ext, D.extBeam.h, D.extBeam.d, M.pineDark, EX0 + D.ext / 2, B.h, z), { id: `ext-viga${z}`, group: G.base, name: 'Extensão: viga de 30 cm', fn: 'Parafusada na lateral do palete e apoiada no bloco da ponta: segura o piso do compartimento da comida.', on: 'bloco da ponta' });
  for (const x of [EX0 + 0.04, EX0 + 0.20]) add(box(0.10, 0.022, 1.0, M.pine, x, B.h + 0.122, 0), { id: `ext-piso${Math.round(x * 100)}`, group: G.base, name: 'Extensão: tábua do piso', fn: 'Continua o piso do palete até a parede direita.', on: 'vigas da extensão' });

  // ---------- paredes ----------
  const extrudeXY = (pts, hole, mat, z) => {
    const sh = new THREE.Shape(); sh.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) sh.lineTo(p[0], p[1]); sh.closePath();
    if (hole) sh.holes.push(hole);
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false }), mat); m.position.set(0, FLOOR, z); return m;
  };
  const dx0 = D.door.x0, dy0 = D.door.sill;
  const door = new THREE.Path();
  door.moveTo(dx0, dy0); door.lineTo(dx0 + D.door.w, dy0); door.lineTo(dx0 + D.door.w, dy0 + D.door.h); door.lineTo(dx0, dy0 + D.door.h); door.closePath();
  const fr = add(extrudeXY([[X0, 0], [DIV_X1, 0], [DIV_X1, hF], [X0, hF]], door, M.pine, Z1 - t),
    { id: 'frente', group: G.casa, name: 'Frente do abrigo com porta 30 × 40 cm', fn: 'Porta longe da comida, 8 cm acima do piso para a água do chão não entrar.', on: 'piso' });
  const seam = (x0, x1, y) => fr.add(box(x1 - x0, 0.006, 0.004, M.seam, (x0 + x1) / 2, y, t + 0.002));
  for (let y = 0.10; y < hF - 0.01; y += 0.10) {
    if (y > dy0 && y < dy0 + D.door.h) { seam(X0, dx0, y); seam(dx0 + D.door.w, DIV_X1, y); } else seam(X0, DIV_X1, y);
  }
  add(extrudeXY([[DIV_X1, D.lintel], [X1, D.lintel], [X1, hF], [DIV_X1, hF]], null, M.pine, Z1 - t),
    { id: 'verga', group: G.tubos, name: 'Verga da abertura da comida', fn: `Fecha a frente do compartimento de ${Math.round(D.lintel * 100)} cm para cima: segura a chuva que vem de frente e deixa o animal entrar por baixo.`, on: 'divisória e parede direita' });
  add(extrudeXY([[X0, 0], [DIV_X1, 0], [DIV_X1, H_BACK], [X0, H_BACK]], null, M.pine, Z0),
    { id: 'fundo', group: G.casa, name: 'Fundo do abrigo', fn: 'Tábuas de palete sobrepostas como escamas.', on: 'piso' });
  // laterais e divisória: plano z-y com topo inclinado, logo abaixo das terças
  const zi0 = Z0 + t, zi1 = Z1 - t;
  const sidePts = [[zi0, 0], [zi1, 0], [zi1, sideTop(zi1) - FLOOR], [zi0, sideTop(zi0) - FLOOR]];
  const sideWall = (x, id, name, fn, group) => {
    const sh = new THREE.Shape(); sh.moveTo(sidePts[0][0], sidePts[0][1]); for (const p of sidePts.slice(1)) sh.lineTo(p[0], p[1]); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false });
    g.rotateY(-Math.PI / 2); // forma em z-y; a espessura vai para -x
    const m = new THREE.Mesh(g, M.pine); m.position.set(x + t, FLOOR, 0);
    return add(m, { id, group, name, fn, on: 'piso' });
  };
  sideWall(X0, 'lado-esq', 'Parede esquerda do abrigo', 'Tábuas de palete; isopor por dentro em lugar frio.', G.casa);
  sideWall(DIV_X0, 'divisoria', 'Divisória', 'Separa o abrigo da comida: quem come não fica na porta de quem dorme, e o cheiro de ração não entra no abrigo.', G.casa);
  sideWall(X1 - t, 'lado-dir', 'Parede direita do compartimento', 'Fecha a comida e a água contra chuva com vento de lado.', G.tubos);
  // forro do abrigo
  add(box(DIV_X0 - X0 - t, 0.02, zi1 - zi0, M.pineDark, (X0 + t + DIV_X0) / 2, FLOOR + D.ceil, (zi0 + zi1) / 2),
    { id: 'forro', group: G.casa, name: `Forro do abrigo a ${Math.round(D.ceil * 100)} cm`, fn: 'Limita a altura do abrigo: abrigos grandes perdem calor rápido (Alley Cat Allies). O vão acima dele, até a telha, é aberto pelas ondas da telha sobre as terças.', on: 'paredes' });
  // cortina de tiras na porta
  for (let i = 0; i < 5; i++) {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.05, D.door.h - 0.03), M.rubber);
    strip.position.set(dx0 + 0.03 + i * 0.06, FLOOR + dy0 + D.door.h / 2 - 0.01, Z1 + 0.004);
    add(strip, { id: `cortina${i}`, group: G.casa, name: 'Cortina de tiras', fn: 'Tiras flexíveis e soltas, para o animal passar.', on: 'pendurada' });
  }

  // ---------- telhado: terças e duas telhas caindo para o fundo ----------
  for (const [z, h, id] of [[TZ, hF, 'terca-frente'], [-TZ, H_BACK, 'terca-fundo']])
    add(box(X1 - X0, D.terca, D.terca, M.pine, 0, FLOOR + h, z), { id, group: G.telhado, name: 'Terça: caibro 5 × 5 cm', fn: 'Apoio da telha. A Brasilit pede apoio de pelo menos 4 cm de largura e a telha de 1,53 m precisa de 2.', on: id === 'terca-frente' ? 'frente e verga' : 'fundo e tampa' });
  const theta = Math.atan(TAN);
  const sheet = (w, xc, id, name) => {
    const g = new THREE.PlaneGeometry(w, D.roof.l, Math.max(2, Math.round(w / 0.0177)), 2);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i); pos.setZ(i, D.roof.amp * (1 + Math.cos(((x - xc) / 0.177) * Math.PI * 2)) / 2); }
    g.computeVertexNormals(); g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, M.fibro);
    m.rotation.x = -theta; m.position.set(xc, roofY(0), 0); m.userData.noRecv = true;
    return add(m, { id, group: G.telhado, name, fn: 'Fibrocimento 6 mm. Cai para o fundo, longe da porta e da comida.', on: 'terças' });
  };
  const rx0 = D.roof.x0;
  sheet(D.roof.w, rx0 + D.roof.w / 2, 'telha', 'Telha 1,53 × 1,10 m');
  const cx0 = rx0 + D.roof.w - D.roof.lap;
  sheet(D.roof.cutW, cx0 + D.roof.cutW / 2, 'telha-corte', `Telha 1,53 m cortada com ${Math.round(D.roof.cutW * 100)} cm`);

  // ---------- comedouro e bebedouro de PVC ----------
  const ro = D.pipe.od / 2, ri = D.pipe.id / 2, roJ = 0.056, R = D.bendR;
  const TUBE_X = D.tubeX, TUBE_Z = D.tubeZ;
  const yh = FLOOR + roJ;
  const cylBetween = (a, b, r, mat = M.pvc, open = true) => {
    const len = a.distanceTo(b), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 32, 1, open), mat);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
    return m;
  };
  const arc = (x, cz, cy, a0, a1, r = roJ) => {
    const pts = []; for (let i = 0; i <= 16; i++) { const a = a0 + ((a1 - a0) * i) / 16; pts.push(V(x, cy + R * Math.sin(a), cz + R * Math.cos(a))); }
    return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 32, false), M.pvc);
  };
  const outlets = {};
  function unit(id, x, z0, label, fill) {
    add(arc(x, z0 + R, yh + R, Math.PI, 1.5 * Math.PI), { id: `${id}-j90`, group: G.tubos, name: 'Joelho 90° de 100 mm', fn: 'Leva o conteúdo do tubo para a frente.', on: 'piso' });
    const vy0 = yh + R - 0.01, len = D.pipe.len;
    add(cylBetween(V(x, vy0, z0), V(x, vy0 + len, z0), ro), { id: `${id}-tubo`, group: G.tubos, name: `Tubo de 100 mm × ${Math.round(len * 100)} cm (${label})`, fn: fill, on: `${id}-j90` });
    add(cylBetween(V(x, vy0 + len - 0.025, z0), V(x, vy0 + len + 0.02, z0), roJ, id === 'agua' ? M.capWater : M.capFood, false), { id: `${id}-cap`, group: G.tubos, name: id === 'agua' ? 'Tampão azul com anel de borracha: encha a água aqui' : 'Tampão marrom: encha a ração aqui', fn: id === 'agua' ? 'Precisa vedar: é o vácuo dentro do tubo que segura a água. Abasteça pela tampa de trás.' : 'Abre para encher de ração. Abasteça pela tampa de trás.', on: `${id}-tubo` });
    const z1 = z0 + R, hl = 0.06, z2 = z1 + hl;
    add(cylBetween(V(x, yh, z1 - 0.01), V(x, yh, z2 + 0.01), ro), { id: `${id}-curto`, group: G.tubos, name: 'Pedaço de tubo de 6 cm', fn: 'Liga os dois joelhos.', on: `${id}-j90` });
    add(arc(x, z2, yh + R, -0.5 * Math.PI, -0.25 * Math.PI), { id: `${id}-j45`, group: G.tubos, name: 'Joelho 45° de 100 mm', fn: 'Levanta a boca acima do nível da água e da ração.', on: `${id}-curto` });
    const a = -0.25 * Math.PI;
    const e = V(x, yh + R + R * Math.sin(a), z2 + R * Math.cos(a));
    const dir = V(0, Math.SQRT1_2, Math.SQRT1_2);
    const m = e.clone().addScaledVector(dir, 0.12);
    add(cylBetween(e.clone().addScaledVector(dir, -0.01), m, ro), { id: `${id}-boca`, group: G.tubos, name: 'Boca: tubo de 12 cm a 45°', fn: 'A borda de baixo da boca fica acima do nível de equilíbrio, então nada transborda.', on: `${id}-j45` });
    outlets[id] = { mouth: m, dir, rimLow: m.y - Math.SQRT1_2 * ro, elbowEnd: e, x, z0 };
    return outlets[id];
  }
  const mw = unit('agua', TUBE_X.agua, TUBE_Z, 'água', `Até ${(Math.PI * ri * ri * D.pipe.len * 1000).toFixed(1).replace('.', ',')} L. Tampe a boca, encha pelo tampão azul, feche bem e destampe a boca: a água desce até o nível e para.`);
  const mf = unit('racao', TUBE_X.racao, TUBE_Z, 'ração', 'Ração posta pelo tampão marrom; desce sozinha conforme o animal come.');
  const waterY = yh + ri;
  const tW = (waterY - mw.elbowEnd.y) / Math.SQRT1_2;
  const wc = mw.elbowEnd.clone().addScaledVector(mw.dir, Math.max(0, tW));
  const wsurf = new THREE.Mesh(new THREE.CircleGeometry(ri * 0.97, 32), M.water);
  wsurf.rotation.x = -Math.PI / 2; wsurf.scale.set(1, Math.SQRT2 * 0.97, 1); wsurf.position.copy(wc);
  add(wsurf, { id: 'agua-nivel', group: G.tubos, name: 'Nível da água na boca', fn: 'Para sozinho onde o ar consegue entrar no tubo.', on: 'líquido' });
  const kib = new THREE.Mesh(new THREE.CircleGeometry(ri * 0.97, 32), M.kibble);
  kib.position.copy(mf.mouth.clone().addScaledVector(mf.dir, -0.05)); kib.quaternion.setFromUnitVectors(V(0, 0, 1), mf.dir);
  add(kib, { id: 'racao-monte', group: G.tubos, name: 'Ração na boca', fn: 'O ângulo de repouso dos grãos segura o resto dentro do tubo.', on: 'grãos' });
  const hood = new THREE.Mesh(new THREE.CylinderGeometry(ro + 0.005, ro + 0.005, 0.10, 32, 1, true, Math.PI / 2, Math.PI), M.pvc);
  hood.rotation.x = Math.PI / 4; hood.position.copy(mf.mouth.clone().addScaledVector(mf.dir, -0.02));
  add(hood, { id: 'racao-capa', group: G.tubos, name: 'Capa de meio tubo', fn: 'Segura respingos na boca da ração; presa com duas abraçadeiras.', on: 'racao-boca' });

  // travessas atrás dos tubos, presas na divisória e na parede direita, com fitas perfuradas
  const SZ = TUBE_Z - ro - 0.02;
  for (const y of [0.22, 0.48]) {
    add(box(X1 - t - DIV_X1, 0.05, 0.03, M.pine, (DIV_X1 + X1 - t) / 2, FLOOR + y, SZ), { id: `travessa${y}`, group: G.tubos, name: 'Travessa dos tubos', fn: 'Sarrafo parafusado na divisória e na parede direita; os tubos ficam presos nele.', on: 'divisória e parede direita' });
    for (const [id, x] of Object.entries(TUBE_X)) {
      const strap = new THREE.Mesh(new THREE.TorusGeometry(ro + 0.003, 0.004, 6, 28), M.steel);
      strap.rotation.x = Math.PI / 2; strap.position.set(x, FLOOR + y + 0.025, TUBE_Z);
      add(strap, { id: `fita-${id}${y}`, group: G.tubos, name: 'Fita perfurada', fn: 'Abraça o tubo e é parafusada na travessa.', on: `${id}-tubo` });
    }
  }
  // tampa traseira do compartimento, com dobradiças embaixo e ferrolho em cima
  add(extrudeXY([[DIV_X1, 0], [X1, 0], [X1, H_BACK], [DIV_X1, H_BACK]], null, M.pineDark, Z0),
    { id: 'tampa', group: G.tubos, name: 'Tampa de trás do compartimento', fn: 'Abre para baixo nas dobradiças: o cuidador abastece os tubos por trás, sem se abaixar na frente nem passar a mão perto do animal.', on: 'dobradiças no palete' });
  for (const x of [DIV_X1 + 0.08, X1 - 0.08]) add(box(0.06, 0.03, 0.006, M.steel, x, FLOOR + 0.03, Z0 - 0.003), { id: `dobradica${x}`, group: G.tubos, name: 'Dobradiça', fn: 'A tampa gira para baixo.', on: 'tampa' });
  add(box(0.08, 0.025, 0.012, M.steel, (DIV_X1 + X1) / 2, FLOOR + H_BACK - 0.08, Z0 - 0.006), { id: 'ferrolho', group: G.tubos, name: 'Ferrolho', fn: 'Mantém a tampa fechada.', on: 'tampa' });

  // ---------- placa de animal comunitário ----------
  const cv = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  let signMat = M.sign;
  if (cv && cv.getContext) {
    cv.width = 512; cv.height = 320; const c = cv.getContext('2d');
    if (c) {
      c.fillStyle = '#ffd100'; c.fillRect(0, 0, 512, 320); c.fillStyle = '#000';
      c.font = "800 64px 'Big Shoulders Display', Arial Narrow, sans-serif"; c.fillText('Pet', 32, 92); c.fillText('comunitário', 32, 164);
      c.font = "500 34px 'Public Sans', Arial, sans-serif"; c.fillText('Cuidador:', 32, 236); c.fillRect(200, 244, 280, 3);
      c.fillText('Contato:', 32, 292); c.fillRect(186, 300, 294, 3);
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; signMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 });
    }
  }
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.125, 0.006), [M.sign, M.sign, M.sign, M.sign, signMat, M.sign]);
  const SIGN_X = (dx0 + D.door.w + DIV_X0) / 2;
  sign.position.set(SIGN_X, FLOOR + 0.62, Z1 + 0.003);
  add(sign, { id: 'placa', group: G.sinal, name: 'Placa “Pet comunitário”', fn: 'Nome e contato do cuidador: a lei de São José dos Campos pede essa identificação.', on: 'frente' });

  // ---------- vista explodida ----------
  const explode = {
    [G.base]: V(0, -0.05, 0), [G.casa]: V(0, 0.08, 0),
    [G.telhado]: V(0, 0.32, 0), [G.tubos]: V(0.10, 0.05, 0.25), [G.sinal]: V(0, 0.08, 0.2),
  };
  for (const p of parts) p.base = p.mesh.position.clone();
  const capY = yh + R - 0.01 + D.pipe.len + 0.02;
  const anchors = {
    piso: [V(X0 + 0.02, FLOOR, 0.5), null],
    porta: [V(dx0, FLOOR + dy0 + D.door.h * 0.8, Z1), 'frente'],
    beiral: [V(D.roof.x0 + 0.05, roofY(ROOF_Z[1] - 0.05) + 0.02, ROOF_Z[1] - 0.05), 'telha'],
    enchaAgua: [V(TUBE_X.agua, capY, TUBE_Z), 'agua-cap'],
    enchaRacao: [V(TUBE_X.racao, capY, TUBE_Z), 'racao-cap'],
    boca: [mf.mouth.clone().add(V(0.05, -0.02, 0.04)), 'racao-boca'],
    agua: [mw.mouth.clone().add(V(-0.05, 0.0, 0.02)), 'agua-boca'],
    placa: [V(SIGN_X, FLOOR + 0.70, Z1), 'placa'],
    divisoria: [V(D.box.div, FLOOR + 0.80, Z1), 'divisoria'],
    tampa: [V(X1, FLOOR + 0.45, Z0), 'tampa'],
  };
  return { root, parts, explode, anchors, M, info: { yh, waterY, outlets, tubeX: TUBE_X, tubeZ: TUBE_Z, roJ, ri, ro, R, capY } };
}
