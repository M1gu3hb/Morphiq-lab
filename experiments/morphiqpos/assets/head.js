// Antes de pintar: el tema, la intensidad de movimiento y la personalización guardados (claro y normal por defecto).
// Archivo aparte y no en línea: la CSP no admite scripts en línea.
(function () {
  // Las claves de antes (`morphiq-aura-*`) pasan a las de Morphiq POS (`morphiqpos-*`) una sola vez, antes de leer
  // nada: lo elegido se conserva. Si ya existe la nueva, gana la nueva y la vieja sólo se borra.
  try {
    var viejas = [];
    for (var k = 0; k < localStorage.length; k++) {
      var c = localStorage.key(k);
      if (c && c.indexOf('morphiq-aura-') === 0) viejas.push(c);
    }
    for (var j = 0; j < viejas.length; j++) {
      var nueva = 'morphiqpos-' + viejas[j].slice('morphiq-aura-'.length);
      if (localStorage.getItem(nueva) === null) localStorage.setItem(nueva, localStorage.getItem(viejas[j]));
      localStorage.removeItem(viejas[j]);
    }
  } catch (e) {}
  // La pantalla de entrada (index.html) lleva el logo en las dos pinturas: si la del tema no carga, va el nombre en
  // texto. Los errores de <img> no burbujean: se escuchan en captura, desde antes de que exista el <body>.
  document.addEventListener('error', function (e) {
    var img = e.target;
    if (!img || !img.classList || !img.classList.contains('a-arranque-logo')) return;
    var a = document.getElementById('arranque');
    if (a) a.setAttribute('data-sin-' + img.getAttribute('data-pintura'), '');
  }, true);
  try {
    var d = document.documentElement;
    var t = localStorage.getItem('morphiqpos-tema');
    if (t !== 'light' && t !== 'dark') t = 'light';
    d.setAttribute('data-theme', t); d.style.colorScheme = t;
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', t === 'dark' ? '#17120f' : '#f6f7f4');
    var mov = localStorage.getItem('morphiqpos-movimiento');
    if (mov !== 'calma' && mov !== 'viva') mov = 'normal';
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) mov = 'calma';
    d.setAttribute('data-movimiento', mov);
    // Abierta como app (pantalla de inicio o ventana propia): lo mismo que src/site/pwa.ts, desde antes de pintar.
    var inst = navigator.standalone === true;
    var modos = ['standalone', 'fullscreen', 'minimal-ui', 'window-controls-overlay'];
    for (var q = 0; q < modos.length && !inst; q++) inst = !!(window.matchMedia && matchMedia('(display-mode: ' + modos[q] + ')').matches);
    if (inst) d.setAttribute('data-instalada', '');
  } catch (e) {}
  // Personalización (clave JSON `morphiqpos-personal`): mismos atributos y variables que src/site/prefs.ts.
  // Los valores por defecto deben coincidir con PERSONAL_DEF. El ahorro no existe antes de pintar (0).
  try {
    var d2 = document.documentElement;
    var o = null;
    try { o = JSON.parse(localStorage.getItem('morphiqpos-personal') || 'null'); } catch (e) {}
    if (!o || typeof o !== 'object') o = {};
    var num = function (v, def, min, max, paso) {
      if (typeof v !== 'number' || !isFinite(v)) return def;
      var c = Math.min(max, Math.max(min, v));
      return Math.min(max, Math.max(min, Number((Math.round((c - min) / paso) * paso + min).toFixed(4))));
    };
    var bool = function (v, def) { return typeof v === 'boolean' ? v : def; };
    var uno = function (v, lista, def) { return typeof v === 'string' && lista.indexOf(v) >= 0 ? v : def; };
    var si = function (b) { return b ? 'si' : 'no'; };
    var al = ['no', 'destacadas', 'todas'];
    var transparencia = num(o.transparencia, 0.4, 0, 0.85, 0.01);
    var radio = num(o.desenfoqueRadio, 18, 4, 40, 1);
    var fuerza = num(o.bordeFuerza, 0.6, 0, 1, 0.05);
    var grosor = num(o.bordeGrosor, 1.5, 1, 4, 0.5);
    var rfuerza = num(o.rellenoFuerza, 0.6, 0.1, 1, 0.05);
    var intensidad = num(o.fondoIntensidad, 1, 0, 1, 0.05);
    var saturacion = num(o.fondoSaturacion, 1, 0.4, 1.6, 0.05);
    var cpeso = num(o.cifraPeso, 250, 150, 450, 10);
    var cdec = num(o.cifraDecimales, 0.42, 0.3, 0.7, 0.02);
    var cmon = num(o.cifraMoneda, 0.42, 0.3, 0.7, 0.02);
    d2.setAttribute('data-desenfoque', si(bool(o.desenfoque, false)));
    d2.setAttribute('data-bordes', uno(o.bordes, al, 'destacadas'));
    d2.setAttribute('data-borde-tecnica', uno(o.bordeTecnica, ['mascara', 'esquina', 'bisel', 'lados', 'esquinas', 'fundido', 'biselFino', 'metal', 'opuestas'], 'esquina'));
    d2.setAttribute('data-borde-luz', si(bool(o.bordeLuz, true)));
    d2.setAttribute('data-relleno', uno(o.relleno, al, 'no'));
    d2.setAttribute('data-relleno-dir', uno(o.rellenoDireccion, ['vertical', 'horizontal', 'diagonal', 'esquinas'], 'diagonal'));
    d2.setAttribute('data-brillo', si(bool(o.brillo, true)));
    d2.setAttribute('data-vidrioso', si(bool(o.vidrioso, true)));
    if (bool(o.vidrioso, true) && transparencia >= 0.5) d2.setAttribute('data-esmerilado', '');
    d2.setAttribute('data-fondo-estilo', uno(o.fondoEstilo, ['fluida', 'grano', 'aurora', 'seda'], 'fluida'));
    d2.setAttribute('data-fichas-liquidas', si(bool(o.fichasLiquidas, false)));
    d2.setAttribute('data-comanda-liquida', si(bool(o.comandaLiquida, true)));
    d2.setAttribute('data-color-categoria', si(bool(o.colorCategoria, true)));
    d2.setAttribute('data-cifras', uno(o.cifras, ['delgada', 'cursiva', 'contorno', 'apilada', 'tambor', 'segmentos', 'matriz', 'matrizFina'], 'delgada'));
    d2.setAttribute('data-estados', uno(o.estados, ['tipo', 'grabado', 'luz', 'canto', 'instrumento'], 'tipo'));
    d2.setAttribute('data-avisos', uno(o.avisos, ['barra', 'llegar'], 'barra'));
    var anims = ['gota', 'estirar', 'cobro', 'construccion', 'graficas', 'morph', 'indicador'];
    var oa = o.animaciones && typeof o.animaciones === 'object' ? o.animaciones : {};
    var sin = [];
    for (var i = 0; i < anims.length; i++) if (oa[anims[i]] === false) sin.push(anims[i]);
    if (sin.length) d2.setAttribute('data-sin', sin.join(' ')); else d2.removeAttribute('data-sin');
    var st = document.getElementById('a-personal');
    if (!st) { st = document.createElement('style'); st.id = 'a-personal'; document.head.appendChild(st); }
    st.textContent = ':root{--a-transparencia:' + transparencia + ';--a-desenfoque:' + radio + 'px;--a-borde-fuerza:' + fuerza + ';--a-borde-grosor:' + grosor + 'px;--a-relleno-fuerza:' + rfuerza + ';--a-fondo-intensidad:' + intensidad + ';--a-fondo-saturacion:' + saturacion + ';--a-cifra-peso:' + cpeso + ';--a-cifra-dec:' + cdec + ';--a-cifra-mon:' + cmon + '}';
  } catch (e) {}
})();
