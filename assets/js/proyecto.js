/*
  DATOS DE LA PRESENTACIÓN
  ------------------------
  Todo el contenido de la página sale de aquí. Para ir sumando el proceso
  basta con editar este archivo:

  - Nueva imagen en una etapa: súbela a /proceso/ y agrégala en "imagenes".
  - Nuevo visor: sube sus fotogramas a /visores/<nombre>/ y agrégalo en "visores".
  - Marca una etapa como lista cambiando estado: "pendiente" -> "listo".
*/

window.PROYECTO = {
  titulo: "Emberlash",
  subtitulo: "Pipeline de personaje 3D",
  tipo: "Proyecto final de programa de arte digital para cine y videojuegos",
  anio: 2026,

  autor: {
    nombre: "Javigraphero",
    nombreCompleto: "Javier E. Rodriguez (Javigraphero)",
    usuario: "@javigraphero",
    portafolio: "https://javigraphero.com"
  },

  // Carpeta con los archivos editables del proyecto (botón "Editables" de la portada)
  editables: "https://drive.google.com/drive/folders/1M_1mIf_SETaAotJ4-FYGZhOQlt3PhinZ?usp=sharing",

  academia: {
    nombre: "Academy by Polygonus",
    web: "https://www.academy.polygon.us/",
    grupo: "Arte - LATAM C3"
  },

  descripcion:
    "Recorrido por el pipeline completo de Emberlash: concepto, blocking, esculpido, retopología, texturizado, rigging, animación y render final.",

  // Programas usados. "icono" es la ruta del logo; "descripcion" aparece en la nube.
  herramientas: [
    {
      nombre: "ZBrush",
      icono: "assets/logos/herramientas/zbrush.webp",
      descripcion: "Escultura digital. Permite modelar formas orgánicas como si fuera arcilla y trabajar anatomía y detalle de alta resolución con millones de polígonos."
    },
    {
      nombre: "Maya",
      icono: "assets/logos/herramientas/maya.webp",
      descripcion: "Software de Autodesk para modelado poligonal, retopología, UVs, rigging y animación. Prepara la malla limpia que se usa en producción."
    },
    {
      nombre: "Substance 3D Painter",
      icono: "assets/logos/herramientas/substance-painter.svg",
      descripcion: "Texturizado 3D de Adobe. Se pinta directamente sobre el modelo con materiales PBR, capas y máscaras para lograr color, rugosidad y metal realistas."
    },
    {
      nombre: "KeyShot",
      icono: "assets/logos/herramientas/keyshot.webp",
      descripcion: "Motor de render en tiempo real para materiales, iluminación y cámara. Con él se generó el render final y los fotogramas del visor 360°."
    }
  ],

  // Visor que aparece en la portada
  visorPortada: "render-final",
  // Encuadre de la portada: de los muslos para arriba (píxeles del fotograma de 1348 × 1800)
  portadaRecorte: { x: 0, y: 140, ancho: 1348, alto: 980 },
  // En celular: más cerrado, de los muslos para arriba y sin los brazos, para que el modelo se vea grande
  portadaRecorteMovil: { x: 300, y: 40, ancho: 748, alto: 1080 },

  // Visores 360°, en el orden del proceso.
  // carpeta: dónde están los fotogramas 0_0 … 0_(cantidad-1)
  // miniatura: recorte del fotograma 37 que se muestra en el proceso
  // suelo: altura de los pies dentro del fotograma (0 arriba, 1 abajo) para la sombra
  visores: [
    {
      id: "blocking",
      miniatura: "proceso/miniaturas/blocking-37.webp?v=2",   // fotograma 74 de 120, de la cintura para arriba
      titulo: "Blocking",
      descripcion: "Primeras formas y proporciones idealizadas.",
      carpeta: "visores/blocking",   // 120 fotogramas de 1348 × 1800 para el giro
      alta: "visores/blocking/alta",   // los mismos 120 a 1798 × 2400: solo se descargan al hacer zoom
      cantidad: 120,
      inicio: 60,
      ext: "webp",
      avif: true,
      ktx2: true,   // también en la tarjeta gráfica (visores/<carpeta>/ktx2)
      ancho: 1348,
      alto: 1800,
      velocidadAuto: 0.032,   // con 120 fotogramas, la misma vuelta de ≈ 3,75 s
      sensibilidad: 3,
      suelo: 0.878
    },
    {
      id: "esculpido-fase-1",
      miniatura: "proceso/miniaturas/esculpido-fase-1-37.webp?v=3",   // fotograma 74 de 120, de la cintura para arriba
      titulo: "Esculpido · Fase 1",
      descripcion: "El cuerpo: voluptuoso, firme y creíble.",
      carpeta: "visores/esculpido-fase-1",   // 120 fotogramas de 1348 × 1800 para el giro
      alta: "visores/esculpido-fase-1/alta",   // los mismos 120 a 1798 × 2400: solo se descargan al hacer zoom
      cantidad: 120,
      inicio: 60,
      ext: "webp",
      avif: true,
      ktx2: true,   // también en la tarjeta gráfica (visores/<carpeta>/ktx2)
      ancho: 1348,
      alto: 1800,
      velocidadAuto: 0.032,   // con 120 fotogramas, la misma vuelta de ≈ 3,75 s
      sensibilidad: 3,
      suelo: 0.878
    },
    {
      id: "esculpido-fase-2",
      miniatura: "proceso/miniaturas/esculpido-fase-2-37.webp?v=2",   // fotograma 74 de 120, de la cintura para arriba
      titulo: "Esculpido · Fase 2",
      descripcion: "Arnés, hombreras y manos de esqueleto sobre su piel.",
      carpeta: "visores/esculpido-fase-2",   // 120 fotogramas de 1348 × 1800 para el giro
      alta: "visores/esculpido-fase-2/alta",   // los mismos 120 a 1798 × 2400: solo se descargan al hacer zoom
      cantidad: 120,
      inicio: 60,
      ext: "webp",
      avif: true,
      ktx2: true,   // también en la tarjeta gráfica (visores/<carpeta>/ktx2)
      ancho: 1348,
      alto: 1800,
      velocidadAuto: 0.032,   // con 120 fotogramas, la misma vuelta de ≈ 3,75 s
      sensibilidad: 3,
      suelo: 0.878
    },
    {
      id: "render-final",
      miniatura: "proceso/miniaturas/render-final-37.webp",   // fotograma 37, de la cintura para arriba
      titulo: "Render final",
      descripcion: "El personaje terminado, con piel, látex y cuero.",
      carpeta: "visores/render-final",   // 120 fotogramas de 1348 × 1800 para el giro
      alta: "visores/render-final/alta",   // los mismos 120 a 2696 × 3600: solo se descargan al hacer zoom
      cantidad: 120,
      inicio: 60,
      ext: "webp",
      avif: true,   // también están en .avif (más livianos); se usan donde el navegador los abre
      ktx2: true,   // también en la tarjeta gráfica (visores/<carpeta>/ktx2)
      ancho: 1348,
      alto: 1800,
      velocidadAuto: 0.032,   // fotogramas por milisegundo: con 120 fotogramas, la misma vuelta de ≈ 3,75 s
      sensibilidad: 3,        // píxeles de arrastre por fotograma: el mismo giro por arrastre que con 60
      suelo: 0.881
    }
  ],

  // Etapas del proceso. "visor" (o "visores", varios) enlaza a ids de la lista de visores.
  // "imagenes": [{ src: "proceso/archivo.png", pie: "Texto opcional" }]
  // "video": { src, poster, ancho, alto } se reproduce solo, sin controles y en bucle
  proceso: [
    {
      titulo: "Concepto y referencias",
      estado: "listo",
      descripcion: [   // un párrafo por línea
        "Emberlash es un personaje original que mezcla erotismo explícito, fantasía oscura y violencia. Es una demonio que escapó del inframundo y lucha por romper las cadenas que todavía la atan a él, mientras vive entre los humanos siguiendo solo sus propios deseos.",
        "Es una heroína de acción sexualizada, con proporciones idealizadas y ropa reveladora. Sus ojos negros con pupilas rojas muestran su origen demoníaco, y el cabello rojo y las marcas anaranjadas de su piel representan el fuego del que viene. Unas manos de esqueleto rojas, fundidas a su cuerpo, le sujetan los senos exhibiéndolos parcialmente. El arnés de correas negras recuerda las ataduras de las que intenta liberarse. La tanga ceñida le marca la vagina y el clítoris. Las hombreras con púas, los brazaletes y las botas altas le dan una silueta agresiva.",
        "Para construirla reuní un tablero de referencias de fotografía erótica y fantasía. Las fotos de modelos reales sirvieron para estudiar la anatomía de un cuerpo voluptuoso: el peso de los senos, las caderas, los glúteos y el brillo de la piel aceitada, que luego se usó en el acabado del render. La lencería de arneses, correas y cadenas definió cómo las tiras se aprietan contra la piel, y una pose con manos cubriendo los senos dio origen a las manos de esqueleto. De la fantasía tomé guerreras pelirrojas con guadañas, demonios de piel roja y rostros de mirada feroz para su cabello, su expresión y su origen infernal. Los trajes de látex y las botas altas completaron el vestuario."
      ],
      // Video sin controles, silenciado y en bucle
      video: { src: "proceso/referencias.mp4", poster: "proceso/referencias-poster.jpg", ancho: 1920, alto: 804 },
      imagenes: []
    },
    {
      titulo: "Blocking",
      estado: "listo",
      descripcion: "En el blocking se definieron las proporciones del cuerpo: cintura mínima, caderas anchas, pecho grande y glúteos redondos. Con formas simples se comprobó que la silueta fuera sensual y fácil de leer desde lejos, antes de pasar al detalle.",
      imagenes: [],
      visor: "blocking"
    },
    {
      titulo: "Esculpido",
      estado: "listo",                   // "pendiente" | "en-progreso" | "listo"
      descripcion: [   // un párrafo por línea
        "El esculpido se trabajó en dos fases.",
        "Fase 1, el cuerpo: se esculpió la anatomía idealizada. El reto fue que las proporciones exageradas se vieran creíbles: senos con peso real y pezones grandes, glúteos firmes, caderas que pasan con naturalidad a unos muslos gruesos y una musculatura sutil de guerrera.",
        "Fase 2, la ropa y los accesorios: cabello, arnés, hombreras y accesorios. Las correas se esculpieron hundiéndose en la piel para marcar las curvas. Las manos de esqueleto le estrujan los senos y dejan ver entre los dedos sus pezones, también estrujados. La tanga se hunde en la entrepierna hasta marcar su sexo. Las hombreras con púas le dan el toque agresivo."
      ],
      imagenes: [],
      visores: ["esculpido-fase-1", "esculpido-fase-2"],
      comparar: true                     // persiana diagonal entre la fase 1 y la fase 2
    },
    { titulo: "Retopología y UVs", estado: "pendiente", descripcion: "", imagenes: [] },
    { titulo: "Texturizado y materiales", estado: "pendiente", descripcion: "", imagenes: [] },
    { titulo: "Rigging", estado: "pendiente", descripcion: "", imagenes: [] },
    { titulo: "Animación", estado: "pendiente", descripcion: "", imagenes: [] },
    {
      titulo: "Render final",
      estado: "listo",
      descripcion: "El render se hizo en KeyShot. El látex y el cuero tienen un acabado húmedo, el metal refleja la luz y la piel se ve suave. Se publicó como un visor 360° de 120 fotogramas con zoom en alta resolución, para ver cada curva y cada detalle desde cualquier ángulo.",
      imagenes: [],
      visor: "render-final"
    }
  ]
};
