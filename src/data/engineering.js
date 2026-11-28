// Ponto PetLife: medidas e contas. Fonte única para o modelo 3D, a página e os testes.
// Unidades: metros, quilos, litros. HIPÓTESE = valor a medir no primeiro ponto montado.

export const D = {
  block: { w: 0.39, h: 0.14, d: 0.19 },          // bloco de concreto 14 × 19 × 39 cm, deitado
  blockX: 0.42, blockZ: 0.38,                     // 4 blocos, sob as duas bordas de 1,00 m do palete
  pallet: { w: 1.20, d: 1.00, h: 0.144 },         // palete PBR
  // Um volume só, do tamanho do palete: abrigo à esquerda, divisória, compartimento da comida à direita.
  box: { x0: -0.60, x1: 0.60, z0: -0.50, z1: 0.50, t: 0.02, hF: 1.04, div: 0.10 },
  slopeDeg: 10,                                   // telhado cai para o fundo; a 6 mm pede no mínimo 5°
  terca: 0.05,                                    // caibro 5 × 5 cm em cima da parede da frente e da do fundo
  ceil: 0.72,                                     // forro do abrigo, acima do piso
  door: { w: 0.30, h: 0.40, sill: 0.08, x0: -0.48 },
  lintel: 0.60,                                   // altura livre da abertura do compartimento
  roof: { l: 1.53, w: 1.10, cutW: 0.40, lap: 0.05, amp: 0.025, massKg: 20.4, x0: -0.725 }, // Brasilit ondulada 6 mm 1,53 × 1,10
  pipe: { od: 0.100, id: 0.0964, len: 0.55 },     // PVC esgoto DN100 (interno ≈ 96 mm), trecho vertical
  bendR: 0.07,
  tubeX: { agua: 0.21, racao: 0.48 }, tubeZ: -0.30, // um em cada lado do compartimento
};

export const FLOOR = D.block.h + D.pallet.h;     // altura do piso: 0,284 m
export const TAN = Math.tan((D.slopeDeg * Math.PI) / 180), COS = Math.cos((D.slopeDeg * Math.PI) / 180);
export const ROOF_DEG = D.slopeDeg;
export const TZ = D.box.z1 - D.terca / 2 + 0.02;  // centro das terças: 2 cm para fora da face da parede
export const H_BACK = D.box.hF - 2 * TZ * TAN;    // parede do fundo, mais baixa
/** Plano dos vales da telha (y absoluto) ao longo da profundidade z. */
export const roofY = (z) => FLOOR + H_BACK + D.terca + (z + TZ) * TAN;
/** Topo das paredes laterais e da divisória: embaixo das terças. */
export const sideTop = (z) => roofY(z) - D.terca;
export const DIV_X0 = D.box.div - D.box.t / 2, DIV_X1 = D.box.div + D.box.t / 2;
export const ROOF_X = [D.roof.x0, D.roof.x0 + D.roof.w + D.roof.cutW - D.roof.lap];
export const ROOF_Z = [-(D.roof.l * COS) / 2, (D.roof.l * COS) / 2];
// Centro das bocas: joelho de 90° no piso, 6 cm reto, joelho de 45° e boca de 12 cm a 45°.
export const MOUTH_Y = FLOOR + 0.056 + D.bendR * (1 - Math.SQRT1_2) + 0.12 * Math.SQRT1_2;
export const MOUTH_Z = D.tubeZ + D.bendR + 0.06 + D.bendR * Math.SQRT1_2 + 0.12 * Math.SQRT1_2;

/** Beirais medidos ao longo da telha, a partir do centro das terças (Brasilit: 25 a 40 cm sem calha). */
export function eave() { const e = (D.roof.l - (2 * TZ) / COS) / 2; return { front: e, back: e }; }

// Velocidade final de gotas de chuva no ar parado (Gunn e Kinzer, 1949).
export const DROP_VT = { '2 mm': 6.49, '5 mm': 9.09 };

const litersPerMeter = (Math.PI * (D.pipe.id / 2) ** 2) * 1000;

export const ASSUME = {
  dogs: 2, dogKg: 15, mlPerKgDay: 60,             // HIPÓTESE: consumo de água de referência
  kibbleKgPerL: 0.40,                              // HIPÓTESE: densidade aparente da ração (medir)
  foodGPerDogDay: 300,                             // HIPÓTESE: cão de 15 kg, conferir a embalagem
  shelterKg: 100,                                  // HIPÓTESE: palete, paredes, 2 telhas e tubos cheios
  windCf: 1.2,                                     // coeficiente de arrasto de caixa (simplificado)
  upliftCp: 1.0,                                   // sucção na telha (simplificado)
  serviceKg: 130,                                  // HIPÓTESE: ponto montado + um cão de 30 kg dentro
};

