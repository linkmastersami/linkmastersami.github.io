# Link Master Games Juego Remoto

Página para entrar desde el navegador a una Switch que tiene abierta la sala de OQB Remote Play.

## Créditos

- **NX Remote Play**, proyecto original, de **ElectroTamp**: https://github.com/ElectroTamp/NX-Remote-Play
- **OQB Remote Play**, la versión en la que se basa esta página, de **OH! QUÉ BACÁN**: https://github.com/ohquebacan/NX-Remote-Play
- **Modificaciones** de esta versión: **Link Master Games**.
- Letras: ver `assets/FUENTES.txt` y `assets/Baloo2-OFL.txt`. Lector de QR: `assets/LICENSE-QR.txt`. Filtro FSR: `assets/LICENSE-FSR1.txt`.

Es una versión independiente. No es oficial, ni la hicieron o respaldan ElectroTamp, OH! QUÉ BACÁN o Nintendo.

Licencia **GNU GPL versión 2**, sin garantía. El texto completo está en `LICENSE`.
El código completo de la página son estos mismos archivos, sin compilar ni comprimir.

## Cambios del 29 de diciembre de 2026

Base: página publicada de OQB Remote Play 1.0.0-beta.2+oqb.9 (rama `gh-pages`, commit `527778c`).

- `amigos.js` (nuevo): lista «Mis amigos». Guarda nombre, ID y clave en el dispositivo cuando la sala contesta; se entra con un toque y se puede editar o borrar.
- `escanear.js` (nuevo): lee el QR de la sala con la cámara o desde una foto, sin mandar la imagen a ningún lado.
- `lector-qr.js` (nuevo): librería `qr` 0.7.3 de Paul Miller, licencia MIT (`assets/LICENSE-QR.txt`).
- `telefono.js`, `marco.html` y `marco.js` (nuevos), `app.js`: en un teléfono con «Sitio de escritorio» la página se muestra con el tamaño real del teléfono.
- `index.html`, `app.css`, `idioma.js`: el escáner, la lista, la opción de guardar, el editor, sus textos en español e inglés, el nombre nuevo y los créditos a la vista.
- `chat.js` (nuevo), `app.js`, `index.html`, `app.css`, `idioma.js`: chat con la consola por un canal propio de la misma conexión directa. Solo aparece si la consola tiene el módulo de Link Master Games.
- `app.js`, `index.html`, `idioma.js`: el sonido empieza encendido en cada partida; «Buscar actualizaciones» revisa e instala la versión publicada de esta página, no la del proyecto original.
- `upscale.js`: la imagen más nítida empieza encendida con el filtro ligero; se recuerda si se apaga.
- `app.js`, `upscale.js`, `index.html`, `app.css`, `idioma.js`: al conectar, el teléfono se pone solo en horizontal y la imagen se estira a la pantalla sin recortarse; las dos cosas se pueden apagar.
- `app.js`: avisa a `amigos.js` cuando se logró la conexión; cambia el título del reporte de fallas.
- `sw.js`: clave y lista de archivos propias (se renuevan con `sella_version.py`).
- `manifest.webmanifest` y los íconos: nombre e ícono de Link Master Games. Se quitó el logo de OQB (`app_logo.png`).

## Cambios del 30 de diciembre de 2026

- `app.js`, `index.html`, `app.css`, `idioma.js`: si los dos internet no logran conectarse, la página vuelve a empezar sola, hasta 3 intentos con pausas de 10 y 20 segundos; muestra en cuál va, mantiene la pantalla encendida y se puede cancelar. Un código equivocado o una sala llena en el primer intento se avisan de inmediato.

- `espera.js` (nuevo), `app.js`, `index.html`, `app.css`, `idioma.js`: pantalla de espera mientras conecta, con un personaje que corre y brinca, el paso real en que va la conexión y el botón de cancelar.

## No cambiar

`directo.js` usa los textos `OQB Remote Play directo 1` y `OQB-REDES 1` como parte del protocolo. No son marca: si se cambian, la página ya no encuentra la consola.
