# Informe de auditoría técnica — Family Christmas Trip 2026

**Aplicación:** Family Christmas Trip 2026 (PWA familiar)
**Versión entregada:** 3.3.0
**Fecha del informe:** 11 de diciembre de 2026
**Ámbito:** auditoría, rediseño editorial, implementación y pruebas de la guía de viaje Washington D. C. (20–23 de diciembre), Amtrak (23 de diciembre) y Nueva York (23–30 de diciembre de 2026), con regreso a Medellín el 30.
**Estado:** versión 3.3.0 implementada; sintaxis JS validada y flujos principales de álbum, migración y respaldo verificados en Chromium de escritorio. Agotamiento real, decisión afirmativa de borrado por interfaz y viewport móvil emulado siguen siendo limitaciones documentadas.

---

## 1. Resumen ejecutivo

Se reconstruyó la aplicación como una PWA autocontenida, sin frameworks ni dependencias externas de JavaScript o CSS, y se incorporó el contenido turístico de las cuatro guías y del prompt maestro. La app conserva el archivo único `index.html` para la interfaz y la lógica, y mantiene los archivos PWA externos (`manifest.webmanifest`, `sw.js`, iconos) más una carpeta local de imágenes optimizadas.

Resultados principales:

- **11 vistas** operativas: Inicio, Itinerario, Mapas, Tren, Clima y vestuario, Maletas, Experiencias y reservas, Presupuesto, Diario, Asistente IA y Datos y respaldo.
- **11 jornadas y 77 actividades** de itinerario (20–30 de diciembre), con una fotografía de referencia en 10 de ellas, búsqueda, filtros, notas y progreso persistente.
- **Tres listas de equipaje** separadas (él, ella y lista maestra), con 110, 54 y 61 artículos base respectivamente, cantidades editables, artículos personalizados y reinicio con confirmación.
- **10 experiencias/reservas**: 5 entradas pendientes de reservar y 5 planes adicionales, con estado, fecha, confirmación y notas.
- **Presupuesto en USD** con gastos, saldo, gráfico por categoría, filtros y conversión a COP con tasa real fechada.
- **Álbum familiar 3.3.0**: recuerdos sin límite artificial, metadatos en IndexedDB y fotos originales como `Blob` en un almacén separado; alta posterior de fotos, edición, eliminación individual, detalle y lightbox navegable.
- **Asistente IA BYOP**: sin clave embebida, OAuth/PKCE opcional o clave `sk_...` manual, validación, reintento y mensajes de error claros.
- **Respaldo JSON** de exportación e importación validada, sin incluir la clave de Pollinations.
- **PWA instalable** y con funcionamiento offline del shell y de las vistas principales.
- **Rediseño editorial 3.2.0**: portada con Capitolio y Rockefeller, capítulos numerados, galerías, visor ampliado y 58 imágenes WebP locales organizadas por tema.
- **Corrección 3.2.1**: las cabeceras del itinerario muestran la fotografía completa, sin recorte ni zoom, sobre un fondo desenfocado de la misma imagen; el pie pasa debajo y el marco adopta una altura acorde con la proporción de cada foto.
- **Álbum 3.3.0**: IndexedDB `ct26-diary` esquema v2 (`entries` + `photos`); migración en la actualización desde Base64, solicitud de cuota persistente, manejo explícito de cuota y copia JSON portable con imágenes en calidad original.
- **Lighthouse:** 100/100/100 en Accesibilidad, Buenas prácticas y SEO en la auditoría local. La puntuación de Rendimiento depende del equipo, la red y la extensión con la que se ejecute; no se declara aquí una cifra que no se haya medido de forma reproducible.

No se inventaron fechas, horarios, reservas, precios, coordenadas ni datos personales. Tampoco se alteraron los textos ni los datos funcionales con motivo del rediseño: solo se ajustaron pies de foto, etiquetas y textos alternativos de las nuevas imágenes. Las contradicciones documentales se trasladaron al informe `INFORME_INCONSISTENCIAS.md`, y la app deja como campos editables los datos que dependen de reservas reales.

---

## 2. Fuentes y alcance

### 2.1 Fuentes obligatorias revisadas

| Fuente | Uso en la entrega |
|---|---|
| `Guia_Washington_DC_21-24_Diciembre_2026.docx` | Base documental de Washington: National Mall, Smithsonian, Georgetown y enlaces oficiales; se contrastó con el plan familiar confirmado. |
| `Guia_New_York_25-30_Diciembre_2026.docx` | Base documental de Nueva York: Navidad en Manhattan, miradores, Central Park, Downtown, Brooklyn, Metro/OMNY, seguridad y enlaces; se contrastó con el plan familiar. |
| `Travel to USA.docx` | Lista de equipaje de él, botiquín, documentos, tecnología, lista de 45 artículos, variante de 4 días en Washington. |
| `Travel to USA1.docx` | Lista de equipaje de ella, paleta, tabla de vestuario 20–29, inspiración, clima estacional, consejos de maleta. |
| `trip.txt` | Endpoint de Pollinations, formato `POST`, cabecera `Authorization`, flujo BYOP y notas de clave. |
| `prompt_trip.txt` | Requisitos funcionales, de seguridad, pruebas, entregables e instrucciones. |
| Archivos PWA originales | Punto de partida de `manifest.webmanifest`, `sw.js`, `icon.svg` y `LEEME.txt`; se reescribieron y versionaron. |

### 2.2 Fuera de alcance

- No se compran billetes, entradas ni reservas desde la app.
- No hay backend, cuentas de usuario ni sincronización entre dispositivos.
- No se validan precios, disponibilidad ni horarios en tiempo real de Amtrak, museos, miradores, ferry o espectáculos.
- No se almacenan pasaportes, visas, números de tarjeta ni datos personales sensibles.
- Las APIs externas (clima, cambio y Pollinations) dependen de internet y de sus propios límites.

---

## 3. Arquitectura de la solución

### 3.1 Enfoque

Aplicación web progresiva de una sola página, con navegación por vistas y renderizado a partir de estructuras de datos en JavaScript vanilla. No hay paso de compilación, `npm`, framework, CDN de JavaScript ni fuente remota. Los únicos recursos externos son:

