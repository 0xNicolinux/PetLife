// Preenche as seções da página a partir dos dados. Nenhum número é escrito à mão no HTML.
import { calcs, BOM, D, FLOOR, DROP_VT, regionalChecks } from '../data/engineering.js';
import { PROOF, chaptersFor, stepsFor, ROUTINE, RACAO, LOCAL, CONCEPTS, STATUS, ROLES, SOURCES, N } from '../data/content.js';
import { $, esc, nf } from './format.js';
import { findCity, loadDaily, summarizeClimate, YEARS } from '../data/climate.js';
import { drawWaterDiagram } from './diagram.js';

const STATUS_LABEL = { pronto: 'Pronto', falta: 'Falta', depois: 'Depois' };
const cite = (k) => `<a class="cite" href="#f${N[k]}" aria-label="Fonte ${N[k]}">[${N[k]}]</a>`;
const est = '<span class="tag">estimativa</span>';

function calcRows(K) {
  const sh = K.shelter;
  return [
    ['Chuva de frente', `não chega à boca até ${nf(K.rainDeg)}° da vertical`, `Raio do centro da boca até a borda de baixo da verga, conferido no modelo. A gota cai a ${nf(DROP_VT['2 mm'], 1)} m/s (2 mm) ou ${nf(DROP_VT['5 mm'], 1)} m/s (5 mm) ${cite('gunn')} e o vento a leva de lado ${cite('bsd')}: esse ângulo equivale a vento de frente de ${nf(K.rainWind['2 mm'])} a ${nf(K.rainWind['5 mm'])} km/h. Acima disso respinga na boca; a da ração tem capa. De lado não entra: há parede dos dois lados.`],
    ['Abrigo por dentro', `${nf(sh.w * 100)} × ${nf(sh.d * 100)} cm, ${nf(sh.h * 100)} cm de altura`, `Com 25% de folga ${cite('webmd')}, cabe deitado um cão de até ${nf((sh.d / 1.25) * 100)} cm do focinho ao flanco. A porta de ${nf(D.door.h * 100)} cm é 3/4 da altura do ombro de um cão de até ${nf((D.door.h / 0.75) * 100)} cm ${cite('hepper')}. São regras de guias, não norma. Para gatos, a porta indicada é de 15 a 20 cm ${cite('aca')}.`],
    ['Capacidade de cada tubo', `${nf(K.litersPerMeter, 1)} L por metro`, `Área interna de um tubo de 96 mm. O trecho vertical tem ${nf(D.pipe.len * 100)} cm: ${nf(K.waterL, 1)} L.`],
    [`Água para ${K.dogs} cães de ${K.dogKg} kg`, `${nf(K.waterDays, 1)} dias`, `${nf(K.waterL, 1)} L ÷ ${nf(K.drinkLDay, 1)} L por dia. O consumo vem da fórmula 132 × massa^0,75 mL por dia por cão ${cite('merck')}, que é referência de fluidoterapia ${est}: na rua e no calor bebem mais. Troque todo dia.`],
    ['Ração no tubo', `${nf(K.foodKg, 1)} kg, cerca de ${nf(K.foodDays)} dias`, `${nf(K.waterL, 1)} L × 0,40 kg/L de densidade ${est}. O ritmo vem de Dias d’Ávila: 50 kg por mês em 6 locais, cerca de ${nf(K.refKgDay * 1000)} g por dia em cada ${cite('dias')} ${est}. Pese a ração no primeiro tubo.`],
    ['Bebedouro não transborda', `coluna de até ${nf(K.atmColumnM, 1)} m`, 'A pressão do ar (101 kPa) segura uma coluna de água de cerca de 10 m; o tubo tem menos de 1 m. A borda da boca, cortada na diagonal como uma colher, fica acima do nível de equilíbrio, conferido no modelo.'],
    ['Altura das bocas', `${nf((K.mouthY - FLOOR) * 100)} cm acima do piso`, `O piso do palete fica a ${nf(FLOOR * 100)} cm do chão.`],
    ['Espaço para encher', `${nf(K.fillGap * 100)} cm`, 'Entre o tampão e a telha, com a tampa de trás aberta: dá para abrir, pôr um funil e despejar.'],
    ['Blocos de apoio', `6 blocos, ${nf(K.palletUse * 100)}% da capacidade do palete`, `O palete PBR aguenta ${nf(1200)} kg apoiado só nas duas bordas de 1,00 m ${cite('abras')}. A estação montada com um cão de 30 kg dentro pesa cerca de ${nf(170)} kg ${est}.`],
    ['Telha solta voaria com vento de', `${nf(K.vLiftKmh)} km/h`, `Peso de ${nf(K.roofKg, 1)} kg ${cite('catalogo')} contra a pressão do vento (0,613 v²) × ${nf(K.roofArea, 2)} m², com coeficiente 1 ${est}. Por isso as telhas são parafusadas nas terças.`],
    ['Estação tombaria com vento de', `${nf(K.vTipKmh)} km/h`, `Momento do vento na frente contra um peso de cerca de ${nf(K.shelterKg)} kg ${est}, girando na borda dos blocos. Em lugar exposto, amarre o palete aos blocos.`],
    ['Beirais', `${nf(K.eave.front * 100)} cm na frente e no fundo`, `A Brasilit pede de 25 a 40 cm de beiral sem calha ${cite('filipeta')}.`],
    ['Inclinação do telhado', `${nf(K.roofDeg)}°`, `A telha de 6 mm pede no mínimo 5° ${cite('catond')}. A chuva cai atrás, longe da porta e da comida.`],
  ];
}

