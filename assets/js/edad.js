/*
  Aviso de contenido explícito (+18)
  Se carga en el <head>: desenfoca la página de inmediato y muestra el aviso
  hasta que la persona pulse "Acepto". La aceptación se recuerda en este navegador.
*/
(function () {
  const CLAVE = "emberlash-mayor-18";
  let aceptado = false;
  try { aceptado = localStorage.getItem(CLAVE) === "si"; } catch (e) {}
  if (aceptado) return;

  const raiz = document.documentElement;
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
        <h2 id="aviso-edad-titulo">Contenido explícito</h2>
        <p id="aviso-edad-texto">Contenido explícito y solo apto para mayores de 18 años.</p>
        <button type="button" class="boton boton--lleno aviso-edad__boton">Acepto</button>
      </div>`;
    document.body.append(aviso);

    // Bloquear el resto de la página para teclado y lectores de pantalla
    const resto = [...document.body.children].filter((n) => n !== aviso && n.tagName !== "SCRIPT" && !n.classList.contains("carga"));
    resto.forEach((n) => n.setAttribute("inert", ""));

    const boton = aviso.querySelector("button");
    boton.focus();
    boton.addEventListener("click", () => {
      try { localStorage.setItem(CLAVE, "si"); } catch (e) {}
      resto.forEach((n) => n.removeAttribute("inert"));
      raiz.classList.remove("edad-bloqueado");
      aviso.classList.add("aviso-edad--saliendo");
      setTimeout(() => aviso.remove(), 350);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mostrar);
  else mostrar();
})();
