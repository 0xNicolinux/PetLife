// Modelo 3D do Ponto PetLife, construído só a partir de engineering.js.
// Cada peça declara em que está apoiada (on), para o teste conferir que nada flutua.
import * as THREE from 'three';
import { D, FLOOR, BOX_BACK_Z, BOX_FRONT_Z, BOX_X0, BOX_X1, SLOPE, COS, wallTop, forroTop, roofLine, ROOF_HI, ROOF_LO } from '../data/engineering.js';

export function materials() {
  const m = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
  return {
    concrete: m(0x9d9d97), pine: m(0xc89b5f), pineDark: m(0xa87b43), pineEnd: m(0xb3854c),
    fibro: m(0xb9bab4, { side: THREE.DoubleSide }), pvc: m(0xf4f4f1, { roughness: 0.45, side: THREE.DoubleSide }),
    rubber: m(0x3b3b3b, { side: THREE.DoubleSide }), steel: m(0x8e9296, { metalness: 0.6, roughness: 0.4 }),
    sign: m(0xffe600, { roughness: 0.6 }), water: m(0x3d8fd6, { roughness: 0.15, transparent: true, opacity: 0.85 }),
    kibble: m(0x8a5a2b), seam: m(0x7d5a31),
    capWater: m(0x2f6fd0, { roughness: 0.5 }), capFood: m(0x8a5a2b, { roughness: 0.5 }),
  };
}

