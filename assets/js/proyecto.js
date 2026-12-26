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
      descripcion: "Formas iniciales y proporciones del cuerpo.",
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
      descripcion: "Anatomía idealizada del cuerpo.",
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
      descripcion: "Cabello, arnés, hombreras y accesorios.",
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
      descripcion: "Personaje terminado con materiales e iluminación.",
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
        "Emberlash es un personaje original que combina erotismo, fantasía oscura y violencia. Durante siglos fue esclava de otros demonios, que la sometían a constantes humillaciones. Tras darles muerte escapó del inframundo, y desde entonces combate para liberarse de los vínculos que todavía la atan a él. Su diseño es exhibicionista por intención: la exposición de su cuerpo es una forma de desafío y de poder, con un propósito bélico e infernal.",
        "Cada elemento del diseño responde a esa historia. Las manos de esqueleto que le sujetan los senos pertenecían a sus antiguos captores; quedaron fundidas a su cuerpo tras su muerte y la obligan a cargar de forma permanente con el sometimiento al dolor. Ese dolor, sin embargo, alimenta el fuego de sus marcas, y ella aprendió a convertirlo en fuerza para el combate. El arnés de correas recuerda las ataduras de su cautiverio, ahora transformadas en armadura. Las hombreras con púas, los brazaletes y las botas altas refuerzan su carácter de guerrera.",
        "La estética es estilizada y semirrealista, con un acabado cercano al de una figura de colección: superficies limpias, colores planos y saturados, ausencia de poros e imperfecciones y un brillo uniforme sobre la piel, el látex, el cuero y el metal. Las proporciones se exageraron de forma intencional, más próximas a la ilustración de fantasía y a los videojuegos que a la anatomía real.",
        "El cabello sigue el mismo criterio: está esculpido en mechones gruesos y definidos, de un rojo intenso y con reflejos marcados, peinado hacia atrás y con algunos mechones sueltos sobre el rostro. El rostro es delicado e idealizado, con cejas arqueadas, labios llenos y una expresión serena. Las orejas conservan una forma humana, pero rematan en una punta apenas afilada, un detalle sutil que insinúa su naturaleza demoníaca. Los ojos negros con pupilas rojas y las marcas anaranjadas que descienden desde ellos introducen el contraste demoníaco más evidente.",
        "El tablero de referencias combina fotografía y fantasía. Las fotografías de modelos sirvieron para estudiar la anatomía de un cuerpo voluptuoso y el brillo de la piel aceitada, que luego se trasladó al acabado del render. La lencería de arneses y cadenas definió cómo las correas se ajustan al cuerpo, y una pose con manos sobre el pecho dio origen a las manos de esqueleto. Las guerreras pelirrojas, los demonios de piel roja y los retratos de mirada intensa orientaron el cabello, la expresión y el origen infernal del personaje, mientras que el látex y las botas altas completaron el vestuario."
      ],
      // Video sin controles, silenciado y en bucle
      video: { src: "proceso/referencias.mp4", poster: "proceso/referencias-poster.jpg", ancho: 1920, alto: 804 },
      imagenes: []
    },
    {
      titulo: "Blocking",
      estado: "listo",
      descripcion: "En el blocking se definieron las proporciones principales del cuerpo y la relación entre busto, cintura, caderas y glúteos. Con formas simples se comprobó que la silueta fuera legible a distancia y transmitiera el carácter del personaje antes de pasar al detalle.",
      imagenes: [],
      visor: "blocking"
    },
    {
      titulo: "Esculpido",
      estado: "listo",                   // "pendiente" | "en-progreso" | "listo"
      descripcion: [   // un párrafo por línea
        "El esculpido se desarrolló en dos fases.",
        "Fase 1, el cuerpo: se esculpió la anatomía idealizada completa. El objetivo fue que las proporciones exageradas resultaran creíbles, con volúmenes que transmiten peso, transiciones naturales entre caderas y muslos y una musculatura sutil acorde a una guerrera.",
        "Fase 2, vestuario y accesorios: cabello, arnés, tanga, hombreras y accesorios. Las correas se esculpieron ajustándose a la piel para acentuar la forma del cuerpo, y las manos de esqueleto se integraron sobre los senos como parte de la anatomía del personaje."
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
      descripcion: "El render se realizó en KeyShot, con especial atención al acabado brillante del látex, el cuero y la piel, y a los reflejos del metal. Se publicó como un visor 360° de 120 fotogramas con zoom en alta resolución, que permite examinar el modelo desde cualquier ángulo.",
      imagenes: [],
      visor: "render-final"
    }
  ]
};
