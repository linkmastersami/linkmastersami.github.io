// Copyright (C) 2026 Link Master Games
// Parte de Link Master Games Juego Remoto, basado en OQB Remote Play (OH! QUÉ BACÁN) y en NX Remote Play (ElectroTamp).
// Software libre con licencia GNU GPL versión 2 (ver LICENSE). Las copias y versiones modificadas deben conservar este aviso.
'use strict';
// Lista de amigos: guarda el ID y la clave de cada sala en este dispositivo (localStorage) para entrar con un toque.
// Nada de esto se manda a internet. Se carga antes que app.js, que avisa con LmgAmigos.entro() cuando la sala contestó.
window.LmgAmigos = (() => {
  const LLAVE = 'lmg-remoto-amigos',
    LLAVE_GUARDAR = 'lmg-remoto-guardar',
    MAXIMO = 30,
    CODIGO = /^[A-Z0-9]{5}$/;
  const $ = (id) => document.getElementById(id);
  const limpiaNombre = (t) => String(t ?? '').replace(/\s+/g, ' ').trim().slice(0, 24);
  const limpiaCodigo = (t) => String(t ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);

  function lee() {
    try {
      const v = JSON.parse(localStorage.getItem(LLAVE) || '[]');
      if (!Array.isArray(v)) return [];
      return v
        .filter((a) => a && CODIGO.test(a.id) && CODIGO.test(a.clave))
        .map((a) => ({ id: a.id, clave: a.clave, nombre: limpiaNombre(a.nombre) || a.id, usado: Number(a.usado) || 0 }))
        .slice(0, MAXIMO);
    } catch {
      return [];
    }
  }
  function guarda(lista) {
    lista.sort((a, b) => b.usado - a.usado);
    try {
      localStorage.setItem(LLAVE, JSON.stringify(lista.slice(0, MAXIMO)));
    } catch {}
    pinta();
  }
  function nombreLibre(lista) {
    let n = 1;
    while (lista.some((a) => a.nombre === `${T('Friend')} ${n}`)) n++;
    return `${T('Friend')} ${n}`;
  }

  // ---- la lista ----
  function pinta() {
    const lista = lee();
    $('amigos').hidden = !lista.length;
    $('amigosLista').replaceChildren(
      ...lista.map((a) => {
        const fila = document.createElement('li'),
          entrar = document.createElement('button'),
          inicial = document.createElement('i'),
          texto = document.createElement('span'),
          nombre = document.createElement('b'),
          id = document.createElement('small'),
          editar = document.createElement('button');
        entrar.type = editar.type = 'button';
        entrar.className = 'amigo-entrar';
        inicial.textContent = [...a.nombre][0].toUpperCase();
        inicial.setAttribute('aria-hidden', 'true');
        nombre.textContent = a.nombre;
        id.textContent = 'ID ' + a.id;
        texto.append(nombre, id);
        entrar.append(inicial, texto);
        entrar.addEventListener('click', () => entra(a));
        editar.className = 'amigo-editar';
        editar.setAttribute('aria-label', `${T('Edit')} ${a.nombre}`);
        editar.innerHTML =
          '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/></svg>';
        editar.addEventListener('click', () => abre(a));
        fila.append(entrar, editar);
        return fila;
      }),
    );
  }
  function entra(a) {
    if ($('connect').disabled) return;
    $('sessionId').value = a.id;
    $('password').value = a.clave;
    $('amigoNombre').value = a.nombre;
    paintCodes(); // de app.js
    $('joinForm').requestSubmit();
  }

  // ---- guardar al entrar: solo cuando la sala contestó, así no se guardan códigos equivocados ----
  let pendiente = null;
  const guardar = () => $('amigoGuardar').getAttribute('aria-checked') === 'true';
  function ponGuardar(si) {
    $('amigoGuardar').setAttribute('aria-checked', si);
    $('amigoNombreCampo').hidden = !si;
  }
  $('joinForm').addEventListener('submit', () => {
    const id = limpiaCodigo($('sessionId').value),
      clave = limpiaCodigo($('password').value);
    pendiente =
      CODIGO.test(id) && CODIGO.test(clave)
        ? { id, clave, nombre: limpiaNombre($('amigoNombre').value), guardar: guardar() }
        : null;
  });
  function entro() {
    const p = pendiente;
    pendiente = null;
    if (!p) return;
    const lista = lee(),
      ya = lista.find((a) => a.id === p.id);
    if (!ya && !p.guardar) return;
    if (ya) {
      ya.usado = Date.now();
      if (p.guardar) {
        ya.clave = p.clave;
        if (p.nombre) ya.nombre = p.nombre;
      }
    } else lista.push({ id: p.id, clave: p.clave, nombre: p.nombre || nombreLibre(lista), usado: Date.now() });
    guarda(lista);
    $('amigoNombre').value = '';
  }
  $('amigoGuardar').addEventListener('click', () => {
    ponGuardar(!guardar());
    try {
      localStorage.setItem(LLAVE_GUARDAR, guardar() ? '1' : '0');
    } catch {}
  });

  // ---- editar o borrar ----
  let editado = null,
    seguro = false;
  function abre(a) {
    editado = a.id;
    $('editaNombre').value = a.nombre;
    $('editaId').value = a.id;
    $('editaClave').value = a.clave;
    const oculto = document.body.classList.contains('streamer');
    for (const id of ['editaId', 'editaClave']) $(id).type = oculto ? 'password' : 'text';
    $('editaAviso').hidden = true;
    ponSeguro(false);
    $('amigoEditor').hidden = false;
  }
  function cierra() {
    $('amigoEditor').hidden = true;
    for (const id of ['editaNombre', 'editaId', 'editaClave']) $(id).value = '';
    editado = null;
  }
  function ponSeguro(si) {
    seguro = si;
    $('editaBorrar').textContent = T(si ? 'Tap again to delete' : 'Delete');
  }
  $('editaForma').addEventListener('submit', (event) => {
    event.preventDefault();
    const id = limpiaCodigo($('editaId').value),
      clave = limpiaCodigo($('editaClave').value),
      lista = lee(),
      a = lista.find((x) => x.id === editado),
      malos = !CODIGO.test(id) || !CODIGO.test(clave),
      repetido = lista.some((x) => x.id === id && x !== a);
    if (malos || repetido || !a) {
      $('editaAviso').textContent = T(repetido ? 'You already saved a friend with that ID.' : 'Enter the five-character ID and password.');
      $('editaAviso').hidden = false;
      return;
    }
    Object.assign(a, { id, clave, nombre: limpiaNombre($('editaNombre').value) || a.nombre });
    guarda(lista);
    cierra();
  });
  $('editaBorrar').addEventListener('click', () => {
    if (!seguro) return ponSeguro(true);
    guarda(lee().filter((x) => x.id !== editado));
    cierra();
  });
  $('editaCancelar').addEventListener('click', cierra);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !$('amigoEditor').hidden) cierra();
  });

  let si = true;
  try {
    si = localStorage.getItem(LLAVE_GUARDAR) !== '0';
  } catch {}
  ponGuardar(si);
  pinta();
  return { entro };
})();
