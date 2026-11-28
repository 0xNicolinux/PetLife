import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { buildStation } from '../src/three/model.js';
import { D, FLOOR, TZ, H_BACK, roofY, sideTop, DIV_X1, ROOF_X, ROOF_Z, MOUTH_Y, MOUTH_Z, calcs, total } from '../src/data/engineering.js';

const S = buildStation();
S.root.updateMatrixWorld(true);
const bb = (id) => { const p = S.parts.find((q) => q.meta.id === id); assert.ok(p, `peça ${id}`); return new THREE.Box3().setFromObject(p.mesh); };
const near = (a, b, tol = 0.004) => Math.abs(a - b) <= tol;
const overlapXZ = (a, b) => a.min.x < b.max.x && b.min.x < a.max.x && a.min.z < b.max.z && b.min.z < a.max.z;
const K = calcs();
const { x0: X0, x1: X1, z0: Z0, z1: Z1 } = D.box;

test('quatro blocos no chão sustentam o palete pelas bordas', () => {
  const blocks = S.parts.filter((p) => p.meta.id.startsWith('bloco'));
  assert.equal(blocks.length, 4);
  for (const { meta } of blocks) assert.ok(near(bb(meta.id).min.y, 0), meta.id);
  for (const [b, base] of [['bloco-dir-frente', 'palete-base0.55'], ['bloco-esq-fundo', 'palete-base-0.55']])
    assert.ok(near(bb(base).min.y, bb(b).max.y) && overlapXZ(bb(base), bb(b)), b);
  assert.ok(K.palletUse < 0.2, 'carga muito abaixo da capacidade do PBR apoiado nas bordas');
});

test('um volume do tamanho do palete, paredes apoiadas no piso', () => {
  for (const id of ['frente', 'fundo', 'lado-esq', 'lado-dir', 'divisoria', 'tampa']) {
    const b = bb(id);
    assert.ok(near(b.min.y, FLOOR), `${id} no piso`);
    assert.ok(b.min.x >= X0 - 1e-6 && b.max.x <= X1 + 1e-6 && b.min.z >= Z0 - 1e-6, `${id} dentro do palete`);
  }
});

test('divisória separa o abrigo do compartimento da comida', () => {
  const div = bb('divisoria');
  assert.ok(div.min.z <= Z0 + D.box.t + 1e-6 && div.max.z >= Z1 - D.box.t - 1e-6, 'de frente a fundo');
  assert.ok(near(div.max.y, sideTop(Z1 - D.box.t), 0.003), 'até as terças');
  for (const id of ['agua-tubo', 'racao-tubo', 'agua-boca', 'racao-boca', 'racao-capa']) assert.ok(bb(id).min.x > div.max.x, `${id} do lado da comida`);
  const door = D.door.x0 + D.door.w;
  assert.ok(door < div.min.x, 'porta do lado do abrigo');
  assert.ok(D.tubeX.agua - D.door.x0 - D.door.w > 0.35, 'porta a mais de 35 cm do tubo mais próximo');
});

test('tubos separados, um em cada lado do compartimento, sem encostar em nada', () => {
  const w = bb('agua-tubo'), f = bb('racao-tubo'), div = bb('divisoria'), dir = bb('lado-dir');
  assert.ok(D.tubeX.racao - D.tubeX.agua >= 0.25, 'distância entre os tubos');
  assert.ok(w.min.x - div.max.x >= 0.04 && dir.min.x - f.max.x >= 0.04, 'folga das paredes');
  for (const a of ['agua-tubo', 'agua-cap', 'agua-boca']) for (const b of ['racao-tubo', 'racao-cap', 'racao-boca', 'racao-capa', 'divisoria', 'lado-dir', 'tampa', 'verga'])
    assert.ok(!bb(a).intersectsBox(bb(b)), `${a} × ${b}`);
  for (const a of ['racao-tubo', 'racao-cap', 'racao-boca', 'racao-capa']) for (const b of ['lado-dir', 'tampa', 'verga']) assert.ok(!bb(a).intersectsBox(bb(b)), `${a} × ${b}`);
  assert.ok(K.fillGap >= 0.25, `folga até a telha: ${K.fillGap}`);
});

