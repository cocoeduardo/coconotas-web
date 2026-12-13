# CocoNotas · web

La página de descarga de CocoNotas (https://cocoeduardo.github.io/coconotas-web/).
HTML, CSS y un poco de JavaScript, sin programas intermedios: se edita con cualquier editor de texto.

## Qué hay en cada sitio

| Carpeta / archivo | Qué es |
|---|---|
| `index.html` | La página entera, sección a sección (cada una empieza con un comentario `====`). |
| `css/tokens.css` | **Lo primero que mirar**: tipografía N27, colores, tamaños de letra, espacios, radios y sombras. Cambiar un valor aquí lo cambia en toda la web. |
| `css/base.css` | Reinicio, estilos de texto reutilizables (`.titular`, `.titulo`, `.entrada`…) y maquetación (`.contenedor`, `.fila`, `.centrado`). |
| `css/componentes.css` | Piezas que se repiten: botones, barra, paneles, ventana de Mac, escenas escalables, pestañas, diálogo… |
| `css/secciones.css` | Lo propio de cada sección, en el orden de la página. |
| `js/main.js` | Versión automática, aviso en el móvil, pestañas de «Cómo funciona», animaciones por tiempos, Finder y aparición al hacer scroll. |
| `img/app/` | Pantallas de la app (sacadas del lienzo «Coconotas UI 2.0» a doble resolución). |
| `img/trabajo/` | Páginas del brandbook NEXO usadas como trabajo de ejemplo. |
| `fuentes/` | N27 (licencia de Cocolab; solo para esta web). |

## Cosas que se hacen solas

- **Descarga**: los botones apuntan a `releases/latest/download/CocoNotas.dmg` del repo de la app, así que siempre bajan la última versión publicada. La versión, la fecha y el tamaño se leen de GitHub al abrir la página.
- **Móvil**: en un iPhone, iPad o Android, el botón de descarga abre el aviso «CocoNotas es para Mac» con la opción de enviarse el enlace.
- **Año del pie**: se pone solo.

## Las escenas animadas

Las escenas (portada, pasos, IA, Finder) están dibujadas en «píxeles de diseño» y se escalan solas con la pantalla:
dentro de una escena, una medida como `calc(120 * var(--px))` son 120 píxeles del diseño original
(1100 de ancho en la portada y el Finder, 1280 en los pasos y la IA).

## Probar en local

```bash
cd /Users/edu/EDU/CLAUDE/CocoNotas_Web && python3 -m http.server 8740
```

y abrir http://127.0.0.1:8740 en Safari o Chrome.

## Publicar

Los cambios se suben al repositorio `cocoeduardo/coconotas-web` y GitHub Pages publica la web en un par de minutos.
`Muestra/` (el PDF original) y `CHECKLIST.md` no se suben (ver `.gitignore`).
