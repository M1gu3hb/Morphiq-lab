// Antes de pintar: el tema y la intensidad de movimiento guardados (claro y normal por defecto).
// Archivo aparte y no en línea: la CSP del laboratorio no admite scripts en línea.
(function () {
  try {
    var d = document.documentElement;
    var t = localStorage.getItem('morphiq-aura-tema');
    if (t !== 'light' && t !== 'dark') t = 'light';
    d.setAttribute('data-theme', t); d.style.colorScheme = t;
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', t === 'dark' ? '#17120f' : '#f6f7f4');
    var mov = localStorage.getItem('morphiq-aura-movimiento');
    if (mov !== 'calma' && mov !== 'viva') mov = 'normal';
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) mov = 'calma';
    d.setAttribute('data-movimiento', mov);
  } catch (e) {}
})();