test('joelhos apoiados no piso', () => {
  for (const id of ['agua-j90', 'racao-j90', 'agua-j45', 'racao-j45']) assert.ok(near(bb(id).min.y, FLOOR, 0.003), id);
});

test('compartimento fechado dos lados, atrás e em cima; aberto embaixo da verga', () => {
  const v = bb('verga');
  assert.ok(near(v.min.y, FLOOR + D.lintel) && near(v.max.y, FLOOR + D.box.hF, 0.003));
  assert.ok(near(v.min.x, DIV_X1) && near(v.max.x, X1));
  for (const id of ['agua', 'racao']) {
    const m = S.info.outlets[id].mouth;
    // caminho do animal: da frente do palete até a boca, abaixo da verga
    const access = new THREE.Box3(new THREE.Vector3(m.x - 0.07, FLOOR + 0.01, m.z + 0.01), new THREE.Vector3(m.x + 0.07, FLOOR + D.lintel - 0.01, Z1 + 0.3));
    for (const p of S.parts) {
      if (/^(agua|racao)-|^palete|^bloco/.test(p.meta.id)) continue;
      assert.ok(!access.intersectsBox(new THREE.Box3().setFromObject(p.mesh)), `${p.meta.id} na frente da boca de ${id}`);
    }
  }
  assert.ok(near(bb('tampa').min.z, Z0) && near(bb('tampa').max.y, FLOOR + H_BACK, 0.003), 'tampa de trás fecha o fundo');
});

test('telha apoiada nas duas terças, que estão sobre as paredes', () => {
  assert.ok(near(bb('terca-frente').min.y, FLOOR + D.box.hF, 0.003) && near(bb('terca-fundo').min.y, FLOOR + H_BACK, 0.003));
  assert.ok(near(bb('terca-frente').max.y, roofY(TZ), 0.003) && near(bb('terca-fundo').max.y, roofY(-TZ), 0.003));
  const t = bb('telha'), c = bb('telha-corte');
  assert.ok(near(t.min.y, roofY(ROOF_Z[0]), 0.006), 'vale da telha no plano das terças');
  assert.ok(t.min.x <= X0 - 0.1 && c.max.x >= X1 + 0.1, 'cobre a largura com sobra');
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

test('boca do bebedouro mais alta que o nível de equilíbrio', () => {
  const o = S.info.outlets.agua;
  assert.ok(o.rimLow > S.info.waterY + 0.005);
  assert.ok(near(o.mouth.y, MOUTH_Y, 1e-6) && near(o.mouth.z, MOUTH_Z, 1e-6));
});

test('chuva de frente: ângulo conferido por um raio contra as peças do modelo', () => {
  // raio do centro da boca da ração para a frente, logo abaixo do ângulo calculado: tem que sair livre
  const m = S.info.outlets.racao.mouth;
  const blockers = S.parts.filter((p) => ['verga', 'terca-frente', 'telha', 'telha-corte', 'frente'].includes(p.meta.id)).map((p) => p.mesh);
  const shoot = (deg) => {
    const a = (deg * Math.PI) / 180, dir = new THREE.Vector3(0, Math.cos(a), Math.sin(a));
    return new THREE.Raycaster(m.clone().add(new THREE.Vector3(0, 0, 0.002)), dir).intersectObjects(blockers, false).length;
  };
  assert.equal(shoot(K.rainDeg + 1), 0, 'acima do ângulo a chuva chega');
  assert.ok(shoot(K.rainDeg - 1) > 0, 'abaixo do ângulo a verga segura');
});

test('contas da página', () => {
  assert.ok(near(K.litersPerMeter, 7.3, 0.05));
  assert.ok(K.waterDays > 2 && K.foodDays > 2);
  assert.ok(K.vLiftKmh > 40 && K.vLiftKmh < 60 && K.vTipKmh > 60);
  const [a, b] = total(); assert.ok(a < b && b < 520);
});
