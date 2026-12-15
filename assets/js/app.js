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
  const urlCompleta = (v) => `visor.html?id=${encodeURIComponent(v.id)}`;

  // Portada: visor principal con brasas
  const vPortada = porId[P.visorPortada] || visores[visores.length - 1];
  if (vPortada) {
    new Visor360(document.getElementById("visor-principal"), Object.assign({}, vPortada, {
      brasas: true,
      pantallaCompleta: urlCompleta(vPortada)
    }));
  }

  // Proceso
  const lista = document.getElementById("lista-proceso");
  (P.proceso || []).forEach((etapa, i) => {
    const li = el("li", `etapa etapa--${etapa.estado || "pendiente"}`);
    const num = el("span", "etapa__numero", String(i + 1).padStart(2, "0"));
    const cuerpo = el("div", "etapa__cuerpo");

    const cab = el("div", "etapa__cabecera");
    cab.append(el("h3", null, etapa.titulo));
    const etiquetas = { listo: "Listo", "en-progreso": "En progreso", pendiente: "Próximamente" };
    cab.append(el("span", "estado", etiquetas[etapa.estado] || "Próximamente"));
    cuerpo.append(cab);

    if (etapa.descripcion) cuerpo.append(el("p", "etapa__texto", etapa.descripcion));

    if (etapa.video) {
      const caja = el("div", "etapa__video");
      caja.style.aspectRatio = `${etapa.video.ancho} / ${etapa.video.alto}`;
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
      v.setAttribute("aria-label", `${etapa.titulo} — video`);
      v.preload = "auto";
      if (etapa.video.poster) v.poster = etapa.video.poster;
      v.src = etapa.video.src;
      v.addEventListener("contextmenu", (e) => e.preventDefault());
      caja.append(v);
      cuerpo.append(caja);
      // Reproduce solo cuando se ve y pausa fuera de pantalla para ahorrar batería
      new IntersectionObserver(([en]) => {
        if (en.isIntersecting) v.play().catch(() => {});
        else v.pause();
      }, { threshold: 0.15 }).observe(caja);
    }

    if (etapa.imagenes && etapa.imagenes.length) {
      const galeria = el("div", "galeria");
      etapa.imagenes.forEach((img) => {
        const fig = el("figure");
        const a = el("a");
        a.href = img.src;
        a.target = "_blank";
        const im = el("img");
        im.src = img.src;
        im.alt = img.pie || etapa.titulo;
        im.loading = "lazy";
        a.append(im);
        fig.append(a);
        if (img.pie) fig.append(el("figcaption", null, img.pie));
        galeria.append(fig);
      });
      cuerpo.append(galeria);
    }

    const ids = [].concat(etapa.visores || [], etapa.visor || []).filter((id) => porId[id]);
    if (ids.length) {
      const enlaces = el("div", "etapa__enlaces");
      ids.forEach((id) => {
        const ir = el("a", "enlace-visor", `Girar el modelo · ${porId[id].titulo}`);
        ir.href = `#visor-${id}`;
        enlaces.append(ir);
      });
      cuerpo.append(enlaces);
    }

    li.append(num, cuerpo);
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
        new Visor360(en.target, Object.assign({}, v, { pantallaCompleta: urlCompleta(v) }));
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
    const abrir = el("a", "enlace-visor", "Pantalla completa");
    abrir.href = urlCompleta(v);
    abrir.target = "_blank";
    abrir.rel = "noopener";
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
