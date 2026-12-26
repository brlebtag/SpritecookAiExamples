/* Objetos que reagem ao jogador: uma conferência de caixas e uma mola amortecida.
   Técnica: https://www.spritecook.ai/blog/2d-interactive-props-react-to-player
   Só a lógica, em passos fixos de 1/60 s; quem desenha é a demonstração (demos/vila.js). Cada peça tem ligado = true/false. */
(T => {
'use strict';
const DT = 1 / 60;
class Mola { // o ângulo volta para 0 e perde velocidade; um empurrão no meio do balanço soma
  constructor(freq, amort) { this.w = 2 * Math.PI * freq; this.amort = amort; this.x = 0; this.v = 0; }
  passo() { this.v += (-this.w * this.w * this.x - 2 * this.amort * this.w * this.v) * DT; this.x += this.v * DT; }
}
// caixa do jogador: 18 de largura, 26 de altura, com o pé embaixo. Encostar na borda não conta.
const toca = (p, c) => p.x - 9 < c.x1 && c.x0 < p.x + 9 && p.y - 26 < c.y1 && c.y0 < p.y;

class Arbusto {
  constructor(x, y, l = 36, a = 27) { Object.assign(this, { x, y, ligado: true, dentro: false, quadros: [], t: 0, caixa: { x0: x - l / 2 + 3, x1: x + l / 2 - 3, y0: y - a + 3, y1: y - 3 } }); }
  passo(p) { // devolve 'entrou' no passo em que o jogador entra
    const agora = toca(p, this.caixa); let e = null;
    if (this.t < this.quadros.length * 4) this.t++;
    if (this.ligado && agora !== this.dentro) { this.quadros = agora ? [[1.14, .86], [.9, 1.1], [1.05, .95]] : [[1.07, .93], [.95, 1.05]]; this.t = 0; e = agora ? 'entrou' : 'saiu'; }
    this.dentro = agora; return e;
  }
  get escala() { return this.quadros[Math.floor(this.t / 4)] || [1, 1]; }
}
class Balanco { // lampião e placa: um empurrão quando o jogador cruza o gatilho
  constructor(gatilho, freq, amort, empurrao) { Object.assign(this, { gatilho, empurrao, ligado: true, mola: new Mola(freq, amort), lado: null, ultimo: 0 }); }
  passo(p) {
    const lado = p.x > this.gatilho;
    if (this.ligado && this.lado !== null && lado !== this.lado && Math.abs(p.x - this.ultimo) < 50) this.mola.v += lado ? this.empurrao : -this.empurrao;
    this.lado = lado; this.ultimo = p.x; this.mola.passo();
  }
  get pose() { return Math.max(-3, Math.min(2, Math.round(this.mola.x / .11))) + 0; }          // lampião: 6 poses prontas
  get tabua() { const a = this.mola.x; return [Math.round(10 * Math.sin(a)), Math.round(10 * (1 - Math.cos(a)))]; } // placa: desliza e sobe, sem girar
  get poca() { return 1.6 * 20 * Math.sin(this.pose * .11); }                                 // a luz no chão anda 1,6 vez o que a chama anda
}
class Bau { // 18 passos: amassa, pula com a tampa aberta, desce, amassa de novo
  constructor(x, y, l = 26, a = 21) { Object.assign(this, { x, y, ligado: true, dentro: false, t: 18, caixa: { x0: x - l / 2 - 10, x1: x + l / 2 + 10, y0: y - a, y1: y + 2 } }); }
  passo(p) { const agora = toca(p, this.caixa); let e = null; if (this.t < 18) this.t++; if (this.ligado && agora && !this.dentro) this.t = 0; if (this.t === 10) e = 'poeira'; this.dentro = agora; return e; }
  get quadro() { const t = this.t; return t < 3 ? { largo: 2, baixo: 2, alto: 0, tampa: 0 } : t < 9 ? { largo: 0, baixo: 0, alto: 3, tampa: 3 } : t < 13 ? { largo: 0, baixo: 0, alto: 1, tampa: 2 } : t < 16 ? { largo: 1, baixo: 1, alto: 0, tampa: 0 } : { largo: 0, baixo: 0, alto: 0, tampa: 0 }; }
}
class Galinha {
  constructor(x, y, fuga, bicadas, cor) { Object.assign(this, { x, y, casaX: x, casaY: y, fuga, bicadas, cor, ligado: true, estado: 'casa', t: 0, vx: 0, vy: 0, dir: fuga[0] > 0 ? 1 : 7, relogio: 0 }); }
  passo(p, lim) {
    const dx = this.x - p.x, dy = (this.y - p.y) * 1.4, d = Math.hypot(dx, dy); let e = null; this.t += DT; this.relogio += DT;
    if (this.ligado && (this.estado === 'casa' || this.estado === 'volta') && d < 58) { // foge para o seu lado, sempre para longe de onde o jogador vem
      const [a, b] = this.fuga, n = Math.hypot(a, b), s = p.x > this.x ? -1 : 1; this.vx = 92 * a * s / n; this.vy = 92 * b / n; this.estado = 'foge'; this.t = 0; e = 'fugiu'; this.vira(this.vx, this.vy); }
    if (this.estado === 'foge') { const f = Math.max(0, 1 - this.t / .75); this.x = Math.max(lim.x0, Math.min(lim.x1, this.x + this.vx * f * DT)); this.y = Math.max(lim.y0, Math.min(lim.y1, this.y + this.vy * f * DT)); if (this.t > .75) { this.estado = 'espera'; this.t = 0; } }
    else if (this.estado === 'espera') { if (this.t > 1 && d > 70) { this.estado = 'volta'; this.t = 0; } }
    else if (this.estado === 'volta') { const ex = this.casaX - this.x, ey = this.casaY - this.y, r = Math.hypot(ex, ey); if (r < .6) { this.x = this.casaX; this.y = this.casaY; this.estado = 'casa'; this.relogio = 0; } else { const s = Math.min(30 * DT, r); this.x += ex / r * s; this.y += ey / r * s; this.vira(ex, ey); } }
    return e;
  }
  vira(x, y) { this.dir = (Math.round(Math.atan2(x, y) / (Math.PI / 4)) + 8) % 8; }
  get pose() { // 0 parada, 1 bicando, 2 asa aberta, 3 passo
    if (this.estado === 'foge') return Math.floor(this.t * 12) % 2 ? 3 : 2; if (this.estado === 'volta') return Math.floor(this.t * 8) % 2 ? 3 : 0;
    if (this.estado === 'espera') return 0; const c = this.relogio % this.bicadas[0]; return this.bicadas.slice(1).some(b => c > b && c < b + .2) ? 1 : 0; }
  get pulo() { return this.estado === 'foge' && this.pose === 2 ? 2 : 0; }
}
const Reacoes = { DT, Mola, toca, Arbusto, Balanco, Bau, Galinha };
T.Reacoes = Reacoes;
})(globalThis.Tec ??= {}); if (typeof module !== 'undefined') module.exports = globalThis.Tec;