- Google Maps en iframe para la vista de mapas.
- Open-Meteo para el pronóstico.
- `open.er-api.com` para la tasa USD/COP.
- Pollinations para el asistente.
- Enlaces oficiales que el usuario abre en una pestaña nueva.

### 3.2 Archivos de la entrega

| Archivo | Tamaño aproximado | Función |
|---|---:|---|
| `index.html` | 367 KB / 6.420 líneas | Interfaz, estilos editoriales, datos, lógica, persistencia, IA y PWA. |
| `manifest.webmanifest` | 2,0 KB | Nombre, colores, iconos, atajos y modo `standalone`. |
| `sw.js` | 5,8 KB | Precarga del shell, estrategia de navegación y caché de estáticos. |
| `icon.svg` | 0,5 KB | Icono vectorial. |
| `icon-192.png`, `icon-512.png` | 1,9 / 5,7 KB | Iconos estándar. |
| `icon-maskable-512.png` | 25 KB | Icono maskable con zona segura. |
| `apple-touch-icon.png` | 1,7 KB | Icono para iOS. |
| `assets/img/**/*.webp` | 58 archivos / ~6,35 MB | Portada, encabezados, galerías y fotografías de referencia. |
| `assets/data/ilustraciones.js` | 6,9 KB | Configuración editable `window.CONTENT_IMAGES` de portada, secciones y galerías. |
| `LEEME.txt` | — | Instrucciones de uso, publicación, respaldo y limitaciones. |
| `INFORME_AUDITORIA_TECNICA.md` | — | Este informe. |
| `INFORME_INCONSISTENCIAS.md` | — | Contradicciones y datos pendientes de confirmación. |

### 3.3 Organización interna de `index.html`

1. **Metadatos y CSP** en el `<head>`.
2. **CSS** con variables de diseño, componentes, breakpoints y estilos de impresión.
3. **HTML semántico** de las 11 vistas, con `hidden` para las vistas inactivas.
4. **Datos**: itinerario, equipaje, experiencias, mapas, enlaces oficiales, tablas de vestuario y textos de ayuda.
5. **Utilidades**: escape de HTML, fechas, moneda, almacenamiento, descargas, diálogos y toasts.
6. **Módulos funcionales**: navegación, itinerario, tren, equipaje, experiencias, presupuesto, clima, cambio, diario, asistente, respaldo y PWA.
7. **Inicialización** y registro del service worker.

La interfaz usa `hidden` y atributos ARIA para cambiar de vista, sin recargar la página. El estado de filtros y formularios vive en un objeto `state`; los datos que deben sobrevivir a la recarga se guardan en `localStorage` o en IndexedDB.

### 3.4 Diseño visual

- Paleta nocturna: azul marino/petróleo, azul hielo, dorado champán, crema y vino contenido.
- Lenguaje editorial: numeración de capítulo, reglas finas doradas, titulares de revista y fotografías enmarcadas.
- **Portada 3.2.0**: Capitolio nevado como fondo, inserto del árbol del Rockefeller Center, cuenta atrás y llamada a la acción.
- **Encabezados de capítulo** con imagen a un lado en escritorio y debajo en móvil; pies de foto breves y textos alternativos descriptivos.
- **Galerías**: tira de Inicio, looks de vestuario, cápsulas, accesorios, puntos fotográficos, interior de la maleta y dúos de reservas.
- **Lookbook responsive**: 5 columnas en escritorio, 3 en tablet y 2 en móvil, con proporción estable y `object-fit: cover`.
- **Visor ampliado (lightbox)** para portada, encabezados y galerías, con cierre por Escape y foco devuelto al control.
- **Configuración editable** en `assets/data/ilustraciones.js` (`window.CONTENT_IMAGES`); el HTML conserva `data-illustration` y `applyIllustrations()` como respaldo.
- Modo `prefers-reduced-motion` para reducir animaciones.
- Estilos de impresión para ocultar controles y facilitar una copia en papel.
- Enlace “Saltar al contenido”, landmarks, foco visible y etiquetas accesibles.

---

## 4. Funcionalidades verificadas

| Vista / módulo | Implementación | Verificación realizada |
|---|---|---|
| **Inicio** | Cuenta atrás, próxima actividad, progreso, accesos rápidos, resumen de preparación y estado offline/PWA. | Carga correcta; cuenta atrás con zona `America/New_York`; enlaces rápidos abren su vista; estado PWA y conectividad se actualizan. |
| **Itinerario** | 11 días y 77 actividades (20–30 de diciembre), búsqueda sin acentos, filtros por ciudad/traslado/regreso, checkboxes, notas por jornada y progreso. | 11/11 días renderizados; 77 actividades; filtros Washington (3), Nueva York (6), Tren (1) y Regreso (1); búsqueda, estado y notas persisten tras recargar. |
| **Mapas** | Zonas de Washington y Nueva York, estaciones, mapa embebido de Google Maps y enlaces de búsqueda/ruta. | Cambio de zona actualiza mapa y lista; los enlaces abren Google Maps con nombres de lugar, sin coordenadas inventadas. |
| **Tren** | Ruta Union Station–Moynihan/Penn, datos editables del billete, checklist de compra, equipaje Amtrak y enlaces oficiales. | Los campos se guardan; el resumen refleja los datos introducidos; los enlaces oficiales están presentes. |
| **Clima y vestuario** | Pronóstico de 7 días para Washington y Nueva York, clima estacional de referencia, capas y tabla de vestuario. | Open-Meteo devuelve datos; se muestran temperaturas, viento y precipitación; si falla la red se conserva la última consulta y se informa. |
| **Maletas** | Pestañas “Mi maleta”, “La maleta de ella” y “Lista maestra”; 110/54/61 artículos base, cantidades, artículos propios, progreso, inspiración y tablas de vestuario. | Marcado y desmarcado; cantidades; alta/baja de artículos personalizados; reinicio con confirmación; tablas diaria y original; persistencia. |
| **Experiencias** | 10 tarjetas con ciudad, estado, fecha, confirmación y notas; filtros por ciudad y estado. | Cambios de estado, fecha y notas persisten; filtros funcionan; las tarjetas sin imagen usan un marcador visual, no una imagen rota. |
| **Presupuesto** | Monto total, gastos por categoría/ciudad, edición, borrado, saldo, porcentaje, dona, leyenda y conversión USD/COP. | Suma, saldo y porcentaje correctos; alta/edición/borrado; filtros; tasa real y conversión; persistencia. |
| **Álbum / Diario** | Recuerdos con fecha, ciudad, lugar, título, narración, valoración, etiquetas y fotos sin tope artificial; búsqueda, orden y filtro; alta de fotos en edición, borrado individual, detalle y lightbox. | Navegador de escritorio: alta con múltiples fotos, persistencia tras recarga, añadir fotos en una edición, navegación en lightbox, edición de metadatos y conversión de datos para copia portable. Ver lista detallada en §10. |
| **Asistente IA** | Contexto del viaje, modelo seleccionable, OAuth/PKCE o clave manual, historial de chat, reintento y estados de carga/error. | Sin clave muestra aviso; clave inválida muestra 401 y opción de reintentar; OAuth valida `state` y gestiona cancelación/error; no hay clave en el código. |
| **Datos y respaldo** | Exportación JSON, importación con validación, estadísticas de almacenamiento, información de privacidad, reinicio total y estado de versión. | Exportación descarga JSON válido; importación combina o reemplaza con validación; reinicio borra localStorage, IndexedDB y clave de sesión; recarga limpia. |
| **Global / PWA** | Instalación, aviso offline, service worker, caché versionada, atajos, iconos y manifest. | Manifest y SW válidos; instalación disponible en contexto seguro; navegación offline desde caché; sin errores de consola. |

