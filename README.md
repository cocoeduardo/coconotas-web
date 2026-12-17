# CocoNotas · web

La página de descarga de CocoNotas (https://cocoeduardo.github.io/coconotas-web/).
HTML, CSS y un poco de JavaScript, sin programas intermedios: se edita con cualquier editor de texto.

## Qué hay en cada sitio (web 2.0, desde el 17-12-2026)

| Carpeta / archivo | Qué es |
|---|---|
| `index.html` | La página entera, sección a sección (cada una empieza con un comentario `====`). |
| `css/tokens.css` | Tipografía N27, colores, tamaños, espacios, radios y sombras. |
| `css/web2.css` | Todo el diseño de la web 2.0 («el escritorio del profe»), por secciones numeradas. |
| `js/web2.js` | Los 8 pasos de la demo (textos y anotaciones con sus tiempos), la transición al hacer scroll, la píldora, el móvil y la versión de GitHub. |
| `videos/` | Las grabaciones de la app real con datos inventados (una por paso, más Excel y Finder). |
| `img/` | Iconos, imagen para compartir y el PDF del escritorio. |
| `fuentes/` | N27 (licencia de Cocolab; solo para esta web). La cursiva Fraunces viene de Google Fonts (pendiente de alojarla aquí). |

La web 1.0 sigue en el historial de git (commit 89b7b94) por si hay que volver a ella.

## Cosas que se hacen solas

- **Descarga**: los botones apuntan a `releases/latest/download/CocoNotas.dmg` del repo de la app. La versión se lee de GitHub al abrir la página.
- **Móvil**: los pasos se apilan como fichas, cada una con su vídeo; el botón de descarga avisa de que CocoNotas es para Mac.
- **Año del pie**: se pone solo.

## Probar en local

```bash
cd /Users/edu/EDU/CLAUDE/CocoNotas_Web && python3 -m http.server 8740
```

y abrir http://127.0.0.1:8740 en Safari o Chrome.

## Publicar

Los cambios se suben al repositorio `cocoeduardo/coconotas-web` y GitHub Pages publica la web en un par de minutos.
`Muestra/` (el PDF original) y `CHECKLIST.md` no se suben (ver `.gitignore`).
