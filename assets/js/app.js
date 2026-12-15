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

  function verVisorCompleto(v) {
    abrirModal(`${P.titulo} — ${v.titulo}`, (cuerpo) => {
      const escena = el("div", "modal__escena");
      cuerpo.append(escena);
      const visor = new Visor360(escena, Object.assign({}, v, { brasas: true }));
      return () => visor.destruir();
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
  if (vPortada) {
    const visorPortada = new Visor360(document.getElementById("visor-principal"), Object.assign({}, vPortada, {
      brasas: true,
      maxEscala: 1,          // nunca más grande que el fotograma real
      alAmpliar: () => verVisorCompleto(vPortada)
    }));
    // En pantallas anchas: de los muslos para arriba; en celular: cuerpo entero
    const ancha = window.matchMedia("(min-width: 901px)");
    const encuadre = () => {
      visorPortada.op.recorte = ancha.matches ? P.portadaRecorte : null;
      visorPortada.op.alinear = ancha.matches ? "abajo" : null;
      visorPortada.sucio = true;
    };
    ancha.addEventListener("change", encuadre);
    encuadre();
  }

  // Proceso
  const lista = document.getElementById("lista-proceso");
  const etiquetas = { listo: "Listo", "en-progreso": "En progreso", pendiente: "Próximamente" };

  (P.proceso || []).forEach((etapa, i) => {
    const ids = [].concat(etapa.visores || [], etapa.visor || []).filter((id) => porId[id]);
    const conMiniatura = ids.filter((id) => porId[id].miniatura);
    const destacada = !!etapa.video || conMiniatura.length > 0;

    const li = el("li", `etapa etapa--${etapa.estado || "pendiente"}${destacada ? " etapa--destacada" : ""}`);
    const num = el("span", "etapa__numero", String(i + 1).padStart(2, "0"));
    const contenido = el("div", "etapa__contenido");

    const cab = el("div", "etapa__cabecera");
    cab.append(el("h3", null, etapa.titulo));
    cab.append(el("span", "estado", etiquetas[etapa.estado] || "Próximamente"));
    contenido.append(destacada ? num : document.createTextNode(""), cab);
    if (etapa.descripcion) contenido.append(el("p", "etapa__texto", etapa.descripcion));

    let medio = null;

    // Video grande (centro → derecha)
    if (etapa.video) {
      medio = el("div", "etapa__medio etapa__medio--video");
      const v = crearVideo(etapa.video, `${etapa.titulo} — video`);
      const abrirVideo = () =>
        abrirModal(`${etapa.titulo} — video`, (cuerpo) => {
          const marco = el("div", "modal__video");
          marco.style.aspectRatio = `${etapa.video.ancho} / ${etapa.video.alto}`;
          const grande = crearVideo(etapa.video, `${etapa.titulo} — video ampliado`);
          grande.currentTime = v.currentTime;
          marco.append(grande);
          cuerpo.append(marco);
          v.pause();
          grande.play().catch(() => {});
          return () => { grande.pause(); grande.removeAttribute("src"); grande.load(); v.play().catch(() => {}); };
        });
      medio.append(v);
      medio.addEventListener("click", abrirVideo);
      const ampliar = el("button", "boton boton--lleno etapa__accion");
      ampliar.type = "button";
      ampliar.innerHTML = `${ICONO_AMPLIAR}<span>Ampliar video</span>`;
      ampliar.addEventListener("click", abrirVideo);
      const acciones = el("div", "etapa__acciones");
      acciones.append(ampliar);
      contenido.append(acciones);
      new IntersectionObserver(([en]) => {
        if (modalAbierto) return;
        if (en.isIntersecting) v.play().catch(() => {});
        else v.pause();
      }, { threshold: 0.15 }).observe(medio);
    }

    // Imagen grande del fotograma 37 (centro → derecha)
    if (!etapa.video && conMiniatura.length) {
      medio = el("div", "etapa__medio");
      let actual = porId[conMiniatura[conMiniatura.length - 1]]; // la fase más reciente
      const im = el("img");
      im.alt = `${etapa.titulo} — ${actual.titulo}`;
      im.loading = "lazy";
      im.width = 1025;
      im.height = 740;
      im.src = actual.miniatura;
      medio.append(im);
      medio.addEventListener("click", () => verVisorCompleto(actual));

      const acciones = el("div", "etapa__acciones");
      const girar = el("button", "boton boton--lleno etapa__accion");
      girar.type = "button";
      girar.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z"/></svg><span>Girar 360°</span>`;
      girar.setAttribute("aria-label", `Girar el modelo — ${actual.titulo}`);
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
            girar.setAttribute("aria-label", `Girar el modelo — ${actual.titulo}`);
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

  // Visores: se crean cuando se acercan a la pantalla para no cargar todo al inicio
  const rejilla = document.getElementById("lista-visores");
  const pendientes = new Map();
  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((en) => {
        if (!en.isIntersecting) return;
        const v = pendientes.get(en.target);
        if (!v) return;
        pendientes.delete(en.target);
        observador.unobserve(en.target);
        new Visor360(en.target, Object.assign({}, v, { alAmpliar: () => verVisorCompleto(v) }));
      });
    },
    { rootMargin: "300px" }
  );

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
    pendientes.set(escena, v);
    observador.observe(escena);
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

  // Regla general: todo enlace que no sea a una sección de esta misma página se abre en otra pestaña
  document.querySelectorAll("a[href]").forEach((a) => {
    if (a.getAttribute("href").startsWith("#")) return;
    a.target = "_blank";
    if (!a.rel) a.rel = "noopener noreferrer";
  });
})();
