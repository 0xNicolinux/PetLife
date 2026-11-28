// Ponto de entrada da página do PetLife.
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/public-sans/wght.css';
import './styles/main.css';
import { renderPage } from './page/render.js';
import { initNav } from './page/nav.js';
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
function activate(id) {
  els.forEach((el) => el.classList.toggle('on', el.dataset.chap === id));
  viewer?.setChapter(id);
}
watch();
let rt = 0;
addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(watch, 150); });
// Quem navega pelo teclado também move o modelo: o foco dentro de um capítulo o ativa.
els.forEach((el) => el.addEventListener('focusin', () => activate(el.dataset.chap)));
