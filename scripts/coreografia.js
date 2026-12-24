// Momentos animados entre pingüinos, en bucle mientras la pestaña está visible.
window.Coreografia = (() => {
  const calma = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function bucle(pasos, cada) {
    let i = 0, reloj;
    if (!calma) reloj = setInterval(() => { if (!document.hidden) pasos[i++ % pasos.length](); }, cada);
    return () => clearInterval(reloj);
  }
  const mover = (el, cuadros, ms, extra) => el?.animate(cuadros.map((t) => ({ transform: t })), { duration: ms, easing: "ease-in-out", ...extra });
  return { bucle, mover };
})();
