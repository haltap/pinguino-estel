// Pingüinos modulares: plumaje + bufanda (color y patrón) + gorro + detalle + pose.
window.Pingu = (() => {
  const PLUMAJE = {
    pizarra: ["#93a8c0", "#62789a"], carbon: ["#586276", "#333b4a"], lavanda: ["#b0a5cc", "#7d7299"],
    crema: ["#e6ddcb", "#b3a68d"], menta: ["#a3c4b6", "#6f968a"]
  };
  const BUFANDA = { cereza: "#a92f44", pino: "#2f6b4f", mostaza: "#c99a3a", hielo: "#8fbcd4", terracota: "#b8664a" };

  const REPARTO = {
    ayuda:  { plumaje: "carbon",  bufanda: "mostaza",   patron: "rayas",  gorro: "doblado",  detalle: "linterna" },
    trineo: { plumaje: "crema",   bufanda: "cereza",    patron: "lisa",   gorro: "orejeras" },
    bajada: { plumaje: "lavanda", bufanda: "hielo",     patron: "puntos", gorro: "pompon" },
    bola:   { plumaje: "pizarra", bufanda: "terracota", patron: "rayas",  gorro: "pompon",   detalle: "gafas" },
    par1:   { plumaje: "menta",   bufanda: "cereza",    patron: "puntos", gorro: "doblado" },
    par2:   { plumaje: "pizarra", bufanda: "pino",      patron: "rayas",  gorro: "orejeras" },
    a1: { plumaje: "pizarra", bufanda: "pino",      patron: "rayas",  gorro: "pompon",   vista: "espalda" },
    a2: { plumaje: "carbon",  bufanda: "mostaza",   patron: "puntos", gorro: "doblado",  vista: "espalda" },
    a3: { plumaje: "lavanda", bufanda: "cereza",    patron: "lisa",   gorro: "orejeras", detalle: "gafas" },
    a4: { plumaje: "menta",   bufanda: "terracota", patron: "rayas",  gorro: "doblado",  vista: "espalda" },
    a5: { plumaje: "crema",   bufanda: "hielo",     patron: "lisa",   gorro: "pompon",   vista: "espalda" },
    a6: { plumaje: "carbon",  bufanda: "cereza",    patron: "puntos", gorro: "pompon",   detalle: "linterna" }
  };

  const patron = (tipo, espalda) => {
    const y = espalda ? 68 : 71;
    if (tipo === "rayas") return `<path d="M34 ${y - 4} v13 M50 ${y} v13 M66 ${y - 4} v13" stroke="#f6ecd9" stroke-width="3" opacity=".85"/>`;
    if (tipo === "puntos") return [32, 42, 52, 62, 70].map((x, i) => `<circle cx="${x}" cy="${y + (i % 2 ? 4 : 1)}" r="2" fill="#f6ecd9"/>`).join("");
    return "";
  };

  const gorro = (tipo, color) => {
    if (tipo === "orejeras") return `<path d="M25 44 Q26 6 50 8 Q74 6 75 44" fill="none" stroke="${color}" stroke-width="5"/>
      <circle cx="23" cy="46" r="10" fill="${color}"/><circle cx="77" cy="46" r="10" fill="${color}"/><circle cx="23" cy="46" r="5" fill="#f6ecd9"/><circle cx="77" cy="46" r="5" fill="#f6ecd9"/>`;
    if (tipo === "doblado") return `<path d="M27 26 Q28 -6 52 0 Q74 2 73 26Z" fill="${color}"/><rect x="24" y="19" width="52" height="12" rx="6" fill="#f6ecd9"/>
      <path d="M32 21 v8 M40 21 v8 M48 21 v8 M56 21 v8 M64 21 v8" stroke="#c9b28a" stroke-width="2"/>`;
    return `<path d="M29 24 Q46 -10 78 10 L71 24Z" fill="#8e2436"/><rect x="26" y="19" width="48" height="10" rx="5" fill="#f9f6ef"/><circle cx="79" cy="11" r="7" fill="#f9f6ef"/>`;
  };

  function dibujar(v, pose) {
    const [cuerpo, borde] = PLUMAJE[v.plumaje];
    const tela = BUFANDA[v.bufanda];
    const espalda = pose === "espalda" || (pose !== "frente" && v.vista === "espalda");
    const arriba = pose === "feliz" || pose === "saluda";
    const alas = arriba
      ? `<path d="M24 66 Q6 56 6 38 Q22 44 30 58Z M76 66 Q94 56 94 38 Q78 44 70 58Z" fill="${borde}"/>`
      : `<path d="M24 62 Q7 77 12 93 Q24 91 29 76Z M76 62 Q93 77 88 93 Q76 91 71 76Z" fill="${borde}"/>`;
    const cara = espalda
      ? `<path d="M30 60 C28 80 34 102 50 108" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".3"/>`
      : `<path d="M50 36 C40 27 28 35 31 50 C24 68 28 106 50 108 C72 106 76 68 69 50 C72 35 60 27 50 36Z" fill="#f9fafc"/>
        ${pose === "feliz"
          ? `<path d="M33 46 Q39 39 45 46 M55 46 Q61 39 67 46" fill="none" stroke="#182033" stroke-width="3" stroke-linecap="round"/>`
          : `<circle cx="39" cy="45" r="4.5" fill="#182033"/><circle cx="61" cy="45" r="4.5" fill="#182033"/><circle cx="40.6" cy="43.4" r="1.6" fill="#fff"/><circle cx="62.6" cy="43.4" r="1.6" fill="#fff"/>`}
        <ellipse cx="32" cy="54" rx="5.5" ry="3.5" fill="#ffa9b8" opacity=".75"/><ellipse cx="68" cy="54" rx="5.5" ry="3.5" fill="#ffa9b8" opacity=".75"/>
        <path d="M42 51 Q50 47 58 51 Q55 58 50 58 Q45 58 42 51Z" fill="#f2bd3a"/>
        ${v.detalle === "gafas" ? `<g fill="none" stroke="#6b4a2a" stroke-width="2"><circle cx="39" cy="45" r="8"/><circle cx="61" cy="45" r="8"/><path d="M47 45 h6"/></g>` : ""}`;
    const extra = {
      patina: `<path d="M22 119 H49 M51 119 H78" stroke="#e8c474" stroke-width="3" stroke-linecap="round"/>`,
      trineo: `<path d="M4 104 H92 Q108 104 106 90" fill="none" stroke="#c99a4a" stroke-width="6" stroke-linecap="round"/><path d="M10 117 H94 Q111 117 110 101" fill="none" stroke="#8e2436" stroke-width="5" stroke-linecap="round"/><path d="M26 106 V115 M76 106 V115" stroke="#6b4226" stroke-width="4"/>`
    }[pose] || "";
    const linterna = v.detalle === "linterna"
      ? `<circle cx="92" cy="96" r="14" fill="#ffd98c" opacity=".35"/><rect x="87" y="90" width="10" height="13" rx="3" fill="#ffd98c" stroke="#6b4226" stroke-width="2"/>` : "";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -18 112 140" width="224" height="280">
      <ellipse cx="37" cy="113" rx="12" ry="5.5" fill="#f2bd3a"/><ellipse cx="63" cy="113" rx="12" ry="5.5" fill="#f2bd3a"/>${alas}
      <path d="M50 14 C22 14 18 46 18 76 C18 102 32 114 50 114 C68 114 82 102 82 76 C82 46 78 14 50 14Z" fill="${cuerpo}" stroke="${borde}" stroke-width="1.8"/>
      ${cara}
      <path d="M22 ${espalda ? 60 : 62} Q50 ${espalda ? 74 : 77} 78 ${espalda ? 60 : 62} L79 72 Q50 89 21 72Z" fill="${tela}"/>
      ${patron(v.patron, espalda)}<path d="M62 76 L74 73 L79 98 L67 101Z" fill="${tela}"/><path d="M67 93 l11 -3" stroke="#f6ecd9" stroke-width="2.5"/>
      ${gorro(v.gorro, tela)}${linterna}${extra}</svg>`;
  }

  const cache = {};
  const pingu = (id, pose = "normal") => {
    const v = REPARTO[id];
    return (cache[id + pose] ||= "data:image/svg+xml," + encodeURIComponent(dibujar(v, pose)));
  };
  return pingu;
})();