export function buildStation() {
  const M = materials();
  const root = new THREE.Group();
  const parts = [];
  const add = (mesh, meta) => { mesh.castShadow = true; mesh.receiveShadow = !mesh.userData.noRecv; mesh.userData.meta = meta; root.add(mesh); parts.push({ mesh, meta }); return mesh; };
  const box = (w, h, d, mat, x, y, z) => { const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); g.position.set(x, y + h / 2, z); return g; };
  const G = { base: 'Base', casa: 'Casinha', telhado: 'Telhado', tubos: 'Comedouro e bebedouro', sinal: 'Placa' };

  // ---------- base: blocos e palete ----------
  const B = D.block;
  // Quatro blocos sob as duas bordas de 1,00 m: é assim que o PBR é apoiado num porta-palete.
  for (const [sx, side] of [[-1, 'esq'], [1, 'dir']]) for (const [sz, end] of [[-1, 'fundo'], [1, 'frente']])
    add(box(B.w, B.h, B.d, M.concrete, sx * D.blockX, 0, sz * D.blockZ), { id: `bloco-${side}-${end}`, group: G.base, name: 'Bloco de concreto deitado', fn: 'Apoia a borda do palete e afasta a madeira da umidade e da enxurrada.', on: 'chão' });
  const xs = [-0.55, 0, 0.55], zs = [-0.45, 0, 0.45];
  for (const x of xs) add(box(0.10, 0.02, 1.0, M.pineDark, x, B.h, 0), { id: `palete-base${x}`, group: G.base, name: 'Palete: tábua de baixo', fn: 'Base do palete.', on: x === 0 ? 'travessas' : 'blocos' });
  for (const x of xs) for (const z of zs) add(box(0.10, 0.08, 0.10, M.pineEnd, x, B.h + 0.02, z), { id: `palete-taco${x}${z}`, group: G.base, name: 'Palete: taco', fn: 'Separa as tábuas do palete.', on: `palete-base${x}` });
  for (const z of zs) add(box(D.pallet.w, 0.022, 0.10, M.pineDark, 0, B.h + 0.10, z), { id: `palete-travessa${z}`, group: G.base, name: 'Palete: travessa', fn: 'Amarra os tacos.', on: 'tacos' });
  Array.from({ length: 7 }, (_, i) => -0.55 + i * (1.1 / 6)).forEach((x, i) =>
    add(box(0.10, 0.022, 1.0, M.pine, x, B.h + 0.122, 0), { id: `palete-piso${i}`, group: G.base, name: 'Palete: tábua do piso', fn: 'Piso a 28 cm do chão.', on: 'travessas' }));

  // ---------- casinha: parede baixa à esquerda, alta do lado dos tubos ----------
  const t = D.box.t, H0 = D.box.hLow, H1 = D.box.hHigh;
  const dx0 = BOX_X0 + 0.05, dy0 = D.door.sill;
  const trap = (hole) => { const sh = new THREE.Shape(); sh.moveTo(BOX_X0, 0); sh.lineTo(BOX_X1, 0); sh.lineTo(BOX_X1, H1); sh.lineTo(BOX_X0, H0); sh.closePath(); if (hole) sh.holes.push(hole); return sh; };
  const door = new THREE.Path();
  door.moveTo(dx0, dy0); door.lineTo(dx0 + D.door.w, dy0); door.lineTo(dx0 + D.door.w, dy0 + D.door.h); door.lineTo(dx0, dy0 + D.door.h); door.closePath();
  const fg = new THREE.Mesh(new THREE.ExtrudeGeometry(trap(door), { depth: t, bevelEnabled: false }), M.pine);
  fg.position.set(0, FLOOR, BOX_FRONT_Z - t);
  add(fg, { id: 'frente', group: G.casa, name: 'Parede da frente com porta 30 × 40 cm', fn: 'Porta no canto esquerdo, longe da comida, 8 cm acima do piso para a água do chão não entrar.', on: 'piso' });
  const bk = new THREE.Mesh(new THREE.ExtrudeGeometry(trap(null), { depth: t, bevelEnabled: false }), M.pine);
  bk.position.set(0, FLOOR, BOX_BACK_Z);
  add(bk, { id: 'fundo', group: G.casa, name: 'Parede do fundo', fn: 'Tábuas de palete sobrepostas como escamas.', on: 'piso' });
  const zMid = (BOX_BACK_Z + BOX_FRONT_Z) / 2, inner = D.box.d - 2 * t;
  add(box(t, H0, inner, M.pine, BOX_X0 + t / 2, FLOOR, zMid), { id: 'lado-esq', group: G.casa, name: 'Parede lateral baixa (60 cm)', fn: 'Do lado para onde a chuva escorre.', on: 'piso' });
  add(box(t, H1, inner, M.pine, BOX_X1 - t / 2, FLOOR, zMid), { id: 'lado-dir', group: G.casa, name: 'Parede lateral alta (84 cm)', fn: 'Do lado dos tubos; recebe a travessa de ancoragem do suporte.', on: 'piso' });
  // emendas das tábuas (escamas), só para leitura: finas e coladas na face externa
  const seam = (x0, x1, y) => fg.add(box(x1 - x0, 0.006, 0.004, M.seam, (x0 + x1) / 2, y, t + 0.002)); // filho da parede: acompanha a vista explodida
  for (let y = 0.10; y < H0 - 0.01; y += 0.10) {
    if (y > dy0 && y < dy0 + D.door.h) { seam(BOX_X0, dx0, y); seam(dx0 + D.door.w, BOX_X1, y); }
    else seam(BOX_X0, BOX_X1, y);
  }
  // forro inclinado e calços do telhado duplo
  const theta = Math.atan(SLOPE), xMid = (BOX_X0 + BOX_X1) / 2;
  const forro = new THREE.Mesh(new THREE.BoxGeometry(D.box.w / COS, 0.02, D.box.d), M.pineDark);
  forro.rotation.z = theta; forro.position.set(xMid, wallTop(xMid) + 0.01 / COS, zMid);
  add(forro, { id: 'forro', group: G.telhado, name: 'Forro com caixas de leite', fn: 'Face prateada para cima: devolve parte do calor que passa pela telha.', on: 'paredes' });
  const cx = [BOX_X0 + 0.06, BOX_X1 - 0.06], cz = [BOX_BACK_Z + 0.06, BOX_FRONT_Z - 0.06];
  [...cx.flatMap((x) => cz.map((z) => [x, z])), [xMid, zMid]].forEach(([x, z], i) =>
    add(box(0.05, D.gap - 0.002, 0.05, M.pineEnd, x, forroTop(x), z), { id: `calco${i}`, group: G.telhado, name: 'Calço de 10 cm', fn: 'Cria o vão por onde o vento leva o calor da telha antes de chegar ao forro.', on: 'forro' }));
  // telha de 1,83 m: cobre a casinha e os dois tubos, caindo para a esquerda
  const tg = new THREE.PlaneGeometry(D.roof.l, D.roof.w, 2, 70);
  const pos = tg.attributes.position;
  for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); pos.setZ(i, D.roof.amp * (1 + Math.cos((y / 0.177) * Math.PI * 2)) / 2); }
  tg.computeVertexNormals(); tg.rotateX(-Math.PI / 2);
  const telha = new THREE.Mesh(tg, M.fibro);
  const rxc = (ROOF_HI + ROOF_LO) / 2;
  telha.rotation.z = theta; telha.position.set(rxc, roofLine(rxc), D.roof.zc);
  telha.userData.noRecv = true;
  add(telha, { id: 'telha', group: G.telhado, name: 'Telha de fibrocimento 1,83 × 1,10 m', fn: 'Cobre a casinha, os tubos e as bocas. Cai 16° para a esquerda, longe da comida.', on: 'calços e viga' });
  // cortina de tiras na porta
  for (let i = 0; i < 5; i++) {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.05, D.door.h - 0.03), M.rubber);
    strip.position.set(dx0 + 0.03 + i * 0.06, FLOOR + dy0 + D.door.h / 2 - 0.01, BOX_FRONT_Z - t - 0.004);
    add(strip, { id: `cortina${i}`, group: G.casa, name: 'Cortina de câmara de pneu', fn: 'Tiras soltas: o animal passa, o vento e a chuva quase não.', on: 'pendurada' });
  }

  // ---------- comedouro e bebedouro de PVC ----------
  // Os tubos ficam lado a lado, no mesmo plano e com as bocas voltadas para a frente.
  // Ficam recuados para o fundo, embaixo da telha; o suporte fica atrás deles e a frente das bocas fica livre.
  const ro = D.pipe.od / 2, ri = D.pipe.id / 2, roJ = 0.056, R = D.bendR;
  const TUBE_X = D.tubeX;
  const TUBE_Z = D.tubeZ;
  const FRAME_Z = TUBE_Z - 0.08;
  const yh = FLOOR + roJ;                     // eixo do trecho horizontal (joelho apoiado no piso)
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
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
  const STUB45 = 0.12;
  const outlets = {};
  function unit(id, x, z0, label, fill) {
    // joelho 90°: eixo vertical desce e vira para a frente (+z)
    add(arc(x, z0 + R, yh + R, Math.PI, 1.5 * Math.PI), { id: `${id}-j90`, group: G.tubos, name: 'Joelho 90° de 100 mm', fn: 'Leva o conteúdo do tubo para a frente.', on: 'piso' });
    const vy0 = yh + R - 0.01, len = D.pipe.len;
    add(cylBetween(V(x, vy0, z0), V(x, vy0 + len, z0), ro), { id: `${id}-tubo`, group: G.tubos, name: `Tubo de 100 mm × 60 cm (${label})`, fn: fill, on: `${id}-j90` });
    add(cylBetween(V(x, vy0 + len - 0.025, z0), V(x, vy0 + len + 0.02, z0), roJ, id === 'agua' ? M.capWater : M.capFood, false), { id: `${id}-cap`, group: G.tubos, name: id === 'agua' ? 'Tampão azul com anel de borracha: encha a água aqui' : 'Tampão marrom: encha a ração aqui', fn: id === 'agua' ? 'Precisa vedar: é o vácuo dentro do tubo que segura a água.' : 'Abre para encher de ração.', on: `${id}-tubo` });
    const z1 = z0 + R, hl = 0.06, z2 = z1 + hl;
    add(cylBetween(V(x, yh, z1 - 0.01), V(x, yh, z2 + 0.01), ro), { id: `${id}-curto`, group: G.tubos, name: 'Pedaço de tubo de 6 cm', fn: 'Liga os dois joelhos.', on: `${id}-j90` });
    add(arc(x, z2, yh + R, -0.5 * Math.PI, -0.25 * Math.PI), { id: `${id}-j45`, group: G.tubos, name: 'Joelho 45° de 100 mm', fn: 'Levanta a boca acima do nível da água e da ração.', on: `${id}-curto` });
    const a = -0.25 * Math.PI;
    const e = V(x, yh + R + R * Math.sin(a), z2 + R * Math.cos(a));
    const dir = V(0, Math.SQRT1_2, Math.SQRT1_2);
    const m = e.clone().addScaledVector(dir, STUB45);
    add(cylBetween(e.clone().addScaledVector(dir, -0.01), m, ro), { id: `${id}-boca`, group: G.tubos, name: 'Boca: tubo de 12 cm a 45°', fn: 'A borda de baixo da boca fica acima do nível de equilíbrio, então nada transborda.', on: `${id}-j45` });
    outlets[id] = { mouth: m, dir, rimLow: m.y - Math.SQRT1_2 * ro, elbowEnd: e, x, z0 };
    return outlets[id];
  }
  const mw = unit('agua', TUBE_X.agua, TUBE_Z, 'água', 'Até 4,4 L. Tampe a boca, encha pelo tampão azul, feche bem e destampe a boca: a água desce até o nível e para.');
  const mf = unit('racao', TUBE_X.racao, TUBE_Z, 'ração', 'Cerca de 1,75 kg de ração, posta pelo tampão marrom, que desce sozinha conforme o animal come.');
  // nível da água: o ar só entra quando a água desce abaixo do topo interno da passagem horizontal
  const waterY = yh + ri;
  const tW = (waterY - mw.elbowEnd.y) / Math.SQRT1_2;
  const wc = mw.elbowEnd.clone().addScaledVector(mw.dir, Math.max(0, tW));
  const wsurf = new THREE.Mesh(new THREE.CircleGeometry(ri * 0.97, 32), M.water);
  wsurf.rotation.x = -Math.PI / 2; wsurf.scale.set(1, Math.SQRT2 * 0.97, 1); wsurf.position.copy(wc);
  add(wsurf, { id: 'agua-nivel', group: G.tubos, name: 'Nível da água na boca', fn: 'Para sozinho onde o ar consegue entrar no tubo.', on: 'líquido' });
  const kc = mf.mouth.clone().addScaledVector(mf.dir, -0.05);
  const kib = new THREE.Mesh(new THREE.CircleGeometry(ri * 0.97, 32), M.kibble);
  kib.position.copy(kc); kib.quaternion.setFromUnitVectors(V(0, 0, 1), mf.dir);
  add(kib, { id: 'racao-monte', group: G.tubos, name: 'Ração na boca', fn: 'O ângulo de repouso dos grãos segura o resto dentro do tubo.', on: 'grãos' });
  const hoodLen = 0.10, hc = mf.mouth.clone().addScaledVector(mf.dir, -0.02);
  const hood = new THREE.Mesh(new THREE.CylinderGeometry(ro + 0.005, ro + 0.005, hoodLen, 32, 1, true, Math.PI / 2, Math.PI), M.pvc);
  hood.rotation.x = Math.PI / 4; hood.position.copy(hc);
  add(hood, { id: 'racao-capa', group: G.tubos, name: 'Capa de meio tubo', fn: 'Segura respingos de chuva com vento; presa à boca com duas abraçadeiras.', on: 'racao-boca' });

  // Suporte atrás dos tubos: duas tábuas, travessas, viga da telha e ancoragem à casinha.
  const beamTop = roofLine(D.beamX), boardTop = beamTop - 0.10;
  const frameX0 = TUBE_X.agua - 0.06, frameX1 = TUBE_X.racao + 0.06;
  for (const [id, x] of Object.entries(TUBE_X)) {
    add(box(0.12, boardTop - FLOOR, 0.04, M.pineDark, x, FLOOR, FRAME_Z), { id: `suporte-${id}`, group: G.tubos, name: 'Tábua vertical de fixação', fn: 'Apoia o tubo por trás e recebe as duas fitas perfuradas.', on: 'piso do palete' });
    for (const y of [0.55, 0.90]) {
      const strap = new THREE.Mesh(new THREE.TorusGeometry(ro + 0.003, 0.004, 6, 28), M.steel);
      strap.rotation.x = Math.PI / 2; strap.position.set(x, y, TUBE_Z);
      add(strap, { id: `fita-${id}${y}`, group: G.tubos, name: 'Fita perfurada', fn: 'Abraça o tubo e é parafusada na tábua de trás.', on: `${id}-tubo` });
    }
  }
  add(box(frameX1 - frameX0, 0.05, 0.04, M.pine, (frameX0 + frameX1) / 2, FLOOR, FRAME_Z), { id: 'sarrafo-base', group: G.tubos, name: 'Travessa inferior', fn: 'Une as tábuas e firma o conjunto na base.', on: 'piso do palete' });
  add(box(frameX1 - frameX0, 0.05, 0.04, M.pine, (frameX0 + frameX1) / 2, boardTop, FRAME_Z), { id: 'sarrafo-topo', group: G.tubos, name: 'Travessa superior', fn: 'Une as tábuas no alto e recebe a viga da telha.', on: 'tábuas de fixação' });
  const bz0 = D.roof.zc - D.roof.w / 2 + 0.05, bz1 = D.roof.zc + D.roof.w / 2 - 0.05;
  add(box(0.05, 0.05, bz1 - bz0, M.pine, D.beamX, boardTop + 0.05, (bz0 + bz1) / 2), { id: 'viga', group: G.tubos, name: 'Viga da telha', fn: 'Caibro 5 × 5 cm sobre a travessa superior, entre os dois tubos. A telha é parafusada nela e nos calços da casinha.', on: 'sarrafo-topo' });
  add(box(frameX0 - BOX_X1, 0.06, 0.04, M.pine, (frameX0 + BOX_X1) / 2, 0.82, FRAME_Z), { id: 'mao-francesa', group: G.tubos, name: 'Travessa de ancoragem', fn: 'Liga o suporte à parede lateral da casinha para ele não balançar.', on: 'parede lateral e suporte' });

  // Nicho: parede lateral e parede do fundo. Com a parede alta da casinha do outro lado,
  // os tubos ficam fechados dos lados e atrás; só a frente fica aberta para o animal.
  const NX1 = D.niche.x1, NT = D.niche.t;
  add(box(NT, roofLine(NX1 - NT) - FLOOR, BOX_FRONT_Z - BOX_BACK_Z, M.pine, NX1 - NT / 2, FLOOR, (BOX_BACK_Z + BOX_FRONT_Z) / 2),
    { id: 'nicho-lado', group: G.tubos, name: 'Parede lateral do nicho', fn: 'Tábuas de palete do piso até a telha. Fecha o lado da ração contra chuva com vento lateral.', on: 'piso do palete' });
  const nb = new THREE.Shape();
  // topo 5 cm abaixo dos vales da telha, para a viga passar por cima
  nb.moveTo(BOX_X1, 0); nb.lineTo(NX1 - NT, 0); nb.lineTo(NX1 - NT, roofLine(NX1 - NT) - FLOOR - 0.052); nb.lineTo(BOX_X1, roofLine(BOX_X1) - FLOOR - 0.052); nb.closePath();
  const nbm = new THREE.Mesh(new THREE.ExtrudeGeometry(nb, { depth: NT, bevelEnabled: false }), M.pine);
  nbm.position.set(0, FLOOR, BOX_BACK_Z);
  add(nbm, { id: 'nicho-fundo', group: G.tubos, name: 'Parede do fundo do nicho', fn: 'Continua a parede do fundo da casinha atrás dos tubos.', on: 'piso do palete' });

  // ---------- placa de animal comunitário ----------
  const cv = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  let signMat = M.sign;
  if (cv && cv.getContext) {
    cv.width = 512; cv.height = 320; const c = cv.getContext('2d');
    if (c) {
      c.fillStyle = '#ffe600'; c.fillRect(0, 0, 512, 320); c.fillStyle = '#000';
      c.font = '700 64px Archivo, Arial, sans-serif'; c.fillText('Pet', 32, 92); c.fillText('comunitário', 32, 164);
      c.font = '500 34px Archivo, Arial, sans-serif'; c.fillText('Cuidador:', 32, 236); c.fillRect(200, 244, 280, 3);
      c.fillText('Contato:', 32, 292); c.fillRect(186, 300, 294, 3);
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; signMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 });
    }
  }
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.15, 0.006), [M.sign, M.sign, M.sign, M.sign, signMat, M.sign]);
  // À direita da porta, com folga visual e sem encostar no batente.
  sign.position.set(0.05, FLOOR + 0.58, BOX_FRONT_Z + 0.003);
  add(sign, { id: 'placa', group: G.sinal, name: 'Placa “Pet comunitário”', fn: 'Nome e contato do cuidador: várias leis municipais pedem essa identificação.', on: 'frente' });

  // ---------- vista explodida ----------
  const explode = {
    [G.base]: new THREE.Vector3(0, -0.05, 0), [G.casa]: new THREE.Vector3(0, 0.08, 0),
    [G.telhado]: new THREE.Vector3(0, 0.32, 0), [G.tubos]: new THREE.Vector3(0.45, 0.05, 0.1), [G.sinal]: new THREE.Vector3(0, 0.08, 0.2),
  };
  for (const p of parts) p.base = p.mesh.position.clone();
  const capY = yh + R - 0.01 + D.pipe.len + 0.02;
  const anchors = {
    piso: [new THREE.Vector3(BOX_X0 + 0.02, FLOOR, 0.5), null],
    porta: [new THREE.Vector3(dx0 + D.door.w / 2, FLOOR + dy0 + D.door.h, BOX_FRONT_Z), 'frente'],
    beiral: [new THREE.Vector3(ROOF_LO + 0.05, roofLine(ROOF_LO + 0.05) + 0.02, D.roof.zc + 0.5), 'telha'],
    enchaAgua: [new THREE.Vector3(TUBE_X.agua - 0.06, capY + 0.06, TUBE_Z), 'agua-cap'],
    enchaRacao: [new THREE.Vector3(TUBE_X.racao + 0.06, capY, TUBE_Z), 'racao-cap'],
    boca: [mf.mouth.clone().add(new THREE.Vector3(0.05, -0.02, 0.06)), 'racao-boca'],
    agua: [mw.mouth.clone().add(new THREE.Vector3(-0.04, 0.02, 0.02)), 'agua-boca'],
    placa: [new THREE.Vector3(0.05, FLOOR + 0.66, BOX_FRONT_Z), 'placa'],
  };
  return { root, parts, explode, anchors, M, info: { yh, waterY, outlets, tubeX: TUBE_X, tubeZ: TUBE_Z, roJ, ri, ro, R, beamTop } };
}
