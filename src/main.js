// Ponto de entrada da página do PetLife.
import './styles/main.css';
import { renderPage } from './page/render.js';
import { initViewer } from './three/viewer.js';

const K = renderPage();
initViewer(document.querySelector('#stage'), K);
