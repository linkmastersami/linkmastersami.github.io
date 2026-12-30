// Copyright (C) 2026 Link Master Games
// Parte de Link Master Games Juego Remoto. Software libre con licencia GNU GPL versión 2 (ver LICENSE). Conserva este aviso.
'use strict';
// Lo que se ve mientras conecta: un control con patitas que corre y brinca, y en qué va la conexión. Nada de esto toca la conexión:
// app.js avisa cada paso. El personaje brinca solo; un toque también lo hace brincar (dos seguidos, doble brinco) para juntar monedas.
window.LmgEspera = (() => {
  const $ = (id) => document.getElementById(id),
    ALTO = 180, // alto del dibujo en sus propias unidades; el ancho sale del espacio que haya
    PISO = 146,
    YO = 74, // dónde corre
    TAU = Math.PI * 2;
  let pinta = null, // null = cerrada
    cuadro = 0,
    antes = 0,
    reloj = 0,
    fin = 0, // hora en que termina la pausa; 0 = corriendo
    texto = '',
    visto = '',
    foco = null,
    m = null;

  const azar = (a, b) => a + Math.random() * (b - a);
  function mundo() {
    return {
      t: 0,
      x: 0, // camino andado
      v: 0,
      alto: 0, // qué tan arriba del piso va
      sube: 0,
      brincos: 0,
      paso: 0,
      cosas: [],
      sigue: 260,
      polvo: [],
      monedas: 0,
      estrellas: Array.from({ length: 34 }, () => [Math.random(), azar(6, 92), azar(0.5, 1.5), azar(0, TAU)]),
    };
  }
  function brinca() {
    if (!m || fin || m.brincos >= 2) return;
    m.sube = m.brincos ? 215 : 265;
    m.brincos++;
    for (let i = 0; i < 5; i++) polvo(m.brincos > 1 ? '#6cc4ff' : '#c9c3dd');
  }
  function polvo(color) {
    m.polvo.push({ x: YO + azar(-12, 6), y: PISO - m.alto - 2, vx: azar(-60, -10), vy: azar(-46, -6), r: azar(1.5, 3.6), vida: 1, color });
  }

  function avanza(dt, ancho) {
    m.t += dt;
    const meta = fin ? 0 : 150;
    m.v += (meta - m.v) * Math.min(1, dt * 4);
    m.x += m.v * dt;
    m.paso += m.v * dt * 0.085;
    m.sube -= 720 * dt;
    m.alto += m.sube * dt;
    if (m.alto <= 0) {
      if (m.sube < -120) for (let i = 0; i < 4; i++) polvo('#c9c3dd');
      m.alto = m.sube = m.brincos = 0;
    }
    if (!m.alto && m.v > 60 && Math.random() < dt * 9) polvo('#8f88a8');
    m.sigue -= m.v * dt;
    if (m.sigue <= 0) {
      const x = ancho + 40;
      if (Math.random() < 0.6) {
        m.cosas.push({ tipo: ['router', 'caja', 'nube'][(Math.random() * 3) | 0], x });
        for (const [dx, y] of [[-24, 62], [0, 74], [24, 62]]) m.cosas.push({ tipo: 'moneda', x: x + dx, y });
      } else for (let i = 0; i < 4; i++) m.cosas.push({ tipo: 'moneda', x: x + i * 24, y: Math.random() < 0.5 ? 20 : 92 });
      m.sigue = azar(190, 300);
    }
    for (const c of m.cosas) {
      c.x -= m.v * dt;
      if (c.tipo === 'moneda') {
        if (Math.abs(c.x - YO) < 21 && Math.abs(c.y - (m.alto + 24)) < 25) {
          c.fuera = true;
          m.monedas++;
          for (let i = 0; i < 5; i++)
            m.polvo.push({ x: c.x, y: PISO - c.y, vx: azar(-50, 50), vy: azar(-60, 20), r: azar(1, 2.4), vida: 1, color: '#d0ff00' });
        }
      } else if (!m.alto && c.x > YO && c.x - YO < 50) brinca(); // nunca choca
      if (c.x < -30) c.fuera = true;
    }
    m.cosas = m.cosas.filter((c) => !c.fuera);
    for (const p of m.polvo) {
      p.x += (p.vx - m.v * 0.3) * dt;
      p.y += p.vy * dt;
      p.vida -= dt * 2.1;
    }
    m.polvo = m.polvo.filter((p) => p.vida > 0);
  }

  const redondo = (x, y, w, h, r, color) => {
    pinta.fillStyle = color;
    pinta.beginPath();
    pinta.roundRect(x, y, w, h, r);
    pinta.fill();
  };
  const bola = (x, y, r, color) => {
    pinta.fillStyle = color;
    pinta.beginPath();
    pinta.arc(x, y, r, 0, TAU);
    pinta.fill();
  };
  function lomas(ancho, lejos, alto, base, color) {
    const d = m.x * lejos;
    pinta.fillStyle = color;
    pinta.beginPath();
    pinta.moveTo(0, PISO);
    for (let x = 0; x <= ancho + 8; x += 8)
      pinta.lineTo(x, base - alto * (0.5 + 0.32 * Math.sin((x + d) / 61) + 0.18 * Math.sin((x + d) / 23)));
    pinta.lineTo(ancho + 8, PISO);
    pinta.fill();
  }
  function pierna(fase, color) {
    // de la cadera al pie, con la rodilla doblada al frente
    const aire = m.alto > 0,
      quieto = m.v < 20,
      a = aire ? (fase ? 0.9 : -0.7) : quieto ? (fase ? -0.12 : 0.12) : Math.sin(m.paso + (fase ? Math.PI : 0)) * 0.95,
      dobla = aire ? 0.9 : quieto ? 0 : Math.max(0, Math.cos(m.paso + (fase ? Math.PI : 0))) * 1.2,
      cx = fase ? 5 : -5,
      rx = cx + Math.sin(a) * 9,
      ry = Math.cos(a) * 9,
      px = rx + Math.sin(a - dobla) * 9,
      py = ry + Math.cos(a - dobla) * 9;
    pinta.strokeStyle = color;
    pinta.lineWidth = 4.6;
    pinta.lineCap = pinta.lineJoin = 'round';
    pinta.beginPath();
    pinta.moveTo(cx, 0);
    pinta.lineTo(rx, ry);
    pinta.lineTo(px, py);
    pinta.stroke();
    pinta.save();
    pinta.translate(px, py);
    pinta.rotate(aire ? 0.25 : Math.max(-0.5, Math.min(0.5, -a * 0.5)));
    redondo(-4, -3, 12, 6, 3, fase ? '#d0ff00' : '#9fc400');
    pinta.restore();
  }
  function personaje() {
    const corre = m.v > 20,
      rebote = m.alto ? 0 : corre ? Math.abs(Math.sin(m.paso)) * 3 : Math.sin(m.t * 3.2) * 1.4,
      y = PISO - m.alto - 20;
    pinta.fillStyle = 'rgba(0,0,0,.35)';
    pinta.beginPath();
    pinta.ellipse(YO, PISO + 3, Math.max(8, 21 - m.alto * 0.13), 3.4, 0, 0, TAU);
    pinta.fill();
    pinta.save();
    pinta.translate(YO, y);
    pierna(0, '#8a84ad');
    pierna(1, '#c9c3e6');
    pinta.translate(0, -rebote - 11);
    pinta.rotate(m.alto ? Math.max(-0.22, Math.min(0.22, -m.sube / 1300)) : corre ? 0.09 : 0);
    // la cinta de la cabeza ondea
    pinta.strokeStyle = '#d0ff00';
    pinta.lineWidth = 3.4;
    for (const k of [0, 1]) {
      pinta.beginPath();
      pinta.moveTo(-22, -8);
      const largo = corre || m.alto ? 1 : 0.35;
      pinta.quadraticCurveTo(-31 * largo - 6, -12 + Math.sin(m.t * 13 + k) * 4, -34 * largo - 10, -7 + k * 6 + Math.sin(m.t * 13 + 2 + k) * 4 + (1 - largo) * 8);
      pinta.stroke();
    }
    // el cuerpo: un control, mitad azul y mitad rosa
    redondo(-25, -14, 50, 29, 11, '#120f1c');
    pinta.save();
    pinta.beginPath();
    pinta.roundRect(-23, -12, 46, 25, 9);
    pinta.clip();
    pinta.fillStyle = '#2bb7f0';
    pinta.fillRect(-23, -12, 13, 25);
    pinta.fillStyle = '#ff5c93';
    pinta.fillRect(10, -12, 13, 25);
    pinta.fillStyle = '#2a2540';
    pinta.fillRect(-10, -12, 20, 25);
    pinta.fillStyle = '#d0ff00';
    pinta.fillRect(-23, -12, 46, 4);
    pinta.restore();
    bola(-16.5, 2, 3.3, '#0d3b52');
    bola(-16.5 + (corre ? 1 : 0), 2, 1.8, '#bdeaff');
    for (const [bx, by] of [[16.5, -2], [16.5, 6], [13, 2], [20, 2]]) bola(bx, by, 1.5, '#5c1531');
    // la cara, en la pantalla
    const parpadea = m.t % 3.1 < 0.12;
    pinta.fillStyle = '#fff';
    for (const ox of [-3.5, 4.5]) {
      if (parpadea) pinta.fillRect(ox - 2, -1, 4, 1.4);
      else redondo(ox - 2, -4.5, 4, 7, 2, '#fff');
    }
    pinta.strokeStyle = '#fff';
    pinta.lineWidth = 1.5;
    pinta.beginPath();
    if (m.alto || !corre) {
      pinta.fillStyle = '#ff8fb3';
      pinta.arc(0.5, 7, corre || m.alto ? 2.6 : 1.6 + Math.sin(m.t * 3.2) * 0.8, 0, TAU);
      pinta.fill();
    } else {
      pinta.arc(0.5, 4.6, 3, 0.25, Math.PI - 0.25);
      pinta.stroke();
    }
    pinta.restore();
    if (!corre && !m.alto) {
      // gotita mientras toma aire
      const g = (m.t * 0.8) % 1;
      pinta.globalAlpha = 1 - g;
      bola(YO + 29, y - 24 + g * 16, 2.4, '#6cc4ff');
      pinta.globalAlpha = 1;
    }
  }
  function cosa(c) {
    const x = c.x,
      y = PISO;
    if (c.tipo === 'moneda') {
      const giro = Math.abs(Math.cos(m.t * 4 + c.y)),
        my = y - c.y + Math.sin(m.t * 3 + c.y) * 1.5;
      pinta.fillStyle = '#86a800';
      pinta.beginPath();
      pinta.ellipse(x + 1, my, 6.6 * giro + 1, 7, 0, 0, TAU);
      pinta.fill();
      pinta.fillStyle = '#d0ff00';
      pinta.beginPath();
      pinta.ellipse(x, my, 6 * giro + 0.8, 6.2, 0, 0, TAU);
      pinta.fill();
    } else if (c.tipo === 'router') {
      pinta.strokeStyle = '#8f88a8';
      pinta.lineWidth = 2.4;
      pinta.beginPath();
      pinta.moveTo(x - 9, y - 12);
      pinta.lineTo(x - 13, y - 29);
      pinta.moveTo(x + 9, y - 12);
      pinta.lineTo(x + 13, y - 29);
      pinta.stroke();
      redondo(x - 16, y - 14, 32, 14, 4, '#e8e4f5');
      for (let i = 0; i < 3; i++) bola(x - 8 + i * 8, y - 7, 1.9, Math.sin(m.t * 9 + i * 2) > 0 ? '#ff5c6c' : '#6b2530');
    } else if (c.tipo === 'caja') {
      redondo(x - 13, y - 25, 26, 25, 4, '#6b3df0');
      redondo(x - 10, y - 22, 20, 19, 3, '#8d63ff');
      pinta.fillStyle = '#fff';
      pinta.font = '15px Upheaval, sans-serif';
      pinta.textAlign = 'center';
      pinta.fillText('?', x, y - 7);
    } else {
      // señal de Wi-Fi tachada
      pinta.strokeStyle = '#ff8b5c';
      pinta.lineWidth = 3;
      for (const r of [6, 12, 18]) {
        pinta.beginPath();
        pinta.arc(x, y - 6, r, -Math.PI * 0.78, -Math.PI * 0.22);
        pinta.stroke();
      }
      bola(x, y - 5, 2.6, '#ff8b5c');
      pinta.strokeStyle = '#ff3d55';
      pinta.beginPath();
      pinta.moveTo(x - 12, y - 25);
      pinta.lineTo(x + 12, y - 2);
      pinta.stroke();
    }
  }
  function dibuja(ancho) {
    const cielo = pinta.createLinearGradient(0, 0, 0, PISO);
    cielo.addColorStop(0, '#0d0a2a');
    cielo.addColorStop(1, '#2b2f7d');
    pinta.fillStyle = cielo;
    pinta.fillRect(0, 0, ancho, ALTO);
    for (const [fx, y, r, f] of m.estrellas) {
      pinta.globalAlpha = 0.45 + 0.45 * Math.sin(m.t * 2 + f);
      bola((((fx * ancho - m.x * 0.02) % ancho) + ancho) % ancho, y, r, '#fff');
    }
    pinta.globalAlpha = 1;
    bola(ancho - 48, 34, 15, '#f4f0d8');
    bola(ancho - 42, 30, 13, '#15123a');
    lomas(ancho, 0.12, 52, 132, '#232766');
    lomas(ancho, 0.3, 34, 146, '#1a1c4d');
    // la marca, en un letrero del camino
    const letrero = ancho + 120 - ((m.x * 0.6) % (ancho + 420));
    pinta.fillStyle = '#0b0920';
    pinta.fillRect(letrero - 42, 106, 4, 42);
    pinta.fillRect(letrero + 38, 106, 4, 42);
    redondo(letrero - 62, 82, 124, 27, 5, '#0b0920');
    pinta.fillStyle = '#8fd3ff';
    pinta.font = '11px Upheaval, sans-serif';
    pinta.textAlign = 'center';
    pinta.fillText('LINK MASTER GAMES', letrero, 99);
    pinta.fillStyle = '#100d1f';
    pinta.fillRect(0, PISO, ancho, ALTO - PISO);
    pinta.fillStyle = '#6cc4ff';
    pinta.fillRect(0, PISO, ancho, 2.5);
    pinta.fillStyle = '#2f2b55';
    for (let x = -(m.x % 46); x < ancho; x += 46) pinta.fillRect(x, PISO + 15, 24, 3);
    m.cosas.forEach(cosa);
    for (const p of m.polvo) {
      pinta.globalAlpha = p.vida * 0.8;
      bola(p.x, p.y, p.r, p.color);
    }
    pinta.globalAlpha = 1;
    personaje();
    if (m.monedas) {
      bola(17, 18, 6, '#d0ff00');
      pinta.fillStyle = '#fff';
      pinta.font = '16px Upheaval, sans-serif';
      pinta.textAlign = 'left';
      pinta.fillText(m.monedas, 28, 23.5);
    }
  }

  function vuelta(ahora) {
    if (!pinta) return;
    cuadro = requestAnimationFrame(vuelta);
    const dt = Math.min(0.05, Math.max(0, (ahora - antes) / 1000));
    antes = ahora;
    const lienzo = pinta.canvas,
      w = lienzo.clientWidth,
      h = lienzo.clientHeight,
      p = Math.min(2, window.devicePixelRatio || 1);
    if (!w || !h) return;
    if (lienzo.width !== Math.round(w * p) || lienzo.height !== Math.round(h * p)) {
      lienzo.width = Math.round(w * p);
      lienzo.height = Math.round(h * p);
    }
    const escala = (h * p) / ALTO;
    pinta.setTransform(escala, 0, 0, escala, 0, 0);
    avanza(dt, w * p / escala);
    dibuja(w * p / escala);
  }
  // El segundero también corre con la pausa: siempre hay algo que cambia.
  function letras() {
    const falta = fin && Math.max(0, Math.ceil((fin - Date.now()) / 1000)),
      nuevo = texto.replace('{s}', falta);
    if (nuevo !== visto) $('esperaTexto').textContent = visto = nuevo;
  }
  function di(nuevo, segundos = 0) {
    texto = nuevo;
    fin = segundos ? Date.now() + segundos * 1000 : 0;
    letras();
  }
  function abre(nuevo) {
    di(nuevo);
    $('esperaIntento').textContent = '';
    if (pinta) return;
    m = mundo();
    foco = document.activeElement;
    foco?.blur?.(); // esconde el teclado del teléfono
    $('espera').hidden = false;
    $('join').inert = true;
    pinta = $('esperaLienzo').getContext('2d');
    antes = performance.now();
    cuadro = requestAnimationFrame(vuelta);
    reloj = setInterval(letras, 250);
  }
  function cierra() {
    if (!pinta) return;
    cancelAnimationFrame(cuadro);
    clearInterval(reloj);
    pinta = m = null;
    fin = 0;
    $('espera').hidden = true;
    $('join').inert = false;
  }
  $('esperaLienzo').addEventListener('pointerdown', brinca);
  document.addEventListener('keydown', (event) => {
    if (!pinta) return;
    if (event.key === 'Escape') $('joinCancel').click();
    else if ((event.key === ' ' || event.key === 'ArrowUp') && document.activeElement !== $('joinCancel')) {
      event.preventDefault();
      if (!event.repeat) brinca();
    }
  });
  return { abre, di, cierra, intento: (t) => ($('esperaIntento').textContent = t) };
})();
