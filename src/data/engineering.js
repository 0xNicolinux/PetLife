// Ponto PetLife: medidas e contas. Fonte única para o modelo 3D, a página e os testes.
// Unidades: metros, quilos, litros. HIPÓTESE = valor a medir no primeiro ponto montado.

export const D = {
  block: { w: 0.39, h: 0.14, d: 0.19 },          // bloco de concreto 14 × 19 × 39 cm, deitado
  blockX: 0.42, blockZ: 0.38,                     // 4 blocos, sob as duas bordas de 1,00 m do palete
  pallet: { w: 1.20, d: 1.00, h: 0.144 },         // palete PBR, sem extensão
  box: { w: 0.85, d: 0.68, hLow: 0.60, hHigh: 0.84, t: 0.02 }, // parede baixa à esquerda, alta do lado dos tubos
  door: { w: 0.30, h: 0.40, sill: 0.08 },
  gap: 0.10,                                      // vão do telhado duplo
  roof: { l: 1.83, w: 1.10, amp: 0.025, massKg: 24.4, zc: -0.12, hi: 0.80 }, // Brasilit ondulada 6 mm 1,83 × 1,10
  pipe: { od: 0.100, id: 0.0964, len: 0.60 },     // PVC esgoto DN100 (interno ≈ 96 mm), trecho vertical
  bendR: 0.07,
  niche: { x1: 0.60, t: 0.02 },                    // paredes do nicho: lateral na borda do palete e fundo
  tubeX: { agua: 0.345, racao: 0.495 }, tubeZ: -0.30, // lado a lado, recuados para o fundo, entre paredes
  beamX: 0.42,                                    // viga da ponta alta da telha, entre os dois tubos
};

export const FLOOR = D.block.h + D.pallet.h;     // altura do piso: 0,284 m
export const BOX_BACK_Z = -D.pallet.d / 2;
export const BOX_FRONT_Z = BOX_BACK_Z + D.box.d;
export const BOX_X0 = -D.pallet.w / 2, BOX_X1 = BOX_X0 + D.box.w;
export const SLOPE = (D.box.hHigh - D.box.hLow) / D.box.w;   // a chuva escorre para a esquerda, longe da comida
export const COS = Math.cos(Math.atan(SLOPE));
export const ROOF_DEG = (Math.atan(SLOPE) * 180) / Math.PI;
export const wallTop = (x) => FLOOR + D.box.hLow + (x - BOX_X0) * SLOPE;
export const forroTop = (x) => wallTop(x) + 0.02 / COS;
export const roofLine = (x) => forroTop(x) + D.gap;           // plano dos vales da telha
export const ROOF_HI = D.roof.hi, ROOF_LO = ROOF_HI - D.roof.l * COS;
export const ROOF_Z = [D.roof.zc - D.roof.w / 2, D.roof.zc + D.roof.w / 2];
// Centro das bocas: joelho de 90° no piso, 6 cm reto, joelho de 45° e boca de 12 cm a 45°.
export const MOUTH_Y = FLOOR + 0.056 + D.bendR * (1 - Math.SQRT1_2) + 0.12 * Math.SQRT1_2;

/** Beirais medidos ao longo da telha: além da parede baixa e além da viga dos tubos. */
export function eave() { return { low: (BOX_X0 - ROOF_LO) / COS, high: (ROOF_HI - D.beamX - 0.025) / COS }; }

const litersPerMeter = (Math.PI * (D.pipe.id / 2) ** 2) * 1000;

export const ASSUME = {
  dogs: 2, dogKg: 15, mlPerKgDay: 60,             // HIPÓTESE: consumo de água de referência
  kibbleKgPerL: 0.40,                              // HIPÓTESE: densidade aparente da ração (medir)
  foodGPerDogDay: 300,                             // HIPÓTESE: cão de 15 kg, conferir a embalagem
  shelterKg: 70,                                   // HIPÓTESE: abrigo, telha, suporte e tubos cheios
  windCf: 1.2,                                     // coeficiente de arrasto de caixa (simplificado)
  upliftCp: 1.0,                                   // sucção na telha (simplificado)
  serviceKg: 110,                                  // HIPÓTESE: ponto montado + um cão de 30 kg dentro
};

