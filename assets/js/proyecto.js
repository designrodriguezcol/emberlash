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
      descripcion: "Las primeras formas: proporciones idealizadas y una silueta que ya seduce.",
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
      descripcion: "El cuerpo: anatomía voluptuosa, firme y creíble.",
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
      descripcion: "El arnés, las hombreras y las manos de esqueleto ciñéndose a su piel.",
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
      descripcion: "Emberlash terminada: piel, látex y cuero bajo la luz.",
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
        "Emberlash es un personaje completamente original donde se cruzan el erotismo, la fantasía oscura y la violencia. Su nombre une dos ideas: ember, la brasa que nunca termina de apagarse, y lash, el latigazo rápido y certero. Así es ella: una demonio que escapó del inframundo y lucha por romper las cadenas que todavía la atan a él, mientras descubre, entre los humanos, el placer de decidir por sí misma.",
        "Fue concebida como una heroína de acción tan seductora como letal, para quien la sensualidad es un arma más. Sus ojos negros con pupilas rojas delatan su origen demoníaco, y el cabello rojo y las marcas anaranjadas que recorren su piel evocan el fuego del que viene. Unas manos de esqueleto rojas, fundidas a su cuerpo, le sujetan los senos exhibiéndolos parcialmente. El arnés de correas negras, ceñido a cada curva, recuerda las ataduras de las que intenta liberarse, convertidas ahora en armadura y en provocación. Abajo, una tanga ceñida le marca la vagina y el clítoris sin ningún pudor. Las hombreras con púas, los brazaletes y las botas altas completan una silueta que intimida y atrae a la vez.",
        "Para construirla reuní un tablero de referencias que mezcla fotografía y fantasía. Las fotos de modelos reales sirvieron para estudiar la anatomía de un cuerpo voluptuoso: el peso de los senos, la curva de las caderas y los glúteos, y el brillo de una piel aceitada que después se tradujo en el acabado húmedo del render. La lencería de arneses y correas, con cadenas incluidas, inspiró la forma en que las tiras se ciñen y se hunden en la piel, y una pose con unas manos cubriendo los senos dio origen a las manos de esqueleto. Del lado de la fantasía, guerreras pelirrojas armadas con guadañas, demonios de piel roja e ilustraciones de rostros de mirada feroz definieron su cabello, su expresión y su origen infernal, mientras que los trajes de látex y las botas altas completaron su vestuario.",
        "Cada elemento cuenta quién es antes de que diga una palabra: alguien que nació entre llamas, que sabe exactamente el efecto que causa y que pelea solo por sus propios deseos."
      ],
      // Video sin controles, silenciado y en bucle
      video: { src: "proceso/referencias.mp4", poster: "proceso/referencias-poster.jpg", ancho: 1920, alto: 804 },
      imagenes: []
    },
    {
      titulo: "Blocking",
      estado: "listo",
      descripcion: "Antes del detalle, la actitud. En el blocking se definieron las proporciones que la hacen inconfundible: el contraste entre una cintura mínima y unas caderas amplias, el volumen generoso del pecho y la curva marcada de los glúteos. Con formas simples se buscó que la silueta se leyera sensual y poderosa incluso de lejos y en sombra, porque si la figura no seduce en el blocking, ningún detalle lo arregla después.",
      imagenes: [],
      visor: "blocking"
    },
    {
      titulo: "Esculpido",
      estado: "listo",                   // "pendiente" | "en-progreso" | "listo"
      descripcion: [   // un párrafo por línea
        "El esculpido se trabajó en dos fases.",
        "Fase 1, el cuerpo: aquí la anatomía idealizada tomó forma. El reto fue que esas proporciones exageradas siguieran siendo creíbles: senos con peso real, glúteos firmes que se sostienen solos, caderas que fluyen hacia los muslos y una musculatura sutil que recuerda que es una guerrera y no solo un cuerpo para mirar.",
        "Fase 2, lo que la viste y lo que deja ver: cabello, arnés, hombreras y accesorios. Cada correa se esculpió para ceñirse a la piel y hundirse apenas en ella, marcando las curvas en lugar de cubrirlas. Las manos de esqueleto se fundieron sobre sus senos, dejando asomar sus pezones entre los dedos; la tanga se esculpió hundiéndose en su entrepierna hasta marcar su sexo, y las hombreras con púas le dieron el filo agresivo que equilibra tanta sensualidad."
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
      descripcion: "El render, hecho en KeyShot, es donde todo cobra vida. El látex y el cuero brillan húmedos, el metal corta la luz y la piel conserva la suavidad que invita a recorrerla con la mirada. Se publicó como un visor 360° de 120 fotogramas con zoom en alta resolución, para que cada curva y cada detalle puedan observarse desde cualquier ángulo y tan de cerca como se quiera.",
      imagenes: [],
      visor: "render-final"
    }
  ]
};
