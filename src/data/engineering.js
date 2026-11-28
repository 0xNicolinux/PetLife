// Estação PetLife: medidas e contas. Fonte única para o modelo 3D, a página e os testes.
// Unidades: metros, quilos, litros. HIPÓTESE = valor a medir no primeiro ponto montado.

export const D = {
  block: { w: 0.19, h: 0.14, d: 0.39 },          // bloco de concreto 14 × 19 × 39 cm, deitado, com o lado de 39 cm ao longo do palete
  blockXs: [-0.655, 0.355, 0.655], blockZ: 0.30, // 3 pares: borda esquerda do palete, borda direita e ponta da extensão
  pallet: { w: 1.20, d: 1.00, h: 0.144, x0: -0.75 }, // palete PBR
  ext: 0.30,                                      // extensão do piso à direita do palete, sobre duas vigas
  extBeam: { h: 0.122, d: 0.06 },
  // Um volume só sobre o palete e a extensão: abrigo à esquerda, divisória, compartimento da comida à direita.
  box: { x0: -0.75, x1: 0.75, z0: -0.50, z1: 0.50, t: 0.02, hF: 0.92, div: 0.05 },
  slopeDeg: 8,                                    // telhado cai para o fundo; a 6 mm pede no mínimo 5°
  terca: 0.05,                                    // caibro 5 × 5 cm em cima da parede da frente e da do fundo
  ceil: 0.74,                                     // forro do abrigo, acima do piso
  door: { w: 0.30, h: 0.40, sill: 0.10, x0: -0.495 },
  lintel: 0.60,                                   // altura da abertura do compartimento, medida do palete (sobram 58 cm acima do piso de tábuas)
  tray: { h: 0.02, w: 0.664, boards: 9, gap: 0.004, bw: 0.105 }, // piso solto do compartimento: 9 tábuas de palete de 66 cm, de frente a fundo
  ramp: { w: 1.40, x0: -0.70, boards: 8, bw: 0.105, gap: 0.007, t: 0.022, stringer: 0.045, stringers: 4, landing: 5 }, // rampa de 8 tábuas de 1,40 m sobre 4 vigas cortadas na inclinação, mais 5 tábuas planas no chão como patamar
  roof: { l: 1.53, w: 1.10, cutW: 0.65, lap: 0.05, amp: 0.025, massKg: 20.4, x0: -0.85 }, // Brasilit ondulada 6 mm 1,53 × 1,10
  pipe: { od: 0.100, id: 0.0964, len: 0.50 },     // PVC esgoto DN100 (interno ≈ 96 mm), trecho vertical
  mouth: { len: 0.08 },                           // boca: comprimento no meio do corte; o corte é na horizontal, a 45° do eixo, e deixa a borda de baixo avançar como uma colher
  bendR: 0.07,
  tubeX: { agua: 0.22, racao: 0.55 }, tubeZ: -0.30, // um em cada lado do compartimento
};

export const FLOOR = D.block.h + D.pallet.h;     // altura do piso: 0,284 m
export const PF = D.tray.h;                      // o piso de tábuas do compartimento da comida fica 2 cm acima do palete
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
export const DIV_X0 = D.box.div - D.box.t / 2, DIV_X1 = D.box.div + D.box.t / 2;
export const ROOF_X = [D.roof.x0, D.roof.x0 + D.roof.w + D.roof.cutW - D.roof.lap];
export const ROOF_Z = [-(D.roof.l * COS) / 2, (D.roof.l * COS) / 2];
// Centro das bocas: joelho de 90° no piso, 6 cm reto, joelho de 45° e boca a 45°, cortada na horizontal.
const ELBOW_END_Y = FLOOR + PF + 0.056 + D.bendR * (1 - Math.SQRT1_2);
export const MOUTH_Y = ELBOW_END_Y + D.mouth.len * Math.SQRT1_2;
export const MOUTH_Z = D.tubeZ + D.bendR + 0.06 + D.bendR * Math.SQRT1_2 + D.mouth.len * Math.SQRT1_2;
/** O corte é um plano horizontal na altura do centro da boca: a borda inteira fica nessa altura. */
export const MOUTH_RIM_Y = MOUTH_Y;
/** Comprimento do trecho de tubo da boca, medido na ponta que avança. */
export const MOUTH_PIECE = D.mouth.len + D.pipe.od / 2;

/** Beirais medidos ao longo da telha, a partir do centro das terças (Brasilit: 25 a 40 cm sem calha). */
export function eave() { const e = (D.roof.l - (2 * TZ) / COS) / 2; return { front: e, back: e }; }

// Velocidade final de gotas de chuva no ar parado (Gunn e Kinzer, 1949).
export const DROP_VT = { '2 mm': 6.49, '5 mm': 9.09 };

const litersPerMeter = (Math.PI * (D.pipe.id / 2) ** 2) * 1000;

