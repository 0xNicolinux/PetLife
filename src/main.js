// Ponto de entrada da página do PetLife.
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/public-sans/wght.css';
import './styles/main.css';
import { renderPage } from './page/render.js';
import { initNav, initMobileNav } from './page/nav.js';
import { initViewer } from './three/viewer.js';

const { chapters } = renderPage();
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

// Modelos 3D das outras ideias: só carregam quando a seção chega perto da tela.
{
  const host = document.querySelector('#ideas3d');
  if (host) new IntersectionObserver((entries, obs) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    obs.disconnect();
    import('./three/ideas.js').then(({ initIdeaViewer }) => host.querySelectorAll('.idea-cv').forEach((el) => initIdeaViewer(el, el.dataset.k)));
  }, { rootMargin: '500px 0px' }).observe(host);
}
