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
    n.textContent = Array.isArray(v) ? v.join(" · ") : v ?? "";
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
  if (visores[0]) {
    new Visor360(document.getElementById("visor-principal"), Object.assign({}, visores[0], {
      brasas: true,
      pantallaCompleta: urlCompleta(visores[0])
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
    cab.append(el("span", "estado", etapa.estado === "listo" ? "Listo" : "Próximamente"));
    cuerpo.append(cab);

    if (etapa.descripcion) cuerpo.append(el("p", "etapa__texto", etapa.descripcion));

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

    if (etapa.visor && porId[etapa.visor]) {
      const ir = el("a", "enlace-visor", `Girar el modelo · ${porId[etapa.visor].titulo}`);
      ir.href = `#visor-${etapa.visor}`;
      cuerpo.append(ir);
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
