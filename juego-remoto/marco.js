// Copyright (C) 2026 Link Master Games
// Parte de Link Master Games Juego Remoto. Software libre con licencia GNU GPL versión 2 (ver LICENSE). Conserva este aviso.
'use strict';
// Ver telefono.js. La página de siempre corre aquí adentro, con el tamaño real del teléfono.
(() => {
  const hoja = document.getElementById('hoja'),
    pagina = document.createElement('iframe');
  pagina.title = document.title;
  pagina.allow = 'autoplay; camera; fullscreen; gamepad; screen-wake-lock; web-share';
  pagina.src = './' + location.search + location.hash;
  if (location.hash) history.replaceState(null, '', location.pathname + location.search); // puede traer la clave
  function mide() {
    const { width, height } = hoja.getBoundingClientRect(),
      real = LmgTelefono.ancho() || width,
      escala = width / real;
    pagina.style.width = real + 'px';
    pagina.style.height = height / escala + 'px';
    pagina.style.transform = `scale(${escala})`;
  }
  new ResizeObserver(mide).observe(hoja);
  screen.orientation?.addEventListener?.('change', mide);
  mide();
  hoja.append(pagina);
})();
