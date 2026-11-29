// Estação PetLife: medidas e contas. Fonte única para o modelo 3D, a página e os testes.
// Unidades: metros, quilos, litros. ASSUME guarda o que é estimativa: precisa ser medido na primeira estação montada.

export const D = {
  // Bloco de concreto 14 × 19 × 39 cm deitado (14 cm de altura), com o lado de 39 cm na direção das tábuas de baixo do palete.
  block: { w: 0.39, h: 0.14, d: 0.19 },
  blockXs: [-0.555, 0.555],        // 3 blocos em cada borda de 1,00 m; os da direita avançam por baixo da extensão
  blockZs: [-0.4375, 0, 0.4375],   // um sob cada tábua de baixo do palete
  // Palete PBR-1 (manual ABRAS): 1,20 × 1,00 m, 137 mm de altura, 8 tábuas de cima de 1,20 m × 95 × 19 mm,
  // 3 tábuas de baixo de 1,20 m × 125 × 19 mm, 3 tábuas de ligação de 1,00 m × 125 × 19 mm e 9 tacos de 125 × 125 × 80 mm.
  pallet: { w: 1.20, d: 1.00, h: 0.137, x0: -0.75, kg: 27,
    top: { n: 8, w: 0.095, t: 0.019, l: 1.20 }, bot: { n: 3, w: 0.125, t: 0.019, l: 1.20 }, link: { n: 3, w: 0.125, t: 0.019, l: 1.00 }, taco: { w: 0.125, h: 0.080 } },
  ext: 0.30,                        // faixa de piso à direita do palete, montada com peças de outro palete: mesma altura de 137 mm
  // Um volume só sobre o palete e a extensão: abrigo à esquerda, divisória, compartimento da comida à direita.
  box: { x0: -0.75, x1: 0.75, z0: -0.50, z1: 0.50, t: 0.019, hF: 0.92, div: 0.05 },
  boardGap: 0.004,                  // junta entre tábuas das paredes
  slopeDeg: 8,                      // telhado cai para o fundo; a telha de 6 mm pede no mínimo 5°
  terca: 0.05,                      // caibro 5 × 5 cm em cima da parede da frente e da do fundo
  ceil: 0.74,                       // forro do abrigo, acima do piso
  door: { w: 0.30, h: 0.40, sill: 0.10, x0: -0.495 },
  lintel: 0.60,                     // altura da abertura do compartimento, medida a partir do piso do palete
  tray: { h: 0.019, boards: 10, gap: 0.003, bw: 0.095, z0: 0.4975 },   // piso solto do compartimento: 10 tábuas, de frente a fundo
  // Rampa: 8 tábuas de cima de palete (1,20 m) sobre 4 caibros na inclinação, mais 5 tábuas planas no chão como patamar.
  ramp: { w: 1.20, x0: -0.50, boards: 8, bw: 0.095, gap: 0.007, t: 0.019, stringer: 0.05, stringers: 4, landing: 5 },
  roof: { l: 1.53, w: 1.10, cutW: 0.65, lap: 0.05, amp: 0.025, massKg: 20.4, x0: -0.85 }, // Brasilit ondulada 6 mm 1,53 × 1,10
  pipe: { od: 0.100, id: 0.0964, len: 0.50 },  // PVC esgoto DN100 (interno ≈ 96 mm), trecho vertical
  mouth: { len: 0.08, straight: 0.06 },       // água: joelho 90°, pedaço reto, joelho 45° e boca subindo a 45°, cortada na horizontal
  scoop: { len: 0.24 },                       // ração: joelho 90° e colher na horizontal, cortada na diagonal do alto até o fundo
  bendR: 0.07,
  tubeX: { agua: 0.22, racao: 0.55 },
  // Tubos presos na tampa de trás por tacos de palete e cintas: tirar a tampa leva os dois.
  holder: { ys: [0.22, 0.48], h: 0.10 },
};

const T = D.pallet.top, B0 = D.pallet.bot, L0 = D.pallet.link;
export const FLOOR = D.block.h + D.pallet.h;      // altura do piso do palete: 0,277 m
export const PF = D.tray.h;                       // o piso de tábuas do compartimento fica uma tábua acima do palete
export const PITCH = T.w + D.boardGap;            // passo das tábuas das paredes
/** Centros das 8 tábuas de cima, de frente a fundo, distribuídas no 1,00 m do palete. */
export const TOP_Z = Array.from({ length: T.n }, (_, i) => D.box.z1 - T.w / 2 - (i * (D.pallet.d - T.w)) / (T.n - 1));
export const DIV_X0 = D.box.div - D.box.t / 2, DIV_X1 = D.box.div + D.box.t / 2;
export const TUBE_Z = D.box.z0 + D.box.t + D.pallet.taco.h + D.pipe.od / 2 + 0.002;   // tubo encostado no taco preso na tampa

