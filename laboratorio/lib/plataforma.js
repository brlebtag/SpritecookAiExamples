// Corpo de plataforma com as folgas que ninguém vê: 9 truques de pulo e 7 de chão. Escala do Celeste (bloco de 8 px, corpo 8x11, 60 passos/s).
// Para outro tamanho de bloco, multiplique os valores em px por bloco/8 e deixe os tempos.
(T => {
  const G = 1e6, D = 1 / 60;
  T.PLATAFORMA = { correr: 90, pulo: 105, gravidade: 900, queda: 160,
    segura: .2, cai: 2, topo: 40, coiote: .1, memoria: .1, quina: 4, degrau: 4, parede: 3, chute: 130, chuteT: .16, amassa: true,
    racha: .35, plataforma: true, ponte: 40, rampa: 4, agacha: true, treme: 3, desliza: 1.2, deslizaIni: 20, escala: 45, passaTopo: true };
  T.PLATAFORMA_SEM = { segura: 0, cai: 1, topo: 0, coiote: 0, memoria: 0, quina: 0, degrau: 0, parede: 0, chuteT: 0, amassa: false, racha: 0, plataforma: false, ponte: 0, rampa: 0, agacha: false, treme: 0, desliza: 0, passaTopo: false };
  // Mundo: blocos {x,y,w,h,vx,vy,tipo}, pontes {x,y,w} (só de cima), rampas {x,y,w,h,lado} (lado 1: alta à esquerda).
  T.Mundo = class {
    constructor(blocos = [], pontes = [], rampas = []) { Object.assign(this, { blocos, pontes, rampas }); }
    cheio(x, y, w, h) {
      const e = 1e-6; for (const b of this.blocos) if (!b.some && x + w > b.x + e && x < b.x + b.w - e && y + h > b.y + e && y < b.y + b.h - e) return b;
      for (const r of this.rampas) if (x + w > r.x + e && x < r.x + r.w - e && y < r.y + r.h - e) { const px = r.lado > 0 ? Math.max(x - r.x, 0) : Math.max(r.x + r.w - x - w, 0); if (y + h > r.y + px * r.h / r.w + e) return r; }
      return null;
    }
    ponte(x, w, y0, y1) { return this.pontes.find(p => x + w > p.x && x < p.x + p.w && y0 <= p.y + 1e-3 && y1 > p.y); }
  };
  T.Corpo = class {
    constructor(x, y, cfg = {}) { Object.assign(this, { x, y, w: 8, h: 11, alto: 11, vx: 0, vy: 0, c: { ...T.PLATAFORMA, ...cfg }, ar: G, aperto: G, segura: 0, chute: 0, chuteDir: 0, pulou: false, sx: 1, sy: 1, deslizou: 0, vira: 1, sobe: 0, sobeDir: 0, escalando: false, morto: false, evento: '' }); }
    bate(dx, dy, m) { return m.cheio(this.x + dx, this.y + dy, this.w, this.h); }
    chao(m) { return this.vy < 0 ? null : this.bate(0, .02, m) || m.ponte(this.x, this.w, this.y + this.h, this.y + this.h + .02); }
    anda(dx, dy, m) { // anda até encostar; devolve o que bateu
      let r = Math.abs(dx) + Math.abs(dy); const sx = Math.sign(dx), sy = Math.sign(dy);
      while (r > 1e-7) { const q = Math.min(1, r), livre = q => { const b = this.bate(sx * q, sy * q, m); return b || (sy > 0 && m.ponte(this.x, this.w, this.y + this.h, this.y + this.h + q)) || null; }; const b = livre(q);
        if (b) { let a = 0, f = q; for (let i = 0; i < 14; i++) { const k = (a + f) / 2; livre(k) ? f = k : a = k; } this.x += sx * a; this.y += sy * a; return b; } this.x += sx * q; this.y += sy * q; r -= q; }
      return null;
    }
    ladoParede(m) { const n = this.c.parede; for (const d of [this.vira, -this.vira]) if (this.bate(d * (n || .05), 0, m)) return d; return 0; }
    pula(dir) {
      const c = this.c; this.vy = -c.pulo; this.ar = this.aperto = G; this.segura = Math.round(c.segura * 60); this.pulou = true; this.evento = 'pulo'; this.escalando = false;
      if (dir) { this.chuteDir = dir; this.chute = Math.max(1, Math.round(c.chuteT * 60)); } if (c.amassa) { this.sx = .6; this.sy = 1.4; }
      const p = this.apoio; if (!dir && c.plataforma && p && (p.vx || p.vy)) { this.vy += T.lim(p.vy || 0, -130, 0); this.levaX = T.lim(p.vx || 0, -250, 250); } else if (!c.plataforma && p && p.vy > 0) this.vy += p.vy;
    }
    // e: {x: -1..1, pulo: segurando, aperta: apertou neste passo, agarra: segurando a parede}
    passo(e, m, dt = D) {
      const c = this.c, h = c.gravidade; this.evento = ''; if (this.morto) return;
      if (this.h < this.alto && !m.cheio(this.x, this.y - (this.alto - this.h), this.w, this.alto)) { this.y -= this.alto - this.h; this.h = this.alto; }
      this.sx = T.vai(this.sx, 1, 1.75 * dt); this.sy = T.vai(this.sy, 1, 1.75 * dt); if (e.x) this.vira = Math.sign(e.x);
      const apoio = this.chao(m), chao = !!apoio; if (chao) { this.apoio = apoio; this.deslizou = 0; this.levaX = 0; this.pulou = false; this.vy = Math.min(this.vy, 0); if (apoio.tipo === 'racha' && apoio.t === undefined) apoio.t = 0; }
      this.ar = chao ? 0 : this.ar + 1; this.aperto = e.aperta ? 0 : this.aperto + 1;
      const pode = this.ar <= Math.round(c.coiote * 60), quer = this.aperto <= Math.round(c.memoria * 60), par = chao ? 0 : this.ladoParede(m);
      const empurra = e.x && this.bate(Math.sign(e.x) * .05, 0, m); this.escalando = !!(e.agarra && !chao && !this.sobe && this.bate(this.vira * .05, 0, m)) || !!(e.agarra && chao && this.bate(this.vira * .05, 0, m));
      if (quer && pode) this.pula(0); else if (quer && par && !chao) this.pula(-par);
      else if (this.escalando) { const peito = m.cheio(this.x + this.vira * .05, this.y, this.w, 6); if (peito) this.vy = -c.escala; else if (c.passaTopo) { this.vy = -120; this.sobe = 12; this.sobeDir = this.vira; this.escalando = false; this.evento = 'topo'; } else this.vy = 30; }
      else if (!chao) {
        let g = h, cap = c.queda; if (this.vy > 0) { g *= c.cai; cap *= c.cai; } if (Math.abs(this.vy) < c.topo && e.pulo) g *= .5;
        this.deslizando = this.vy >= 0 && empurra && c.desliza > 0; if (this.deslizando) { cap = T.mix(c.queda, c.deslizaIni, Math.max(0, 1 - this.deslizou / c.desliza)); this.deslizou += dt; g = h; this.vy = this.vy > cap ? T.vai(this.vy, cap, g * dt) : Math.min(this.vy + g * dt, cap); } else this.vy = Math.min(this.vy + g * dt, cap);
      } if (chao || this.vy < 0) this.deslizando = false;
      if (this.segura > 0) { if (e.pulo) { this.segura--; this.vy = Math.min(this.vy, -c.pulo); } else this.segura = 0; }
      if (this.chute > 0) { this.chute--; this.vx = this.chuteDir * c.chute; } else if (this.sobe > 0) { this.sobe--; this.vx = this.sobeDir * 100; } else this.vx = (e.x || 0) * c.correr + (this.levaX || 0);
      if (this.escalando) this.vx = 0; this.ajeita(m, dt, chao); this.move(m, dt, chao && !this.pulou);
    }
    ajeita(m, dt, chao) { // quinas: só no ar, e só se o corpo cabe nos dois lugares
      if (chao) return; const c = this.c, lx = this.vx * dt, ly = this.vy * dt;
      if (lx && this.bate(lx, 0, m)) for (let p = 1; p <= c.degrau; p++) if (!this.bate(0, -p, m) && !this.bate(lx, -p, m)) { this.y -= p; break; }
      if (ly < 0 && this.bate(0, ly, m)) { const lados = this.vx ? [Math.sign(this.vx)] : [-1, 1]; for (let p = 1; p <= c.quina; p++) for (const s of lados) if (!this.bate(s * p, 0, m) && !this.bate(s * p, ly, m)) { this.x += s * p; return; } }
    }
    move(m, dt, estava) {
      const c = this.c, dx = this.vx * dt, queda = this.vy;
      if (dx && this.anda(dx, 0, m) && estava) for (const s of [Math.abs(dx) + .05]) if (!this.bate(dx, -s, m) && !this.bate(0, -s, m) && m.rampas.length) { this.y -= s; this.anda(dx, 0, m); this.anda(0, s, m); }
      const b = this.anda(0, this.vy * dt, m); if (b) { if (this.vy < 0) { this.segura = 0; this.vy = 0; } else if (!estava) { this.vy = 0; const k = Math.min(queda / 240, 1); if (c.amassa) { this.sx = T.mix(1, 1.6, k); this.sy = T.mix(1, .4, k); } this.evento = queda >= c.queda / 2 ? 'pouso' : 'chao'; } else this.vy = 0; }
      if (estava && !this.pulou && this.vy >= 0 && !this.chao(m) && c.rampa > 0) { const y = this.y; if (!this.anda(0, c.rampa, m)) this.y = y; }
      if (c.ponte > 0 && this.vy <= 0 && this.pulou && m.pontes.some(p => this.x + this.w > p.x && this.x < p.x + p.w && this.y < p.y && this.y + this.h > p.y)) this.anda(0, -c.ponte * dt, m);
    }
    // um bloco que anda empurra 1 px por vez; sem lugar: agacha, depois procura espaço até 3 px, depois morre
    empurra(dx, dy, m) {
      let r = Math.abs(dx) + Math.abs(dy); const sx = Math.sign(dx), sy = Math.sign(dy);
      while (r > 1e-7) { const q = Math.min(1, r); r -= q; if (!this.bate(sx * q, sy * q, m)) { this.x += sx * q; this.y += sy * q; continue; }
        if (this.c.agacha && this.h === this.alto) { const y = this.y + this.h - 6; if (!m.cheio(this.x + sx * q, y, this.w, 6)) { this.y = y; this.h = 6; this.x += sx * q; this.y += 0; continue; } if (!m.cheio(this.x, this.y + sy * q, this.w, 6)) { this.h = 6; this.y += sy * q; continue; } }
        let achou = false; for (let p = 1; p <= this.c.treme && !achou; p++) for (const [a, b] of sy ? [[p, 0], [-p, 0]] : [[0, -p], [0, p]]) if (!this.bate(a + sx * q, b + sy * q, m)) { this.x += a + sx * q; this.y += b + sy * q; achou = true; break; }
        if (!achou) { this.morto = true; this.evento = 'morte'; return; } }
    }
  };
  // Blocos que andam (vx, vy) e que racham: rode antes do corpo.
  T.moveBlocos = (m, corpo, dt = D) => {
    for (const b of m.blocos) {
      if (b.tipo === 'racha' && b.t !== undefined) { b.t += dt; const dur = corpo.c.racha; b.treme = b.t < dur ? (Math.floor(b.t * 30) % 2 ? 1 : -1) : 0; if (b.t >= dur) { b.some = true; b.qv = Math.min((b.qv || 0) + 500 * dt, 160); b.cai = (b.cai || 0) + b.qv * dt; } if (b.t > dur + 2) { const t = b; if (!(corpo.x + corpo.w > t.x && corpo.x < t.x + t.w && corpo.y + corpo.h > t.y && corpo.y < t.y + t.h)) { t.some = false; t.t = undefined; t.cai = t.qv = 0; } } continue; }
      if (!b.vx && !b.vy) continue; const dx = b.vx * dt || 0, dy = b.vy * dt || 0, monta = corpo.chao(m) === b; b.some = true;
      if (monta) { corpo.anda(dx, 0, m); corpo.anda(0, dy, m); } b.x += dx; b.y += dy; b.some = false;
      if (!monta && m.cheio(corpo.x, corpo.y, corpo.w, corpo.h) === b) { b.some = true; const px = dx > 0 ? b.x + b.w - corpo.x : dx < 0 ? b.x - corpo.x - corpo.w : 0, py = dy > 0 ? b.y + b.h - corpo.y : dy < 0 ? b.y - corpo.y - corpo.h : 0; corpo.empurra(px, 0, m); if (!corpo.morto) corpo.empurra(0, py, m); b.some = false; }
    }
  };
})(globalThis.Tec ??= {}); if (typeof module !== 'undefined') module.exports = globalThis.Tec;