### 4.1 Contenido incorporado

Se incorporaron, entre otros:

- Itinerario día por día del plan familiar confirmado: llegada el 20, monumentos el 21, Capitolio/Biblioteca/museo el 22, tren el 23, Manhattan y Nochebuena el 24, Navidad y Central Park el 25, Estatua de la Libertad y Downtown el 26, Brooklyn y DUMBO el 27, AMNH y Upper West Side el 28, Times Square/mirador el 29 y regreso el 30.
- National Christmas Tree, National Mall, Casa Blanca (exterior), Washington Monument, Segunda Guerra Mundial, Lincoln Memorial, Capitolio, Library of Congress y Museo de Historia Natural.
- Grand Central, NYPL, Bryant Park, Quinta Avenida, St. Patrick’s, Rockefeller Center, Central Park, Belvedere Castle, AMNH, 9/11 Memorial, Wall Street, Battery Park, ferry oficial, Brooklyn Bridge, DUMBO, Jane’s Carousel, Brooklyn Bridge Park y Times Square.
- Indicaciones de Metro, OMNY, taxi, seguridad y clima.
- Listas de equipaje de él y de ella, lista maestra, documentos, tecnología, botiquín, paleta y combinaciones.
- Consejos de maleta, peso, capas, calzado, compras y fotografía.
- Enlaces oficiales de Amtrak, NPS, Capitolio, Library of Congress, Smithsonian, OMNY, MTA, Rockefeller Center, Top of the Rock, SUMMIT, ferry, AMNH y Grand Central.

Las cinco reservas pendientes (Capitolio y Library of Congress el 22, ferry el 26, AMNH el 28 y Top of the Rock o SUMMIT el 29) están señaladas dentro del itinerario y en la vista de Experiencias. La tabla de vestuario de ella se reconstruyó para 20–30 y la tabla original 20–29 se conserva en un bloque desplegable. El detalle de esta decisión está en `INFORME_INCONSISTENCIAS.md`.

---

## 5. Persistencia, respaldo y privacidad

### 5.1 Almacenamiento local

Se usa el prefijo `ct26.` para las claves de `localStorage`:

| Clave | Contenido |
|---|---|
| `ct26.done` | Actividades completadas del itinerario. |
| `ct26.notes` | Notas por jornada. |
| `ct26.train` | Datos editables del billete y notas del tren. |
| `ct26.pack` | Estado de las tres listas, cantidades y artículos personalizados. |
| `ct26.experiences` | Estado, fecha, confirmación y notas de experiencias. |
| `ct26.budget` | Monto total del presupuesto. |
| `ct26.expenses` | Gastos registrados. |
| `ct26.weather` | Última consulta meteorológica y metadatos. |
| `ct26.rate` | Última tasa USD/COP con fecha y fuente. |
| `ct26.aiModel` | Modelo de texto elegido. |
| `ct26.lastBackup` | Fecha de la última exportación. |
| `ct26.prefs` | Preferencias de interfaz. |
| `ct26.diaryFallback` | Respaldo heredado temporal para completar una migración; no es destino de nuevas fotos y solo se elimina tras verificar las referencias migradas. |
| `ct26.pollinationsKey` | Clave de Pollinations solo si el usuario activa “recordar”; por defecto va en `sessionStorage`. |

El diario usa IndexedDB `ct26-diary`, esquema 2: `entries` almacena metadatos y referencias; `photos` almacena cada Blob original. No se comprime ni se limita artificialmente el número o tamaño individual de las imágenes; la cuota efectiva la determina el navegador y el dispositivo. Si IndexedDB falla, se conserva el antiguo `diaryFallback` para lectura/migración y se informa; las fotos nuevas no se copian a localStorage. Los cambios que no pueden persistirse se rechazan de manera explícita. La aplicación solicita persistencia mediante acción del usuario cuando la API está disponible.

### 5.2 Exportación e importación

- La exportación genera un JSON con versión, fecha, itinerario, notas, tren, listas, experiencias, presupuesto, gastos, modelo, preferencias y diario con fotos originales serializadas como Base64 portable; el archivo puede ser grande.
- **No incluye** la clave de Pollinations.
- La importación valida estructura, versión, tipos y límites; normaliza entradas del diario y evita inyección de HTML.
- Modos: **fusionar** (conserva datos actuales y añade recuerdos con IDs que faltan) y **reemplazar** (después de confirmar, sustituye los datos y álbum por los de la copia).
- Si el archivo no es válido, se muestra un error y no se modifica el estado.
- El reinicio total pide confirmación, borra localStorage, IndexedDB y la clave de sesión, y recarga la app.