/** Rampa: as tábuas vencem a altura do piso de tábuas. O ângulo sai da conta, não é escolhido. */
export const RAMP = (() => {
  const r = D.ramp, rise = FLOOR + PF, Ls = r.boards * r.bw + (r.boards - 1) * r.gap;
  let a = 0.35; for (let i = 0; i < 8; i++) a = Math.asin((rise - r.t * Math.cos(a)) / Ls);
  return { ...r, rise, Ls, a, deg: (a * 180) / Math.PI, run: Ls * Math.cos(a), apron: r.landing * r.bw + (r.landing - 1) * r.gap };
})();
export const TAN = Math.tan((D.slopeDeg * Math.PI) / 180), COS = Math.cos((D.slopeDeg * Math.PI) / 180);
export const ROOF_DEG = D.slopeDeg;
export const TZ = D.box.z1 - D.terca / 2 + 0.02;  // centro das terças: 2 cm para fora da face da parede
export const H_BACK = D.box.hF - 2 * TZ * TAN;    // parede do fundo, mais baixa
/** Plano dos vales da telha (y absoluto) ao longo da profundidade z. */
export const roofY = (z) => FLOOR + H_BACK + D.terca + (z + TZ) * TAN;
/** Topo das paredes laterais e da divisória: embaixo das terças. */
export const sideTop = (z) => roofY(z) - D.terca;
export const ROOF_X = [D.roof.x0, D.roof.x0 + D.roof.w + D.roof.cutW - D.roof.lap];
export const ROOF_Z = [-(D.roof.l * COS) / 2, (D.roof.l * COS) / 2];

// ---- bocas ----
const RO = D.pipe.od / 2, RI = D.pipe.id / 2, RJ = 0.056;   // raio externo do tubo, interno e externo do joelho
export const YH = FLOOR + PF + RJ;                // centro do trecho horizontal dos joelhos
// Água: joelho de 90°, pedaço reto, joelho de 45° e boca a 45°, cortada na horizontal.
const ELBOW_END_Y = YH + D.bendR * (1 - Math.SQRT1_2);
export const MOUTH_Y = ELBOW_END_Y + D.mouth.len * Math.SQRT1_2;
export const MOUTH_Z = TUBE_Z + D.bendR + D.mouth.straight + D.bendR * Math.SQRT1_2 + D.mouth.len * Math.SQRT1_2;
/** O corte é um plano horizontal na altura do centro da boca: a borda inteira fica nessa altura. */
export const MOUTH_RIM_Y = MOUTH_Y;
/** O ar entra no tubo quando a água desce até o alto do furo do trecho horizontal: é ali que o nível para. */
export const WATER_Y = YH + RI;
/** Comprimento do trecho de tubo da boca, medido na ponta que avança. */
export const MOUTH_PIECE = D.mouth.len + RO;
// Ração: colher horizontal saindo do joelho de 90°. O corte desce do alto do tubo, no joelho, até o fundo, na ponta.
export const SCOOP_Z0 = TUBE_Z + D.bendR;          // início da colher
export const SCOOP_DEG = (Math.atan((2 * RO) / D.scoop.len) * 180) / Math.PI;

/** Beirais medidos ao longo da telha, a partir do centro das terças (Brasilit: 25 a 40 cm sem calha). */
export function eave() { const e = (D.roof.l - (2 * TZ) / COS) / 2; return { front: e, back: e }; }

// Velocidade final de gotas de chuva no ar parado (Gunn e Kinzer, 1949).
export const DROP_VT = { '2 mm': 6.49, '5 mm': 9.09 };

const litersPerMeter = (Math.PI * RI ** 2) * 1000;

export const ASSUME = {
  dogs: 2, dogKg: 15, cats: 3, catKg: 4,  // ESTIMATIVA: quantos animais usam a estação
  kibbleKgPerL: 0.40,                     // ESTIMATIVA: densidade aparente da ração (pesar)
  kibbleKcalPerKg: 3500,                  // ESTIMATIVA: energia da ração; está na embalagem
  repose: 30,                             // ESTIMATIVA: ângulo de repouso da ração; grãos ficam entre 25 e 40°
  woodKgPerM3: 500,                       // ESTIMATIVA: madeira de palete
  windCf: 1.2,                            // coeficiente de arrasto de caixa (simplificado)
  upliftCp: 1.0,                          // sucção na telha (simplificado)
  heatK: 30,                              // aquecimento do ar dentro do tubo num dia quente, em graus
};

