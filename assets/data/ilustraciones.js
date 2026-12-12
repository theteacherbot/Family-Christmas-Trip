/* =========================================================================
   FAMILY CHRISTMAS TRIP 2026 — CONFIGURACIÓN EDITABLE DE ILUSTRACIONES
   Versión 3.2.0

   Este archivo centraliza las imágenes principales de la portada, los
   encabezados de capítulo y las galerías editoriales. La app funciona sin
   conexión: todas las rutas son locales y viven dentro de assets/img/.

   Para cambiar una imagen:
   1. Guarda el archivo optimizado en assets/img/<carpeta>/<nombre>.webp.
   2. Actualiza aquí la ruta, el texto alternativo y el pie de foto.
   3. Si añades una imagen nueva, inclúyela también en IMAGES de sw.js.
   4. Sube la versión de caché de sw.js para que la PWA la descargue.
   ========================================================================= */
window.CONTENT_IMAGES = {
  version: '3.2.0',

  hero: {
    main: {
      src: 'assets/img/interfaz/portada-capitolio.webp',
      alt: 'Capitolio de Estados Unidos nevado, con el árbol de Navidad encendido y luces cálidas al atardecer',
      caption: 'Capitolio de Estados Unidos · referencia visual de la familia'
    },
    inset: {
      src: 'assets/img/interfaz/portada-rockefeller.webp',
      alt: 'Árbol de Navidad del Rockefeller Center de noche, con luces doradas y nieve',
      caption: 'Rockefeller Center · Nueva York'
    }
  },

  sections: {
    itinerario: {
      src: 'assets/img/washington/capitol-escaleras-noche.webp',
      alt: 'Escaleras de piedra que suben hacia un árbol de Navidad iluminado entre edificios de Washington',
      caption: 'Washington · luces de diciembre'
    },
    mapas: {
      src: 'assets/img/washington/national-mall-nieve.webp',
      alt: 'Lincoln Memorial y el National Mall cubiertos de nieve, con visitantes caminando',
      caption: 'National Mall · Washington D. C.'
    },
    tren: {
      src: 'assets/img/union-station.webp',
      alt: 'Interior histórico de Washington Union Station',
      caption: 'Union Station · salida del 23 de diciembre'
    },
    clima: {
      src: 'assets/img/vestuario/look-nieve.webp',
      alt: 'Mujer con abrigo largo gris, bufanda de punto crema y bolso vino en una calle nevada',
      caption: 'Look de invierno · capas y calzado'
    },
    maletas: {
      src: 'assets/img/actividades/packing-suitcase.webp',
      alt: 'Maleta abierta con ropa de invierno, gorro, guantes y calcetines organizados',
      caption: 'Equipaje · cápsula de invierno'
    },
    reservas: {
      src: 'assets/img/new-york/rockefeller-prometeo.webp',
      alt: 'Mujer con abrigo rojo junto a la estatua dorada de Prometeo en Rockefeller Center',
      caption: 'Rockefeller Center · Nueva York'
    },
    presupuesto: {
      src: 'assets/img/accesorios/bolso-recorrido.webp',
      alt: 'Bolso cruzado negro con gafas de sol, móvil, cartera y protector solar sobre fondo claro',
      caption: 'Lo esencial · bolso de paseo'
    },
    diario: {
      src: 'assets/img/new-york/central-park-nieve.webp',
      alt: 'Paseo nevado de Central Park con árboles sin hojas y varias personas caminando',
      caption: 'Central Park · invierno'
    },
    asistente: {
      src: 'assets/img/actividades/electronica-viaje.webp',
      alt: 'Escritorio con mochila, regleta, cables, adaptador de viaje y cuaderno',
      caption: 'Kit tecnológico de viaje'
    },
    datos: {
      src: 'assets/img/actividades/documentos-viaje.webp',
      alt: 'Pasaporte, tarjetas y billetera de viaje junto a una libreta y un ordenador',
      caption: 'Documentos y copia de seguridad'
    }
  },

  galleries: {
    looks: [
      { src: 'assets/img/vestuario/look-elegante.webp', alt: 'Mujer con abrigo largo claro y bufanda frente a un edificio de piedra', caption: 'Cena y mirador' },
      { src: 'assets/img/vestuario/look-casual.webp', alt: 'Mujer con abrigo gris amplio, jersey de cuello alto y jeans', caption: 'Museos y Central Park' },
      { src: 'assets/img/vestuario/look-vino.webp', alt: 'Mujer con abrigo vino tinto, falda y bufanda clara', caption: 'Nochebuena' },
      { src: 'assets/img/vestuario/look-lluvia.webp', alt: 'Mujer con abrigo negro, bufanda roja y paraguas en una calle urbana', caption: 'Día de lluvia · referencia de estilo' },
      { src: 'assets/img/vestuario/look-llegada.webp', alt: 'Mujer con abrigo largo y maleta frente a una casa de ladrillo en Nueva York', caption: 'Llegada y tren' }
    ],
    capsules: [
      { src: 'assets/img/vestuario/capsula-camel.webp', alt: 'Cápsula de invierno en tonos camel, crema, gris y negro', caption: 'Camel' },
      { src: 'assets/img/vestuario/capsula-vino.webp', alt: 'Cápsula de invierno con abrigo camel, punto crema y acentos vino', caption: 'Vino' },
      { src: 'assets/img/vestuario/capsula-neutra.webp', alt: 'Tabla de cápsula neutral con prendas, calzado y accesorios de invierno', caption: 'Neutra' },
      { src: 'assets/img/vestuario/capsula-hombre.webp', alt: 'Cápsula masculina de invierno con abrigo gris, punto, jeans y botas', caption: 'Él' }
    ],
    accessories: [
      { src: 'assets/img/accesorios/accesorios-nieve.webp', alt: 'Mujer con gorro y guantes de punto en un paisaje nevado', caption: 'Gorro y guantes' },
      { src: 'assets/img/accesorios/botas-invierno.webp', alt: 'Botas negras de invierno con forro y suela de agarre', caption: 'Botas' },
      { src: 'assets/img/accesorios/bufanda-guantes-nieve.webp', alt: 'Bufanda de cuadros, guantes negros y calcetines claros sobre madera', caption: 'Bufanda y texturas' },
      { src: 'assets/img/accesorios-beige.webp', alt: 'Conjunto de punto beige: gorro, orejeras, guantes y bufanda', caption: 'Neutros' }
    ],
    photoSpots: [
      { src: 'assets/img/lincoln-memorial-nieve.webp', alt: 'Lincoln Memorial nevado al atardecer', caption: 'Lincoln Memorial' },
      { src: 'assets/img/new-york/escaparate-navideno.webp', alt: 'Mujer con abrigo negro y bufanda de punto camel frente a un escaparate navideño iluminado', caption: 'Escaparates' },
      { src: 'assets/img/new-york/central-park-lago.webp', alt: 'Mujer con abrigo camel y bufanda de cuadros frente al Reflecting Pool, con el Monumento a Washington al fondo', caption: 'Reflecting Pool' },
      { src: 'assets/img/new-york/brooklyn-bridge-nieve.webp', alt: 'Mujer con abrigo y gorro blancos junto a un canal nevado', caption: 'Nieve' }
    ],
    insideSuitcase: [
      { src: 'assets/img/actividades/packing-cubes.webp', alt: 'Cubos organizadores de equipaje dentro de una maleta abierta', caption: 'Cubos organizadores' },
      { src: 'assets/img/organizador-equipaje.webp', alt: 'Objetos esenciales de viaje sobre madera: pasaporte, tarjeta de embarque, móvil, billetera, auriculares y neceser', caption: 'Esenciales' },
      { src: 'assets/img/accesorios/neceser-viaje.webp', alt: 'Neceser de viaje con productos de aseo, cepillo, cortaúñas y maquinilla sobre fondo claro', caption: 'Neceser' },
      { src: 'assets/img/mochila-cabina.webp', alt: 'Mochila de cabina con documentos, tecnología y una muda completa', caption: 'Mochila de cabina' }
    ]
  }
};
