// Luz e chão compartilhados pelos visualizadores secundários, para fundo escuro.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/** Cria renderizador, cena, luzes e um chão que só recebe sombra. Devolve null se o navegador não abrir WebGL. */
export function darkStage(host, { half = 3, fov = 28 } = {}) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.domElement.setAttribute('aria-hidden', 'true'); renderer.domElement.style.touchAction = 'pan-y';
  host.prepend(renderer.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(fov, 1, 0.05, 80);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.42; pm.dispose();
  scene.add(new THREE.HemisphereLight(0xdfe7f0, 0x262b2f, 0.75));
  const rim = new THREE.DirectionalLight(0x9fc4ff, 0.6); rim.position.set(-3, 2.5, -3); scene.add(rim);
  const sun = new THREE.DirectionalLight(0xffefd8, 2.6); sun.position.set(2.6, 4.6, 3.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 0.5, far: 16 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.012; scene.add(sun);
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.45 })); shade.rotation.x = -Math.PI / 2; shade.receiveShadow = true; scene.add(shade);
  return { renderer, scene, cam };
}
