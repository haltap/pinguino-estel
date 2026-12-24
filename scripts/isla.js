// La isla nevada giratoria. Cada cosa vive en un anillo (ángulo + radio) y se proyecta
// con profundidad y orden según el giro. Se puede girar arrastrando con el dedo o el ratón.
(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  // La isla es ancha: en computadora se estira mucho más porque sobra espacio a los lados
  const ancha = matchMedia("(min-width: 900px) and (orientation: landscape)");
  const CX = 200, CY = 380;
  const RX = ancha.matches ? 285 : 192;            // radio horizontal
  const FONDO = ancha.matches ? 118 : 120;         // radio hacia el fondo
  const ESCALA = ancha.matches ? .86 : .8;         // tamaño de los adornos
  const K = 172 / RX;                              // mantiene la montaña con su mismo ancho
  const radioY = (inc) => FONDO * Math.sin(.62 + inc) / Math.sin(.62); // elevación de la cámara

  // Picos y valles alternados para la cordillera del fondo
  const sierra = (cima, valle, paso, semilla) => Array.from({ length: Math.ceil(2200 / paso) + 1 }, (_, i) =>
    [-900 + i * paso * 1, i % 2 ? cima + ((i * 37 + semilla * 11) % 70) - 30 : valle + ((i * 23) % 24)]);

  // ---- Dibujos con el origen en los pies ----
  const sombra = (rx, y = 0) => `<ellipse cy="${y}" rx="${rx}" ry="${rx * .24}" fill="#24406b" opacity=".32"/>`;
  const actor = (id, pose, w) => {
    const h = id === "muneco" ? w * 1.5 : w * 1.25;
    const src = id === "muneco" ? "assets/muneco.svg" : Pingu(id, pose);
    return `${sombra(w * .42)}<g class="gesto"><g class="jugueton">
      <image href="${src}" x="${-w / 2}" y="${-h + 3}" width="${w}" height="${h}"/></g></g>`;
  };
  const pino = (s) => `<g transform="scale(${s}) translate(0 -12)">${sombra(30, 14)}<rect x="-5" width="10" height="14" fill="#5a3a28"/>
    <path d="M0 -76 L22 -40 L12 -42 L32 -18 L20 -20 L40 8 Q0 16 -40 8 L-20 -20 L-32 -18 L-12 -42 L-22 -40Z" fill="#1f4d3a"/>
    <path d="M0 -76 L13 -55 Q5 -59 0 -52 Q-6 -59 -13 -55Z M-32 -18 Q-20 -22 -12 -17 L-20 -20Z M32 -18 Q20 -22 12 -17 L20 -20Z" fill="#eef4fa"/></g>`;
  const farol = (x, y) => `<g transform="translate(${x} ${y})"><circle class="halo" r="22" fill="url(#calido)"/>
    <rect x="-5" y="-7" width="10" height="13" rx="2" fill="#ffd98c" stroke="#6b4226" stroke-width="2"/><path d="M-7 -7 L0 -13 L7 -7Z" fill="#6b4226"/></g>`;
  const arbol = () => {
    const pisos = [[-8, 56, "#17402f"], [-32, 49, "#1f4d3a"], [-54, 41, "#17402f"], [-74, 32, "#20513b"], [-90, 22, "#1f4d3a"]];
    const ramas = pisos.map(([y, m, c]) => {
      const p = m / 2;
      const borde = Array.from({ length: 4 }, (_, i) => `q${-p / 4} ${10 - (i % 2) * 3} ${-p / 2} 1 q${-p / 4} -2 ${-p / 2} -1`).join(" ");
      const nieve = Array.from({ length: 5 }, (_, i) => `<ellipse cx="${-m + i * p}" cy="${y - 1}" rx="${m / 8}" ry="2.6" fill="#eef4fa"/>`).join("");
      return `<path d="M0 ${y - 38} Q${m * .45} ${y - 14} ${m} ${y} ${borde} Q${-m * .45} ${y - 14} 0 ${y - 38}Z" fill="${c}"/>${nieve}`;
    }).join("");
    const luces = [[-20, -14], [14, -8], [32, -14], [-10, -36], [22, -38], [-16, -56], [10, -58], [-4, -76], [6, -94]]
      .map(([x, y], i) => `<circle class="halo" cx="${x}" cy="${y}" r="7" fill="url(#calido)" style="animation-delay:${-i * .35}s"/><circle cx="${x}" cy="${y}" r="2.6" fill="${["#ffd98c", "#d9707f", "#fff3da"][i % 3]}"/>`).join("");
    return `<circle class="resplandor" cy="-70" r="96" fill="url(#calido)"/>${sombra(62, 6)}<rect x="-7" y="-12" width="14" height="16" fill="#5a3a28"/>${ramas}${luces}
      <circle class="halo" cy="-130" r="30" fill="url(#calido)"/><path d="M0 -146 l5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1Z" fill="#e8c474"/>`;
  };
  // Cartel del frente: el único mensaje de la página
  const cartel = () => {
    const feston = Array.from({ length: 11 }, () => "q-11 16 -22 0").join(" ");
    return `<ellipse cy="-10" rx="156" ry="42" fill="url(#calido)"/>
      <path d="M-121 -40 H121 V14 ${feston} Z" fill="#8e2436"/>
      <path d="M-113 -32 H113 V8 H-113Z" fill="none" stroke="#f6ecd9" stroke-width="1.5" stroke-dasharray="4 4"/>
      <text y="-4" text-anchor="middle" font-family="'Playfair Display', Georgia, serif" font-style="italic" font-weight="600" font-size="27" fill="#fff3da">¡Feliz Navidad!</text>
      ${farol(-124, -34)}${farol(124, -34)}`;
  };

  // ---- Adornos ----
  const loma = (w, alto) => `${sombra(w * .55)}<path d="M${-w / 2} 0 C${-w * .3} ${-alto * .3} ${-w * .2} ${-alto} ${w * .02} ${-alto} C${w * .22} ${-alto} ${w * .3} ${-alto * .3} ${w / 2} 0Z" fill="url(#nieve)"/>
    <path d="M${w * .02} ${-alto} C${w * .22} ${-alto} ${w * .3} ${-alto * .3} ${w / 2} 0 L${w * .12} 0 C${w * .2} ${-alto * .4} ${w * .14} ${-alto * .8} ${w * .02} ${-alto}Z" fill="#a9c2e0" opacity=".65"/>`;
  const cabana = () => `${sombra(36)}<rect x="-27" y="-34" width="54" height="34" fill="#7a4a2e"/><path d="M-27 -26 h54 M-27 -17 h54 M-27 -8 h54" stroke="#5a3320" stroke-width="2"/>
    <rect x="12" y="-64" width="9" height="20" fill="#8e2436"/><path d="M-36 -32 L0 -62 L36 -32Z" fill="#8e2436"/><path d="M-36 -32 L0 -62 L36 -32 L28 -34 L0 -55 L-28 -34Z" fill="#f4f8fc"/>
    <circle class="halo" cx="-12" cy="-18" r="16" fill="url(#calido)"/><rect x="-19" y="-25" width="14" height="13" rx="2" fill="#ffd98c"/><path d="M-12 -25 v13 M-19 -19 h14" stroke="#7a4a2e" stroke-width="1.5"/>
    <path d="M5 0 V-20 Q12 -28 19 -20 V0Z" fill="#2f6b4f"/><circle cx="12" cy="-23" r="4" fill="none" stroke="#e8c474" stroke-width="2"/>`;
  const iglu = () => `${sombra(32)}<path d="M-30 0 C-30 -42 30 -42 30 0Z" fill="#eaf2fb" stroke="#a9c2e0" stroke-width="1.5"/>
    <path d="M-28 -12 H28 M-21 -23 H21 M-9 -31 V-23 M9 -23 V-12 M-12 -23 V-12 M-2 -12 V0" stroke="#a9c2e0" stroke-width="1.5" fill="none"/>
    <path d="M6 0 V-9 C6 -23 26 -23 26 -9 V0Z" fill="#35507c"/>`;
  const baston = (s) => `<g transform="scale(${s})">${sombra(9)}<path d="M0 0 V-30 C0 -42 16 -42 16 -30" fill="none" stroke="#f6ecd9" stroke-width="7" stroke-linecap="round"/>
    <path d="M0 0 V-30 C0 -42 16 -42 16 -30" fill="none" stroke="#b3263c" stroke-width="7" stroke-dasharray="6 8"/></g>`;
  const paquetes = () => `${sombra(24)}${[[-20, 18, "#8e2436"], [2, 24, "#2f6b4f"], [-6, 13, "#c99a4a"]].map(([x, l, c]) =>
    `<rect x="${x}" y="${-l}" width="${l}" height="${l}" rx="2" fill="${c}"/><path d="M${x + l / 2} ${-l} v${l} M${x} ${-l * .6} h${l}" stroke="#f6ecd9" stroke-width="2.5"/><path d="M${x + l / 2} ${-l} q-8 -9 -2 -1 q8 -9 2 1" fill="none" stroke="#e8c474" stroke-width="2"/>`).join("")}`;
  const farola = () => `${sombra(9)}<rect x="-2" y="-52" width="4" height="52" fill="#3a2a22"/><path d="M-2 -44 q10 -2 10 8" fill="none" stroke="#2f6b4f" stroke-width="3"/>${farol(0, -58)}
    <path d="M-7 -40 q7 7 14 0 l-4 8 -3 -4 -3 4Z" fill="#b3263c"/>`;
  const valla = () => `${sombra(30)}${[-24, -12, 0, 12, 24].map((x) => `<path d="M${x - 3} 0 V-18 l3 -5 3 5 V0Z" fill="#8a5a38"/><circle cx="${x}" cy="-21" r="3" fill="#f4f8fc"/>`).join("")}
    <path d="M-30 -13 H30 M-30 -6 H30" stroke="#6b4226" stroke-width="3"/>`;

  // ---- Montaña principal: al centro, con el árbol en la cima y dos pistas de trineo ----
  const CIMA = { radio: .55 * K, alto: 170, plano: .09 * K };
  const altura = (r) => CIMA.alto * Math.pow(1 - Math.min(1, Math.max(0, (r - CIMA.plano) / (CIMA.radio - CIMA.plano))), 1.35);
  const PISTAS = [{ de: .5, id: "trineo" }, { de: 3.65, id: "bajada" }];
  const enPista = (i, t) => ({ a: PISTAS[i].de + t * 2.1, r: (.12 + t * .6) * K });
  const montana = () => `<path class="falda-cima" fill="url(#nieve)"/><path class="sombra-cima" fill="#8fadd4" opacity=".55"/>
    <path class="vetas" fill="none" stroke="#c4d8ee" stroke-width="4" stroke-linecap="round"/><path class="pistas" fill="none" stroke="#7596c4" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>`;
  function moldearMontana(giroAct, inc) {
    const ancho = CIMA.radio * RX, fondo = CIMA.radio * radioY(inc), el = $("#a-montana");
    const perfil = Array.from({ length: 41 }, (_, i) => {
      const x = -ancho + (i / 20) * ancho;
      return `${x.toFixed(1)} ${(-altura(Math.abs(x) / RX)).toFixed(1)}`;
    });
    el.querySelector(".falda-cima").setAttribute("d", `M${perfil.join("L")}Q0 ${fondo * 2} ${-ancho} 0Z`);
    el.querySelector(".sombra-cima").setAttribute("d", `M0 ${-CIMA.alto}L${perfil.slice(21).join("L")}Q${ancho * .55} ${fondo * 1.3} ${ancho * .18} ${fondo}Q${ancho * .3} ${-CIMA.alto * .35} 0 ${-CIMA.alto}Z`);
    const sobre = (ang, r) => [Math.sin(ang) * r * RX, Math.cos(ang) * r * radioY(inc) - altura(r)];
    el.querySelector(".vetas").setAttribute("d", [0, 1.3, 2.6, 3.9, 5.2].filter((b) => Math.cos(b + giroAct) > .2).map((b) => {
      const [x0, y0] = sobre(b + giroAct, .18), [x1, y1] = sobre(b + giroAct + .25, .36);
      return `M${x0.toFixed(1)} ${y0.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}`;
    }).join(""));
    el.querySelector(".pistas").setAttribute("d", PISTAS.map((_, i) => {
      let d = "", pluma = "M";
      for (let k = 0; k <= 24; k++) {
        const p = enPista(i, k / 24), ang = p.a + giroAct;
        if (Math.cos(ang) < -.1 && p.r < CIMA.radio) { pluma = "M"; continue; } // por detrás de la montaña
        const [x, y] = sobre(ang, p.r);
        d += `${pluma}${x.toFixed(1)} ${y.toFixed(1)}`;
        pluma = "L";
      }
      return d;
    }).join(""));
  }
  // Posición de los que bajan: esperan arriba, aceleran y se desvanecen al llegar
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function deslizar(pieza) {
    const fase = quieto ? .55 : (performance.now() / 5200 + pieza.pista * .5) % 1;
    const t = fase < .16 ? 0 : Math.pow((fase - .16) / .84, 1.6);
    const p = enPista(pieza.pista, t);
    pieza.a = (p.a * 180) / Math.PI;
    pieza.r = p.r;
    pieza.el.style.opacity = quieto ? 1 : Math.min(1, fase / .06, (1 - fase) / .07);
  }

  // ---- Más decoración navideña ----
  const COLORES = ["#ff5d6c", "#ffd34d", "#5ee08a", "#6cc4ff"];
  const foco = (x, y, i, r = 2.6) => `<circle class="halo" cx="${x}" cy="${y}" r="${r * 2.4}" fill="${COLORES[i % 4]}" opacity=".35" style="animation-delay:${-i * .27}s"/><circle cx="${x}" cy="${y}" r="${r}" fill="${COLORES[i % 4]}"/>`;
  const pinoDeco = (s) => `<g transform="scale(${s})">${pino(1)}<g transform="translate(0 -12)">${[[-20, -2], [-8, 3], [6, 4], [20, 0], [-14, -20], [0, -17], [14, -22], [-6, -38], [8, -40], [0, -54]].map(([x, y], i) => foco(x, y, i)).join("")}
    <path d="M-24 -8 Q0 6 26 -12 M-14 -30 Q2 -20 16 -34" fill="none" stroke="#e8c474" stroke-width="2"/><path d="M0 -92 l4 9 10 1 -7 7 2 10 -9 -5 -9 5 2 -10 -7 -7 10 -1Z" fill="#ffd34d"/></g></g>`;
  const fogata = () => `<circle class="halo" cy="-12" r="44" fill="url(#calido)"/>${sombra(30, 2)}
    <path d="M-18 2 L14 -8 M18 2 L-14 -8" stroke="#6b4226" stroke-width="7" stroke-linecap="round"/>
    <g class="llama"><path d="M0 -40 C10 -28 18 -18 12 -8 C8 -1 -8 -1 -12 -8 C-18 -18 -6 -22 0 -40Z" fill="#ff8a2a"/><path d="M1 -26 C7 -18 9 -12 5 -7 C2 -3 -4 -3 -6 -7 C-9 -13 -2 -16 1 -26Z" fill="#ffe27a"/></g>
    ${[-22, -10, 2, 14, 24].map((x) => `<ellipse cx="${x}" cy="4" rx="6" ry="4" fill="#8b98ad"/>`).join("")}`;
  const reno = (lado) => `${sombra(26)}<g transform="scale(${lado} 1)"><path d="M-16 -4 v-16 M-7 -4 v-15 M9 -4 v-15 M17 -4 v-17" stroke="#6b4226" stroke-width="4" stroke-linecap="round"/>
    <ellipse cy="-24" rx="22" ry="13" fill="#a9713f"/><path d="M12 -30 L20 -46 L30 -42 L24 -24Z" fill="#a9713f"/><ellipse cx="26" cy="-47" rx="11" ry="9" fill="#b9804b"/>
    <path d="M22 -55 q-6 -10 -2 -16 m-1 8 l-7 -4 M29 -55 q6 -10 3 -16 m0 8 l7 -4" fill="none" stroke="#6b4226" stroke-width="3" stroke-linecap="round"/>
    <circle cx="28" cy="-49" r="1.8" fill="#222"/><circle class="halo" cx="37" cy="-45" r="7" fill="#ff5d6c" opacity=".5"/><circle cx="37" cy="-45" r="3.6" fill="#e3303f"/>
    <path d="M13 -32 q6 8 14 4" fill="none" stroke="#b3263c" stroke-width="4"/><circle cx="19" cy="-25" r="3" fill="#ffd34d"/></g>`;
  const estanque = () => `<ellipse rx="44" ry="15" fill="#9fd4f4" stroke="#fff" stroke-width="4"/><path d="M-26 -3 q14 -6 30 -2 M-6 6 q14 4 28 -3" fill="none" stroke="#e6f7ff" stroke-width="2" stroke-linecap="round"/>`;
  const arco = () => `${sombra(36)}${[-1, 1].map((l) => `<path d="M${l * 32} 0 V-46 C${l * 32} -72 ${l * 4} -70 ${l * 4} -54" fill="none" stroke="#fff3da" stroke-width="8" stroke-linecap="round"/><path d="M${l * 32} 0 V-46 C${l * 32} -72 ${l * 4} -70 ${l * 4} -54" fill="none" stroke="#c1303f" stroke-width="8" stroke-dasharray="7 8"/>`).join("")}
    <circle cy="-60" r="9" fill="#2f7a55"/><path d="M-10 -58 l10 6 10 -6 -10 14Z" fill="#c1303f"/>`;
  const medias = () => `${sombra(40)}<path d="M-38 0 V-48 M38 0 V-48" stroke="#6b4226" stroke-width="5" stroke-linecap="round"/><path d="M-38 -46 Q0 -32 38 -46" fill="none" stroke="#e8c474" stroke-width="2"/>
    ${[[-22, -41, "#c1303f"], [-2, -39, "#2f7a55"], [18, -41, "#375689"]].map(([x, y, c]) => `<path d="M${x} ${y} h10 v14 q8 2 8 8 q-4 6 -12 3 l-6 -5Z" fill="${c}"/><rect x="${x - 1}" y="${y - 2}" width="12" height="5" rx="2" fill="#f6ecd9"/>`).join("")}`;
  const municion = () => `${sombra(16)}${[[-9, -5], [0, -5], [9, -5], [-4.5, -12], [4.5, -12], [0, -19]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#fff" stroke="#a9c2e0"/>`).join("")}`;

  // ---- Paseos: cada uno recorre su trozo de isla y se saluda al cruzarse ----
  function pasear(p) {
    const t = quieto ? 0 : performance.now(), { centro, amp = 0, periodo = 9000, fase = 0, vuelta } = p.paseo;
    p.a = vuelta ? centro + t / vuelta : centro + amp * Math.sin((t / periodo) * Math.PI * 2 + fase);
    p.rot = quieto ? 0 : Math.sin(t / 130 + fase * 3) * 7; // bamboleo al andar
  }
  let ultimoSaludo = 0;
  function cruces() {
    const ahora = performance.now();
    if (quieto || ahora - ultimoSaludo < 3200) return;
    const andan = piezas.filter((p) => p.paseo && p.z > 0);
    for (const u of andan) {
      const v = andan.find((o) => o !== u && !(u.paseo.vuelta && o.paseo.vuelta) && Math.hypot(o.x - u.x, o.y - u.y) < 30);
      if (!v) continue;
      ultimoSaludo = ahora;
      [u, v].forEach((p, i) => Coreografia.mover(p.el.querySelector(".gesto"), ["translate(0,0)", "translate(0,-18px)", "translate(0,0)", "translate(0,-9px)", "translate(0,0)"], 800, { delay: i * 120 }));
      destello((u.x + v.x) / 2, Math.min(u.y, v.y) - 46);
      return;
    }
  }

  // ---- Reparto en el anillo: ángulo en grados (0 = al frente), radio 0–1.1 ----
  const reparto = () => [
    { id: "fogata", a: 4, r: .99, dibujo: fogata() }, { id: "estanque", a: 262, r: .7, encima: -.6, dibujo: estanque() },
    { id: "reno1", a: 36, r: .66, dibujo: reno(1) }, { id: "reno2", a: 316, r: .9, dibujo: reno(-1) },
    { id: "arco", a: 182, r: .98, dibujo: arco() }, { id: "medias", a: 122, r: .7, dibujo: medias() },
    { id: "deco1", a: 62, r: .76, dibujo: pinoDeco(.72) }, { id: "deco2", a: 282, r: .7, dibujo: pinoDeco(.8) },
    { id: "deco3", a: 206, r: .94, dibujo: pinoDeco(.62) }, { id: "deco4", a: 156, r: .96, dibujo: pinoDeco(.55) },
    { id: "municion1", a: 338, r: .86, dibujo: municion() }, { id: "municion2", a: 96, r: .94, dibujo: municion() },
    { id: "paquetes3", a: 16, r: .66, dibujo: paquetes() }, { id: "iglu2", a: 100, r: .66, dibujo: iglu() },
    { id: "baston3", a: 166, r: .5, dibujo: baston(.9) }, { id: "baston4", a: 250, r: .96, dibujo: baston(.8) },
    { id: "montana", a: 0, r: 0, fijo: 1, dibujo: montana() },
    { id: "arbol", a: 0, r: 0, escala: .82, encima: .002, dibujo: arbol() },
    { id: "loma1", a: 138, r: .72, dibujo: loma(92, 46) }, { id: "loma2", a: 214, r: .84, dibujo: loma(70, 30) },
    { id: "loma3", a: 342, r: .58, dibujo: loma(58, 24) }, { id: "loma4", a: 76, r: .84, dibujo: loma(64, 28) },
    { id: "cabana", a: 168, r: .72, dibujo: cabana() }, { id: "iglu", a: 218, r: .56, dibujo: iglu() },
    { id: "baston1", a: 14, r: .92, dibujo: baston(.8) }, { id: "baston2", a: 344, r: .92, dibujo: baston(.8) },
    { id: "paquetes", a: 70, r: .52, dibujo: paquetes() }, { id: "farola", a: 304, r: .64, dibujo: farola() },
    { id: "valla", a: 194, r: .92, dibujo: valla() }, { id: "p5", a: 128, r: .9, dibujo: pino(.42) }, { id: "p6", a: 258, r: .92, dibujo: pino(.45) },
    { id: "muneco", a: 328, r: .72, dibujo: actor("muneco", "normal", 68) },
    { id: "paquetes2", a: 52, r: .9, dibujo: paquetes() },
    { id: "pino7", a: 108, r: .86, dibujo: pino(.6) }, { id: "pino8", a: 234, r: .86, dibujo: pino(.55) },
    { id: "farola2", a: 288, r: .86, dibujo: farola() },
    { id: "ayuda", a: 52, r: .17 * K, encima: .2, dibujo: actor("ayuda", "saluda", 40) },
    { id: "trineo", pista: 0, a: 0, r: .12, dibujo: actor("trineo", "trineo", 50) },
    { id: "bajada", pista: 1, a: 0, r: .12, dibujo: actor("bajada", "trineo", 50) },
    { id: "bola", paseo: { centro: 318, amp: 38, periodo: 8000 }, a: 320, r: .8, dibujo: actor("bola", "patina", 56) },
    { id: "par1", paseo: { centro: 28, vuelta: 130 }, a: 28, r: .76, dibujo: actor("par1", "patina", 50) },
    { id: "par2", paseo: { centro: 44, vuelta: 130, fase: 1 }, a: 44, r: .76, dibujo: actor("par2", "patina", 50) },
    { id: "a3", paseo: { centro: 345, amp: 42, periodo: 11000, fase: 3.14 }, a: 345, r: .86, dibujo: actor("a3", "frente", 46) },
    { id: "a5", paseo: { centro: 58, amp: 44, periodo: 9500 }, a: 58, r: .86, dibujo: actor("a5", "frente", 44) },
    { id: "a2", paseo: { centro: 182, amp: 55, periodo: 12000 }, a: 182, r: .84, dibujo: actor("a2", "frente", 44) },
    { id: "p1", a: 150, r: .8, dibujo: pino(.9) }, { id: "p2", a: 200, r: .7, dibujo: pino(.65) },
    { id: "p3", a: 92, r: .55, dibujo: pino(.5) }, { id: "p4", a: 312, r: .7, dibujo: pino(.55) }
  ];

  // ---- Montaje ----
  const piezas = reparto();
  let orden = "";
  const MARCO = ancha.matches ? { x: -150, y: 74, w: 700, h: 512 } : { x: -20, y: 40, w: 440, h: 565 };
  const encuadre = () => $("#paisaje svg").setAttribute("viewBox", `${MARCO.x} ${MARCO.y} ${MARCO.w} ${MARCO.h}`);

  function montar() {
    $("#paisaje").innerHTML = `<svg preserveAspectRatio="xMidYMid meet" role="img" aria-label="¡Feliz Navidad!">
      <defs>
        <radialGradient id="calido"><stop offset="0" stop-color="#ffd98c" stop-opacity=".75"/><stop offset="1" stop-color="#ffd98c" stop-opacity="0"/></radialGradient>
        <linearGradient id="nieve" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#b4cae6"/></linearGradient>
        <linearGradient id="ladera" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9db8dc"/><stop offset="1" stop-color="#3d5a88"/></linearGradient>
        <filter id="bruma" x="-30%" y="-150%" width="160%" height="400%"><feGaussianBlur stdDeviation="14"/></filter>
        <filter id="lejos" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.8"/></filter>
      </defs>
      <g id="montes">
        <g opacity=".75">${Cordillera({ puntos: sierra(236, 318, 100, 3), base: 372, roca: "#34507a", sombra: "#2a4268", nieve: "#9db2d6", nieveSombra: "#7e95bd", semilla: 3, capa: 28 })}</g>
        ${Cordillera({ puntos: sierra(214, 348, 128, 17), base: 372, roca: "#4f6b95", sombra: "#3d5881", nieve: "#eef4fd", nieveSombra: "#b9cbea", semilla: 17, capa: 36 })}
        ${Bosque(-900, 1300, 366, "#213a5e", 23)}
      </g>
      <g class="niebla-isla" filter="url(#bruma)" fill="#c9dcf5"><ellipse cx="80" cy="340" rx="130" ry="22" opacity=".34"/><ellipse cx="330" cy="352" rx="140" ry="26" opacity=".3"/></g>
      <ellipse cx="200" cy="${CY + FONDO + 45}" rx="${RX * 1.16}" ry="${FONDO * .62}" fill="#061634" opacity=".55" filter="url(#lejos)"/>
      <path id="falda" fill="url(#ladera)"/>
      <path id="grietas" fill="none" stroke="#a9c4e2" stroke-width="5" stroke-linecap="round" opacity=".55"/>
      <path id="cima" fill="url(#nieve)" stroke="#fff" stroke-width="2.5"/>
      <path id="huellas" fill="none" stroke="#a9c4e2" stroke-width="7" stroke-linecap="round" opacity=".5"/>
      <path id="cable" fill="none" stroke="#1b4d38" stroke-width="2.5"/>
      <g id="luces">${Array.from({ length: ancha.matches ? 52 : 40 }, (_, i) => `<g>${foco(0, 0, i, 3.4)}</g>`).join("")}</g>
      <g id="anillo">${piezas.map((p) => `<g id="a-${p.id}">${p.dibujo}</g>`).join("")}</g>
      <g id="a-cartel">${cartel()}</g>
      <g id="nube" opacity="0"><g fill="#fff">${[[-20, -4, 8], [-9, -10, 10], [6, -9, 9], [19, -3, 7], [-28, 0, 5], [28, -1, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g></g>
      <path id="gorrito" d="M-9 4 Q-6 -14 12 -8 L9 4Z M-11 3 H11 V8 H-11Z" fill="#a92f44" stroke="#f6ecd9" stroke-width="1.5" opacity="0"/>
      <circle id="pelota" r="6" fill="#fff" stroke="#a9c4e2" opacity="0"/>
      <path id="destello" fill="#ffe9b8" opacity="0"/>
      <g id="proyectiles"></g>
      <g id="charla" opacity="0" pointer-events="none"><path class="pico" d="M-6 -1 L0 8 L6 -1Z" fill="#fff8ec"/><rect y="-25" height="25" rx="10" fill="#fff8ec"/>
        <text y="-8" text-anchor="middle" font-family="Caveat, cursive" font-size="17" font-weight="700" fill="#3d2a22"></text></g>
    </svg>`;
    for (const p of piezas) p.el = $(`#a-${p.id}`);
    $$("#paisaje .jugueton").forEach((g) => g.addEventListener("click", () => saltar(g)));
    ancha.onchange = () => location.reload(); // al cambiar de forma la pantalla se vuelve a armar
    encuadre();
    proyectar(0);
  }

  // ---- Proyección ----
  const punto = (ang, r, inc = 0) => [CX + Math.sin(ang) * r * RX, CY + Math.cos(ang) * r * radioY(inc)];
  function proyectar(giroAct, inc = 0) {
    const borde = [];
    for (let i = 0; i <= 48; i++) {
      const base = (i / 48) * Math.PI * 2; // el contorno irregular gira con la isla
      const r = 1.06 + .045 * Math.sin(3 * base) + .03 * Math.sin(7 * base + 1);
      borde.push([...punto(base + giroAct, r, inc), Math.sin(9 * base) * 7]);
    }
    const xy = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`;
    $("#cima").setAttribute("d", "M" + borde.map(xy).join("L") + "Z");
    const frente = borde.filter(([, y]) => y >= CY - 4).sort((a, b) => a[0] - b[0]);
    $("#falda").setAttribute("d", "M" + frente.map(xy).join("L") + "L" + [...frente].reverse().map(([x, y, h]) => xy([x, y + 58 + h * 1.6])).join("L") + "Z");
    $("#huellas").setAttribute("d", [.6, 2.7, 4.4].map((b) => {
      const [p0, p1, p2] = [punto(b + giroAct, .28, inc), punto(b + .3 + giroAct, .65, inc), punto(b + .1 + giroAct, .95, inc)];
      return `M${xy(p0)}Q${xy(p1)} ${xy(p2)}`;
    }).join(""));

    $("#grietas").setAttribute("d", [.2, 1.1, 2, 2.9, 3.7, 4.6, 5.5].filter((b) => Math.cos(b + giroAct) > .15).map((b) => {
      const [x, y] = punto(b + giroAct, 1.04, inc);
      return `M${xy([x, y + 12])}l${(Math.sin(b * 5) * 7).toFixed(1)} 20 l-3 16`;
    }).join(""));
    // guirnalda de luces colgada del borde
    const bombillas = [...$("#luces").children];
    const colgar = (i) => {
      const ang = (i / bombillas.length) * Math.PI * 2 + giroAct;
      const r = 1.06 + .045 * Math.sin(3 * (ang - giroAct)) + .03 * Math.sin(7 * (ang - giroAct) + 1);
      const [x, y] = punto(ang, r, inc);
      return [x, y + 10 + (i % 2) * 6, Math.cos(ang) > -.05];
    };
    let cable = "", pluma = "M";
    bombillas.forEach((b, i) => {
      const [x, y, alFrente] = colgar(i);
      b.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      b.style.display = alFrente ? "" : "none";
    });
    for (let i = 0; i <= bombillas.length; i++) {
      const [x, y, alFrente] = colgar(i % bombillas.length);
      if (!alFrente) { pluma = "M"; continue; }
      cable += `${pluma}${xy([x, y - 3])}`;
      pluma = "L";
    }
    $("#cable").setAttribute("d", cable);
    $("#a-cartel").setAttribute("transform", `translate(${(CX + Math.sin(giroAct) * 22).toFixed(1)} ${(CY + radioY(inc) * 1.1 + 42).toFixed(1)})`);

    moldearMontana(giroAct, inc);
    for (const p of piezas) {
      if (p.pista !== undefined) deslizar(p);
      if (p.paseo) pasear(p);
      const ang = (p.a * Math.PI) / 180 + giroAct;
      const [x, y] = punto(ang, p.r, inc);
      const z = Math.cos(ang) * p.r; // +1 cerca, -1 lejos
      const s = p.fijo ? 1 : (.9 + .18 * z) * (p.escala || 1) * ESCALA;
      const sube = p.fijo ? 0 : altura(p.r); // lo que está sobre la montaña se apoya en su ladera
      p.x = x; p.y = y - sube; p.z = z + (p.encima || 0); p.s = s;
      p.el.setAttribute("transform", `translate(${x.toFixed(1)} ${(y - sube + (p.dy || 0) * Math.max(0, Math.cos(ang))).toFixed(1)}) scale(${s.toFixed(3)})${p.pista !== undefined ? ` rotate(${(Math.sin(ang) * 16).toFixed(1)})` : p.rot ? ` rotate(${p.rot.toFixed(1)})` : ""}`);
    }
    cruces();
    seguirGlobo();
    // Orden de dibujo según la profundidad
    const nuevo = [...piezas].sort((a, b) => a.z - b.z);
    const clave = nuevo.map((p) => p.id).join();
    if (clave !== orden) {
      orden = clave;
      nuevo.forEach((p) => $("#anillo").appendChild(p.el));
    }
    $("#montes").setAttribute("transform", `translate(${(Math.sin(giroAct) * 45).toFixed(1)} 58)`);
  }

  // ---- Guerra de bolas de nieve ----
  const BANDA = ["bola", "par1", "par2", "a3", "a5", "a2"];
  const aLaVista = () => BANDA.map((id) => piezas.find((p) => p.id === id)).filter((p) => p.z > .1);
  const luego = (ms, hacer) => setTimeout(hacer, ms);

  // ---- Charlas entre amigos ----
  let hablante = null, chiste = Math.floor(Math.random() * CHISTES.length), ocupados = false;
  // El globo sigue a quien habla y nunca se sale de los lados
  function seguirGlobo() {
    if (!hablante) return;
    const g = $("#charla"), medio = +g.dataset.medio;
    const x = Math.min(MARCO.x + MARCO.w - 2 - medio, Math.max(MARCO.x + 2 + medio, hablante.x)), y = hablante.y - 66 * hablante.s;
    g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    g.querySelector(".pico").setAttribute("transform", `translate(${Math.max(12 - medio, Math.min(medio - 12, hablante.x - x)).toFixed(1)} 0)`);
  }
  function decir(pieza, frase) {
    const g = $("#charla"), texto = g.querySelector("text");
    texto.textContent = frase;
    const medio = texto.getComputedTextLength() / 2 + 10;
    g.querySelector("rect").setAttribute("x", -medio);
    g.querySelector("rect").setAttribute("width", medio * 2);
    g.dataset.medio = medio;
    hablante = pieza;
    g.setAttribute("opacity", 1);
    seguirGlobo();
    Coreografia.mover(pieza.el.querySelector(".gesto"), ["translate(0,0)", "translate(0,-7px)", "translate(0,0)"], 360);
  }
  function callar() {
    hablante = null;
    ocupados = false;
    $("#charla").setAttribute("opacity", 0);
  }
  function charlar() {
    const vistos = aLaVista();
    if (ocupados || document.hidden || vistos.length < 2) return;
    ocupados = true;
    // conversan los dos que estén más cerca
    let par, corta = Infinity;
    vistos.forEach((u, i) => vistos.slice(i + 1).forEach((v) => {
      const distancia = Math.hypot(u.x - v.x, u.y - v.y);
      if (distancia < corta) { corta = distancia; par = [u, v]; }
    }));
    const lineas = CHISTES[chiste++ % CHISTES.length];
    lineas.forEach((frase, i) => luego(i * 1800, () => decir(par[i % 2], frase)));
    luego(lineas.length * 1800 + 300, callar);
  }

  const nuevo = (etiqueta, atributos) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", etiqueta);
    Object.entries(atributos).forEach(([k, v]) => el.setAttribute(k, v));
    return $("#proyectiles").appendChild(el);
  };
  function bolazo(de, para) {
    const bola = nuevo("circle", { r: 7, fill: "#fff", stroke: "#8fadd4", "stroke-width": 1.5 });
    const en = (x, y) => ({ transform: `translate(${x}px,${y}px)` });
    mover(de.el.querySelector(".gesto"), ["translate(0,0)", "translate(-6px,2px)", "translate(9px,-5px)", "translate(0,0)"], 380);
    const x = para.x, y = para.y - 30 * para.s;
    bola.animate([en(de.x, de.y - 36), en((de.x + x) / 2, Math.min(de.y, y) - 80), en(x, y)], { duration: 620, easing: "linear", fill: "forwards" });
    luego(610, () => {
      bola.remove();
      for (let i = 0; i < 9; i++) {
        const ang = (i / 9) * Math.PI * 2, copo = nuevo("circle", { r: 2 + (i % 3), fill: "#fff" });
        copo.animate([{ ...en(x, y), opacity: 1 }, { ...en(x + Math.cos(ang) * 24, y + Math.sin(ang) * 20 + 8), opacity: 0 }], { duration: 480, easing: "ease-out", fill: "forwards" });
        luego(500, () => copo.remove());
      }
      mover(para.el.querySelector(".gesto"), ["translate(0,0)", "translate(7px,0)", "translate(-6px,0)", "translate(3px,0)", "translate(0,0)"], 420);
    });
  }
  function guerra() {
    const vistos = aLaVista();
    if (vistos.length < 2) return;
    for (let n = 0; n < 6; n++) {
      luego(n * 520, () => {
        const ahora = aLaVista();
        if (ahora.length < 2) return;
        const de = ahora[n % ahora.length], otros = ahora.filter((p) => p !== de);
        bolazo(de, otros[(n * 2 + 1) % otros.length]);
      });
    }
  }
  // ---- Coreografías ----
  const gesto = (id) => $(`#a-${id} .gesto`);
  const donde = (id) => piezas.find((p) => p.id === id);
  const { mover } = Coreografia;
  function destello(x, y) {
    const d = $("#destello");
    d.setAttribute("d", `M${x} ${y - 14} l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4Z`);
    d.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], 700);
  }
  function lanzar(selector, de, para) {
    const a = donde(de), b = donde(para), cuadro = (x, y, o) => ({ transform: `translate(${x}px,${y}px)`, opacity: o });
    $(selector).animate([
      cuadro(a.x, a.y - 40, 1), cuadro((a.x + b.x) / 2, Math.min(a.y, b.y) - 110, 1), cuadro(b.x, b.y - 40, 1), cuadro(b.x, b.y - 40, 0)
    ], { duration: 1500, easing: "ease-in-out" });
  }
  let caidas = 0;
  // Tambaleo, anticipación, volteo, aplastón en la nieve, sacudida y saltito. La altura nunca es negativa: no atraviesa el suelo.
  function tropiezo(id) {
    const f = (offset, alto, giro, ancho = 1, largo = 1) =>
      ({ offset, transform: `translate(0px,${-28 - alto}px) rotate(${giro}deg) translate(0px,28px) scale(${ancho},${largo})` });
    gesto(id).animate([
      f(0, 0, 0), f(.07, 0, -10), f(.13, 0, 12), f(.19, 0, -16), f(.26, 0, 0, 1.14, .82), f(.37, 36, 140, .9, 1.12),
      f(.46, 30, 260), f(.53, 0, 360, 1.3, .66), f(.6, 0, 360, .94, 1.06), f(.66, 0, 370), f(.71, 0, 350), f(.76, 0, 368),
      f(.81, 0, 360, 1.1, .9), f(.89, 18, 360, .94, 1.08), f(.95, 0, 360, 1.08, .93), f(1, 0, 360)
    ], { duration: 2400, easing: "linear" });
    setTimeout(() => {
      const p = donde(id), nube = $("#nube");
      nube.setAttribute("transform", `translate(${p.x} ${p.y}) scale(${p.s})`);
      nube.animate([{ opacity: 0 }, { opacity: .95, offset: .2 }, { opacity: 0 }], 800);
      nube.firstElementChild.animate([{ transform: "scale(.4)" }, { transform: "scale(1.5) translateY(-6px)" }], { duration: 800, easing: "ease-out" });
    }, 1270);
  }
  const momentos = [
    // 1. Desde la cima, un empujoncito a los trineos
    () => {
      mover(gesto("ayuda"), ["translate(0,0)", "translate(-5px,0)", "translate(12px,6px)", "translate(0,0)"], 1100);
    },
    // 2. Pareja en sincronía que choca las alas
    () => {
      mover(gesto("par1"), ["translate(0,0)", "translate(-14px,6px)", "translate(10px,-6px)", "translate(0,0)"], 1800);
      mover(gesto("par2"), ["translate(0,0)", "translate(14px,6px)", "translate(-10px,-6px)", "translate(0,0)"], 1800);
      setTimeout(() => { const a = donde("par1"), b = donde("par2"); destello((a.x + b.x) / 2, (a.y + b.y) / 2 - 34); }, 1200);
    },
    // Relevo de gorro
    () => {
      lanzar("#gorrito", "ayuda", "bola");
      setTimeout(() => mover(gesto("bola"), ["translate(0,0)", "translate(0,-12px)", "translate(0,0)"], 500), 1100);
    },
    // Tropiezo cómico, por turnos
    () => tropiezo(["bajada", "par2", "bola"][caidas++ % 3]),
    // 4. Miradas y rebotes
    () => ["ayuda", "bajada", "bola", "par2"].forEach((id, i) =>
      mover(gesto(id), ["translate(0,0)", "translate(0,-12px)", "translate(0,0)"], 500, { delay: i * 120 }))
  ];

  // Al tocar un pingüino (o el muñeco) da un brinco y pone cara feliz
  function saltar(el) {
    el.classList.remove("salta");
    el.getBoundingClientRect(); // reinicia la animación
    el.classList.add("salta");
    const id = el.closest("[id^=a-]").id.slice(2);
    if (id === "muneco") return;
    const figura = el.querySelector("image");
    const base = (figura.dataset.base ||= figura.getAttribute("href"));
    figura.setAttribute("href", Pingu(id, "feliz"));
    setTimeout(() => figura.setAttribute("href", base), 900);
  }

  // ---- Arranque ----
  montar();
  // Charlan casi todo el tiempo; aparte, cada pocos segundos hay bolas de nieve o una travesura
  setTimeout(charlar, 900);
  setInterval(charlar, 2500);
  Coreografia.bucle(momentos.flatMap((momento) => [guerra, momento]), 4600);
  Giro($("#paisaje"), { alCambiar: proyectar, inclinacion: [-.21, .28], giroscopio: true });
})();