export const ASSUME = {
  dogs: 2, dogKg: 15,                              // HIPÓTESE: quantos animais e de que peso usam a estação
  kibbleKgPerL: 0.40,                              // HIPÓTESE: densidade aparente da ração (medir)
  shelterKg: 130,                                  // HIPÓTESE: palete, extensão, paredes, 2 telhas e tubos cheios
  windCf: 1.2,                                     // coeficiente de arrasto de caixa (simplificado)
  upliftCp: 1.0,                                   // sucção na telha (simplificado)
  serviceKg: 170,                                  // HIPÓTESE: estação montada + um cão de 30 kg dentro
};

// Referência de consumo de ração: Dias d'Ávila (BA) gasta 50 kg por mês em 6 pontos (BNews).
export const REF_FOOD = { kgMonth: 50, points: 6 };
// Água: manutenção de cão = 132 × massa^0,75 mL por dia, faixa de 2 a 70 kg (Manual Merck Veterinário).
export const dogWaterL = (kg) => (132 * kg ** 0.75) / 1000;

export const PBR_RACK_KG = 1200;                   // ABRAS: carga do PBR apoiado só nas bordas de 1,00 m

export const q = (vMs) => 0.613 * vMs * vMs;     // pressão dinâmica, NBR 6123 (Pa)
const kmh = (vMs) => vMs * 3.6;

export function calcs(a = ASSUME) {
  const waterL = litersPerMeter * D.pipe.len;
  const foodKg = waterL * a.kibbleKgPerL;
  const drinkLDay = a.dogs * dogWaterL(a.dogKg);
  const refKgDay = REF_FOOD.kgMonth / REF_FOOD.points / 30;
  const roofW = ROOF_X[1] - ROOF_X[0], roofArea = roofW * D.roof.l;
  const roofKg = D.roof.massKg * (1 + D.roof.cutW / D.roof.w);
  // Vento que levantaria a telha solta: peso = q · Cp · A
  const vLift = Math.sqrt((roofKg * 9.81) / (roofArea * a.upliftCp * 0.613));
  // Vento de frente empurra a estação para trás: gira sobre a borda de trás dos blocos.
  const faceH = D.pallet.h + (D.box.hF + H_BACK) / 2;
  const faceA = (D.box.x1 - D.box.x0) * faceH;
  const h = faceH / 2;                                         // centro da área acima do topo dos blocos
  const cgZ = -0.05;                                          // HIPÓTESE: quase no centro, telha cai para o fundo
  const pivotZ = -(D.blockZ + D.block.d / 2);
  const vTip = Math.sqrt((a.shelterKg * 9.81 * (cgZ - pivotZ)) / (0.613 * a.windCf * faceA * h));
  const capTop = FLOOR + PF + 0.056 + D.bendR - 0.01 + D.pipe.len + 0.02;
  // Chuva de frente: o raio que sai do centro da boca passa por baixo da verga da abertura.
  const rainDeg = (Math.atan2(D.box.z1 - MOUTH_Z, FLOOR + D.lintel - MOUTH_Y) * 180) / Math.PI;
  const rainWind = Object.fromEntries(Object.entries(DROP_VT).map(([k, vt]) => [k, vt * Math.tan((rainDeg * Math.PI) / 180) * 3.6]));
  const shelter = { w: DIV_X0 - D.box.x0 - D.box.t, d: D.box.z1 - D.box.z0 - 2 * D.box.t, h: D.ceil };
  return {
    litersPerMeter, waterL, foodKg, drinkLDay, refKgDay, dogKg: a.dogKg, dogs: a.dogs,
    waterDays: waterL / drinkLDay, foodDays: foodKg / refKgDay,
    roofArea, roofProjArea: roofArea * COS, roofKg, shelterKg: a.shelterKg, vLiftKmh: kmh(vLift), vTipKmh: kmh(vTip),
    eave: eave(), roofDeg: ROOF_DEG, floor: FLOOR, ramp: RAMP, rainDeg, rainWind, shelter,
    fillGap: roofY(D.tubeZ) - capTop, capTop,
    palletUse: a.serviceKg / PBR_RACK_KG, mouthY: MOUTH_Y,
    atmColumnM: 101325 / (1000 * 9.81),
  };
}

