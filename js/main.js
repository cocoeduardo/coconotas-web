/* =====================================================================
   CocoNotas Web · JavaScript
   Cada bloque es independiente. Si algo falla, la página se sigue viendo.
   1. Versión y peso de la descarga (siempre la última, leída de GitHub)
   2. En el móvil: aviso «CocoNotas es para Mac»
   3. «Cómo funciona»: pasos que avanzan solos
   4. Animaciones por tiempos (entregas y chat de la IA)
   5. Finder navegable
   6. Aparecer al hacer scroll · año del pie
   ===================================================================== */

const REPO = 'cocoeduardo/CocoNotas';
const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (sel, raiz = document) => raiz.querySelector(sel);
const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];


/* ---------- 1. Versión y peso de la descarga ----------
   El botón siempre baja la última versión (releases/latest/download/…).
   Aquí solo se escribe el número, la fecha y el tamaño; si GitHub no contesta, queda el texto genérico. */
(async function version() {
  const rotulo = $('[data-version]');
  if (!rotulo) return;
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } });
    if (!r.ok) return;
    const datos = await r.json();
    const numero = String(datos.tag_name || '').replace(/^v/i, '');
    const fecha = new Date(datos.published_at).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
    const dmg = (datos.assets || []).find((a) => a.name === 'CocoNotas.dmg');
    const mb = dmg ? `${Math.max(1, Math.round(dmg.size / 1e6))} MB` : '';
    rotulo.textContent = ['Beta gratuita', numero && `versión ${numero}`, fecha, mb].filter(Boolean).join(' · ');
    if (mb) $$('[data-peso]').forEach((el) => { el.textContent = mb; });
  } catch (e) { /* sin conexión con GitHub: se queda el texto genérico */ }
})();


/* ---------- 2. En el móvil: aviso «CocoNotas es para Mac» ---------- */
(function paraMac() {
  const ua = navigator.userAgent;
  const esIpad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const esMovil = esIpad || /iPhone|iPod|Android|Mobile/i.test(ua);
  const dialogo = $('#para-mac');
  if (!esMovil || !dialogo || typeof dialogo.showModal !== 'function') return;
  const enlace = location.href.split('#')[0];
  const aviso = $('[data-aviso]', dialogo);

  $$('[data-descarga]').forEach((boton) => {
    boton.addEventListener('click', (e) => { e.preventDefault(); aviso.textContent = ''; dialogo.showModal(); });
  });
  $('[data-cerrar]', dialogo).addEventListener('click', () => dialogo.close());
  dialogo.addEventListener('click', (e) => { if (e.target === dialogo) dialogo.close(); });
  $('[data-compartir]', dialogo).addEventListener('click', async () => {
    const datos = { title: 'CocoNotas', text: 'CocoNotas, para corregir en el Mac:', url: enlace };
    try {
      if (navigator.share) { await navigator.share(datos); return; }
      await navigator.clipboard.writeText(enlace);
      aviso.textContent = 'Enlace copiado. Pégalo donde quieras.';
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      aviso.textContent = enlace;
    }
  });
})();


/* ---------- 2b. Tarjetas grandes de la frase: siempre dentro de la ventana ---------- */
(function pastillas() {
  const MARGEN = 16, BARRA = 80;   // espacio libre alrededor y alto de la barra superior
  $$('.pastilla').forEach((p) => {
    const tarjeta = $('.pastilla__grande', p);
    const colocar = () => {
      const r = p.getBoundingClientRect();
      const w = tarjeta.offsetWidth, h = tarjeta.offsetHeight;       // tamaño real (sin el zoom de la animación)
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const izq = Math.min(Math.max(cx - w / 2, MARGEN), innerWidth - MARGEN - w);
      const arr = Math.min(Math.max(cy - h / 2, BARRA), innerHeight - MARGEN - h);
      tarjeta.style.setProperty('--ax', `${Math.round(izq - (cx - w / 2))}px`);
      tarjeta.style.setProperty('--ay', `${Math.round(arr - (cy - h / 2))}px`);
    };
    p.addEventListener('pointerenter', colocar);
    p.addEventListener('focus', colocar);
  });
})();


