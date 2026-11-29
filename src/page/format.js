// Formatação compartilhada pela página e pelo visualizador 3D.

/** Escapa texto antes de entrar numa string HTML. */
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Número no formato brasileiro, com casas decimais fixas. */
export const nf = (v, d = 0) => Number(v).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });


export const $ = (s, root = document) => root.querySelector(s);
