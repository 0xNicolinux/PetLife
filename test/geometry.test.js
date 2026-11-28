import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { buildStation } from '../src/three/model.js';
import { D, FLOOR, BOX_FRONT_Z, BOX_X1, calcs, total } from '../src/data/engineering.js';

const S = buildStation();
S.root.updateMatrixWorld(true);
const bb = (id) => { const p = S.parts.find((q) => q.meta.id === id); assert.ok(p, `peça ${id}`); return new THREE.Box3().setFromObject(p.mesh); };
const near = (a, b, tol = 0.004) => Math.abs(a - b) <= tol;
const overlapXZ = (a, b) => a.min.x < b.max.x && b.min.x < a.max.x && a.min.z < b.max.z && b.min.z < a.max.z;

test('blocos no chão e palete apoiado nos blocos', () => {
  for (const id of ['bloco-esq-fundo', 'bloco-esq-frente', 'bloco-centro-fundo', 'bloco-centro-frente', 'bloco-dir-fundo', 'bloco-dir-frente']) assert.ok(near(bb(id).min.y, 0));
  const b = bb('bloco-dir-frente');
  const base = bb('palete-base0.55');
  assert.ok(near(base.min.y, b.max.y) && overlapXZ(base, b));
});

test('piso do palete a 28,4 cm e paredes apoiadas nele', () => {
  const deck = bb('palete-piso6');
  assert.ok(near(deck.max.y, FLOOR));
  for (const id of ['frente', 'fundo', 'lado-esq', 'lado-dir']) assert.ok(near(bb(id).min.y, FLOOR), id);
});

test('joelhos apoiados no piso, dentro do palete e fora da casinha', () => {
  for (const id of ['agua-j90', 'racao-j90', 'agua-j45', 'racao-j45']) {
    const b = bb(id);
    assert.ok(near(b.min.y, FLOOR, 0.003), `${id} y ${b.min.y}`);
    assert.ok(b.max.x <= D.pallet.w / 2 + 1e-6 && b.min.x > BOX_X1, id);
  }
});

test('tubos não encostam na telha nem um no outro', () => {
  const telha = bb('telha');
  for (const id of ['agua-tubo', 'racao-tubo', 'agua-cap', 'racao-cap']) assert.ok(bb(id).min.x > telha.max.x + 0.02, id);
  assert.ok(!bb('agua-boca').intersectsBox(bb('racao-tubo')));
  assert.ok(!bb('racao-boca').intersectsBox(bb('agua-tubo')));
  assert.ok(!bb('agua-tubo').intersectsBox(bb('racao-tubo')));
  assert.ok(!bb('mao-francesa').intersectsBox(bb('agua-tubo')));
});


test('tubos lado a lado, no mesmo plano e fora do beiral', () => {
  const water = S.info.outlets.agua;
  const food = S.info.outlets.racao;
  assert.ok(Math.abs(water.z0 - food.z0) < 1e-9);
  assert.ok(Math.abs(water.mouth.y - food.mouth.y) < 1e-9);
  assert.ok(Math.abs(water.mouth.z - food.mouth.z) < 1e-9);
  assert.ok(food.x - water.x >= D.pipe.od + 0.05);
  for (const id of ['agua-tubo', 'racao-tubo']) assert.ok(bb(id).min.x > bb('telha').max.x + 0.02, id);
  assert.ok(bb('sarrafo-base').min.y >= FLOOR - 1e-6);
  assert.ok(bb('suporte-agua').min.y >= FLOOR - 1e-6);
});


test('placa fica à direita da porta, dentro da frente da casinha', () => {
  const sign = bb('placa');
  const doorLeft = -D.pallet.w / 2 + 0.05;
  const doorRight = doorLeft + D.door.w;
  assert.ok(sign.min.x > doorRight, 'placa não invade a área da porta');
  assert.ok(sign.max.x < BOX_X1, 'placa permanece dentro da largura da frente');
  assert.ok(near(sign.max.z, BOX_FRONT_Z + 0.006, 0.003), 'placa fica rente à face frontal');
});

test('calços tocam o forro e a telha', () => {
  const telha = S.parts.find((p) => p.meta.id === 'telha').mesh;
  for (let i = 0; i < 5; i++) {
    const c = bb(`calco${i}`), zc = (c.min.z + c.max.z) / 2;
    const yTrough = S.info.roofY(zc) + D.gap;
    assert.ok(near(c.max.y, yTrough, 0.006), `calço ${i}`);
  }
  assert.ok(telha);
});

test('beiral da frente cobre a porta e respeita 25 cm', () => {
  const k = calcs();
  assert.ok(k.eave >= 0.25 && k.eave <= 0.40);
  assert.ok(bb('telha').max.z > BOX_FRONT_Z + 0.2);
  assert.ok(k.roofDeg >= 5);
});

test('boca do bebedouro mais alta que o nível de equilíbrio', () => {
  const o = S.info.outlets.agua;
  assert.ok(o.rimLow > S.info.waterY + 0.005, `${o.rimLow} > ${S.info.waterY}`);
});

test('contas da página', () => {
  const k = calcs();
  assert.ok(near(k.litersPerMeter, 7.3, 0.05));
  assert.ok(k.waterDays > 2 && k.foodDays > 2);
  assert.ok(k.vLiftKmh > 40 && k.vLiftKmh < 60);
  assert.ok(k.vTipKmh > 60);
  const [a, b] = total(); assert.ok(a < b && b < 450);
});
