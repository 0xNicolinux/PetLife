import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { buildStation, STEPS } from '../src/three/model.js';
import { D, FLOOR, PF, RAMP, TZ, H_BACK, roofY, sideTop, DIV_X1, ROOF_X, ROOF_Z, MOUTH_Y, MOUTH_Z, MOUTH_RIM_Y, WATER_Y, YH, SCOOP_Z0, calcs, regionalChecks, DROP_VT, WOOD, BOM, ASSUME } from '../src/data/engineering.js';

const S = buildStation();
S.root.updateMatrixWorld(true);
const part = (id) => { const p = S.parts.find((q) => q.meta.id === id); assert.ok(p, `peça ${id}`); return p; };
const bb = (id) => new THREE.Box3().setFromObject(part(id).mesh);
const near = (a, b, tol = 0.004) => Math.abs(a - b) <= tol;
const overlapXZ = (a, b) => a.min.x < b.max.x && b.min.x < a.max.x && a.min.z < b.max.z && b.min.z < a.max.z;
const K = calcs();
const { x0: X0, x1: X1, z0: Z0, z1: Z1 } = D.box;

test('palete PBR-1 como no manual da ABRAS', () => {
  const P = D.pallet;
  assert.equal(S.parts.filter((p) => /^palete-piso/.test(p.meta.id)).length, 8, '8 tábuas de cima');
  assert.equal(S.parts.filter((p) => /^palete-taco/.test(p.meta.id)).length, 9, '9 tacos');
  for (let i = 0; i < 8; i++) { const b = bb(`palete-piso${i}`); assert.ok(near(b.max.x - b.min.x, 1.2, 0.002) && near(b.max.z - b.min.z, 0.095, 0.002), 'tábua de cima 1,20 m × 95 mm'); }
  for (let i = 0; i < 3; i++) { const b = bb(`palete-ligacao${i}`); assert.ok(near(b.max.z - b.min.z, 1.0, 0.002) && near(b.max.x - b.min.x, 0.125, 0.002), 'ligação 1,00 m × 125 mm'); }
  assert.ok(near(P.h, 0.137, 1e-9) && near(bb('palete-piso0').max.y - bb('palete-baixo0').min.y, 0.137, 0.002), 'altura de 137 mm');
  assert.ok(near(bb('palete-piso3').max.y, FLOOR, 0.002), 'piso do palete na altura FLOOR');
});

test('seis blocos no chão, um sob cada tábua de baixo; extensão na mesma altura do palete', () => {
  const blocks = S.parts.filter((p) => p.meta.id.startsWith('bloco'));
  assert.equal(blocks.length, 6);
  for (const { meta } of blocks) assert.ok(near(bb(meta.id).min.y, 0), meta.id);
  for (let j = 0; j < 3; j++) for (const i of [0, 1]) {
    const b = bb(`bloco-${i}-${j}`), t = bb(`palete-baixo${j}`);
    assert.ok(near(t.min.y, b.max.y) && overlapXZ(t, b), `tábua de baixo ${j} sobre o bloco ${i}`);
    assert.ok(Math.min(b.max.x, t.max.x) - Math.max(b.min.x, t.min.x) >= 0.08, 'apoio de pelo menos 8 cm');
  }
  for (let j = 0; j < 3; j++) assert.ok(near(bb(`ext-baixo${j}`).min.y, D.block.h) && overlapXZ(bb(`ext-baixo${j}`), bb(`bloco-1-${j}`)), 'extensão sobre o bloco da direita');
  assert.ok(near(bb('ext-piso0').max.y, FLOOR, 0.002), 'piso da extensão na altura do palete');
  assert.ok(near(bb('ext-piso0').max.x, X1, 0.002), 'extensão chega à parede direita');
  assert.ok(K.palletUse < 0.2, 'carga muito abaixo da capacidade do PBR');
});

test('nenhuma tábua de palete passa de 1,20 m, o comprimento da maior tábua do PBR', () => {
  for (const p of S.parts) {
    if (!p.meta.wood || p.meta.wood.kind === 'taco' || /^(frente|fundo|lado|divisoria|verga|tampa|forro)/.test(p.meta.id)) continue;
    const b = new THREE.Box3().setFromObject(p.mesh), s = b.getSize(new THREE.Vector3());
    assert.ok(Math.max(s.x, s.z) <= 1.2 + 0.003, `${p.meta.id}: ${Math.max(s.x, s.z).toFixed(3)} m`);
  }
  for (const id of ['frente', 'fundo', 'lado-esq', 'divisoria', 'tampa', 'verga']) { const s = bb(id).getSize(new THREE.Vector3()); assert.ok(Math.max(s.x, s.z) <= 1.2, `${id}: parede de tábuas de até 1,20 m`); }
});