/* ---------- 3. «Cómo funciona»: pasos que avanzan solos (como historias) ---------- */
(function recorrido() {
  const lista = $('.historias');
  if (!lista) return;
  const botones = $$('.historia', lista);
  const DURACION = 8000;
  let actual = 1, reloj = null, aLaVista = false;

  function mostrar(n, porUsuario) {
    actual = n;
    botones.forEach((b) => {
      const si = Number(b.dataset.paso) === n;
      b.setAttribute('aria-selected', String(si));
      b.tabIndex = si ? 0 : -1;
      // reinicia la barra que se llena
      const barra = $('.historia__linea span', b);
      barra.style.animation = 'none'; void barra.offsetWidth; barra.style.animation = '';
    });
    $$('.recorrido .paso').forEach((p) => { p.hidden = p.id !== `paso-${n}`; });
    if (n === 1) animarEntregas();
    if (porUsuario) arrancar();          // al tocar un paso, la cuenta vuelve a empezar desde ese paso
  }
  function arrancar() {
    clearInterval(reloj);
    if (aLaVista && !sinMovimiento) reloj = setInterval(() => mostrar((actual % 4) + 1, false), DURACION);
  }

  botones.forEach((b) => {
    b.addEventListener('click', () => mostrar(Number(b.dataset.paso), true));
    b.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = ((actual - 1 + (e.key === 'ArrowRight' ? 1 : -1) + 4) % 4) + 1;
      mostrar(n, true); botones[n - 1].focus();
    });
  });

  // Solo avanza mientras la pantalla de los pasos está a la vista; al volver, sigue
  if (sinMovimiento) { lista.classList.add('historias--quietas'); return; }
  new IntersectionObserver(([e]) => {
    aLaVista = e.isIntersecting;
    if (aLaVista) mostrar(actual, false);   // reinicia la barra del paso actual
    arrancar();
  }, { threshold: 0.25 }).observe($('.recorrido__escena'));
})();


/* ---------- 4. Animaciones por tiempos ----------
   Cada pieza aparece en su momento del ciclo (porcentajes en sus variables CSS).
   Se hace con la Web Animations API porque CSS no admite porcentajes variables en @keyframes. */
const num = (el, nombre) => parseFloat(getComputedStyle(el).getPropertyValue(nombre));
// Un «píxel de diseño» de la escena, en píxeles de pantalla (ancho real ÷ ancho de diseño)
const px = (el) => { const l = el.closest('.escena__lienzo'); return l.getBoundingClientRect().width / num(l, '--ancho-diseno'); };
let esperaTamano;
window.addEventListener('resize', () => { clearTimeout(esperaTamano); esperaTamano = setTimeout(() => { if (!$('#paso-1')?.hidden) animarEntregas(); }, 250); });

let animacionesEntregas = [];
function animarEntregas() {
  const caja = $('.entregas');
  if (!caja || sinMovimiento) return;
  animacionesEntregas.forEach((a) => a.cancel());
  animacionesEntregas = [];
  const D = 7000, f = (p) => p / 100;
  // Las tapas de cada alumno: se van cuando le llega su archivo
  $$('.entregas__tarjeta', caja).forEach((t) => {
    const m = num(t, '--t');
    animacionesEntregas.push(t.animate([
      { opacity: 1, offset: 0 }, { opacity: 1, offset: f(m) },
      { opacity: 0, offset: f(m + 2.5) }, { opacity: 0, offset: 0.93 }, { opacity: 1, offset: 0.97 }, { opacity: 1, offset: 1 },
    ], { duration: D, iterations: Infinity }));
  });
  // Los archivos: salen del montón y vuelan a su alumno
  $$('.entregas__archivo', caja).forEach((a) => {
    const m = num(a, '--t'), u = px(a);
    const fin = `translate(${num(a, '--dx') * u}px, ${num(a, '--dy') * u}px)`;
    animacionesEntregas.push(a.animate([
      { opacity: 0, transform: 'translate(0,0) scale(.4)', offset: 0 },
      { opacity: 0, transform: 'translate(0,0) scale(.4)', offset: 0.4 },
      { opacity: 1, transform: 'translate(0,0) scale(1)', offset: 0.42 },
      { opacity: 1, transform: `${fin} scale(.55)`, offset: f(m) },
      { opacity: 0, transform: `${fin} scale(.45)`, offset: f(m + 2) },
      { opacity: 0, transform: `${fin} scale(.45)`, offset: 1 },
    ], { duration: D, iterations: Infinity, easing: 'linear' }));
  });
  // El resto (tapa, montón, mensajes) va con CSS: se reinicia para que todo empiece a la vez
  $$('.entregas__tapa, .entregas__vacio, .entregas__suelta, .entregas__monton', caja).forEach((el) => {
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  });
}

