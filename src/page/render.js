// Preenche as seções da página a partir dos dados. Nenhum número é escrito à mão no HTML.
import { calcs, BOM, total, D, FLOOR } from '../data/engineering.js';
import { PROOF, PARTS, STEPS, ROUTINE, STATUS, ROLES, SOURCES } from '../data/content.js';
import { $, esc, nf, brl } from './format.js';
import { drawWaterDiagram } from './diagram.js';

const STATUS_LABEL = { pronto: 'Pronto', falta: 'Falta', depois: 'Depois' };

function calcRows(K) {
  const est = '<span class="tag">estimativa</span>';
  const sh = K.shelter;
  return [
    ['Chuva de frente', `não chega à boca até ${nf(K.rainDeg)}° da vertical`, `Raio do centro da boca até a borda de baixo da verga (conferido no modelo). Uma gota cai a ${nf(6.49, 1)} m/s (2 mm) a ${nf(9.09, 1)} m/s (5 mm) e o vento a leva de lado: esse ângulo corresponde a vento de ${nf(K.rainWind['2 mm'])} a ${nf(K.rainWind['5 mm'])} km/h vindo de frente. Acima disso, respinga na boca; a da ração tem capa. Chuva de lado não entra: há parede dos dois lados.`],
    ['Abrigo por dentro', `${nf(sh.w * 100)} × ${nf(sh.d * 100)} cm, ${nf(sh.h * 100)} cm de altura`, `Com 25% de folga, cabe deitado um cão de até ${nf((sh.d / 1.25) * 100)} cm do focinho ao flanco. A porta de ${nf(D.door.h * 100)} cm é 3/4 da altura do ombro de um cão de até ${nf((D.door.h / 0.75) * 100)} cm. São regras de guias de casinha, não norma: meça os animais do lugar.`],
    ['Capacidade de cada tubo', `${nf(K.litersPerMeter, 1)} L por metro`, `Área interna de um tubo de 96 mm. O trecho vertical tem ${nf(D.pipe.len * 100)} cm: ${nf(K.waterL, 1)} L.`],
    ['Água para 2 cães de 15 kg', `${nf(K.waterDays, 1)} dias`, `${nf(K.waterL, 1)} L ÷ ${nf(K.drinkLDay, 1)} L/dia (60 mL por kg por dia) ${est}. Mesmo assim, troque todo dia.`],
    ['Ração no tubo', `${nf(K.foodKg, 2)} kg, cerca de ${nf(K.foodDays)} dias`, `${nf(K.waterL, 1)} L × 0,40 kg/L de ração ${est}, para 2 cães comendo 300 g/dia ${est}. Pese no primeiro ponto.`],
    ['Bebedouro não transborda', `coluna de até ${nf(K.atmColumnM, 1)} m`, 'A pressão do ar (101 kPa) segura uma coluna de água de ~10 m; o tubo tem menos de 1 m. A boca de 12 cm a 45° deixa a borda de baixo acima do nível de equilíbrio (conferido no modelo).'],
    ['Altura das bocas', `${nf((K.mouthY - FLOOR) * 100)} cm acima do piso`, `O piso do palete fica a ${nf(FLOOR * 100)} cm do chão; o animal sobe nele como faz para entrar no abrigo.`],
    ['Espaço para encher', `${nf(K.fillGap * 100)} cm`, 'Entre o tampão e a telha, com a tampa de trás aberta: dá para abrir, pôr um funil e despejar.'],
    ['Blocos de apoio', `4, carga de ${nf(K.palletUse * 100)}% da capacidade`, `O palete PBR aguenta ${nf(1200)} kg apoiado só nas duas bordas de 1,00 m, como num porta-palete. O ponto montado com um cão de 30 kg dentro pesa ~${nf(130)} kg ${est}.`],
    ['Telha solta voaria com vento de', `${nf(K.vLiftKmh)} km/h`, `Peso de ${nf(K.roofKg, 1)} kg (catálogo Brasilit) = pressão do vento (0,613 v², NBR 6123) × ${nf(K.roofArea, 2)} m², com coeficiente 1 ${est}. Por isso as telhas são parafusadas nas terças.`],
    ['Ponto tombaria com vento de', `${nf(K.vTipKmh)} km/h`, `Momento do vento na frente contra o peso de ~${nf(K.shelterKg)} kg ${est} girando na borda dos blocos. Em lugar muito exposto, amarre o palete aos blocos.`],
    ['Beirais', `${nf(K.eave.front * 100)} cm na frente e no fundo`, 'A Brasilit pede de 25 a 40 cm de beiral sem calha, medido a partir do apoio.'],
    ['Inclinação do telhado', `${nf(K.roofDeg)}°`, `Frente de ${nf(D.box.hF * 100)} cm e fundo mais baixo: a chuva cai atrás, longe da porta e da comida. A telha de 6 mm pede no mínimo 5°.`],
  ];
}

