// Objetos que reagem ao jogador: a lógica está em lib/reacoes.js.
Lab({ id: 'vila', nome: 'Vila que reage ao jogador', grupo: 'Seres e física', texto: 'Arbustos, lampião, placa, galinhas e baú respondem à passagem do herói com uma conferência de caixas e uma mola.', dica: 'WASD: anda · segurar o clique: anda até lá',
cria({ g, W, H, arte, tec: T, tecla, mouse }) {
const { DT, Arbusto, Balanco, Bau, Galinha } = T.Reacoes, LIM = { x0: 10, x1: 310, y0: 114, y1: 174 }, heroi = { x: 6, y: 134, dir: 2, anda: true, f: 0, quadro: 0, sentido: 1 }, LAMP = { x: 129, y: 53 }, PLACA = { x: 256, y: 58 };
const arbustos = [new Arbusto(56, 116), new Arbusto(300, 120), new Arbusto(100, 172)], lampiao = new Balanco(LAMP.x + 1, .95, .16, -2.4), placa = new Balanco(PLACA.x + 17, .75, .09, 2.6), bau = new Bau(178, 113);
// cada galinha com a sua hora de bicar e o seu lado para fugir
const galinhas = [new Galinha(228, 124, [1, -.25], [3.1, .4, .9, 2.2], 0), new Galinha(250, 160, [1, .3], [2.7, .7, 1.9], 1), new Galinha(206, 156, [-.5, 1], [3.7, .3, 1.5, 1.9], 0)];
const est = { auto: true, caixas: false, lenta: false, luz: true, po: true }; let part = [], passos = 0;
const sorte = (a, b) => a + Math.random() * (b - a);
const poeira = (x, y, n, dx = 0) => { for (let i = 0; i < n; i++) part.push({ x: x + sorte(-3, 3), y: y + sorte(-1, 1), z: 0, vx: dx * sorte(4, 14) + sorte(-7, 7), vz: sorte(8, 20), gr: 30, t: 0, vida: sorte(.35, .5), cor: ['#e6c48f', '#f0dcb4', '#c9a070'][i % 3] }); };
const solta = (x, y, n, cores, alto) => { for (let i = 0; i < n; i++) part.push({ x: x + sorte(-8, 8), y, z: sorte(8, alto), vx: sorte(-26, 26), vz: sorte(18, 42), gr: 85, t: 0, vida: sorte(.6, 1), cor: cores[i % cores.length] }); };

function passo() {
  const h = heroi, e = tecla.eixo(), alvo = mouse.aperta; let vx = e.x, vy = e.y;
  if (alvo) { vx = mouse.x - h.x; vy = mouse.y - h.y; if (Math.hypot(vx, vy) < 2) vx = vy = 0; }
  if (vx || vy || alvo) { est.auto = false; }
  else if (est.auto) { if (h.x > W + 26) h.sentido = -1; if (h.x < -26) h.sentido = 1; vx = h.sentido; const d = 134 - h.y; if (Math.abs(d) > 1) vy = Math.sign(d); }
  h.anda = !!(vx || vy);
  if (h.anda) { const n = Math.hypot(vx, vy); vx /= n; vy /= n; h.x += vx * 43 * DT; h.y += vy * 43 * DT; h.dir = (Math.round(Math.atan2(vx, vy) / (Math.PI / 4)) + 8) % 8; if (!est.auto) h.x = Math.max(8, Math.min(W - 8, h.x)); h.y = Math.max(114, Math.min(176, h.y)); }
  h.f += DT * (h.anda ? 10 : 5); const q = h.anda ? Math.floor(h.f) % 8 : 8 + Math.floor(h.f) % 6;
  // nesta folha o pé bate no chão nos quadros 2 e 6 (no artigo, 1 e 5)
  if (q !== h.quadro && h.anda && (q === 2 || q === 6) && est.po) { poeira(h.x - vx * 6, h.y - 1 - vy * 3, 5, -vx); passos++; } h.quadro = q;
  for (const a of arbustos) if (a.passo(h) === 'entrou') solta(a.x, a.y + 1, 5, ['#83c85a', '#4f9a48', '#2f6b46'], 20);
  lampiao.passo(h); placa.passo(h); if (bau.passo(h) && est.po) { poeira(bau.x - 11, bau.y, 3, -1); poeira(bau.x + 11, bau.y, 3, 1); }
  for (const c of galinhas) if (c.passo(h, LIM) === 'fugiu') solta(c.x, c.y, 2, c.cor ? ['#c07a48'] : ['#f4efe4'], 12);
  for (const p of part) { p.t += DT; p.vz -= p.gr * DT; p.x += p.vx * DT; p.z = Math.max(0, p.z + p.vz * DT); if (!p.z) p.vx *= .8; } part = part.filter(p => p.t < p.vida);
}

const r = Math.round, img = (n, x, y) => g.drawImage(arte['vila/' + n], r(x), r(y)), ret = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(r(x), r(y), w, h); };
const sombra = (x, y, w) => { g.fillStyle = 'rgba(42,36,56,.28)'; x = r(x); y = r(y); g.fillRect(x - w / 2 | 0, y - 1, w, 2); g.fillRect((x - w / 2 | 0) + 2, y - 2, w - 4, 4); };
function desenhaPlaca() { const [dx, sobe] = placa.tabua, x = PLACA.x, y = PLACA.y;
  ret('#2a2438', x - 14, y - 3, 52, 5); ret('#a06a42', x - 14, y - 2, 51, 3); ret('#c89058', x - 14, y - 2, 51, 1);
  for (const k of [6, 26]) for (let i = 0; i <= 10 - sobe; i++) ret('#4a4658', x + k + dx * i / (10 - sobe), y + 2 + i, 2, 1);
  img('tabua', x + dx, y + 12 - sobe); }
function desenhaBau() { const q = bau.quadro, w = 26 + q.largo * 2, x = r(bau.x - w / 2), b = bau.y - q.alto + 1, hc = 13 - Math.ceil(q.baixo / 2), ht = 10 - Math.floor(q.baixo / 2); sombra(bau.x, bau.y, 28);
  if (q.tampa) { ret('#2a2438', x, b - hc - q.tampa, w, q.tampa + 1); ret('#2a1420', x + 1, b - hc - q.tampa, w - 2, q.tampa); ret('#f4c84e', x + 8, b - hc - 1, 4, 1); ret('#fff2b8', x + 15, b - hc - 1, 2, 1); }
  g.drawImage(arte['vila/bau'], x, b - hc, w, hc); g.drawImage(arte['vila/tampa'], x, b - hc - q.tampa - ht + 1, w, ht); }

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], TOM = [[.64, .63, .84], [.8, .72, .76], [.98, .87, .7], [1.14, 1.02, .76]];
function ilumina() { // fim de tarde, com degraus duros de luz quente e a borda pontilhada
  const im = g.getImageData(0, 0, W, H), d = im.data, a = lampiao.pose * .11, fx = LAMP.x + 20 * Math.sin(a), fy = LAMP.y + 20 * Math.cos(a), px = LAMP.x + lampiao.poca;
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) {
    if (d[i] === 255 && ((d[i + 1] === 216 && d[i + 2] === 120) || (d[i + 1] === 242 && d[i + 2] === 184))) continue; // vidro aceso brilha sozinho
    const p = Math.min(Math.hypot(x - fx, y - fy) / 30, Math.hypot((x - px) / 46, (y - 124) / 19)) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - .5) * .13;
    const t = TOM[p < .42 ? 3 : p < .7 ? 2 : p < 1 ? 1 : 0]; d[i] *= t[0]; d[i + 1] *= t[1]; d[i + 2] *= t[2]; }
  g.putImageData(im, 0, 0);
}
function desenha() {
  g.drawImage(arte['vila/chao'], 0, 0); const h = heroi, fila = [];
  const poe = (y, f) => fila.push([y, f]), fixo = (n, x, y, pe, s) => poe(y, () => { if (s) sombra(x + arte['vila/' + n].width / 2, y, s); img(n, x, y - pe); });
  fixo('arvore', 68, 92, 83, 18); fixo('arvore', -34, 100, 83, 18); fixo('arvore', 276, 100, 83, 18); fixo('casa', 16, 104, 97); fixo('casa_azul', 150, 104, 97); fixo('cerca', 246, 108, 21); fixo('cerca', -20, 108, 21);
  poe(108.5, desenhaPlaca);
  poe(114, () => { sombra(LAMP.x + 13, 114, 16); img('poste', LAMP.x - 9, 114 - 71); img('lampiao_' + lampiao.pose, LAMP.x - 16, LAMP.y - 1); });
  for (const a of arbustos) poe(a.y, () => { const [sx, sy] = a.escala, w = r(36 * sx), l = r(28 * sy); sombra(a.x, a.y, 34); g.drawImage(arte['vila/arbusto'], r(a.x - w / 2), a.y - l + 1, w, l); });
  poe(bau.y, desenhaBau);
  for (const c of galinhas) poe(c.y, () => { sombra(c.x, c.y, 11); g.drawImage(arte['vila/galinha'], c.dir * 28, (c.pose + c.cor * 4) * 28, 28, 28, r(c.x) - 14, r(c.y) - 21 - c.pulo, 28, 28); });
  poe(h.y, () => { sombra(h.x, h.y, 18); g.drawImage(arte['vila/heroi'], h.dir * 48, h.quadro * 48, 48, 48, r(h.x) - 24, r(h.y) - 36, 48, 48); });
  for (const p of part) poe(p.y + .2, () => { const t = p.t < p.vida * .55 ? 2 : 1; ret(p.cor, p.x, p.y - p.z - 1, t, t); });
  fila.sort((a, b) => a[0] - b[0]); for (const [, f] of fila) f(); if (est.luz) ilumina();
  if (est.caixas) { const q = (c, x0, y0, x1, y1) => { g.strokeStyle = c; g.strokeRect(r(x0) + .5, r(y0) + .5, r(x1 - x0) - 1, r(y1 - y0) - 1); };
    q('#fff', h.x - 9, h.y - 26, h.x + 9, h.y); for (const o of [...arbustos, bau]) q(o.dentro ? '#ff6b6b' : '#7ee0ff', o.caixa.x0, o.caixa.y0, o.caixa.x1, o.caixa.y1);
    for (const o of [lampiao, placa]) for (let y = 100; y < 156; y += 4) ret('#ffd34a', o.gatilho, y, 1, 2);
    for (const c of galinhas) { g.strokeStyle = c.estado === 'casa' ? '#7ee0ff' : '#ff6b6b'; g.beginPath(); g.ellipse(r(c.x) + .5, r(c.y) + .5, 58, 58 / 1.4, 0, 0, 7); g.stroke(); } }
}

const est2 = {}; const grupos = [['Arbustos', arbustos], ['Lampião e luz', [lampiao]], ['Placa', [placa]], ['Galinhas', galinhas], ['Baú', [bau]]];
for (const [n, l] of grupos) Object.defineProperty(est2, n, { get: () => l[0].ligado, set: v => l.forEach(o => o.ligado = v) });
Object.defineProperty(est2, 'tudo', { get: () => est.po && grupos.every(([, l]) => l[0].ligado), set: v => { est.po = v; grupos.forEach(([, l]) => l.forEach(o => o.ligado = v)); } });
return { passo, desenha, est, heroi, botoes: [['Todas as reações', est2, 'tudo'], ...grupos.map(([n]) => [n, est2, n]), ['Poeira', est, 'po'], ['Andar sozinho', est, 'auto'], ['Fim de tarde', est, 'luz'], ['Ver as caixas', est, 'caixas']] };
} });