export const PBR_RACK_KG = 1200;                   // ABRAS: carga do PBR apoiado só nas bordas de 1,00 m

export const q = (vMs) => 0.613 * vMs * vMs;     // pressão dinâmica, NBR 6123 (Pa)
const kmh = (vMs) => vMs * 3.6;

export function calcs(a = ASSUME) {
  const waterL = litersPerMeter * D.pipe.len;
  const foodKg = waterL * a.kibbleKgPerL;
  const drinkLDay = (a.dogs * a.dogKg * a.mlPerKgDay) / 1000;
  const eatKgDay = (a.dogs * a.foodGPerDogDay) / 1000;
  const roofW = ROOF_X[1] - ROOF_X[0], roofArea = roofW * D.roof.l;
  const roofKg = D.roof.massKg * (1 + D.roof.cutW / D.roof.w);
  // Vento que levantaria a telha solta: peso = q · Cp · A
  const vLift = Math.sqrt((roofKg * 9.81) / (roofArea * a.upliftCp * 0.613));
  // Vento de frente empurra o ponto para trás: gira sobre a borda de trás dos blocos.
  const faceH = D.pallet.h + (D.box.hF + H_BACK) / 2;
  const faceA = D.pallet.w * faceH;
  const h = faceH / 2;                                         // centro da área acima do topo dos blocos
  const cgZ = -0.05;                                          // HIPÓTESE: quase no centro, telha cai para o fundo
  const pivotZ = -(D.blockZ + D.block.d / 2);
  const vTip = Math.sqrt((a.shelterKg * 9.81 * (cgZ - pivotZ)) / (0.613 * a.windCf * faceA * h));
  const capTop = FLOOR + 0.056 + D.bendR - 0.01 + D.pipe.len + 0.02;
  // Chuva de frente: o raio que sai do centro da boca passa por baixo da verga da abertura.
  const rainDeg = (Math.atan2(D.box.z1 - MOUTH_Z, FLOOR + D.lintel - MOUTH_Y) * 180) / Math.PI;
  const rainWind = Object.fromEntries(Object.entries(DROP_VT).map(([k, vt]) => [k, vt * Math.tan((rainDeg * Math.PI) / 180) * 3.6]));
  const shelter = { w: DIV_X0 - D.box.x0 - D.box.t, d: D.box.z1 - D.box.z0 - 2 * D.box.t, h: D.ceil };
  return {
    litersPerMeter, waterL, foodKg, drinkLDay, eatKgDay,
    waterDays: waterL / drinkLDay, foodDays: foodKg / eatKgDay,
    roofArea, roofKg, shelterKg: a.shelterKg, vLiftKmh: kmh(vLift), vTipKmh: kmh(vTip),
    eave: eave(), roofDeg: ROOF_DEG, floor: FLOOR, rainDeg, rainWind, shelter,
    fillGap: roofY(D.tubeZ) - capTop, capTop,
    palletUse: a.serviceKg / PBR_RACK_KG, mouthY: MOUTH_Y,
    atmColumnM: 101325 / (1000 * 9.81),
  };
}

// Preços pesquisados em 28/11/2026 (lojas online; variam por região).
export const BOM = [
  { item: 'Telha ondulada Brasilit 1,53 × 1,10 m, 6 mm (uma inteira, outra cortada com 40 cm)', qty: '2', price: [126, 160], src: 'Magazine Luiza (R$ 63 no Pix a R$ 80)' },
  { item: 'Tubo de esgoto PVC 100 mm, barra de 3 m', qty: '1', price: [66, 70], src: 'Telhanorte' },
  { item: 'Joelho 90° esgoto 100 mm', qty: '2', price: [16, 18], src: 'Telhanorte' },
  { item: 'Joelho 45° esgoto 100 mm', qty: '2', price: [22, 30], src: 'Telhanorte' },
  { item: 'Tampão (cap) 100 mm, um azul e um marrom', qty: '2', price: [24, 28], src: 'Mercado Livre' },
  { item: 'Palete PBR usado: um de base, outro desmontado para as tábuas', qty: '2', price: [0, 80], src: 'doação ou MF Rural (R$ 25–40 cada)' },
  { item: 'Caibro 5 × 5 cm (terças), sarrafo, parafusos, fita perfurada, 2 dobradiças e 1 ferrolho', qty: '1 lote', price: [50, 90], src: 'estimativa, não pesquisado' },
  { item: 'Blocos de concreto, isopor, caixas de leite, câmara de pneu', qty: '4 blocos e sobras', price: [0, 20], src: 'reaproveitado' },
];
export const total = () => BOM.reduce((s, r) => [s[0] + r.price[0], s[1] + r.price[1]], [0, 0]);
