// Copyright (C) 2026 Link Master Games
// Parte de Link Master Games Juego Remoto, basado en OQB Remote Play (OH! QUÉ BACÁN) y en NX Remote Play (ElectroTamp).
// Software libre con licencia GNU GPL versión 2 (ver LICENSE). Las copias y versiones modificadas deben conservar este aviso.
'use strict';
// Escanea el QR de la sala con la cámara o desde una foto. La imagen se lee aquí mismo y nunca sale del dispositivo.
// Del QR solo se toman el ID y la clave: jamás se abre la dirección que traiga.
(() => {
  const $ = (id) => document.getElementById(id);
  const LADO = 800; // lado mayor de la imagen que se analiza
  const lienzo = document.createElement('canvas'),
    pincel = lienzo.getContext('2d', { willReadFrequently: true });
  let turno = 0, // cambia al abrir o cerrar; lo que quedó de un turno anterior se descarta
    camara = null,
    lector = null;

  // «…#s=IDIDICLAVE» (enlace de la sala) o los diez caracteres solos.
  function codigos(texto) {
    const m = /#s=([A-Z0-9]{5})([A-Z0-9]{5})$/i.exec(texto.trim()) || /^([A-Z0-9]{5})[\s:|,;/-]*([A-Z0-9]{5})$/i.exec(texto.trim());
    return m && { id: m[1].toUpperCase(), clave: m[2].toUpperCase() };
  }
  // El lector pesa: se baja la primera vez que se usa.
  function carga() {
    lector ??= new Promise((bien, mal) => {
      const s = document.createElement('script');
      s.src = 'lector-qr.js';
      s.onload = () => bien(window.LectorQR.decodeQR);
      s.onerror = () => {
        lector = null;
        s.remove();
        mal(new Error('lector'));
      };
      document.head.append(s);
    });
    return lector;
  }
  function lee(decodeQR, fuente, ancho, alto, lado) {
    const escala = Math.min(1, lado / Math.max(ancho, alto));
    lienzo.width = Math.max(1, Math.round(ancho * escala));
    lienzo.height = Math.max(1, Math.round(alto * escala));
    pincel.fillStyle = '#fff'; // una foto con fondo transparente se lee como si fuera blanco
    pincel.fillRect(0, 0, lienzo.width, lienzo.height);
    pincel.drawImage(fuente, 0, 0, lienzo.width, lienzo.height);
    try {
      return decodeQR(pincel.getImageData(0, 0, lienzo.width, lienzo.height)) || null;
    } catch {
      return null; // no hay un QR en esta imagen
    }
  }
  function avisa(texto) {
    $('qrAviso').textContent = texto ? T(texto) : '';
    $('qrAviso').hidden = !texto;
  }
  function apaga() {
    camara?.getTracks().forEach((t) => t.stop());
    camara = null;
    $('qrVideo').srcObject = null;
    $('qrMarco').hidden = true;
  }
  function cierra() {
    turno++;
    apaga();
    $('qrEscaner').hidden = true;
  }
  function usa(texto) {
    const c = codigos(texto);
    if (!c) {
      avisa('That QR code is not from a room.');
      return false;
    }
    cierra();
    if ($('connect').disabled) return true;
    $('sessionId').value = c.id;
    $('password').value = c.clave;
    paintCodes(); // de app.js
    $('joinForm').requestSubmit();
    return true;
  }

  async function abre() {
    const mio = ++turno;
    apaga();
    avisa('');
    $('qrEscaner').hidden = false;
    if (!navigator.mediaDevices?.getUserMedia) return avisa('The camera is not available here. You can choose a photo.');
    try {
      const [decodeQR, flujo] = await Promise.all([
        carga(),
        navigator.mediaDevices
          .getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } })
          .then((f) => {
            if (mio !== turno) f.getTracks().forEach((t) => t.stop());
            else camara = f;
            return f;
          }),
      ]);
      if (mio !== turno) return;
      const video = $('qrVideo');
      video.srcObject = flujo;
      $('qrMarco').hidden = false;
      await video.play();
      while (mio === turno) {
        if (video.videoWidth) {
          const texto = lee(decodeQR, video, video.videoWidth, video.videoHeight, LADO);
          if (texto && usa(texto)) return;
        }
        await new Promise((r) => setTimeout(r, 120));
      }
    } catch (error) {
      if (mio !== turno) return;
      apaga();
      nxLog(`qr: ${error && error.name}`); // sin el contenido del QR
      avisa(
        error?.name === 'NotAllowedError'
          ? 'Allow the camera in your browser, or choose a photo.'
          : error?.name === 'NotFoundError'
            ? 'No camera was found. You can choose a photo.'
            : 'The camera could not be opened. You can choose a photo.',
      );
    }
  }
  async function foto(archivo) {
    const mio = ++turno;
    apaga();
    avisa('');
    try {
      const [decodeQR, imagen] = await Promise.all([carga(), createImageBitmap(archivo)]);
      if (mio !== turno) return imagen.close();
      let texto = null;
      for (const lado of [LADO, 1600, 400]) if ((texto = lee(decodeQR, imagen, imagen.width, imagen.height, lado))) break;
      imagen.close();
      if (texto) usa(texto);
      else avisa('No QR code was found in that photo.');
    } catch {
      if (mio === turno) avisa('That photo could not be read.');
    }
  }

  $('qrAbrir').addEventListener('click', abre);
  $('qrCerrar').addEventListener('click', cierra);
  $('qrFoto').addEventListener('click', () => $('qrArchivo').click());
  $('qrArchivo').addEventListener('change', () => {
    const archivo = $('qrArchivo').files[0];
    $('qrArchivo').value = '';
    if (archivo) foto(archivo);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !$('qrEscaner').hidden) cierra();
  });
  // Al salir de la página se apaga la cámara.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && camara) cierra();
  });
  window.addEventListener('pagehide', cierra);
})();