(function animarIA() {
  const pantalla = $('.ia__pantalla');
  if (!pantalla) return;
  if (sinMovimiento) return;
  const D = 14000, f = (p) => p / 100;
  const piezas = [];
  $$('.trozo', pantalla).forEach((t) => {
    const a = num(t, '--a'), b = num(t, '--b');
    piezas.push(() => t.animate([
      { opacity: 0, offset: 0 }, { opacity: 0, offset: f(a) }, { opacity: 1, offset: f(b) },
      { opacity: 1, offset: 0.94 }, { opacity: 0, offset: 0.98 }, { opacity: 0, offset: 1 },
    ], { duration: D, iterations: Infinity }));
  });
  $$('.girando', pantalla).forEach((g) => {
    const a = num(g, '--a'), b = num(g, '--b');
    piezas.push(() => g.animate([
      { opacity: 0, offset: 0 }, { opacity: 0, offset: f(a) }, { opacity: 1, offset: f(a) + 0.005 },
      { opacity: 1, offset: f(b) }, { opacity: 0, offset: f(b) + 0.005 }, { opacity: 0, offset: 1 },
    ], { duration: D, iterations: Infinity }));
    piezas.push(() => g.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 900, iterations: Infinity }));
  });
  // Empieza la primera vez que se ve, para que no se pierda el principio
  let arrancada = false;
  new IntersectionObserver(([e], o) => {
    if (e.isIntersecting && !arrancada) { arrancada = true; piezas.forEach((p) => p()); o.disconnect(); }
  }, { threshold: 0.35 }).observe(pantalla);
})();

animarEntregas();


