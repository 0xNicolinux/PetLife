import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { buildStation } from '../src/three/model.js';
import { D, FLOOR, BOX_FRONT_Z, BOX_X1, ROOF_HI, ROOF_LO, ROOF_Z, forroTop, roofLine, calcs, total } from '../src/data/engineering.js';

const S = buildStation();
S.root.updateMatrixWorld(true);
const bb = (id) => { const p = S.parts.find((q) => q.meta.id === id); assert.ok(p, `peça ${id}`); return new THREE.Box3().setFromObject(p.mesh); };
const near = (a, b, tol = 0.004) => Math.abs(a - b) <= tol;
const overlapXZ = (a, b) => a.min.x < b.max.x && b.min.x < a.max.x && a.min.z < b.max.z && b.min.z < a.max.z;
const K = calcs();

test('quatro blocos no chão sustentam o palete pelas bordas', () => {
  const blocks = S.parts.filter((p) => p.meta.id.startsWith('bloco'));
  assert.equal(blocks.length, 4);
  for (const { meta } of blocks) assert.ok(near(bb(meta.id).min.y, 0), meta.id);
  for (const [b, base] of [['bloco-dir-frente', 'palete-base0.55'], ['bloco-esq-fundo', 'palete-base-0.55']])
    assert.ok(near(bb(base).min.y, bb(b).max.y) && overlapXZ(bb(base), bb(b)), b);
  assert.ok(K.palletUse < 0.2, 'carga muito abaixo da capacidade do PBR apoiado nas bordas');
});

test('piso do palete a 28,4 cm e paredes apoiadas nele', () => {
  assert.ok(near(bb('palete-piso6').max.y, FLOOR));
  for (const id of ['frente', 'fundo', 'lado-esq', 'lado-dir', 'suporte-agua', 'suporte-racao', 'sarrafo-base']) assert.ok(near(bb(id).min.y, FLOOR), id);
});

test('joelhos apoiados no piso, dentro do palete e fora da casinha', () => {
  for (const id of ['agua-j90', 'racao-j90', 'agua-j45', 'racao-j45']) {
    const b = bb(id);
    assert.ok(near(b.min.y, FLOOR, 0.003), `${id} y ${b.min.y}`);
    assert.ok(b.max.x <= D.pallet.w / 2 + 1e-6 && b.min.x > BOX_X1, id);
  }
});

test('telha apoiada nos calços e na viga, que está sobre o suporte', () => {
  for (let i = 0; i < 5; i++) {
    const c = bb(`calco${i}`), x = (c.min.x + c.max.x) / 2;
    assert.ok(near(c.min.y, forroTop(x), 0.006) && near(c.max.y, roofLine(x), 0.006), `calço ${i}`);
  }
  assert.ok(near(bb('viga').max.y, roofLine(D.beamX)));
  assert.ok(near(bb('viga').min.y, bb('sarrafo-topo').max.y));
  for (const id of ['suporte-agua', 'suporte-racao']) assert.ok(near(bb('sarrafo-topo').min.y, bb(id).max.y), id);
});

test('telha cobre os tubos e as bocas de água e ração', () => {
  for (const id of ['agua-tubo', 'racao-tubo', 'agua-boca', 'racao-boca', 'agua-cap', 'racao-cap']) {
    const b = bb(id);
    assert.ok(b.min.x > ROOF_LO && b.max.x < ROOF_HI && b.min.z > ROOF_Z[0] && b.max.z < ROOF_Z[1] - 0.25, id);
  }
});

test('nicho fechado dos lados e atrás, aberto na frente', () => {
  const lado = bb('nicho-lado'), fundo = bb('nicho-fundo'), casa = bb('lado-dir');
  for (const id of ['agua', 'racao']) {
    const o = S.info.outlets[id], tb = bb(`${id}-tubo`), boca = bb(`${id}-boca`);
    // entre a parede alta da casinha e a parede lateral do nicho
    assert.ok(tb.min.x > casa.max.x && tb.max.x < lado.min.x && boca.max.x < lado.min.x, `${id} entre as paredes`);
    // as paredes vão além da boca, para a frente
    assert.ok(lado.max.z >= boca.max.z && casa.max.z >= boca.max.z, `paredes cobrem a boca de ${id}`);
    assert.ok(fundo.max.z <= tb.min.z, `fundo atrás do tubo de ${id}`);
  }
  assert.ok(near(lado.min.y, FLOOR) && near(fundo.min.y, FLOOR));
  assert.ok(near(lado.max.y, roofLine(D.niche.x1 - D.niche.t), 0.003), 'parede lateral até a telha');
  assert.ok(lado.max.x <= D.pallet.w / 2 + 1e-6, 'parede sobre o palete');
});

test('frente das bocas livre: nenhuma peça de fora no caminho do animal', () => {
  const own = /^(agua|racao)-|^palete|^bloco/;
  for (const id of ['agua', 'racao']) {
    const m = S.info.outlets[id].mouth;
    const access = new THREE.Box3(new THREE.Vector3(m.x - 0.08, FLOOR + 0.01, m.z), new THREE.Vector3(m.x + 0.08, FLOOR + 0.45, D.pallet.d / 2 + 0.3));
    for (const p of S.parts) {
      if (own.test(p.meta.id) || p.meta.id === 'telha') continue;
      assert.ok(!access.intersectsBox(new THREE.Box3().setFromObject(p.mesh)), `${p.meta.id} na frente da boca de ${id}`);
    }
  }
});

test('tubos lado a lado, sem bater na viga nem um no outro, com espaço para encher', () => {
  const w = S.info.outlets.agua, f = S.info.outlets.racao;
  assert.ok(Math.abs(w.z0 - f.z0) < 1e-9 && Math.abs(w.mouth.y - f.mouth.y) < 1e-9);
  assert.ok(f.x - w.x >= D.pipe.od + 0.05);
  for (const a of ['agua-tubo', 'agua-cap']) for (const b of ['racao-tubo', 'racao-cap', 'viga']) assert.ok(!bb(a).intersectsBox(bb(b)), `${a} × ${b}`);
  for (const a of ['racao-tubo', 'racao-cap']) assert.ok(!bb(a).intersectsBox(bb('viga')), a);
  assert.ok(K.fillGap >= 0.25, `folga até a telha: ${K.fillGap}`);
});

test('placa à direita da porta, dentro da frente da casinha', () => {
  const sign = bb('placa');
  assert.ok(sign.min.x > -D.pallet.w / 2 + 0.05 + D.door.w && sign.max.x < BOX_X1);
  assert.ok(near(sign.max.z, BOX_FRONT_Z + 0.006, 0.003));
});

test('beirais de 25 a 40 cm e caimento acima do mínimo de 5°', () => {
  for (const e of [K.eave.low, K.eave.high]) assert.ok(e >= 0.25 && e <= 0.40, `beiral ${e}`);
  assert.ok(K.roofDeg >= 5);
  assert.ok(bb('telha').max.z > BOX_FRONT_Z + 0.2, 'beiral cobre a porta');
});

test('boca do bebedouro mais alta que o nível de equilíbrio', () => {
  const o = S.info.outlets.agua;
  assert.ok(o.rimLow > S.info.waterY + 0.005);
});

test('contas da página', () => {
  assert.ok(near(K.litersPerMeter, 7.3, 0.05));
  assert.ok(K.waterDays > 2 && K.foodDays > 2);
  assert.ok(K.vLiftKmh > 40 && K.vLiftKmh < 60 && K.vTipKmh > 60);
  const [a, b] = total(); assert.ok(a < b && b < 450);
});