// Em telas estreitas, cada célula mostra o nome da coluna (ver .stack no CSS).
function labelStackedCells() {
  for (const tb of document.querySelectorAll('table.stack')) {
    const heads = [...tb.rows[0].cells].map((c) => c.textContent);
    for (const tr of tb.tBodies[0].rows) [...tr.cells].forEach((c, i) => { c.dataset.l = heads[i] || ''; });
  }
}

export function renderPage() {
  const K = calcs(), [c0, c1] = total();
  $('#tb-cost').textContent = `${brl(c0, c1)} em peças novas`;
  $('#cost-h').textContent = `${brl(c0, c1)} com tudo comprado novo`;
  $('#proof').innerHTML = PROOF.map((p) => `<li><b>${esc(p.where)}</b><span>${esc(p.what)} <a href="#f${p.src}" aria-label="Fonte ${p.src}">[${p.src}]</a></span></li>`).join('');
  $('#parts').innerHTML = PARTS.map((p) => `<article><h3>${esc(p.n)}</h3><p>${esc(p.spec)}</p><p class="why">${esc(p.why)}</p><button type="button" class="see" data-focus="${esc(p.focus)}">Ver no modelo</button></article>`).join('');
  $('#steps').innerHTML = STEPS.map(([t, d]) => `<li><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('');
  $('#routine').innerHTML = ROUTINE.map(([t, d]) => `<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('');
  $('#status').innerHTML = STATUS.map((s) => `<div class="st" data-k="${s.k}"><span class="k">${STATUS_LABEL[s.k]}</span><div><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></div></div>`).join('');
  $('#roles').innerHTML = ROLES.map(([who, what]) => `<li><b>${esc(who)}:</b> ${esc(what)}</li>`).join('');
  $('#sources').innerHTML = SOURCES.map(([t, u], i) => `<li id="f${i + 1}"><a href="${esc(u)}">${esc(t)}</a></li>`).join('');
  $('#bom tbody').innerHTML = BOM.map((r) => `<tr><td>${esc(r.item)}</td><td>${esc(r.qty)}</td><td class="num">${r.price[1] === 0 ? 'R$ 0' : brl(...r.price)}</td><td>${esc(r.src)}</td></tr>`).join('');
  $('#bom-total').textContent = brl(c0, c1);
  $('#calc tbody').innerHTML = calcRows(K).map(([a, b, c]) => `<tr><td>${a}</td><td class="val">${b}</td><td>${c}</td></tr>`).join('');
  labelStackedCells();
  drawWaterDiagram($('#siphon'));

  $('#copy').addEventListener('click', async () => {
    const out = $('#copied'), url = location.href.split('#')[0];
    try { await navigator.clipboard.writeText(url); out.textContent = 'Link copiado.'; }
    catch { out.textContent = `Copie da barra de endereço: ${url}`; }
  });
  return K;
}
