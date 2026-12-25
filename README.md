# Emberlash — Presentación académica

Presentación del personaje 3D **Emberlash**, por **Javigraphero** ([javigraphero.com](https://javigraphero.com)), para **Academy by Polygonus**.

Sitio publicado: https://designrodriguezcol.github.io/emberlash/

## Estructura

```
index.html              Página de la presentación
visor.html              Visor 360° a pantalla completa (visor.html?id=<id>)
emberlash/              Fotogramas del visor KeyShotXR original (PNG)
visores/<nombre>/       Fotogramas de cada etapa (WebP optimizado)
emberlash.html          Visor KeyShotXR original (se conserva como respaldo, con el aviso +18)
assets/js/proyecto.js   TODO el contenido (textos, etapas, visores)
assets/js/visor360.js   Visor 360° propio (fondo transparente, inercia, zoom)
assets/js/app.js        Arma la página a partir de proyecto.js
assets/css/estilos.css  Estilos
assets/logos/           Logos de la academia y de Javigraphero
proceso/                Imágenes del proceso de modelado
```

## Cómo ir sumando contenido

Todo se edita en `assets/js/proyecto.js`.

- **Imágenes del proceso**: súbelas a `proceso/` y agrégalas en la etapa:
  `imagenes: [{ src: "proceso/blockout-01.png", pie: "Primer blockout" }]`
- **Video en una etapa**: `video: { src, poster, ancho, alto }` — se reproduce solo, silenciado, en bucle y sin controles.
- **Descripción de una etapa**: un texto, o una lista de textos para separarla en párrafos: `descripcion: ["Primero…", "Segundo…"]`.
- **Estado de una etapa**: `estado: "pendiente"`, `"en-progreso"` o `"listo"`.
- **Varias fases en una etapa**: `visores: ["esculpido-fase-1", "esculpido-fase-2"]`.
- **Visor de la portada**: `visorPortada: "<id>"`.
- **Herramientas**: cada una con `nombre`, `icono` y `descripcion` (la descripción aparece en la nube).
- **Nuevo visor**: exporta desde KeyShotXR, convierte los fotogramas a WebP (calidad 90, alfa sin pérdida)
  y súbelos a `visores/<nombre>/` como `0_0.webp … 0_59.webp`. Agrégalo en `visores` con su `id`,
  `titulo`, `carpeta`, `cantidad`, `inicio`, `ext`, `ancho` y `alto`. Para enlazarlo desde una etapa usa `visor: "<id>"`.
- **Zoom en alta resolución** (opcional): guarda los mismos fotogramas al doble de tamaño en `visores/<nombre>/alta/`
  y agrega `alta: "visores/<nombre>/alta"` al visor. El giro usa los normales y, al hacer zoom, el visor descarga
  solo el fotograma que se está mirando en alta. Con más de 60 fotogramas, ajusta `velocidadAuto` y `sensibilidad`
  para que el giro mantenga su velocidad (ver el render final). En celulares se cargan todos los fotogramas y cada
  original se suelta apenas tiene su copia del tamaño de la pantalla, para cuidar la memoria del teléfono.
- **AVIF** (opcional): guarda junto a cada `.webp` su versión `.avif` (calidad 80; pesa ~30 % menos con la misma
  calidad) y agrega `avif: true` al visor. Donde el navegador no abre AVIF se usan los `.webp`.
- **Con zoom**, el giro automático se detiene, la versión en alta del ángulo actual se pide enseguida y se descargan
  por adelantado los ángulos vecinos.
