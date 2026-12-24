// Tarjeta en pixel art, sin texto: pingüinos, iglús, pinos decorados, bastones, fogata y pelea de bolas de nieve.
// Se dibuja en un lienzo pequeño (220 x 270) y se amplía sin suavizado.
(() => {
  const ANCHO = 220, ALTO = 270, ESCALA = 6;
  const lienzo = document.querySelector("#tarjeta"), ctx = lienzo.getContext("2d");
  const campo = document.querySelector("#url"), aviso = document.querySelector("#aviso");
  const botones = [document.querySelector("#descargar"), document.querySelector("#imprimir")];
  const quieta = matchMedia("(prefers-reduced-motion: reduce)").matches;
  lienzo.width = ANCHO * ESCALA;
  lienzo.height = ALTO * ESCALA;

  const PALETA = { b: "#5aa9e6", k: "#16203a", a: "#3f5580", w: "#ffffff", h: "#cfe0f5", s: "#8fadd4", r: "#c1303f", R: "#7d1f30", g: "#2f7a55", G: "#1b4d38", y: "#f7c531", o: "#d98a1f", p: "#ff9db0", m: "#6b4226" };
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

  // Pino decorado con estrella, esferas y guirnalda
  const PINO = [
    ".........y.........", "........yyy........", ".......yyyyy.......", "........yyy........", "........gwg........",
    ".......ggggg.......", "......gyrgggg......", ".....ggggyggbg.....", "....wwGGGGGGGww....", "......ggggggg......",
    ".....gggggryyg.....", "....ggbggyyggrg....", "...gggyyyggggggg...", "..wwGGGGGGGGGGGww..", "....gggggggbggg....",
    "...gggrggggyyggg...", "..ggggggbyyggggrg..", ".ggyyyyyygggggbggg.", "wwGGGGGGGGGGGGGGGww", "........mmm........", "........mmm........"];

  const BASTON = [
    "..rrww..", ".wwrrrr.", "rr....ww", "rw....rr", "......ww", "......rr", "......rr", "......ww", "......ww",
    "......rr", "......rr", "......ww", "......ww", "......rr", "......rr", "......ww"];

  // Fogata: dos cuadros de llama que se alternan
  const LLAMAS = [
    ["......r.......", ".....rr...r...", ".....rrr......", "..r..rorr.....", "....rroorr.r..", "...rroooorr...",
     "..rrooyyoorr..", "..rooyyyyoor..", "..rooywwyoor..", "...rooyyoor..."],
    [".......r......", "...r...rr.....", "......rrr.....", ".....rrorr.r..", "..r.rroorr....", "...rroooorr...",
     "..rroyyooorr..", "..rooyyyyoor..", "..royywwyoor..", "...rooyyoor..."]];
  const LENA = [".mm........mm.", "..mmmm..mmmm..", "....mmmmmm....", "..mmmm..mmmm..", "ssmm.ssss.mmss"];

  function fogata(x, y, t) {
    const cuadro = Math.floor(t / 180) % 2;
    // resplandor sobre la nieve
    ctx.globalAlpha = .25;
    rect(x - 8, y + 9, 30, 8, "#f7c531");
    rect(x - 4, y + 7, 22, 12, "#f7c531");
    ctx.globalAlpha = 1;
    sprite(LLAMAS[cuadro], x, y);
    sprite(LENA, x, y + 10);
    // chispas que suben
    for (let k = 0; k < 4; k++) rect(x + 3 + k * 3, y - ((t / 90 + k * 7) % 22), 1, 1, k % 2 ? "#f7c531" : "#d98a1f");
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
    ["#0b1534", "#101d44", "#172955", "#213766", "#2c4777", "#385788"].forEach((c, i) => rect(0, i * 42, ANCHO, 42 + (i === 5 ? 30 : 0), c));
    sprite(["..yyyy..", ".yyyyyy.", "yyyyy...", "yyyy....", "yyyy....", "yyyyy...", ".yyyyyy.", "..yyyy.."], 204, 11, false, { y: "h" });
    copos.forEach(([x, y, v]) => rect((x + Math.sin(t / 900 + y) * 3 + ANCHO) % ANCHO, (y + (t / 1000) * v * 2) % ALTO, 1, 1, v > 6 ? "#ffffff" : "#cfe0f5"));

    // Guirnalda de luces
    for (let x = 4; x < ANCHO; x += 14) {
      rect(x - 7, 3, 14, 1, "#1b4d38");
      rect(x, 4, 3, 4, ["#c1303f", "#f7c531", "#2f7a55"][((x / 14) | 0) % 3]);
      if (((x / 14) | 0) % 3 === Math.floor(t / 400) % 3) rect(x + 1, 5, 1, 1, "#ffffff");
    }

    // Suelo nevado
    for (let x = 0; x < ANCHO; x += 2) {
      const y = 214 + Math.round(Math.sin(x / 17) * 3 + Math.sin(x / 7));
      rect(x, y, 2, ALTO - y, "#e6f0fc");
      rect(x, y, 2, 2, "#ffffff");
      rect(x, y + 36 + Math.round(Math.sin(x / 11) * 2), 2, 30, "#cfe0f5");
    }

    // Marco del código: tablero blanco con borde y nieve encima (la zona de silencio queda limpia)
    rect(31, 40, 158, 158, "#16203a");
    rect(33, 42, 154, 154, "#2f7a55");
    rect(36, 45, 148, 148, "#ffffff");
    for (let x = 33; x < 185; x += 8) { rect(x, 37, 8, 4 + ((x / 8) % 3 | 0), "#ffffff"); rect(x + 2, 35, 4, 2, "#ffffff"); }
    if (matriz) {
      // módulos de tamaño entero, con 4 módulos libres alrededor como mínimo
      const n = matriz.length, px = Math.floor(148 / (n + 8)), inicio = Math.floor((148 - n * px) / 2);
      matriz.forEach((fila, y) => fila.forEach((v, x) => v && rect(36 + inicio + x * px, 45 + inicio + y * px, px, px, "#0b1534")));
    }

    const ciclo = (t / 1600) % 1, otro = (ciclo + .5) % 1;
    const brinco = (f) => Math.round(Math.abs(Math.sin(t / 220 + f)) * 2);

    // Arriba: bastones y dos pingüinos jugando sobre la nieve del marco
    sprite(BASTON, 34, 20);
    sprite(BASTON, 178, 20, true);
    sprite(PINGU.lanza, 58, 20 - brinco(0));
    sprite(PINGU.lanza, 146, 20 - brinco(2), true, { r: "g" });

    // Lados: pinos decorados, bastones y pingüinos
    sprite(PINO, 6, 24);
    sprite(PINO, 195, 24);
    sprite(PINGU[ciclo > .55 && ciclo < .85 ? "agachado" : "quieto"], 9, 76, false, { r: "g" });
    sprite(PINGU.celebra, 195, 76 - brinco(1), true);
    sprite(BASTON, 12, 112);
    sprite(BASTON, 200, 112, true);
    sprite(PINO, 6, 150);
    sprite(PINO, 195, 150);

    // Base: iglús, pinos, la fogata y la batalla
    sprite(IGLU, 1, 214);
    sprite(IGLU, 187, 214, true);
    sprite(PINO, 37, 236);
    sprite(PINO, 164, 236);
    sprite(BASTON, 68, 248);
    sprite(BASTON, 144, 248, true);
    sprite(PINGU.quieto, 82, 232);
    sprite(PINGU.quieto, 122, 232, true, { r: "g" });
    fogata(103, 236, t);
    sprite(PINGU[otro < .25 ? "quieto" : "lanza"], 40, 208);
    sprite(PINGU[ciclo < .25 ? "quieto" : "lanza"], 164, 208, true, { r: "g" });
    sprite(PINGU[ciclo > .6 ? "agachado" : "celebra"], 12, 240, false, { r: "g" });
    sprite(PINGU[otro > .6 ? "agachado" : "celebra"], 192, 240, true);

    // Bolas en el aire (nunca cruzan el tablero del código)
    [[[58, 212], [168, 218], 8, ciclo], [[162, 212], [52, 220], 6, otro],
      [[76, 20], [146, 26], 6, ciclo], [[144, 20], [66, 26], 10, otro]].forEach(([de, a, alto, f]) => {
      const [x, y] = vuelo(de, a, alto, f);
      const [x0, y0] = vuelo(de, a, alto, Math.max(0, f - .07));
      rect(x0, y0, 2, 2, "#cfe0f5");
      if (f < .94) bola(x, y);
      else [[-4, 0], [4, -1], [0, -4], [-3, 3], [3, 3]].forEach(([dx, dy]) => rect(a[0] + dx, a[1] + dy, 2, 2, "#ffffff"));
    });
    // Montoncitos de munición
    [[32, 228], [184, 228]].forEach(([x, y]) => { bola(x, y); bola(x + 4, y); bola(x + 2, y - 3); });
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
