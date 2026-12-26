/*
  PORTADA POR SECCIONES
  ---------------------
  El render final gira solo y sin parar (a la velocidad del visor publicado) y se puede arrastrar con
  el mouse o el dedo para girarlo. Al hacer scroll, la portada pasa de una sección a la siguiente:
  la cámara viaja suave al encuadre de cada zona mientras el modelo sigue girando.
  Todo se arma desde CONFIG (sirve de plantilla para otros proyectos).
*/
(function () {
  const seccion = document.querySelector(".ps");
  if (!seccion) return;

  const CONFIG = {
    // Secuencia de fotogramas exportada desde KeyShotXR (0_0 … 0_(cantidad-1))
    fotogramas: {
      cantidad: 120,
      normal: "visores/render-final/",       // 1348 × 1800: planos generales
      alta: "visores/render-final/alta/",    // 2696 × 3600: planos cercanos (se cargan aparte)
      ext: "webp",
      ancho: 1348, alto: 1800,   // tamaño de referencia (el de la carpeta normal)
      suelo: 0.881,              // altura de los pies (0 arriba, 1 abajo) para la sombra
      escalaAlta: 2,             // cuántas veces más grandes son los de la carpeta alta
      ampliacionMax: 1           // zoom máximo: 1 = nunca se amplía un píxel del fotograma en alta (no se pixela)
    },
    // Celular: el modelo no gira solo; gira con el scroll (y se puede arrastrar). La cámara pasa de una
    // sección a otra conforme se baja. Al detenerse, el fotograma se redibuja nítido desde el de alta.
    celular: {
      // fotograma que se ve en cada sección (pueden pasar de 120 para seguir girando en el mismo sentido):
      // portada y rostro de frente a tres cuartos, hombros y cadera de espalda, torso de frente
      fotogramas: [70, 190, 230, 300, 370],
      giroQuieto: 6,         // fotogramas que gira dentro del tramo quieto de cada sección
      sostener: 0.06,        // tramo de scroll (0 a 1) en que la cámara se queda quieta en cada sección
      ampliacionMax: 1.25,   // zoom máximo respecto a la resolución de los fotogramas en alta
      viaje: "visores/render-final/movil/viaje/"   // fotogramas livianos de respaldo mientras se mueve rápido
    },
    // Giro continuo: la misma velocidad del visor publicado (fotogramas por milisegundo: una vuelta ≈ 3,75 s)
    giro: { inicio: 70, velocidad: 0.032, sensibilidad: 3 /* píxeles de arrastre por fotograma */ },
    // Ancho máximo de la composición: en pantallas más anchas, textos y modelo se quedan dentro de 1920 px
    anchoMax: 1920,
    // Ondas de fondo: una cinta de puntos que ondula y se tuerce despacio detrás del modelo (muy tenue)
    ondas: { columnas: 110, filas: 26, opacidad: 0.3, velocidad: 0.00022, polvo: 28 },
    // Tiempo que tarda la cámara en llegar al encuadre de la siguiente sección (milisegundos, aprox.)
    viaje: 700,
    // Secciones, en orden. cx, cy: punto del fotograma que queda en el centro (píxeles de 1348 × 1800);
    // vh: alto visible; x: dónde queda el modelo en pantallas anchas (0,6 = a la derecha, texto a la
    // izquierda; 0,4 = al revés). La primera es la portada (con sus textos y botones).
    secciones: [
      { cx: 673, cy: 630, vh: 980, x: 0.64 },   // portada: de los muslos a la cabeza
      { cx: 680, cy: 345, vh: 330, x: 0.60, /* rostro */ titulo: "Emberlash", texto: "Emberlash es una guerrera de fantasía oscura forjada en fuego y cuero. Su nombre lo resume: ember, la brasa que arde sin apagarse, y lash, el latigazo rápido y preciso. Es un personaje pensado para imponerse desde el primer vistazo.", lado: "izq" },
      { cx: 673, cy: 455, vh: 560, x: 0.40, /* hombros */ titulo: "Fuego", texto: "Su paleta nace del fuego. El negro brillante hace de carbón, y el rojo intenso de su cabello y las marcas naranjas de su piel son las llamas que aún viven en ella. Cada color está puesto para que la mirada recorra el cuerpo como una chispa.", lado: "der" },
      { cx: 673, cy: 650, vh: 580, x: 0.60, /* torso y abdomen */ titulo: "Materiales", texto: "El contraste de materiales define su presencia. El látex y el cuero negro brillan con un acabado húmedo, el metal de las hombreras aporta filo y peso, y la piel mate equilibra el conjunto. El arnés funciona a la vez como vestuario y como dibujo, guiando la mirada por su silueta.", lado: "izq" },
      { cx: 670, cy: 930, vh: 720, x: 0.40, /* cintura, glúteos y muslos */ titulo: "Silueta", texto: "El resultado es una figura tan elegante como peligrosa. Sus proporciones estilizadas, las hombreras con picos y las medias de látex con gemas rojas construyen una actitud segura y dominante: la de alguien que no necesita pedir permiso para ocupar el espacio.", lado: "der" }
    ]
  };

  // ---------- Utilidades ----------
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const F = CONFIG.fotogramas, N = F.cantidad, S = CONFIG.secciones;
  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Estructura: un tramo de scroll por sección, con imán al inicio de cada una ----------
  seccion.style.height = S.length * 100 + "vh";
  S.forEach((s, i) => {
    const m = document.createElement("div");
    m.className = "ps__paso"; m.style.top = i * 100 + "vh";
    seccion.append(m);
  });
  $("ps-capitulos").innerHTML = S.map((s, i) => i === 0 ? "" : `<div class="ps__cap ps__cap--${s.lado === "der" ? "der" : "izq"}" data-i="${i}"><h2></h2><p></p></div>`).join("");
  const caps = [...seccion.querySelectorAll(".ps__cap")];
  caps.forEach((el) => { const s = S[+el.dataset.i]; el.querySelector("h2").textContent = s.titulo; el.querySelector("p").textContent = s.texto; });
  const intro = $("ps-intro");

  // ---------- Carga de fotogramas ----------
  const normal = new Array(N), listo = new Array(N).fill(false);
  const altaBlob = new Array(N), altaPedida = new Array(N).fill(false);
  // Copias por sección: la portada, la sección actual y sus vecinas; las demás se sueltan para cuidar la memoria
  const juegos = new Map();   // sección → { clave, bmps, rect, listos }
  let dirUltima = 1, enCurso = 0;
  // Copias livianas del fotograma completo para el viaje de la cámara entre secciones
  const viaje = { clave: "", bmps: new Array(N), listos: 0, cola: [], escala: 1 };
  const tactil = matchMedia("(pointer: coarse)").matches;
  const idx = (f) => ((Math.round(f) % N) + N) % N;
  let cargados = 0, actual = 0;
  // La pantalla de carga (app.js) espera: los fotogramas normales, los de alta (comprimidos) y las copias
  // de la portada y la primera sección ya preparadas
  let altaListas = 0;
  window.PORTADA_SCROLL = { fotograma: () => actual, listos: () => (juegos.get(paso) || { listos: 0 }).listos, progreso: () => {
    // en celular basta con la portada y el viaje; la primera sección se prepara apenas se entra
    const secs = tactil ? [0] : [0, 1];
    const c = (secs.reduce((a, k) => a + ((juegos.get(k) || { listos: 0 }).listos / N), 0) + viaje.listos / N) / (secs.length + 1);
    if (tactil) return (movilListos / (N * 2)) * 0.8 + (viaje.listos / N) * 0.2;
    return (cargados / N) * 0.3 + (altaListas / N) * 0.3 + c * 0.4;
  } };
  (function cargarNormales() {
    if (tactil) return;   // en celular los fotogramas se descargan comprimidos y se decodifican a pedido (ver iniciarCelular)
    const orden = []; for (let d = 0; d < N; d++) orden.push(idx(CONFIG.giro.inicio + d));
    let enCurso = 0, pos = 0;
    const terminado = () => {
      enCurso--; cargados++; siguiente();

    };
    const siguiente = () => {
      while (enCurso < 6 && pos < orden.length) {
        const i = orden[pos++]; enCurso++;
        if (tactil) {   // en celular: el archivo comprimido; se decodifica recortado y pequeño al hacer las copias
          fetch(F.normal + "0_" + i + "." + F.ext).then((r) => r.ok ? r.blob() : null)
            .then((b) => { if (b) { normal[i] = b; listo[i] = true; } }).catch(() => {}).finally(terminado);
          continue;
        }
        const im = new Image(); im.decoding = "async";
        im.onload = () => { (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => { normal[i] = im; listo[i] = true; terminado(); }); };
        im.onerror = terminado;
        im.src = F.normal + "0_" + i + "." + F.ext;
      }
    };
    siguiente();
    if (!tactil) { let k = 0; const mas = () => { if (k < N) pedirAlta(idx(CONFIG.giro.inicio + k++)).then(mas); }; mas(); mas(); mas(); }
  })();
  // Archivo comprimido de cualquier fotograma, una sola descarga por dirección
  const archivos = new Map();
  const archivo = (url) => { if (!archivos.has(url)) archivos.set(url, fetch(url).then((r) => r.ok ? r.blob() : null).catch(() => null)); return archivos.get(url); };
  // Fotogramas en alta: se descargan comprimidos (livianos) una vez llegan los normales
  function pedirAlta(i) {
    if (altaPedida[i]) return Promise.resolve(altaBlob[i]); altaPedida[i] = true;
    return fetch(F.alta + "0_" + i + "." + F.ext).then((r) => r.ok ? r.blob() : null).then((b) => { altaListas++; return (altaBlob[i] = b); }).catch(() => { altaListas++; return null; });
  }

  // ---------- Medidas ----------
  const lienzo = $("ps-lienzo"), ctx = lienzo.getContext("2d"), fijo = seccion.querySelector(".ps__fijo");
  let W = 0, H = 0, dpr = 0, arriba = 0, pintado = -1;
  function medir() {
    const nDpr = Math.min(devicePixelRatio || 1, tactil ? 3 : 2);   // en celular, la densidad real de la pantalla
    const nW = fijo.clientWidth, nH = fijo.clientHeight;
    const nArriba = document.querySelector(".barra")?.offsetHeight || 0;   // la barra fija tapa la parte de arriba
    // En el celular, la barra de direcciones aparece y se esconde al hacer scroll y eso dispara "resize"
    // aunque la portada no cambie de tamaño: solo se rehace todo si el tamaño cambió de verdad.
    if (nDpr === dpr && nW === W && nH === H && nArriba === arriba) return;
    dpr = nDpr; W = nW; H = nH; arriba = nArriba;
    lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr); pintado = -1;
    juegos.forEach((j) => j.bmps.forEach((b) => b && b.close && b.close())); juegos.clear();   // al cambiar el tamaño se rehacen
    viaje.bmps.forEach((b) => b && b.close && b.close()); viaje.bmps = new Array(N); viaje.listos = 0; viaje.clave = "";
  }
  addEventListener("resize", medir); medir();
  const ancho = () => !(W <= 900 || W / H < 1.1);

  // ---------- Giro: automático, con arrastre e inercia ----------
  let angulo = CONFIG.giro.inicio, vel = 0, arrastrando = false, ultimoX = 0, ultimoT = 0, soltado = -1e9;
  const pista = $("ps-pista");
  lienzo.addEventListener("pointerdown", (e) => {
    if (pista) pista.classList.add("ps__pista--oculta");   // como en el visor publicado: tras el primer arrastre se oculta
    arrastrando = true; ultimoX = e.clientX; ultimoT = performance.now(); vel = 0;
    lienzo.setPointerCapture(e.pointerId); lienzo.classList.add("ps__lienzo--arrastrando");
  });
  lienzo.addEventListener("pointermove", (e) => {
    if (!arrastrando) return;
    const ahora = performance.now(), dx = e.clientX - ultimoX;
    const df = -dx / CONFIG.giro.sensibilidad;   // arrastrar a la derecha gira igual que el visor publicado
    angulo += df;
    vel = df / Math.max(8, ahora - ultimoT);
    ultimoX = e.clientX; ultimoT = ahora;
  });
  const soltar = () => { if (!arrastrando) return; arrastrando = false; soltado = performance.now(); lienzo.classList.remove("ps__lienzo--arrastrando"); };
  lienzo.addEventListener("pointerup", soltar);
  lienzo.addEventListener("pointercancel", soltar);

  // ---------- Sección actual según el scroll ----------
  const seccionActual = () => {
    const r = seccion.getBoundingClientRect();
    return clamp(Math.round(-r.top / H), 0, S.length - 1);
  };
  // la cámara viaja suave hacia el encuadre de la sección actual
  const cam = { cx: S[0].cx, cy: S[0].cy, lv: Math.log(S[0].vh), x: S[0].x };
  let paso = seccionActual(), pasoMostrado = -1;
  Object.assign(cam, { cx: S[paso].cx, cy: S[paso].cy, lv: Math.log(S[paso].vh), x: S[paso].x });

  function textos(i) {
    intro.classList.toggle("ps--visible", i === 0);
    if (pista) pista.classList.toggle("ps--visible", i === 0);
    caps.forEach((el) => el.classList.toggle("ps--visible", +el.dataset.i === i));
    const lado = i > 0 ? S[i].lado : null;
    $("ps-velo-izq").classList.toggle("ps--visible", lado === "izq");
    $("ps-velo-der").classList.toggle("ps--visible", lado === "der");
  }

  function cercano(i) {   // si el fotograma aún no llega, el más próximo que ya esté
    if (listo[i]) return i;
    for (let d = 1; d < N; d++) { if (listo[(i + d) % N]) return (i + d) % N; if (listo[(i - d + N) % N]) return (i - d + N) % N; }
    return -1;
  }
  // Geometría de un encuadre: escala (px de pantalla por px del fotograma normal) y posición
  function geometria(c) {
    const vh = Math.exp(c.lv), Hu = H - arriba;
    // zoom máximo: nunca más allá de la resolución real de los fotogramas en alta (en celular, con un poco
    // de margen, porque la pantalla es muy densa)
    const escMax = F.escalaAlta * (tactil ? CONFIG.celular.ampliacionMax : F.ampliacionMax) / dpr;
    const esc = Math.min(Hu / vh, W / (vh * 0.75), escMax);
    const ax = ancho() ? c.x : 0.5, ay = ancho() ? 0.5 : 0.42;
    const caja = Math.min(W, CONFIG.anchoMax), px = (W - caja) / 2 + caja * ax;   // posición del modelo dentro de la caja
    // si el plano se abre (pantalla angosta o límite de zoom), lo que sobra se agrega hacia abajo
    const visible = Hu / esc, cercania = clamp((1500 - vh) / 700, 0, 1);
    const cy = c.cy + (c.cy - vh / 2 + visible * ay - c.cy) * cercania;
    return { esc, px, ox: px - c.cx * esc, oy: arriba + Hu * ay - cy * esc };
  }

  // ---------- Copias: los 120 fotogramas recortados y escalados al tamaño exacto de la pantalla ----------
  // Se preparan para el encuadre de la sección actual (desde el fotograma en alta si hace falta), así el
  // giro solo dibuja imágenes pequeñas ya listas: sin decodificar ni subir imágenes enormes en cada cuadro.
  function juego(sec) {
    const s = S[sec], g = geometria({ cx: s.cx, cy: s.cy, lv: Math.log(s.vh), x: s.x });
    const clave = [W, H, dpr].join("|");
    let j = juegos.get(sec);
    if (j && j.clave === clave) return j;
    // parte del fotograma que se ve en pantalla (px del fotograma normal), con un margen
    const m = 8 / g.esc;
    const x0 = clamp(-g.ox / g.esc - m, 0, F.ancho), y0 = clamp(-g.oy / g.esc - m, 0, F.alto);
    const x1 = clamp((W - g.ox) / g.esc + m, 0, F.ancho), y1 = clamp((H - g.oy) / g.esc + m, 0, F.alto);
    const escala = g.esc * dpr;
    j = { sec, clave, bmps: new Array(N), listos: 0, cola: [], alta: escala > 1.05,
          rect: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 },
          ancho: Math.max(1, Math.round((x1 - x0) * escala)), alto: Math.max(1, Math.round((y1 - y0) * escala)) };
    for (let d = 0; d < N; d++) j.cola.push(idx(angulo + d));
    juegos.set(sec, j);
    return j;
  }
  function soltarJuego(sec) { const j = juegos.get(sec); if (!j) return; j.bmps.forEach((b) => b && b.close && b.close()); juegos.delete(sec); }
  // decide qué juegos deben existir y avanza su preparación (primero la sección actual)
  // ---------- Celular: descarga de los fotogramas normales y los livianos de respaldo ----------
  let movilListos = 0;
  if (tactil) {
    const cola = [];
    for (let d = 0; d < N; d++) { const i = idx(CONFIG.giro.inicio + d); cola.push(CONFIG.celular.viaje + "0_" + i + "." + F.ext, F.normal + "0_" + i + "." + F.ext); }
    let activos = 0;
    const sigue = () => {
      while (activos < 6 && cola.length) { activos++; archivo(cola.shift()).finally(() => { activos--; movilListos++; sigue(); }); }
    };
    sigue();
  }
  function prepararCopias(sec) {
    // en computador: la portada siempre lista, más la actual y sus vecinas; en celular solo la actual y la
    // siguiente en la dirección del scroll, para cuidar la memoria del teléfono
    const quiero = [sec];
    const vecinas = tactil ? [sec + dirUltima] : [sec + dirUltima, sec - dirUltima];
    vecinas.forEach((v) => { if (v >= 0 && v < S.length && !quiero.includes(v)) quiero.push(v); });
    if (!tactil && !quiero.includes(0)) quiero.push(0);
    [...juegos.keys()].forEach((k) => { if (!quiero.includes(k)) soltarJuego(k); });
    const lista = quiero.map(juego);
    // juego del viaje: el fotograma completo, liviano (en celular, más pequeño todavía)
    {
      const clave = [W, H, dpr].join("|");
      if (viaje.clave !== clave) {
        viaje.clave = clave; viaje.listos = 0; viaje.bmps = new Array(N);
        viaje.escala = tactil ? clamp((H - arriba) / 2400, 0.28, 0.4) : clamp((H - arriba) * dpr / 1100, 0.5, 1);
        viaje.cola = []; for (let d = 0; d < N; d++) viaje.cola.push(idx(angulo + d));
      }
      // va después de la sección actual y antes de las vecinas
      if (lista[0].cola.length === 0 && viaje.cola.length) lista.splice(1, 0, viaje);
    }
    while (enCurso < (tactil ? 2 : 3)) {   // en celular, menos decodificaciones a la vez
      const j = lista.find((x) => x.cola.length);
      if (!j) break;
      if (j === viaje) {
        const i = viaje.cola.shift(); enCurso++;
        const clave = viaje.clave, e = viaje.escala;
        (listo[i] ? createImageBitmap(normal[i], { resizeWidth: Math.round(F.ancho * e), resizeHeight: Math.round(F.alto * e), resizeQuality: "high" }) : Promise.resolve(null))
          .then((bmp) => {
            if (!bmp) { viaje.cola.push(i); return; }
            if (viaje.clave === clave) { viaje.bmps[i] = bmp; viaje.listos++; } else bmp.close && bmp.close();
          })
          .catch(() => {})
          .finally(() => { enCurso--; });
        continue;
      }
      const i = j.cola.shift(), f = j.alta ? F.escalaAlta : 1, r = j.rect; enCurso++;
      const fuente = j.alta ? pedirAlta(i) : Promise.resolve(listo[i] ? normal[i] : null);
      fuente.then((src) => src ? createImageBitmap(src, r.x * f, r.y * f, r.w * f, r.h * f, { resizeWidth: j.ancho, resizeHeight: j.alto, resizeQuality: "high" }) : null)
        .then((bmp) => {
          if (!bmp) { j.cola.push(i); return; }
          if (juegos.get(j.sec) === j) { j.bmps[i] = bmp; j.listos++; } else bmp.close && bmp.close();
        })
        .catch(() => {})
        .finally(() => { enCurso--; });
    }
  }

  // Ondas de fondo: una malla de puntos con forma de cinta que ondula y se tuerce en 3D (proyección en
  // perspectiva); los puntos más lejanos se ven más pequeños y tenues. Más unas motas de polvo flotando.
  const polvo = Array.from({ length: CONFIG.ondas.polvo }, (_, i) => ({ x: Math.random(), y: Math.random(), v: 0.3 + Math.random() * 0.7, f: Math.random() * 6.28 }));
  function ondas(t, c = ctx) {
    const O = CONFIG.ondas, tt = reducido ? 0 : t * O.velocidad;
    const cols = tactil ? Math.round(O.columnas * 0.4) : O.columnas, filas = tactil ? Math.round(O.filas * 0.45) : O.filas;
    const ancho = H * 0.24, prof = H * 1.4;
    c.save();
    c.fillStyle = "rgb(225, 225, 235)";
    for (let i = 0; i <= cols; i++) {
      const u = i / cols, x0 = -W * 0.05 + u * W * 1.1;
      // eje de la cinta: dos ondas superpuestas que avanzan en sentidos distintos
      const yc = H * 0.56 + Math.sin(u * 6.9 + tt * 1.0) * H * 0.11 + Math.sin(u * 3.1 - tt * 0.6 + 1.2) * H * 0.06;
      const giro = u * 5.2 + tt * 0.8;            // la cinta se tuerce a lo largo de su recorrido
      const cg = Math.cos(giro), sg = Math.sin(giro);
      const borde = Math.min(1, u * 6, (1 - u) * 6);   // se desvanece hacia los lados de la pantalla
      for (let j = 0; j < filas; j++) {
        const v = j / (filas - 1) - 0.5;
        const dy = v * ancho * cg, dz = v * ancho * sg;
        const p = prof / (prof + dz * 2.2);         // perspectiva
        const y = H * 0.5 + (yc - H * 0.5 + dy) * p, x = W * 0.5 + (x0 - W * 0.5) * (0.92 + 0.08 * p);
        const cerca = 0.5 - dz / ancho;             // 1 = adelante, 0 = atrás
        const a = O.opacidad * borde * (0.25 + 0.75 * cerca) * (0.6 + 0.4 * Math.abs(cg));
        if (a < 0.004) continue;
        const r = (0.6 + 0.7 * cerca) * p;
        c.globalAlpha = a;
        c.fillRect(x - r / 2, y - r / 2, r, r);
      }
    }
    // motas de polvo que flotan muy despacio (en celular se omiten)
    if (!tactil) for (const m of polvo) {
      const x = ((m.x + tt * 0.02 * m.v) % 1) * W, y = (m.y + Math.sin(tt * m.v + m.f) * 0.01) * H;
      c.globalAlpha = O.opacidad * 0.5 * (0.5 + 0.5 * Math.sin(tt * 2 * m.v + m.f));
      c.fillRect(x, y, 1.4, 1.4);
    }
    c.restore();
  }
  // Fondo (color y brillo gris al 75 % de luminosidad): se dibuja una vez en un lienzo aparte y se reutiliza
  const capaFondo = document.createElement("canvas"), cf = capaFondo.getContext("2d");
  let claveFondo = "";
  function fondo(px, c = ctx) {
    const clave = [W, H, dpr, Math.round(px / 4)].join("|");
    if (clave !== claveFondo) {
      claveFondo = clave;
      capaFondo.width = Math.round(W * dpr); capaFondo.height = Math.round(H * dpr);
      cf.setTransform(dpr, 0, 0, dpr, 0, 0);
      cf.fillStyle = "#07070b"; cf.fillRect(0, 0, W, H);
      const gr = cf.createRadialGradient(px, H * 0.55, 0, px, H * 0.55, Math.max(Math.min(W, CONFIG.anchoMax), H) * 0.55);
      gr.addColorStop(0, "hsla(0, 0%, 75%, 0.20)"); gr.addColorStop(1, "hsla(0, 0%, 75%, 0)");
      cf.fillStyle = gr; cf.fillRect(0, 0, W, H);
    }
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(capaFondo, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function pintar(asentada) {
    const g = geometria(cam), esc = g.esc;
    if (pista) pista.style.left = g.px + "px";   // centrado bajo el modelo
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fondo(g.px);
    ondas(performance.now());
    const sx = g.ox + F.ancho / 2 * esc, sy = g.oy + F.suelo * F.alto * esc;
    ctx.save(); ctx.translate(sx, sy); ctx.scale(1, 0.16);
    const gs = ctx.createRadialGradient(0, 0, 0, 0, 0, 260 * esc);
    gs.addColorStop(0, "rgba(0,0,0,0.65)"); gs.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gs; ctx.beginPath(); ctx.arc(0, 0, 260 * esc, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    actual = idx(angulo);
    // las copias de una sección se usan solo cuando están las 120: mezclar nítidas y livianas se ve a saltos
    const j = juegos.get(paso), copia = asentada && j && j.listos >= N && j.bmps[actual], r = j && j.rect;
    if (copia) {   // encuadre quieto: la copia lista, píxel por píxel
      ctx.drawImage(copia, g.ox + r.x * esc, g.oy + r.y * esc, r.w * esc, r.h * esc);
      return;
    }
    // mientras la cámara viaja: la copia liviana del viaje (o, si no está, el fotograma normal)
    const liviana = viaje.bmps[actual];
    ctx.imageSmoothingQuality = liviana ? "medium" : "high";   // en movimiento no se nota y aliviana el dibujo
    if (liviana) { ctx.drawImage(liviana, g.ox, g.oy, F.ancho * esc, F.alto * esc); return; }
    const k = cercano(actual);
    if (k >= 0 && !tactil) ctx.drawImage(normal[k], g.ox, g.oy, F.ancho * esc, F.alto * esc);
  }

  // ---------- Scroll con inercia en toda la página ----------
  // La rueda ya no salta: mueve un destino y la página se desliza hacia él con un frenado suave.
  // En pantallas táctiles se deja el scroll nativo del teléfono (ya tiene su propia inercia).
  const SUAVE = { frenado: 260 /* ms: más alto = más suave y largo */, factor: 1 };
  const maxScroll = () => document.documentElement.scrollHeight - innerHeight;
  let objetivo = scrollY, posicion = scrollY, animando = false, ultimoPuesto = scrollY;
  const deslizar = (y) => {
    objetivo = clamp(y, 0, maxScroll());
    if (reducido) { scrollTo(0, objetivo); posicion = ultimoPuesto = objetivo; return; }
    if (!animando) { animando = true; posicion = scrollY; antesSuave = performance.now(); requestAnimationFrame(pasoSuave); }
  };
  let antesSuave = 0;
  function pasoSuave(ahora) {
    if (Math.abs(scrollY - ultimoPuesto) > 2) { objetivo = posicion = scrollY; }   // barra, teclado o un enlace movieron la página
    const dt = Math.min(64, ahora - antesSuave); antesSuave = ahora;
    posicion += (objetivo - posicion) * (1 - Math.exp(-dt / (SUAVE.frenado / 3)));
    if (Math.abs(objetivo - posicion) < 0.4) posicion = objetivo;
    scrollTo(0, posicion); ultimoPuesto = scrollY;
    if (posicion !== objetivo) requestAnimationFrame(pasoSuave); else animando = false;
  }
  if (!tactil) document.documentElement.style.scrollBehavior = "auto";   // el deslizamiento lo hace este código
  else document.documentElement.classList.add("con-ps");                 // en celular: imán nativo por secciones

  // Portada: cada gesto lleva a la sección siguiente o anterior
  let bloqueo = 0;
  const inicioPortada = () => seccion.getBoundingClientRect().top + scrollY;
  const irA = (i) => {
    bloqueo = performance.now() + CONFIG.viaje;
    const y = inicioPortada() + i * H;
    if (tactil) scrollTo({ top: y, behavior: reducido ? "auto" : "smooth" }); else deslizar(y);
  };
  const enPortada = () => { const r = seccion.getBoundingClientRect(); return r.top <= 1 && r.bottom >= H - 1; };
  const pasoPortada = (dir, e) => {
    if (!enPortada()) return false;
    dirUltima = dir;
    const destino = seccionActual() + dir;
    if (destino < 0) return false;
    e.preventDefault();
    if (performance.now() < bloqueo) return true;
    if (destino > S.length - 1) {   // después de la última sección, la página sigue con "Sobre el proyecto"
      bloqueo = performance.now() + CONFIG.viaje;
      const y = inicioPortada() + seccion.offsetHeight;
      if (tactil) scrollTo({ top: y, behavior: reducido ? "auto" : "smooth" }); else deslizar(y);
      return true;
    }
    irA(destino);
    return true;
  };
  // ¿la rueda le pertenece a otra cosa? (un panel con su propio scroll, una ventana abierta, el aviso)
  const ruedaAjena = (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return true;
    const raiz = document.documentElement;
    if (raiz.classList.contains("edad-bloqueado") || document.body.classList.contains("cargando")) return true;
    for (let n = e.target; n && n !== document.body && n !== raiz; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.position === "fixed" && n.closest(".modal, .ventana, [role=dialog], .aviso-edad")) return true;
      if (/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight + 1) return true;
    }
    return false;
  };
  addEventListener("wheel", (e) => {
    if (ruedaAjena(e)) return;
    const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
    if (Math.abs(dy) < 1) return;
    if (pasoPortada(Math.sign(dy), e)) return;
    if (tactil) return;
    e.preventDefault();
    let y = (animando ? objetivo : scrollY) + dy * SUAVE.factor;
    // si el destino cae dentro de la portada (subiendo desde la página), se ajusta a la última sección
    const ini = inicioPortada(), fin = ini + seccion.offsetHeight - H;
    if (dy < 0 && y > ini && y < fin + H * 0.9) { y = fin; bloqueo = performance.now() + CONFIG.viaje; dirUltima = -1; }
    deslizar(y);
  }, { passive: false });
  addEventListener("keydown", (e) => {
    if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
    const k = e.key;
    if (k === "PageDown" || k === "ArrowDown" || (k === " " && !e.shiftKey)) pasoPortada(1, e);
    else if (k === "PageUp" || k === "ArrowUp" || (k === " " && e.shiftKey)) pasoPortada(-1, e);
  });
  // enlaces a secciones de la página (#proceso, #visores…): mismo deslizamiento suave
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || tactil || e.defaultPrevented) return;
    const id = a.getAttribute("href").slice(1), destino = id && document.getElementById(id);
    if (!destino) return;
    e.preventDefault();
    const margen = parseFloat(getComputedStyle(destino).scrollMarginTop) || 0;
    deslizar(destino.getBoundingClientRect().top + scrollY - margen);
    history.replaceState(null, "", "#" + id);
  });

  // ---------- Bucle ----------
  let antes = performance.now(), camQuieta = false;
  // Frecuencia de la pantalla: se mide con los últimos cuadros y de ahí sale cada cuántos refrescos
  // cambia el fotograma, lo más cerca posible de la velocidad del visor publicado
  let refresco = 1000 / 60, porFotograma = 2, acumulado = 0;
  const medidas = [];
  function medirRefresco(dt) {
    if (dt < 4 || dt > 40) return;
    medidas.push(dt); if (medidas.length > 40) medidas.shift();
    if (medidas.length < 20) return;
    const orden = [...medidas].sort((a, b) => a - b);
    refresco = orden[orden.length >> 1];
    porFotograma = Math.max(1, Math.round(1 / (CONFIG.giro.velocidad * refresco)));
  }
  function cuadro(ahora) {
    const dt = Math.min(64, ahora - antes); antes = ahora;
    medirRefresco(dt);
    const r = seccion.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) {   // solo trabaja mientras la portada está a la vista
      paso = seccionActual();
      if (paso !== pasoMostrado) { textos(paso); pasoMostrado = paso; }
      // giro: tras soltar, la inercia se apaga y el giro automático vuelve poco a poco.
      // El giro automático avanza un fotograma cada cierto número exacto de refrescos de la pantalla
      // (cada 2 a 60 Hz, cada 4 a 120 Hz…): así todos los fotogramas duran lo mismo y no hay tartamudeo.
      if (!arrastrando) {
        vel *= Math.pow(0.95, dt / 16);
        angulo += vel * dt;
        const vuelta = reducido ? 0 : clamp((ahora - soltado - 400) / 900, 0, 1);
        const refrescos = Math.max(1, Math.round(dt / refresco));   // si se perdió un refresco, se cuenta igual
        acumulado += refrescos * vuelta / porFotograma;
        while (acumulado >= 1) { angulo += 1; acumulado -= 1; }
      }
      // cámara hacia la sección actual; al llegar se fija exacta y se usan las copias de esa sección
      const s = S[paso], k = reducido ? 1 : 1 - Math.exp(-dt / (CONFIG.viaje / 4));
      cam.cx += (s.cx - cam.cx) * k; cam.cy += (s.cy - cam.cy) * k;
      cam.lv += (Math.log(s.vh) - cam.lv) * k; cam.x += (s.x - cam.x) * k;
      const asentadaAntes = camQuieta;
      const asentada = Math.abs(s.cx - cam.cx) < 0.3 && Math.abs(s.cy - cam.cy) < 0.3 && Math.abs(Math.log(s.vh) - cam.lv) < 0.002 && Math.abs(s.x - cam.x) < 0.0008;
      if (asentada) Object.assign(cam, { cx: s.cx, cy: s.cy, lv: Math.log(s.vh), x: s.x });
      camQuieta = asentada;
      // en celular solo se redibuja cuando cambia el fotograma, la cámara se mueve o hay arrastre:
      // la mitad de trabajo para la tarjeta gráfica del teléfono (el fondo ondula al mismo ritmo del giro)
      const completa = (juegos.get(paso)?.listos || 0) >= N;
      const clave = idx(angulo) * 4 + (asentada ? 2 : 0) + (completa ? 1 : 0);
      if (!tactil || !asentada || !asentadaAntes || arrastrando || clave !== pintado) { pintar(asentada); pintado = clave; }
    }
    if (tactil || cargados >= N) prepararCopias(seccionActual());   // también durante la pantalla de carga
    requestAnimationFrame(cuadro);
  }
  if (tactil) iniciarCelular(); else requestAnimationFrame(cuadro);

  // =====================================================================
  //  CELULAR: el giro y la cámara siguen al scroll
  // =====================================================================
  // El lienzo del modelo solo se redibuja cuando cambia algo (scroll, arrastre o una imagen más nítida que
  // llega); el fondo con la cinta de puntos va en un lienzo aparte, detrás, a 30 cuadros por segundo.
  // Interpolación monótona (Fritsch–Carlson): movimiento continuo y sin rebotes entre puntos clave
  function curva(xs, ys) {
    const n = xs.length, d = [], m = new Array(n);
    for (let k = 0; k < n - 1; k++) d[k] = (ys[k + 1] - ys[k]) / (xs[k + 1] - xs[k]);
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let k = 1; k < n - 1; k++) m[k] = d[k - 1] * d[k] <= 0 ? 0 : (d[k - 1] + d[k]) / 2;
    for (let k = 0; k < n - 1; k++) {
      if (d[k] === 0) { m[k] = 0; m[k + 1] = 0; continue; }
      const a = m[k] / d[k], b = m[k + 1] / d[k], q = a * a + b * b;
      if (q > 9) { const t = 3 / Math.sqrt(q); m[k] = t * a * d[k]; m[k + 1] = t * b * d[k]; }
    }
    return (x) => {
      if (x <= xs[0]) return ys[0];
      if (x >= xs[n - 1]) return ys[n - 1];
      let k = 0; while (x > xs[k + 1]) k++;
      const h = xs[k + 1] - xs[k], t = (x - xs[k]) / h, t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * ys[k] + (t3 - 2 * t2 + t) * h * m[k] + (-2 * t3 + 3 * t2) * ys[k + 1] + (t3 - t2) * h * m[k + 1];
    };
  }
  function iniciarCelular() {
    const CC = CONFIG.celular;
    const lf = document.createElement("canvas");
    lf.className = "ps__lienzo ps__lienzo--fondo"; lf.setAttribute("aria-hidden", "true");
    lienzo.before(lf);
    const cfx = lf.getContext("2d");
    let tamFondo = "";
    const capaC = document.createElement("canvas");
    // cámara: cada sección en su punto del recorrido, con un tramo quieto alrededor
    const xs = [], vals = { cx: [], cy: [], lv: [], x: [], f: [] };
    S.forEach((s, k) => {
      const p = k / (S.length - 1), fk = CC.fotogramas[k];
      [[p - CC.sostener, -1], [p + CC.sostener, 1]].forEach(([q, lado]) => {
        q = clamp(q, 0, 1);
        if (xs.length && q <= xs[xs.length - 1]) return;
        xs.push(q); vals.cx.push(s.cx); vals.cy.push(s.cy); vals.lv.push(Math.log(s.vh)); vals.x.push(s.x);
        vals.f.push(fk + lado * CC.giroQuieto / 2);
      });
    });
    const camC = { cx: curva(xs, vals.cx), cy: curva(xs, vals.cy), lv: curva(xs, vals.lv), x: curva(xs, vals.x), f: curva(xs, vals.f) };
    const enSeccion = (p) => S.some((s, k) => Math.abs(p - k / (S.length - 1)) <= CC.sostener + 1e-4);

    // fotogramas livianos de respaldo, todos decodificados (pequeños)
    for (let i = 0; i < N; i++) {
      archivo(CC.viaje + "0_" + i + "." + F.ext).then((b) => b ? createImageBitmap(b) : null).then((bmp) => { if (bmp) { viaje.bmps[i] = bmp; viaje.listos++; necesita = true; } });
    }
    // imagen nítida a pedido: el fotograma actual recortado a lo que se ve y al tamaño exacto de la pantalla
    let nitida = null, pedida = "", necesita = true, quietoDesde = 0;
    function pedirNitida(i, g, deAlta) {
      const x0 = clamp(-g.ox / g.esc, 0, F.ancho), y0 = clamp(-g.oy / g.esc, 0, F.alto);
      const x1 = clamp((W - g.ox) / g.esc, 0, F.ancho), y1 = clamp((H - g.oy) / g.esc, 0, F.alto);
      const clave = [i, deAlta ? 1 : 0, x0 | 0, y0 | 0, x1 | 0, y1 | 0, W, H].join("|");
      if (pedida === clave || (nitida && nitida.clave === clave)) return;
      pedida = clave;
      const f = deAlta ? F.escalaAlta : 1;
      const url = (deAlta ? F.alta : F.normal) + "0_" + i + "." + F.ext;
      const ancho = Math.max(1, Math.round((x1 - x0) * g.esc * dpr)), alto = Math.max(1, Math.round((y1 - y0) * g.esc * dpr));
      archivo(url).then((b) => b ? createImageBitmap(b, x0 * f, y0 * f, (x1 - x0) * f, (y1 - y0) * f, { resizeWidth: ancho, resizeHeight: alto, resizeQuality: "high" }) : null)
        .then((bmp) => {
          if (!bmp) return;
          if (pedida !== clave) { bmp.close && bmp.close(); return; }   // ya se pidió otra
          if (nitida && nitida.bmp.close) nitida.bmp.close();
          nitida = { clave, bmp, i, alta: deAlta, rect: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } };
          pedida = ""; necesita = true;
        }).catch(() => { pedida = ""; });
    }

    let ultimo = "", antesC = performance.now(), cuadroFondo = 0;
    function cuadroCelular(ahora) {
      const dt = Math.min(64, ahora - antesC); antesC = ahora;
      const r = seccion.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) {
        // fondo animado a ~30 cuadros por segundo
        // (a densidad 1: es un fondo suave y tenue, no necesita la densidad completa de la pantalla)
        if (++cuadroFondo % 2 === 0) {
          const tam = [W, H].join("|");
          if (tam !== tamFondo) {
            tamFondo = tam; lf.width = W; lf.height = H;
            capaC.width = W; capaC.height = H;
            const c2 = capaC.getContext("2d");
            c2.fillStyle = "#07070b"; c2.fillRect(0, 0, W, H);
            const gr = c2.createRadialGradient(W / 2, H * 0.55, 0, W / 2, H * 0.55, Math.max(W, H) * 0.55);
            gr.addColorStop(0, "hsla(0, 0%, 75%, 0.20)"); gr.addColorStop(1, "hsla(0, 0%, 75%, 0)");
            c2.fillStyle = gr; c2.fillRect(0, 0, W, H);
          }
          cfx.setTransform(1, 0, 0, 1, 0, 0); cfx.drawImage(capaC, 0, 0); ondas(ahora, cfx);
        }
        const p = clamp(-r.top / Math.max(1, seccion.offsetHeight - H), 0, 1);
        paso = seccionActual();
        if (paso !== pasoMostrado) { textos(paso); pasoMostrado = paso; }
        // giro: el que da el scroll, más lo que se haya arrastrado (con un poco de inercia al soltar)
        if (!arrastrando && Math.abs(vel) > 0.0005) { angulo += vel * dt; vel *= Math.pow(0.92, dt / 16); }
        const f = camC.f(p) + (angulo - CONFIG.giro.inicio);   // el del scroll + lo arrastrado
        actual = idx(f);
        Object.assign(cam, { cx: camC.cx(p), cy: camC.cy(p), lv: camC.lv(p), x: camC.x(p) });
        const g = geometria(cam);
        const estado = [actual, p.toFixed(4), W, H].join("|");
        if (estado !== ultimo) { ultimo = estado; quietoDesde = ahora; necesita = true; }
        // imagen nítida: si el scroll va despacio o se detiene, del fotograma normal; al quedarse quieto un
        // momento, del de alta. Mientras se mueve rápido se usan los livianos (fluido)
        const calma = ahora - quietoDesde;
        if (calma > 70 || arrastrando) pedirNitida(actual, g, calma > 240 && !arrastrando);
        if (necesita) { necesita = false; pintarCelular(g); }
      }
      requestAnimationFrame(cuadroCelular);
    }
    function pintarCelular(g) {
      const esc = g.esc;
      if (pista) pista.style.left = g.px + "px";
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, lienzo.width, lienzo.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const sx = g.ox + F.ancho / 2 * esc, sy = g.oy + F.suelo * F.alto * esc;
      ctx.save(); ctx.translate(sx, sy); ctx.scale(1, 0.16);
      const gs = ctx.createRadialGradient(0, 0, 0, 0, 0, 260 * esc);
      gs.addColorStop(0, "rgba(0,0,0,0.65)"); gs.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = gs; ctx.beginPath(); ctx.arc(0, 0, 260 * esc, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ctx.imageSmoothingQuality = "high";
      // la nítida si es del fotograma actual y del mismo encuadre; si no, el liviano de respaldo
      const x0 = clamp(-g.ox / esc, 0, F.ancho), y0 = clamp(-g.oy / esc, 0, F.alto);
      if (nitida && nitida.i === actual && Math.abs(nitida.rect.x - x0) < 1 && Math.abs(nitida.rect.y - y0) < 1) {
        const rc = nitida.rect;
        ctx.drawImage(nitida.bmp, g.ox + rc.x * esc, g.oy + rc.y * esc, rc.w * esc, rc.h * esc);
      } else if (viaje.bmps[actual]) {
        ctx.drawImage(viaje.bmps[actual], g.ox, g.oy, F.ancho * esc, F.alto * esc);
      }
    }
    requestAnimationFrame(cuadroCelular);
  }
})();
