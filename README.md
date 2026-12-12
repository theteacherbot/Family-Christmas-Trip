# Family Christmas Trip 2026

Guía familiar instalable y offline para el viaje a Washington D. C. y Nueva York del **20 al 30 de diciembre de 2026**.

La app reúne el itinerario, los mapas, los datos del tren, el clima, las maletas, las reservas, el presupuesto, el diario y un asistente con IA en una sola PWA. No tiene backend ni frameworks: funciona con `index.html`, `manifest.webmanifest`, `sw.js` y una carpeta local de imágenes.

## Contenido principal

- Itinerario de **11 jornadas y 77 actividades**.
- Mapas por zonas y enlaces a Google Maps.
- Tren Amtrak del **23 de diciembre**, con datos editables del billete.
- Clima en vivo y referencias de vestuario.
- Listas de equipaje para él, ella y la lista maestra.
- **10 tarjetas de experiencias**: 5 reservas pendientes y 5 planes adicionales.
- Presupuesto en USD con conversión a COP.
- Diario con fotografías y almacenamiento local.
- Asistente IA BYOP con Pollinations.
- Exportación e importación de copias JSON.
- Funcionamiento offline mediante service worker.

## Diseño editorial e ilustraciones

La versión **3.2.1** incorpora un rediseño inspirado en una revista de viajes: azul medianoche, azul hielo, dorado champán, crema y vino; reglas finas, numeración de capítulo y fotografías enmarcadas.

- **Portada**: Capitolio nevado como fondo, inserto del árbol del Rockefeller Center y cuenta atrás.
- **Encabezados de capítulo** con imagen lateral o inferior según el ancho de pantalla.
- **Galerías editoriales**: looks de vestuario, cápsulas, accesorios, puntos fotográficos, interior de la maleta y dúos de reservas.
- **Visor ampliado (lightbox)** para las imágenes de portada, encabezados y galerías.
- **Lookbook responsive**: 5 columnas en escritorio, 3 en tablet y 2 en móvil.
- **Cabeceras del itinerario (3.2.1)**: cada fotografía se muestra completa, sin recorte, sobre un fondo desenfocado de la misma imagen; el pie de foto pasa debajo y la altura del marco se adapta a la proporción horizontal, cuadrada o vertical.

Las imágenes viven en `assets/img/` (58 archivos WebP, ~6,35 MB) y se organizan en `interfaz/`, `washington/`, `new-york/`, `vestuario/`, `accesorios/` y `actividades/`, además de los archivos de nivel superior heredados.

La configuración editable está en `assets/data/ilustraciones.js`: expone `window.CONTENT_IMAGES` con la portada, los encabezados de sección y las galerías (ruta, texto alternativo y pie). El HTML usa `data-illustration` y `applyIllustrations()` como respaldo si la configuración no está disponible.

## Cómo abrirla

Para probar la PWA completa, usa un servidor local:

```bash
python -m http.server 8765
```

Luego abre:

```text
http://127.0.0.1:8765/
```

Abrir `index.html` con doble clic permite ver la interfaz, pero no activa el service worker, la instalación PWA ni el modo offline.

## Documentación

- `LEEME.txt`: instrucciones de uso, instalación, respaldo, privacidad y solución de problemas.
- `CREDITOS.md`: autoría, asistencia técnica, imágenes y licencias.
- `INFORME_AUDITORIA_TECNICA.md`: arquitectura, pruebas y limitaciones.
- `INFORME_INCONSISTENCIAS.md`: fechas, reservas pendientes y datos por confirmar.

## Créditos

Diseñada por el profesor **Édgar Herrera Morales** con la asistencia técnica de [Open Code](https://opencode.ai/) y [Pollinations](https://pollinations.ai/).

Las imágenes externas y sus licencias se detallan en `CREDITOS.md`.

## Versión

**3.2.1** · caché `ct26-v3.2.1`