test('lista de madeira: o que a página diz bate com o modelo', () => {
  const sum = { top: 0, wide: 0, taco: 0 };
  for (const p of S.parts) { const w = p.meta.wood; if (w && w.kind !== 'base') sum[w.kind] += w.kind === 'taco' ? 1 : w.m; }
  assert.ok(near(sum.top, WOOD.topM, 1), `tábua de 95 mm: ${sum.top.toFixed(1)} m`);
  assert.ok(near(sum.wide, WOOD.wideM, 0.05), `tábua larga: ${sum.wide.toFixed(2)} m`);
  assert.equal(sum.taco, WOOD.tacos);
  assert.ok(K.pallets >= 4 && K.pallets <= 8);
});

test('um volume sobre palete e extensão, paredes apoiadas no piso', () => {
  for (const id of ['frente', 'fundo', 'lado-esq', 'lado-dir', 'divisoria', 'tampa']) {
    const b = bb(id);
    assert.ok(near(b.min.y, FLOOR), `${id} no piso`);
    assert.ok(b.min.x >= X0 - 1e-6 && b.max.x <= X1 + 1e-6 && b.min.z >= Z0 - 1e-6, `${id} dentro da base`);
  }
});

test('divisória separa o abrigo do compartimento da comida', () => {
  const div = bb('divisoria');
  assert.ok(div.min.z <= Z0 + D.box.t + 1e-6 && div.max.z >= Z1 - D.box.t - 1e-6, 'de frente a fundo');
  assert.ok(near(div.max.y, sideTop(Z1 - D.box.t), 0.003), 'até as terças');
  for (const id of ['agua-tubo', 'racao-tubo', 'agua-boca', 'racao-boca']) assert.ok(bb(id).min.x > div.max.x, `${id} do lado da comida`);
  assert.ok(D.door.x0 + D.door.w < div.min.x, 'porta do lado do abrigo');
  const sh = K.shelter; assert.ok(sh.w >= 0.75 && sh.d >= 0.95 && sh.h >= 0.72, 'abrigo largo, fundo e alto o bastante');
});

test('tubos presos na tampa por tacos, sem encostar em paredes nem um no outro', () => {
  const div = bb('divisoria'), dir = bb('lado-dir');
  assert.ok(D.tubeX.racao - D.tubeX.agua >= 0.30, 'distância entre os tubos');
  assert.ok(bb('agua-tubo').min.x - div.max.x >= 0.08 && dir.min.x - bb('racao-tubo').max.x >= 0.08, 'folga das paredes');
  for (const a of ['agua-tubo', 'agua-cap', 'agua-boca']) for (const b of ['racao-tubo', 'racao-cap', 'racao-boca', 'divisoria', 'lado-dir', 'tampa', 'verga'])
    assert.ok(!bb(a).intersectsBox(bb(b)), `${a} × ${b}`);
  for (const id of ['agua', 'racao']) for (const j of [0, 1]) {
    const tc = bb(`taco-${id}${j}`), tu = bb(`${id}-tubo`);
    assert.ok(near(tc.min.z, bb('tampa').max.z, 0.002), 'taco encostado na tampa');
    assert.ok(tu.min.z - tc.max.z > 0 && tu.min.z - tc.max.z < 0.006, 'tubo encostado no taco');
    assert.ok(tc.min.y >= tu.min.y && tc.max.y <= tu.max.y, 'taco na altura do tubo');
  }
});

