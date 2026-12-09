// Antes de pintar: el tema guardado (oscuro por defecto, el de Morphiq) y si la entrada ya se vio en esta sesión.
// Archivo aparte y no en línea: la CSP del laboratorio no admite scripts en línea.
(function () {
  try {
    var d = document.documentElement, t = localStorage.getItem('morphiq-liquid-theme');
    if (t !== 'light' && t !== 'dark') t = 'dark';
    d.setAttribute('data-theme', t); d.style.colorScheme = t;
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', t === 'dark' ? '#03050b' : '#f6f7fb');
    if (sessionStorage.getItem('morphiq-liquid-entered')) d.setAttribute('data-entered', '');
  } catch (e) {}
})();
