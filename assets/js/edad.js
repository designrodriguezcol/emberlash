/*
  Aviso de contenido explícito (+18)
  Se carga en el <head>: desenfoca la página de inmediato y muestra el aviso
  (por encima de la pantalla de carga: la página sigue cargando detrás) hasta que la persona marque la casilla de mayoría de edad y pulse "Acepto y entrar".
  Enlaza a la política de contenido (ventana flotante) y ofrece "Salir". Aparece en cada visita.
*/
(function () {
  try { localStorage.removeItem("emberlash-mayor-18"); } catch (e) {}  // limpia la aceptación guardada antes

  const raiz = document.documentElement;
  // La política vive en el portafolio (una sola versión para todos los proyectos); "Salir" vuelve al portafolio
  const POLITICA = "https://javigraphero.com/politica/?embed=1";
  const SALIDA = "https://javigraphero.com/";
  raiz.classList.add("edad-bloqueado");

  function mostrar() {
    const aviso = document.createElement("div");
    aviso.className = "aviso-edad";
    aviso.setAttribute("role", "alertdialog");
    aviso.setAttribute("aria-modal", "true");
    aviso.setAttribute("aria-labelledby", "aviso-edad-titulo");
    aviso.setAttribute("aria-describedby", "aviso-edad-texto");
    aviso.innerHTML = `
      <div class="aviso-edad__caja">
        <span class="aviso-edad__sello" aria-hidden="true">18+</span>
        <h2 id="aviso-edad-titulo">Contenido explícito<small>Solo mayores de 18 años</small></h2>
        <p id="aviso-edad-texto">Esta página contiene obras artísticas con desnudez estilizada y temas para adultos. Todos los personajes son ficticios y mayores de edad. Al continuar declaras que tienes 18 años o más, que eliges ver este contenido de forma voluntaria y que aceptas la <a class="aviso-edad__politica" href="https://javigraphero.com/politica/" target="_blank" rel="noopener">Política de contenido y derechos de autor</a>, incluida la renuncia a reclamaciones por la naturaleza del contenido.</p>
        <label class="aviso-edad__casilla">
          <input type="checkbox" autocomplete="off">
          <span>Confirmo que soy mayor de 18 años y que leí y acepto la política.</span>
        </label>
        <div class="aviso-edad__acciones">
          <button type="button" class="boton boton--lleno aviso-edad__boton" disabled>Acepto y entrar</button>
          <a class="boton aviso-edad__salir" href="${SALIDA}" target="_top" rel="noopener">Salir</a>
        </div>
        <p class="aviso-edad__pie">© Javier E. Rodriguez (Javigraphero). Prohibida la reproducción, descarga o uso para entrenar IA sin autorización.</p>
      </div>
      <div class="aviso-edad__ventana" role="dialog" aria-modal="true" aria-label="Política de contenido y derechos de autor" hidden>
        <div class="aviso-edad__marco">
          <div class="aviso-edad__cabecera">
            <strong>Política de contenido y derechos de autor</strong>
            <button type="button" class="modal__cerrar aviso-edad__cerrar" aria-label="Cerrar política">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
            </button>
          </div>
          <iframe title="Política de contenido y derechos de autor" loading="lazy"></iframe>
        </div>
      </div>`;
    document.body.append(aviso);

    // Bloquear el resto de la página para teclado y lectores de pantalla
    const resto = [...document.body.children].filter((n) => n !== aviso && n.tagName !== "SCRIPT" && !n.classList.contains("carga"));
    resto.forEach((n) => n.setAttribute("inert", ""));

    const caja = aviso.querySelector(".aviso-edad__caja");
    const casilla = aviso.querySelector(".aviso-edad__casilla input");
    const boton = aviso.querySelector(".aviso-edad__boton");
    const ventana = aviso.querySelector(".aviso-edad__ventana");
    const marco = ventana.querySelector("iframe");
    const enlace = aviso.querySelector(".aviso-edad__politica");
    const cerrarBtn = ventana.querySelector(".aviso-edad__cerrar");

    // El botón de entrar solo se activa al marcar la casilla de mayoría de edad
    casilla.addEventListener("change", () => { boton.disabled = !casilla.checked; });
    casilla.focus();

    // La política se abre en una ventana flotante encima del aviso
    const abrirPolitica = () => {
      if (!marco.src) marco.src = POLITICA;
      ventana.hidden = false;
      caja.setAttribute("inert", "");
      requestAnimationFrame(() => ventana.classList.add("aviso-edad__ventana--visible"));
      cerrarBtn.focus();
    };
    const cerrarPolitica = () => {
      ventana.classList.remove("aviso-edad__ventana--visible");
      caja.removeAttribute("inert");
      setTimeout(() => { ventana.hidden = true; }, 250);
      enlace.focus();
    };
    enlace.addEventListener("click", (e) => { e.preventDefault(); abrirPolitica(); });
    cerrarBtn.addEventListener("click", cerrarPolitica);
    ventana.addEventListener("click", (e) => { if (e.target === ventana) cerrarPolitica(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !ventana.hidden) cerrarPolitica(); });

    boton.addEventListener("click", () => {
      if (!casilla.checked) return;
      resto.forEach((n) => n.removeAttribute("inert"));
      raiz.classList.remove("edad-bloqueado");
      aviso.classList.add("aviso-edad--saliendo");
      setTimeout(() => aviso.remove(), 350);
    });
  }

  // Al volver con "Atrás" el navegador puede restaurar la página ya aceptada: se vuelve a pedir el aviso
  window.addEventListener("pageshow", (e) => {
    if (e.persisted && !document.querySelector(".aviso-edad")) { raiz.classList.add("edad-bloqueado"); mostrar(); }
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mostrar);
  else mostrar();
})();
