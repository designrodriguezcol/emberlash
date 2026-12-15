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
  subtitulo: "Modelado de personaje 3D",
  tipo: "Presentación académica",
  anio: 2026,

  autor: {
    nombre: "Javigraphero",
    nombreCompleto: "Javier E. Rodriguez (Javigraphero)",
    usuario: "@javigraphero",
    portafolio: "https://javigraphero.com"
  },

  academia: {
    nombre: "Academy by Polygonus",
    web: "https://www.academy.polygon.us/"
  },

  descripcion:
    "Recorrido por el proceso de creación de Emberlash, desde el blocking hasta el render final que se puede girar en 360°.",

  herramientas: ["KeyShot"],

  // Visores 360°. El primero es el de la portada.
  // carpeta: dónde están los fotogramas 0_0 … 0_(cantidad-1)
  // suelo: altura de los pies dentro del fotograma (0 arriba, 1 abajo) para la sombra
  visores: [
    {
      id: "render-final",
      titulo: "Render final",
      descripcion: "Personaje terminado con materiales y texturas.",
      carpeta: "emberlash",
      cantidad: 60,
      inicio: 30,
      ext: "png",
      ancho: 1348,
      alto: 1800,
      suelo: 0.885
    },
    {
      id: "blocking",
      titulo: "Blocking",
      descripcion: "Primeras formas y proporciones del cuerpo.",
      carpeta: "visores/blocking",
      cantidad: 60,
      inicio: 30,
      ext: "webp",
      ancho: 1348,
      alto: 1800,
      suelo: 0.882
    }
  ],

  // Etapas del proceso. "visor" enlaza a un id de la lista de visores.
  // "imagenes": [{ src: "proceso/archivo.png", pie: "Texto opcional" }]
  proceso: [
    { titulo: "Concepto y referencias", estado: "pendiente", descripcion: "", imagenes: [] },
    {
      titulo: "Blocking",
      estado: "listo",
      descripcion: "Definición de las formas principales y las proporciones del cuerpo antes del detalle.",
      imagenes: [],
      visor: "blocking"
    },
    { titulo: "Esculpido", estado: "pendiente", descripcion: "", imagenes: [] },
    { titulo: "Retopología y UVs", estado: "pendiente", descripcion: "", imagenes: [] },
    { titulo: "Texturizado y materiales", estado: "pendiente", descripcion: "", imagenes: [] },
    {
      titulo: "Render final",
      estado: "listo",
      descripcion: "Render en KeyShot publicado como visor 360° de 60 fotogramas.",
      imagenes: [],
      visor: "render-final"
    }
  ]
};
