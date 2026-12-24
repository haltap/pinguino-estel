// Giro táctil: arrastre con inercia, freno e inclinación con el sensor del teléfono.
window.Giro = (elemento, { alCambiar, inclinacion = [0, 0], giroscopio = false }) => {
  const calma = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const entre = (v, [a, b]) => Math.max(a, Math.min(b, v));
  let angulo = 0, incl = 0, velocidad = 0, sensor = 0, suave = 0, previo = null, recorrido = 0, volviendo = false, tocado = false, cuadro;

  const abajo = (e) => { previo = [e.clientX, e.clientY]; recorrido = 0; velocidad = 0; volviendo = false; };
  const mueve = (e) => {
    if (!previo) return;
    const dx = e.clientX - previo[0], dy = e.clientY - previo[1];
    previo = [e.clientX, e.clientY];
    recorrido += Math.abs(dx) + Math.abs(dy);
    if (recorrido < 8) return;
    tocado = true;
    angulo += dx * .009;
    velocidad = calma ? 0 : dx * .009;
    incl = entre(incl + dy * .004, inclinacion);
  };
  const arriba = () => (previo = null);
  // Un arrastre no cuenta como toque sobre un pingüino o el sobre
  const filtro = (e) => { if (recorrido > 8) { e.stopPropagation(); e.preventDefault(); } };
  const sensorMueve = (e) => { if (e.gamma !== null) sensor = entre(e.gamma / 90, [-.25, .25]); };

  elemento.addEventListener("pointerdown", abajo);
  addEventListener("pointermove", mueve);
  addEventListener("pointerup", arriba);
  addEventListener("pointercancel", arriba);
  elemento.addEventListener("click", filtro, true);
  if (giroscopio && !calma && window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) addEventListener("deviceorientation", sensorMueve);

  (function paso(t) {
    cuadro = requestAnimationFrame(paso);
    if (!previo) {
      angulo += velocidad;
      velocidad *= .93; // freno
      if (volviendo) {
        angulo += (0 - angulo) * (calma ? 1 : .12);
        incl += (0 - incl) * (calma ? 1 : .12);
        if (Math.abs(angulo) < .002 && Math.abs(incl) < .002) { angulo = incl = 0; volviendo = false; }
      }
    }
    suave += (sensor - suave) * .08; // lerp
    alCambiar(angulo + suave, incl, t || 0, tocado);
  })();

  return {
    centrar() {
      angulo = Math.atan2(Math.sin(angulo), Math.cos(angulo)); // vuelve por el camino corto
      velocidad = 0;
      volviendo = true;
      tocado = false;
    },
    destruir() {
      cancelAnimationFrame(cuadro);
      elemento.removeEventListener("pointerdown", abajo);
      elemento.removeEventListener("click", filtro, true);
      removeEventListener("pointermove", mueve);
      removeEventListener("pointerup", arriba);
      removeEventListener("pointercancel", arriba);
      removeEventListener("deviceorientation", sensorMueve);
    }
  };
};
