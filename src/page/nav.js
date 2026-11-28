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

/**
 * Navegação do celular: setas de capítulo no modelo e um botão "Menu" que abre uma folha com
 * os capítulos da estação e as seções da página. O menu de cima só aparece em telas largas.
 */
export function initMobileNav({ stage, els, goChap }) {
  const nameOf = (el) => el.querySelector('h1, h2')?.firstChild?.textContent?.trim() || 'Início';
  const chip = document.getElementById('chip');
  const prev = document.getElementById('c-prev'), next = document.getElementById('c-next');
  let cur = 0;
  const setCur = (id) => {
    cur = Math.max(0, els.findIndex((e) => e.dataset.chap === id));
    chip.textContent = `${cur + 1} de ${els.length}: ${cur === 0 ? 'Início' : nameOf(els[cur])}`;
    prev.disabled = cur === 0; next.disabled = cur === els.length - 1;
  };
  prev.addEventListener('click', () => goChap(cur - 1));
  next.addEventListener('click', () => goChap(cur + 1));

  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'menu-btn'; btn.id = 'menu-btn'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'sheet');
  btn.innerHTML = '<span aria-hidden="true"></span>Menu';
  const sheet = document.createElement('div');
  sheet.className = 'sheet'; sheet.id = 'sheet'; sheet.hidden = true; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', 'Menu da página');
  const secs = [...document.querySelectorAll('.top nav a')].map((a) => `<a href="${a.getAttribute('href')}">${a.textContent}</a>`).join('');
  sheet.innerHTML = `<div class="sheet-in"><h2>A estação, peça por peça</h2><ol class="sheet-chaps">${els.map((e, i) => `<li><button type="button" data-i="${i}">${i === 0 ? 'Início' : nameOf(e)}</button></li>`).join('')}</ol><h2>Na página</h2><nav class="sheet-secs" aria-label="Seções">${secs}<a class="join" href="#ajudar">Participe</a></nav><button type="button" class="sheet-x">Fechar</button></div>`;
  document.body.append(btn, sheet);
  const open = (v) => {
    sheet.hidden = !v; btn.setAttribute('aria-expanded', String(v)); document.body.classList.toggle('sheet-open', v);
    if (v) sheet.querySelector('button').focus(); else btn.focus();
  };
  btn.addEventListener('click', () => open(sheet.hidden));
  sheet.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-i]');
    if (b) { open(false); goChap(Number(b.dataset.i)); return; }
    if (e.target.closest('.sheet-x') || e.target.closest('a') || e.target === sheet) open(false);
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) open(false); });
  sheet.addEventListener('keydown', (e) => {   // o foco não sai da folha enquanto ela está aberta
    if (e.key !== 'Tab') return;
    const f = [...sheet.querySelectorAll('button, a')], a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  return { setCur };
}