// Lista de peças. Sem preços: variam de uma região para outra.
export const BOM = [
  { item: 'Telha ondulada de fibrocimento 6 mm, 1,53 × 1,10 m', qty: '2', use: `Uma inteira e outra cortada com ${Math.round(D.roof.cutW * 100)} cm de largura. Brasilit, catálogo.` },
  { item: 'Palete PBR 1,20 × 1,00 m', qty: 'cerca de 8', use: 'Um inteiro é a base. Os outros são desmontados: o modelo usa cerca de 70 m de tábua de 10 cm nas paredes, no piso, na rampa e nas vigas, e um palete dá cerca de 10 tábuas de 1,00 m. Estimativa a conferir: nenhuma estação foi montada.' },
  { item: 'Bloco de concreto 14 × 19 × 39 cm', qty: '6', use: 'Deitados, em três pares: um sob cada borda de 1,00 m do palete e um sob a ponta da extensão.' },
  { item: 'Tubo de esgoto PVC 100 mm, barra de 3 m', qty: '1', use: 'Dá 2 trechos de 50 cm, 2 de 6 cm e 2 de 13 cm, estes com o corte na diagonal numa ponta.' },
  { item: 'Joelho de esgoto 100 mm, 90°', qty: '2', use: 'Um por tubo, no piso.' },
  { item: 'Joelho de esgoto 100 mm, 45°', qty: '2', use: 'Um por tubo, forma a boca.' },
  { item: 'Tampão (cap) de esgoto 100 mm', qty: '2', use: 'Um no alto de cada tubo, sem colar. O da água fica sempre fechado, com anel de borracha; o da ração abre para encher.' },
  { item: 'Caibro 5 × 5 cm', qty: `2 de ${nfm(D.box.x1 - D.box.x0)} m e 4 de canto`, use: `Terças do telhado e prumos de canto: 2 de ${nfm(D.box.hF)} m e 2 de ${nfm(H_BACK)} m.` },
  { item: 'Travessa de madeira e cinta com fecho rápido', qty: '2 travessas, 4 cintas', use: 'Prendem os tubos: uma travessa na divisória, outra na parede direita. A cinta abre à mão para tirar o tubo; o tipo de cinta que resiste a sol e água é hipótese a testar.' },
  { item: 'Ripas de madeira', qty: '4 de 94 cm', use: 'Pegada na rampa.' },
  { item: 'Dobradiça', qty: '2', use: 'Tampa de trás do compartimento da comida.' },
  { item: 'Ferrolho', qty: '1', use: 'Fecha a tampa de trás.' },
  { item: 'Parafusos para madeira e para telha', qty: 'o que for preciso', use: 'Telhas parafusadas nas terças, na crista da onda.' },
  { item: 'Tiras flexíveis para a cortina da porta', qty: 'o que for preciso', use: 'Material reaproveitado que não rache nem prenda o animal.' },
  { item: 'Placa de identificação', qty: '1', use: 'Com nome e telefone de quem cuida e a ração usada.' },
  { item: 'Palha seca', qty: 'o que for preciso', use: 'Cama do abrigo. Humane World recomenda palha, não cobertor.' },
];
function nfm(v) { return v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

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
    if (vRain <= lim2) out.push({ k: 'chuva', s: 'ok', t: 'A chuva não chega à comida nem à água', d: `Com ${fmt(vRain)} km/h as gotas chegam inclinadas ${fmt(a5)}° a ${fmt(a2)}°. A parte da frente protege até ${fmt(K.rainDeg)}°.` });
    else if (vRain <= lim5) out.push({ k: 'chuva', s: 'atencao', t: 'Chuva fina pode chegar às bocas', d: `Com ${fmt(vRain)} km/h as gotas finas (2 mm) chegam inclinadas ${fmt(a2)}°, acima dos ${fmt(K.rainDeg)}° que a frente protege. As gotas grossas (5 mm, ${fmt(a5)}°) ainda não chegam. A boca da ração tem capa; a da água pode respingar.` });
    else out.push({ k: 'chuva', s: 'atencao', t: 'A chuva vai respingar nas bocas', d: `Com ${fmt(vRain)} km/h as gotas chegam inclinadas ${fmt(a5)}° a ${fmt(a2)}°, acima dos ${fmt(K.rainDeg)}° que a frente protege. Procure um lugar com muro ou parede do lado de onde vem o vento.` });
    if (vRain >= K.vTipKmh) out.push({ k: 'vento', s: 'atencao', t: 'Amarre o palete aos blocos', d: `A conta simplificada diz que a estação tombaria com cerca de ${fmt(K.vTipKmh)} km/h, usando um peso estimado de ${fmt(K.shelterKg)} kg.` });
  }

  if (tmin != null) {
    if (tmin <= 0) out.push({ k: 'frio', s: 'atencao', t: 'A água do tubo pode congelar', d: `Com mínima de ${fmt(tmin)} °C a água congela. A água se expande ao congelar e pode danificar o tubo, e este bebedouro nunca foi testado no gelo. A Alley Cat Allies indica proteger a água do vento e pô-la ao sol ou na sombra de um abrigo.` });
    if (tmin <= 10) out.push({ k: 'frio', s: 'info', t: 'Prepare o abrigo para o frio', d: 'Palha seca no chão, nunca cobertor ou tapete que retenha umidade, e isolamento nas paredes e na base (Alley Cat Allies, Humane World).' });
  }
  return out;
}
