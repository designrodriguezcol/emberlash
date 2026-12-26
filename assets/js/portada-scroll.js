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
    // Celular: una imagen fija y nítida por sección (preparadas de antemano a partir de los fotogramas en
    // alta), que se cruzan con una transición suave al pasar de una sección a otra. Todo se descarga y queda
    // listo en la pantalla de carga: el teléfono no dibuja ni procesa nada mientras se hace scroll.
    celular: {
      imagenes: ["s0", "s1", "s2", "s3", "s4"].map((n) => "visores/render-final/movil/secciones/" + n + ".webp"),
      ampliacionMax: 1.25,
      // Giro en celular con la tarjeta gráfica: por sección, los 120 fotogramas en un archivo KTX2 (Basis
      // Universal) que se mantiene comprimido incluso en la memoria de video. Si el teléfono no lo soporta,
      // se quedan las imágenes fijas de arriba.
      ktx2: ["s0", "s1", "s2", "s3", "s4"].map((n) => "visores/render-final/movil/ktx2/" + n + ".ktx2?v=2"),
      // acercamiento permitido en cada sección (sobre la imagen en alta); el rostro va más cerca para que se
      // distinga de la sección de los hombros. Debe coincidir con el que se usó al generar las texturas.
      ampliacionSeccion: [1.25, 2.1, 1.25, 1.25, 1.25],
      // pantallas táctiles en horizontal (tabletas): encuadre como en escritorio, 1600 × 1000
      ktx2h: ["s0", "s1", "s2", "s3", "s4"].map((n) => "visores/render-final/movil/ktx2h/" + n + ".ktx2?v=1"),
      transcodificador: "assets/vendor/basis/basis_transcoder.js",
      fundido: 600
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
      { cx: 680, cy: 345, vh: 330, x: 0.60, /* rostro */ titulo: "Emberlash", texto: "Emberlash es una demonio guerrera de fantasía oscura, diseñada con un exhibicionismo deliberado: su cuerpo expuesto forma parte de su presencia en combate. Su rostro es sereno e idealizado, con ojos de esclerótica negra y pupilas rojas, orejas de punta ligeramente afilada y una melena roja peinada hacia atrás. Su nombre une ember, brasa, y lash, latigazo.", lado: "izq" },
      { cx: 673, cy: 455, vh: 560, x: 0.40, /* hombros */ titulo: "Fuego", texto: "La paleta nace de su origen infernal. El rojo del cabello y las marcas anaranjadas que le recorren la piel, desde el rostro hasta los muslos, representan el fuego que la habita. El negro brillante del látex y el cuero actúa como contrapunto y enmarca esos tonos cálidos.", lado: "der" },
      { cx: 673, cy: 650, vh: 580, x: 0.60, /* torso y abdomen */ titulo: "Materiales", texto: "Unas manos de esqueleto rojas, fundidas a su piel, le sujetan los senos y dejan parte de los pezones al descubierto. Pertenecían a los demonios que la sometieron, y el dolor que le provocan alimenta el fuego de sus marcas. El látex, el cuero y el metal completan un vestuario pensado tanto para exhibir como para combatir.", lado: "izq" },
      { cx: 670, cy: 930, vh: 720, x: 0.40, /* cintura, glúteos y muslos */ titulo: "Silueta", texto: "Sus proporciones son idealizadas: busto amplio, cintura estrecha, caderas anchas y glúteos firmes. El arnés de correas negras y la tanga ceñida marcan la anatomía en lugar de ocultarla, y las medias de látex con gemas rojas cierran una silueta clara y reconocible desde cualquier ángulo.", lado: "der" }
    ]
  };

  // ---------- Utilidades ----------
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const F = CONFIG.fotogramas, N = F.cantidad, S = CONFIG.secciones;
  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Estructura: un tramo de scroll por sección, con imán al inicio de cada una ----------
  // (en la unidad de la parte visible de la pantalla, la misma de la portada fija: ver el CSS)
  const ud = CSS.supports && CSS.supports("height", "100svh") ? "svh" : "vh";
  seccion.style.height = S.length * 100 + ud;
  S.forEach((s, i) => {
    const m = document.createElement("div");
    m.className = "ps__paso"; m.style.top = i * 100 + ud;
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
  let cargados = 0, actual = 0, fotosListas = 0, progresoGL = null, glActivo = false;
  // En escritorio, el viaje de la cámara usa los fotogramas del render final en la tarjeta gráfica (los mismos
  // del visor del render final: se comparten)
  const GPU = !tactil && window.GPU_FOTOGRAMAS && window.GPU_FOTOGRAMAS.disponible ? window.GPU_FOTOGRAMAS : null;
  if (GPU) {
    const partes = (n) => [...Array(n === "escritorio" ? 10 : 5).keys()].map((k) => `visores/render-final/ktx2/${n}-${k}.ktx2`);
    GPU.registrar("visores/render-final", { escritorio: partes("escritorio"), movil: partes("movil") });
  }
  // La pantalla de carga (app.js) espera: los fotogramas normales, los de alta (comprimidos) y las copias
  // de la portada y la primera sección ya preparadas
  let altaListas = 0;
  // En computadores con memoria de sobra, las cinco secciones se preparan en la pantalla de carga y se
  // conservan todas: después de cargar no queda nada por preparar y cambiar de sección no le quita cuadros
  // al giro. Se considera "de sobra" un equipo con tarjeta gráfica dedicada o que informa 8 GB o más, y solo
  // si las cinco caben en unos 5 GB (con la ventana muy grande, p. ej. 4K, se vuelve a la forma anterior).
  const holgado = (() => {
    if (tactil) return false;
    if ((navigator.deviceMemory || 0) >= 8) return true;
    try {
      const g = document.createElement("canvas").getContext("webgl");
      const info = g && g.getExtension("WEBGL_debug_renderer_info");
      const nombre = info ? g.getParameter(info.UNMASKED_RENDERER_WEBGL) : "";
      return /nvidia|geforce|rtx|gtx|quadro|radeon rx|radeon pro|arc\(tm\) a|arc a\d/i.test(nombre);
    } catch (e) { return false; }
  })();
  const todasLasSecciones = () => holgado && W * H * dpr * dpr * 4 * N * S.length < 5e9;
  window.PORTADA_SCROLL = { fotograma: () => actual, listos: () => (juegos.get(paso) || { listos: 0 }).listos, progreso: () => {
    // en celular basta con la portada y el viaje; la primera sección se prepara apenas se entra
    const secs = tactil ? [0] : todasLasSecciones() ? S.map((_, k) => k) : [0, 1];
    const c = (secs.reduce((a, k) => a + ((juegos.get(k) || { listos: 0 }).listos / N), 0) + (GPU ? 1 : viaje.listos / N)) / (secs.length + 1);
    if (tactil) return progresoGL ? progresoGL() : fotosListas / S.length;
    return (cargados / N) * 0.3 + (altaListas / N) * 0.3 + c * 0.4;
  } };
  (function cargarNormales() {
    if (tactil) return;   // en celular no se usan los fotogramas: hay una imagen fija por sección (ver iniciarCelular)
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
  // sentido del giro automático: sigue la dirección en que se arrastró por última vez
  let sentido = 1, anguloAlTomar = angulo;
  const fijarSentido = () => { const d = angulo - anguloAlTomar; if (Math.abs(d) >= 1) sentido = Math.sign(d); };
  const pista = $("ps-pista");
  lienzo.addEventListener("pointerdown", (e) => {
    if (pista) pista.classList.add("ps__pista--oculta");   // como en el visor publicado: tras el primer arrastre se oculta
    arrastrando = true; ultimoX = e.clientX; ultimoT = performance.now(); vel = 0; anguloAlTomar = angulo;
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
  const soltar = () => { if (!arrastrando) return; arrastrando = false; soltado = performance.now(); fijarSentido(); lienzo.classList.remove("ps__lienzo--arrastrando"); };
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
  // Viaje de la cámara (escritorio): arranca en cuanto se pide la sección, sin esperar a que la página se
  // desplace, y sigue una curva de aceleración y frenado de duración fija (antes era un frenado exponencial
  // encadenado al desplazamiento: empezaba tarde y tardaba en asentarse, por eso se sentía pesado)
  let destinoPaso = -1, destinoHasta = 0;
  let viajeHacia = paso, viajeInicio = -1e9, viajeDesde = Object.assign({}, cam);
  const curvaViaje = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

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
  // Las copias que salen de las imágenes en alta (las secciones con zoom) se preparan en hilos aparte
  // (Web Workers): decodificar una imagen de 2696×3600 y reducirla toma ~90 ms, y hecho en la página le
  // quitaba cuadros al giro justo después de cambiar de sección.
  const obreros = (() => {
    if (tactil || typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") return null;
    try {
      const codigo = `onmessage = async (e) => {
        const { id, blob, x, y, w, h, ancho, alto } = e.data;
        try {
          const bmp = await createImageBitmap(blob, x, y, w, h, { resizeWidth: ancho, resizeHeight: alto, resizeQuality: "high" });
          postMessage({ id, bmp }, [bmp]);
        } catch (err) { postMessage({ id, error: String(err) }); }
      };`;
      const url = URL.createObjectURL(new Blob([codigo], { type: "text/javascript" }));
      const lista = [new Worker(url), new Worker(url)];
      const pendientes = new Map(); let siguiente = 0, turno = 0;
      lista.forEach((w) => (w.onmessage = (e) => {
        const p = pendientes.get(e.data.id); if (!p) return;
        pendientes.delete(e.data.id);
        e.data.bmp ? p.ok(e.data.bmp) : p.mal(new Error(e.data.error));
      }));
      return (blob, x, y, w, h, ancho, alto) => new Promise((ok, mal) => {
        const id = siguiente++; pendientes.set(id, { ok, mal });
        lista[turno++ % lista.length].postMessage({ id, blob, x, y, w, h, ancho, alto });
      });
    } catch (e) { return null; }
  })();

  function prepararCopias(sec) {
    // mientras la cámara viaja no se empieza ninguna copia nueva: todo el equipo queda para el viaje
    if (!tactil && !camQuieta && !document.body.classList.contains("cargando")) return;
    // en computador: la portada siempre lista, más la actual y sus vecinas; en celular solo la actual y la
    // siguiente en la dirección del scroll, para cuidar la memoria del teléfono
    const quiero = [sec];
    const vecinas = tactil ? [sec + dirUltima] : [sec + dirUltima, sec - dirUltima];
    vecinas.forEach((v) => { if (v >= 0 && v < S.length && !quiero.includes(v)) quiero.push(v); });
    if (!tactil && !quiero.includes(0)) quiero.push(0);
    if (todasLasSecciones()) S.forEach((_, k) => { if (!quiero.includes(k)) quiero.push(k); });   // todas, si sobra memoria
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
      // (con la tarjeta gráfica no hace falta: el viaje usa sus fotogramas)
      if (lista[0].cola.length === 0 && viaje.cola.length && !GPU) lista.splice(1, 0, viaje);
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
      fuente.then((src) => !src ? null
        : obreros && src instanceof Blob ? obreros(src, r.x * f, r.y * f, r.w * f, r.h * f, j.ancho, j.alto)
        : createImageBitmap(src, r.x * f, r.y * f, r.w * f, r.h * f, { resizeWidth: j.ancho, resizeHeight: j.alto, resizeQuality: "high" }))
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
  // Calentamiento: el primer dibujo desde la tarjeta gráfica reserva su lienzo y prepara el programa; se
  // hace una vez, en reposo y fuera de pantalla, para que el primer viaje no pierda ese cuadro
  let calentado = "";
  function calentar() {
    const clave = W + "x" + H + "x" + dpr;
    if (!GPU || calentado === clave || !GPU.listo("visores/render-final")) return;
    calentado = clave;
    const c = document.createElement("canvas"); c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    const x = c.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    GPU.pintar(x, "visores/render-final", 0, { x: 0, y: 0, w: 1, h: 1 }, { x: 0, y: 0, w: W, h: H }, { x: 0, y: 0, w: W, h: H }, dpr);
    x.drawImage(lienzo, 0, 0, 1, 1, 0, 0, 1, 1);   // y también la copia del lienzo principal
  }

  function pintar(asentada) {
    if (GPU) GPU.asegurar("visores/render-final");
    if (asentada) calentar();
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
    // mientras la cámara viaja: los fotogramas del render final en la tarjeta gráfica (nítidos, sin trabajo
    // del procesador); si no están, la copia liviana del viaje o el fotograma normal
    if (GPU && GPU.pintar(ctx, "visores/render-final", actual, { x: 0, y: 0, w: 1, h: 1 },
      { x: g.ox, y: g.oy, w: F.ancho * esc, h: F.alto * esc }, { x: 0, y: 0, w: W, h: H }, dpr)) return;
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
    destinoPaso = i; destinoHasta = performance.now() + CONFIG.viaje + 500;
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
  // En celular, lo mismo con el dedo: un deslizamiento vertical dentro de la portada lleva a la sección
  // siguiente o anterior (en vez de desplazar libremente). Arriba de la primera sección y después de la
  // última, la página se mueve como siempre. Los gestos horizontales siguen siendo para girar el modelo.
  if (tactil) {
    let t0 = null, captado = false, hecho = false;
    // el final de la portada está en pantalla, pero no ocupa toda la pantalla (entre la portada y la página)
    // (o se acaba de pasar: hasta un tercio de pantalla más abajo)
    const finVisible = () => { const r = seccion.getBoundingClientRect(); return r.bottom > -H * 0.35 && r.bottom < H - 1; };
    // si un deslizamiento libre (con impulso) se detiene a medio camino, con más de media pantalla de portada,
    // se completa hasta la última sección
    let quieto = 0;
    addEventListener("scroll", () => {
      clearTimeout(quieto);
      quieto = setTimeout(() => {
        if (t0 || performance.now() < bloqueo) return;
        const r = seccion.getBoundingClientRect();
        if (r.bottom > H * 0.5 && r.bottom < H - 1) { dirUltima = -1; irA(S.length - 1); }
      }, 180);
    }, { passive: true });
    addEventListener("touchstart", (e) => {
      captado = hecho = false; t0 = null;
      if (e.touches.length !== 1 || !(enPortada() || finVisible()) || document.body.classList.contains("cargando")) return;
      if (e.target.closest && e.target.closest(".modal, .ventana, [role=dialog], .aviso-edad")) return;
      t0 = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }, { passive: true });
    addEventListener("touchmove", (e) => {
      if (!t0) return;
      const dx = e.touches[0].clientX - t0.x, dy = e.touches[0].clientY - t0.y;
      if (!captado) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        if (Math.abs(dx) > Math.abs(dy)) { t0 = null; return; }        // horizontal: es para girar
        const dir = dy < 0 ? 1 : -1;
        if (!enPortada()) {                                              // viniendo desde abajo, con el final de la portada a la vista
          if (dir > 0) { t0 = null; return; }                            //   hacia abajo: la página normal
          captado = "regreso";
        } else if (seccionActual() + dir < 0) { t0 = null; return; }   // arriba de todo: la página normal
        else captado = true;
      }
      e.preventDefault();
      if (!hecho && Math.abs(dy) > 28) {
        hecho = true;
        if (captado === "regreso") { dirUltima = -1; irA(S.length - 1); }   // vuelve a la última sección
        else pasoPortada(dy < 0 ? 1 : -1, e);
      }
    }, { passive: false });
    const soltar = () => { t0 = null; };
    addEventListener("touchend", soltar, { passive: true });
    addEventListener("touchcancel", soltar, { passive: true });
  }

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
      paso = ahora < destinoHasta && destinoPaso >= 0 ? destinoPaso : seccionActual();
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
        while (acumulado >= 1) { angulo += sentido; acumulado -= 1; }
      }
      // cámara hacia la sección actual; al llegar se fija exacta y se usan las copias de esa sección
      const s = S[paso];
      if (paso !== viajeHacia) { viajeHacia = paso; viajeInicio = ahora; viajeDesde = Object.assign({}, cam); }
      const tv = reducido ? 1 : clamp((ahora - viajeInicio) / CONFIG.viaje, 0, 1), e = curvaViaje(tv);
      cam.cx = viajeDesde.cx + (s.cx - viajeDesde.cx) * e; cam.cy = viajeDesde.cy + (s.cy - viajeDesde.cy) * e;
      cam.lv = viajeDesde.lv + (Math.log(s.vh) - viajeDesde.lv) * e; cam.x = viajeDesde.x + (s.x - viajeDesde.x) * e;
      const asentadaAntes = camQuieta;
      const asentada = tv >= 1;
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
  if (tactil) { iniciarCelular(); iniciarCelularGL(); } else requestAnimationFrame(cuadro);

  // =====================================================================
  //  CELULAR CON TARJETA GRÁFICA: giro continuo con texturas comprimidas (KTX2)
  // =====================================================================
  // Mientras se descarga, se ven las imágenes fijas. Cuando todo está listo, aparece el giro: la tarjeta
  // gráfica muestra directamente las texturas comprimidas y el teléfono solo cambia un número por cuadro.
  function iniciarCelularGL() {
    const C = CONFIG.celular;
    const esIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (esIOS) return;   // en iPhone estos formatos no siempre son nativos: se quedan las imágenes fijas
    const cv = document.createElement("canvas");
    cv.className = "ps__gl"; cv.setAttribute("aria-hidden", "true");
    const gl = cv.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
    if (!gl) return;
    let fmt = null;
    if (gl.getExtension("WEBGL_compressed_texture_etc")) fmt = { tf: 0, gl: 0x9274 };          // ETC2 RGB (ETC1 es compatible)
    else if (gl.getExtension("WEBGL_compressed_texture_s3tc")) fmt = { tf: 2, gl: 0x83F0 };    // BC1 RGB
    if (!fmt) return;

    // progreso para la pantalla de carga: descarga y preparación de las 5 secciones
    // avance por archivo (cada uno cuenta por igual desde el principio, para que la barra no salte)
    // en horizontal (tabletas), texturas con el encuadre de escritorio; en vertical, las del celular
    const esHorizontal = () => innerWidth > innerHeight * 1.1 && innerWidth > 900;
    const horizontal = esHorizontal();
    const urls = horizontal ? C.ktx2h : C.ktx2;
    const avance = urls.map(() => 0);
    let capas = 0, totalCapas = urls.length * N, fallo = false, listo = false;
    progresoGL = () => fallo ? fotosListas / S.length
      : listo ? 1 : Math.min(0.999, (avance.reduce((a, b) => a + b, 0) / avance.length) * 0.85 + (capas / totalCapas) * 0.15);
    window.PORTADA_SCROLL.pesada = true;   // la pantalla de carga le da más peso y más tiempo a esta descarga
    const abandonar = (e) => { console.warn("Portada: se usan las imágenes fijas", e); fallo = true; cv.remove(); };

    const cargarScript = () => new Promise((ok, mal) => {
      if (self.BASIS) return ok();
      const sc = document.createElement("script"); sc.src = C.transcodificador; sc.onload = ok; sc.onerror = mal; document.head.append(sc);
    });
    // descarga con avance de bytes
    const descargar = (url, i) => fetch(url).then(async (r) => {
      if (!r.ok) throw new Error(url);
      const largo = +r.headers.get("Content-Length") || 0;
      const lector = r.body.getReader(), trozos = []; let n = 0;
      for (;;) { const { done, value } = await lector.read(); if (done) break; trozos.push(value); n += value.length; avance[i] = largo ? Math.min(1, n / largo) : 0.5; }
      avance[i] = 1;
      const todo = new Uint8Array(n); let o = 0; for (const t of trozos) { todo.set(t, o); o += t.length; }
      return todo;
    });

    cargarScript().then(() => BASIS()).then(async (M) => {
      M.initializeBasis();
      // de antemano se suma el tamaño de todos los archivos para que el avance sea parejo
      const datos = await Promise.all(urls.map((u, i) => descargar(u, i)));
      const texturas = [];
      for (const bin of datos) {
        const f = new M.KTX2File(bin);
        if (!f.isValid()) throw new Error("ktx2 inválido");
        const w = f.getWidth(), h = f.getHeight(), nCapas = Math.max(1, f.getLayers());
        if (!f.startTranscoding()) throw new Error("transcodificación");
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
        gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, fmt.gl, w, h, nCapas);
        for (let c = 0; c < nCapas; c++) {
          const dst = new Uint8Array(f.getImageTranscodedSizeInBytes(0, c, 0, fmt.tf));
          if (!f.transcodeImage(dst, 0, c, 0, fmt.tf, 0, -1, -1)) throw new Error("capa " + c);
          gl.compressedTexSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, c, w, h, 1, fmt.gl, dst);
          capas++;
          if (c % 6 === 5) await new Promise((r) => setTimeout(r, 0));   // la pantalla de carga sigue animada
        }
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        texturas.push({ tex, w, h });
        f.close(); f.delete();
      }
      if (gl.getError() !== gl.NO_ERROR) throw new Error("subida de texturas");
      arrancar(texturas);
    }).catch((e) => { try { abandonar(e); } finally { window.PORTADA_SCROLL.pesada = false; } });

    function arrancar(tx) {
      const { w, h } = tx[0];
      cv.width = w; cv.height = h;
      // un rectángulo que llena el lienzo; el fragmento mezcla dos secciones durante el fundido
      const vs = `#version 300 es
in vec2 p; out vec2 uv;
void main() { uv = vec2((p.x + 1.0) * 0.5, (1.0 - p.y) * 0.5); gl_Position = vec4(p, 0.0, 1.0); }`;
      // Viaje de la cámara entre secciones, como en escritorio: cada textura es el encuadre de una sección;
      // durante el viaje se calcula qué parte del modelo ve la cámara y se toma de la textura de destino, de la
      // de origen o de la portada (la más abierta), con bordes suaves. El brillo gris del fondo se corrige para
      // que coincida con el de la pantalla y no se noten las uniones.
      const fs = `#version 300 es
precision highp float; precision mediump sampler2DArray;
uniform sampler2DArray tA, tB, tF; uniform vec3 mA, mB, mF; uniform float capa, solo; in vec2 uv; out vec4 color;
const vec3 BASE = vec3(7.0, 7.0, 11.0) / 255.0;
const vec2 TAM = vec2(${w}.0, ${h}.0);
vec3 brillo(vec2 q) {
  float t = clamp(length((q - vec2(0.5, 0.55)) * TAM) / (max(TAM.x, TAM.y) * 0.55), 0.0, 1.0);
  float a = 0.2 * (1.0 - t);
  return BASE * (1.0 - a) + vec3(191.0 / 255.0) * a;
}
float dentro(vec2 q) {
  vec2 e = smoothstep(vec2(0.0), vec2(0.035), q) * smoothstep(vec2(0.0), vec2(0.035), 1.0 - q);
  return e.x * e.y;
}
vec3 tomar(sampler2DArray t, vec3 m, vec3 g, out float peso) {
  vec2 q = uv * m.x + m.yz;
  peso = dentro(q);
  vec3 c = texture(t, vec3(clamp(q, 0.0, 1.0), capa)).rgb;
  vec3 gi = brillo(q);
  vec3 d = abs(c - gi);
  float fondo = 1.0 - smoothstep(0.02, 0.10, max(d.r, max(d.g, d.b)));
  return c + (g - gi) * fondo;
}
void main() {
  if (solo > 0.5) { color = vec4(texture(tB, vec3(uv, capa)).rgb, 1.0); return; }
  vec3 g = brillo(uv);
  float pB, pA, pF;
  vec3 cB = tomar(tB, mB, g, pB), cA = tomar(tA, mA, g, pA), cF = tomar(tF, mF, g, pF);
  float wB = pB, wA = pA * (1.0 - wB), wF = pF * (1.0 - wA - wB);
  color = vec4(cB * wB + cA * wA + cF * wF + g * max(0.0, 1.0 - wA - wB - wF), 1.0);
}`;
      const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
      const pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error("programa");
      gl.useProgram(pr);
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const U = {}; ["tA", "tB", "tF", "mA", "mB", "mF", "capa", "solo"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
      gl.uniform1i(U.tA, 0); gl.uniform1i(U.tB, 1); gl.uniform1i(U.tF, 2);
      // geometría con la que se hornearon las texturas: pantalla vertical de referencia de 393×873 px (modelo
      // centrado) o, en horizontal, de 1280×800 px con el modelo a un lado, como en escritorio
      const R0 = horizontal ? { W0: 1280, H0: 800, A0: 73, ay: 0.5, dpr: 1.5 } : { W0: 393, H0: 873, A0: 73, ay: 0.42, dpr: 2.75 };
      const { W0, H0, A0 } = R0;
      const AMP = C.ampliacionSeccion;
      const geo = (cx, cy, lv, amp, x) => {
        const vh = Math.exp(lv), Hu = H0 - A0, esc = Math.min(Hu / vh, W0 / (vh * 0.75), 2 * amp / R0.dpr);
        const ay = R0.ay, visible = Hu / esc, cer = clamp((1500 - vh) / 700, 0, 1);
        const cyy = cy + (cy - vh / 2 + visible * ay - cy) * cer;
        const px = horizontal ? W0 * x : W0 * 0.5;
        return { esc, ox: px - cx * esc, oy: A0 + Hu * ay - cyy * esc };
      };
      const geoSec = S.map((q, i) => geo(q.cx, q.cy, Math.log(q.vh), AMP[i], q.x));
      // relación entre la pantalla con la cámara actual y la textura de una sección: uv_i = uv·k + (bx, by)
      const mapa = (g, i) => { const t = geoSec[i], k = t.esc / g.esc; return [k, (t.ox - g.ox * k) / W0, (t.oy - g.oy * k) / H0]; };
      gl.viewport(0, 0, w, h);

      // aparece sobre las imágenes fijas y las reemplaza
      lienzo.before(cv);
      // si se gira la pantalla (vertical ↔ horizontal), las texturas cargadas ya no corresponden: se recarga
      let giroPantalla = 0;
      addEventListener("resize", () => {
        clearTimeout(giroPantalla);
        giroPantalla = setTimeout(() => { if (esHorizontal() !== horizontal) location.reload(); }, 700);
      });
      requestAnimationFrame(() => cv.classList.add("ps--visible"));
      // las imágenes fijas quedan detrás, ocultas: si el sistema le quita la memoria de video a la página,
      // se retira el giro y vuelven a verse
      cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); perdido = true; cv.remove(); glActivo = false; seccion.querySelectorAll(".ps__foto").forEach((im) => (im.style.display = "")); });
      // con el giro a la vista, las imágenes fijas de abajo se apagan: así el teléfono no las sigue
      // componiendo (ni animando sus transiciones) en cada cambio de sección
      setTimeout(() => { if (!perdido) { glActivo = true; seccion.querySelectorAll(".ps__foto").forEach((im) => (im.style.display = "none")); } }, 900);
      if (pista) pista.style.display = "";

      // Arrastre para girar (con inercia al soltar). En celular el dedo también se usa para bajar, así que:
      // no cuenta si el toque empieza sobre un texto o un enlace, y solo empieza a girar cuando el gesto es
      // claramente horizontal; si es vertical, es scroll y el giro automático sigue sin interrupción.
      let x0 = 0, t0 = 0, inicioX = 0, inicioY = 0, pendiente = false, dedo = null;
      const sobreTexto = (x, y) => [...seccion.querySelectorAll(".ps__intro.ps--visible, .ps__cap.ps--visible")]
        .some((caja) => [...caja.querySelectorAll("h1, h2, h3, p, a, button, img, span")].some((el) => {
          const r = el.getBoundingClientRect(), m = 12;
          return r.width && x >= r.left - m && x <= r.right + m && y >= r.top - m && y <= r.bottom + m;
        }));
      cv.addEventListener("pointerdown", (e) => {
        if (sobreTexto(e.clientX, e.clientY)) return;
        pendiente = true; dedo = e.pointerId; inicioX = e.clientX; inicioY = e.clientY;
      });
      cv.addEventListener("pointermove", (e) => {
        if (pendiente && e.pointerId === dedo) {
          const dx = Math.abs(e.clientX - inicioX), dy = Math.abs(e.clientY - inicioY);
          if (dy > 8 && dy >= dx) { pendiente = false; return; }          // es scroll
          if (dx > 10 && dx > dy * 1.3) {                                  // es giro
            pendiente = false; arrastrando = true; x0 = e.clientX; t0 = performance.now(); vel = 0; anguloAlTomar = angulo;
            if (pista) pista.classList.add("ps__pista--oculta");
            try { cv.setPointerCapture(e.pointerId); } catch (_) {}
          }
          return;
        }
        if (!arrastrando) return;
        const ahora = performance.now(), df = -(e.clientX - x0) / CONFIG.giro.sensibilidad;
        angulo += df; vel = df / Math.max(8, ahora - t0); x0 = e.clientX; t0 = ahora;
      });
      const soltarGL = () => { pendiente = false; if (arrastrando) { arrastrando = false; soltado = performance.now(); fijarSentido(); } };
      cv.addEventListener("pointerup", soltarGL); cv.addEventListener("pointercancel", soltarGL);

      let anterior = seccionActual(), actualSec = anterior, dibujado = "", antesG = performance.now();
      const camGL = { cx: S[actualSec].cx, cy: S[actualSec].cy, lv: Math.log(S[actualSec].vh), amp: AMP[actualSec], x: S[actualSec].x };
      const viajeGL = { desde: Object.assign({}, camGL), inicio: -1e9 };
      let perdido = false;
      function cuadroGL(ahora) {
        if (perdido) return;
        const dt = Math.min(64, ahora - antesG); antesG = ahora;
        medirRefresco(dt);
        const r = seccion.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) {
          // la sección pedida cuenta desde que se desliza, sin esperar a que la página termine de moverse
          const k = ahora < destinoHasta && destinoPaso >= 0 ? destinoPaso : seccionActual();
          if (k !== actualSec) {
            anterior = actualSec; actualSec = k; paso = k;
            viajeGL.desde = Object.assign({}, camGL); viajeGL.inicio = ahora;
            textos(k);
          }
          // giro automático sincronizado con la pantalla (como en escritorio) + arrastre con inercia
          if (!arrastrando) {
            vel *= Math.pow(0.95, dt / 16); angulo += vel * dt;
            const vuelta = reducido ? 0 : clamp((ahora - soltado - 400) / 900, 0, 1);
            acumulado += Math.max(1, Math.round(dt / refresco)) * vuelta / porFotograma;
            while (acumulado >= 1) { angulo += sentido; acumulado -= 1; }
          }
          actual = idx(angulo);
          // la cámara viaja hacia la sección actual con la misma suavidad que en escritorio
          // (curva de aceleración y frenado de duración fija, como en escritorio)
          const s = S[actualSec], d0 = viajeGL.desde;
          const tv = reducido ? 1 : clamp((ahora - viajeGL.inicio) / CONFIG.viaje, 0, 1), e = curvaViaje(tv);
          camGL.cx = d0.cx + (s.cx - d0.cx) * e; camGL.cy = d0.cy + (s.cy - d0.cy) * e; camGL.lv = d0.lv + (Math.log(s.vh) - d0.lv) * e;
          camGL.amp = d0.amp + (AMP[actualSec] - d0.amp) * e; camGL.x = d0.x + (s.x - d0.x) * e;
          const quieta = tv >= 1;
          if (quieta) Object.assign(camGL, { cx: s.cx, cy: s.cy, lv: Math.log(s.vh), amp: AMP[actualSec], x: s.x });
          const estado = quieta ? actual + "|" + actualSec : actual + "|" + camGL.cx + "|" + camGL.cy + "|" + camGL.lv;
          if (estado !== dibujado) {   // solo se dibuja si cambió algo
            dibujado = estado;
            gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tx[actualSec].tex);
            gl.uniform1f(U.capa, actual); gl.uniform1f(U.solo, quieta ? 1 : 0);
            if (!quieta) {
              const g = geo(camGL.cx, camGL.cy, camGL.lv, camGL.amp, camGL.x);
              gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tx[anterior].tex);
              gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tx[0].tex);
              gl.uniform3fv(U.mA, mapa(g, anterior)); gl.uniform3fv(U.mB, mapa(g, actualSec)); gl.uniform3fv(U.mF, mapa(g, 0));
            }
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          }
        }
        requestAnimationFrame(cuadroGL);
      }
      // Calentamiento (aún con la pantalla de carga): se dibuja cada fotograma de cada sección una vez, en un
      // rincón diminuto. Muchos teléfonos terminan de subir una textura a la tarjeta gráfica recién la primera
      // vez que se usa, y eso hacía que la primera visita a cada sección fuera a tirones.
      gl.viewport(0, 0, 4, 4);
      gl.uniform1f(U.solo, 0);
      tx.forEach((t) => {
        [0, 1, 2].forEach((u) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t.tex); });
        gl.uniform3fv(U.mA, [1, 0, 0]); gl.uniform3fv(U.mB, [1, 0, 0]); gl.uniform3fv(U.mF, [1, 0, 0]);
        for (let c = 0; c < N; c++) { gl.uniform1f(U.capa, c); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      });
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));   // espera a que termine
      gl.viewport(0, 0, w, h);
      requestAnimationFrame(cuadroGL);
      listo = true;
    }
  }

  // =====================================================================
  //  CELULAR: el giro y la cámara siguen al scroll
  // =====================================================================
  // El lienzo del modelo solo se redibuja cuando cambia algo (scroll, arrastre o una imagen más nítida que
  // llega); el fondo con la cinta de puntos va en un lienzo aparte, detrás, a 30 cuadros por segundo.
  // =====================================================================
  //  CELULAR: una imagen fija por sección, con transición suave
  // =====================================================================
  function iniciarCelular() {
    seccion.classList.add("ps--celular");
    lienzo.style.display = "none";
    if (pista) pista.style.display = "none";   // en celular el modelo no gira
    const fotos = CONFIG.celular.imagenes.map((src) => {
      const im = new Image();
      im.className = "ps__foto"; im.alt = ""; im.decoding = "async"; im.src = src;
      // se descarga y se decodifica durante la pantalla de carga: al pasar de sección ya está lista
      (im.decode ? im.decode() : new Promise((r) => (im.onload = r))).catch(() => {}).finally(() => fotosListas++);
      lienzo.before(im);
      return im;
    });
    let mostrada = -1;
    const actualizar = () => {
      if (glActivo) return;   // con el giro en la tarjeta gráfica, los textos los cambia su propio ciclo
      const k = seccionActual();
      if (k === mostrada) return;
      mostrada = k; paso = k;
      fotos.forEach((im, i) => im.classList.toggle("ps--visible", i === k));
      textos(k);
    };
    addEventListener("scroll", actualizar, { passive: true });
    addEventListener("resize", actualizar);
    actualizar();
  }
})();
