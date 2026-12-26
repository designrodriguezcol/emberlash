(function () {
  const P = window.PROYECTO;
  if (!P) return;

  const leer = (ruta) => ruta.split(".").reduce((o, k) => (o == null ? o : o[k]), P);
  const el = (tag, clase, texto) => {
    const n = document.createElement(tag);
    if (clase) n.className = clase;
    if (texto != null) n.textContent = texto;
    return n;
  };

  // Campos de texto simples
  document.querySelectorAll("[data-campo]").forEach((n) => {
    const v = leer(n.dataset.campo);
    n.textContent = Array.isArray(v) ? v.map((x) => x.nombre || x).join(" · ") : v ?? "";
  });

  // Todos los enlaces al portafolio
  document.querySelectorAll("[data-portafolio]").forEach((a) => {
    a.href = P.autor.portafolio;
  });

  // Carpeta de editables
  document.querySelectorAll("[data-editables]").forEach((a) => {
    if (P.editables) a.href = P.editables;
    else a.remove();
  });

  // Enlaces a la academia
  document.querySelectorAll("[data-academia]").forEach((a) => {
    a.href = P.academia.web;
  });

  const visores = P.visores || [];
  const porId = Object.fromEntries(visores.map((v) => [v.id, v]));

  // ---------- Ventana flotante a pantalla completa ----------
  let modalAbierto = null;
  function abrirModal(titulo, construir) {
    if (modalAbierto) modalAbierto.cerrar();
    const previo = document.activeElement;
    const modal = el("div", "modal");
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", titulo);
    const cab = el("div", "modal__cabecera");
    cab.append(el("p", "modal__titulo", titulo));
    const x = el("button", "modal__cerrar");
    x.type = "button";
    x.setAttribute("aria-label", "Cerrar");
    x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    cab.append(x);
    const cuerpo = el("div", "modal__cuerpo");
    modal.append(cab, cuerpo);
    document.body.append(modal);
    document.documentElement.classList.add("modal-abierto");
    const limpiar = construir(cuerpo) || (() => {});

    const cerrar = () => {
      limpiar();
      document.removeEventListener("keydown", teclas);
      modal.classList.remove("modal--visible");
      document.documentElement.classList.remove("modal-abierto");
      setTimeout(() => modal.remove(), 250);
      modalAbierto = null;
      if (previo && previo.focus) previo.focus();
    };
    const teclas = (e) => {
      if (e.key === "Escape") cerrar();
      if (e.key === "Tab") { e.preventDefault(); x.focus(); } // el foco se queda en la ventana
    };
    x.addEventListener("click", cerrar);
    modal.addEventListener("click", (e) => { if (e.target === modal || e.target === cuerpo) cerrar(); });
    document.addEventListener("keydown", teclas);
    requestAnimationFrame(() => modal.classList.add("modal--visible"));
    x.focus();
    modalAbierto = { cerrar };
    return modalAbierto;
  }

  // En pantallas táctiles las copias de pantalla completa usan algo menos de densidad para cuidar la memoria
  const tactil = window.matchMedia("(pointer: coarse)").matches;
  const opcionesCompleta = (v) => Object.assign({}, v, { brasas: true, dprCopias: tactil ? 1.25 : 2, fijarCopias: true, ruedaVertical: true });

  function verVisorCompleto(v) {
    abrirModal(`${P.titulo} — ${v.titulo}`, (cuerpo) => {
      const escena = el("div", "modal__escena");
      cuerpo.append(escena);
      const visor = new Visor360(escena, opcionesCompleta(v));
      if (window.EMBERLASH) window.EMBERLASH.abierto = visor;
      return () => visor.destruir();
    });
  }

  // Precarga invisible de la pantalla completa de cada visor, con el tamaño exacto de esta pantalla:
  // así, al abrirla, sus copias optimizadas ya están listas.
  function precargarCompletas() {
    const unicos = [...new Map((P.visores || []).map((v) => [v.carpeta, v])).values()];
    return unicos.map((v) => {
      const m = el("div", "modal modal--precarga");
      m.setAttribute("aria-hidden", "true");
      m.inert = true;
      const cab = el("div", "modal__cabecera");
      cab.append(el("p", "modal__titulo", `${P.titulo} — ${v.titulo}`), el("span", "modal__cerrar"));
      const cuerpo = el("div", "modal__cuerpo");
      const escena = el("div", "modal__escena");
      cuerpo.append(escena);
      m.append(cab, cuerpo);
      document.body.append(m);
      return { caja: m, visor: new Visor360(escena, opcionesCompleta(v)) };
    });
  }

  function crearVideo(datos, etiqueta) {
    const v = document.createElement("video");
    v.muted = true;            // silenciado: requisito para reproducir solo
    v.defaultMuted = true;
    v.loop = true;
    v.autoplay = true;
    v.playsInline = true;
    v.controls = false;
    v.disablePictureInPicture = true;
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
    v.setAttribute("webkit-playsinline", "");
    v.setAttribute("disableremoteplayback", "");
    v.setAttribute("controlslist", "nodownload nofullscreen noremoteplayback");
    v.setAttribute("aria-label", etiqueta);
    v.preload = "auto";
    if (datos.poster) v.poster = datos.poster;
    v.src = datos.src;
    v.addEventListener("contextmenu", (e) => e.preventDefault());
    return v;
  }

  const ICONO_AMPLIAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v2H6v4H4zm10 0h6v6h-2V6h-4zM4 14h2v4h4v2H4zm14 0h2v6h-6v-2h4z"/></svg>';

  // Portada: visor principal con brasas
  const vPortada = porId[P.visorPortada] || visores[visores.length - 1];
  if (vPortada && document.getElementById("visor-principal")) {   // la portada por secciones la dibuja portada-scroll.js
    var visorPortada = new Visor360(document.getElementById("visor-principal"), Object.assign({}, vPortada, {
      brasas: true,
      maxEscala: 1,          // nunca más grande que el fotograma real
      dprCopias: tactil ? 1.5 : 2,   // en celular, copias algo más livianas: con 120 fotogramas cuidan la memoria
      alAmpliar: () => verVisorCompleto(vPortada)
    }));
    // En pantallas anchas: de los muslos para arriba; en celular: más cerrado, sin los brazos
    const ancha = window.matchMedia("(min-width: 901px)");
    const encuadre = () => {
      visorPortada.op.recorte = ancha.matches ? P.portadaRecorte : P.portadaRecorteMovil || null;
      visorPortada.op.alinear = "abajo";
      visorPortada.op.desvanecer = ancha.matches
        ? { izquierda: 0.16, abajo: 0.18 }
        : { izquierda: 0.1, derecha: 0.1, abajo: 0.34 };   // en celular el texto va encima de la parte baja
      visorPortada.gradIzq = visorPortada.gradDer = visorPortada.gradAbajo = null;
      visorPortada.rehacerCopias();
      visorPortada.sucio = true;
    };
    ancha.addEventListener("change", encuadre);
    encuadre();
  }

  // ---------- Persiana diagonal entre dos imágenes ----------
  // Se mueve con el mouse (al pasar), con el dedo (arrastrando) o con las flechas del teclado,
  // y cuando nadie la toca va y viene sola entre las dos fases.
  function crearComparador(va, vb) {
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const caja = el("div", "comparador");
    caja.tabIndex = 0;
    caja.setAttribute("role", "slider");
    caja.setAttribute("aria-label", `Comparar ${va.titulo} y ${vb.titulo}`);
    caja.setAttribute("aria-valuemin", "0");
    caja.setAttribute("aria-valuemax", "100");

    const imgA = el("img", "comparador__a");
    imgA.src = va.miniatura; imgA.alt = va.titulo; imgA.width = 1025; imgA.height = 740;
    const imgB = el("img", "comparador__b");
    imgB.src = vb.miniatura; imgB.alt = vb.titulo; imgB.width = 1025; imgB.height = 740;

    const linea = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    linea.setAttribute("class", "comparador__linea");
    linea.setAttribute("viewBox", "0 0 100 100");
    linea.setAttribute("preserveAspectRatio", "none");
    linea.setAttribute("aria-hidden", "true");
    linea.innerHTML = '<line x1="50" y1="0" x2="50" y2="100"/>';
    const l = linea.querySelector("line");

    const perilla = el("span", "comparador__perilla");
    perilla.setAttribute("aria-hidden", "true");
    perilla.innerHTML = '<svg viewBox="0 0 24 24"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6"/></svg>';

    const etA = el("span", "comparador__etiqueta comparador__etiqueta--a", va.titulo.split("·").pop().trim());
    const etB = el("span", "comparador__etiqueta comparador__etiqueta--b", vb.titulo.split("·").pop().trim());

    caja.append(imgA, imgB, linea, perilla, etA, etB);

    const INCL = 0.16;          // inclinación: cuánto se desplaza la línea entre arriba y abajo (fracción del ancho)
    let p = 0.5;                // posición de la persiana (0 = todo fase 2, 1 = todo fase 1)
    let ultimo = -Infinity;     // última interacción
    let arrastrando = false;

    const pintar = () => {
      const arriba = (p + INCL / 2) * 100;
      const abajo = (p - INCL / 2) * 100;
      // cada fase se recorta a su lado de la persiana: la fase 1 a la izquierda y la fase 2 a la derecha,
      // así no se asoma ninguna por las zonas transparentes de la otra
      imgA.style.clipPath = `polygon(0 0, ${arriba}% 0, ${abajo}% 100%, 0 100%)`;
      imgB.style.clipPath = `polygon(${arriba}% 0, 100% 0, 100% 100%, ${abajo}% 100%)`;
      l.setAttribute("x1", arriba); l.setAttribute("x2", abajo);
      perilla.style.left = `${p * 100}%`;
      etA.style.opacity = p > 0.18 ? 1 : 0;
      etB.style.opacity = p < 0.82 ? 1 : 0;
      caja.setAttribute("aria-valuenow", Math.round(p * 100));
      caja.setAttribute("aria-valuetext", p >= 0.5 ? `Se ve más ${va.titulo}` : `Se ve más ${vb.titulo}`);
    };

    const desdeEvento = (e) => {
      const r = caja.getBoundingClientRect();
      // la línea es diagonal: se corrige según la altura del puntero
      const fy = (e.clientY - r.top) / r.height;
      const fx = (e.clientX - r.left) / r.width + (fy - 0.5) * INCL;
      p = Math.min(Math.max(fx, 0), 1);
      ultimo = performance.now();
      pintar();
    };

    caja.addEventListener("pointermove", (e) => {
      if (e.pointerType === "mouse" || arrastrando) desdeEvento(e);
    });
    caja.addEventListener("pointerdown", (e) => {
      arrastrando = true;
      caja.setPointerCapture(e.pointerId);
      desdeEvento(e);
    });
    const soltar = () => { arrastrando = false; ultimo = performance.now(); };
    caja.addEventListener("pointerup", soltar);
    caja.addEventListener("pointercancel", soltar);
    caja.addEventListener("pointerleave", () => { ultimo = performance.now(); });
    caja.addEventListener("keydown", (e) => {
      const paso = e.shiftKey ? 0.1 : 0.03;
      if (e.key === "ArrowLeft" || e.key === "ArrowDown") p = Math.max(0, p - paso);
      else if (e.key === "ArrowRight" || e.key === "ArrowUp") p = Math.min(1, p + paso);
      else if (e.key === "Home") p = 0;
      else if (e.key === "End") p = 1;
      else return;
      e.preventDefault();
      ultimo = performance.now();
      pintar();
    });

    // Movimiento automático: va y viene con pausas en cada fase, solo cuando se ve en pantalla
    let visible = false;
    new IntersectionObserver(([en]) => (visible = en.isIntersecting), { threshold: 0.2 }).observe(caja);
    const CICLO = 9000;  // ms para ir y volver
    let fase = 0, prev = performance.now();
    const suave = (x) => x * x * (3 - 2 * x);
    const ciclo = (t) => {
      const dt = t - prev; prev = t;
      if (visible && !quieto && !arrastrando && t - ultimo > 2500) {
        fase = (fase + dt / CICLO) % 1;
        // ida y vuelta con pausas: 0–0.15 quieto, 0.15–0.5 avanza, 0.5–0.65 quieto, 0.65–1 regresa
        let objetivo;
        if (fase < 0.15) objetivo = 0.88;
        else if (fase < 0.5) objetivo = 0.88 - 0.76 * suave((fase - 0.15) / 0.35);
        else if (fase < 0.65) objetivo = 0.12;
        else objetivo = 0.12 + 0.76 * suave((fase - 0.65) / 0.35);
        p += (objetivo - p) * Math.min(1, dt / 160);   // transición suave al retomar
        pintar();
      }
      requestAnimationFrame(ciclo);
    };
    pintar();
    requestAnimationFrame(ciclo);
    return caja;
  }

  const videosPrecarga = [];

  // Proceso
  const lista = document.getElementById("lista-proceso");
  const etiquetas = { listo: "Listo", "en-progreso": "En progreso", pendiente: "Próximamente" };

  (P.proceso || []).forEach((etapa, i) => {
    const ids = [].concat(etapa.visores || [], etapa.visor || []).filter((id) => porId[id]);
    const conMiniatura = ids.filter((id) => porId[id].miniatura);
    const destacada = conMiniatura.length > 0;   // las etapas sin imagen (como referencias) van en formato de fila

    const li = el("li", `etapa etapa--${etapa.estado || "pendiente"}${destacada ? " etapa--destacada" : ""}`);
    const num = el("span", "etapa__numero", String(i + 1).padStart(2, "0"));
    const contenido = el("div", "etapa__contenido");

    const cab = el("div", "etapa__cabecera");
    cab.append(el("h3", null, etapa.titulo));
    cab.append(el("span", "estado", etiquetas[etapa.estado] || "Próximamente"));
    contenido.append(destacada ? num : document.createTextNode(""), cab);
    // "descripcion" puede ser un texto o una lista de párrafos
    [].concat(etapa.descripcion || []).forEach((t) => contenido.append(el("p", "etapa__texto", t)));

    let medio = null;

    // Referencias: el video no se muestra en la página; solo al pulsar "Ver referencias".
    // Queda precargado durante la pantalla de carga para que arranque al instante.
    if (etapa.video) {
      const video = crearVideo(etapa.video, `${etapa.titulo} — video`);
      video.autoplay = false;
      video.removeAttribute("autoplay");
      video.preload = "auto";
      video.load();
      videosPrecarga.push(video);

      const verReferencias = () =>
        abrirModal(`${etapa.titulo}`, (cuerpo) => {
          const marco = el("div", "modal__video");
          marco.style.aspectRatio = `${etapa.video.ancho} / ${etapa.video.alto}`;
          marco.append(video);
          cuerpo.append(marco);
          video.currentTime = 0;
          video.play().catch(() => {});
          return () => { video.pause(); video.remove(); };
        });

      const boton = el("button", "boton boton--lleno etapa__accion");
      boton.type = "button";
      boton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg><span>Ver referencias</span>';
      boton.addEventListener("click", verReferencias);
      const acciones = el("div", "etapa__acciones");
      acciones.append(boton);
      contenido.append(acciones);
    }

    // Persiana diagonal entre dos fases (centro → derecha)
    else if (etapa.comparar && conMiniatura.length >= 2) {
      const [va, vb] = conMiniatura.slice(-2).map((id) => porId[id]);
      medio = el("div", "etapa__medio etapa__medio--comparar");
      medio.append(crearComparador(va, vb));
      const acciones = el("div", "etapa__acciones");
      [va, vb].forEach((v, k) => {
        const b = el("button", `boton ${k === 1 ? "boton--lleno " : ""}etapa__accion`);
        b.type = "button";
        b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z"/></svg><span>Girar ${v.titulo.split("·").pop().trim()}</span>`;
        b.setAttribute("aria-label", `Girar ${v.titulo.split("·").pop().trim()} — ${etapa.titulo}`);   // empieza con el texto visible
        b.addEventListener("click", () => verVisorCompleto(v));
        acciones.append(b);
      });
      contenido.append(acciones);
    }

    // Imagen grande del fotograma 37 (centro → derecha)
    else if (conMiniatura.length) {
      medio = el("div", "etapa__medio");
      let actual = porId[conMiniatura[conMiniatura.length - 1]]; // la fase más reciente
      const im = el("img");
      im.alt = `${etapa.titulo} — ${actual.titulo}`;
      im.width = 1025;
      im.height = 740;
      im.src = actual.miniatura;
      medio.append(im);
      medio.addEventListener("click", () => verVisorCompleto(actual));

      const acciones = el("div", "etapa__acciones");
      const girar = el("button", "boton boton--lleno etapa__accion");
      girar.type = "button";
      girar.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z"/></svg><span>Girar 360°</span>`;
      girar.setAttribute("aria-label", `Girar 360° — ${actual.titulo}`);
      girar.addEventListener("click", () => verVisorCompleto(actual));
      acciones.append(girar);

      // Si la etapa tiene varias fases, botones para cambiar de imagen
      if (conMiniatura.length > 1) {
        const fases = el("div", "fases");
        fases.setAttribute("role", "group");
        fases.setAttribute("aria-label", "Fases");
        conMiniatura.forEach((id) => {
          const f = el("button", "fase", porId[id].titulo.split("·").pop().trim());
          f.type = "button";
          f.setAttribute("aria-pressed", String(porId[id] === actual));
          f.addEventListener("click", () => {
            actual = porId[id];
            im.src = actual.miniatura;
            im.alt = `${etapa.titulo} — ${actual.titulo}`;
            girar.setAttribute("aria-label", `Girar 360° — ${actual.titulo}`);
            fases.querySelectorAll(".fase").forEach((b) => b.setAttribute("aria-pressed", String(b === f)));
          });
          fases.append(f);
        });
        contenido.append(fases);
      }
      contenido.append(acciones);
    }

    if (etapa.imagenes && etapa.imagenes.length) {
      const galeria = el("div", "galeria");
      etapa.imagenes.forEach((img) => {
        const fig = el("figure");
        const a = el("a");
        a.href = img.src;
        a.target = "_blank";
        const ig = el("img");
        ig.src = img.src;
        ig.alt = img.pie || etapa.titulo;
        ig.loading = "lazy";
        a.append(ig);
        fig.append(a);
        if (img.pie) fig.append(el("figcaption", null, img.pie));
        galeria.append(fig);
      });
      contenido.append(galeria);
    }

    if (destacada) li.append(medio, contenido);
    else li.append(num, contenido);
    lista.append(li);
  });

  // Visores de la rejilla: se crean desde el inicio para que queden listos durante la pantalla de carga
  const rejilla = document.getElementById("lista-visores");
  const todosLosVisores = [];
  visores.forEach((v) => {
    const art = el("article", "tarjeta-visor");
    art.id = `visor-${v.id}`;
    const escena = el("div", "tarjeta-visor__escena");
    art.append(escena);
    const info = el("div", "tarjeta-visor__info");
    info.append(el("h3", null, v.titulo));
    if (v.descripcion) info.append(el("p", null, v.descripcion));
    const abrir = el("button", "enlace-visor", "Pantalla completa");
    abrir.type = "button";
    abrir.addEventListener("click", () => verVisorCompleto(v));
    info.append(abrir);
    art.append(info);
    rejilla.append(art);
    todosLosVisores.push(new Visor360(escena, Object.assign({}, v, { alAmpliar: () => verVisorCompleto(v) })));
  });

  // Herramientas con nube descriptiva
  const listaH = document.getElementById("lista-herramientas");
  if (listaH) {
    const nube = el("div", "nube");
    nube.id = "nube-herramienta";
    nube.setAttribute("role", "tooltip");
    nube.hidden = true;
    nube.innerHTML = '<strong class="nube__titulo"></strong><p class="nube__texto"></p><span class="nube__flecha" aria-hidden="true"></span>';
    document.body.append(nube);
    let activo = null;
    let fijo = false; // abierta por toque o clic: se queda hasta tocar fuera

    const colocar = () => {
      if (!activo) return;
      const m = 12; // margen con el borde de la pantalla
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const r = activo.getBoundingClientRect();
      nube.style.maxWidth = `${Math.min(300, vw - m * 2)}px`;
      nube.style.left = "0px";
      nube.style.top = "0px";
      const n = nube.getBoundingClientRect();
      const centro = r.left + r.width / 2;
      let x = Math.min(Math.max(centro - n.width / 2, m), vw - n.width - m);
      const arriba = r.top - n.height - 12;
      const abajo = r.bottom + 12;
      const ponerArriba = arriba >= m || abajo + n.height > vh - m && r.top > vh - r.bottom;
      const y = ponerArriba ? Math.max(arriba, m) : Math.min(abajo, vh - n.height - m);
      nube.classList.toggle("nube--abajo", !ponerArriba);
      nube.style.left = `${x}px`;
      nube.style.top = `${y}px`;
      nube.style.setProperty("--flecha", `${Math.min(Math.max(centro - x, 16), n.width - 16)}px`);
    };

    const abrir = (btn, porToque) => {
      const h = P.herramientas[btn.dataset.i];
      activo = btn;
      fijo = !!porToque;
      nube.querySelector(".nube__titulo").textContent = h.nombre;
      nube.querySelector(".nube__texto").textContent = h.descripcion;
      listaH.querySelectorAll("button").forEach((b) => b.setAttribute("aria-expanded", b === btn));
      nube.hidden = false;
      colocar();
      requestAnimationFrame(() => nube.classList.add("nube--visible"));
    };

    const cerrar = () => {
      if (!activo) return;
      activo.setAttribute("aria-expanded", "false");
      activo = null;
      fijo = false;
      nube.classList.remove("nube--visible");
      nube.hidden = true;
    };

    (P.herramientas || []).forEach((h, i) => {
      const li = el("li");
      const b = el("button", "herramienta");
      b.type = "button";
      b.dataset.i = i;
      b.setAttribute("aria-label", h.nombre);
      b.setAttribute("aria-describedby", "nube-herramienta");
      b.setAttribute("aria-expanded", "false");
      const im = el("img");
      im.src = h.icono;
      im.alt = "";
      im.width = 40;
      im.height = 40;
      b.append(im, el("span", "herramienta__nombre", h.nombre));
      li.append(b);
      listaH.append(li);

      // Mouse: aparece al pasar por encima
      b.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && !fijo) abrir(b); });
      b.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && !fijo) cerrar(); });
      // Toque o clic: abre y se queda; tocar de nuevo la cierra
      b.addEventListener("click", () => {
        if (activo === b && fijo) cerrar();
        else abrir(b, true);
      });
      // Teclado
      b.addEventListener("focus", () => { if (!activo) abrir(b); });
      b.addEventListener("blur", () => { if (!fijo) cerrar(); });
    });

    document.addEventListener("pointerdown", (e) => {
      if (activo && !e.target.closest(".herramienta") && !e.target.closest(".nube")) cerrar();
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrar(); });
    window.addEventListener("scroll", colocar, { passive: true });
    window.addEventListener("resize", colocar);
  }

  // Barra con fondo al desplazarse
  const barra = document.querySelector(".barra");
  const revisarBarra = () => barra.classList.toggle("con-fondo", window.scrollY > 40);
  window.addEventListener("scroll", revisarBarra, { passive: true });
  revisarBarra();

  // ---------- Ventana flotante pequeña (compartir, editables) ----------
  function abrirDialogo(titulo, construir) {
    const previo = document.activeElement;
    const fondo = el("div", "dialogo");
    const caja = el("div", "dialogo__caja");
    caja.setAttribute("role", "dialog");
    caja.setAttribute("aria-modal", "true");
    caja.setAttribute("aria-label", titulo);
    const cab = el("div", "dialogo__cabecera");
    cab.append(el("h2", "dialogo__titulo", titulo));
    const x = el("button", "modal__cerrar");
    x.type = "button";
    x.setAttribute("aria-label", "Cerrar");
    x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    cab.append(x);
    const cuerpo = el("div", "dialogo__cuerpo");
    caja.append(cab, cuerpo);
    fondo.append(caja);
    document.body.append(fondo);
    document.documentElement.classList.add("modal-abierto");
    construir(cuerpo);
    const enfocables = () => [...caja.querySelectorAll("button, a[href], input")].filter((n) => !n.disabled);
    const cerrar = () => {
      document.removeEventListener("keydown", teclas);
      fondo.classList.remove("dialogo--visible");
      document.documentElement.classList.remove("modal-abierto");
      setTimeout(() => fondo.remove(), 220);
      if (previo && previo.focus) previo.focus();
    };
    const teclas = (e) => {
      if (e.key === "Escape") cerrar();
      if (e.key === "Tab") {   // mantener el foco dentro de la ventana
        const f = enfocables();
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    };
    x.addEventListener("click", cerrar);
    fondo.addEventListener("click", (e) => { if (e.target === fondo) cerrar(); });
    document.addEventListener("keydown", teclas);
    requestAnimationFrame(() => fondo.classList.add("dialogo--visible"));
    x.focus();
    return { cerrar };
  }

  // Aviso breve en la parte baja de la pantalla
  function aviso(texto) {
    const t = el("div", "aviso-breve", texto);
    t.setAttribute("role", "status");
    document.body.append(t);
    requestAnimationFrame(() => t.classList.add("aviso-breve--visible"));
    setTimeout(() => { t.classList.remove("aviso-breve--visible"); setTimeout(() => t.remove(), 300); }, 3200);
  }

  async function copiar(texto) {
    try { await navigator.clipboard.writeText(texto); return true; }
    catch (e) {
      const a = el("textarea"); a.value = texto; a.style.position = "fixed"; a.style.opacity = "0";
      document.body.append(a); a.select();
      const ok = document.execCommand && document.execCommand("copy");
      a.remove(); return !!ok;
    }
  }

  // ---------- Compartir ----------
  // Al compartir se usa la dirección con una marca de versión: si la miniatura cambia, se sube este
  // número y las redes (sobre todo X) leen el enlace como nuevo en vez de usar su copia guardada.
  const VERSION_COMPARTIR = 4;
  const URL_BASE = "https://designrodriguezcol.github.io/emberlash/";      // donde están los archivos
  const URL_PUBLICA = "https://javigraphero.com/portfolio/emberlash/";    // la sección del portafolio
  const URL_SITIO = `${URL_PUBLICA}?c=${VERSION_COMPARTIR}`;
  const TEXTO = `${P.titulo} · ${P.subtitulo} por ${P.autor.nombreCompleto} — ${P.academia.nombre}`;
  const IMAGEN = URL_BASE + "assets/og/emberlash-compartir.jpg?v=4";   // miniatura que muestran las redes

  // En celular, la miniatura también se adjunta como imagen al compartir desde el menú del teléfono
  let archivoMiniatura = null;
  const prepararMiniatura = () => {
    if (archivoMiniatura || !navigator.canShare) return;
    fetch("assets/og/emberlash-compartir.jpg?v=4").then((r) => r.blob()).then((b) => {
      const f = new File([b], "emberlash.jpg", { type: "image/jpeg" });
      if (navigator.canShare({ files: [f] })) archivoMiniatura = f;
    }).catch(() => {});
  };
  const compartirNativo = async () => {
    const datos = { title: P.titulo, text: `${TEXTO}\n${URL_SITIO}`, url: URL_SITIO };
    if (archivoMiniatura) datos.files = [archivoMiniatura];
    try { await navigator.share(datos); }
    catch (err) {
      // si la app no acepta la imagen, se comparte solo el enlace
      if (datos.files && err && err.name !== "AbortError") { try { delete datos.files; await navigator.share(datos); } catch (_) {} }
    }
  };
  const e = encodeURIComponent;
  const tactilCompartir = window.matchMedia("(pointer: coarse)").matches;
  const ICONO_CORREO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5h18v11H3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M3.5 7l8.5 6.5L20.5 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  const ICONO_ENLACE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';
  const ICONO_MAS = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg>';
  const marca = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${window.ICONOS_REDES[k].d}"/></svg>`;

  const opcionesCompartir = [
    { k: "whatsapp", nombre: "WhatsApp", url: `https://wa.me/?text=${e(TEXTO + " " + URL_SITIO)}` },
    { k: "instagram", nombre: "Instagram", accion: async () => {
        // Instagram no permite compartir enlaces desde la web: en celular se usa el menú del sistema
        // (que incluye la app de Instagram); en computador se copia el enlace y se abre Instagram.
        if (tactilCompartir && navigator.share) { await compartirNativo(); return; }
        await copiar(URL_SITIO);
        aviso("Enlace copiado. Pégalo en tu historia, publicación o mensaje de Instagram.");
        window.open("https://www.instagram.com/", "_blank", "noopener");
      } },
    { k: "facebook", nombre: "Facebook", url: `https://www.facebook.com/sharer/sharer.php?u=${e(URL_SITIO)}` },
    { k: "x", nombre: "X", url: `https://x.com/intent/post?text=${e(TEXTO)}&url=${e(URL_SITIO)}` },
    { k: "threads", nombre: "Threads", url: `https://www.threads.net/intent/post?text=${e(TEXTO + " " + URL_SITIO)}` },
    { k: "telegram", nombre: "Telegram", url: `https://t.me/share/url?url=${e(URL_SITIO)}&text=${e(TEXTO)}` },
    { k: "pinterest", nombre: "Pinterest", url: `https://pinterest.com/pin/create/button/?url=${e(URL_SITIO)}&media=${e(IMAGEN)}&description=${e(TEXTO)}` },
    { k: "reddit", nombre: "Reddit", url: `https://www.reddit.com/submit?url=${e(URL_SITIO)}&title=${e(TEXTO)}` },
    { k: "bluesky", nombre: "Bluesky", url: `https://bsky.app/intent/compose?text=${e(TEXTO + " " + URL_SITIO)}` },
    { k: "correo", nombre: "Correo", icono: ICONO_CORREO, color: "#7c86ff", url: `mailto:?subject=${e(P.titulo + " · " + P.subtitulo)}&body=${e(TEXTO + "\n\n" + URL_SITIO)}` },
  ];

  function abrirCompartir() {
    prepararMiniatura();
    abrirDialogo("Compartir", (cuerpo) => {
      // vista previa de la miniatura que se verá al compartir
      const previa = el("img", "compartir__miniatura");
      previa.src = "assets/og/emberlash-compartir.jpg?v=4";
      previa.alt = "Miniatura que se verá al compartir";
      previa.width = 1200; previa.height = 630;
      cuerpo.append(previa);
      const rejillaRedes = el("div", "compartir");
      opcionesCompartir.forEach((o) => {
        const nodo = o.url ? el("a", "compartir__opcion") : el("button", "compartir__opcion");
        if (o.url) { nodo.href = o.url; if (!o.url.startsWith("mailto:")) { nodo.target = "_blank"; nodo.rel = "noopener noreferrer"; } }
        else { nodo.type = "button"; nodo.addEventListener("click", o.accion); }
        const color = o.color || window.ICONOS_REDES[o.k].color;
        nodo.style.setProperty("--marca", color === "#000000" ? "#ffffff" : color);
        nodo.innerHTML = `<span class="compartir__icono">${o.icono || marca(o.k)}</span><span>${o.nombre}</span>`;
        rejillaRedes.append(nodo);
      });
      if (navigator.share) {
        const mas = el("button", "compartir__opcion");
        mas.type = "button";
        mas.style.setProperty("--marca", "#7c86ff");
        mas.innerHTML = `<span class="compartir__icono">${ICONO_MAS}</span><span>Más</span>`;
        mas.addEventListener("click", compartirNativo);
        rejillaRedes.append(mas);
      }
      // Copiar enlace
      const fila = el("div", "compartir__enlace");
      const campo = el("input");
      campo.type = "text"; campo.readOnly = true; campo.value = URL_SITIO;
      campo.setAttribute("aria-label", "Enlace de la presentación");
      campo.addEventListener("focus", () => campo.select());
      const bc = el("button", "boton boton--lleno");
      bc.type = "button";
      bc.innerHTML = `${ICONO_ENLACE}<span>Copiar</span>`;
      bc.addEventListener("click", async () => {
        const ok = await copiar(URL_SITIO);
        bc.querySelector("span").textContent = ok ? "¡Copiado!" : "Cópialo manualmente";
        setTimeout(() => (bc.querySelector("span").textContent = "Copiar"), 2200);
      });
      fila.append(campo, bc);
      cuerpo.append(rejillaRedes, fila);
    });
  }

  document.getElementById("boton-compartir")?.addEventListener("click", abrirCompartir);

  // ---------- Botón flotante para volver arriba ----------
  const arriba = el("button", "volver-arriba");
  arriba.type = "button";
  arriba.setAttribute("aria-label", "Volver arriba");
  arriba.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  arriba.addEventListener("click", () => {
    const suave = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: suave ? "smooth" : "auto" });
    document.querySelector(".barra__marca")?.focus({ preventScroll: true });
  });
  document.body.append(arriba);
  const revisarArriba = () => arriba.classList.toggle("volver-arriba--visible", window.scrollY > window.innerHeight * 0.6);
  window.addEventListener("scroll", revisarArriba, { passive: true });
  revisarArriba();

  // Acceso a los visores desde la consola (útil para revisar su estado)
  window.EMBERLASH = { visores: [typeof visorPortada !== "undefined" ? visorPortada : null, ...todosLosVisores].filter(Boolean), videos: videosPrecarga };

  // ---------- Pantalla de carga: espera a que la página esté lista ----------
  const carga = document.getElementById("carga");
  if (carga) {
    // en celular con tarjeta gráfica, la pantalla completa se dibuja con las mismas texturas ya cargadas:
    // no hace falta precargarla (eso descargaba y procesaba todas las imágenes otra vez)
    const gpuCelular = tactil && window.GPU_FOTOGRAMAS && window.GPU_FOTOGRAMAS.disponible;
    const completas = gpuCelular ? [] : precargarCompletas();
    const inicio = performance.now();
    const MINIMO = 1600;   // tiempo mínimo para que se vea la animación
    let MAXIMO = 60000;    // nunca esperar más de esto (en celular la portada pesa más: se amplía abajo)
    const porcentaje = document.getElementById("carga-porcentaje");
    const barraCarga = carga.querySelector(".carga__barra i");

    const imagenes = [...document.querySelectorAll("main img, header img, footer img")];
    const videos = videosPrecarga;
    let paginaCargada = document.readyState === "complete";
    window.addEventListener("load", () => (paginaCargada = true));
    let fuentes = !document.fonts;
    if (document.fonts) document.fonts.ready.then(() => (fuentes = true));
    const videoListo = (v) => v.readyState >= 3;

    const progreso = () => {
      const pImg = imagenes.length ? imagenes.filter((i) => i.complete).length / imagenes.length : 1;
      const pVid = videos.length ? videos.filter(videoListo).length / videos.length : 1;
      const PS = window.PORTADA_SCROLL || null;
      const pesada = PS && PS.pesada;   // celular: la descarga del giro de la portada es casi todo el peso
      const GPUF = window.GPU_FOTOGRAMAS && window.GPU_FOTOGRAMAS.disponible ? window.GPU_FOTOGRAMAS : null;   // texturas KTX2 de los visores
      const lista = [typeof visorPortada !== "undefined" ? visorPortada : null, pesada ? null : PS, GPUF, ...todosLosVisores, ...completas.map((c) => c.visor)].filter(Boolean);
      let pVisores = lista.length ? lista.reduce((a, v) => a + Math.min(1, v.progreso()), 0) / lista.length : 1;
      if (pesada) { MAXIMO = 240000; pVisores = pVisores * 0.15 + Math.min(1, PS.progreso()) * 0.85; }
      const pBase = (paginaCargada ? 0.5 : 0) + (fuentes ? 0.5 : 0);
      return pVisores * 0.8 + pImg * 0.1 + pVid * 0.05 + pBase * 0.05;
    };

    let mostrado = 0;
    const paso = () => {
      const real = progreso();
      mostrado += (real - mostrado) * 0.12;     // avance suave del número
      const t = performance.now() - inicio;
      const pct = Math.min(100, Math.round(mostrado * 100));
      porcentaje.textContent = pct;
      barraCarga.style.transform = `scaleX(${mostrado})`;
      if ((real >= 0.999 && t > MINIMO && pct >= 99) || t > MAXIMO) return terminar();
      requestAnimationFrame(paso);
    };
    const terminar = () => {
      porcentaje.textContent = "100";
      barraCarga.style.transform = "scaleX(1)";
      // las vistas de precarga se retiran; sus copias optimizadas quedan guardadas para cuando se abran
      completas.forEach((c) => { c.visor.destruir(); c.caja.remove(); });
      carga.classList.add("carga--saliendo");
      document.body.classList.remove("cargando");
      setTimeout(() => carga.remove(), 900);
    };
    requestAnimationFrame(paso);
  }

  // Regla general: todo enlace que no sea a una sección de esta misma página se abre en otra pestaña
  document.querySelectorAll("a[href]").forEach((a) => {
    if (a.getAttribute("href").startsWith("#")) return;
    a.target = "_blank";
    if (!a.rel) a.rel = "noopener noreferrer";
  });
})();