// Fluidos de manutenção (Manual Merck Veterinário): cão 132 × massa^0,75 mL/dia; gato 80 × massa^0,75 mL/dia.
export const dogWaterL = (kg) => (132 * kg ** 0.75) / 1000;
export const catWaterL = (kg) => (80 * kg ** 0.75) / 1000;
// Energia de manutenção de cão adulto: média de 142,8 kcal × massa^0,75 por dia, faixa de 95 a 200 (Bermingham et al., 2014).
export const DOG_KCAL = { mean: 142.8, lo: 95, hi: 200 };
// Referência de campo: Dias d'Ávila (BA) gasta 50 kg de ração por mês em 6 pontos (BNews).
export const REF_FOOD = { kgMonth: 50, points: 6 };

export const PBR_RACK_KG = 1200;                   // ABRAS: carga do PBR com apoio contínuo nas bordas de 1,00 m

/** Madeira que o modelo usa, medida peça por peça no modelo 3D pelo teste "lista de madeira". */
export const WOOD = { topM: 78.3, wideM: 1.9, tacos: 7 };
/** Área de tábua que um palete desmontado dá: 8 tábuas de cima e 6 largas, com 20% de perda em pregos e rachas. As largas servem nas paredes também. */
export const PALLET_BOARD_M2 = (T.n * T.l * T.w + B0.n * B0.l * B0.w + L0.n * L0.l * L0.w) * 0.8;
export const palletsToTake = (w = WOOD) => Math.ceil(Math.max((w.topM * T.w + w.wideM * B0.w) / PALLET_BOARD_M2, w.tacos / 9));

export const q = (vMs) => 0.613 * vMs * vMs;     // pressão dinâmica, NBR 6123 (Pa)
const kmh = (vMs) => vMs * 3.6;

export function calcs(a = ASSUME) {
  const waterL = litersPerMeter * D.pipe.len;
  const foodKg = waterL * a.kibbleKgPerL;
  const dogDrink = a.dogs * dogWaterL(a.dogKg), catDrink = a.cats * catWaterL(a.catKg);
  const dogKcal = DOG_KCAL.mean * a.dogKg ** 0.75;
  const foodKgDay = (a.dogs * dogKcal) / a.kibbleKcalPerKg;
  const refKgDay = REF_FOOD.kgMonth / REF_FOOD.points / 30;
  const roofW = ROOF_X[1] - ROOF_X[0], roofArea = roofW * D.roof.l;
  const roofKg = D.roof.massKg * (1 + D.roof.cutW / D.roof.w);
  // Vento que levantaria a telha solta: a sucção (q · Cp · A) vence a parte do peso perpendicular à telha.
  const vLift = Math.sqrt((roofKg * 9.81 * COS) / (roofArea * a.upliftCp * 0.613));
  // Peso: palete inteiro (ABRAS), madeira medida no modelo, telhas, caibros e tubos cheios.
  const boardKg = (WOOD.topM * T.w * T.t + WOOD.wideM * B0.w * B0.t + WOOD.tacos * D.pallet.taco.w ** 2 * D.pallet.taco.h) * a.woodKgPerM3;
  const caibroM = 2 * (D.box.x1 - D.box.x0) + 2 * D.box.hF + 2 * H_BACK + D.ramp.stringers * RAMP.Ls;
  const caibroKg = caibroM * D.terca ** 2 * a.woodKgPerM3;
  const tubesKg = waterL + foodKg + 2 * 1.2;      // ESTIMATIVA: 1,2 kg de PVC por conjunto
  const stationKg = D.pallet.kg + boardKg + caibroKg + roofKg + tubesKg;
  // Vento de frente empurra a estação para trás: gira sobre a borda de trás dos blocos, no topo deles.
  const faceH = D.pallet.h + (D.box.hF + H_BACK) / 2;
  const faceA = (D.box.x1 - D.box.x0) * faceH;
  const h = faceH / 2;
  const cgZ = -0.05;                                          // ESTIMATIVA: quase no centro; a telha cai para o fundo
  const pivotZ = Math.min(...D.blockZs) - D.block.d / 2;
  const vTip = Math.sqrt((stationKg * 9.81 * (cgZ - pivotZ)) / (0.613 * a.windCf * faceA * h));
  // Chuva de frente: o raio que sai da água ou da ração e passa rente à verga. Vale o pior dos dois.
  const verga = FLOOR + D.lintel;
  const rainAt = (y, z) => (Math.atan2(D.box.z1 - z, verga - y) * 180) / Math.PI;
  const kibbleRun = (2 * RI) / Math.tan((a.repose * Math.PI) / 180);   // até onde a ração avança na colher antes de tocar o fundo
  const rainWater = rainAt(MOUTH_Y, MOUTH_Z), rainFood = rainAt(YH - RI, SCOOP_Z0 + kibbleRun);
  const rainDeg = Math.min(rainWater, rainFood);
  const rainWind = Object.fromEntries(Object.entries(DROP_VT).map(([k, vt]) => [k, vt * Math.tan((rainDeg * Math.PI) / 180) * 3.6]));
  const shelter = { w: DIV_X0 - D.box.x0 - D.box.t, d: D.box.z1 - D.box.z0 - 2 * D.box.t, h: D.ceil };
  // Folga da boca da água: volume entre o nível de equilíbrio e a borda (corte horizontal de um tubo a 45°).
  const mouthMarginL = Math.PI * RI * RI * Math.SQRT2 * (MOUTH_RIM_Y - WATER_Y) * 1000;
  // Ar preso no alto do tubo esquenta e empurra água para fora: pior caso com metade do tubo de ar.
  const heatPushL = (waterL / 2) * (a.heatK / 300);
  // Tampa de trás com os dois conjuntos.
  const lidKg = ((D.box.x1 - DIV_X1) * H_BACK * D.box.t + 4 * D.pallet.taco.w ** 2 * D.pallet.taco.h) * a.woodKgPerM3;
  return {
    litersPerMeter, waterL, foodKg, dogDrink, catDrink, dogs: a.dogs, dogKg: a.dogKg, cats: a.cats, catKg: a.catKg,
    waterDaysDogs: waterL / dogDrink, waterDaysCats: waterL / catDrink,
    dogKcal, foodKgDay, foodDays: foodKg / foodKgDay, refKgDay, kcalPerKg: a.kibbleKcalPerKg,
    roofArea, roofKg, stationKg, boardKg, caibroM, vLiftKmh: kmh(vLift), vTipKmh: kmh(vTip),
    eave: eave(), roofDeg: ROOF_DEG, floor: FLOOR, ramp: RAMP, rainDeg, rainWater, rainFood, rainWind, shelter,
    palletUse: (stationKg + 30) / PBR_RACK_KG, mouthY: MOUTH_Y, waterY: WATER_Y,
    atmColumnM: 101325 / (1000 * 9.81), mouthMarginL, heatPushL, kibbleRun, scoopDeg: SCOOP_DEG, repose: a.repose,
    lidKg, lidFullKg: lidKg + waterL + foodKg + 2 * 1.2, waterUnitKg: waterL + 1.2,
    pallets: palletsToTake(),
  };
}

