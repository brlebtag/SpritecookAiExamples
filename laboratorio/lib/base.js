// Base: contas pequenas usadas pelas outras partes. Funciona no navegador (global Tec) e no Node (require).
(T => {
  T.lim = (v, a, b) => v < a ? a : v > b ? b : v;
  T.mix = (a, b, t) => a + (b - a) * t;
  T.suave = t => (t = T.lim(t, 0, 1), t * t * (3 - 2 * t));                 // smoothstep
  T.chega = (taxa, dt) => taxa <= 0 ? 1 : 1 - Math.exp(-taxa * dt);         // fração a andar neste passo, igual em qualquer taxa de quadros
  T.vai = (v, alvo, d) => v < alvo ? Math.min(v + d, alvo) : Math.max(v - d, alvo);
  T.resto = (a, n) => ((a % n) + n) % n;                                    // resto sempre positivo
  T.hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  T.dado = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  T.hash = (...v) => { let h = 2166136261; for (const x of v) { h = Math.imul(h ^ (x | 0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); h ^= h >>> 15; } return h >>> 0; };
  T.BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  T.BAYER8 = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  // Imagem simples: {w, h, d} com d em RGBA de 8 bits (o mesmo desenho do ImageData).
  T.img = (w, h, d) => ({ w, h, d: d || new Uint8ClampedArray(w * h * 4) });
  T.alfa = im => { const a = new Uint8Array(im.w * im.h); for (let i = 0; i < a.length; i++) a[i] = im.d[i * 4 + 3] > 127 ? 1 : 0; return a; };
  T.claro = (d, i) => .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2];
  // Distância exata até o ponto mais perto onde dentro[i] é 0 (Felzenszwalb e Huttenlocher). Fora da grade não conta.
  T.distancia = (dentro, w, h) => {
    const g = Float64Array.from(dentro, v => v ? 1e20 : 0), n = Math.max(w, h), f = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
    const linha = (ini, pulo, n) => {
      for (let q = 0; q < n; q++) f[q] = g[ini + q * pulo];
      let k = 0; v[0] = 0; z[0] = -Infinity; z[1] = Infinity;
      for (let q = 1; q < n; q++) { let s; for (;;) { const p = v[k]; s = ((f[q] + q * q) - (f[p] + p * p)) / (2 * (q - p)); if (s > z[k] || k === 0) break; k--; } if (s <= z[k]) s = -Infinity, k = -1; k++; v[k] = q; z[k] = s; z[k + 1] = Infinity; }
      for (let q = 0, k = 0; q < n; q++) { while (z[k + 1] < q) k++; g[ini + q * pulo] = (q - v[k]) ** 2 + f[v[k]]; }
    };
    for (let x = 0; x < w; x++) linha(x, w, h); for (let y = 0; y < h; y++) linha(y * w, 1, w);
    return Float32Array.from(g, Math.sqrt);
  };
  T.borra = (a, w, h, sigma) => { // gaussiano separável, com a borda repetida
    const r = Math.max(1, Math.ceil(sigma * 3)), k = []; let s = 0; for (let i = -r; i <= r; i++) { k.push(Math.exp(-i * i / (2 * sigma * sigma))); s += k[i + r]; }
    const passa = (a, px, py) => { const o = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (let i = -r; i <= r; i++) v += k[i + r] * a[T.lim(y + i * py, 0, h - 1) * w + T.lim(x + i * px, 0, w - 1)]; o[y * w + x] = v / s; } return o; };
    return passa(passa(a, 1, 0), 0, 1);
  };
})(globalThis.Tec ??= {}); if (typeof module !== 'undefined') module.exports = globalThis.Tec;
