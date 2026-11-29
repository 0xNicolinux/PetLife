// Ponto de entrada da página do PetLife.
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/public-sans/wght.css';
import './styles/main.css';
import { renderPage } from './page/render.js';
import { initNav, initMobileNav } from './page/nav.js';
import { initViewer } from './three/viewer.js';
import { IDEIAS_3D, assemblyFor } from './data/content.js';
import { BOM } from './data/engineering.js';

const { chapters, K } = renderPage();
const stage = document.querySelector('#stage');
const viewer = initViewer(stage, chapters);
initNav();

// O capítulo que está na faixa de leitura comanda o modelo 3D. No celular o modelo fica fixo no alto,
// então a faixa começa abaixo dele.
const els = [...document.querySelectorAll('.chap')];
let io = null;
function watch() {
  io?.disconnect();
  const narrow = matchMedia('(max-width: 899px)').matches;
  const top = narrow ? Math.round(stage.offsetHeight + 12) : Math.round(innerHeight * 0.3);
  const bottom = narrow ? Math.round(innerHeight * 0.3) : Math.round(innerHeight * 0.4);
  io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) activate(e.target.dataset.chap);
  }, { rootMargin: `-${top}px 0px -${bottom}px 0px`, threshold: 0 });
  els.forEach((el) => io.observe(el));
}
function goChap(i) {
  const el = els[Math.max(0, Math.min(els.length - 1, i))];
  const narrow = matchMedia('(max-width: 899px)').matches;
  const y = el.getBoundingClientRect().top + scrollY - (narrow ? stage.offsetHeight + 24 : innerHeight * 0.3);
  scrollTo({ top: Math.max(0, y), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
const mobileNav = initMobileNav({ stage, els, goChap });
function activate(id) {
  mobileNav.setCur(id);
  els.forEach((el) => el.classList.toggle('on', el.dataset.chap === id));
  viewer?.setChapter(id);
}
mobileNav.setCur('inicio');
watch();
let rt = 0;
addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(watch, 150); });
// Quem navega pelo teclado também move o modelo: o foco dentro de um capítulo o ativa.
els.forEach((el) => el.addEventListener('focusin', () => activate(el.dataset.chap)));

// Modelos 3D das outras ideias: um só visualizador, que só carrega quando a seção chega perto da tela, e abas que trocam o modelo.
{
  const host = document.querySelector('#ideas3d');
  if (host) {
    const tabs = [...host.querySelectorAll('[role=tab]')], cv = host.querySelector('#idea-cv'), panel = host.querySelector('#idea-panel');
    const title = host.querySelector('#idea-title'), text = host.querySelector('#idea-text');
    let view = null, key = 'simples';
    const select = (k, focus = false) => {
      key = k; const cap = IDEIAS_3D[k];
      tabs.forEach((t) => { const on = t.dataset.k === k; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; if (on) { panel.setAttribute('aria-labelledby', t.id); if (focus) t.focus(); } });
      title.textContent = cap.t; text.textContent = cap.d; cv.setAttribute('aria-label', cap.alt);
      if (view) view.show(k);
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t.dataset.k));
      t.addEventListener('keydown', (e) => {
        const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (to === undefined) return; e.preventDefault(); select(tabs[(to + tabs.length) % tabs.length].dataset.k, true);
      });
    });
    select('simples');
    new IntersectionObserver((entries, obs) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      obs.disconnect();
      import('./three/ideas.js').then(({ initIdeaViewer }) => { view = initIdeaViewer(cv); view.show(key); });
    }, { rootMargin: '500px 0px' }).observe(host);
  }
}

// Montagem em 3D: painel, trilho de passos e o visualizador, que só carrega quando a seção chega perto da tela.
{
  const host = document.querySelector('#asm-stage');
  if (host) {
    const steps = assemblyFor(K), name = Object.fromEntries(BOM.map((r) => [r.k, r.item]));
    const $$ = (s) => document.querySelector(s);
    const rail = $$('#asm-rail'), prev = $$('#asm-prev'), next = $$('#asm-next'), play = $$('#asm-play');
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    rail.innerHTML = steps.map((s, i) => `<li><button type="button" data-i="${i}"><b>${i + 1}</b>${esc(s.t)}</button></li>`).join('');
    const btns = [...rail.querySelectorAll('button')];
    let view = null, cur = 0, timer = 0;
    const show = (i, animate = true) => {
      cur = Math.max(0, Math.min(steps.length - 1, i));
      const s = steps[cur];
      $$('#asm-count').textContent = `Passo ${cur + 1} de ${steps.length}`;
      $$('#asm-title').textContent = s.t; $$('#asm-text').textContent = s.d; $$('#asm-tools').textContent = s.tools;
      $$('#asm-pieces').innerHTML = s.pieces.map(([k, q]) => `<li><span>${esc(name[k] || k)}</span><span>${esc(q)}</span></li>`).join('');
      btns.forEach((b, j) => { b.classList.toggle('done', j < cur); if (j === cur) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      prev.disabled = cur === 0; next.disabled = cur === steps.length - 1;
      next.textContent = cur === steps.length - 1 ? 'Estação pronta' : 'Próximo passo';
      view?.go(cur, animate);
    };
    const stop = () => { clearInterval(timer); timer = 0; play.setAttribute('aria-pressed', 'false'); play.textContent = 'Montar sozinho'; };
    prev.addEventListener('click', () => { stop(); show(cur - 1, false); });
    next.addEventListener('click', () => { stop(); show(cur + 1); });
    btns.forEach((b) => b.addEventListener('click', () => { stop(); const i = Number(b.dataset.i); show(i, i === cur + 1); }));
    play.addEventListener('click', () => {
      if (timer) { stop(); return; }
      play.setAttribute('aria-pressed', 'true'); play.textContent = 'Pausar';
      if (cur === steps.length - 1) show(0, false);
      timer = setInterval(() => { if (cur >= steps.length - 1) { stop(); return; } show(cur + 1); }, 4200);
    });
    show(0, false);
    new IntersectionObserver((entries, obs) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      obs.disconnect();
      import('./three/assembly.js').then(({ initAssembly }) => {
        view = initAssembly(host);
        if (!view) { document.querySelector('#asm-nogl').hidden = false; return; }
        view.go(cur, false);
      });
    }, { rootMargin: '400px 0px' }).observe(host);
  }
}
