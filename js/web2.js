/* =====================================================================
   CocoNotas Web 2.0 · «El escritorio del profe» · JavaScript
   El scroll de la página manda: no se secuestra la rueda (subir lo deshace todo; trackpad y teclado igual).
   Cada bloque es independiente: si algo falla, la página se sigue viendo.
   1 Pasos · 2 Llegada (la ventana se coloca) · 3 Pasos y anotaciones · 4 Píldora · 5 Tu Mac · 6 Tarjeta
   7 Móvil (fichas) · 8 Versión · 9 «Es para Mac» · 10 Preguntas · 11 Año
   ===================================================================== */
(() => {
  const REPO = 'cocoeduardo/CocoNotas';
  const apilado = matchMedia('(max-width: 56rem), (prefers-reduced-motion: reduce), (max-aspect-ratio: 1/1)');   // igual que el CSS
  const limitar = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const suave = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reproducir = (v) => { const p = v.play(); if (p) p.catch(() => {}); };
  const dos = (n) => String(n + 1).padStart(2, '0');

  // ---------- 1. Los 8 pasos, en dos grupos (boceto: lienzo «Coconotas UI 2.0», tablero «5 · Boceto de la página web») ----------
  // Título (MAYÚSCULA + cursiva), frase (lo que va entre <mark> sale con subrayador), «extra» (debajo de la frase) y nota.
  // Las anotaciones van en % de la pantalla de la app: x, y = la pieza que señalan; «izq» = la etiqueta a su izquierda;
  // d → h = el tramo del vídeo (segundos) en que se ven; «ipad» = sobre la pantalla del iPad (paso con «ipad»).
  const IAS = '<div class="ias"><span><img src="img/logos/chatgpt.svg" alt="" width="18" height="18">ChatGPT</span>' +
    '<span><img src="img/logos/claude.svg" alt="Claude" height="15"></span><span><img src="img/logos/gemini.svg" alt="Gemini" height="17"></span></div>';
  const PASOS = [
    { grupo: 'Corregir', corto: 'Anota y puntúa', titulo: 'Corrige y puntúa <em>a la vez.</em>',
      frase: 'Anotas sobre el PDF o la imagen <mark>con la rúbrica al lado y la alumna ya puesta</mark>.',
      nota: 'Flechas, formas, texto y subrayador',
      anot: [{ x: 61, y: 46, t: 'Tus anotaciones', izq: true, d: 4.6, h: 14 }, { x: 71, y: 17, t: 'Su rúbrica', izq: true, d: 6.2, h: 14 }, { x: 77, y: 88, t: 'La nota, sola', izq: true, d: 9.5, h: 14 }] },
    { grupo: 'Corregir', corto: 'Con tu IA', titulo: 'Con tu IA <em>favorita.</em>',
      frase: 'Con la IA que ya usas. <mark>Te marca propuestas en la página y tú decides cuáles se quedan</mark>.',
      extra: IAS, nota: 'La IA solo lee lo que le pides',
      anot: [{ x: 79, y: 31, t: 'Se lo pides', d: 3.6, h: 14 }, { x: 44, y: 36, t: '✦ Propuestas de la IA', d: 7, h: 14 }, { x: 69, y: 78, t: 'Tú decides', izq: true, d: 9.1, h: 10.55 }] },
    { grupo: 'Corregir', corto: 'Cualquier archivo', titulo: '¿No es un PDF? <em>También.</em>', flotante: true,
      frase: 'Photoshop, Illustrator, AutoCAD o un vídeo: cualquier archivo se abre en su programa <mark>con su rúbrica flotando encima</mark>. «Siguiente» y pasas al siguiente alumno.',
      nota: 'La rúbrica se guarda sola',
      anot: [{ x: 30, y: 72, t: 'Su programa', d: 0.3 }, { x: 68, y: 9, t: 'Su rúbrica, flotando', izq: true, d: 0.9 }] },
    { grupo: 'Corregir', corto: 'En el iPad', titulo: 'Y en el iPad, <em>con el Apple Pencil.</em>', ipad: true,
      frase: 'Lo que corriges en el iPad <mark>aparece en el Mac al momento</mark>, con o sin conexión. Sin pasarte archivos.',
      nota: 'Próximamente en el App Store',
      anot: [{ ipad: true, x: 8, y: 66, t: 'Corriges aquí…', d: 4.5, h: 14.5 }, { x: 40, y: 62, t: '…y aparece aquí', d: 11.5, h: 22.6 }] },
    { grupo: 'Organizar el curso', corto: 'Calificaciones', titulo: 'Todo el curso, <em>en un sitio.</em>',
      frase: 'Evaluaciones, bloques, rúbricas y convocatorias, cada uno con su peso. <mark>Si no cumple un mínimo o tiene faltas, la nota lo tiene en cuenta sola</mark>.',
      nota: 'Media o evaluación continua: tú eliges',
      anot: [{ x: 74, y: 24.5, t: 'Cada evaluación, su peso', d: 0.4, h: 4.6 }, { x: 72, y: 37, t: 'La nota que acabas de poner', d: 5.6, h: 10 }] },
    { grupo: 'Organizar el curso', corto: 'Ejercicio nuevo', titulo: 'Un ejercicio nuevo, <em>en un minuto.</em>',
      frase: 'Le pones nombre y peso, y <mark>su rúbrica se monta aquí mismo</mark>. Cada apartado será una columna de la tabla.',
      nota: 'Todo se guarda en tu Excel',
      anot: [{ x: 32, y: 37, t: 'Sus apartados', d: 7.5, h: 12.8 }, { x: 66, y: 76, t: 'Así la verás al corregir', d: 8.5, h: 12.8 }] },
    { grupo: 'Organizar el curso', corto: 'Suelta el .zip', titulo: 'Suelta el .zip <em>y listo.</em>',
      frase: 'El .zip de Classroom o tus carpetas: <mark>cada entrega encuentra a su alumno sola</mark>, en el ejercicio que acabas de crear.',
      nota: 'Lo que ves es lo que hay en el Finder',
      anot: [{ x: 48, y: 19, t: 'Reconocidas solas', d: 4, h: 9 }, { x: 63, y: 45.5, t: 'Cada alumno, su carpeta', d: 4.8, h: 9 }] },
    { grupo: 'Organizar el curso', corto: 'Importa tu curso', titulo: 'Tu curso, <em>desde tu Excel.</em>',
      frase: '¿Empiezas con CocoNotas? Sueltas tu Excel de notas y tus carpetas, y <mark>la IA monta el curso entero</mark>: alumnos, evaluaciones y ejercicios.',
      nota: 'No se copia nada hasta que tú lo ves',
      anot: [{ x: 25, y: 42, t: 'Tu Excel de notas', d: 2.3, h: 6.5 }, { x: 62, y: 42, t: 'Tus carpetas', d: 3.5, h: 6.5 }, { x: 69, y: 28, t: 'La IA lo lee', d: 6.5, h: 7.4 }, { x: 81, y: 64, izq: true, t: 'Lo revisas antes de copiar', d: 7.9, h: 9.6 }, { x: 40, y: 6.5, t: 'Tu curso, montado', d: 11.9 }] },
  ];
  const IPAD = PASOS.findIndex((p) => p.ipad);

  const escena = $('[data-escena]');
  const fija = $('[data-fija]');
  const ventana = $('[data-ventana]');
  const mensaje = $('[data-mensaje]');
  // Las pantallas de la app: una por paso (data-paso); la de llegada es la del paso 01, que ya va sonando.
  // Casi todas son vídeos; la de un paso aún por grabar es un hueco.
  const pantallas = $$('[data-paso]', ventana);
  const pantalla = (n) => pantallas.find((el) => +el.dataset.paso === n);
  const esVideo = (el) => el && el.tagName === 'VIDEO';
  const capa = $('[data-anotaciones]');
  const tableta = $('[data-tableta]');
  const videoIpad = $('video', tableta);
  const capaIpad = $('[data-anotaciones-ipad]');
  const paso = $('[data-paso-texto]');
  const listaPasos = $('[data-pasos]');
  const pildora = $('[data-pildora]');
  const donde = $('[data-donde]');

  // Las anotaciones de cada paso (se crean una vez)
  const grupos = PASOS.map((p, i) => p.anot.map((a, k) => {
    const el = document.createElement('div');
    el.className = 'na' + (a.izq ? ' na--izq' : '');
    el.style.setProperty('--x', a.x + '%');
    el.style.setProperty('--y', a.y + '%');
    el.innerHTML = `<span class="na__rotulo">${a.t}</span>`;
    el.style.setProperty('--g', (k % 2 ? 2.5 : -3) + 'deg');          // unas a un lado y otras al otro, como pegadas a mano
    el.dataset.paso = i;
    (a.ipad ? capaIpad : capa).append(el);
    return el;
  }));

  // Las pastillas de los pasos: un circulito con su número (el actual, también con su nombre), en dos grupos con su
  // rótulo. Se pueden pulsar para ir a ese paso.
  const pastillas = [];
  PASOS.forEach((p, i) => {
    if (!i || p.grupo !== PASOS[i - 1].grupo) {
      const g = document.createElement('li');
      g.className = 'pasos__grupo' + (i ? '' : ' pasos__grupo--1');
      g.setAttribute('aria-hidden', 'true');
      g.textContent = p.grupo;
      listaPasos.append(g);
    }
    const li = document.createElement('li');
    li.innerHTML = `<button type="button" title="${p.corto}" aria-label="${dos(i)} · ${p.corto}"><i>${dos(i)}</i><span>${p.corto}</span></button>`;
    li.firstChild.addEventListener('click', () => irA(escena.offsetTop + (i + 1.5) * innerHeight, i));
    listaPasos.append(li);
  });
  [...listaPasos.children].forEach((li, k) => { li.style.setProperty('--i', k); if (!li.classList.contains('pasos__grupo')) pastillas.push(li); });
  // El nombre de cada pastilla se abre hasta SU ancho exacto (no hasta un tope común): así, mientras la anterior se
  // cierra, la nueva se abre al mismo ritmo y el conjunto no se ensancha de golpe a mitad del cambio.
  const medirNombres = () => pastillas.forEach((li) => li.style.setProperty('--ancho', $('span', li).scrollWidth + 'px'));
  medirNombres();
  if (document.fonts) document.fonts.ready.then(medirNombres);

  // ---------- 2. Llegada: dónde empieza la ventana (abajo, ancha) y dónde acaba (a la derecha, grande) ----------
  let G = null;
  const SALIDA = 0.7;   // pantallas de scroll que dura la salida (en el CSS: .escena, 100vh × (8 pasos + 2 + 0,7))
  function geometria() {
    if (apilado.matches) { G = null; ['left', 'top', 'width', 'transform'].forEach((k) => { ventana.style[k] = ''; }); return; }
    const vw = innerWidth, vh = innerHeight;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const m = Math.max(2.5 * rem, (vw - 90 * rem) / 2);              // margen: el contenido nunca pasa de 90rem (como --m)
    // (todas las medidas en rem: siguen al tamaño de letra, como el CSS)
    const col = Math.max(15.5 * rem, Math.min(21.25 * rem, (vw - 2 * m) * 0.23));  // columna del texto del paso
    const hueco = 2.5 * rem;                                                       // entre el texto y la ventana
    const izq = m + col + hueco;
    const arriba = 5.5 * rem;                                                      // la píldora
    const altoPasos = listaPasos.offsetHeight;
    const abajo = altoPasos + 2.75 * rem;                                          // las pastillas, abajo del todo
    const altoLibre = vh - arriba - abajo;
    // La ventana: por el alto que queda, hasta 112rem de ancho. Si cabe en el ancho del contenido (90rem), va a la
    // derecha como siempre y el texto ocupa el resto; si no (monitores grandes), solo la demo se sale de los 90rem:
    // texto + ventana juntos y centrados.
    const wAlto = Math.min(altoLibre * 2560 / 1580, 112 * rem);
    const wContenido = vw - m - izq;
    const grande = wAlto > wContenido;
    const w = grande ? Math.min(wAlto, vw - 5 * rem - col - hueco) : wAlto;
    const h = w * 1580 / 2560;
    const xTexto = grande ? (vw - col - hueco - w) / 2 : m;
    // en vertical, centrada entre la píldora y las pastillas (que van siempre abajo y centradas en la pantalla)
    const y = arriba + (altoLibre - h) / 2;
    const F = { x: grande ? xTexto + col + hueco : vw - m - w, y, w };
    // al llegar: debajo del mensaje, casi a todo el ancho
    const finMensaje = mensaje.offsetTop + mensaje.offsetHeight;
    const S = { x: m, y: Math.min(finMensaje + 2.75 * rem, vh - 4 * rem), w: vw - 2 * m };   // la app asoma siempre
    // al irse (tras el último paso): vuelve al ancho del contenido (90rem), centrada, como si nada hubiera pasado
    const wE = Math.min(w, vw - 2 * m);
    const E = { x: w > vw - 2 * m ? m : F.x, y: y + (h - wE * 1580 / 2560) / 2, w: wE };
    // El paso del iPad (medidas del boceto, con la ventana de 1007 px): el Mac se encoge a 760 px y baja 34; el iPad
    // (519 × 720, con el lápiz pegado a la derecha) acaba a 968 px del borde izquierdo de la ventana. Si no cabe entre
    // la píldora y las pastillas, se hace más pequeño.
    const k = w / 1007;
    const tArriba = Math.max(4.5 * rem, F.y - 52 * k);
    const tAlto = Math.min(720 * k, vh - 1.5 * rem - altoPasos - 0.75 * rem - tArriba);
    const u = tAlto / 720;
    G = { F, S, E, mac: { s: 760 / 1007, dy: 34 * k } };
    fija.style.setProperty('--tab-x', (F.x + 968 * k - 519 * u) + 'px');
    fija.style.setProperty('--tab-y', tArriba + 'px');
    fija.style.setProperty('--tab-u', (16 * u) + 'px');
    fija.style.setProperty('--dir-x', (F.x + 307 * k) + 'px');
    fija.style.setProperty('--dir-y', (tArriba + 26 * u) + 'px');
    fija.style.setProperty('--sy', S.y + 'px');                    // el escritorio de adorno, por encima de la ventana
    // (la carpeta de «Tu Mac» usa el mismo tamaño que los iconos de este escritorio)
    document.documentElement.style.setProperty('--u-escritorio', getComputedStyle($('[data-escritorio]')).fontSize);
    ventana.style.left = F.x + 'px';
    ventana.style.top = F.y + 'px';
    ventana.style.width = F.w + 'px';
    // el texto del paso, pegado a la izquierda de la ventana
    fija.style.setProperty('--col', (F.x - xTexto - hueco) + 'px');
    fija.style.setProperty('--paso-x', xTexto + 'px');
    fija.style.setProperty('--paso-y', Math.max(6.5 * rem, F.y - 3 * rem) + 'px');
  }

  // ---------- 3. Pasos y anotaciones ----------
  let actual = null;    // 0…7 = los pasos
  let cambio;
  const cargar = (v) => { if (esVideo(v) && !v.getAttribute('src') && v.dataset.src) v.src = v.dataset.src; };
  const cartel = (v) => {
    if (v && v.dataset.poster && !v.getAttribute('poster')) v.poster = v.dataset.poster;
    // (el paso 03 lleva además su fondo: la captura de Illustrator)
    const fondo = v && v.classList.contains('flotante__rubrica') ? $('.flotante__fondo', ventana) : null;
    if (fondo && !fondo.getAttribute('src')) fondo.src = fondo.dataset.src;
  };
  function ponerPaso(n) {
    if (n === actual) return;
    const primero = actual === null;
    actual = n;
    pantallas.forEach((v) => {
      const i = +v.dataset.paso;
      const activo = i === n;
      if (activo) { cartel(v); cargar(v); }                                         // carga perezosa
      if (i === n + 1) cartel(v);
      if (i === n + 1 && esVideo(v) && !v.getAttribute('src') && fija.classList.contains('listo')) { v.preload = 'auto'; cargar(v); }   // el siguiente, listo (ya en la demo: al entrar, solo el primero)
      v.classList.toggle('activo', activo);
      if (!esVideo(v)) return;
      if (activo) { v.currentTime = 0; reproducir(v); } else v.pause();
    });
    // el iPad: su vídeo suena a la vez que el del Mac (grabados juntos, duran lo mismo)
    if (n === IPAD - 1 || n === IPAD) cartel(videoIpad);
    if (n === IPAD) { cargar(videoIpad); videoIpad.currentTime = 0; reproducir(videoIpad); }
    else { videoIpad.pause(); if (n === IPAD - 1) { videoIpad.preload = 'auto'; cargar(videoIpad); } }
    pastillas.forEach((li, i) => { li.classList.toggle('actual', i === n); li.classList.toggle('visto', i < n); });
    anotar();
    if (n < 0) return;
    const poner = () => {
      $('[data-paso-numero]', paso).textContent = dos(n);
      $('[data-paso-grupo]', paso).textContent = PASOS[n].grupo;
      $('[data-paso-titulo]', paso).innerHTML = PASOS[n].titulo;
      $('[data-paso-frase]', paso).innerHTML = PASOS[n].frase;   // (texto nuestro, con <mark> en lo importante)
      $('[data-paso-extra]', paso).innerHTML = PASOS[n].extra || '';
      $('[data-paso-nota]', paso).textContent = PASOS[n].nota;
      paso.classList.remove('cambiando');
    };
    clearTimeout(cambio);
    if (primero) poner(); else { paso.classList.add('cambiando'); cambio = setTimeout(poner, 200); }
  }
  // las del paso actual se dibujan solo en su tramo del vídeo (d → h, en segundos) y con la ventana ya colocada
  // (se van ANTES de que cambie la pantalla del vídeo y antes de que vuelva a empezar: «ANTES» segundos)
  const ANTES = 0.45;
  function anotar() {
    const ver = fija.classList.contains('listo');
    const v = actual >= 0 ? pantalla(actual) : null;
    const t = esVideo(v) ? v.currentTime : 0;
    const dur = esVideo(v) && v.duration ? v.duration : 99;
    grupos.forEach((g, i) => g.forEach((el, k) => {
      const a = PASOS[i].anot[k];
      const on = ver && i === actual && t >= (a.d || 0) && t < Math.min(a.h || 99, dur) - ANTES;
      if (on !== el.classList.contains('on')) el.classList.toggle('on', on);
    }));
  }
  // a cada fotograma mientras suena el vídeo (el «timeupdate» del navegador llega solo 4 veces por segundo); en el paso
  // del iPad, además, el vídeo del iPad se mantiene al compás del Mac
  (function bucle() {
    const v = actual >= 0 ? pantalla(actual) : null;
    if (esVideo(v) && !v.paused) {
      anotar();
      if (actual === IPAD && videoIpad.readyState > 1 && Math.abs(videoIpad.currentTime - v.currentTime) > 0.25) videoIpad.currentTime = v.currentTime;
    }
    requestAnimationFrame(bucle);
  })();
  pantallas.filter(esVideo).forEach((v) => v.addEventListener('timeupdate', () => { if (v.classList.contains('activo')) anotar(); }));   // por si acaso

  // ---------- 4. La píldora: aparece al bajar y dice dónde estás ----------
  const secciones = $$('[data-seccion]');
  function ponerPildora(recorrido) {
    const vh = innerHeight;
    const enEscena = M.finEscena - scrollY > vh * 0.5;
    const ver = recorrido > vh * 0.45 || !enEscena;
    if (ver !== pildora.classList.contains('ver')) pildora.classList.toggle('ver', ver);
    if (enEscena) { ponerDonde(actual !== null && actual >= 0 ? `${dos(actual)} / 08 · ${PASOS[actual].corto}` : ''); return; }
    const s = M.secciones.filter(([y]) => y - scrollY < vh * 0.5).pop();
    ponerDonde(s ? s[1] : '');
  }
  // Cambia el texto de la píldora sin saltos: el hueco crece o encoge con suavidad hasta el ancho del texto nuevo
  // (y el texto cambia en un fundido corto). Solo si el texto es otro.
  let textoDonde = null, cambioDonde;
  function ponerDonde(texto) {
    if (texto === textoDonde) return;
    const primero = textoDonde === null;
    textoDonde = texto;
    const antes = donde.offsetWidth;
    donde.style.width = 'auto';
    donde.textContent = texto;
    const despues = texto ? donde.offsetWidth : 0;
    if (primero || matchMedia('(prefers-reduced-motion: reduce)').matches) { donde.style.width = texto ? '' : '0px'; return; }
    donde.style.width = antes + 'px';
    void donde.offsetWidth;                         // (el navegador apunta el ancho de antes…)
    donde.style.width = despues + 'px';             // (…y la transición lleva al nuevo)
    donde.classList.add('cambiando');
    clearTimeout(cambioDonde);
    cambioDonde = setTimeout(() => donde.classList.toggle('cambiando', false), 160);
  }

  // ---------- 5. Tu Mac: el Excel y el Finder juntos; al bajar giran un poco ----------
  const tumac = $('[data-tumac]');
  const tumacVideos = $$('video', tumac);
  let tumacEmpezado = false;
  function empezarTuMac() {
    tumacEmpezado = true;
    tumacVideos.forEach((v) => { if (!v.getAttribute('src')) v.src = v.dataset.src; v.classList.add('activo'); reproducir(v); });
  }

  // ---------- 6. Tarjeta de descarga ----------
  const tarjeta = $('[data-tarjeta]');

  // Rendimiento (sobre todo Safari): cada valor que cambia con el scroll se escribe SOLO en la pieza que lo usa y solo
  // si ha cambiado (escribirlo en la escena entera obligaba a recalcular sus ~190 elementos en cada movimiento), y las
  // posiciones de las secciones se leen una vez (al cargar y al cambiar el tamaño), no en cada movimiento.
  const escritos = new Map();
  function poner(el, nombre, valor) {
    let m = escritos.get(el);
    if (!m) escritos.set(el, (m = {}));
    if (m[nombre] === valor) return;
    m[nombre] = valor;
    if (nombre === 'transform') el.style.transform = valor; else el.style.setProperty(nombre, valor);
  }
  const arriba = $('[data-arriba]');
  const escritorio = $('[data-escritorio]');
  const directo = $('.directo');
  const enPagina = (el) => { let y = 0; for (let e = el; e; e = e.offsetParent) y += e.offsetTop; return y; };
  let M = null;   // dónde empieza cada cosa en la página (en px desde arriba)
  function medidas() {
    M = { escena: enPagina(escena), tumac: enPagina(tumac), tumacAlto: tumac.offsetHeight, tarjeta: enPagina(tarjeta),
          finEscena: enPagina(escena) + escena.offsetHeight, secciones: secciones.map((el) => [enPagina(el), el.dataset.seccion]) };
  }

  function cada() {
    const vh = innerHeight;
    if (!M) medidas();
    const recorrido = scrollY - M.escena;
    if (!apilado.matches && G) {
      // Llegada: el primer alto de pantalla coloca la ventana; luego, un paso por pantalla.
      const p = limitar(recorrido / vh);
      const e = suave(p);
      const pt = p.toFixed(4);
      poner(arriba, '--p', pt); poner(mensaje, '--p', pt); poner(escritorio, '--p', pt);
      const { F, S, E } = G;
      // Salida: pasado el último paso, un trozo de scroll más (SALIDA pantallas) para volver al ancho del contenido
      const fuera = suave(limitar((recorrido - (PASOS.length + 1) * vh) / (SALIDA * vh)));
      const A = fuera > 0 ? E : S, k = fuera > 0 ? fuera : 1 - e;   // de F hacia A, en la proporción k
      // El paso del iPad: entra y sale con el scroll, a caballo entre un paso y otro (0,25 pantallas); el Mac se encoge
      const r = recorrido / vh;
      const ip = IPAD < 0 || (salto && salto.paso !== IPAD) ? 0 : suave(Math.min(limitar((r - IPAD - 0.9) / 0.25), limitar((IPAD + 2.1 - r) / 0.25)));
      poner(tableta, '--ip', ip.toFixed(3)); poner(directo, '--ip', ip.toFixed(3));
      // el escritorio de adorno se queda de fondo (35 %) mientras sube la ventana y se va al empezar el primer paso
      poner(escritorio, '--demo', limitar((r - 0.9) / 0.3).toFixed(3));
      const s = (F.w + (A.w - F.w) * k) / F.w * (1 - (1 - G.mac.s) * ip);
      const x = (A.x - F.x) * k, y = (A.y - F.y) * k + G.mac.dy * ip;
      poner(ventana, 'transform', `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(4)})`);
      const listo = p >= 0.97 && fuera < 0.15;   // al irse, el texto, las pastillas y las notas se van antes
      if (listo !== fija.classList.contains('listo')) {
        fija.classList.toggle('listo', listo); anotar();
        const sig = listo && actual !== null ? pantalla(actual + 1) : null;   // ya en la demo: el vídeo siguiente, preparado
        if (esVideo(sig) && !sig.getAttribute('src')) { sig.preload = 'auto'; cartel(sig); cargar(sig); }
      }
      // (en un salto con un clic, los pasos de en medio no se encienden: se pone el de destino, o se queda como estaba)
      if (!salto) ponerPaso(limitar(Math.floor(recorrido / vh + 0.03) - 1, 0, PASOS.length - 1));   // la llegada ya enseña el paso 01
      else if (salto.paso !== null) ponerPaso(salto.paso);

      // Tu Mac: el Finder empieza a sonar al llegar; las piezas giran un poco según se baja (--q de 0 a 1)
      const tTop = M.tumac - scrollY;
      if (tTop < vh && !tumacEmpezado) empezarTuMac();
      if (tTop < vh * 0.6) tumac.classList.add('visto');           // el subrayador de la lista se pinta al llegar
      if (tTop < vh && tTop > -M.tumacAlto) poner(tumac, '--q', limitar((vh - tTop) / (M.tumacAlto + vh)).toFixed(3));   // de 0 (entra) a 1 (sale)

      // Tarjeta: entra torcida desde abajo y se endereza a un tercio de la pantalla
      const tj = M.tarjeta - scrollY;
      if (tj < vh * 1.3) poner(tarjeta, '--t', limitar((vh - tj) / (vh * 0.65)).toFixed(3));
    }
    ponerPildora(recorrido);
  }

  let pendiente = false;
  addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(() => { pendiente = false; cada(); }); } }, { passive: true });
  addEventListener('resize', () => { medirNombres(); geometria(); medidas(); cada(); });
  // Desplazamiento con un clic (el logo, «Descargar», el menú, las pastillas): arranca deprisa y frena al llegar.
  // Dura según lo lejos que vaya (0,6–1,6 s). Mientras dura, los pasos de en medio no se encienden («salto»); si la
  // persona toca la rueda, el trackpad o una tecla, se para y manda ella.
  let salto = null;
  function irA(y, paso = null) {
    const desde = scrollY;
    const hasta = Math.max(0, Math.min(y, document.documentElement.scrollHeight - innerHeight));
    if (salto) cancelAnimationFrame(salto.raf);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(hasta - desde) < 2) { salto = null; scrollTo(0, hasta); return; }
    const dura = Math.min(1600, 600 + Math.abs(hasta - desde) / innerHeight * 90);
    const t0 = performance.now();
    const curva = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);   // acelera y frena
    salto = { paso, raf: 0 };
    if (paso !== null) ponerPaso(paso);
    const avanzar = (ahora) => {
      const t = Math.min(1, (ahora - t0) / dura);
      scrollTo(0, desde + (hasta - desde) * curva(t));
      if (t < 1) salto.raf = requestAnimationFrame(avanzar);
      else { salto = null; cada(); }
    };
    salto.raf = requestAnimationFrame(avanzar);
  }
  const parar = () => { if (salto) { cancelAnimationFrame(salto.raf); salto = null; cada(); } };
  ['wheel', 'touchstart', 'keydown'].forEach((t) => addEventListener(t, parar, { passive: true }));
  // «Cómo funciona» y «Ver cómo funciona»: hasta la demo, con la ventana ya en su sitio
  $$('[data-ver-demo]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    if (apilado.matches) irA(ventana.getBoundingClientRect().top + scrollY - 5 * parseFloat(getComputedStyle(document.documentElement).fontSize));
    else irA(escena.offsetTop + innerHeight + 2, 0);
  }));
  // Los demás enlaces de la página (#arriba, #tu-mac, #preguntas, #descargar), con el mismo desplazamiento suave
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || a.hasAttribute('data-ver-demo')) return;
    const id = a.getAttribute('href').slice(1);
    const el = id === 'arriba' ? null : document.getElementById(id);
    if (id !== 'arriba' && !el) return;
    e.preventDefault();
    const margen = el ? parseFloat(getComputedStyle(el).scrollMarginTop) || 0 : 0;
    irA(el ? el.getBoundingClientRect().top + scrollY - margen : 0);
    history.replaceState(null, '', '#' + id);
  });

  // ---------- 7. Móvil y movimiento reducido: cada paso, una ficha con su vídeo (solo suena el que se ve) ----------
  const mirar = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) { if (!v.getAttribute('src') && v.dataset.src) v.src = v.dataset.src; v.classList.add('activo'); reproducir(v); }
    else v.pause();
  }), { rootMargin: '200px 0px' }) : null;
  let fichas = null;
  function modo() {
    if (apilado.matches && !fichas) {
      fichas = document.createElement('div');
      fichas.className = 'fichas';
      PASOS.forEach((p, i) => {
        const ficha = document.createElement('div');
        ficha.className = 'ficha-paso';
        ficha.innerHTML = `<p class="mini mini--tinta">${dos(i)} / 08 · ${p.grupo}</p><h3>${p.titulo}</h3><p>${p.frase}</p>${p.extra || ''}<div class="ventana"><div class="ventana__pantalla"></div></div>`;
        const original = pantalla(i);
        fichas.append(ficha);
        const v = document.createElement('video');
        v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
        v.dataset.src = original.dataset.src || original.getAttribute('src');
        v.poster = original.dataset.poster || original.getAttribute('poster') || '';
        v.setAttribute('aria-label', original.getAttribute('aria-label') || '');
        if (p.flotante) { v.className = original.className; const f = $('.flotante__fondo', ventana).cloneNode(); f.src = f.dataset.src; f.loading = 'lazy'; $('.ventana__pantalla', ficha).append(f); }
        $('.ventana__pantalla', ficha).append(v);
        if (mirar) mirar.observe(v); else { v.src = v.dataset.src; v.classList.add('activo'); }
      });
      ventana.style.display = 'none';
      pantallas.filter(esVideo).forEach((v) => v.pause()); videoIpad.pause();
      fija.append(fichas);
      tumacVideos.forEach((v) => { if (mirar) mirar.observe(v); });

    } else if (!apilado.matches && fichas) {
      fichas.remove(); fichas = null;
      ventana.style.display = '';
      actual = null;
    }
    geometria();
    if (!apilado.matches && actual === null) ponerPaso(0);
    cada();
  }
  apilado.addEventListener('change', modo);
  addEventListener('load', () => { geometria(); medidas(); cada(); });   // con las fuentes ya cargadas, el mensaje mide lo suyo
  modo();

  // ---------- 8. Versión y peso de la descarga (siempre la última, leída de GitHub) ----------
  (async () => {
    try {
      const r = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } });
      if (!r.ok) return;
      const d = await r.json();
      const num = String(d.tag_name || '').replace(/^v/i, '');
      const fecha = new Date(d.published_at).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
      const dmg = (d.assets || []).find((a) => a.name === 'CocoNotas.dmg');
      const mb = dmg ? `${Math.max(1, Math.round(dmg.size / 1e6))} MB` : '';
      const rotulo = $('[data-version]');
      if (rotulo) rotulo.textContent = [num && `Versión ${num}`, fecha, mb].filter(Boolean).join(' · ');
      $$('[data-version-corta]').forEach((el) => { el.textContent = num ? `versión ${num}` : 'beta'; });
    } catch (e) { /* sin conexión con GitHub: se queda el texto genérico */ }
  })();

  // ---------- 9. En el móvil o el iPad: «CocoNotas es para Mac» ----------
  (() => {
    const ua = navigator.userAgent;
    const esIpad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    const esMovil = esIpad || /iPhone|iPod|Android|Mobile/i.test(ua);
    const dialogo = $('#para-mac');
    if (!esMovil || !dialogo || typeof dialogo.showModal !== 'function') return;
    const enlace = location.href.split('#')[0];
    const aviso = $('[data-aviso]', dialogo);
    $$('[data-descarga]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); aviso.textContent = ''; dialogo.showModal(); }));
    $('[data-cerrar]', dialogo).addEventListener('click', () => dialogo.close());
    dialogo.addEventListener('click', (e) => { if (e.target === dialogo) dialogo.close(); });
    $('[data-compartir]', dialogo).addEventListener('click', async () => {
      const datos = { title: 'CocoNotas', text: 'CocoNotas, para corregir en el Mac:', url: enlace };
      try {
        if (navigator.share) { await navigator.share(datos); return; }
        await navigator.clipboard.writeText(enlace);
        aviso.textContent = 'Enlace copiado. Pégalo donde quieras.';
      } catch (e) { if (!e || e.name !== 'AbortError') aviso.textContent = enlace; }
    });
  })();

  // ---------- 10. Preguntas: se despliegan y se recogen con suavidad (una abierta a la vez) ----------
  (() => {
    const lista = $$('.preguntas__lista details');
    const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
    const anims = new Map();
    function mover(d, abrir) {
      const sum = $('summary', d);
      if (anims.has(d)) anims.get(d).cancel();
      d.classList.toggle('abierta', abrir);
      if (sinMovimiento.matches) { d.open = abrir; return; }
      const desde = d.offsetHeight;
      if (abrir) d.open = true;
      const hasta = abrir ? d.scrollHeight : sum.offsetHeight + parseFloat(getComputedStyle(d).borderTopWidth || 0);
      const an = d.animate({ height: [desde + 'px', hasta + 'px'] }, { duration: abrir ? 420 : 320, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)' });
      anims.set(d, an);
      an.onfinish = () => { anims.delete(d); if (!abrir) d.open = false; medidas(); };
    }
    lista.forEach((d) => {
      d.name = '';                                  // la exclusividad la llevamos aquí, con animación
      d.classList.toggle('abierta', d.open);
      $('summary', d).addEventListener('click', (e) => {
        e.preventDefault();
        const abrir = !d.classList.contains('abierta');
        if (abrir) lista.forEach((o) => { if (o !== d && o.classList.contains('abierta')) mover(o, false); });
        mover(d, abrir);
      });
    });
  })();

  // ---------- 11. Año del pie ----------
  $$('[data-anio]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
