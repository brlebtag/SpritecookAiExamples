// Luz que para na parede, relevo a partir do contorno, dia e noite por tabela de cores, sombras no chão e brilho aditivo.
(T => {
  // ---- shadowcasting: paredes[y * w + x] = 1 onde a luz não passa. Uma varredura para as 8 fatias de 45 graus.
  const OIT = [[1, 0, 0, 1], [0, 1, 1, 0], [0, -1, 1, 0], [-1, 0, 0, 1], [-1, 0, 0, -1], [0, -1, -1, 0], [0, 1, -1, 0], [1, 0, 0, -1]];
  T.veDe = (par, w, h, cx, cy, raio) => {
    const v = new Uint8Array(w * h); if (raio <= 0 || cx < 0 || cy < 0 || cx >= w || cy >= h) return v; v[cy * w + cx] = 1;
    for (const [xx, xy, yx, yy] of OIT) { const p = [[1, 1, 0]];
      while (p.length) { let [lin, ini, fim] = p.pop(), novo = 0; if (ini < fim) continue;
        for (let j = lin; j <= raio; j++) { const dy = -j; let tapa = false;
          for (let dx = -j; dx <= 0; dx++) { const e = (dx - .5) / (dy + .5), d = (dx + .5) / (dy - .5); if (ini < d) continue; if (fim > e) break;
            const x = cx + dx * xx + dy * xy, y = cy + dx * yx + dy * yy, dentro = x >= 0 && y >= 0 && x < w && y < h; if (dentro && dx * dx + dy * dy < raio * raio) v[y * w + x] = 1; const m = !dentro || par[y * w + x];
            if (tapa) { if (m) novo = d; else { tapa = false; ini = novo; } } else if (m && j < raio) { tapa = true; p.push([j + 1, ini, e]); novo = d; } }
          if (tapa) break; } } }
    return v; };
  T.acendeParede = (v, par, w, h, n = 5) => { let o = v; for (let k = 0; k < n; k++) { const b = o.slice(); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (par[i] && !o[i] && ((x && o[i - 1]) || (x < w - 1 && o[i + 1]) || (y && o[i - w]) || (y < h - 1 && o[i + w]))) b[i] = 1; o = b; } return o; }; // só por dentro da parede
  T.queda = (d, raio, exp = .8, faixas = 6) => { const t = T.lim(1 - d / raio, 0, 1) ** exp; return faixas ? Math.ceil(t * faixas) / faixas : t; };
  T.lembra = (d, i) => { const c = (d[i] + d[i + 1] + d[i + 2]) / 3; d[i] = c * .3; d[i + 1] = c * .32; d[i + 2] = c * .4; }; // cor do que já foi visto
  // ---- mapa de normal a partir do contorno (vermelho = x, verde = para cima, azul = z)
  T.normais = (im, { chanfro = 5, topo = 12, detalhe = 1.5 } = {}) => { const { w, h } = im, W = w + 2, H = h + 2, den = new Uint8Array(W * H); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) den[(y + 1) * W + x + 1] = im.d[(y * w + x) * 4 + 3] > 127 ? 1 : 0;
    const D = T.distancia(den, W, H); let alt = new Float32Array(w * h), soma = 0, n = 0; const lum = i => (.299 * im.d[i * 4] + .587 * im.d[i * 4 + 1] + .114 * im.d[i * 4 + 2]) / 255; for (let i = 0; i < w * h; i++) if (im.d[i * 4 + 3] > 127) { soma += lum(i); n++; } const media = soma / (n || 1);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (im.d[i * 4 + 3] > 127) { const r = T.lim(D[(y + 1) * W + x + 1] / chanfro, 0, 1); alt[i] = topo * Math.sqrt(1 - (1 - r) ** 2) + detalhe * (lum(i) - media); }
    alt = T.borra(alt, w, h, .7); const o = T.img(w, h), a = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : alt[y * w + x];
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const gx = (a(x + 1, y) - a(x - 1, y)) / 2, gy = (a(x, y + 1) - a(x, y - 1)) / 2, m = Math.hypot(gx, gy, 1); o.d[i] = Math.round((-gx / m * .5 + .5) * 255); o.d[i + 1] = Math.round((gy / m * .5 + .5) * 255); o.d[i + 2] = Math.round((1 / m * .5 + .5) * 255); o.d[i + 3] = 255; } return o; };
  T.LUZ = { x: 0, y: 0, z: 26, raio: 70, forca: 1.6, cor: [1, .8, .56], passos: 6 }; T.AMB = [.24, .25, .33];
  T.brilhoNormal = (x, y, nr, ng, nb, L) => { const X = L.x - x, Y = L.y - y, m = Math.hypot(X, Y, L.z), q = T.lim(1 - Math.hypot(X, Y) / L.raio, 0, 1) ** 1.2, v = q * Math.max(((nr / 255 * 2 - 1) * X - (ng / 255 * 2 - 1) * Y + (nb / 255 * 2 - 1) * L.z) / m, 0); return L.passos ? Math.ceil(v * L.passos - 1e-9) / L.passos : v; };
  // ---- dia e noite: tabela {w: cores, h: horas, d}. A linha 0 é a arte como ela é.
  T.indices = (im, tab) => { const m = new Map(), o = { w: im.w, h: im.h, c: new Uint8Array(im.w * im.h), a: new Uint8Array(im.w * im.h), erros: 0 }, k = (d, i) => d[i] << 16 | d[i + 1] << 8 | d[i + 2]; for (let x = tab.w - 1; x >= 0; x--) m.set(k(tab.d, x * 4), x); const perto = new Map();
    for (let i = 0; i < o.c.length; i++) { const p = i * 4; if (!(o.a[i] = im.d[p + 3])) continue; const q = k(im.d, p); let c = m.get(q); if (c === undefined) { o.erros++; c = perto.get(q); if (c === undefined) { let b = 1e9; for (let x = 0; x < tab.w; x++) { const e = (tab.d[x * 4] - im.d[p]) ** 2 + (tab.d[x * 4 + 1] - im.d[p + 1]) ** 2 + (tab.d[x * 4 + 2] - im.d[p + 2]) ** 2; if (e < b) { b = e; c = x; } } perto.set(q, c); } } o.c[i] = c; } return o; };
  T.coresDaHora = (tab, t) => { t = T.resto(t, tab.h); const a = Math.floor(t), b = (a + 1) % tab.h, f = t - a, o = new Uint8ClampedArray(tab.w * 4); for (let i = 0; i < tab.w * 4; i++) o[i] = T.mix(tab.d[a * tab.w * 4 + i], tab.d[b * tab.w * 4 + i], f); return o; };
  T.pintaIndices = (ix, cores, o = T.img(ix.w, ix.h)) => { for (let i = 0; i < ix.c.length; i++) { const c = ix.c[i] * 4, p = i * 4; o.d[p] = cores[c]; o.d[p + 1] = cores[c + 1]; o.d[p + 2] = cores[c + 2]; o.d[p + 3] = ix.a[i]; } return o; };
  const li = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, ga = v => 255 * (v <= .0031308 ? 12.92 * v : 1.055 * Math.max(v, 0) ** (1 / 2.4) - .055);
  T.paraOklab = ([r, g, b]) => { r = li(r); g = li(g); b = li(b); const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; };
  T.deOklab = ([L, a, b]) => { const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(v => T.lim(Math.round(ga(v)), 0, 255)); };
  T.HORAS = { dia: c => c, tarde: ([L, a, b]) => [.06 + .86 * L, a * .85 + .035, b * .8 + .035], azul: ([L, a, b]) => [.1 + .62 * L, a * .6 + .005, b * .55 - .055], noite: ([L, a, b]) => [.13 + .47 * L, .5 * a - .018, .45 * b - .08], manha: ([L, a, b]) => [.1 + .82 * L, a * .75 + .025, b * .7 - .005] };
  T.fazTabela = (cores, horas = Object.values(T.HORAS), troca = () => null) => { const o = T.img(cores.length, horas.length); horas.forEach((f, y) => cores.forEach((c, x) => o.d.set([...(troca(c, y) || (y ? T.deOklab(f(T.paraOklab(c))) : c)), 255], (y * o.w + x) * 4))); return o; };
  T.paleta = (...ims) => { const s = new Set(); for (const im of ims) for (let i = 0; i < im.d.length; i += 4) if (im.d[i + 3]) s.add(im.d[i] << 16 | im.d[i + 1] << 8 | im.d[i + 2]); return [...s].sort((a, b) => a - b).map(v => [v >> 16, v >> 8 & 255, v & 255]); };
  // ---- sombras: multiplicam o chão. alto = quanto o personagem está no ar; a sombra fica no chão
  T.SOMBRA = [.40, .44, .60];
  T.inclinaSol = lean => ({ x: lean, y: .12 + .24 * Math.abs(lean) });
  T.inclinaLuz = (pe, luz) => { const gx = pe.x - luz.x, gy = (pe.y - 3 - luz.y) * 1.5, d = Math.hypot(gx, gy) + 1e-6, lado = Math.abs(gy) / d, c = Math.min(.25 + .02 * d, .75) * (.35 + .65 * lado); return { x: gx / d * c, y: Math.min(gy / d * c / 1.5 + .1 * (1 - lado), .28) }; };
  T.manchaSombra = (alto, lx = 10.4, ly = 4) => { const q = T.lim(alto / 20, 0, 1); return { lx: lx * (1 - .3 * q), ly: ly * (1 - .3 * q), forca: 1 - .35 * q }; };
  T.passoSombra = alto => 4 + Math.floor(alto * .5 + .5); // sombra ao lado: só para o lado, nunca para baixo
  const mult = (d, i, f = 1, s = T.SOMBRA) => { for (let j = 0; j < 3; j++) d[i + j] = Math.round(d[i + j] * T.mix(1, s[j], f)); };
  T.pintaMancha = (ch, cx, cy, m) => { for (let y = Math.floor(cy - m.ly); y <= cy + m.ly; y++) for (let x = Math.floor(cx - m.lx); x <= cx + m.lx; x++) if (x >= 0 && y >= 0 && x < ch.w && y < ch.h && ((x + .5 - cx) / m.lx) ** 2 + ((y + .5 - cy) / m.ly) ** 2 <= 1) mult(ch.d, (y * ch.w + x) * 4, m.forca); };
  // im: quadro {w,h,d}; peX: coluna dos pés no quadro; o pé fica na última linha. k {x, y}: quanto cada px de altura anda. k nulo: em pé (sombra ao lado)
  T.deitaSombra = (ch, im, x, y, { k = null, peX = im.w / 2, vira = false, alto = 0, dx = 0, forca = 1 } = {}) => { const feito = new Uint8Array(ch.w * ch.h); let n = 0; for (let j = 0; j < im.h; j++) for (let i = 0; i < im.w; i++) { if (im.d[(j * im.w + i) * 4 + 3] < 128) continue; const h = im.h - 1 - j, e = vira ? im.w - 1 - i : i; const X = k ? Math.floor(x + e - peX + (h + alto) * k.x + .5) : Math.floor(x + e - peX + dx), Y = k ? Math.floor(y + (h + alto) * k.y - (k.y >= 0 ? 1 : 0) + .5) : y - 1 - h; if (X < 0 || Y < 0 || X >= ch.w || Y >= ch.h || feito[Y * ch.w + X]) continue; feito[Y * ch.w + X] = 1; mult(ch.d, (Y * ch.w + X) * 4, forca); n++; } return n; };
  // ---- brilho: aditivo no escuro; cobre (0 aditivo, 1 normal) em fundo claro
  T.FOGO = [[.55, .07, .04], [.8, .16, .04], [1, .4, .07], [1, .66, .22]];
  T.soma = (fundo, cor, a, cobre = 0) => fundo.map((v, i) => Math.min(1, v * (1 - a * cobre) + cor[i] * a));
  T.somaPixel = (d, i, cor, a, cobre = 0) => { for (let j = 0; j < 3; j++) d[i + j] = d[i + j] * (1 - a * cobre) + cor[j] * a * 255; };
})(globalThis.Tec ??= {}); if (typeof module !== 'undefined') module.exports = globalThis.Tec;
