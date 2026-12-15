# Emberlash — Presentación académica

Presentación del personaje 3D **Emberlash**, por **Javi Graphero** ([javigraphero.com](https://javigraphero.com)), para **Academy by Polygonus**.

Sitio publicado: https://designrodriguezcol.github.io/emberlash/

## Estructura

```
index.html              Página de la presentación
emberlash.html          Visor KeyShotXR del render final
emberlash/              Fotogramas y scripts de ese visor
assets/js/proyecto.js   TODO el contenido (textos, etapas, visores)
assets/js/app.js        Arma la página a partir de proyecto.js
assets/css/estilos.css  Estilos
assets/logos/           Logos de la academia y de Javi Graphero
proceso/                Imágenes del proceso de modelado
```

## Cómo ir sumando contenido

Todo se edita en `assets/js/proyecto.js`.

- **Imágenes del proceso**: súbelas a `proceso/` y agrégalas en la etapa:
  `imagenes: [{ src: "proceso/blockout-01.png", pie: "Primer blockout" }]`
- **Marcar una etapa como lista**: `estado: "listo"`.
- **Nuevo visor KeyShotXR**: copia su carpeta y su `.html` a la raíz y agrégalo en `visores`
  con su `id`, `titulo`, `src`, `ancho` y `alto`. Para enlazarlo desde una etapa usa `visor: "<id>"`.