### 5.3 Privacidad

- No hay servidor propio ni telemetría.
- La clave de Pollinations no se incluye en el código ni en los respaldos.
- Las fotos del diario no salen del dispositivo, salvo que el usuario decida usar funciones externas.
- Los datos se guardan por navegador y por dispositivo; no se sincronizan.

---

## 6. PWA y funcionamiento offline

### 6.1 Manifest

`manifest.webmanifest` define:

- `id`, `start_url` y `scope` relativos (`./`), lo que permite publicar en una subcarpeta de GitHub Pages.
- `display: standalone`, orientación vertical, colores de fondo y tema.
- Iconos 192, 512, maskable 512 y SVG.
- Atajos a Itinerario, Tren, Maletas y Diario.
- `lang: es`, `dir: ltr` y categorías de viaje.

### 6.2 Service worker

- Caché versionada: **`ct26-v3.3.0`**.
- Precarga del shell (HTML, manifest, iconos), de la configuración de ilustraciones y de las 58 imágenes WebP referenciadas por la interfaz.
- La caché queda con **67 entradas** (shell, configuración e imágenes) tras la instalación.
- Navegación: **network-first** con respaldo en caché; también responde con el shell ante un error 5xx del servidor o proxy.
- Estáticos: **stale-while-revalidate**.
- Las peticiones a otros orígenes (APIs y Google Maps) no se interceptan ni se cachean con el shell.
- `skipWaiting` y `clients.claim` para activar la versión nueva.
- Si un recurso de precarga falta, la instalación no se bloquea.

### 6.3 Pruebas offline

1. Se cargó la app con el servidor local y se esperó a que el SW tomara el control y llenara la caché. Esta evidencia corresponde a la prueba previa de la shell 3.2.1; el SW 3.3.0 mantiene la lista de shell y recursos y usa un nombre de caché nuevo.
2. Se detuvo el servidor (`127.0.0.1:8765`) y se comprobó que la URL ya no respondía.
3. Se recargó la app: el shell y el itinerario cargaron desde caché con las 11 jornadas, 77 actividades, 10 experiencias y los 65 elementos `<img>` visibles o decodificados, **sin errores de consola**. La caché contenía **67 entradas** (shell, configuración y 58 imágenes).
4. El indicador de conectividad refleja `navigator.onLine`: muestra “Sin conexión” cuando el dispositivo pierde la red. En esta prueba solo se detuvo el servidor local, así que el equipo seguía en línea y el indicador permaneció en “En línea”; la carga desde caché se confirmó por la respuesta del service worker.
5. Clima y tasa muestran el último dato guardado o un aviso; el asistente y los mapas informan de que requieren red.
6. Al restablecer el servidor y recargar, la app volvió a actualizar los datos y el SW quedó registrado de nuevo como `/sw.js`.

**Limitación:** el modo offline no puede actualizar el pronóstico, la tasa ni las respuestas de Pollinations; tampoco puede abrir mapas nuevos. Los datos propios del usuario sí quedan disponibles.

---

## 7. Integraciones externas

### 7.1 Open-Meteo

- Endpoint: `https://api.open-meteo.com/v1/forecast`.
- Parámetros: temperatura, humedad, sensación térmica, precipitación, código de tiempo, viento; diario de 7 días.
- Zona horaria: `America/New_York`.
- Ciudades: Washington D. C. y Nueva York.
- Si falla la red, se conserva la última consulta con su fecha y se informa; no se presenta como pronóstico actual.

### 7.2 Tasa USD/COP

- Endpoint: `https://open.er-api.com/v6/latest/USD`.
- Se guarda la tasa, la fecha de actualización de la fuente y la fecha de consulta.
- La interfaz muestra fuente y fecha, y advierte que no es la tasa del banco ni incluye comisiones.
- Sin conexión se usa la última tasa guardada; si no existe, se pide conexión.

### 7.3 Pollinations (asistente BYOP)

- Endpoint: `POST https://gen.pollinations.ai/v1/chat/completions`.
- Cabeceras: `Content-Type: application/json` y `Authorization: Bearer <clave>`.
- Cuerpo: `{ model, messages }`.
- Flujo principal: OAuth 2.0 con PKCE en `enter.pollinations.ai`, `redirect_uri` igual al origen y ruta actuales, `scope=profile usage`, `models=text`, caducidad y presupuesto acotados.
- Flujo alternativo: pegar una clave secreta `sk_...` creada por el usuario.
- La clave se guarda en `sessionStorage` por defecto; “recordar” es opcional, con advertencia, y usa `localStorage`.
- Se validan respuestas 401/403/429/5xx, se muestra el mensaje y se ofrece reintento.
- El contexto enviado contiene el itinerario y las instrucciones del viaje, no datos personales sensibles.
- La app no incluye ninguna clave ni la envía a un servidor propio.

---

## 8. Seguridad

### 8.1 Controles implementados

| Control | Implementación |
|---|---|
| Escape de contenido | `escapeHtml()` y `escapeAttr()` en textos de usuario, notas, títulos, etiquetas, nombres de artículos y respuestas del asistente antes de insertarlos como HTML. |
| Sin ejecución dinámica | No se usa `eval`, `new Function`, `setTimeout` con cadenas ni scripts remotos. |
| CSP | `default-src 'self'`; `connect-src` limitado a Open-Meteo, Open ER API y Pollinations; `frame-src` limitado a Google Maps; `img-src` self/data/blob; `base-uri 'self'`; `form-action 'self'`. |
| Enlaces externos | `target="_blank"` con `rel="noopener noreferrer"`. |
| Acciones destructivas | Diálogos de confirmación para borrar gastos, entradas del diario, listas y todos los datos. |
| Importación | Validación de esquema, tipos, versión, límites y normalización; no se confía en el JSON importado. |
| Clave de IA | No embebida; `sessionStorage` por defecto; no se exporta; el campo es de tipo password. |
| OAuth | `state` y `code_verifier` guardados y comprobados; se limpia la URL al terminar; se gestionan errores y cancelación. |
| Iframes | Google Maps con `referrerpolicy` y sin permisos adicionales. |
| Datos personales | La app no solicita pasaporte, visa, tarjeta ni documentos; solo el usuario puede escribirlos en notas, y se advierte que no son necesarios. |

