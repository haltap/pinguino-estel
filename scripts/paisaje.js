// Montañas y bosque del fondo, dibujados en SVG.
(() => {
  // ---- Cordillera con relieve: cresta quebrada, ladera en sombra y nieve desigual ----
  // puntos: [x, y] alternando valle, pico, valle… La semilla fija el dibujo.
  window.Cordillera = ({ puntos, base, roca, sombra, nieve, nieveSombra, semilla = 1, capa = 30 }) => {
    let s = semilla;
    const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const quebrar = (a, b, fuerza) => {
      if (fuerza < 2) return [b];
      const m = [(a[0] + b[0]) / 2 + (azar() - .5) * fuerza, (a[1] + b[1]) / 2 + (azar() - .5) * fuerza];
      return [...quebrar(a, m, fuerza / 2), ...quebrar(m, b, fuerza / 2)];
    };
    const cresta = [puntos[0]], marcas = [0];
    for (let i = 1; i < puntos.length; i++) {
      cresta.push(...quebrar(puntos[i - 1], puntos[i], 15));
      marcas.push(cresta.length - 1);
    }
    const linea = (p) => p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");
    let svg = `<path d="M${linea(cresta)}L${puntos.at(-1)[0]} ${base}L${puntos[0][0]} ${base}Z" fill="${roca}"/>`;
    for (let i = 1; i < puntos.length - 1; i += 2) {
      const [px, py] = puntos[i], k = marcas[i];
      const derecha = cresta.slice(k, marcas[i + 1] + 1);
      const fin = derecha.at(-1);
      // Cara en sombra: baja desde la cima en zigzag
      svg += `<path d="M${linea(derecha)}L${fin[0] - 8} ${base}L${px + 16} ${base}L${linea([[px + 4, py + (base - py) * .7], [px + 12, py + (base - py) * .45], [px - 2, py + (base - py) * .22], [px, py]])}Z" fill="${sombra}"/>`;
      // Gorro de nieve con lenguas que bajan
      const limite = py + capa * (.8 + azar() * .5);
      let a = k, b = k;
      while (a > marcas[i - 1] && cresta[a][1] < limite) a--;
      while (b < marcas[i + 1] && cresta[b][1] < limite) b++;
      const [ix, iy] = cresta[a], [dx, dy] = cresta[b];
      const lenguas = Array.from({ length: 7 }, (_, n) => {
        const t = (n + 1) / 8;
        return [dx + (ix - dx) * t, dy + (iy - dy) * t + (n % 2 ? -5 : 9 + azar() * 9) * Math.sin(Math.PI * t)];
      });
      svg += `<path d="M${linea([...cresta.slice(a, b + 1), ...lenguas])}Z" fill="${nieve}"/>`;
      svg += `<path d="M${linea([...cresta.slice(k, b + 1), ...lenguas.slice(0, 3), [px + 3, py + capa * .5]])}Z" fill="${nieveSombra}"/>`;
    }
    return svg;
  };

  // Bosque en silueta: pinos de alturas distintas
  window.Bosque = (desde, hasta, y, color, semilla = 7) => {
    let s = semilla, d = "";
    const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let x = desde; x < hasta; x += 6 + azar() * 9) {
      const h = 14 + azar() * 24, w = h * .26;
      d += `M${x.toFixed(1)} ${(y - h).toFixed(1)}l${w * .6} ${h * .36}h${-w * .25}l${w * .75} ${h * .34}h${-w * .3}l${w * .8} ${h * .34}h${-w * 3.2}l${w * .8} ${-h * .34}h${-w * .3}l${w * .75} ${-h * .34}h${-w * .25}Z`;
    }
    return `<path d="${d}M${desde} ${y}H${hasta}v12H${desde}Z" fill="${color}"/>`;
  };
})();
