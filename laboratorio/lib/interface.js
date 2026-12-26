// Janela de itens, trocas de tela, ver o jogador atrás das coisas e pistas de escalada.
(T => {
  // moldura de 9 pedaços: cantos intactos, bordas e meio repetidos (nunca esticados)
  T.moldura9 = (im, w, h, b = 16) => { const o = T.img(w, h), c = (v, n, t) => v < b ? v : v >= n - b ? t - (n - v) : b + (v - b) % (t - 2 * b); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = (c(y, h, im.h) * im.w + c(x, w, im.w)) * 4; o.d.set(im.d.subarray(s, s + 4), (y * w + x) * 4); } return o; };
  T.RARO = [['Comum', '#5e6878', '#8b96a6', '#26212e', 0, 0], ['Incomum', '#3a7d3a', '#6cbf4a', '#1c2a22', 4, 0], ['Raro', '#2f6fc4', '#64b3f0', '#1b2440', 6, 3], ['Épico', '#6d3aa8', '#a974e0', '#261c3a', 8, 5], ['Lendário', '#d9a440', '#f2d16b', '#33261a', 14, 0]]; // nome, borda, claro, fundo, faíscas, anel
  T.casa = (i, col = 5) => [20 + i % col * 37, 22 + (i / col | 0) * 37];
  T.LOOT = { treme: .6, tampa: .76, janela: 1, abre: .22, primeiro: 1.38, entre: .15 }; T.pousoItem = n => T.LOOT.primeiro + T.LOOT.entre * n;
  T.itemCaindo = t => t < 0 ? null : t < .08 ? -3 + 4 * t / .08 : t < .14 ? 1 : 0; // px fora do lugar
  // ---- troca de tela: cobre 33 passos, 9 no preto (carrega no 34), descobre 33, 9 parado; o jogador anda no passo 85
  T.TROCAS = ['Escurecer', 'Em degraus', 'Pontilhado', 'Pixels grandes', 'Íris', 'Varredura', 'Losangos', 'Persianas'];
  T.Troca = class { constructor() { this.t = -1; } pede() { if (this.t >= 0) return false; this.t = 0; return true; } get ativa() { return this.t >= 0; }
    passo(carrega) { if (this.t < 0) return; this.t++; if (this.t === 34) carrega?.(); if (this.t >= 84) this.t = -1; }
    get progresso() { const t = this.t; return t < 0 ? 0 : t <= 33 ? t / 33 : t <= 42 ? 1 : t <= 75 ? 1 - (t - 42) / 33 : 0; } get volta() { return this.t > 42; } };
  T.cobre = (d, W, H, tipo, p, volta = false, cx = W / 2, cy = H / 2) => { // d: pixels da cena, muda no lugar
    if (p <= 0) return d; const o = tipo === 3 ? d.slice() : null, k6 = Math.floor(p * 6), B = 1 << Math.min(k6, 4), raio = (1 - p) * Math.max(...[[0, 0], [W, 0], [0, H], [W, H]].map(([a, b]) => Math.hypot(a - cx, b - cy))), a = tipo ? Math.floor(p * 4) / 4 : p;
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) { let preto = false;
      if (tipo < 2) { d[i] *= 1 - a; d[i + 1] *= 1 - a; d[i + 2] *= 1 - a; continue; } else if (tipo === 2) preto = p > (T.BAYER8[(y >> 1) % 8 * 8 + (x >> 1) % 8] + .5) / 64;
      else if (tipo === 3) { if (k6 >= 5) preto = true; else { const s = (Math.min(H - 1, (y / B | 0) * B + (B >> 1)) * W + Math.min(W - 1, (x / B | 0) * B + (B >> 1))) * 4; d[i] = o[s]; d[i + 1] = o[s + 1]; d[i + 2] = o[s + 2]; } } else if (tipo === 4) preto = Math.hypot(x + .5 - cx, y + .5 - cy) >= raio;
      else if (tipo === 5) { const w = ((x / 6 | 0) * 6 + (y / 6 | 0) * 6 + 6) / (W + H); preto = volta ? w > 1 - p : w < p; } else if (tipo === 6) { const fx = Math.abs((x % 12 + .5) / 12 - .5), fy = Math.abs((y % 12 + .5) / 12 - .5), at = ((x / 12 | 0) / (W / 12) + (y / 12 | 0) / (H / 12)) / 2; preto = p >= 1 || fx + fy < p * 2 - at; } else preto = y % 8 < p * 8;
      if (preto) d[i] = d[i + 1] = d[i + 2] = 0; } return d; };
  // ---- ver através: uma quantidade por objeto (0 a 1). coberto() olha 12 pontos do corpo contra os pixels do objeto
  T.VERATRAVES = ['Transparente', 'Janela pontilhada', 'Pontilhado leve', 'Buraco', 'Círculo suave', 'Silhueta', 'Só o contorno', 'Herói pontilhado'];
  T.coberto = (pe, w, h, base, opaco) => { if (pe.y >= base) return false; let n = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) if (opaco(pe.x + ((i + .5) / 3 - .5) * w, pe.y + ((j + .5) / 4 - 1) * h)) n++; return n >= 3; };
  T.ficaPixel = (x, y, cx, cy, q, { raio = 18, macio = 16, resta = 0 } = {}) => { const d = Math.hypot(x + .5 - cx, y + .5 - cy), a = (raio + macio) * q, s = Math.max(macio > 0 ? T.lim((d - a) / macio + 1, 0, 1) : d >= a ? 1 : 0, resta); return s > (T.BAYER4[T.resto(y, 4) * 4 + T.resto(x, 4)] + .5) / 16; };
  // ---- pistas de escalada
  T.pegas = (alto, alcance = 35, passo = 7.4, folga = 8) => { const o = []; for (let h = alcance; h <= alto - folga + 1e-9; h += passo) o.push(+h.toFixed(3)); return o; };
  T.contraste = (a, b) => { const l = c => c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0), [x, y] = [l(a), l(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  T.Guia = class { // bicho que vai na frente: compara distâncias ao longo do caminho, não em linha reta
    constructor(paradas, cfg = {}) { this.p = paradas; this.c = { frente: 40, volta: 72, nota: 64, pulo: .34, arco: 6, pausa: .25, ...cfg }; let m = 0; for (let i = 1; i < paradas.length; i++) m = Math.max(m, paradas[i] - paradas[i - 1]); this.c.volta = Math.max(this.c.volta, this.c.frente + m); this.i = this.de = 0; this.falta = this.resta = 0; }
    get lugar() { const u = 1 - this.falta / this.c.pulo; return this.falta > 0 ? { s: T.mix(this.p[this.de], this.p[this.i], u), alto: this.c.arco * 4 * u * (1 - u) } : { s: this.p[this.i], alto: 0 }; }
    passo(jog, longe, dt) { if (this.falta > 0) { this.falta = Math.max(0, this.falta - dt); if (this.falta < 1e-9) { this.falta = 0; this.resta = this.c.pausa; } return; } this.resta -= dt; if (longe > this.c.nota) return; const v = this.p[this.i] - jog; if (this.resta > 0 && v > 0) return; const vai = n => { this.de = this.i; this.i = n; this.falta = this.c.pulo; }; if (v < this.c.frente && this.i < this.p.length - 1) vai(this.i + 1); else if (v > this.c.volta && this.i) vai(this.i - 1); }
  };
  T.Olhar = class { constructor(cfg = {}) { this.c = { ve: 72, larga: 96, espera: .3, ...cfg }; this.alvo = null; this.t = 0; this.usados = new Set(); } passo(eu, marcas, dt) { const d = m => Math.hypot(m.x - eu.x, m.y - eu.y); if (this.alvo && (this.usados.has(this.alvo) || d(this.alvo) > this.c.larga)) this.alvo = null; if (!this.alvo) { this.t = 0; this.alvo = marcas.filter(m => !this.usados.has(m) && d(m) <= this.c.ve).sort((a, b) => d(a) - d(b))[0] || null; } else this.t += dt; return this.alvo && this.t >= this.c.espera - 1e-9 ? (this.alvo.x >= eu.x ? 1 : -1) : 0; } };
})(globalThis.Tec ??= {}); if (typeof module !== 'undefined') module.exports = globalThis.Tec;
