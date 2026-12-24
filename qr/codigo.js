// Codificador QR propio (modo byte, corrección de errores nivel M, versiones 1 a 10).
// Devuelve una matriz cuadrada: true = módulo oscuro. Sigue la norma ISO/IEC 18004.
window.codigoQR = (texto) => {
  // Por versión: [bytes de corrección por bloque, bloques cortos, datos por bloque corto, bloques largos]
  const TABLA = [null,
    [10, 1, 16, 0], [16, 1, 28, 0], [26, 1, 44, 0], [18, 2, 32, 0], [24, 2, 43, 0],
    [16, 4, 27, 0], [18, 4, 31, 0], [22, 2, 38, 2], [22, 3, 36, 2], [26, 4, 43, 1]];
  const ALINEACION = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];

  const bytes = new TextEncoder().encode(texto);
  const datosDe = (v) => { const [, c, n, l] = TABLA[v]; return c * n + l * (n + 1); };
  let version = 1;
  while (version <= 10 && bytes.length + (version < 10 ? 2 : 3) > datosDe(version)) version++;
  if (version > 10) throw new Error("La dirección es demasiado larga para este código");

  // 1. Cadena de bits: modo, longitud, datos, terminador y relleno
  const bits = [];
  const meter = (valor, n) => { for (let i = n - 1; i >= 0; i--) bits.push((valor >> i) & 1); };
  meter(4, 4);
  meter(bytes.length, version < 10 ? 8 : 16);
  bytes.forEach((b) => meter(b, 8));
  const total = datosDe(version);
  meter(0, Math.min(4, total * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const datos = [];
  for (let i = 0; i < bits.length; i += 8) datos.push(parseInt(bits.slice(i, i + 8).join(""), 2));
  for (let i = 0; datos.length < total; i++) datos.push(i % 2 ? 17 : 236);

  // 2. Reed-Solomon sobre GF(256)
  const por = (a, b) => { let r = 0; for (let i = 7; i >= 0; i--) { r = (r << 1) ^ ((r >> 7) * 0x11d); if ((b >> i) & 1) r ^= a; } return r; };
  const [ecc, cortos, porBloque, largos] = TABLA[version];
  let generador = [1], raiz = 1;
  for (let i = 0; i < ecc; i++) {
    const nuevo = [...generador, 0];
    generador.forEach((c, j) => (nuevo[j + 1] ^= por(c, raiz)));
    generador = nuevo;
    raiz = por(raiz, 2);
  }
  const corregir = (bloque) => {
    const resto = new Array(ecc).fill(0);
    for (const b of bloque) {
      const f = b ^ resto.shift();
      resto.push(0);
      for (let i = 0; i < ecc; i++) resto[i] ^= por(generador[i + 1], f);
    }
    return resto;
  };
  const bloques = [];
  for (let i = 0, desde = 0; i < cortos + largos; i++) {
    const n = porBloque + (i >= cortos ? 1 : 0);
    bloques.push(datos.slice(desde, desde + n));
    desde += n;
  }
  const correccion = bloques.map(corregir);
  const final = [];
  for (let i = 0; i <= porBloque; i++) bloques.forEach((b) => i < b.length && final.push(b[i]));
  for (let i = 0; i < ecc; i++) correccion.forEach((c) => final.push(c[i]));

  // 3. Patrones fijos
  const lado = 17 + version * 4;
  const m = Array.from({ length: lado }, () => new Array(lado).fill(false));
  const fijo = Array.from({ length: lado }, () => new Array(lado).fill(false));
  const poner = (x, y, v) => { m[y][x] = !!v; fijo[y][x] = true; };
  for (let i = 0; i < lado; i++) { poner(6, i, i % 2 === 0); poner(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [lado - 4, 3], [3, lado - 4]]) {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy;
      if (x >= 0 && y >= 0 && x < lado && y < lado) poner(x, y, d !== 2 && d !== 4);
    }
  }
  const centros = ALINEACION[version], fin = centros.length - 1;
  centros.forEach((cy, i) => centros.forEach((cx, j) => {
    if ((i === 0 && j === 0) || (i === 0 && j === fin) || (i === fin && j === 0)) return;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) poner(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }));
  if (version >= 7) {
    let r = version;
    for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >> 11) * 0x1f25);
    const info = (version << 12) | r;
    for (let i = 0; i < 18; i++) {
      const v = (info >> i) & 1, a = lado - 11 + (i % 3), b = Math.floor(i / 3);
      poner(a, b, v); poner(b, a, v);
    }
  }
  // Información de formato (nivel M = 00) según la máscara
  const formato = (mascara) => {
    let r = mascara;
    for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >> 9) * 0x537);
    const info = ((mascara << 10) | r) ^ 0x5412;
    const bit = (i) => (info >> i) & 1;
    for (let i = 0; i <= 5; i++) poner(8, i, bit(i));
    poner(8, 7, bit(6)); poner(8, 8, bit(7)); poner(7, 8, bit(8));
    for (let i = 9; i < 15; i++) poner(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) poner(lado - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) poner(8, lado - 15 + i, bit(i));
    poner(8, lado - 8, 1);
  };
  formato(0);

  // 4. Colocar los datos en zigzag
  let k = 0;
  for (let der = lado - 1; der >= 1; der -= 2) {
    if (der === 6) der = 5;
    for (let v = 0; v < lado; v++) for (let j = 0; j < 2; j++) {
      const x = der - j, y = ((der + 1) & 2) === 0 ? lado - 1 - v : v;
      if (fijo[y][x]) continue;
      m[y][x] = k < final.length * 8 && ((final[k >> 3] >> (7 - (k & 7))) & 1) === 1;
      k++;
    }
  }

  // 5. Elegir la máscara con menor penalización
  const MASCARAS = [
    (x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0, (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
    (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0];
  const invertir = (n) => m.forEach((fila, y) => fila.forEach((v, x) => { if (!fijo[y][x] && MASCARAS[n](x, y)) fila[x] = !v; }));
  const penalizar = () => {
    let p = 0, oscuros = 0;
    const lineas = [...m.map((f) => f.map(Number).join("")), ...m.map((_, x) => m.map((f) => Number(f[x])).join(""))];
    for (const l of lineas) {
      for (const tramo of l.match(/0+|1+/g)) if (tramo.length >= 5) p += tramo.length - 2;
      for (let i = 0; i + 11 <= l.length; i++) { const t = l.substr(i, 11); if (t === "10111010000" || t === "00001011101") p += 40; }
    }
    for (let y = 0; y < lado; y++) for (let x = 0; x < lado; x++) {
      if (m[y][x]) oscuros++;
      if (x && y && m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) p += 3;
    }
    return p + Math.floor(Math.abs((oscuros * 100) / (lado * lado) - 50) / 5) * 10;
  };
  let mejor = 0, menor = Infinity;
  for (let n = 0; n < 8; n++) {
    formato(n); invertir(n);
    const p = penalizar();
    if (p < menor) { menor = p; mejor = n; }
    invertir(n);
  }
  formato(mejor); invertir(mejor);
  return m;
};
