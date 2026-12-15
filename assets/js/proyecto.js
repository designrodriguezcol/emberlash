/*
  DATOS DE LA PRESENTACIÓN
  ------------------------
  Todo el contenido de la página sale de aquí. Para ir sumando el proceso
  basta con editar este archivo:

  - Nueva imagen en una etapa: súbela a /proceso/ y agrégala en "imagenes".
  - Nuevo visor: sube su carpeta y su .html y agrégalo en "visores".
  - Marca una etapa como lista cambiando estado: "pendiente" -> "listo".
*/

window.PROYECTO = {
  titulo: "Emberlash",
  subtitulo: "Modelado de personaje 3D",
  tipo: "Presentación académica",
  anio: 2026,

  autor: {
    nombre: "Javi Graphero",
    usuario: "@javigraphero",
    portafolio: "https://javigraphero.com"
  },

  academia: {
    nombre: "Academy by Polygonus"
  },

  descripcion:
    "Recorrido por el proceso de creación de Emberlash, desde las primeras etapas de modelado hasta el render final que se puede girar en 360°.",

  herramientas: ["KeyShot"],

  // Visores interactivos. El primero es el que aparece en la portada.
  visores: [
    {
      id: "render-final",
      titulo: "Render final",
      descripcion: "Vista 360° del personaje terminado. Arrastra para girar y usa la rueda para acercar.",
      src: "emberlash.html",
      ancho: 674,
      alto: 900
    }
  ],

  // Etapas del proceso. "visor" enlaza a un id de la lista de visores.
  // "imagenes": [{ src: "proceso/archivo.png", pie: "Texto opcional" }]
  proceso: [
    { titulo: "Concepto y referencias", estado: "pendiente", descripcion: "", imagenes: [] },
    { titulo: "Blockout", estado: "pendiente", descripcion: "", imagenes: [] },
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
