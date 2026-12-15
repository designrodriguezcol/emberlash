# Emberlash — Presentación académica

Presentación del personaje 3D **Emberlash**, por **Javi Graphero** ([javigraphero.com](https://javigraphero.com)), para **Academy by Polygonus**.

Sitio publicado: https://designrodriguezcol.github.io/emberlash/

## Estructura

```
index.html              Página de la presentación
visor.html              Visor 360° a pantalla completa (visor.html?id=<id>)
emberlash/              Fotogramas del render final (PNG)
visores/<nombre>/       Fotogramas de cada etapa (WebP optimizado)
emberlash.html          Visor KeyShotXR original (se conserva como respaldo)
assets/js/proyecto.js   TODO el contenido (textos, etapas, visores)
assets/js/visor360.js   Visor 360° propio (fondo transparente, inercia, zoom)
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
- **Nuevo visor**: exporta desde KeyShotXR, convierte los fotogramas a WebP (calidad 90, alfa sin pérdida)
  y súbelos a `visores/<nombre>/` como `0_0.webp … 0_59.webp`. Agrégalo en `visores` con su `id`,
  `titulo`, `carpeta`, `cantidad`, `inicio`, `ext`, `ancho` y `alto`. Para enlazarlo desde una etapa usa `visor: "<id>"`.