test('a tampa sai com os dois tubos: sobe 3 cm e vai para trás sem bater em nada', () => {
  const lid = S.parts.filter((p) => p.meta.lid), fixed = S.parts.filter((p) => !p.meta.lid && !/^(tramela|ferrolho)/.test(p.meta.id));   // as tramelas giram antes
  assert.ok(lid.some((p) => p.meta.id === 'agua-tubo') && lid.some((p) => p.meta.id === 'racao-boca') && lid.some((p) => p.meta.id === 'tampa'));
  const shrink = (b) => b.expandByScalar(-0.0012);
  const fixedB = fixed.map((p) => [p.meta.id, shrink(new THREE.Box3().setFromObject(p.mesh))]).filter(([id]) => !/^(palha|telha-parafusos)/.test(id));
  const hits = (dy, dz) => {
    const out = [];
    for (const p of lid) {
      const b = shrink(new THREE.Box3().setFromObject(p.mesh)).translate(new THREE.Vector3(0, dy, dz));
      for (const [id, f] of fixedB) if (b.intersectsBox(f)) out.push(`${p.meta.id} × ${id}`);
    }
    return out;
  };
  assert.deepEqual(hits(0.03, 0), [], 'sobe 3 cm');
  for (let dz = 0; dz >= -1.0; dz -= 0.05) assert.deepEqual(hits(0.03, dz), [], `recua ${(-dz).toFixed(2)} m`);
});

test('dá para tirar um tubo só: cada conjunto sai sozinho, com as suas cintas', () => {
  for (const id of ['agua', 'racao']) {
    const mine = S.parts.filter((p) => p.meta.id.startsWith(`${id}-`) || p.meta.id.startsWith(`fita-${id}`));
    const other = S.parts.filter((p) => p.meta.lid && !mine.includes(p) && !p.meta.id.startsWith('taco-'));
    for (const p of mine) for (const q of other) {
      const a = new THREE.Box3().setFromObject(p.mesh).expandByScalar(-0.001), b = new THREE.Box3().setFromObject(q.mesh).expandByScalar(-0.001);
      assert.ok(!a.intersectsBox(b), `${p.meta.id} × ${q.meta.id}`);
    }
  }
});

test('joelhos apoiados no piso de tábuas', () => {
  for (const id of ['agua-j90', 'racao-j90', 'agua-j45']) assert.ok(near(bb(id).min.y, FLOOR + PF, 0.003), id);
});

test('compartimento fechado dos lados, atrás e em cima; aberto embaixo da verga', () => {
  const v = bb('verga');
  assert.ok(near(v.min.y, FLOOR + D.lintel) && near(v.max.y, FLOOR + D.box.hF, 0.003));
  assert.ok(near(v.min.x, DIV_X1) && near(v.max.x, X1));
  for (const id of ['agua', 'racao']) {
    const m = S.info.outlets[id].mouth;
    const access = new THREE.Box3(new THREE.Vector3(m.x - 0.07, FLOOR + PF + 0.01, m.z + 0.01), new THREE.Vector3(m.x + 0.07, FLOOR + D.lintel - 0.01, Z1 + 0.3));
    for (const p of S.parts) {
      if (/^(agua|racao)-|^palete|^bloco/.test(p.meta.id)) continue;
      assert.ok(!access.intersectsBox(new THREE.Box3().setFromObject(p.mesh)), `${p.meta.id} na frente da boca de ${id}`);
    }
  }
});

test('telha apoiada nas duas terças, que estão sobre as paredes', () => {
  assert.ok(near(bb('terca-frente').min.y, FLOOR + D.box.hF, 0.003) && near(bb('terca-fundo').min.y, FLOOR + H_BACK, 0.003));
  assert.ok(near(bb('terca-frente').max.y, roofY(TZ), 0.003) && near(bb('terca-fundo').max.y, roofY(-TZ), 0.003));
  const t = bb('telha'), c = bb('telha-corte');
  assert.ok(near(t.min.y, roofY(ROOF_Z[0]), 0.006), 'vale da telha no plano das terças');
  assert.ok(t.min.x <= X0 - 0.09 && c.max.x >= X1 + 0.09, 'cobre a largura com sobra');
  assert.ok(c.min.x < t.max.x - D.roof.lap + 1e-6, 'recobrimento lateral');
  assert.ok(near(ROOF_X[1] - ROOF_X[0], D.roof.w + D.roof.cutW - D.roof.lap));
});

test('beirais de 25 a 40 cm e caimento acima do mínimo de 5°', () => {
  for (const e of [K.eave.front, K.eave.back]) assert.ok(e >= 0.25 && e <= 0.40, `beiral ${e}`);
  assert.ok(K.roofDeg >= 5);
  assert.ok(bb('telha').max.z > Z1 + 0.2, 'beiral na frente');
});