/* ---------- 5. Finder navegable ---------- */
(function finder() {
  const raiz = $('[data-finder]');
  if (!raiz) return;
  const PDF = (d) => ({ tipo: 'pdf', d });
  const CORREGIDO = (d) => ({ tipo: 'corregido', d });
  const alumno = (corregido) => corregido
    ? { 'Brandbook NEXO.pdf': PDF('El original del alumno. No se toca.'), 'Brandbook NEXO Corregido 13-12.pdf': CORREGIDO('Tu corrección, lista para devolver.') }
    : { 'Brandbook NEXO.pdf': PDF('Entregado. Por corregir.') };
  const arbol = {
    'Matte Painting · 1Q': {
      'Calificaciones.xlsx': { tipo: 'xlsx', d: 'La tabla del curso. También se abre con Excel o Numbers.' },
      'Evaluación 1': {
        Ejercicios: {
          'E_05 · Cartel': { 'Ane Goñi': alumno(true), 'Iker Lasa': alumno(true) },
          'E_06 · Brandbook': { 'Ane Goñi': {}, 'Iker Lasa': alumno(true), 'Eduardo Tanco': alumno(true) },
        },
        Examen: {},
      },
      'Evaluación 2': {},
      '_Recursos del profesor': { 'Rúbrica E_06 Brandbook.pdf': PDF('Material tuyo, aparte de los alumnos.') },
    },
    'Proyectos 3 · 1Q': { 'Calificaciones.xlsx': { tipo: 'xlsx', d: 'La tabla del curso.' }, Evaluación: {} },
    'Motion · 2Q': {},
  };
  let ruta = ['Matte Painting · 1Q', 'Evaluación 1', 'Ejercicios', 'E_06 · Brandbook', 'Eduardo Tanco', 'Brandbook NEXO Corregido 13-12.pdf'];

  const ICONO = {
    carpeta: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 6.5A1.5 1.5 0 0 1 4 5h4.8l2 2H20a1.5 1.5 0 0 1 1.5 1.5v9.5A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18z" fill="#5aa9ff"/><path d="M2.5 9.5h19V18a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 18z" fill="#7cbcff"/></svg>',
    pdf: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 2.5h8l4.5 4.5v13.5a1 1 0 0 1-1 1h-11.5a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1z" fill="#f5f5f7"/><path d="M14.5 2.5V7H19" fill="#d1d1d6"/><rect x="7" y="14" width="10" height="4" rx="1" fill="#e5392f"/></svg>',
    xlsx: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 2.5h8l4.5 4.5v13.5a1 1 0 0 1-1 1h-11.5a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1z" fill="#f5f5f7"/><path d="M14.5 2.5V7H19" fill="#d1d1d6"/><rect x="7" y="12.5" width="10" height="6" rx="1" fill="#1f8a45"/></svg>',
  };
  const esCarpeta = (n) => n && !n.tipo;
  const iconoDe = (n) => (esCarpeta(n) ? ICONO.carpeta : n.tipo === 'xlsx' ? ICONO.xlsx : ICONO.pdf);
  const crear = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };

  function pintar() {
    // Una columna por nivel abierto; se ven las tres últimas, como en el Finder
    const columnas = [];
    let nodo = arbol;
    for (let i = 0; i <= ruta.length && esCarpeta(nodo); i++) {
      columnas.push({ nivel: i, nodo, elegido: ruta[i] });
      if (ruta[i] === undefined) break;
      nodo = nodo[ruta[i]];
    }
    const final = nodo;
    const ultimoEsCarpeta = esCarpeta(final);
    const visibles = columnas.slice(-3);
    const caja = $('[data-finder-columnas]', raiz);
    caja.replaceChildren();
    visibles.forEach((c, i) => {
      const col = crear('<div class="finder__columna" role="list"></div>');
      if (i === visibles.length - (ultimoEsCarpeta ? 2 : 1)) col.classList.add('finder__columna--foco');
      const nombres = Object.keys(c.nodo);
      if (!nombres.length) col.append(crear('<span class="finder__vacia">Vacía</span>'));
      nombres.forEach((n) => {
        const hijo = c.nodo[n];
        const b = crear(`<button type="button" class="finder__item" role="listitem">${iconoDe(hijo)}<span></span>${esCarpeta(hijo) ? '<b>›</b>' : ''}</button>`);
        $('span', b).textContent = n;
        if (n === c.elegido) b.setAttribute('aria-current', 'true');
        b.addEventListener('click', () => { ruta = ruta.slice(0, c.nivel).concat(n); pintar(); });
        col.append(b);
      });
      caja.append(col);
    });

    // Título, ruta y vista previa
    const ultimo = ruta[ruta.length - 1];
    const titulo = ruta.length ? ruta[ruta.length - (ultimoEsCarpeta ? 1 : 2)] || 'Cursos' : 'Cursos';
    $('[data-finder-titulo]', raiz).textContent = titulo;
    $('[data-finder-ruta]', raiz).textContent = titulo;
    const vista = $('[data-finder-vista]', raiz);
    let imagen = `<span class="finder__vista-icono">${ICONO.carpeta}</span>`;
    let tipo = 'Carpeta', detalle = `${Object.keys(final || {}).length} elementos`;
    if (!ultimoEsCarpeta) {
      detalle = final.d;
      if (final.tipo === 'xlsx') {
        tipo = 'Libro de Excel · 48 KB';
        imagen = '<div class="finder__excel"><div><span>Alumno</span><span>E_05</span><span>E_06</span></div><div><span>Ane Goñi</span><span>6,5</span><span>—</span></div><div><span>Iker Lasa</span><span>7,0</span><span>9,0</span></div><div><span>Eduardo Tanco</span><span>8,0</span><span>8,5</span></div></div>';
      } else {
        tipo = 'Documento PDF · 81,6 MB';
        imagen = '<img src="img/trabajo/portada.jpg" alt="" width="1600" height="1131">';
        imagen = `<span class="finder__pdf">${imagen}${final.tipo === 'corregido' ? '<span class="finder__marca" style="left: 56%; top: 78%; width: 38%; height: 16%;"></span><span class="finder__etiqueta" style="right: 4%; top: 58%;">Texto demasiado pequeño</span>' : ''}</span>`;
      }
    }
    vista.innerHTML = `<div class="finder__vista-imagen">${imagen}</div><strong></strong><span>${tipo}</span><span></span>`;
    $('strong', vista).textContent = ultimo || 'Cursos';
    $$('span', vista).at(-1).textContent = detalle;
  }
  pintar();
})();


/* ---------- 6. Aparecer al hacer scroll · año del pie ---------- */
(function aparecer() {
  const piezas = $$('.sube');
  if (!('IntersectionObserver' in window) || sinMovimiento) { piezas.forEach((p) => p.classList.add('visible')); return; }
  const vigia = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visible'); vigia.unobserve(e.target); } });
  }, { threshold: 0.2 });
  piezas.forEach((p, i) => { p.style.transitionDelay = `${(i % 4) * 0.08}s`; vigia.observe(p); });
})();

$$('[data-anio]').forEach((el) => { el.textContent = new Date().getFullYear(); });