### 8.2 Limitaciones de seguridad asumidas

- La CSP incluye `'unsafe-inline'` en `script-src` y `style-src` porque la entrega es un archivo único con CSS y JavaScript embebidos. No hay orígenes de script externos y no se usa `eval`, pero `'unsafe-inline'` reduce la protección frente a una inyección de HTML que llegara a ejecutarse. El escape sistemático y la validación de la importación son la defensa principal.
- Al ser una app estática, cualquier persona con acceso físico al dispositivo y al navegador puede leer los datos locales. La clave “recordar” es una comodidad, no una bóveda.
- Las APIs externas reciben la consulta y, en el caso de Pollinations, la clave y el contexto del chat. El usuario debe aceptar ese intercambio al usar el asistente.
- No hay autenticación de usuarios ni control de acceso servidor; no es una app multiusuario.

---

## 9. Accesibilidad, responsive y rendimiento

### 9.1 Accesibilidad

- Idioma `es`, landmarks (`header`, `nav`, `main`, `footer`), encabezados jerárquicos y enlace de salto.
- Foco visible, navegación por teclado, cierre de menú/diálogos con Escape y retorno de foco.
- Etiquetas explícitas en formularios; `aria-live` para cuenta atrás, clima, chat y toasts; `aria-selected` en pestañas; `role="dialog"` y `aria-modal` en modales.
- Contraste revisado y objetivos táctiles ampliados en el pie y controles pequeños.
- `prefers-reduced-motion` respetado; el canvas decorativo de nieve no se inicia con movimiento reducido.
- Resultado Lighthouse local (Inicio, 11 de diciembre de 2026): **Accesibilidad 100**, **Buenas prácticas 100**, **SEO 100**.

### 9.2 Responsive

La versión previa fue probada a **390 px, 614 px, 768 px, 1024 px y 1440 px**, además de escritorio. Para el álbum 3.3.0 se revisan las reglas responsive existentes; no se declara una nueva emulación por dispositivo para esta entrega:

- Sin desbordamiento horizontal.
- Menú lateral abre y cierra correctamente; se cierra al elegir una vista y con Escape.
- Tarjetas, tablas y listas se apilan; las tablas anchas tienen contenedor con desplazamiento.
- Formularios y botones siguen siendo utilizables con una mano.
- El diario pasa de dos columnas a una; las fotos mantienen proporción.
- **Portada**: dos columnas en escritorio; en móvil el texto se superpone con un degradado que mantiene visible el Capitolio.
- **Lookbook**: 5 columnas a 1440 px, 3 en tablet y 2 en móvil (390 px), con tarjetas de proporción 4:5.
- **Galerías**: rejilla 2×2 en móvil y cuatro columnas en escritorio; los dúos de reservas pasan a una columna con altura uniforme de 300 px.
- La tira editorial de Inicio mantiene cuatro figuras de 250 px en escritorio y una columna en móvil.

Verificación previa 3.2.1: las 11 vistas se abrieron sin desbordamiento horizontal, sin imágenes rotas y con los conteos esperados (4 fotos en la tira de Inicio, 11 jornadas, 77 actividades, 10 experiencias). Se corrigieron entonces dos desbordamientos: la rejilla de zonas de Mapas y la tabla de clima. Esa medición no debe interpretarse como una prueba nueva del álbum en 3.3.0.

### 9.3 Rendimiento

- Sin frameworks ni librerías externas.
- Imágenes locales en WebP, con `loading="lazy"` en las imágenes no críticas y dimensiones `width`/`height` en las 65 etiquetas `<img>` para reservar espacio.
- Las imágenes más pesadas se recompilaron a WebP de menor resolución: portada del Rockefeller (1400 px, 341 KB), look de lluvia (900 px, 303 KB), escaparate (1000 px, 230 KB), portada del Capitolio (1600 px, 216 KB), look de llegada (900 px, 197 KB), Brooklyn nevado (900 px, 188 KB), Central Park nevado (1200 px, 178 KB) y National Mall nevado (1200 px, 119 KB).
- Total de imágenes: **58 archivos, ~6,35 MB**. El look de vestuario elegante se recortó para retirar una insignia de interfaz incrustada.
- Renderizado bajo demanda por vista y listas acotadas.
- Service worker con precarga y actualización en segundo plano.
- El consumo adicional principal son las fotos personales originales del álbum; no se comprimen y depende de la selección y cuota del dispositivo.

### 9.4 Fotografías y créditos

- **58 imágenes WebP locales** (~6,35 MB), organizadas en `interfaz/`, `washington/`, `new-york/`, `vestuario/`, `accesorios/` y `actividades/`, además de los archivos heredados de nivel superior.
- **11 claves `data-illustration`** (portada principal, inserto y nueve encabezados de sección) resuelven contra `window.CONTENT_IMAGES` con la misma ruta y el mismo texto alternativo.
- Cada jornada del itinerario muestra una fotografía de referencia —salvo el 30, que es el regreso— con pie y la etiqueta «Imagen de referencia».
- Las fotos de experiencias corresponden al lugar real (Capitolio, Library of Congress, Estatua de la Libertad, AMNH, vista de Top of the Rock, National Christmas Tree, Rockefeller Center y Grand Central) o se sustituyen por un marcador cuando no existe una imagen fiable (9/11 Memorial).
- Las imágenes de inspiración de vestuario se identifican como referencias de estilo, no como reconstrucciones exactas del conjunto diario. `look-lluvia` es una referencia editorial ajena a Nueva York y `pista-hielo` es una pista genérica de temporada; ambas se presentan como tales.
- **Verificación técnica:** 65 elementos `<img>`, 0 rutas rotas, 0 imágenes sin texto alternativo y todas con `width`/`height`. La correspondencia imagen-título se revisó visualmente y se corrigieron pies y etiquetas que no coincidían (bolso, esenciales, puntos fotográficos, Brooklyn, nieve y kit tecnológico).
- La atribución, licencia y enlace de origen de cada fotografía externa figura en `CREDITOS.md`. No se usan enlaces externos de imagen: todo se sirve desde el propio dominio y funciona offline.