test('placa à direita da porta, dentro da frente do abrigo', () => {
  const sign = bb('placa');
  assert.ok(sign.min.x > D.door.x0 + D.door.w && sign.max.x < D.box.div - D.box.t / 2);
  assert.ok(near(sign.max.z, Z1 + 0.006, 0.003));
});

test('água: borda da boca acima do nível de equilíbrio, com folga para o ar que esquenta', () => {
  const o = S.info.outlets.agua, b = bb('agua-boca'), r = D.pipe.od / 2;
  assert.ok(near(o.mouth.y, MOUTH_Y, 1e-6) && near(o.mouth.z, MOUTH_Z, 1e-6) && near(o.rimLow, MOUTH_RIM_Y, 1e-6));
  assert.ok(near(b.max.y, o.mouth.y, 0.002), 'o corte fica num plano horizontal');
  assert.ok(near(b.max.z, o.mouth.z + Math.SQRT2 * r, 0.003), 'a borda de baixo avança como uma colher');
  assert.ok(MOUTH_RIM_Y - WATER_Y >= 0.02, `borda ${((MOUTH_RIM_Y - WATER_Y) * 100).toFixed(1)} cm acima da água`);
  assert.ok(K.mouthMarginL > K.heatPushL, `folga ${K.mouthMarginL.toFixed(2)} L > ar quente ${K.heatPushL.toFixed(2)} L`);
});

test('ração: a colher desce menos que o ângulo de repouso, e a ração para antes da ponta', () => {
  const b = bb('racao-boca'), o = S.info.outlets.racao;
  assert.ok(near(b.max.z, o.scoopEnd.z, 0.003) && near(b.max.y, YH + D.pipe.od / 2, 0.003), 'colher horizontal, cortada do alto até o fundo');
  assert.ok(K.scoopDeg < 25, `corte de ${K.scoopDeg.toFixed(1)}°, abaixo dos 25° dos grãos que escorrem mais`);
  assert.ok(K.kibbleRun < D.scoop.len - 0.03, `a ração para a ${(K.kibbleRun * 100).toFixed(0)} cm, antes da ponta`);
  const k = bb('racao-monte'); assert.ok(k.max.z <= o.scoopEnd.z && k.min.z >= SCOOP_Z0 - 0.002, 'monte de ração dentro da colher');
  assert.equal(ASSUME.repose, 30);
});

test('chuva de frente: ângulo conferido por um raio contra as peças do modelo', () => {
  const kib = new THREE.Vector3(D.tubeX.racao, YH - D.pipe.id / 2, SCOOP_Z0 + K.kibbleRun);
  const blockers = S.parts.filter((p) => ['verga', 'terca-frente', 'telha', 'telha-corte', 'frente'].includes(p.meta.id)).map((p) => p.mesh);
  const shoot = (deg) => {
    const a = (deg * Math.PI) / 180, dir = new THREE.Vector3(0, Math.cos(a), Math.sin(a));
    return new THREE.Raycaster(kib, dir).intersectObjects(blockers, true).length;
  };
  assert.equal(shoot(K.rainDeg + 1), 0, 'acima do ângulo a chuva chega');
  assert.ok(shoot(K.rainDeg - 1) > 0, 'abaixo do ângulo a verga segura');
  assert.ok(K.rainFood <= K.rainWater, 'a ração da ponta da colher é a mais exposta');
});

test('contas da página', () => {
  assert.ok(near(K.litersPerMeter, 7.3, 0.05));
  assert.ok(K.waterDaysDogs > 1.5 && K.foodDays > 2);
  assert.ok(near(K.foodKgDay, (2 * 142.8 * 15 ** 0.75) / 3500, 1e-9), 'ração pela energia de 2 cães de 15 kg');
  assert.ok(D.box.hF <= 0.95 && D.box.hF < D.box.x1 - D.box.x0, 'mais largo que alto');
  assert.ok(K.vLiftKmh > 40 && K.vLiftKmh < 60 && K.vTipKmh > 60);
  assert.ok(K.stationKg > 100 && K.stationKg < 200, `peso estimado ${K.stationKg.toFixed(0)} kg`);
  assert.ok(K.lidFullKg < 20, 'a tampa cheia dá para carregar');
});

