// Ponto PetLife v1: medidas e contas. Fonte única para o modelo 3D, a página e os testes.
// Unidades: metros, quilos, litros, segundos. HIPÓTESE = valor a medir no primeiro ponto montado.

export const D = {
  block: { w: 0.39, h: 0.14, d: 0.19 },          // bloco de concreto 14 × 19 × 39 cm, deitado
  pallet: { w: 1.50, d: 1.00, h: 0.144 },         // palete PBR de 1,20 m + extensão lateral de 30 cm
  box: { w: 0.85, d: 0.68, hFront: 0.80, hBack: 0.60, t: 0.02 },
  door: { w: 0.30, h: 0.40, sill: 0.08 },
  gap: 0.10,                                      // vão do telhado duplo
  roof: { w: 1.10, l: 1.22, t: 0.006, amp: 0.025, massKg: 16.3 }, // Brasilit ondulada 6 mm
  pipe: { od: 0.100, id: 0.0964, len: 0.80 },     // PVC esgoto DN100, trecho vertical
  bendR: 0.07,
};

export const FLOOR = D.block.h + D.pallet.h;     // altura do piso: 0,284 m
export const BOX_BACK_Z = -D.pallet.d / 2;
export const BOX_FRONT_Z = BOX_BACK_Z + D.box.d;
export const BOX_X0 = -D.pallet.w / 2, BOX_X1 = BOX_X0 + D.box.w;
export const SLOPE = (D.box.hFront - D.box.hBack) / D.box.d;
export const ROOF_DEG = (Math.atan(SLOPE) * 180) / Math.PI;
export const wallTop = (z) => FLOOR + D.box.hBack + (z - BOX_BACK_Z) * SLOPE;

// Beiral de cada ponta, medido ao longo da telha.
export function eave() {
  const run = D.box.d / Math.cos(Math.atan(SLOPE));
  return (D.roof.l - run) / 2;
}

const litersPerMeter = (Math.PI * (D.pipe.id / 2) ** 2) * 1000;

export const ASSUME = {
  dogs: 2, dogKg: 15, mlPerKgDay: 60,             // HIPÓTESE: consumo de água de referência
  kibbleKgPerL: 0.40,                              // HIPÓTESE: densidade aparente da ração (medir)
  foodGPerDogDay: 300,                             // HIPÓTESE: cão de 15 kg, conferir a embalagem
  shelterKg: 70,                                   // HIPÓTESE: abrigo, extensão lateral e suporte dos tubos
  windCf: 1.2,                                     // coeficiente de arrasto de caixa (simplificado)
  upliftCp: 1.0,                                   // sucção na telha (simplificado)
};

export const q = (vMs) => 0.613 * vMs * vMs;     // pressão dinâmica, NBR 6123 (Pa)
const kmh = (vMs) => vMs * 3.6;

export function calcs(a = ASSUME) {
  const waterL = litersPerMeter * D.pipe.len;
  const foodL = litersPerMeter * D.pipe.len;
  const foodKg = foodL * a.kibbleKgPerL;
  const drinkLDay = (a.dogs * a.dogKg * a.mlPerKgDay) / 1000;
  const eatKgDay = (a.dogs * a.foodGPerDogDay) / 1000;
  const roofArea = D.roof.w * D.roof.l;
  // Vento que levantaria a telha solta: peso = q · Cp · A
  const vLift = Math.sqrt((D.roof.massKg * 9.81) / (roofArea * a.upliftCp * 0.613));
  // Vento de frente empurra o abrigo para trás: tomba sobre a borda de trás dos blocos.
  // Momento do vento q · Cf · A · h = momento do peso P · b (b = centro de massa até a borda).
  const faceA = D.box.w * (D.box.hFront + D.gap) + D.pallet.w * D.pallet.h;
  const h = FLOOR + (D.box.hFront + D.gap) / 2 - D.block.h;
  const cgZ = (BOX_BACK_Z + BOX_FRONT_Z) / 2;                 // HIPÓTESE: massa concentrada na casinha
  const pivotZ = -(0.38 + D.block.d / 2);                     // borda de trás dos blocos
  const b = cgZ - pivotZ;
  const vTip = Math.sqrt((a.shelterKg * 9.81 * b) / (0.613 * a.windCf * faceA * h));
  return {
    litersPerMeter, waterL, foodKg, drinkLDay, eatKgDay,
    waterDays: waterL / drinkLDay, foodDays: foodKg / eatKgDay,
    roofArea, shelterKg: a.shelterKg, vLiftKmh: kmh(vLift), vTipKmh: kmh(vTip),
    eave: eave(), roofDeg: ROOF_DEG, floor: FLOOR,
    atmColumnM: 101325 / (1000 * 9.81),
  };
}

// Preços pesquisados em 28/11/2026 (lojas online; variam por região).
export const BOM = [
  { item: 'Telha ondulada de fibrocimento 1,22 × 1,10 m, 6 mm', qty: '1', price: [54, 68], src: 'Telhanorte' },
  { item: 'Tubo de esgoto PVC 100 mm, barra de 3 m', qty: '1', price: [66, 70], src: 'Telhanorte' },
  { item: 'Joelho 90° esgoto 100 mm', qty: '2', price: [16, 18], src: 'Telhanorte' },
  { item: 'Joelho 45° esgoto 100 mm', qty: '2', price: [22, 30], src: 'Telhanorte' },
  { item: 'Tampão (cap) 100 mm', qty: '3', price: [36, 42], src: 'Mercado Livre' },
  { item: 'Palete PBR usado', qty: '2', price: [0, 80], src: 'doação ou MF Rural (R$ 25–40 cada)' },
  { item: 'Caibro 5 × 5 cm, sarrafo, parafusos, fita perfurada', qty: '1 lote', price: [40, 70], src: 'estimativa' },
  { item: 'Blocos de concreto, isopor, caixas de leite, câmara de pneu', qty: '6 blocos e sobras', price: [0, 30], src: 'reaproveitado' },
];
export const total = () => BOM.reduce((s, r) => [s[0] + r.price[0], s[1] + r.price[1]], [0, 0]);
