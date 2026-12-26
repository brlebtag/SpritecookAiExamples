// Peso do golpe, tempo invencível, seis jeitos de morrer e barra de vida. Tudo contado em passos de 1/60 s.
(T => {
  const D = 1 / 60, S = (t, p) => Math.floor(t / p + 1e-6);
  // ---- golpe: a trava prende só os dois lutadores; clarão, faísca e tremor continuam
  T.GOLPE = { trava: 5, travaFim: 9, clarao: 2, empurra: 12, empurraT: 8, treme: 3, tremeT: 10, faisca: 4, pedacos: 10, pedacosFim: 28, numero: 46, lentoT: 12, lento: .3, rastro: 6 };
  const sai = t => 1 - (1 - t) ** 3;
  T.Golpes = class {
    constructor(cfg = {}, sorte = Math.random) { this.c = { ...T.GOLPE, ...cfg }; this.sorte = sorte; this.lista = []; this.tremor = -1; this.dx = this.dy = 0; this.tempo = 1; }
    // alvo e autor precisam de x; alvo.presoPor e autor.presoPor contam as travas abertas (dois golpes juntos não se soltam)
    acerta(autor, alvo, { x, y, dir = 1, dano = 1, mata = false, livre = () => true }) {
      const h = { autor, alvo, x, y, dir, dano, mata, livre, idade: 0, trava: mata ? this.c.travaFim : this.c.trava }; this.lista.push(h);
      if (h.trava) for (const l of [autor, alvo]) l.presoPor = (l.presoPor || 0) + 1; alvo.clarao = this.c.clarao > 0; if (this.c.treme) { this.tremor = 0; this.balanca(); } return h; }
    balanca() { if (this.tremor >= this.c.tremeT) { this.tremor = -1; this.dx = this.dy = 0; return; } const a = this.c.treme * (1 - this.tremor / this.c.tremeT) ** 2; this.dx = Math.round(a) * (this.tremor % 2 ? -1 : 1) || 0; this.dy = Math.round(a * (this.sorte() * 1.2 - .6)) || 0; }
    passo(solta = () => {}) { // rode antes dos lutadores; solta(h, quantos) é a hora dos pedaços
      const c = this.c; if (this.tremor >= 0) { this.tremor++; this.balanca(); }
      for (const h of this.lista) { h.idade++; if (h.idade >= c.clarao) h.alvo.clarao = false;
        if (h.idade === h.trava + 1) { if (h.trava) for (const l of [h.autor, h.alvo]) l.presoPor--; const n = h.mata ? c.pedacosFim : c.pedacos; if (n) solta(h, n); if (h.mata && c.lentoT) this.tempo = c.lento; }
        const k = h.idade - h.trava; if (c.empurra && k >= 1 && k <= c.empurraT) { const p = h.dir * c.empurra * (sai(k / c.empurraT) - sai((k - 1) / c.empurraT)); let r = Math.abs(p); while (r > 1e-9) { const q = Math.min(r, 1) * Math.sign(p); if (!h.livre(h.alvo.x + q)) break; h.alvo.x += q; r -= Math.abs(q); } }
        if (h.mata && c.lentoT && h.idade === h.trava + 1 + c.lentoT) this.tempo = 1; }
      this.lista = this.lista.filter(h => h.idade < 70);
    }
    numero(h) { const k = h.idade; if (k >= this.c.numero || (k > this.c.numero - 6 && (this.c.numero - k) % 2)) return null; const t = Math.min(k / 10, 1); return 8 * (1 - (1 - t) ** 2) + (k < 10 ? 2 * Math.sin(Math.PI * t) : 0) + Math.max(0, k - 10) * .08; } // altura em px, ou null se escondido
  };
  // ---- invencível por um instante: o golpe dentro da janela não faz nada e não reinicia a conta
  T.VISUAIS = ['Piscar', 'Transparente', 'Sumir e voltar', 'Vermelho', 'Branco', 'Escuro', 'Arco-íris', 'Tremer', 'Amassar', 'Contorno', 'Eco', 'Bolha', 'Estrelas'];
  T.Invencivel = class {
    constructor(dura = 90) { this.dura = dura; this.k = -1; }
    acerta() { if (this.k >= 0) return false; if (this.dura > 0) this.k = 0; return true; }
    passo() { if (this.k >= 0 && ++this.k >= this.dura) this.k = -1; } // antes de conferir o dano
    visual(v) { // o que mudar no desenho neste passo; nunca muda o quadro da animação
      const k = this.k, o = { ve: true, alfa: 1, dx: 0, larg: 0, pinta: null }; if (k < 0) return o; const p5 = (k / 5 | 0) % 2 === 0, TI = Math.PI * 2;
      if (v === 0) o.ve = (k / 4 | 0) % 2 === 0; else if (v === 1) o.alfa = .45; else if (v === 2) o.alfa = .25 + .75 * (.5 + .5 * Math.cos(TI * k / 15));
      else if (v === 3) { if (p5) o.pinta = { cor: [240, 46, 46], k: .6, poupa: true }; } else if (v === 4) { if (p5) o.pinta = { cor: [255, 255, 250], k: 1 }; } else if (v === 5) { if (p5) o.pinta = { cor: [28, 22, 44], k: 1 }; }
      else if (v === 6) o.pinta = { cor: [[255, 70, 70], [255, 170, 50], [250, 230, 60], [90, 220, 90], [70, 170, 255], [190, 110, 255]][(k / 3 | 0) % 6], k: .6, poupa: true };
      else if (v === 7) o.dx = [-1, 1, 0, 1, -1, 0][(k >> 1) % 6]; else if (v === 8) o.larg = Math.round(2 * Math.sin(TI * k / 20)); else if (v === 9) o.contorno = p5 ? [236, 52, 52] : [255, 210, 64];
      else if (v === 10) o.eco = { raio: 1 + ((k % 12) >> 1), alfa: (1 - (k % 12) / 12) ** .7 }; else if (v === 11) o.bolha = this.dura - k <= 24 && ((k / 4 | 0) % 2) ? 0 : T.mix(.6, 1, Math.min(k / 7, 1)); else if (v === 12) o.estrelas = [0, 1, 2, 3].map(i => { const a = TI * (k / 48 + i / 4); return { x: 12.5 * Math.cos(a), y: 4.5 * Math.sin(a), frente: Math.sin(a) > 0 }; });
      return o; }
  };
  T.pintaPixels = (d, { cor, k, poupa }) => { for (let i = 0; i < d.length; i += 4) if (d[i + 3] && !(poupa && T.claro(d, i) <= 60)) for (let j = 0; j < 3; j++) d[i + j] = d[i + j] * (1 - k) + cor[j] * k; return d; };
  // ---- mortes: devolve como desenhar o inimigo na idade t (segundos desde o fim da trava); fim = pode apagar
  T.MORTES = ['Animação', 'Clarão e fumaça', 'Tombar', 'Dissolver', 'Cair', 'Fantasma'];
  T.morte = (tipo, t, { quadros = 8, peQuadros = .075, corpo = 35 } = {}) => {
    const o = { ve: true, alfa: 1, y: 0, giro: 0, quadro: -1, branco: false, fim: false };
    if (tipo === 0) { o.quadro = Math.min(S(t, peQuadros), quadros - 1); o.alfa = 1 - T.lim((t - .92) / .26, 0, 1); o.fim = t >= 1.18 - 1e-6; }
    else if (tipo === 1) { o.ve = t < .36 - 1e-6; o.branco = o.ve && (S(t, D) >> 2) % 2 === 0; if (!o.ve) o.fumaca = (t - .36) / .62; o.fim = t >= .98 - 1e-6; }
    else if (tipo === 2) { const p = Math.min(S(t, .05), 3); o.giro = [15, 35, 60, 90][p]; o.y = p === 3 ? (S(t, .05) === 3 ? 2 : 3) : 0; o.ve = t < .6 || (S(t - .6, D) >> 2) % 2 === 0; o.fim = t >= 1.04 - 1e-6; }
    else if (tipo === 3) { o.corte = t / .38 * 1.24 - .12; o.ve = t < .38 - 1e-6; o.fim = t >= .9; }
    else if (tipo === 4) { o.y = Math.round(-150 * t + 700 * t * t); o.corta = true; o.fim = o.y >= corpo; }
    else { o.palido = Math.min(t / .06, 1); const v = T.lim((t - .06) / .42, 0, 1); o.y = -Math.round(34 * v ** 1.6); o.alfa = T.mix(1, .6, o.palido) * (1 - v ** 1.3); o.fim = t >= .48 - 1e-6; }
    return o; };
  // valor de cada pixel para dissolver a partir do ponto do golpe (0 a 1); some quando valor < corte; a borda acende logo depois
  T.mapaDissolve = (w, h, hx, hy, sorte) => { const n = new Float32Array((w / 3 + 2 | 0) * (h / 3 + 2 | 0)).map(sorte), cw = w / 3 + 2 | 0, m = new Float32Array(w * h), max = Math.max(...[[0, 0], [w, 0], [0, h], [w, h]].map(([x, y]) => Math.hypot(x - hx, y - hy))); for (let i = 0; i < m.length; i++) { const x = i % w, y = i / w | 0; m[i] = .3 * n[(y / 3 | 0) * cw + (x / 3 | 0)] + .7 * Math.hypot(x - hx, y - hy) / max; } return m; };
  T.dissolve = (d, mapa, corte) => { for (let i = 0; i < mapa.length; i++) if (d[i * 4 + 3]) { const v = mapa[i] - corte; if (v < 0) d[i * 4 + 3] = 0; else if (v < .035) d.set([255, 255, 255], i * 4); else if (v < .075) d.set([206, 212, 224], i * 4); } return d; };
  // ---- barra de vida: enchimento, rastro do dano, pedaço branco da cura
  T.BARRA = { escoa: .5, espera: .2, alcanca: .25, treme: .3, tremePx: 28, clarao: .07, curaEspera: .15, cura: .5, cores: true, baixo: .25, ultimoVida: 0, ultimoLarg: .1 };
  T.Barra = class {
    constructor(max, cfg = {}) { Object.assign(this, { max, vida: max, c: { ...T.BARRA, ...cfg }, cheio: 1, rastro: 1, de: 1, rastroDe: 1, branco: 1, h: 99, u: 99, tb: -1, pulso: 0, dx: 0, dy: 0 }); }
    fracao(v = this.vida) { const { ultimoVida: a, ultimoLarg: b } = this.c; return a <= 0 ? v / this.max : v < a ? v / a * b : b + (v - a) / (this.max - a) * (1 - b); }
    dano(n) { this.vida = Math.max(0, this.vida - n); this.rastroDe = this.c.alcanca > 0 ? this.rastro : this.cheio; this.de = this.cheio; this.branco = Math.min(this.branco, this.fracao()); this.h = 0; }
    cura(n) { this.vida = Math.min(this.max, this.vida + n); this.de = this.cheio; this.branco = this.fracao(); this.u = 0; }
    passo(dt = D) { const c = this.c, a = this.fracao(), s = T.suave; this.h += dt; this.u += dt; const h = this.h + 1e-9, u = this.u + 1e-9;
      if (u < h && c.cura > 0) this.cheio = T.mix(this.de, a, s((u - c.curaEspera) / c.cura)); else if (a < this.cheio && c.escoa > 0 && c.alcanca <= 0) this.cheio = T.mix(this.de, a, 1 - (1 - Math.min(h / c.escoa, 1)) ** 1.4); else this.cheio = a;
      this.rastro = c.alcanca > 0 ? Math.max(T.mix(this.rastroDe, this.cheio, s((h - c.espera) / c.alcanca)), this.cheio) : this.cheio; this.branco = c.cura > 0 ? Math.max(this.branco, this.cheio) : this.cheio;
      this.dx = this.dy = 0; if (h < c.treme) { const d = (1 - h / c.treme) ** 1.5 * c.tremePx; this.dx = d * Math.cos(h * 2 * Math.PI * 12); this.dy = d / 3 * Math.sin(h * 2 * Math.PI * 9); }
      if (this.cheio < c.baixo && this.vida > 0) { this.tb = this.tb < 0 ? 0 : this.tb + dt; this.pulso = s(this.tb / .15) * (.5 - .5 * Math.cos(this.tb * 2 * Math.PI * 2.5)); } else { this.tb = -1; this.pulso = 0; } }
    get cor() { if (h1(this)) return [255, 255, 255]; const p = this.cheio * 100, V = [84, 196, 84], A = [242, 184, 52], R = [228, 52, 60]; let c = !this.c.cores ? R : p >= 25 ? V.map((v, i) => T.mix(v, A[i], T.suave((50 - p) / 6))) : A.map((v, i) => T.mix(v, R[i], T.suave((25 - p) / 6))); return c.map((v, i) => T.mix(v, [255, 150, 150][i], .35 * this.pulso)); }
    get moldura() { return [22, 14, 26].map((v, i) => T.mix(v, [255, 64, 72][i], this.pulso)); }
  };
  const h1 = b => b.h < b.c.clarao;
})(globalThis.Tec ??= {}); if (typeof module !== 'undefined') module.exports = globalThis.Tec;
