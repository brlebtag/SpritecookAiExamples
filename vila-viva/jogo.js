'use strict';
const W = 320, H = 180, { DT, Arbusto, Balanco, Bau, Galinha } = Reacoes, tela = document.getElementById('tela'), saida = tela.getContext('2d');
const cena = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = cena.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false;
const arte = {}, LIM = { x0: 10, x1: 310, y0: 114, y1: 174 };
const heroi = { x: 6, y: 134, dir: 2, anda: true, f: 0, quadro: 0, sentido: 1 };
const LAMP = { x: 129, y: 53 }, PLACA = { x: 256, y: 58 };
const arbustos = [new Arbusto(56, 116), new Arbusto(300, 120), new Arbusto(100, 172)], lampiao = new Balanco(LAMP.x + 1, .95, .16, -2.4), placa = new Balanco(PLACA.x + 17, .75, .09, 2.6), bau = new Bau(178, 113);
// cada galinha com a sua hora de bicar e o seu lado para fugir
const galinhas = [new Galinha(228, 124, [1, -.25], [3.1, .4, .9, 2.2], 0), new Galinha(250, 160, [1, .3], [2.7, .7, 1.9], 1), new Galinha(206, 156, [-.5, 1], [3.7, .3, 1.5, 1.9], 0)];
const est = { auto: true, caixas: false, lenta: false, luz: true, po: true }; let part = [], passos = 0;
window.vila = { est, heroi, arbustos, lampiao, placa, bau, galinhas, get part() { return part; }, passo, desenha };

const sorte = (a, b) => a + Math.random() * (b - a);
const poeira = (x, y, n, dx = 0) => { for (let i = 0; i < n; i++) part.push({ x: x + sorte(-3, 3), y: y + sorte(-1, 1), z: 0, vx: dx * sorte(4, 14) + sorte(-7, 7), vz: sorte(8, 20), gr: 30, t: 0, vida: sorte(.35, .5), cor: ['#e6c48f', '#f0dcb4', '#c9a070'][i % 3] }); };
const solta = (x, y, n, cores, alto) => { for (let i = 0; i < n; i++) part.push({ x: x + sorte(-8, 8), y, z: sorte(8, alto), vx: sorte(-26, 26), vz: sorte(18, 42), gr: 85, t: 0, vida: sorte(.6, 1), cor: cores[i % cores.length] }); };

const teclas = new Set(), toques = new Set(); let alvo = null;
function passo() {
  const h = heroi, tem = (...k) => k.some(q => teclas.has(q) || toques.has(q)); let vx = tem('d', 'arrowright') - tem('a', 'arrowleft'), vy = tem('s', 'arrowdown') - tem('w', 'arrowup');
  toques.clear(); if (alvo) { vx = alvo[0] - h.x; vy = alvo[1] - h.y; if (Math.hypot(vx, vy) < 2) vx = vy = 0; }
  if (vx || vy || alvo) { if (est.auto) { est.auto = false; pinta(); } }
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

const r = Math.round, img = (n, x, y) => g.drawImage(arte[n], r(x), r(y)), ret = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(r(x), r(y), w, h); };
const sombra = (x, y, w) => { g.fillStyle = 'rgba(42,36,56,.28)'; x = r(x); y = r(y); g.fillRect(x - w / 2 | 0, y - 1, w, 2); g.fillRect((x - w / 2 | 0) + 2, y - 2, w - 4, 4); };
function desenhaPlaca() { const [dx, sobe] = placa.tabua, x = PLACA.x, y = PLACA.y;
  ret('#2a2438', x - 14, y - 3, 52, 5); ret('#a06a42', x - 14, y - 2, 51, 3); ret('#c89058', x - 14, y - 2, 51, 1);
  for (const k of [6, 26]) for (let i = 0; i <= 10 - sobe; i++) ret('#4a4658', x + k + dx * i / (10 - sobe), y + 2 + i, 2, 1);
  img('tabua', x + dx, y + 12 - sobe); }
