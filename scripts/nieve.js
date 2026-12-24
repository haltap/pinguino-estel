// Nieve que cae sobre toda la pantalla (se detiene si el sistema pide menos movimiento).
(() => {
  const lienzo = document.querySelector("#nieve"), ctx = lienzo.getContext("2d");
  const quieta = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let ancho, alto, copos;

  function ajustar() {
    ancho = lienzo.width = innerWidth;
    alto = lienzo.height = innerHeight;
    copos = Array.from({ length: Math.min(120, Math.round(ancho * alto / 9000)) }, () =>
      ({ x: Math.random() * ancho, y: Math.random() * alto, r: .6 + Math.random() * 2, v: .25 + Math.random() * .8, f: Math.random() * 6 }));
  }
  function pintar(t) {
    ctx.clearRect(0, 0, ancho, alto);
    ctx.fillStyle = "#fff";
    for (const c of copos) {
      c.y = (c.y + c.v) % alto;
      ctx.globalAlpha = .35 + c.r / 4;
      ctx.beginPath();
      ctx.arc(c.x + Math.sin((t || 0) / 1400 + c.f) * 10, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!quieta) requestAnimationFrame(pintar);
  }
  addEventListener("resize", ajustar);
  ajustar();
  pintar();
})();