const whyHtml = (a) => a.map((x) => (N[x] ? cite(x) : esc(x))).join('');
const dotted = (s) => s.replace(/\s+\./g, '.');

function labelStackedCells() {
  for (const tb of document.querySelectorAll('table.stack')) {
    const heads = [...tb.rows[0].cells].map((c) => c.textContent);
    for (const tr of tb.tBodies[0].rows) [...tr.cells].forEach((c, i) => { c.dataset.l = heads[i] || ''; });
  }
}

function renderRegion(K) {
  const form = $('#region'), out = $('#region-out');
  const KEY = 'petlife-regiao';
  const read = () => Object.fromEntries(new FormData(form).entries());
  const draw = () => {
    const items = regionalChecks(read(), K);
    const mark = { ok: ['Ok', 'ok'], atencao: ['Atenção', 'warn'], info: ['Nota', 'info'] };
    out.innerHTML = items.length
      ? items.map((r) => `<article class="res" data-s="${mark[r.s][1]}"><span class="sig"><span class="sr">${mark[r.s][0]}: </span><span aria-hidden="true">${r.s === 'ok' ? '✓' : r.s === 'atencao' ? '!' : 'i'}</span></span><div><h3>${esc(r.t)}</h3><p>${esc(r.d)}</p></div></article>`).join('')
      : '<p class="empty">Preencha o vento e a temperatura. Cada um libera uma conta.</p>';
  };
  // busca automática: cidade -> coordenadas -> dez anos de clima -> os dois campos
  const cityForm = $('#city'), msg = $('#city-msg'), pick = $('#city-pick'), pickL = $('#city-pick-l'), go = $('#city-go');
  let found = [];
  const say = (t) => { msg.textContent = t; };
  const fill = (v, tmin) => {
    form.elements.vRain.value = v ?? ''; form.elements.tmin.value = tmin ?? '';
    form.dispatchEvent(new Event('input', { bubbles: true }));
  };
  async function climateOf(c) {
    say(`Buscando ${YEARS} anos de clima de ${c.name}…`); go.disabled = true;
    try {
      const { daily, from, to } = await loadDaily(c.lat, c.lon);
      const r = summarizeClimate(daily); fill(r.vRain, r.tmin);
      const place = [c.name, c.region].filter(Boolean).join(', ');
      say(r.vRain == null ? `${place}: ${from} a ${to}. Faltou chuva para estimar o vento; digite o número da sua rua. Temperatura mínima: ${r.tmin} °C.` : `${place}: ${from} a ${to}, ${r.heavyDays} dias de chuva mais forte entre ${r.wetDays} dias de chuva. Confira os números e corrija se souber melhor.`);
    } catch { say('Não consegui buscar o clima agora. Tente de novo em instantes ou digite os dois números.'); }
    go.disabled = false;
  }
  cityForm.addEventListener('submit', async (e) => {
    e.preventDefault(); const q = cityForm.elements.q.value.trim(); if (q.length < 2) return;
    say('Procurando a cidade…'); pickL.hidden = true; go.disabled = true;
    try {
      found = await findCity(q);
      if (!found.length) { say('Não achei essa cidade. Confira o nome ou digite os dois números.'); go.disabled = false; return; }
      pick.innerHTML = found.map((c, i) => `<option value="${i}">${esc([c.name, c.region, c.country].filter(Boolean).join(', '))}</option>`).join('');
      pickL.hidden = found.length < 2; go.disabled = false; await climateOf(found[0]);
      try { localStorage.setItem('petlife-cidade', q); } catch { /* sem armazenamento */ }
    } catch { say('Não consegui procurar a cidade agora. Tente de novo ou digite os dois números.'); go.disabled = false; }
  });
  pick.addEventListener('change', () => climateOf(found[Number(pick.value)]));
  try { const c = localStorage.getItem('petlife-cidade'); if (c) cityForm.elements.q.value = c; } catch { /* sem armazenamento */ }
  try { const saved = JSON.parse(localStorage.getItem(KEY) || '{}'); for (const [k, v] of Object.entries(saved)) if (form.elements[k]) form.elements[k].value = v; } catch { /* sem armazenamento */ }
  form.addEventListener('input', () => { draw(); try { localStorage.setItem(KEY, JSON.stringify(read())); } catch { /* sem armazenamento */ } });
  form.addEventListener('reset', () => { setTimeout(() => { draw(); try { localStorage.removeItem(KEY); } catch { /* sem armazenamento */ } }); });
  draw();
}