// Lista de peças. Sem preços: variam de uma região para outra. `k` liga a peça aos passos da montagem.
export const BOM = [
  { k: 'bloco', item: 'Bloco de concreto 14 × 19 × 39 cm', qty: '6', use: 'Deitados, três sob cada borda de 1,00 m do palete, um sob cada tábua de baixo.' },
  { k: 'palete', item: 'Palete PBR 1,20 × 1,00 m', qty: `1 inteiro e ${palletsToTake()} para desmontar`, use: `O inteiro é a base. Os outros dão as tábuas: o modelo usa cerca de ${Math.round(WOOD.topM)} m de tábua de 95 mm, ${String(WOOD.wideM).replace('.', ',')} m das largas e ${WOOD.tacos} tacos; a conta já perde 20% em pregos e rachas. Estimativa: ninguém montou ainda.` },
  { k: 'caibro', item: 'Caibro 5 × 5 cm', qty: 'cerca de 10 m', use: 'Duas terças de 1,50 m, quatro prumos de canto e quatro vigas da rampa.' },
  { k: 'telha', item: 'Telha ondulada de fibrocimento 6 mm, 1,53 × 1,10 m', qty: '2', use: `Uma inteira e outra cortada com ${Math.round(D.roof.cutW * 100)} cm de largura.` },
  { k: 'tubo', item: 'Tubo de esgoto PVC 100 mm, barra de 3 m', qty: '1', use: `Dá 2 trechos de ${Math.round(D.pipe.len * 100)} cm, 1 de ${Math.round(D.mouth.straight * 100)} cm, a boca da água e a colher da ração.` },
  { k: 'j90', item: 'Joelho de esgoto 100 mm, 90°', qty: '2', use: 'Um embaixo de cada tubo.' },
  { k: 'j45', item: 'Joelho de esgoto 100 mm, 45°', qty: '1', use: 'Só na água: levanta a boca acima do nível.' },
  { k: 'tampao', item: 'Tampão (cap) de esgoto 100 mm', qty: '2', use: 'Azul na água, sempre fechado. Marrom na ração, abre para encher.' },
  { k: 'cinta', item: 'Cinta com fecho rápido', qty: '4', use: 'Duas por tubo, em volta do tubo e do taco. Abre à mão. Qual tipo aguenta sol e chuva é hipótese a testar.' },
  { k: 'tramela', item: 'Tramela (taramela) de madeira ou metal', qty: '2', use: 'Seguram a tampa de trás no alto.' },
  { k: 'ferrolho', item: 'Ferrolho', qty: '1', use: 'Tranca a tampa de trás. Aceita cadeado.' },
  { k: 'puxador', item: 'Puxador', qty: '2', use: 'Para carregar a tampa com os tubos.' },
  { k: 'ripa', item: 'Ripa de madeira, cerca de 1,14 m', qty: '4', use: 'Pegada na rampa.' },
  { k: 'parafuso', item: 'Parafusos para madeira e para telha', qty: 'o que for preciso', use: 'Telha parafusada nas terças, na crista da onda, com arruela de vedação.' },
  { k: 'cortina', item: 'Tiras flexíveis para a porta', qty: 'o que for preciso', use: 'Material reaproveitado que não rache nem prenda o animal.' },
  { k: 'placa', item: 'Placa de identificação', qty: '1', use: 'Nome e telefone de quem cuida e a ração usada.' },
  { k: 'palha', item: 'Palha seca', qty: 'o que for preciso', use: 'Cama do abrigo, no lugar de cobertor.' },
];

