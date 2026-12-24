// Tarjeta en pixel art: marco navideño con pingüinos, iglús y pelea de bolas de nieve alrededor del QR.
// Se dibuja en un lienzo pequeño (220 x 290) y se amplía sin suavizado.
(() => {
  const ANCHO = 220, ALTO = 290, ESCALA = 6;
  const lienzo = document.querySelector("#tarjeta"), ctx = lienzo.getContext("2d");
  const campo = document.querySelector("#url"), aviso = document.querySelector("#aviso");
  const botones = [document.querySelector("#descargar"), document.querySelector("#imprimir")];
  const quieta = matchMedia("(prefers-reduced-motion: reduce)").matches;
  lienzo.width = ANCHO * ESCALA;
  lienzo.height = ALTO * ESCALA;

  const PALETA = { k: "#16203a", a: "#3f5580", w: "#ffffff", h: "#cfe0f5", s: "#8fadd4", r: "#c1303f", R: "#7d1f30", g: "#2f7a55", G: "#1b4d38", y: "#f7c531", o: "#d98a1f", p: "#ff9db0", m: "#6b4226" };
  const rect = (x, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  // Pinta un dibujo definido como filas de letras de la paleta ("." = transparente)
  const sprite = (filas, x, y, espejo = false, cambios = {}) => filas.forEach((fila, j) => [...fila].forEach((c, i) => {
    if (c !== ".") rect(x + (espejo ? fila.length - 1 - i : i), y + j, 1, 1, PALETA[cambios[c] || c]);
  }));

  // ---- Pingüinos (16 de ancho) ----
  const CABEZA = [
    "......rr..ww....",
    ".....rrrrrww....",
    "....rrrrrrr.....",
    "...wwwwwwwwww...",
    "...kkaaaaaakk..."];
  const PINGU = {
    quieto: [...CABEZA,
      "...kawwaawwak...", "...kwkwwwwkwk...", "...kpwwyywwpk...", "...rrrrrrrrrr...", "..kkrrrrrrrrkk..", ".kk.awwwwrra.kk.",
      ".k..awwwwrra..k.", "....awwwwwwa....", ".....awwwwa.....", "....yyy..yyy...."],
    lanza: [...CABEZA.slice(0, 4), "...kkaaaaaakk.kk",
      "...kawwaawwak.kk", "...kwkwwwwkwkkk.", "...kpwwyywwpkk..", "...rrrrrrrrrrk..", "..kkrrrrrrrra...", ".kk.awwwwrra....",
      ".k..awwwwrra....", "....awwwwwwa....", ".....awwwwa.....", "....yyy..yyy...."],
    celebra: [...CABEZA.slice(0, 4), "kk.kkaaaaaakk.kk",
      "kk.kawwaawwak.kk", ".kkkkwwwwwwkkkk.", "..kkpkwyywkpkk..", "...rrrrrrrrrr...", "....rrrrrrrr....", "....awwwwrra....",
      "....awwwwrra....", "....awwwwwwa....", ".....awwwwa.....", "....yyy..yyy...."],
    agachado: ["................", "................", "................", "................",
      ...CABEZA.map((f) => f), "...kawwaawwak...", "...kkkwwwwkkk...", "..rrrrrrrrrrrr..", ".kkawwwwwwrrakk.", "..yyyy....yyyy.."].slice(0, 15)
  };

  const IGLU = [
    "............wwwwwwww............",
    ".........wwwhhhshhhhwww.........",
    ".......wwhhhhhhshhhhhhhww.......",
    ".....wwhhshhhhhhhhhhshhhhww.....",
    "....whssssssssssssssssssssshw...",
    "...whhhhhhshhhhhhhhhshhhhhhhw...",
    "..whhhhhhhshhhhhhhhhshhhhhhhhw..",
    "..sssssssssssssssssssssssssssss.",
    ".whhshhhhhhhhhaaaaaahhhhhhshhhw.",
    ".whhshhhhhhhhakkkkkkahhhhhshhhw.",
    ".ssssssssssssakkkkkkasssssssssw.",
    "whhhhhhshhhhakkkkkkkkahhhshhhhhw",
    "whhhhhhshhhhakkkkkkkkahhhshhhhhw"];

  const PINO = [
    "......yy......", "......yy......", ".....gwwg.....", "....gggggg....", "...ggrggggg...", "..GGGGGGGGGG..",
    "....ggggyg....", "...gggggggg...", "..gygggggrgg..", ".GGGGGGGGGGGG.", "...ggggggg....", "..ggrgggggyg..",
    ".gggggyggggg..", "GGGGGGGGGGGGGG", "......mm......", "......mm......"];

  // ---- Letras de 5 x 7 para el letrero ----
  const LETRAS = {
    "¡": "..#..|.....|..#..|..#..|..#..|..#..|..#..", F: "#####|#....|#....|####.|#....|#....|#....",
    e: ".....|.....|.###.|#...#|#####|#....|.###.", l: ".##..|..#..|..#..|..#..|..#..|..#..|.###.",
    i: "..#..|.....|.##..|..#..|..#..|..#..|.###.", z: ".....|.....|#####|...#.|..#..|.#...|#####",
    N: "#...#|##..#|##..#|#.#.#|#..##|#..##|#...#", a: ".....|.....|.###.|....#|.####|#...#|.####",
    v: ".....|.....|#...#|#...#|#...#|.#.#.|..#..", d: "....#|....#|.####|#...#|#...#|#...#|.####",
    "!": "..#..|..#..|..#..|..#..|..#..|.....|..#..", " ": ".....|.....|.....|.....|.....|.....|....." };
  function letrero(texto, y, tam) {
    const ancho = texto.length * 6 * tam - tam;
    let x = Math.round((ANCHO - ancho) / 2);
    for (const c of texto) {
      LETRAS[c].split("|").forEach((fila, j) => [...fila].forEach((p, i) => {
        if (p !== "#") return;
        rect(x + i * tam + 1, y + j * tam + 1, tam, tam, "#3d0d18");
        rect(x + i * tam, y + j * tam, tam, tam, j < 3 ? "#fff3da" : "#f7c531");
      }));
      x += 6 * tam;
    }
  }

  const bola = (x, y) => { sprite([".ww.", "wwwh", "wwhs", ".hs."], x - 2, y - 2); };
  // Parábola entre dos puntos; t va de 0 a 1
  const vuelo = (de, a, alto, t) => [de[0] + (a[0] - de[0]) * t, de[1] + (a[1] - de[1]) * t - alto * 4 * t * (1 - t)];

  const copos = Array.from({ length: 80 }, (_, i) => [(i * 73 + 11) % ANCHO, (i * 131 + 7) % ALTO, 3 + (i % 4) * 2]);
  let matriz = null;

  function pintar(ms) {
    const t = quieta ? 700 : ms;
    ctx.setTransform(ESCALA, 0, 0, ESCALA, 0, 0);
    ctx.imageSmoothingEnabled = false;

    // Cielo en franjas, luna y nieve que cae
    ["#0b1534", "#101d44", "#172955", "#213766", "#2c4777", "#385788"].forEach((c, i) => rect(0, i * 46, ANCHO, 46 + (i === 5 ? 20 : 0), c));
    sprite(["..yyyy..", ".yyyyyy.", "yyyyy...", "yyyy....", "yyyy....", "yyyyy...", ".yyyyyy.", "..yyyy.."], 196, 8, false, { y: "h" });
    copos.forEach(([x, y, v]) => rect((x + Math.sin(t / 900 + y) * 3 + ANCHO) % ANCHO, (y + (t / 1000) * v * 2) % ALTO, 1, 1, v > 6 ? "#ffffff" : "#cfe0f5"));

    // Guirnalda de luces y letrero
    for (let x = 4; x < ANCHO; x += 14) {
      rect(x - 7, 3, 14, 1, "#1b4d38");
      rect(x, 4, 3, 4, ["#c1303f", "#f7c531", "#2f7a55"][((x / 14) | 0) % 3]);
      if (((x / 14) | 0) % 3 === Math.floor(t / 400) % 3) rect(x + 1, 5, 1, 1, "#ffffff");
    }
    rect(14, 20, 192, 34, "#7d1f30");
    rect(16, 22, 188, 30, "#c1303f");
    for (let x = 18; x < 202; x += 6) { rect(x, 24, 3, 1, "#fff3da"); rect(x, 49, 3, 1, "#fff3da"); }
    letrero("¡Feliz Navidad!", 30, 2);

    // Suelo nevado
    for (let x = 0; x < ANCHO; x += 2) {
      const y = 246 + Math.round(Math.sin(x / 17) * 3 + Math.sin(x / 7));
      rect(x, y, 2, ALTO - y, "#e6f0fc");
      rect(x, y, 2, 2, "#ffffff");
      rect(x, y + 26 + Math.round(Math.sin(x / 11) * 2), 2, 30, "#cfe0f5");
    }

    // Iglús en la base y pinos a los lados
    sprite(IGLU, 2, 244);
    sprite(IGLU, 186, 244, true);
    sprite(PINO, 3, 58);
    sprite(PINO, 203, 58);

    // Marco del código: tablero blanco con borde y nieve encima (la zona de silencio queda limpia)
    rect(31, 63, 158, 158, "#16203a");
    rect(33, 65, 154, 154, "#2f7a55");
    rect(36, 68, 148, 148, "#ffffff");
    for (let x = 33; x < 185; x += 8) { rect(x, 60, 8, 4 + ((x / 8) % 3 | 0), "#ffffff"); rect(x + 2, 58, 4, 2, "#ffffff"); }
    if (matriz) {
      // módulos de tamaño entero, con 4 módulos libres alrededor como mínimo
      const n = matriz.length, px = Math.floor(148 / (n + 8)), inicio = Math.floor((148 - n * px) / 2);
      matriz.forEach((fila, y) => fila.forEach((v, x) => v && rect(36 + inicio + x * px, 68 + inicio + y * px, px, px, "#0b1534")));
    }

    // ---- Pelea de bolas de nieve ----
    const ciclo = (t / 1600) % 1, otro = (ciclo + .5) % 1;
    const brinco = (f) => Math.round(Math.abs(Math.sin(t / 220 + f)) * 2);
    // Laterales: uno lanza desde abajo y otro se agacha
    sprite(PINGU[ciclo < .25 ? "quieto" : "lanza"], 10, 196);
    sprite(PINGU[otro < .25 ? "quieto" : "lanza"], 194, 196, true, { r: "g" });
    sprite(PINGU[ciclo > .55 && ciclo < .85 ? "agachado" : "quieto"], 11, 118, false, { r: "g" });
    sprite(PINGU.celebra, 193, 122 - brinco(1), true);
    // Abajo: los cuatro de la batalla
    sprite(PINGU.lanza, 44, 236);
    sprite(PINGU[ciclo > .6 ? "agachado" : "quieto"], 82, 240, false, { r: "g" });
    sprite(PINGU.celebra, 122, 232 - brinco(0));
    sprite(PINGU.lanza, 160, 236, true, { r: "g" });
    // Bolas en el aire (nunca cruzan el tablero del código)
    [[[60, 240], [168, 248], 14, ciclo], [[162, 240], [52, 250], 10, otro],
      [[24, 196], [20, 130], 10, ciclo], [[196, 196], [200, 132], 14, otro]].forEach(([de, a, alto, f]) => {
      const [x, y] = vuelo(de, a, alto, f);
      const [x0, y0] = vuelo(de, a, alto, Math.max(0, f - .07));
      rect(x0, y0, 2, 2, "#cfe0f5");
      if (f < .94) bola(x, y);
      else [[-4, 0], [4, -1], [0, -4], [-3, 3], [3, 3]].forEach(([dx, dy]) => rect(a[0] + dx, a[1] + dy, 2, 2, "#ffffff"));
    });
    // Montoncitos de munición
    [[70, 268], [146, 268]].forEach(([x, y]) => { bola(x, y); bola(x + 4, y); bola(x + 2, y - 3); });
  }

  function actualizar() {
    const url = campo.value.trim();
    let problema = "";
    matriz = null;
    try {
      const destino = new URL(url);
      if (!/^https?:$/.test(destino.protocol)) problema = "La dirección debe empezar con https://";
      else {
        matriz = codigoQR(destino.href);
        if (/^(localhost|127\.|192\.168\.|10\.)/.test(destino.hostname)) problema = "Esta dirección es local: publica el sitio y pon aquí su enlace.";
      }
    } catch (error) {
      problema = url ? error.message.startsWith("La ") ? error.message : "Dirección no válida" : "Escribe la dirección del sitio publicado.";
    }
    aviso.textContent = problema;
    botones.forEach((b) => (b.disabled = !matriz));
    pintar(performance.now());
  }

  campo.value = window.URL_DESTINO || (location.protocol.startsWith("http") ? new URL("../", location.href).href : "");
  campo.addEventListener("input", actualizar);
  botones[0].addEventListener("click", () => {
    pintar(700); // misma pose siempre en la imagen descargada
    Object.assign(document.createElement("a"), { download: "feliz-navidad-qr.png", href: lienzo.toDataURL("image/png") }).click();
  });
  botones[1].addEventListener("click", () => print());
  actualizar();
  if (!quieta) (function animar(ms) { pintar(ms || 0); requestAnimationFrame(animar); })();
})();
