// Marca na barra de navegação a seção que está na tela.
export function initNav() {
  const links = [...document.querySelectorAll('.top nav a')];
  const pairs = links.map((a) => [a, document.getElementById(a.getAttribute('href').slice(1))]).filter(([, s]) => s);
  let raf = 0;
  const update = () => {
    raf = 0;
    const line = innerHeight * 0.4;
    let cur = null;
    for (const [a, s] of pairs) {
      const r = s.getBoundingClientRect();
      if (r.top <= line && r.bottom > line) cur = a;
    }
    for (const [a] of pairs) a === cur ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current");
  };
  addEventListener('scroll', () => { raf ||= requestAnimationFrame(update); }, { passive: true });
  addEventListener('resize', update);
  update();
}
