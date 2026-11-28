// Ponto de entrada da página do PetLife.
import './styles/main.css';
import { renderPage } from './page/render.js';
import { initNav } from './page/nav.js';
import { initViewer } from './three/viewer.js';

const K = renderPage();
const stage = document.querySelector('#stage');
const viewer = initViewer(stage, K);
initNav();

// "Ver no modelo": volta ao 3D e destaca as peças daquela parte.
document.querySelector('#parts').addEventListener('click', (e) => {
  const b = e.target.closest('[data-focus]');
  if (!b || !viewer) return;
  stage.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  viewer.focus(b.dataset.focus);
});
