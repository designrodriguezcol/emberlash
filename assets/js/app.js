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

  // Visor (iframe con crédito al autor)
  function crearVisor(v, { principal = false } = {}) {
    const marco = el("div", "visor");
    marco.style.aspectRatio = `${v.ancho} / ${v.alto}`;

    const iframe = document.createElement("iframe");
    iframe.src = v.src;
    iframe.title = `${P.titulo} — ${v.titulo}`;
    iframe.setAttribute("scrolling", "no");
    iframe.setAttribute("allowfullscreen", "");
    if (!principal) iframe.loading = "lazy";
    marco.appendChild(iframe);

    const credito = el("a", "visor__credito");
    credito.href = P.autor.portafolio;
    credito.target = "_blank";
    credito.rel = "noopener noreferrer";
    credito.append(el("span", null, "3D Model by "), el("strong", null, P.autor.usuario));
    marco.appendChild(credito);

    return marco;
  }

  const visores = P.visores || [];
  const porId = Object.fromEntries(visores.map((v) => [v.id, v]));

  // Portada
  if (visores[0]) {
    document.getElementById("visor-principal").appendChild(crearVisor(visores[0], { principal: true }));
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
      const ir = el("a", "enlace-visor", `Ver visor · ${porId[etapa.visor].titulo}`);
      ir.href = `#visor-${etapa.visor}`;
      cuerpo.append(ir);
    }

    li.append(num, cuerpo);
    lista.append(li);
  });

  // Visores
  const rejilla = document.getElementById("lista-visores");
  visores.forEach((v) => {
    const art = el("article", "tarjeta-visor");
    art.id = `visor-${v.id}`;
    art.append(crearVisor(v));
    const info = el("div", "tarjeta-visor__info");
    info.append(el("h3", null, v.titulo));
    if (v.descripcion) info.append(el("p", null, v.descripcion));
    const abrir = el("a", "enlace-visor", "Abrir a pantalla completa");
    abrir.href = v.src;
    abrir.target = "_blank";
    info.append(abrir);
    art.append(info);
    rejilla.append(art);
  });
})();