// ---- Adaptação à região -------------------------------------------------------
/**
 * Confere o projeto contra dois números do clima de quem vai instalar. Os dois são opcionais.
 * vRain: vento em km/h num dia de chuva forte; tmin: temperatura mínima do ano em °C.
 */
export function regionalChecks(inp, K = calcs()) {
  const out = [], n = (x) => x !== '' && x != null && Number.isFinite(Number(x)) ? Number(x) : null;
  const fmt = (v, d = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const vRain = n(inp.vRain), tmin = n(inp.tmin);

  if (vRain != null && vRain >= 0) {
    const a2 = (Math.atan(vRain / 3.6 / DROP_VT['2 mm']) * 180) / Math.PI, a5 = (Math.atan(vRain / 3.6 / DROP_VT['5 mm']) * 180) / Math.PI;
    const lim2 = K.rainWind['2 mm'], lim5 = K.rainWind['5 mm'];
    if (vRain <= lim2) out.push({ k: 'chuva', s: 'ok', t: 'A chuva não chega à comida nem à água', d: `Com ${fmt(vRain)} km/h as gotas chegam inclinadas ${fmt(a5)}° a ${fmt(a2)}°. A frente protege até ${fmt(K.rainDeg)}°.` });
    else if (vRain <= lim5) out.push({ k: 'chuva', s: 'atencao', t: 'Chuva fina pode chegar às bocas', d: `Com ${fmt(vRain)} km/h as gotas finas (2 mm) chegam inclinadas ${fmt(a2)}°, acima dos ${fmt(K.rainDeg)}° que a frente protege. As grossas (5 mm, ${fmt(a5)}°) ainda não chegam. A ração da ponta da colher pode molhar: recolha a molhada.` });
    else out.push({ k: 'chuva', s: 'atencao', t: 'A chuva vai respingar nas bocas', d: `Com ${fmt(vRain)} km/h as gotas chegam inclinadas ${fmt(a5)}° a ${fmt(a2)}°, acima dos ${fmt(K.rainDeg)}° que a frente protege. Procure um lugar com muro ou parede do lado de onde vem o vento.` });
    if (vRain >= K.vTipKmh) out.push({ k: 'vento', s: 'atencao', t: 'Amarre o palete aos blocos', d: `A conta simplificada diz que a estação tombaria com cerca de ${fmt(K.vTipKmh)} km/h, com um peso estimado de ${fmt(K.stationKg)} kg.` });
  }

  if (tmin != null) {
    if (tmin <= 0) out.push({ k: 'frio', s: 'atencao', t: 'A água do tubo pode congelar', d: `Com mínima de ${fmt(tmin)} °C a água congela, se expande e pode rachar o tubo. Este bebedouro nunca foi testado no gelo. A Alley Cat Allies indica proteger a água do vento.` });
    if (tmin <= 10) out.push({ k: 'frio', s: 'info', t: 'Prepare o abrigo para o frio', d: 'Palha seca no chão, nunca cobertor ou tapete que retenha umidade, e isolamento nas paredes e na base (Alley Cat Allies, Humane World).' });
  }
  return out;
}
