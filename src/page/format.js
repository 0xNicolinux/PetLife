// Formatação compartilhada pela página e pelo visualizador 3D.

/** Escapa texto antes de entrar numa string HTML. */
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Número no formato brasileiro, com casas decimais fixas. */
export const nf = (v, d = 0) => Number(v).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });

/** Faixa de preço em reais. */
export const brl = (a, b) => `R$ ${nf(a)} a ${nf(b)}`;

export const $ = (s, root = document) => root.querySelector(s);