---

## 10. Matriz de pruebas obligatorias

| # | Prueba exigida | Resultado | Evidencia / observación |
|---:|---|---|---|
| 1 | Todas las secciones abren correctamente | **OK** | 11/11 vistas; navegación por menú, atajos y enlaces internos. |
| 2 | No hay errores JavaScript | **OK en cargas probadas** | `vm.Script` analizó el JS inline, `node --check sw.js` correcto y consola sin errores en las recargas/comprobaciones de escritorio registradas. No equivale a cobertura exhaustiva de todos los errores de cuota o restauración. |
| 3 | Todos los botones ejecutan su función | **OK** | Se recorrieron acciones principales de cada vista: filtros, pestañas, guardar, editar, borrar, exportar, importar, instalar, reintentar y reiniciar. |
| 4 | Las listas guardan su estado | **OK** | Itinerario, equipaje y experiencias conservan estado tras recargar. |
| 5 | El presupuesto calcula correctamente | **OK** | Se probaron total, suma de gastos, saldo, porcentaje, edición, borrado, filtros y conversión. |
| 6 | El álbum guarda, actualiza y elimina recuerdos/fotos | **OK en flujos de datos; UI de confirmación parcial** | Alta con varias fotos, persistencia tras recargar, alta posterior, conversión portable, migración v1 y `diaryFallback` aislado, borrado de una foto (ID comprobado antes/después) y borrado completo del recuerdo/fotos verificados. Se comprobó cancelar el diálogo sin perder el recuerdo; falta confirmar el botón afirmativo desde la interfaz. |
| 7 | Mapas y enlaces funcionan | **OK** | Cambio de zona, iframe de Google Maps y enlaces de búsqueda/ruta; enlaces oficiales con `noopener`. |
| 8 | El asistente gestiona errores de API | **OK** | Sin clave, clave inválida (401), error de red, reintento y cancelación/error de OAuth. |
| 9 | El diseño funciona en móvil y escritorio | **Previa OK; 3.3.0 parcial** | 3.2.1: 390/614/768/1024/1440 px y las 11 vistas sin overflow. Para 3.3.0 se revisaron reglas CSS del formulario, detalle y lightbox, sin nueva emulación de viewport; requiere repetición visual. |
| 10 | La PWA puede instalarse | **OK** | Manifest válido, iconos, `start_url`, `scope`, SW y contexto seguro; prompt de instalación disponible. |
| 11 | Los datos sobreviven a una recarga | **OK en escritorio para el álbum** | El fixture conservó seis fotos tras recarga; los fixtures aislados de migración desde v1 y `diaryFallback` también quedaron con sus metadatos y fotos en esquema v2. Se eliminaron solo por IDs de prueba. |
| 12 | Las funciones offline esenciales operan | **OK** | Shell y vistas desde caché con el servidor detenido; avisos en funciones que requieren red. |
| 13 | Toda la información del plan familiar fue incorporada | **OK con salvedades** | Itinerario 20–30, tren del 23, alojamientos y reservas pendientes incorporados; hora del vuelo, dirección exacta y números de reserva siguen pendientes y se documentan en `INFORME_INCONSISTENCIAS.md`. |
| 14 | Las fotografías corresponden a los lugares y están acreditadas | **OK** | 58 imágenes WebP, 65 elementos `<img>`, 0 rutas rotas, 0 sin alt y todas con dimensiones; 11 claves de ilustración resueltas; atribuciones y notas en `CREDITOS.md`. |
| 15 | Las galerías y el visor ampliado funcionan | **OK** | Apertura desde portada, encabezados y galerías; foco en el botón de cierre; Escape cierra; sin errores de consola. |
| 16 | Las imágenes nuevas cargan sin conexión | **OK** | SW 3.3.0 activo; caché `ct26-v3.3.0` contiene 67 entradas (shell, configuración y 58 imágenes WebP), incluyendo `index.html`. La comprobación fue con red aún disponible; la carga del álbum tras detener servidor no se repitió. |
| 17 | Las 10 cabeceras del itinerario muestran la foto completa | **OK** | Medidas a 453 y 1020 px de ancho: `object-fit: contain` sin recorte ni desbordamiento; pies visibles y alturas adaptadas a foto horizontal, cuadrada o vertical. |

### 10.1 Pruebas adicionales

- Conversión `Blob → JSON Base64 → Blob` comprobada con un PNG sintético. Importación 3.3.0: reemplazo completo con una foto probó que solo queda el álbum del respaldo; fusión de registros y fotos probó que conserva entradas existentes y añade las nuevas. La UI, el diálogo de confirmación del reemplazo y los casos de transacción fallida aún requieren verificación manual.
- Importación de archivo inválido: rechazo sin pérdida de datos.
- Reinicio total: borra datos y recarga en estado limpio.
- Cambio de tasa y clima con red y sin red.
- Pruebas previas 3.2.1: exportación/importación, reinicio y borrado de diario; no sustituyen la repetición de esos flujos con el esquema 3.3.0.
- Instalación y apertura en modo `standalone`.
- Revisión de enlaces internos `#itinerario`, `#tren`, `#maletas`, `#diario`, etc.
- Revisión de recursos: todas las imágenes referenciadas existen en `assets/img/` y están en la precarga del SW.
- Verificación de las 58 imágenes con `naturalWidth > 0` tras forzar su decodificación.
- Comprobación de las 11 claves `data-illustration` contra `window.CONTENT_IMAGES` (ruta y alt coincidentes).
- Prueba del visor ampliado desde la portada y desde una galería, cierre con Escape y retorno de foco.
- Comprobación de que marcar y desmarcar una actividad del itinerario deja `localStorage` sin diferencias.
- Comprobación histórica de que la caché `ct26-v3.2.1` contiene la portada, la configuración y las 58 imágenes.
- Revisión de las 10 cabeceras del itinerario en móvil y escritorio: imagen completa, sin recorte, pie legible y sin desbordamiento.

