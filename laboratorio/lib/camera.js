// Câmera que segue, em oito modos. Rode depois de mover o jogador, no mesmo passo.
(T => {
  T.CAMERA = { tela: 128, suave: 2.6, folgaX: 22, folgaY: 18, sala: .55, frente: 32, frenteTaxa: 3.4, longe: 60, perto: 24, puxa: .6, pontoTaxa: 3.5, mira: .45, miraTaxa: 8, meioTaxa: 4.5, zoomTaxa: 3.5, margem: 104, maior: 240 };
  T.Camera = class {
    constructor(x, y, cfg = {}) { Object.assign(this, { x, y, c: { ...T.CAMERA, ...cfg }, ver: 0, ax: 0, ay: 0, ux: x, uy: y, sala: null, t: 9 }); this.ver = this.c.tela; }
    get zoom() { return this.c.tela / this.ver; }
    passo(modo, p, dt, { pontos = [], mira = p, outro = p } = {}) {
      const c = this.c, vai = (gx, gy, taxa) => { const k = T.chega(taxa, dt); this.x += (gx - this.x) * k; this.y += (gy - this.y) * k; };
      if (modo !== 'dois') this.ver += (c.tela - this.ver) * T.chega(c.zoomTaxa, dt);
      if (modo === 'presa') { this.x = p.x; this.y = p.y; }
      else if (modo === 'suave') vai(p.x, p.y, c.suave);
      else if (modo === 'folga') { this.x = T.lim(this.x, p.x - c.folgaX, p.x + c.folgaX); this.y = T.lim(this.y, p.y - c.folgaY, p.y + c.folgaY); }
      else if (modo === 'salas') {
        const S = c.tela, sx = Math.floor(p.x / S) * S + S / 2, sy = Math.floor(p.y / S) * S + S / 2;
        if (!this.sala) { this.sala = [sx, sy, sx, sy]; this.t = c.sala; }
        if (sx !== this.sala[2] || sy !== this.sala[3]) { this.sala = [this.x, this.y, sx, sy]; this.t = 0; }
        this.t += dt; const k = T.suave(Math.min((this.t + 1e-9) / c.sala, 1)), s = this.sala; this.x = T.mix(s[0], s[2], k); this.y = T.mix(s[1], s[3], k);
      } else if (modo === 'frente') {
        const mx = p.x - this.ux, my = p.y - this.uy, n = Math.hypot(mx, my), k = T.chega(c.frenteTaxa, dt);
        this.ax += ((n ? mx / n * c.frente : 0) - this.ax) * k; this.ay += ((n ? my / n * c.frente : 0) - this.ay) * k; this.x = p.x + this.ax; this.y = p.y + this.ay;
      } else if (modo === 'pontos') {
        let gx = p.x, gy = p.y; for (const o of pontos) { const w = T.suave((c.longe - Math.hypot(o.x - p.x, o.y - p.y)) / (c.longe - c.perto)) * c.puxa; gx += (o.x - p.x) * w; gy += (o.y - p.y) * w; } vai(gx, gy, c.pontoTaxa);
      } else if (modo === 'mira') vai(p.x + (mira.x - p.x) * c.mira, p.y + (mira.y - p.y) * c.mira, c.miraTaxa);
      else if (modo === 'dois') { const q = T.lim(Math.max(Math.abs(outro.x - p.x), Math.abs(outro.y - p.y)) + c.margem, c.tela, c.maior); this.ver += (q - this.ver) * T.chega(c.zoomTaxa, dt); vai((p.x + outro.x) / 2, (p.y + outro.y) / 2, c.meioTaxa); }
      if (modo !== 'salas') this.sala = null; this.ux = p.x; this.uy = p.y;
    }
  };
})(globalThis.Tec ??= {}); if (typeof module !== 'undefined') module.exports = globalThis.Tec;
