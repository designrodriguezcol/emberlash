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
      descripcion: "Las primeras formas: proporciones exageradas y una silueta de guerra.",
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
      descripcion: "El cuerpo desnudo: senos, pezones, nalgas y vulva esculpidos sin nada encima.",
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
      descripcion: "El arnés, la tanga y las manos de esqueleto estrujándole los senos.",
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
      descripcion: "La guerrera terminada: piel aceitada, látex y cuero bajo la luz.",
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
        "Emberlash es un personaje original donde el erotismo explícito, la fantasía oscura y la violencia se funden en una sola figura. Es una demonio guerrera que durante siglos fue esclava de otros demonios, que solían someterla a toda clase de humillaciones. Un día los mató y escapó del inframundo, y desde entonces combate para romper las cadenas que todavía la atan a él. Su diseño es exhibicionista por convicción: muestra su cuerpo como un estandarte, como una provocación y como una declaración de guerra.",
        "Cada rasgo cuenta su origen. Los ojos negros con pupilas rojas delatan su naturaleza demoníaca, y el cabello rojo y las marcas anaranjadas que le surcan la piel son el fuego del que nació. Las manos de esqueleto que le estrujan los senos desnudos y le aprietan los pezones pertenecían a esos demonios. Aunque ella los mató, sus manos quedaron fundidas a su cuerpo, aferradas a sus senos incluso después de muertos, y la condenan a llevar para siempre la humillación del sometimiento al dolor. Pero Emberlash descubrió que ese dolor constante alimenta el fuego de sus marcas: cuanto más aprietan, más arde. No puede arrancárselas, así que convirtió la humillación en fuerza para pelear. El arnés de correas negras recuerda las ataduras que la sometieron, convertidas ahora en armadura. La tanga, hundida entre los labios de su vulva, le marca el clítoris sin ningún pudor, y las hombreras con púas, los brazaletes y las botas altas terminan de vestirla para la guerra, que no para el recato.",
        "Su estética no busca el realismo. Es una estilización semirrealista con acabado de figura de colección: superficies limpias y pulidas, colores planos y saturados, sin poros ni imperfecciones, y un brillo intenso que recorre por igual la piel, el látex, el cuero y el metal, como si todo su cuerpo estuviera lacado. Las proporciones están idealizadas y exageradas a propósito, más cerca de la ilustración de fantasía y los videojuegos que de un cuerpo real.",
        "El cabello sigue esa misma lógica: en lugar de pelos sueltos, está esculpido en mechones gruesos y definidos, de un rojo encendido y con reflejos casi de caramelo. Lo lleva peinado hacia atrás, con algunos mechones que le caen sobre la frente y la cara, y una melena larga y lacia que le baja por la espalda. Su rostro es delicado e idealizado: piel lisa, cejas arqueadas y marcadas, labios llenos, orejas puntiagudas y una expresión serena y fría. Los ojos de esclerótica negra y pupilas rojas rompen esa belleza con una mirada inequívocamente demoníaca, y las marcas anaranjadas que le bajan desde los ojos como lágrimas de fuego terminan de convertir su cara en pintura de guerra.",
        "Para darle forma reuní un tablero de referencias donde conviven la fotografía erótica y la fantasía. Las fotos de modelos reales me sirvieron para estudiar la anatomía de un cuerpo voluptuoso: el peso de los senos, la curva de las caderas y las nalgas, y el brillo de la piel aceitada que más tarde se volvió el acabado húmedo del render. La lencería de arneses, correas y cadenas dictó cómo las tiras se hunden en la carne, y una pose con unas manos cubriendo los senos dio origen a las manos de esqueleto. Del lado de la fantasía, guerreras pelirrojas armadas con guadañas, demonios de piel roja y rostros de mirada feroz definieron su cabello, su expresión y su linaje infernal. El látex y las botas altas cerraron el vestuario."
      ],
      // Video sin controles, silenciado y en bucle
      video: { src: "proceso/referencias.mp4", poster: "proceso/referencias-poster.jpg", ancho: 1920, alto: 804 },
      imagenes: []
    },
    {
      titulo: "Blocking",
      estado: "listo",
      descripcion: "Antes del detalle, la presencia. En el blocking se establecieron las proporciones que la vuelven inconfundible: senos generosos, cintura mínima, caderas amplias y nalgas rotundas. Con formas simples se comprobó que su silueta se leyera desde lejos como lo que es: una guerrera exhibicionista, hermosa y peligrosa.",
      imagenes: [],
      visor: "blocking"
    },
    {
      titulo: "Esculpido",
      estado: "listo",                   // "pendiente" | "en-progreso" | "listo"
      descripcion: [   // un párrafo por línea
        "El esculpido se trabajó en dos fases.",
        "Fase 1, el cuerpo desnudo: aquí la anatomía idealizada tomó forma sin nada que la cubriera. Senos con peso real y pezones grandes, nalgas firmes que se sostienen solas, caderas que fluyen hacia unos muslos llenos, una vulva cuidadosamente definida y una musculatura sutil que recuerda, en todo momento, que es una guerrera.",
        "Fase 2, lo que la viste y lo que deja al descubierto: cabello, arnés, hombreras y accesorios. Cada correa se esculpió hundiéndose en la piel, marcando las curvas en lugar de ocultarlas. Las manos de esqueleto le estrujan los senos y dejan asomar entre los dedos sus pezones, también estrujados. La tanga se hunde entre los labios de su vulva hasta delatar su clítoris, y las hombreras con púas le devuelven el filo de la guerra."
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
      descripcion: "En el render, hecho en KeyShot, todo cobra vida. El látex y el cuero brillan como recién mojados, el metal corta la luz y su piel desnuda conserva una suavidad aceitada. Se publicó como un visor 360° de 120 fotogramas con zoom en alta resolución, para recorrer su cuerpo expuesto desde cualquier ángulo y tan de cerca como se quiera.",
      imagenes: [],
      visor: "render-final"
    }
  ]
};
