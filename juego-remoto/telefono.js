// Copyright (C) 2026 Link Master Games
// Parte de Link Master Games Juego Remoto, basado en OQB Remote Play (OH! QUÉ BACÁN) y en NX Remote Play (ElectroTamp).
// Software libre con licencia GNU GPL versión 2 (ver LICENSE). Las copias y versiones modificadas deben conservar este aviso.
'use strict';
// En «Sitio de escritorio» el navegador del teléfono finge una pantalla de unos 980 puntos y todo sale diminuto. La página no
// puede apagar esa opción, así que en ese caso se abre dentro de marco.html: un marco con las medidas reales del teléfono,
// agrandado hasta llenar la pantalla. Lo usan las dos páginas.
const LmgTelefono = (() => {
  // El ancho verdadero del teléfono en su posición actual, o 0 si no es un teléfono.
  function ancho() {
    if (!navigator.maxTouchPoints || !matchMedia('(any-pointer: coarse)').matches) return 0;
    let corto = Math.min(screen.width, screen.height),
      largo = Math.max(screen.width, screen.height);
    if (corto >= 600) {
      // Algunos navegadores fingen también la pantalla: entonces lo delata la forma alargada y el sistema «Linux» con pantalla táctil.
      if (largo / corto < 1.9 || !/Linux/.test(navigator.userAgent) || /CrOS/.test(navigator.userAgent)) return 0;
      largo = Math.round((412 * largo) / corto);
      corto = 412;
    }
    const acostado = screen.orientation?.type ? screen.orientation.type.startsWith('landscape') : screen.width > screen.height;
    return acostado ? largo : corto;
  }
  const fingido = () => {
    const real = ancho();
    // Acostado casi no se nota la diferencia, pero al enderezarlo sí: ahí lo delata que un teléfono diga ser una PC con Linux.
    return !!real && (document.documentElement.clientWidth / real > 1.3 || /X11; Linux/.test(navigator.userAgent));
  };
  return { ancho, fingido };
})();
if (window.top === window && !document.documentElement.hasAttribute('data-marco')) {
  const revisa = () => {
    if (LmgTelefono.fingido()) location.replace('marco.html' + location.search + location.hash);
  };
  revisa();
  document.addEventListener('DOMContentLoaded', revisa); // por si el ancho todavía no se sabía
}