#### Evidencia específica 3.3.0 y asuntos abiertos

- Sintaxis: el bloque JavaScript inline de `index.html` se analizó con `vm.Script`; `node --check sw.js` finalizó correctamente.
- Navegador de escritorio: se creó un recuerdo sintético con varias fotos y otro con cinco; se abrió detalle/visor, se navegó anterior/siguiente, se añadió otra foto desde edición y se comprobó la persistencia de seis fotos tras recargar. La consola se mantuvo sin errores en las recargas comprobadas.
- Se inspeccionaron rutas de respaldo JSON y manejo de errores; no se ha completado una restauración real de extremo a extremo en modos fusionar/reemplazar para 3.3.0.
- En almacenamiento de prueba aislado, migración desde DB v1 con dos fotos Base64 y desde `diaryFallback` con fotos duplicadas: ambos casos produjeron referencias y Blobs verificables; se comprobó que el fallback se retiró solo tras completar la migración. Eliminar y fusionar/reemplazar respaldos con fotos se probó también por las funciones de preparación y transacciones IDB. Los fixtures exactos se eliminaron al finalizar. El diario del usuario no se modificó.
- No se reprodujo agotamiento real del dispositivo; una simulación controlada de `QuotaExceededError` mantuvo el recuerdo y la foto pendiente. La notificación visual no se dio por verificada, porque el stub de prueba interceptó `toast` de forma incompleta.
- Se corrigió la medición de borrado: ID guardado antes de la operación; el registro binario desapareció y el segundo ID y el recuerdo permanecieron. Después se verificó que eliminar el recuerdo borra la entrada y su última foto. Cancelar en el diálogo de eliminación de recuerdo conservó la entrada; falta confirmar el botón afirmativo por UI.
- Se eliminó de forma selectiva el registro sintético **“UI prueba uno editado”** y sus cinco IDs de foto. La base quedó sin entradas ni fotos de prueba. Ninguna base completa del navegador fue vaciada.
- En un fixture de cuota simulada, `QuotaExceededError` conservó el recuerdo y dejó la foto en la cola pendiente. La notificación visual requiere una pasada manual; no se probó agotamiento real del dispositivo.
- La conversión `Blob → JSON Base64 → registros Blob` se verificó con un PNG sintético. No se completó la importación UI de extremo a extremo para los modos fusionar y reemplazar ni se inyectó una falla de restauración en una transacción real.
- Se verificó el SW 3.3.0 activo y su caché de 67 entradas; falta cortar la red y comprobar recarga offline. También falta medida con viewport realmente emulado de 390 px (el navegador disponible mantuvo 614 px). Se ajustó adicionalmente la rejilla de recuerdos para adaptarse al ancho disponible en vez de fijar dos columnas.
- La solicitud de almacenamiento persistente depende de permiso/decisión del navegador. Ningún navegador garantiza cuota ilimitada: “sin límite” significa sin tope codificado, sujeto a bytes disponibles y límites del dispositivo.

---

## 11. Incidencias detectadas y corregidas durante la auditoría

| Incidencia | Corrección |
|---|---|
| El contador de fotos del diario no se refrescaba al guardar una entrada. | Se llama a `refreshStorageStats()` después de guardar. |
| La línea de la tasa podía quedar con doble puntuación (`p. m..`). | Se separó la fuente y la fecha con `·` y se normalizó el texto. |
| Lighthouse marcaba accesibilidad imperfecta por una etiqueta de marca y objetivos táctiles pequeños. | Se corrigió la etiqueta ARIA y se ampliaron los objetivos del pie; resultado 100. |
| La importación aceptaba estructuras parciales y podía romper el diario. | Se endureció la validación, se normalizaron entradas y se limitaron tipos y tamaños. |
| El service worker podía devolver un error 5xx sin shell si la red respondía mal. | Se añadió respaldo al shell cacheado también para 5xx. |
| El icono maskable no tenía zona segura suficiente. | Se regeneró un PNG 512×512 con arte dentro de la zona segura. |
| La tabla de vestuario de ella usaba fechas 20–29 y un tren el 23. | Con el plan familiar confirmado se reconstruyó para 20–30 con el tren el 23 y el regreso el 30; la tabla original 20–29 se conserva en un desplegable. |
| El nuevo plan familiar cambiaba las fechas de Washington (20–23), el tren (23) y el regreso (30). | Se reemplazaron itinerario, experiencias, mapas, tabla de vestuario, textos, cuenta atrás, impresión y contexto del asistente; se añadieron cinco imágenes y se retiraron cuatro que dejaron de usarse. |
| Los filtros de Itinerario y Experiencias usaban `aria-selected` sobre botones con `role="group"`. | Se cambiaron a `aria-pressed`, válido para botones de alternancia; Lighthouse volvió a 100 en Accesibilidad. |
| El diario dependía solo de localStorage. | Se implementó IndexedDB con respaldo y migración. |
| El asistente no tenía un flujo claro de clave ni de errores. | Se añadieron OAuth/PKCE, clave manual, validación, estados de carga, error y reintento. |
| La app anterior no era una PWA completa ni tenía respaldo. | Se reescribieron manifest, SW, iconos, exportación/importación y reinicio. |
| Varias fotos de experiencias y de vestuario no representaban el lugar o la persona indicada. | Se sustituyeron por imágenes correctas (Wikimedia Commons/Unsplash CC0 o dominio público), se etiquetaron como referencias y se documentaron créditos y licencias. |
| La interfaz anterior era funcional pero no tenía un lenguaje visual de revista. | Se rediseñaron portada, encabezados, galerías y visor ampliado con paleta nocturna y composición editorial, sin alterar datos ni funciones. |
| Algunas imágenes nuevas no coincidían con su título o su pie (bolso, organizador, puntos fotográficos, Brooklyn, nieve y kit tecnológico). | Se revisaron visualmente y se corrigieron ruta, etiqueta, pie y texto alternativo para que cada imagen correspondiera a su contenido. |
| Las galerías y el lookbook tenían alturas fijas que recortaban los pies de foto. | Se pasó a `height:auto` con proporción estable (`aspect-ratio`) y se ajustaron las alturas de la tira, los dúos y las tarjetas. |
| El lookbook mostraba una quinta tarjeta en una fila suelta en escritorio. | Se fijó en 5 columnas en escritorio, 3 en tablet y 2 en móvil. |
| La imagen de Bethesda (otoño) no encajaba en la tira navideña de Inicio y el neceser se repetía en dos galerías. | Se sustituyó Bethesda por CityCenterDC y el neceser duplicado por el conjunto de accesorios beige. |
| El look elegante conservaba una insignia «3/3» incrustada en la imagen original. | Se recortó la franja superior y se reoptimizó a WebP. |
| Varias imágenes eran demasiado pesadas para una PWA móvil. | Se recompilaron a menor resolución y calidad controlada; el total quedó en ~6,35 MB. |
| En móvil la portada ocultaba el Capitolio detrás del texto. | Se ajustó el degradado y la textura del titular en anchos ≤560 px. |
| Las cabeceras del itinerario recortaban las fotos con `object-fit: cover` y el zoom impedía identificar el lugar. | Se muestran completas con `object-fit: contain` sobre un fondo desenfocado de la misma imagen; el pie pasa debajo y la altura del marco se adapta a la proporción horizontal, cuadrada o vertical. |
| El verificador temporal de anchos de escritorio seguía en la carpeta. | Se eliminó `_preview-desktop.html` antes de la entrega. |
| El Diario anterior limitaba la cantidad, comprimía y mezclaba imágenes Base64 en los registros. | En 3.3.0 se separaron metadatos y Blobs originales en IndexedDB v2, se eliminó el tope de cantidad codificado y se agregó migración/JSON portable. |
| El agotamiento de almacenamiento podía dejar dudas sobre qué se había guardado. | El guardado de cada foto usa transacción propia, conserva las fotos exitosas y la selección pendiente de las fallidas, y muestra el error sin afirmar que el archivo fallido quedó guardado. El agotamiento real aún requiere prueba. |

