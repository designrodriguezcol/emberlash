/*
  Visor 360° de Javigraphero
  Gira una secuencia de fotogramas PNG transparentes sobre un escenario propio.
  Uso: new Visor360(contenedor, { carpeta, cantidad, inicio, ext, ancho, alto, ... })
*/
(function () {
  const ICONOS = {
    play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
    pausa: '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
    mas: '<svg viewBox="0 0 24 24"><path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z"/></svg>',
    menos: '<svg viewBox="0 0 24 24"><path d="M5 11h14v2H5z"/></svg>',
    reiniciar: '<svg viewBox="0 0 24 24"><path d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z"/></svg>',
    completa: '<svg viewBox="0 0 24 24"><path d="M4 4h6v2H6v4H4zm10 0h6v6h-2V6h-4zM4 14h2v4h4v2H4zm14 0h2v6h-6v-2h4z"/></svg>',
    mano: '<svg viewBox="0 0 24 24"><path d="M4 12h16M4 12l4-4M4 12l4 4M20 12l-4-4M20 12l-4 4"/></svg>'
  };

  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Imágenes compartidas entre visores: si dos visores (o la pantalla completa) usan los mismos
  // fotogramas, se descargan y decodifican una sola vez.
  const IMAGENES = new Map();
  const LISTAS = new Map();   // url -> imagen ya decodificada (acceso inmediato)
  function obtenerImagen(url) {
    if (!IMAGENES.has(url)) {
      IMAGENES.set(url, new Promise((ok) => {
        const im = new Image();
        im.decoding = "async";
        const fin = () => { LISTAS.set(url, im); ok(im); };
        im.onload = () => (im.decode ? im.decode() : Promise.resolve()).then(fin, fin);
        im.onerror = () => ok(null);
        im.src = url;
      }));
    }
    return IMAGENES.get(url);
  }

  // Fotogramas en alta resolución para el zoom: se descargan solo cuando se miran con zoom
  // y se guardan unos pocos (los más recientes), porque cada uno ocupa mucha memoria.
  const ALTAS = new Map();   // url -> { img, avisar: Set }
  const MAX_ALTAS = window.matchMedia("(pointer: coarse)").matches ? 5 : 12;   // en celular, menos (memoria)
  function altaLista(url) {
    const e = ALTAS.get(url);
    if (!e || !e.img) return null;
    ALTAS.delete(url); ALTAS.set(url, e);   // la más reciente queda al final
    return e.img;
  }
  function pedirAlta(url, avisar) {
    let e = ALTAS.get(url);
    if (e) {
      ALTAS.delete(url); ALTAS.set(url, e);   // vuelve a ser la más reciente
      if (e.img) Promise.resolve().then(avisar);
      else e.avisar.add(avisar);
      return;
    }
    e = { img: null, avisar: new Set([avisar]) };
    ALTAS.set(url, e);
    const im = new Image();
    im.decoding = "async";
    const fin = () => {
      if (ALTAS.get(url) !== e) return;   // ya se descartó
      e.img = im;
      e.avisar.forEach((f) => f());
      e.avisar.clear();
    };
    im.onload = () => (im.decode ? im.decode() : Promise.resolve()).then(fin, fin);
    im.onerror = () => ALTAS.delete(url);
    im.src = url;
    while (ALTAS.size > MAX_ALTAS) ALTAS.delete(ALTAS.keys().next().value);
  }

  // En pantallas táctiles (celulares y tabletas) se cargan todos los fotogramas, pero cada original
  // se suelta apenas tiene su copia del tamaño de la pantalla, para no llenar la memoria del teléfono.
  // USOS cuenta cuántos visores esperan todavía cada original; en 0, deja de guardarse.
  const tactil = window.matchMedia("(pointer: coarse)").matches;
  // Con zoom, cuántos ángulos a cada lado del actual se descargan por adelantado en alta
  const VECINOS = tactil ? 1 : 2;

  // AVIF: el mismo fotograma pesa ~30 % menos que en WebP con la misma calidad. Los navegadores
  // que no lo abren (iOS anterior a 16) usan el WebP. Se comprueba una vez con una imagen de 1 píxel.
  const soporteAvif = new Promise((ok) => {
    const im = new Image();
    im.onload = () => ok(im.width > 0);
    im.onerror = () => ok(false);
    im.src = "data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAAGGbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAACxpbG9jAAAAAEQAAAIAAQAAAAEAAAHCAAAAIQACAAAAAQAAAa4AAAAUAAAAQmlpbmYAAAAAAAIAAAAaaW5mZQIAAAAAAQAAYXYwMUNvbG9yAAAAABppbmZlAgAAAAACAABhdjAxQWxwaGEAAAAAGmlyZWYAAAAAAAAADmF1eGwAAgABAAEAAADDaXBycAAAAJ1pcGNvAAAAFGlzcGUAAAAAAAAAAQAAAAEAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAAA5waXhpAAAAAAEIAAAADGF2MUOBABwAAAAAOGF1eEMAAAAAdXJuOm1wZWc6bXBlZ0I6Y2ljcDpzeXN0ZW1zOmF1eGlsaWFyeTphbHBoYQAAAAAeaXBtYQAAAAAAAAACAAEEAQKDBAACBAEFhgcAAAA9bWRhdBIACgQYAAYVMgoYACihAAIhHctgEgAKCBgABogIaDQgMhMZR4eGIYeeeeaAAACQQMkcYUK+";
  });
  const USOS = new Map();
  function tomar(url) { USOS.set(url, (USOS.get(url) || 0) + 1); }
  function soltar(url) {
    const n = (USOS.get(url) || 1) - 1;
    if (n > 0) { USOS.set(url, n); return; }
    USOS.delete(url);
    if (tactil) { LISTAS.delete(url); IMAGENES.delete(url); }
  }

  // Copias optimizadas compartidas: si dos vistas necesitan el mismo fotograma al mismo tamaño
  // (por ejemplo, la pantalla completa precargada y la que se abre después), se usan las mismas.
  const COPIAS = new Map();   // "carpeta|recorte|tamaño" -> { lista, pendientes, usuarios, fija }

  // Cola compartida por todos los visores: las copias reducidas se preparan de a una,
  // en los ratos libres, para que la página nunca se congele mientras cargan.
  const cola = [];
  let ocupada = false;
  // Mientras está la pantalla de carga se procesan sin pausas; después, en los ratos libres
  const enCarga = () => document.body && document.body.classList.contains("cargando");
  const libre = (f) => (enCarga() || !window.requestIdleCallback ? setTimeout(f, 0) : requestIdleCallback(f, { timeout: 120 }));
  function encolar(tarea) {
    cola.push(tarea);
    if (!ocupada) siguiente();
  }
  function siguiente() {
    const t = cola.shift();
    if (!t) { ocupada = false; return; }
    ocupada = true;
    libre(() => t().catch(() => {}).then(siguiente));
  }

  class Visor360 {
    constructor(raiz, op) {
      this.op = Object.assign(
        {
          inicio: 0,
          ext: "png",
          sensibilidad: 6,      // píxeles de arrastre por fotograma
          invertir: true,        // igual que el visor de KeyShot
          autoRotar: true,
          velocidadAuto: 0.016,  // fotogramas por milisegundo (una vuelta ≈ 3,75 s)
          zoomMax: 2.4,
          brasas: false,
          pantallaCompleta: null // url para el botón de pantalla completa
        },
        op
      );
      this.ligero = tactil;   // soltar los originales cuando ya hay copia
      this.raiz = raiz;
      this.vivo = true;
      this.observadores = [];
      this.n = this.op.cantidad;
      this.pos = this.op.inicio;
      this.vel = 0;
      this.sentido = 1;   // el giro automático sigue la dirección del último arrastre (1: la de siempre)
      this.zoom = 1;
      this.foco = { x: 0.5, y: 0.45 };
      this.imgs = new Array(this.n);
      this.tiene = new Array(this.n);   // fotogramas ya descargados (aunque se haya soltado el original)
      this.cargadas = 0;
      this.autoActivo = this.op.autoRotar && !reducido;
      this.ultimaInteraccion = 0;
      this.construir();
      // Fotogramas en la tarjeta gráfica (KTX2): reemplazan a las copias livianas al arrastrar con zoom y en celular
      // (las vistas de precarga, invisibles, no la usan: solo preparan sus copias)
      this.gpu = window.GPU_FOTOGRAMAS && window.GPU_FOTOGRAMAS.disponible && this.op.ktx2 && !raiz.closest(".modal--precarga") ? window.GPU_FOTOGRAMAS : null;
      if (this.gpu) {
        const partes = (n) => [...Array(n === "escritorio" ? 10 : 5).keys()].map((k) => `${this.op.carpeta}/ktx2/${n}-${k}.ktx2`);
        this.gpu.registrar(this.op.carpeta, { escritorio: partes("escritorio"), movil: partes("movil") });
      }
      // Con tarjeta gráfica (celular y escritorio), el visor se dibuja con sus fotogramas comprimidos: no
      // descarga las imágenes ni prepara copias. El zoom sigue igual: al acercarse se usa la textura y, cuando
      // se detiene, la versión en alta del ángulo. Si la tarjeta no puede con este visor, se cargan las
      // imágenes de siempre.
      this.soloGPU = !!this.gpu;
      if (!this.soloGPU) this.iniciarCarga();
      this.constructorFin();
    }

    iniciarCarga() {
      if (this.cargaIniciada) return;
      this.cargaIniciada = true;
      this.soloGPU = false;
      if (this.op.avif) soporteAvif.then((si) => { if (si) this.op.ext = "avif"; if (this.vivo) this.cargar(); });
      else this.cargar();
    }

    constructorFin() {
      this.eventos();
      this.ciclo = this.ciclo.bind(this);
      this.tPrevio = performance.now();
      requestAnimationFrame(this.ciclo);
    }

    construir() {
      const r = this.raiz;
      r.classList.add("escenario");
      r.innerHTML = `
        ${this.op.brasas ? '<canvas class="escenario__brasas" aria-hidden="true"></canvas>' : ""}
        <div class="escenario__halo" aria-hidden="true"></div>
        <canvas class="escenario__modelo" role="img"></canvas>
        <div class="escenario__carga"><span></span><em>Cargando 0%</em></div>
        <div class="escenario__pista">${ICONOS.mano}<span>Arrastra para girar</span></div>
        <div class="escenario__angulo" aria-hidden="true"><i></i></div>
        <div class="escenario__controles">
          <button type="button" data-accion="auto" aria-label="Pausar giro automático">${this.autoActivo ? ICONOS.pausa : ICONOS.play}</button>
          <button type="button" data-accion="menos" aria-label="Alejar">${ICONOS.menos}</button>
          <button type="button" data-accion="mas" aria-label="Acercar">${ICONOS.mas}</button>
          <button type="button" data-accion="reiniciar" aria-label="Volver a la vista inicial">${ICONOS.reiniciar}</button>
          ${this.op.alAmpliar ? `<button type="button" data-accion="ampliar" aria-label="Ver a pantalla completa">${ICONOS.completa}</button>` : ""}
        </div>`;
      this.lienzo = r.querySelector(".escenario__modelo");
      this.lienzo.setAttribute("aria-label", this.op.titulo || "Modelo 3D");
      this.ctx = this.lienzo.getContext("2d");
      this.carga = r.querySelector(".escenario__carga");
      this.pista = r.querySelector(".escenario__pista");
      this.barra = r.querySelector(".escenario__angulo i");
      this.btnAuto = r.querySelector('[data-accion="auto"]');
      if (this.op.brasas && !reducido) this.iniciarBrasas(r.querySelector(".escenario__brasas"));

      this.ajustar = this.ajustar.bind(this);
      const ro = new ResizeObserver(this.ajustar);
      ro.observe(r);
      this.observadores.push(ro);
      this.ajustar();
    }

    destruir() {
      this.vivo = false;
      this.observadores.forEach((o) => o.disconnect());
      this.imgs.forEach((im, i) => im && soltar(this.ruta(i)));
      this.imgs = [];
      this.soltarCopias();
      this.raiz.innerHTML = "";
    }

    ruta(i) {
      return `${this.op.carpeta}/0_${i}.${this.op.ext}`;
    }

    // Fotograma en alta resolución (si el visor tiene carpeta "alta")
    rutaAlta(i) {
      return this.op.alta ? `${this.op.alta}/0_${i}.${this.op.ext}` : null;
    }

    cargar() {
      // Primero el fotograma inicial, luego el resto en orden de cercanía
      const orden = [this.op.inicio];
      for (let d = 1; orden.length < this.n; d++) {
        orden.push((this.op.inicio + d) % this.n);
        if (orden.length < this.n) orden.push((this.op.inicio - d + this.n) % this.n);
      }
      const recibir = (i, im, url) => {
        if (!this.vivo) return soltar(url);
        if (im) { this.imgs[i] = im; this.tiene[i] = true; }
        else soltar(url);
        this.cargadas++;
        this.carga.querySelector("em").textContent = `Cargando ${Math.round((this.cargadas / this.n) * 100)}%`;
        this.carga.querySelector("span").style.setProperty("--p", this.cargadas / this.n);
        if (this.cargadas === this.n) this.raiz.classList.add("es-listo");
        this.prepararCopia(i);
        this.sucio = true;
      };
      orden.forEach((i) => {
        const url = this.ruta(i);
        tomar(url);
        if (LISTAS.has(url)) recibir(i, LISTAS.get(url), url);   // ya precargada: sin espera
        else obtenerImagen(url).then((im) => recibir(i, im, url));
      });
    }

    // Avance de 0 a 1: mitad descarga/decodificación, mitad copias optimizadas
    progreso() {
      if (this.soloGPU) return 1;   // su avance lo cuenta la descarga de las texturas (GPU_FOTOGRAMAS)
      const copias = this.copias ? this.copias.filter(Boolean).length : 0;
      const sinCopias = !window.createImageBitmap;
      return sinCopias ? this.cargadas / this.n : (this.cargadas / this.n) * 0.5 + (copias / this.n) * 0.5;
    }

    estaListo() {
      return this.progreso() >= 0.999;
    }

    // Tamaño (en píxeles del dispositivo) al que se dibuja el modelo sin zoom
    medidaDibujo() {
      const rc = this.op.recorte || { x: 0, y: 0, ancho: this.op.ancho, alto: this.op.alto };
      const esc = Math.min(this.w / rc.ancho, this.h / rc.alto, this.op.maxEscala || Infinity);
      const dpr = Math.min(this.dpr || 1, this.op.dprCopias || 2);
      const f = Math.min(1, esc * dpr);   // nunca más grande que el fotograma original
      return { rc, ancho: Math.max(1, Math.round(rc.ancho * f)), alto: Math.max(1, Math.round(rc.alto * f)) };
    }

    // Copia ya recortada y reducida al tamaño en pantalla: dibujarla cuesta muy poco
    prepararCopia(i) {
      if (!window.createImageBitmap || !this.imgs[i] || !this.w) return;
      const m = this.medidaDibujo();
      const clave = `${this.op.carpeta}|${m.rc.x},${m.rc.y},${m.rc.ancho},${m.rc.alto}|${m.ancho}x${m.alto}`;
      if (this.claveCopias !== clave) {
        this.soltarCopias();
        let e = COPIAS.get(clave);
        if (!e) { e = { lista: new Array(this.n), pendientes: new Array(this.n), usuarios: new Set(), fija: false }; COPIAS.set(clave, e); }
        e.usuarios.add(this);
        if (this.op.fijarCopias) e.fija = true;
        this.entradaCopias = e;
        this.copias = e.lista;
        this.claveCopias = clave;
      }
      const e = this.entradaCopias;
      if (e.lista[i]) return this.soltarOriginal(i);
      if (e.pendientes[i]) return;
      e.pendientes[i] = true;
      const img = this.imgs[i];
      encolar(() => {
        if (COPIAS.get(clave) !== e) return Promise.resolve();
        return createImageBitmap(img, m.rc.x, m.rc.y, m.rc.ancho, m.rc.alto, {
          resizeWidth: m.ancho, resizeHeight: m.alto, resizeQuality: "high"
        }).then((bmp) => {
          if (COPIAS.get(clave) !== e) return bmp.close && bmp.close();
          e.lista[i] = bmp;
          e.usuarios.forEach((v) => { v.sucio = true; v.soltarOriginal(i); });
        });
      });
    }

    // En pantallas táctiles, una vez lista la copia, el original ya no se guarda
    soltarOriginal(i) {
      if (!this.ligero || !this.imgs[i]) return;
      this.imgs[i] = null;
      soltar(this.ruta(i));
    }

    // Vuelve a pedir un original soltado (por ejemplo, al girar el teléfono cambia el tamaño de las copias)
    recargarOriginal(i) {
      if (this.recargando && this.recargando.has(i)) return;
      (this.recargando = this.recargando || new Set()).add(i);
      const url = this.ruta(i);
      tomar(url);
      obtenerImagen(url).then((im) => {
        this.recargando.delete(i);
        if (!this.vivo || !im) return soltar(url);
        if (this.imgs[i]) return soltar(url);
        this.imgs[i] = im;
        this.prepararCopia(i);
      });
    }

    soltarCopias() {
      const e = this.entradaCopias;
      if (!e) return;
      e.usuarios.delete(this);
      if (!e.usuarios.size && !e.fija) {
        e.lista.forEach((c) => c && c.close && c.close());
        COPIAS.delete(this.claveCopias);
      }
      this.entradaCopias = null;
      this.copias = null;
      this.claveCopias = null;
    }

    rehacerCopias() {
      clearTimeout(this.esperaCopias);
      this.esperaCopias = setTimeout(() => {
        for (let i = 0; i < this.n; i++) {
          if (this.imgs[i]) this.prepararCopia(i);
          else if (this.tiene[i] && !(this.copias && this.copias[i])) this.recargarOriginal(i);
        }
      }, 150);
    }

    ajustar() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { width, height } = this.raiz.getBoundingClientRect();
      this.w = width;
      this.h = height;
      this.dpr = dpr;
      this.rehacerCopias();
      this.lienzo.width = Math.round(width * dpr);
      this.lienzo.height = Math.round(height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.sucio = true;
    }

    interactuar() {
      this.ultimaInteraccion = performance.now();
      this.raiz.classList.add("ya-interactuo");
    }

    eventos() {
      const l = this.lienzo;
      let arrastre = null;

      l.addEventListener("pointerdown", (e) => {
        arrastre = { x: e.clientX, y: e.clientY, pos: this.pos, fy: this.foco.y, t: performance.now(), ultX: e.clientX };
        this.vel = 0;
        l.setPointerCapture(e.pointerId);
        this.raiz.classList.add("arrastrando");
        this.interactuar();
      });

      l.addEventListener("pointermove", (e) => {
        if (!arrastre) return;
        const signo = this.op.invertir ? -1 : 1;
        const ahora = performance.now();
        const dt = Math.max(ahora - arrastre.t, 1);
        const paso = ((e.clientX - arrastre.ultX) / this.op.sensibilidad) * signo;
        this.vel = 0.8 * this.vel + 0.2 * (paso / dt);
        arrastre.t = ahora;
        arrastre.ultX = e.clientX;
        this.pos = arrastre.pos + ((e.clientX - arrastre.x) / this.op.sensibilidad) * signo;
        // Con zoom, el movimiento vertical sube o baja la vista
        if (this.zoom > 1.02) this.desplazarVertical(arrastre.fy, e.clientY - arrastre.y);
        this.sucio = true;
        this.interactuar();
      });

      const soltar = () => {
        if (!arrastre) return;
        const d = this.pos - arrastre.pos, base = this.op.invertir ? 1 : -1;
        if (Math.abs(d) >= 1) this.sentido = Math.sign(d) === base ? 1 : -1;
        arrastre = null;
        this.raiz.classList.remove("arrastrando");
        this.interactuar();
      };
      l.addEventListener("pointerup", soltar);
      l.addEventListener("pointercancel", soltar);

      l.addEventListener("dblclick", (e) => {
        const r = l.getBoundingClientRect();
        if (this.zoom > 1.05) this.ponerZoom(1);
        else this.ponerZoom(2, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
        this.interactuar();
      });

      // Rueda: solo acerca con Ctrl/⌘ para no secuestrar el scroll de la página
      l.addEventListener(
        "wheel",
        (e) => {
          if (!(e.ctrlKey || e.metaKey)) {
            // Con zoom en pantalla completa, la rueda sube o baja la vista
            if (this.op.ruedaVertical && this.zoom > 1.02) {
              e.preventDefault();
              this.desplazarVertical(this.foco.y, -e.deltaY);
              this.interactuar();
            }
            return;
          }
          e.preventDefault();
          const r = l.getBoundingClientRect();
          this.ponerZoom(this.zoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
          this.interactuar();
        },
        { passive: false }
      );

      this.raiz.addEventListener("click", (e) => {
        const b = e.target.closest("button[data-accion]");
        if (!b) return;
        const a = b.dataset.accion;
        if (a === "ampliar") { this.op.alAmpliar(); return; }
        if (a === "auto") this.alternarAuto();
        if (a === "mas") this.ponerZoom(this.zoom * 1.3);
        if (a === "menos") this.ponerZoom(this.zoom / 1.3);
        if (a === "reiniciar") {
          this.ponerZoom(1);
          this.objetivo = this.op.inicio;
        }
        this.interactuar();
      });

      // Teclado
      this.lienzo.tabIndex = 0;
      this.lienzo.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") this.pos += this.op.invertir ? 1 : -1;
        else if (e.key === "ArrowRight") this.pos += this.op.invertir ? -1 : 1;
        else if (e.key === "ArrowUp" && this.zoom > 1.02) this.desplazarVertical(this.foco.y, 40);
        else if (e.key === "ArrowDown" && this.zoom > 1.02) this.desplazarVertical(this.foco.y, -40);
        else return;
        e.preventDefault();
        this.sucio = true;
        this.interactuar();
      });

      // Pausar cuando no se ve
      const io = new IntersectionObserver(([en]) => (this.visible = en.isIntersecting));
      io.observe(this.raiz);
      this.observadores.push(io);
    }

    alternarAuto() {
      this.autoActivo = !this.autoActivo;
      this.btnAuto.innerHTML = this.autoActivo ? ICONOS.pausa : ICONOS.play;
      this.btnAuto.setAttribute("aria-label", this.autoActivo ? "Pausar giro automático" : "Activar giro automático");
    }

    ponerZoom(z, fx, fy) {
      const antes = this.zoom;
      this.zoom = Math.min(this.op.zoomMax, Math.max(1, z));
      if (fx != null) this.foco = { x: fx, y: fy };
      if (this.zoom === 1) this.foco = { x: 0.5, y: 0.45 };
      const conZoom = this.zoom > 1.02;
      // con zoom, el gesto vertical en pantallas táctiles mueve la vista en vez de la página
      this.lienzo.style.touchAction = conZoom ? "none" : "";
      this.raiz.classList.toggle("con-zoom", conZoom);
      if (conZoom && antes <= 1.02) this.avisar("Arrastra arriba o abajo para desplazar");
      this.sucio = true;
    }

    // Mueve la vista hacia arriba o abajo: "desde" es la posición inicial del foco (0–1)
    // y "dy" los píxeles que se movió el puntero (positivo = hacia abajo, muestra la parte de arriba)
    desplazarVertical(desde, dy) {
      const z = Math.max(this.zoom, 1.0001);
      const y = desde - dy / (this.h * (z - 1));
      this.foco = { x: this.foco.x, y: Math.min(1, Math.max(0, y)) };
      this.sucio = true;
    }

    // Mensaje breve en la pista del visor
    avisar(texto) {
      const span = this.pista.querySelector("span");
      if (!this.textoPista) this.textoPista = span.textContent;
      span.textContent = texto;
      this.raiz.classList.add("mostrar-pista");
      clearTimeout(this.esperaPista);
      this.esperaPista = setTimeout(() => {
        this.raiz.classList.remove("mostrar-pista");
        setTimeout(() => (span.textContent = this.textoPista), 600);
      }, 2600);
    }

    ciclo(t) {
      if (!this.vivo) return;
      const dt = Math.min(t - this.tPrevio, 50);
      this.tPrevio = t;

      if (this.visible !== false && !document.body.classList.contains("cargando")) {
        if (this.gpu) {
          this.gpu.asegurar(this.op.carpeta);
          const listo = this.gpu.listo(this.op.carpeta);
          if (listo !== this.gpuListo) { this.gpuListo = listo; this.sucio = true; }
          if (this.soloGPU) {
            if (listo) { this.raiz.classList.add("es-listo"); this.esperaGPU = 0; }
            // si la tarjeta no la tiene lista tras un momento a la vista, se cargan las imágenes de siempre
            else if (this.gpu.estado && this.gpu.estado().fallo) this.iniciarCarga();
            else if (!this.esperaGPU) this.esperaGPU = t;
            else if (t - this.esperaGPU > 4000) this.iniciarCarga();
          }
        }
        const quieto = t - this.ultimaInteraccion > 3500;
        const arrastrando = this.raiz.classList.contains("arrastrando");

        if (this.objetivo != null) {
          // Volver suave a la vista inicial por el camino más corto
          let d = ((this.objetivo - this.pos) % this.n + this.n * 1.5) % this.n - this.n / 2;
          this.pos += d * 0.12;
          if (Math.abs(d) < 0.05) this.objetivo = null;
          this.sucio = true;
        } else if (!arrastrando && Math.abs(this.vel) > 0.0004) {
          this.pos += this.vel * dt;
          this.vel *= Math.pow(0.94, dt / 16);
          this.fundir = true;
          this.sucio = true;
        } else if (!arrastrando && this.autoActivo && quieto && (this.cargadas === this.n || (this.soloGPU && this.gpuListo)) && this.zoom <= 1.02) {   // con zoom no gira solo
          this.pos += this.op.velocidadAuto * dt * (this.op.invertir ? 1 : -1) * this.sentido;
          this.fundir = true;
          this.sucio = true;
        } else if (!arrastrando) {
          // Al detenerse, encaja suavemente en el fotograma más cercano (nunca queda una mezcla quieta)
          const destino = Math.round(this.pos);
          const d = destino - this.pos;
          if (Math.abs(d) > 0.01) { this.pos += d * Math.min(1, dt / 90); this.fundir = true; this.sucio = true; }
          else if (this.pos !== destino || this.fundir) { this.pos = destino; this.fundir = false; this.sucio = true; }
        } else {
          this.fundir = false;   // arrastrando: se sigue al dedo fotograma a fotograma
        }

        // Zoom suave
        this.zoomVisible = this.zoomVisible || 1;
        const dz = this.zoom - this.zoomVisible;
        if (Math.abs(dz) > 0.001) {
          this.zoomVisible += dz * 0.18;
          this.sucio = true;
        }

        if (this.sucio) this.dibujar();
      }
      requestAnimationFrame(this.ciclo);
    }

    dibujar() {
      this.sucio = false;
      const { ctx, w, h } = this;
      ctx.clearRect(0, 0, w, h);

      const n = this.n;
      const base = Math.floor(this.pos);
      const frac = this.pos - base;
      const i0 = ((base % n) + n) % n;
      const i1 = (i0 + 1) % n;
      const cerca = frac < 0.5 ? i0 : i1;

      // Con zoom, el ángulo que se está mirando se pide enseguida en alta resolución y, cuando llega,
      // se adelantan los vecinos para que al girar ya estén listos
      const conAlta = this.op.alta && this.zoom > 1.02;
      if (conAlta) {
        if (cerca !== this.cercaAlta) {
          this.cercaAlta = cerca;
          clearTimeout(this.esperaAlta);
          this.esperaAlta = setTimeout(() => {
            if (!this.vivo || this.cercaAlta !== cerca || !(this.zoom > 1.02)) return;
            pedirAlta(this.rutaAlta(cerca), () => {
              if (!this.vivo) return;
              this.sucio = true;
              if (this.cercaAlta !== cerca || !(this.zoom > 1.02)) return;
              for (let d = 1; d <= VECINOS; d++) {
                pedirAlta(this.rutaAlta((cerca + d) % this.n), () => {});
                pedirAlta(this.rutaAlta((cerca - d + this.n) % this.n), () => {});
              }
            });
          }, 50);
        }
      } else if (this.cercaAlta != null) {
        this.cercaAlta = null;
        clearTimeout(this.esperaAlta);
      }
      this.barra.style.transform = `translateX(${(cerca / (n - 1)) * 900}%)`;

      // Un fotograma se puede dibujar si está su original, su copia o la textura en la tarjeta gráfica
      const enGPU = this.gpu && this.gpu.listo(this.op.carpeta);
      const hay = (i) => enGPU || !!(this.imgs[i] || (this.copias && this.copias[i]));
      let j0 = i0;
      if (!hay(j0)) {
        // Mientras carga, mostrar el fotograma listo más cercano
        j0 = -1;
        for (let d = 1; d < n && j0 < 0; d++) {
          if (hay((i0 + d) % n)) j0 = (i0 + d) % n;
          else if (hay((i0 - d + n) % n)) j0 = (i0 - d + n) % n;
        }
      }
      if (j0 < 0) return;

      const rc = this.op.recorte || { x: 0, y: 0, ancho: this.op.ancho, alto: this.op.alto };
      const esc = Math.min(w / rc.ancho, h / rc.alto, this.op.maxEscala || Infinity);
      const dw = rc.ancho * esc;
      const dh = rc.alto * esc;
      const z = this.zoomVisible || 1;
      const fx = this.foco.x * w;
      const fy = this.foco.y * h;
      const x = (w - dw) / 2;
      const y = this.op.alinear === "abajo" ? h - dh : (h - dh) / 2;

      // Sin zoom se usan las copias reducidas (rápidas); con zoom, la versión en alta resolución
      // si ya llegó, si no el original y, si se soltó (pantallas táctiles), la copia
      // Con los fotogramas en la tarjeta gráfica: se usan con zoom (mientras llega la versión en alta de ese
      // ángulo) y, en celular, siempre en lugar de las copias reducidas
      const gpu = this.gpu && this.gpu.listo(this.op.carpeta);
      const visible = { x: fx - fx / z, y: fy - fy / z, w: w / z, h: h / z };
      const fuenteGPU = { x: rc.x / this.op.ancho, y: rc.y / this.op.alto, w: rc.ancho / this.op.ancho, h: rc.alto / this.op.alto };
      const conGPU = (i) => gpu && this.gpu.pintar(ctx, this.op.carpeta, i, fuenteGPU, { x, y, w: dw, h: dh }, visible, (this.dpr || 1) * z);
      const pintar = (i) => {
        const copia = this.copias && this.copias[i];
        if (copia && z < 1.02 && !gpu) return ctx.drawImage(copia, x, y, dw, dh);
        const alta = z >= 1.02 && this.op.alta && altaLista(this.rutaAlta(i));
        if (!alta && conGPU(i)) return;
        const fuente = alta || this.imgs[i];
        if (!fuente) return copia && ctx.drawImage(copia, x, y, dw, dh);
        const f = (fuente.naturalWidth || this.op.ancho) / this.op.ancho;   // el recorte está en píxeles del fotograma normal
        ctx.drawImage(fuente, rc.x * f, rc.y * f, rc.ancho * f, rc.alto * f, x, y, dw, dh);
      };

      ctx.save();
      ctx.translate(fx, fy);
      ctx.scale(z, z);
      ctx.translate(-fx, -fy);

      // Sombra de contacto bajo los pies (solo si los pies están dentro del recorte)
      const pies = this.op.alto * (this.op.suelo || 0.885);
      if (pies <= rc.y + rc.alto) {
        const sy = y + (pies - rc.y) * esc;
        const radio = this.op.ancho * esc * 0.28;
        if (!this.sombra || this.sombra.r !== Math.round(radio)) {
          // la sombra se dibuja una vez y se reutiliza
          const c = document.createElement("canvas");
          c.width = Math.max(2, Math.round(radio * 2));
          c.height = Math.max(2, Math.round(radio * 0.32));
          const g2 = c.getContext("2d");
          g2.translate(c.width / 2, c.height / 2);
          g2.scale(1, 0.16);
          const g = g2.createRadialGradient(0, 0, 0, 0, 0, radio);
          g.addColorStop(0, "rgba(0,0,0,0.55)");
          g.addColorStop(0.5, "rgba(0,0,0,0.22)");
          g.addColorStop(1, "rgba(0,0,0,0)");
          g2.fillStyle = g;
          g2.beginPath();
          g2.arc(0, 0, radio, 0, Math.PI * 2);
          g2.fill();
          this.sombra = { c, r: Math.round(radio) };
        }
        ctx.drawImage(this.sombra.c, w / 2 - this.sombra.c.width / 2, sy - this.sombra.c.height / 2);
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      // Fundido sutil: la mayor parte del tiempo se ve un fotograma nítido y solo en el
      // tramo central del paso entre dos fotogramas se mezclan brevemente (suaviza el salto sin verse doble)
      const mezcla = frac <= 0.38 ? 0 : frac >= 0.62 ? 1 : ((t) => t * t * (3 - 2 * t))((frac - 0.38) / 0.24);
      if (this.fundir && hay(i1) && mezcla > 0 && mezcla < 1 && hay(i0)) {
        ctx.globalAlpha = 1 - mezcla;
        pintar(i0);
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = mezcla;
        pintar(i1);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
      } else {
        pintar(frac < 0.5 || !hay(i1) ? j0 : i1);
      }
      ctx.restore();

      // Desvanecido hacia los bordes, hecho dentro del lienzo (más barato que una máscara CSS)
      const dv = this.op.desvanecer;
      if (dv) {
        ctx.globalCompositeOperation = "destination-in";
        if (dv.izquierda) {
          if (!this.gradIzq || this.gradIzq.w !== w) {
            const g = ctx.createLinearGradient(0, 0, w * dv.izquierda, 0);
            g.addColorStop(0, "rgba(0,0,0,0)");
            g.addColorStop(1, "rgba(0,0,0,1)");
            this.gradIzq = { g, w };
          }
          ctx.fillStyle = this.gradIzq.g;
          ctx.fillRect(0, 0, w, h);
        }
        if (dv.derecha) {
          if (!this.gradDer || this.gradDer.w !== w) {
            const g = ctx.createLinearGradient(w * (1 - dv.derecha), 0, w, 0);
            g.addColorStop(0, "rgba(0,0,0,1)");
            g.addColorStop(1, "rgba(0,0,0,0)");
            this.gradDer = { g, w };
          }
          ctx.fillStyle = this.gradDer.g;
          ctx.fillRect(0, 0, w, h);
        }
        if (dv.abajo) {
          if (!this.gradAbajo || this.gradAbajo.h !== h) {
            const g = ctx.createLinearGradient(0, h * (1 - dv.abajo), 0, h);
            g.addColorStop(0, "rgba(0,0,0,1)");
            g.addColorStop(1, "rgba(0,0,0,0)");
            this.gradAbajo = { g, h };
          }
          ctx.fillStyle = this.gradAbajo.g;
          ctx.fillRect(0, 0, w, h);
        }
        ctx.globalCompositeOperation = "source-over";
      }
    }

    iniciarBrasas(c) {
      const ctx = c.getContext("2d");
      let W = 0, H = 0;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const ajustar = () => {
        const r = c.getBoundingClientRect();
        W = r.width; H = r.height;
        c.width = W * dpr; c.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      const ro = new ResizeObserver(ajustar);
      ro.observe(c);
      this.observadores.push(ro);
      ajustar();

      const nueva = (inicio) => ({
        x: Math.random() * W,
        y: inicio ? Math.random() * H : H + 10,
        r: 0.6 + Math.random() * 1.8,
        v: 0.15 + Math.random() * 0.45,
        osc: Math.random() * Math.PI * 2,
        vida: 0.4 + Math.random() * 0.6
      });
      const brasas = Array.from({ length: 46 }, () => nueva(true));
      // sprite de una chispa, dibujado una sola vez
      const chispa = document.createElement("canvas");
      chispa.width = chispa.height = 32;
      const cg = chispa.getContext("2d");
      const gr = cg.createRadialGradient(16, 16, 0, 16, 16, 16);
      gr.addColorStop(0, "rgba(205,212,255,1)");
      gr.addColorStop(0.4, "rgba(43,69,255,0.65)");
      gr.addColorStop(1, "rgba(0,0,255,0)");
      cg.fillStyle = gr;
      cg.fillRect(0, 0, 32, 32);

      const paso = () => {
        if (!this.vivo) return;
        if (this.visible !== false && !document.body.classList.contains("cargando")) {
          ctx.globalAlpha = 1;
          ctx.clearRect(0, 0, W, H);
          ctx.globalCompositeOperation = "lighter";
          for (const b of brasas) {
            b.y -= b.v;
            b.osc += 0.02;
            b.x += Math.sin(b.osc) * 0.3;
            const alto = 1 - b.y / H;
            const a = Math.max(0, b.vida * (1 - alto * 0.9));
            if (b.y < -10 || a <= 0.01) Object.assign(b, nueva(false));
            const r4 = b.r * 4;
            ctx.globalAlpha = a;
            ctx.drawImage(chispa, b.x - r4, b.y - r4, r4 * 2, r4 * 2);
          }
        }
        requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    }
  }

  window.Visor360 = Visor360;
})();
