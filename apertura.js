// Video de apertura: sale al abrir o recargar la página, antes que el resto.
// Si algo falla (video, conexión, permiso para reproducir) se retira solo y nunca tapa el sistema.
(function () {
  var INICIO = 1.4, FIN = 5.3; // antes hay cielo vacío y después el logo ya está quieto
  var red = navigator.connection;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || (red && red.saveData)) return;

  var ruta = document.currentScript.dataset.video;
  var capa = document.createElement('div');
  capa.id = 'apertura';
  var video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.setAttribute('aria-hidden', 'true');
  video.preload = 'auto';
  var saltar = document.createElement('button');
  saltar.type = 'button';
  saltar.textContent = 'Saltar';
  capa.append(video, saltar);

  var saliendo = false;
  function salir() {
    if (saliendo) return;
    saliendo = true;
    clearTimeout(lento);
    clearTimeout(tope);
    ['keydown', 'wheel', 'touchmove'].forEach(function (e) { removeEventListener(e, salir); });
    capa.classList.add('saliendo');
    setTimeout(function () { capa.remove(); }, 700);
  }
  var lento = setTimeout(function () { if (video.currentTime <= INICIO + .05) salir(); }, 2500);
  var tope = setTimeout(salir, 7000);

  capa.addEventListener('click', salir);
  ['keydown', 'wheel', 'touchmove'].forEach(function (e) { addEventListener(e, salir, { passive: true }); });
  video.addEventListener('timeupdate', function () { if (video.currentTime >= FIN) salir(); });
  video.addEventListener('ended', salir);
  video.addEventListener('error', salir);
  document.body.prepend(capa);
  video.src = ruta + '#t=' + INICIO;
  var inicio = video.play();
  if (inicio) inicio.catch(salir);
})();