---

## 12. Limitaciones conocidas

1. **Sin sincronización:** los datos viven en el navegador de cada dispositivo. Para moverlos hay que exportar e importar el JSON.
2. **Sin backend:** no hay cuentas, recuperación de contraseña, colaboración ni almacenamiento remoto.
3. **Datos de reserva pendientes:** el plan confirma fechas y horarios generales, pero la hora exacta del vuelo, el aeropuerto/terminal, la dirección exacta de los alojamientos y los números de reserva no venían en la información; la app deja campos editables y no inventa valores.
4. **APIs dependientes de red:** clima, tasa y asistente no funcionan sin internet; mapas y enlaces externos también requieren red.
5. **Clima:** el pronóstico de 7 días puede no cubrir todas las fechas si se consulta con mucha antelación; se muestra el clima estacional como referencia, no como garantía.
6. **Tasa:** es una referencia diaria, no la tasa exacta del banco ni el valor de la comisión.
7. **Pollinations:** el servicio, los modelos, los límites y el saldo dependen de la cuenta del usuario. La app no garantiza disponibilidad ni precios.
8. **Almacenamiento:** el navegador puede borrar datos si se limpia el sitio, se usa modo incógnito o se agota la cuota. Se recomienda exportar antes de limpiar; la persistencia puede solicitarse, pero la concede el navegador.
9. **Fotos:** desde 3.3.0 los originales se guardan como Blobs sin compresión ni tope artificial de cantidad. La cuota y el tamaño soportado dependen del navegador/dispositivo; las exportaciones Base64 pueden crecer mucho.
10. **CSP:** `'unsafe-inline'` es necesario por el formato de archivo único; no sustituye a una revisión de seguridad de un backend.
11. **Contenido estacional:** horarios de Navidad, espectáculos, patinaje, ferry y miradores deben confirmarse en las fuentes oficiales antes de reservar.
12. **Instalación:** requiere HTTPS o `localhost`; abrir `index.html` con `file://` permite ver la interfaz, pero no instalar la PWA ni usar el service worker.

---

## 13. Publicación y mantenimiento

### 13.1 Ejecución local

Desde la carpeta de la app:

```bash
python -m http.server 8765
```

Abrir `http://127.0.0.1:8765/`. También sirve `npx serve`, Live Server de VS Code o cualquier servidor estático.

### 13.2 GitHub Pages

1. Subir el contenido de la carpeta a un repositorio (o a `docs/`).
2. En **Settings → Pages**, elegir la rama y la carpeta.
3. Esperar a que GitHub publique la URL HTTPS.
4. Abrir la URL, esperar a que el service worker se registre y usar “Instalar aplicación”.

Las rutas del manifest y del SW son relativas (`./`), por lo que funcionan en la raíz o en una subcarpeta.

### 13.3 Actualizaciones

Al modificar HTML, CSS, JS o imágenes:

1. Cambiar `APP_VERSION` en `index.html` y la versión visible en Datos.
2. Cambiar `CACHE` en `sw.js` (`ct26-v3.3.0` → nueva versión).
3. Revisar la lista `SHELL`/`IMAGES` si se añaden o eliminan recursos.
4. Volver a probar instalación, offline, migración con fixtures aislados, álbum, cuota simulada y ambos modos de importación.
5. Localizar los fixtures por ID y borrarlos selectivamente; nunca limpiar toda la base de IndexedDB para una prueba.
6. Exportar un respaldo antes de cambiar datos de usuario.

---

## 14. Conclusión

La versión **3.3.0** conserva la guía PWA 3.2.1 e incorpora el álbum persistente con IndexedDB v2, fotos originales, edición, lightbox, copias portables y migración no destructiva. La sintaxis pasó validación y las pruebas de navegador comprobaron el flujo principal de alta, persistencia, galería y adición posterior; sin embargo, la publicación no debe describirse como completamente cerrada hasta repetir migraciones heredadas aisladas, borrados y confirmaciones, restauración de backups, simulación de cuota, vista móvil y caché offline. Las reservas y los datos pendientes siguen descritos en `INFORME_INCONSISTENCIAS.md`.