export function renderPage() {
  const K = calcs();
  document.querySelectorAll('[data-cite]').forEach((a) => { const k = a.dataset.cite; a.href = `#f${N[k]}`; a.textContent = `[${N[k]}]`; a.setAttribute('aria-label', `Fonte ${N[k]}`); });
  $('#proof').innerHTML = PROOF.map((p) => `<li><b>${esc(p.where)}</b><span>${esc(p.what)} ${cite(p.src)}</span></li>`).join('');
  const chapters = chaptersFor(K);
  $('#chapters').insertAdjacentHTML('beforeend', chapters.filter((c) => c.n).map((c) => `<article class="chap" id="c-${c.id}" data-chap="${c.id}" aria-labelledby="h-c-${c.id}"><h2 id="h-c-${c.id}">${esc(c.n)}${c.id === 'comida' || c.id === 'tubos' ? '<span class="sw" aria-hidden="true"><i></i><i></i></span>' : ''}</h2><p class="spec">${esc(c.spec)}</p><p class="why">${whyHtml(c.why)}</p>${c.aviso ? `<p class="aviso">${esc(c.aviso.t)} <a href="${c.aviso.href}">${esc(c.aviso.a)}</a></p>` : ''}</article>`).join(''));
  $('#racao-pontos').innerHTML = RACAO.pontos.map(([t, a]) => `<li><h3>${esc(t)}</h3><p>${whyHtml(a)}</p></li>`).join('');
  $('#racao-cuidador').innerHTML = RACAO.cuidador.map(([t, d]) => `<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('');
  $('#local-lead').textContent = LOCAL.lead; $('#local-risco').textContent = LOCAL.risco;
  $('#local-onde').innerHTML = LOCAL.onde.map(([t, a]) => `<li><b>${esc(t)}</b><span>${whyHtml(a)}</span></li>`).join('');
  $('#local-seg').innerHTML = LOCAL.seg.map(([t, a]) => `<li><b>${esc(t)}</b><span>${Array.isArray(a) ? whyHtml(a) : esc(a)}</span></li>`).join('');
  $('#local-acao').innerHTML = LOCAL.acao.map(([t, a]) => `<li><b>${esc(t)}</b><span>${whyHtml(a)}</span></li>`).join('');
  $('#racao-lead').textContent = RACAO.lead;
  $('#steps-list').innerHTML = stepsFor().map(([t, d]) => `<li><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('');
  $('#routine').innerHTML = ROUTINE.map(([t, d]) => `<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('');
  $('#status').innerHTML = STATUS.map((s) => `<div class="st" data-k="${s.k}"><span class="k">${STATUS_LABEL[s.k]}</span><div><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></div></div>`).join('');
  $('#roles').innerHTML = ROLES.map(([who, what]) => `<li><b>${esc(who)}:</b> ${esc(what)}</li>`).join('');
  $('#sources').innerHTML = SOURCES.map(([t, u], i) => `<li id="f${i + 1}"><a href="${esc(u)}">${esc(t)}</a></li>`).join('');
  $('#bom tbody').innerHTML = BOM.map((r) => `<tr><th scope="row">${esc(r.item)}</th><td>${esc(r.qty)}</td><td>${esc(r.use)}</td></tr>`).join('');
  $('#calc tbody').innerHTML = calcRows(K).map(([a, b, c]) => `<tr><th scope="row">${a}</th><td class="val">${b}</td><td>${dotted(c)}</td></tr>`).join('');
  $('#caminhos-why').textContent = CONCEPTS.why;
  $('#paths').innerHTML = `<caption class="sr">Comparação entre estação simples, módulos separados e com eletrônica</caption><thead><tr><td></td>${CONCEPTS.cols.map((c, i) => `<th scope="col">${esc(c)}<small>${esc(CONCEPTS.sub[i])}</small></th>`).join('')}</tr></thead><tbody>${CONCEPTS.rows.map(([h, ...r]) => `<tr><th scope="row">${esc(h)}</th>${r.map((x, i) => `<td data-l="${esc(CONCEPTS.cols[i])}">${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody>`;
  labelStackedCells();
  drawWaterDiagram($('#siphon'));
  renderRegion(K);
  $('#copy').addEventListener('click', async () => {
    const out = $('#copied'), url = location.href.split('#')[0];
    try { await navigator.clipboard.writeText(url); out.textContent = 'Link copiado.'; }
    catch { out.textContent = `Copie da barra de endereço: ${url}`; }
  });
  return { K, chapters };
}