test('adaptação à região: contas dependem só dos dados digitados', () => {
  assert.equal(regionalChecks({}, K).length, 0, 'sem dados, sem conclusões');
  const by = (inp, k) => regionalChecks(inp, K).find((r) => r.k === k);
  assert.equal(by({ vRain: 15 }, 'chuva').s, 'ok');
  assert.equal(by({ vRain: 30 }, 'chuva').s, 'atencao');
  assert.equal(by({ vRain: 80 }, 'chuva').s, 'atencao');
  assert.ok(near(K.rainWind['2 mm'], DROP_VT['2 mm'] * Math.tan((K.rainDeg * Math.PI) / 180) * 3.6, 1e-9));
  assert.equal(by({ vRain: 30 }, 'vento'), undefined);
  assert.equal(by({ vRain: K.vTipKmh + 1 }, 'vento').s, 'atencao');
  assert.ok(by({ tmin: -3 }, 'frio'));
  assert.equal(regionalChecks({ tmin: 18 }, K).length, 0);
});

test('piso do compartimento: tábuas soltas lado a lado, dentro das paredes, sob os tubos', () => {
  const ids = Array.from({ length: D.tray.boards }, (_, i) => `piso-comida${i}`);
  const div = bb('divisoria'), dir = bb('lado-dir'), tampa = bb('tampa');
  for (const id of ids) {
    const b = bb(id);
    assert.ok(near(b.min.y, FLOOR, 0.002) && near(b.max.y, FLOOR + PF, 0.002), `${id} apoiada no palete`);
    assert.ok(b.min.x >= div.max.x - 1e-6 && b.max.x <= dir.min.x + 1e-6, `${id} entre a divisória e a parede direita`);
    assert.ok(b.min.z >= tampa.max.z - 1e-3 && b.max.z <= Z1 + 1e-3, `${id} entre a tampa e a frente`);
  }
  for (const id of ['agua-j90', 'racao-j90']) assert.ok(near(bb(id).min.y, FLOOR + PF, 0.003), `${id} apoiado no piso de tábuas`);
});

test('rampa: inclinação na faixa dos guias, topo na altura do piso, apoiada no chão e na frente do palete', () => {
  assert.ok(RAMP.deg >= 18 && RAMP.deg <= 27, `ângulo ${RAMP.deg}`);
  const boards = Array.from({ length: RAMP.boards }, (_, i) => bb(`rampa-tabua${i}`));
  assert.ok(near(boards[0].max.y, FLOOR + PF, 0.004), 'topo da rampa na altura do piso de tábuas');
  assert.ok(boards[RAMP.boards - 1].min.y >= -0.001, 'a rampa não entra no chão');
  for (let i = 0; i < RAMP.stringers; i++) { const v = bb(`rampa-viga${i}`); assert.ok(near(v.min.y, 0) && near(v.min.z, Z1, 0.003), `viga ${i} no chão e encostada no palete`); }
  const x0 = RAMP.x0, x1 = RAMP.x0 + RAMP.w;
  assert.ok(x0 <= D.door.x0 && x1 >= D.door.x0 + D.door.w, 'rampa cobre a porta');
  assert.ok(x1 > DIV_X1 + 0.5, 'rampa cobre a abertura do compartimento');
  const ap = Array.from({ length: RAMP.landing }, (_, i) => bb(`patamar-tabua${i}`));
  assert.ok(ap.every((b) => near(b.min.y, 0, 0.001)), 'patamar apoiado no chão');
  assert.ok(near(Math.min(...ap.map((b) => b.min.z)), Z1 + RAMP.run + RAMP.gap, 0.02), 'patamar começa onde a rampa termina');
  assert.ok(D.door.sill - PF < 0.1 + 1e-6, 'degrau da porta de no máximo 10 cm');
});

test('montagem: toda peça tem passo, e nenhuma peça fica apoiada em outra de um passo seguinte', () => {
  const stepOf = Object.fromEntries(S.parts.map((p) => [p.meta.id, p.meta.step]));
  for (const p of S.parts) assert.ok(Number.isInteger(p.meta.step) && p.meta.step >= 0 && p.meta.step < STEPS.length, `${p.meta.id} sem passo`);
  for (const p of S.parts) if (stepOf[p.meta.on] !== undefined) assert.ok(stepOf[p.meta.on] <= p.meta.step, `${p.meta.id} (passo ${p.meta.step}) apoiada em ${p.meta.on} (passo ${stepOf[p.meta.on]})`);
  for (const r of BOM) assert.ok(r.k && r.item && r.qty, 'peça da lista com chave');
});