export const PBR_RACK_KG = 1200;                   // ABRAS: carga do PBR apoiado só nas bordas de 1,00 m

export const q = (vMs) => 0.613 * vMs * vMs;     // pressão dinâmica, NBR 6123 (Pa)
const kmh = (vMs) => vMs * 3.6;

export function calcs(a = ASSUME) {
  const waterL = litersPerMeter * D.pipe.len;
  const foodKg = waterL * a.kibbleKgPerL;
  const drinkLDay = (a.dogs * a.dogKg * a.mlPerKgDay) / 1000;
  const eatKgDay = (a.dogs * a.foodGPerDogDay) / 1000;
  const roofArea = D.roof.w * D.roof.l;
  // Vento que levantaria a telha solta: peso = q · Cp · A
  const vLift = Math.sqrt((D.roof.massKg * 9.81) / (roofArea * a.upliftCp * 0.613));
  // Vento de frente empurra o ponto para trás: tomba sobre a borda de trás dos blocos.
  const faceA = D.box.w * ((D.box.hLow + D.box.hHigh) / 2 + D.gap) + 0.30 * 1.0 + D.pallet.w * D.pallet.h;
  const h = FLOOR + 0.45 - D.block.h;
  const cgZ = -0.16;                                          // HIPÓTESE: casinha e tubos no fundo do palete
  const pivotZ = -(D.blockZ + D.block.d / 2);
  const vTip = Math.sqrt((a.shelterKg * 9.81 * (cgZ - pivotZ)) / (0.613 * a.windCf * faceA * h));
  const capTop = FLOOR + 0.056 + D.bendR - 0.01 + D.pipe.len + 0.02;
  return {
    litersPerMeter, waterL, foodKg, drinkLDay, eatKgDay,
    waterDays: waterL / drinkLDay, foodDays: foodKg / eatKgDay,
    roofArea, shelterKg: a.shelterKg, vLiftKmh: kmh(vLift), vTipKmh: kmh(vTip),
    eave: eave(), roofDeg: ROOF_DEG, floor: FLOOR,
    fillGap: Math.min(...Object.values(D.tubeX).map((x) => roofLine(x) - capTop)),
    palletUse: a.serviceKg / PBR_RACK_KG, mouthY: MOUTH_Y,
    atmColumnM: 101325 / (1000 * 9.81),
  };
}

// Preços pesquisados em 28/11/2026 (lojas online; variam por região).
export const BOM = [
  { item: 'Telha ondulada de fibrocimento 1,83 × 1,10 m, 6 mm', qty: '1', price: [80, 90], src: 'Magazine Luiza' },
  { item: 'Tubo de esgoto PVC 100 mm, barra de 3 m', qty: '1', price: [66, 70], src: 'Telhanorte' },
  { item: 'Joelho 90° esgoto 100 mm', qty: '2', price: [16, 18], src: 'Telhanorte' },
  { item: 'Joelho 45° esgoto 100 mm', qty: '2', price: [22, 30], src: 'Telhanorte' },
  { item: 'Tampão (cap) 100 mm, um azul e um marrom', qty: '2', price: [24, 28], src: 'Mercado Livre' },
  { item: 'Palete PBR usado: um de base, outro desmontado para as tábuas', qty: '2', price: [0, 80], src: 'doação ou MF Rural (R$ 25–40 cada)' },
  { item: 'Caibro 5 × 5 cm, sarrafo, parafusos, fita perfurada', qty: '1 lote', price: [40, 70], src: 'estimativa' },
  { item: 'Blocos de concreto, isopor, caixas de leite, câmara de pneu', qty: '4 blocos e sobras', price: [0, 20], src: 'reaproveitado' },
];
export const total = () => BOM.reduce((s, r) => [s[0] + r.price[0], s[1] + r.price[1]], [0, 0]);