function desenhaBau() { const q = bau.quadro, w = 26 + q.largo * 2, x = r(bau.x - w / 2), b = bau.y - q.alto + 1, hc = 13 - Math.ceil(q.baixo / 2), ht = 10 - Math.floor(q.baixo / 2); sombra(bau.x, bau.y, 28);
  if (q.tampa) { ret('#2a2438', x, b - hc - q.tampa, w, q.tampa + 1); ret('#2a1420', x + 1, b - hc - q.tampa, w - 2, q.tampa); ret('#f4c84e', x + 8, b - hc - 1, 4, 1); ret('#fff2b8', x + 15, b - hc - 1, 2, 1); }
  g.drawImage(arte.bau, x, b - hc, w, hc); g.drawImage(arte.tampa, x, b - hc - q.tampa - ht + 1, w, ht); }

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
  g.drawImage(arte.chao, 0, 0); const h = heroi, fila = [];
  const poe = (y, f) => fila.push([y, f]), fixo = (n, x, y, pe, s) => poe(y, () => { if (s) sombra(x + arte[n].width / 2, y, s); img(n, x, y - pe); });
  fixo('arvore', 68, 92, 83, 18); fixo('arvore', -34, 100, 83, 18); fixo('arvore', 276, 100, 83, 18); fixo('casa', 16, 104, 97); fixo('casa_azul', 150, 104, 97); fixo('cerca', 246, 108, 21); fixo('cerca', -20, 108, 21);
  poe(108.5, desenhaPlaca);
  poe(114, () => { sombra(LAMP.x + 13, 114, 16); img('poste', LAMP.x - 9, 114 - 71); img('lampiao_' + lampiao.pose, LAMP.x - 16, LAMP.y - 1); });
  for (const a of arbustos) poe(a.y, () => { const [sx, sy] = a.escala, w = r(36 * sx), l = r(28 * sy); sombra(a.x, a.y, 34); g.drawImage(arte.arbusto, r(a.x - w / 2), a.y - l + 1, w, l); });
  poe(bau.y, desenhaBau);
  for (const c of galinhas) poe(c.y, () => { sombra(c.x, c.y, 11); g.drawImage(arte.galinha, c.dir * 28, (c.pose + c.cor * 4) * 28, 28, 28, r(c.x) - 14, r(c.y) - 21 - c.pulo, 28, 28); });
  poe(h.y, () => { sombra(h.x, h.y, 18); g.drawImage(arte.heroi, h.dir * 48, h.quadro * 48, 48, 48, r(h.x) - 24, r(h.y) - 36, 48, 48); });
  for (const p of part) poe(p.y + .2, () => { const t = p.t < p.vida * .55 ? 2 : 1; ret(p.cor, p.x, p.y - p.z - 1, t, t); });
  fila.sort((a, b) => a[0] - b[0]); for (const [, f] of fila) f(); if (est.luz) ilumina();
  if (est.caixas) { const q = (c, x0, y0, x1, y1) => { g.strokeStyle = c; g.strokeRect(r(x0) + .5, r(y0) + .5, r(x1 - x0) - 1, r(y1 - y0) - 1); };
    q('#fff', h.x - 9, h.y - 26, h.x + 9, h.y); for (const o of [...arbustos, bau]) q(o.dentro ? '#ff6b6b' : '#7ee0ff', o.caixa.x0, o.caixa.y0, o.caixa.x1, o.caixa.y1);
    for (const o of [lampiao, placa]) for (let y = 100; y < 156; y += 4) ret('#ffd34a', o.gatilho, y, 1, 2);
    for (const c of galinhas) { g.strokeStyle = c.estado === 'casa' ? '#7ee0ff' : '#ff6b6b'; g.beginPath(); g.ellipse(r(c.x) + .5, r(c.y) + .5, 58, 58 / 1.4, 0, 0, 7); g.stroke(); } }
  saida.drawImage(cena, 0, 0);
}

const bts = [], bt = (nav, t, on, f) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { f(); pinta(); b.blur(); }; document.getElementById(nav).append(b); bts.push([b, on]); };
const pinta = () => bts.forEach(([b, on]) => b.setAttribute('aria-pressed', on()));
const grupos = [['Arbustos', arbustos], ['Lampião e luz', [lampiao]], ['Placa', [placa]], ['Galinhas', galinhas], ['Baú', [bau]]];
for (const [n, l] of grupos) bt('reacoes', n, () => l[0].ligado, () => { const v = !l[0].ligado; l.forEach(o => o.ligado = v); }); bt('reacoes', 'Poeira', () => est.po, () => est.po = !est.po);
const tudo = () => est.po && grupos.every(([, l]) => l[0].ligado); bt('modos', 'Todas as reações', tudo, () => { const v = !tudo(); est.po = v; grupos.forEach(([, l]) => l.forEach(o => o.ligado = v)); });
bt('modos', 'Andar sozinho', () => est.auto, () => est.auto = !est.auto); bt('modos', 'Fim de tarde', () => est.luz, () => est.luz = !est.luz); bt('modos', 'Câmera lenta', () => est.lenta, () => est.lenta = !est.lenta); bt('modos', 'Ver as caixas', () => est.caixas, () => est.caixas = !est.caixas); pinta();
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (k.startsWith('arrow')) e.preventDefault(); teclas.add(k); toques.add(k); }); addEventListener('keyup', e => teclas.delete(e.key.toLowerCase())); addEventListener('blur', () => { teclas.clear(); alvo = null; });
const mira = e => { const b = tela.getBoundingClientRect(); alvo = [Math.max(8, Math.min(W - 8, (e.clientX - b.left) / b.width * W)), Math.max(114, Math.min(176, (e.clientY - b.top) / b.height * H))]; };
tela.onpointerdown = e => { tela.setPointerCapture(e.pointerId); mira(e); }; tela.onpointermove = e => { if (alvo) mira(e); }; tela.onpointerup = tela.onpointercancel = () => alvo = null;
const ajusta = () => { const d = devicePixelRatio, L = document.documentElement.clientWidth, s = Math.min(L / W, (innerHeight - 150) / H), k = s >= 1 ? Math.floor(s * d) / d : L / W; tela.style.width = W * k + 'px'; tela.style.height = H * k + 'px'; }; addEventListener('resize', ajusta); ajusta();
(async () => { await Promise.all(Object.entries(ARTE).map(async ([n, s]) => { const i = new Image(); i.src = s; await i.decode(); arte[n] = i; }));
  let u = performance.now(), sobra = 0; const laco = t => { sobra += Math.min(.1, Math.max(0, t - u) / 1000) * (est.lenta ? .2 : 1); u = t; while (sobra >= DT) { passo(); sobra -= DT; } desenha(); requestAnimationFrame(laco); }; requestAnimationFrame(laco); vila.pronto = true; })();
