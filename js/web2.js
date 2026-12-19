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

  // ---------- 1. Los 8 pasos: título (MAYÚSCULA + cursiva), frase, nota y anotaciones sobre la app ----------
  // Las anotaciones van en % de la ventana: x, y = la pieza que señalan; «izq» = la etiqueta a su izquierda.
  // En «frase», lo que va entre <mark> sale subrayado como con el rotulador.
  const PASOS = [
    { corto: 'Recién abierta', titulo: 'CocoNotas, <em>recién abierta</em>',
      frase: 'Todo empieza en la pantalla de inicio: <mark>tus cursos y lo último que corregiste, a un clic</mark>.',
      nota: 'Tus cursos son carpetas de tu Mac',
      anot: [{ x: 25, y: 17, t: 'Tus cursos', d: 0.4, h: 5.3 }, { x: 33, y: 35, t: 'Lo último que abriste', d: 1, h: 5.3 }, { x: 75, y: 30, t: 'Se abre con su rúbrica', izq: true, d: 6.2, h: 9 }] },
    { corto: 'Importar', titulo: 'Tu curso, <em>en un minuto</em>',
      frase: 'Sueltas tu Excel de notas y tus carpetas. <mark>La IA monta el curso</mark> con sus evaluaciones, ejercicios y notas; antes de copiar nada, lo revisas.',
      nota: 'Con tu cuenta de IA · nada se copia sin tu visto bueno',
      anot: [{ x: 25, y: 42, t: 'Tu Excel', d: 4.6, h: 8.8 }, { x: 62, y: 42, t: 'Tus carpetas', d: 5.8, h: 8.8 }, { x: 69, y: 28, t: 'La IA lo lee', d: 8.8, h: 9.7 }, { x: 81, y: 64, izq: true, t: 'Lo revisas antes de copiar', d: 10.2, h: 11.9 }, { x: 40, y: 6.5, t: 'Tu curso, montado', d: 14.2, h: 18 }] },
    { corto: 'Entregas', titulo: 'Cada entrega, <em>con su alumno</em>',
      frase: 'Abres un ejercicio y <mark>ves quién ha entregado y qué falta por corregir</mark>. Doble clic y se abre.',
      nota: 'Lo que ves es lo que hay en el Finder',
      anot: [{ x: 63, y: 45.5, t: 'Cada alumno, su entrega', d: 0.4, h: 4.9 }, { x: 97, y: 17, t: 'Por corregir · corregidas', izq: true, d: 1, h: 4.9 }, { x: 75, y: 30, t: 'Con su rúbrica al lado', izq: true, d: 5.6, h: 9 }] },
    { corto: 'Anota y puntúa', titulo: 'Anota y puntúa <em>a la vez</em>',
      frase: 'Correcciones sobre el PDF y su rúbrica al lado, con la alumna ya puesta. <mark>La nota se calcula sola.</mark>',
      nota: 'El original del alumno nunca se toca',
      anot: [{ x: 42, y: 10, t: 'Herramientas', d: 0.8, h: 14 }, { x: 61, y: 46, t: 'Tu marca', izq: true, d: 4.6, h: 14 }, { x: 71, y: 17, t: 'Rúbrica al lado', izq: true, d: 6.2, h: 14 }, { x: 77, y: 88, t: 'La nota, sola', izq: true, d: 9.5, h: 14 }] },
    { corto: 'La IA propone', titulo: 'La IA propone. <em>Tú decides.</em>',
      frase: 'Con tu cuenta de ChatGPT, Claude o Gemini. <mark>Cada corrección queda pendiente (✦) hasta que la aceptas</mark> o la quitas.',
      nota: 'La IA solo lee lo que le pides',
      anot: [{ x: 79, y: 31, t: 'Se lo pides', d: 3.6, h: 14 }, { x: 44, y: 36, t: '✦ Propuestas de la IA', d: 7, h: 14 }, { x: 84, y: 86, t: 'Tú decides', izq: true, d: 9.7, h: 11.2 }] },
    { corto: 'Calificaciones', titulo: 'La nota, <em>ya en su sitio</em>',
      frase: 'Calificaciones funciona <mark>como un Excel de verdad</mark>: cada nota cuenta en su evaluación y en la final, con sus porcentajes.',
      nota: 'Se guarda en tu Calificaciones.xlsx',
      anot: [{ x: 74, y: 3.5, t: 'Abrir en Excel', izq: true, d: 0.4, h: 2.4 }, { x: 72, y: 37, t: 'El 8,50 de Lucía', d: 5.6, h: 10 }, { x: 36, y: 20.5, t: 'Nota hasta hoy', d: 7, h: 10 }] },
    { corto: 'Ejercicio nuevo', titulo: 'Un ejercicio nuevo, <em>sin complicarte</em>',
      frase: 'Lo creas en su bloque, le haces la rúbrica y <mark>CocoNotas le prepara su carpeta</mark>.',
      nota: 'Su columna en la tabla y su carpeta en el Finder',
      anot: [{ x: 50, y: 41, t: 'Con rúbrica y carpeta', d: 3.8, h: 6.5 }, { x: 64, y: 55, t: 'La rúbrica, delante', d: 7.3, h: 12.8 }, { x: 97, y: 20, t: 'Su columna, lista', izq: true, d: 13.1, h: 99 }] },
    { corto: 'Suelta el .zip', titulo: 'Suelta <em>el .zip</em>',
      frase: 'El de Classroom, tal cual: <mark>se abre solo y cada entrega encuentra a su alumno por el nombre</mark>. Sin IA.',
      nota: 'Aunque cada uno lo llame a su manera',
      anot: [{ x: 94, y: 52, t: 'Tu .zip de Classroom', izq: true, d: 1.4, h: 3 }, { x: 48, y: 19, t: 'Todas reconocidas solas', d: 4, h: 9 }, { x: 63, y: 45.5, t: 'Cada una, a su alumno', d: 4.8, h: 9 }] },
  ];

  const escena = $('[data-escena]');
  const fija = $('[data-fija]');
  const ventana = $('[data-ventana]');
  const mensaje = $('[data-mensaje]');
  const videos = $$('video[data-paso]', ventana);
  const capa = $('[data-anotaciones]');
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
    capa.append(el);
    return el;
  }));

  // Las pastillas de los pasos (se pueden pulsar para ir a ese paso)
  PASOS.forEach((p, i) => {
    const li = document.createElement('li');
    li.style.setProperty('--i', i);
    li.innerHTML = `<button type="button"><i>${dos(i)}</i>${p.corto}</button>`;
    li.firstChild.addEventListener('click', () => scrollTo({ top: escena.offsetTop + (i + 1) * innerHeight + 2, behavior: 'smooth' }));
    listaPasos.append(li);
  });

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
    const abajo = listaPasos.offsetHeight + 2.75 * rem;                            // las pastillas (una o dos filas)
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
    // un solo bloque en vertical: ventana + pastillas justo debajo, centrado entre la píldora y el borde de abajo
    const y = arriba + (vh - arriba - 1.5 * rem - (h + abajo - 1.5 * rem)) / 2;
    const F = { x: grande ? xTexto + col + hueco : vw - m - w, y, w };
    // al llegar: debajo del mensaje, casi a todo el ancho
    const finMensaje = mensaje.offsetTop + mensaje.offsetHeight;
    const S = { x: m, y: Math.min(finMensaje + 2.75 * rem, vh - 4 * rem), w: vw - 2 * m };   // la app asoma siempre
    // al irse (tras el último paso): vuelve al ancho del contenido (90rem), centrada, como si nada hubiera pasado
    const wE = Math.min(w, vw - 2 * m);
    const E = { x: w > vw - 2 * m ? m : F.x, y: y + (h - wE * 1580 / 2560) / 2, w: wE };
    G = { F, S, E };
    fija.style.setProperty('--sy', S.y + 'px');                    // el escritorio de adorno, por encima de la ventana
    // (la carpeta de «Tu Mac» usa el mismo tamaño que los iconos de este escritorio)
    document.documentElement.style.setProperty('--u-escritorio', getComputedStyle($('[data-escritorio]')).fontSize);
    ventana.style.left = F.x + 'px';
    ventana.style.top = F.y + 'px';
    ventana.style.width = F.w + 'px';
    // el texto del paso, pegado a la izquierda de la ventana; las pastillas, debajo y centradas con ella
    fija.style.setProperty('--col', (F.x - xTexto - hueco) + 'px');
    fija.style.setProperty('--paso-x', xTexto + 'px');
    fija.style.setProperty('--paso-y', Math.max(6.5 * rem, F.y - 3 * rem) + 'px');
    const anchoPasos = listaPasos.offsetWidth;
    const centro = F.x + w / 2 - anchoPasos / 2;
    fija.style.setProperty('--pasos-x', Math.max(m, Math.min(centro, vw - m - anchoPasos)) + 'px');
    fija.style.setProperty('--pasos-y', (F.y + h + 1.25 * rem) + 'px');
  }

  // ---------- 3. Pasos y anotaciones ----------
  let actual = -1;
  let cambio;
  function ponerPaso(n) {
    if (n === actual) return;
    const primero = actual < 0;
    actual = n;
    videos.forEach((v, i) => {
      const activo = i === n;
      if (activo && !v.getAttribute('src') && v.dataset.src) v.src = v.dataset.src;                                  // carga perezosa
      if (i === n + 1 && !v.getAttribute('src') && v.dataset.src) { v.preload = 'auto'; v.src = v.dataset.src; }     // el siguiente, listo
      v.classList.toggle('activo', activo);
      if (activo) { v.currentTime = 0; reproducir(v); } else v.pause();
    });
    [...listaPasos.children].forEach((li, i) => { li.classList.toggle('actual', i === n); li.classList.toggle('visto', i < n); });
    anotar();
    const poner = () => {
      $('[data-paso-numero]', paso).textContent = dos(n);
      $('[data-paso-titulo]', paso).innerHTML = PASOS[n].titulo;
      $('[data-paso-frase]', paso).innerHTML = PASOS[n].frase;   // (texto nuestro, con <mark> en lo importante)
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
    const v = actual >= 0 ? videos[actual] : null;
    const t = v ? v.currentTime : 0;
    const dur = v && v.duration ? v.duration : 99;
    grupos.forEach((g, i) => g.forEach((el, k) => {
      const a = PASOS[i].anot[k];
      const on = ver && i === actual && t >= (a.d || 0) && t < Math.min(a.h || 99, dur) - ANTES;
      if (on !== el.classList.contains('on')) el.classList.toggle('on', on);
    }));
  }
  // a cada fotograma mientras suena el vídeo (el «timeupdate» del navegador llega solo 4 veces por segundo)
  (function bucle() {
    if (actual >= 0 && !videos[actual].paused) anotar();
    requestAnimationFrame(bucle);
  })();
  videos.forEach((v) => v.addEventListener('timeupdate', () => { if (v.classList.contains('activo')) anotar(); }));   // por si acaso

  // ---------- 4. La píldora: aparece al bajar y dice dónde estás ----------
  const secciones = $$('[data-seccion]');
  function ponerPildora(recorrido) {
    const vh = innerHeight;
    const enEscena = escena.getBoundingClientRect().bottom > vh * 0.5;
    pildora.classList.toggle('ver', recorrido > vh * 0.45 || !enEscena);
    if (enEscena) { donde.textContent = actual >= 0 ? `${dos(actual)} / 08 · ${PASOS[actual].corto}` : ""; return; }
    const s = secciones.filter((el) => el.getBoundingClientRect().top < vh * 0.5).pop();
    donde.textContent = s ? s.dataset.seccion : '';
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

  function cada() {
    const vh = innerHeight;
    const recorrido = -escena.getBoundingClientRect().top;
    if (!apilado.matches && G) {
      // Llegada: el primer alto de pantalla coloca la ventana; luego, un paso por pantalla.
      const p = limitar(recorrido / vh);
      const e = suave(p);
      fija.style.setProperty('--p', p.toFixed(4));
      const { F, S, E } = G;
      // Salida: pasado el último paso, un trozo de scroll más (SALIDA pantallas) para volver al ancho del contenido
      const fuera = suave(limitar((recorrido - (PASOS.length + 1) * vh) / (SALIDA * vh)));
      const A = fuera > 0 ? E : S, k = fuera > 0 ? fuera : 1 - e;   // de F hacia A, en la proporción k
      const s = (F.w + (A.w - F.w) * k) / F.w;
      const x = (A.x - F.x) * k, y = (A.y - F.y) * k;
      ventana.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(4)})`;
      const listo = p >= 0.97 && fuera < 0.15;   // al irse, el texto, las pastillas y las notas se van antes
      if (listo !== fija.classList.contains('listo')) { fija.classList.toggle('listo', listo); anotar(); }
      ponerPaso(limitar(Math.floor(recorrido / vh) - 1, 0, PASOS.length - 1));

      // Tu Mac: el Finder empieza a sonar al llegar; las piezas giran un poco según se baja (--q de 0 a 1)
      const t = tumac.getBoundingClientRect();
      if (t.top < vh && !tumacEmpezado) empezarTuMac();
      if (t.top < vh * 0.6) tumac.classList.add('visto');           // el subrayador de la lista se pinta al llegar
      tumac.style.setProperty('--q', limitar((vh - t.top) / (t.height + vh)).toFixed(4));   // de 0 (entra) a 1 (sale)

      // Tarjeta: entra torcida desde abajo y se endereza a un tercio de la pantalla
      tarjeta.style.setProperty('--t', limitar((vh - tarjeta.getBoundingClientRect().top) / (vh * 0.65)).toFixed(4));
    }
    ponerPildora(recorrido);
  }

  let pendiente = false;
  addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(() => { pendiente = false; cada(); }); } }, { passive: true });
  addEventListener('resize', () => { geometria(); cada(); });
  // «Cómo funciona» y «Ver cómo funciona»: hasta la demo, con la ventana ya en su sitio
  $$('[data-ver-demo]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const destino = apilado.matches ? ventana.getBoundingClientRect().top + scrollY - 5 * parseFloat(getComputedStyle(document.documentElement).fontSize) : escena.offsetTop + innerHeight + 2;
    scrollTo({ top: destino, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }));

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
        ficha.innerHTML = `<p class="mini mini--tinta">${dos(i)} / 08</p><h3>${p.titulo}</h3><p>${p.frase}</p><div class="ventana"><div class="ventana__pantalla"></div></div>`;
        const v = document.createElement('video');
        v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
        v.dataset.src = videos[i].dataset.src || videos[i].getAttribute('src');
        v.poster = videos[i].getAttribute('poster') || '';
        v.setAttribute('aria-label', videos[i].getAttribute('aria-label') || '');
        $('.ventana__pantalla', ficha).append(v);
        fichas.append(ficha);
        if (mirar) mirar.observe(v); else { v.src = v.dataset.src; v.classList.add('activo'); }
      });
      ventana.style.display = 'none';
      videos.forEach((v) => v.pause());
      fija.append(fichas);
      tumacVideos.forEach((v) => { if (mirar) mirar.observe(v); });

    } else if (!apilado.matches && fichas) {
      fichas.remove(); fichas = null;
      ventana.style.display = '';
      actual = -1;
    }
    geometria();
    if (!apilado.matches && actual < 0) ponerPaso(0);
    cada();
  }
  apilado.addEventListener('change', modo);
  addEventListener('load', () => { geometria(); cada(); });   // con las fuentes ya cargadas, el mensaje mide lo suyo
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
      an.onfinish = () => { anims.delete(d); if (!abrir) d.open = false; };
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
