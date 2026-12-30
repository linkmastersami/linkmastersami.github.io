// Copyright (C) 2026 Link Master Games
// Parte de Link Master Games Juego Remoto. Software libre con licencia GNU GPL versión 2 (ver LICENSE). Conserva este aviso.
'use strict';
// Chat con la consola. Los mensajes van por la misma conexión directa y cifrada del juego, en un canal propio, y no se guardan.
// Aparece solo cuando la consola saluda («h»): con un módulo anterior no hay chat.
//   página -> consola:  m,<texto>          consola -> página:  m,<número>,<nombre>\x1f<texto>   (sin nombre: la consola)
const LmgChat = (() => {
  const $ = (id) => document.getElementById(id),
    MAXIMO = 120, // bytes, lo que cabe en la consola
    RAPIDAS = ['Let’s go!', 'One moment', 'Your turn', 'Wait for me', 'Well done!', 'I have to go, thanks!'];
  let unidad = null,
    vistos = new Set(),
    nuevos = 0,
    libre = 0,
    apaga = 0;

  const bytes = (texto) => new TextEncoder().encode(texto).length;
  const abierto = () => !$('chatHoja').hidden;
  const listo = () => !!unidad?.hola && unidad.canal.readyState === 'open';
  function recorta(texto) {
    texto = texto.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e]+/g, ' ').trim();
    const letras = [...texto];
    while (bytes(letras.join('')) > MAXIMO) letras.pop();
    return letras.join('').trim();
  }
  function pinta() {
    const hay = listo();
    $('chatBar').hidden = !hay;
    $('chatCuenta').hidden = !nuevos;
    $('chatCuenta').textContent = nuevos > 9 ? '9+' : nuevos;
    $('streamCircle').classList.toggle('chat-nuevo', hay && nuevos > 0);
    if (!hay && abierto()) cierra();
  }
  function agrega(quien, texto, mio) {
    const fila = document.createElement('li'),
      nombre = document.createElement('b'),
      dice = document.createElement('span');
    fila.className = mio ? 'mio' : '';
    nombre.textContent = quien;
    dice.textContent = texto; // nunca como HTML: lo escribió otra persona
    fila.append(nombre, dice);
    const lista = $('chatLista');
    lista.append(fila);
    while (lista.children.length > 60) lista.firstChild.remove();
    $('chatVacio').hidden = true;
    lista.scrollTop = lista.scrollHeight;
  }
  function aviso(quien, texto) {
    $('chatAvisoNombre').textContent = quien;
    $('chatAvisoTexto').textContent = texto;
    $('chatAviso').hidden = false;
    clearTimeout(apaga);
    apaga = setTimeout(() => ($('chatAviso').hidden = true), 8000);
  }
  function llega(texto) {
    if (texto === 'h') {
      unidad.hola = true;
      return pinta();
    }
    const m = /^m,(\d+),([^\x1f]*)\x1f([\s\S]+)$/.exec(texto);
    if (!m || vistos.has(m[1])) return;
    vistos.add(m[1]);
    const quien = m[2] || T('Console');
    agrega(quien, m[3], false);
    if (abierto()) return;
    nuevos++;
    aviso(quien, m[3]);
    pinta();
  }
  // Cada intento de conexión abre su canal; solo cuenta el de la conexión que se queda.
  function canal(conexion) {
    const u = { canal: conexion.createDataChannel('chat'), hola: false, espera: [] };
    u.canal.onmessage = (e) => {
      if (typeof e.data !== 'string') return;
      if (u === unidad) llega(e.data);
      else if (u.espera.length < 20) u.espera.push(e.data);
    };
    u.canal.onclose = () => u === unidad && pinta();
    return u;
  }
  function usa(u) {
    fin();
    unidad = u || null;
    for (const texto of u?.espera.splice(0) || []) llega(texto);
    pinta();
  }
  function fin() {
    unidad = null;
    vistos = new Set();
    nuevos = libre = 0;
    clearTimeout(apaga);
    $('chatAviso').hidden = true;
    $('chatLista').replaceChildren();
    $('chatVacio').hidden = false;
    $('chatTexto').value = '';
    nota('');
    pinta();
  }
  function nota(texto) {
    $('chatNota').textContent = texto ? T(texto) : '';
    $('chatNota').hidden = !texto;
  }
  function envia(texto) {
    texto = recorta(texto);
    if (!texto) return false;
    if (!listo()) {
      nota('The connection was lost.');
      return false;
    }
    // La misma cuenta que lleva la consola, para que nunca tire un mensaje sin avisar.
    const ahora = performance.now();
    if (libre > ahora + 4500) {
      nota('Slow down a little.');
      return false;
    }
    try {
      unidad.canal.send('m,' + texto);
    } catch {
      nota('The connection was lost.');
      return false;
    }
    libre = Math.max(libre, ahora) + 1700;
    nota('');
    agrega(T('You'), texto, true);
    return true;
  }
  // El teclado del celular tapa la mitad de abajo: la hoja ocupa solo lo que queda a la vista.
  function mide() {
    if (!abierto()) return;
    const v = window.visualViewport;
    $('chatHoja').style.height = v ? v.height + 'px' : '';
    $('chatHoja').style.top = v ? v.offsetTop + 'px' : '';
    $('chatLista').scrollTop = $('chatLista').scrollHeight;
  }
  function abre() {
    if (!listo()) return;
    nuevos = 0;
    $('chatAviso').hidden = true;
    $('chatHoja').hidden = false;
    pinta();
    mide();
    if (matchMedia('(pointer:fine)').matches) $('chatTexto').focus();
  }
  function cierra() {
    $('chatTexto').blur();
    $('chatHoja').hidden = true;
    nota('');
  }

  for (const texto of RAPIDAS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = T(texto);
    b.addEventListener('click', () => envia(b.textContent) && cierra());
    $('chatRapidas').append(b);
  }
  $('chatForma').addEventListener('submit', (e) => {
    e.preventDefault();
    if (envia($('chatTexto').value)) $('chatTexto').value = '';
  });
  $('chatBar').addEventListener('click', abre);
  $('chatAviso').addEventListener('click', abre);
  $('chatCerrar').addEventListener('click', cierra);
  $('chatHoja').addEventListener('pointerdown', (e) => {
    if (e.target === $('chatHoja')) cierra();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !abierto()) return;
    e.stopImmediatePropagation(); // que Escape no muestre además la interfaz
    cierra();
  });
  window.visualViewport?.addEventListener('resize', mide);
  window.visualViewport?.addEventListener('scroll', mide);
  pinta();
  return { canal, usa, fin, abre, hay: listo };
})();
window.LmgChat = LmgChat;
