/*
  Fotogramas en la tarjeta gráfica (Javigraphero)
  Cada visor tiene sus 120 fotogramas en un archivo KTX2 (Basis Universal). Se descargan durante la pantalla
  de carga y se suben a la tarjeta gráfica sin descomprimir: ocupan unas 4 veces menos memoria que una
  imagen normal y la tarjeta los dibuja a cualquier tamaño sin trabajo del procesador.
  Se usan donde antes había copias livianas: al arrastrar con zoom, en celular y en el viaje de la cámara
  de la portada. Un solo lienzo WebGL (compartido) dibuja y cada visor copia el resultado a su lienzo.
  Si el navegador no lo soporta, todo sigue funcionando con las imágenes de siempre.
*/
(function () {
  const tactil = matchMedia("(pointer: coarse)").matches;
  const esIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const nulo = { disponible: false, progreso: () => 1, registrar() {}, listo: () => false, asegurar() {}, pintar: () => false };
  window.GPU_FOTOGRAMAS = nulo;
  if (esIOS) return;

  const lienzo = document.createElement("canvas");
  lienzo.width = lienzo.height = 1;
  const gl = lienzo.getContext("webgl2", { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false, depth: false, stencil: false });
  if (!gl) return;

  // Formato comprimido con transparencia que entiende esta tarjeta (número de Basis → constante de WebGL)
  const etc = gl.getExtension("WEBGL_compressed_texture_etc"), s3tc = gl.getExtension("WEBGL_compressed_texture_s3tc"), astc = gl.getExtension("WEBGL_compressed_texture_astc");
  const opciones = [];
  if (s3tc) opciones.push({ tf: 3, gl: 0x83F3, bloque: 1 });   // BC3 (computadores)
  if (etc) opciones.push({ tf: 1, gl: 0x9278, bloque: 1 });    // ETC2 RGBA (Android)
  if (astc) opciones.push({ tf: 10, gl: 0x93B0, bloque: 1 });  // ASTC 4×4
  if (tactil) opciones.sort((a, b) => (a.tf === 1 ? -1 : b.tf === 1 ? 1 : 0));
  const fmt = opciones[0];
  if (!fmt) return;

  // Cuántos juegos de 120 fotogramas se mantienen a la vez en la memoria de video: los cuatro visores, todos
  // preparados durante la pantalla de carga. (No se usa la memoria que informa el navegador: Brave y otros la
  // reportan más baja a propósito, por privacidad, y eso dejaba dos visores sin precargar.) Si el sistema se
  // queda sin memoria de video, todo vuelve a las imágenes de siempre.
  const CUPO = 4;
  const TRANSCODIFICADOR = "assets/vendor/basis/basis_transcoder.js";

  // ---------- Programa: dibuja un rectángulo del fotograma con suavizado según cuánto se reduce ----------
  const vs = `#version 300 es
in vec2 p; uniform vec4 fuente; out vec2 uv;
void main() { vec2 t = vec2((p.x + 1.0) * 0.5, (1.0 - p.y) * 0.5); uv = fuente.xy + t * fuente.zw; gl_Position = vec4(p, 0.0, 1.0); }`;
  const fs = `#version 300 es
precision highp float; precision mediump sampler2DArray;
uniform sampler2DArray t; uniform float capa; uniform vec2 paso; in vec2 uv; out vec4 color;
vec4 tomar(vec2 q) { return texture(t, vec3(q, capa)); }   // los fotogramas vienen premultiplicados (sin halo en los bordes)
void main() {
  // al reducir, cuatro muestras repartidas en el área de cada píxel (evita bordes dentados y parpadeo)
  if (paso.x > 0.0) color = 0.25 * (tomar(uv + vec2(-paso.x, -paso.y)) + tomar(uv + vec2(paso.x, -paso.y)) + tomar(uv + vec2(-paso.x, paso.y)) + tomar(uv + vec2(paso.x, paso.y)));
  else color = tomar(uv);
}`;
  const sh = (tipo, src) => { const o = gl.createShader(tipo); gl.shaderSource(o, src); gl.compileShader(o); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = { fuente: gl.getUniformLocation(pr, "fuente"), capa: gl.getUniformLocation(pr, "capa"), paso: gl.getUniformLocation(pr, "paso") };
  gl.uniform1i(gl.getUniformLocation(pr, "t"), 0);
  gl.disable(gl.BLEND);

  // si el sistema le quita la memoria de video a la página, todo vuelve a las imágenes de siempre
  lienzo.addEventListener("webglcontextlost", (e) => {
    e.preventDefault(); fallo = true;
    juegos.forEach((j) => { j.listo = false; j.tex = null; });
  });

  // ---------- Juegos de fotogramas ----------
  const juegos = new Map();   // nombre → { url, bytes, avance, tex, w, h, capas, listo, preparando, uso, orden }
  let orden = 0, modulo = null, fallo = false;
  const cargarModulo = () => modulo || (modulo = new Promise((ok, mal) => {
    const sc = document.createElement("script");
    sc.src = TRANSCODIFICADOR; sc.onload = ok; sc.onerror = mal; document.head.append(sc);
  }).then(() => BASIS()).then((M) => { M.initializeBasis(); return M; }));

  // cada juego viene en varias partes (archivos de 24 fotogramas): se descargan todas
  function descargar(j) {
    const av = j.urls.map(() => 0);
    return Promise.all(j.urls.map((url, i) => fetch(url).then(async (r) => {
      if (!r.ok) throw new Error(url);
      const largo = +r.headers.get("Content-Length") || 0;
      const lector = r.body.getReader(), trozos = []; let n = 0;
      for (;;) {
        const { done, value } = await lector.read(); if (done) break;
        trozos.push(value); n += value.length;
        av[i] = largo ? Math.min(0.99, n / largo) : 0.5; j.avance = av.reduce((a, b) => a + b, 0) / av.length;
      }
      const todo = new Uint8Array(n); let o = 0; for (const t of trozos) { todo.set(t, o); o += t.length; }
      av[i] = 1; return todo;
    }))).then((partes) => { j.bytes = partes; j.avance = 1; });
  }

  // Sube los 120 fotogramas a la tarjeta, de a pocos para no congelar la página
  async function preparar(j) {
    if (j.listo || j.preparando || !j.bytes) return;
    j.preparando = true;
    try {
      // si no cabe, se libera el juego usado hace más tiempo (que no se esté mirando)
      // (solo los que no se han usado en el último segundo y medio, para no turnarse entre visores a la vista)
      const residentes = [...juegos.values()].filter((o) => o.listo || o.preparando && o !== j);
      const ahora = performance.now();
      while (residentes.length >= CUPO) {
        const libres = residentes.filter((o) => o.listo && ahora - o.uso > 1500).sort((a, b) => a.uso - b.uso);
        if (!libres.length) return;   // todos a la vista: este visor sigue con sus imágenes de siempre
        const viejo = libres[0];
        residentes.splice(residentes.indexOf(viejo), 1);
        gl.deleteTexture(viejo.tex); viejo.tex = null; viejo.listo = false; viejo.subidas = 0;
      }
      const M = await cargarModulo();
      const archivos = j.bytes.map((b) => {
        const f = new M.KTX2File(b);
        if (!f.isValid() || !f.startTranscoding()) throw new Error("ktx2");
        return f;
      });
      const w = archivos[0].getWidth(), h = archivos[0].getHeight();
      const capas = archivos.reduce((a, f) => a + Math.max(1, f.getLayers()), 0);
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
      gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, fmt.gl, w, h, capas);
      j.subidas = 0; j.total = capas;
      const enCarga = () => document.body && document.body.classList.contains("cargando");
      let destino = 0;
      for (const f of archivos) {
        const n = Math.max(1, f.getLayers());
        for (let c = 0; c < n; c++, destino++) {
          const dst = new Uint8Array(f.getImageTranscodedSizeInBytes(0, c, 0, fmt.tf));
          if (!f.transcodeImage(dst, 0, c, 0, fmt.tf, 0, -1, -1)) throw new Error("capa " + destino);
          gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
          gl.compressedTexSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, destino, w, h, 1, fmt.gl, dst);
          j.subidas = destino + 1;
          if (destino % (enCarga() ? 6 : 2) === 1) await new Promise((r) => setTimeout(r, 0));
        }
        f.close(); f.delete();
      }
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (gl.getError() !== gl.NO_ERROR) throw new Error("subida");
      // calentamiento: cada fotograma se dibuja una vez en un rincón diminuto, para que la tarjeta gráfica
      // termine de subirlos ahora (con la pantalla de carga) y no la primera vez que se miran
      gl.viewport(0, lienzo.height - 4, 4, 4);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
      gl.uniform4f(U.fuente, 0, 0, 1, 1); gl.uniform2f(U.paso, 0, 0);
      for (let c = 0; c < capas; c++) {
        gl.uniform1f(U.capa, c); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        if (c % 24 === 23) await new Promise((r) => setTimeout(r, 0));
      }
      gl.readPixels(0, lienzo.height - 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      Object.assign(j, { tex, w, h, capas, listo: true, uso: performance.now() });
    } catch (e) {
      console.warn("Fotogramas en la tarjeta gráfica no disponibles:", e);
      fallo = true;
    } finally { j.preparando = false; }
  }

  const API = {
    disponible: true,
    dibujos: 0,   // cuántas veces se ha dibujado desde la tarjeta (para pruebas)
    // nombre: identificador del visor (su carpeta); url: el KTX2 para este equipo
    registrar(nombre, urls) {
      if (fallo || juegos.has(nombre) || !urls) return;
      // (?v=: versión de las texturas; cambia cuando se vuelven a generar, para no usar las guardadas en caché)
      const lista = (tactil ? urls.movil : urls.escritorio || []).map((u) => u + "?v=2");
      if (!lista.length) return;
      const j = { urls: lista, bytes: null, avance: 0, tex: null, listo: false, preparando: false, uso: 0, orden: orden++, subidas: 0 };
      juegos.set(nombre, j);
      descargar(j).then(() => { if (j.orden < CUPO || j.pedido) preparar(j); }).catch((e) => { console.warn(e); j.avance = 1; j.bytes = null; j.roto = true; });
    },
    // avance para la pantalla de carga: descargas de todos + preparación de los que caben de entrada
    progreso() {
      if (fallo || !juegos.size) return 1;
      let suma = 0, n = 0;
      for (const j of juegos.values()) {
        n++;
        if (j.roto) { suma += 1; continue; }
        const prep = j.orden < CUPO ? (j.listo ? 1 : (j.subidas || 0) / (j.total || 120)) : 1;
        suma += j.avance * 0.6 + prep * 0.4;
      }
      return suma / n;
    },
    estado: () => ({ cupo: CUPO, formato: fmt.tf, fallo, juegos: [...juegos].map(([n, j]) => [n, j.orden, j.avance, !!j.bytes, j.listo, j.preparando, j.subidas, !!j.roto, Math.round(performance.now() - j.uso), !!j.pedido]) }),
    listo: (nombre) => { const j = juegos.get(nombre); return !!(j && j.listo); },
    // se pide cuando un visor está a la vista (o a punto): si no está en la tarjeta, se prepara
    asegurar(nombre) {
      const j = juegos.get(nombre);
      if (!j || fallo) return;
      j.uso = performance.now(); j.pedido = true;
      if (!j.listo && j.bytes) preparar(j);
    },
    /*
      Dibuja en ctx una parte del fotograma «capa» del juego «nombre».
      fuente: rectángulo del fotograma en fracciones (0–1) { x, y, w, h }
      destino: dónde va, en las unidades actuales de ctx { x, y, w, h }
      visible: la parte del destino que se ve (mismas unidades), para no dibujar de más
      px: píxeles de pantalla por unidad de ctx
      Devuelve false si el juego no está listo (el visor usa entonces sus imágenes de siempre).
    */
    pintar(ctx, nombre, capa, fuente, destino, visible, px) {
      const j = juegos.get(nombre);
      if (!j || !j.listo) return false;
      j.uso = performance.now();
      const x0 = Math.max(destino.x, visible.x), y0 = Math.max(destino.y, visible.y);
      const x1 = Math.min(destino.x + destino.w, visible.x + visible.w), y1 = Math.min(destino.y + destino.h, visible.y + visible.h);
      if (x1 <= x0 || y1 <= y0) return true;
      const pw = Math.min(4096, Math.max(1, Math.round((x1 - x0) * px))), ph = Math.min(4096, Math.max(1, Math.round((y1 - y0) * px)));
      if (lienzo.width < pw || lienzo.height < ph) {
        lienzo.width = Math.max(lienzo.width, Math.min(4096, Math.ceil(pw / 256) * 256));
        lienzo.height = Math.max(lienzo.height, Math.min(4096, Math.ceil(ph / 256) * 256));
      }
      const fx = fuente.x + ((x0 - destino.x) / destino.w) * fuente.w, fy = fuente.y + ((y0 - destino.y) / destino.h) * fuente.h;
      const fw = ((x1 - x0) / destino.w) * fuente.w, fh = ((y1 - y0) / destino.h) * fuente.h;
      // texeles por píxel: si es más de 1, se reparte el muestreo
      const rx = (fw * j.w) / pw, ry = (fh * j.h) / ph;
      gl.viewport(0, lienzo.height - ph, pw, ph);
      gl.enable(gl.SCISSOR_TEST); gl.scissor(0, lienzo.height - ph, pw, ph);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.disable(gl.SCISSOR_TEST);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, j.tex);
      gl.uniform4f(U.fuente, fx, fy, fw, fh);
      gl.uniform1f(U.capa, ((capa % j.capas) + j.capas) % j.capas);
      gl.uniform2f(U.paso, rx > 1.05 ? (0.25 * rx) / j.w : 0, ry > 1.05 ? (0.25 * ry) / j.h : 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      ctx.drawImage(lienzo, 0, 0, pw, ph, x0, y0, x1 - x0, y1 - y0);
      API.dibujos++;
      return true;
    }
  };
  window.GPU_FOTOGRAMAS = API;
})();
