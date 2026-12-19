/*
  Estela del cursor
  Una línea azul muy sutil que sigue al mouse y se desvanece en una fracción de segundo.
  Solo con mouse; no se activa en pantallas táctiles ni con "reducir movimiento".
*/
(function () {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const DURACION = 240;          // ms que tarda en desaparecer cada punto
  const c = document.createElement("canvas");
  c.className = "estela-cursor";
  c.setAttribute("aria-hidden", "true");
  const ctx = c.getContext("2d");
  let puntos = [];
  let animando = false;
  let dpr = 1;

  const ajustar = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.round(innerWidth * dpr);
    c.height = Math.round(innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const dibujar = (ahora) => {
    puntos = puntos.filter((p) => ahora - p.t < DURACION);
    // Borrar en píxeles reales del lienzo, sin la escala de dpr:
    // con zoom del navegador < 100 % (dpr < 1) la escala encogía el área borrada
    // y la estela quedaba pegada en la franja derecha e inferior.
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (puntos.length > 1) {
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.globalCompositeOperation = "lighter";
      for (let i = 1; i < puntos.length; i++) {
        const a = puntos[i - 1], b = puntos[i];
        const vida = 1 - (ahora - b.t) / DURACION;          // 1 = recién, 0 = por desaparecer
        const f = (i / puntos.length) * vida;
        // halo ancho y tenue
        ctx.strokeStyle = `rgba(43, 69, 255, ${0.16 * f})`;
        ctx.lineWidth = 7 * f;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        // núcleo fino
        ctx.strokeStyle = `rgba(150, 165, 255, ${0.45 * f})`;
        ctx.lineWidth = 1.6 * f;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.globalCompositeOperation = "source-over";
    }
    if (puntos.length) requestAnimationFrame(dibujar);
    else animando = false;
  };

  const mover = (e) => {
    if (e.pointerType && e.pointerType !== "mouse") return;
    puntos.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    if (puntos.length > 40) puntos.shift();
    if (!animando) { animando = true; requestAnimationFrame(dibujar); }
  };

  const iniciar = () => {
    document.body.append(c);
    ajustar();
    window.addEventListener("resize", ajustar);
    window.addEventListener("pointermove", mover, { passive: true });
    document.addEventListener("pointerleave", () => (puntos = []));
  };

  if (document.body) iniciar();
  else document.addEventListener("DOMContentLoaded", iniciar);
})();
