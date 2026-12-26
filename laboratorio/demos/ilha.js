// Ilha procedural com dois mapas de ruído: a geração está em lib/ilha.js. 1 célula = 1 pixel; a terra é pintada uma vez, só o mar perto da costa se move.
Lab({ id: 'ilha', nome: 'Ilha procedural', grupo: 'Mapas', w: 270, h: 336, texto: 'Um mapa de altura e um de chuva decidem o terreno; o corte por porcentagem mantém sempre a mesma quantidade de terra.', dica: 'Espaço: outra ilha',
cria({ g, arte, tec: T, tecla, cria: novo }) {
const Mundo = T.Ilha, hex = T.hex;
//            cor base, clara (em cima), escura (embaixo), detalhe
const COR = [['#2f7fb0'], ['#f0dca0', '#fff0c0', '#c9a870', '#e2c98a'], ['#e6b765', '#f8d58a', '#b5803f', '#d6a354'], ['#8fc45c', '#b5dc72', '#5a8f4a', '#7fb552'],
  ['#5f9f50', '#86bf5c', '#3c7048', '#54924c'], ['#a59aa0', '#c6bec0', '#6e6678', '#968b94'], ['#e8eefa', '#ffffff', '#a8b8d8', '#d4deF2']].map(l => l.map(hex));
const MARES = ['#dff6f4', '#7fd0d8', '#55b2cc', '#3f97c0', '#2f7fb0'].map(hex), NIVEL = [0, 1, 2, 2, 2, 3, 4];
const grao = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
// distância de cada célula de mar até a terra (até 14)
function costa(m) { const { W, H, bioma } = m, d = new Uint8Array(W * H).fill(99); let onda = []; for (let i = 0; i < W * H; i++) if (bioma[i]) { d[i] = 0; onda.push(i); }
  for (let k = 1; k < 15; k++) { const prox = []; for (const i of onda) { const x = i % W; for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * H && d[j] === 99) { d[j] = k; prox.push(j); } } onda = prox; } return d; }

function pintaTerra(m) {
  const { W, H, bioma } = m, c = novo(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), p = im.data, em = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : bioma[y * W + x];
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const b = bioma[i]; if (!b) continue;
    const n = NIVEL[b], t = COR[b], r = grao(x, y); let q = t[0];
    if (NIVEL[em(x, y + 1)] < n) q = t[2]; else if (NIVEL[em(x, y - 1)] < n) q = t[1];
    else if (r > .955 || (r > .9 && grao(x - 1, y) > .955)) q = t[3]; else if (r < .012) q = t[1];
    // dois biomas da mesma altura se misturam na divisa
    else if (n === 2 && r > .5) { const v = em(x + (r > .75 ? 1 : -1), y + (r * 8 & 1 ? 1 : -1)); if (NIVEL[v] === 2) q = COR[v][0]; }
    p.set(q, i * 4); p[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0);
  for (const s of m.sprites) { const a = arte['ilha/' + s.tipo + '_' + s.v]; // sombra no chão, para a direita
    g.fillStyle = 'rgba(42,36,56,.22)'; const w = a.width * .8 | 0; g.fillRect(s.x - (w >> 1) + 2, s.y - 1, w, 2); g.fillRect(s.x - (w >> 1) + 4, s.y + 1, w - 4, 1); }
  for (const s of m.sprites) { const a = arte['ilha/' + s.tipo + '_' + s.v]; g.drawImage(a, s.x - (a.width >> 1), s.y - a.height + 1); }
  return c;
}
function pintaMar(m, d, im, t) {
  const { W, H } = m, p = im.data;
  for (let i = 0; i < W * H; i++) { const k = d[i]; if (!k || (k > 14 && t > 0)) continue; const x = i % W, y = i / W | 0, r = grao(x, y);
    // a espuma vai e volta; o fundo escurece com a distância, pontilhado
    const e = 1.6 + 1.1 * Math.sin(t * 1.5 + Math.sin(x * .11) * 1.7 + Math.cos(y * .13) * 1.7), z = k + r * 2.2;
    let q = k <= 1 ? MARES[0] : Math.abs(k - 1.5 - e) < .5 && r > .25 ? MARES[0] : z < 4 ? MARES[1] : z < 7.5 ? MARES[2] : z < 13 ? MARES[3] : MARES[4];
    if (k > 14 && r > .9965) q = MARES[3]; p.set(q, i * 4); p[i * 4 + 3] = 255; }
}
function pintaDados(m, qual) { // altura em cinza; chuva do amarelo (seco) ao roxo (molhado)
  const { W, H } = m, c = novo(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), v = m[qual]; let a = 1, b = 0; for (const n of v) { if (n < a) a = n; if (n > b) b = n; }
  const seco = hex('#f6dc6a'), mol = hex('#4a2f86');
  for (let i = 0; i < v.length; i++) { const k = (v[i] - a) / (b - a); im.data.set(qual === 'altura' ? [k * 255, k * 255, k * 255] : seco.map((s, j) => s + (mol[j] - s) * k), i * 4); im.data[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0); return c;
}
const est = { semente: 7, vista: 0, bordas: true, ...Mundo.AJUSTES }; let at, t = 0, u = -1, suja = true;
const gera = () => { const { semente, vista, bordas, ...aj } = est, m = Mundo.gerar(semente, { ...aj, borda: bordas ? est.borda : 0 }), d = costa(m), im = g.createImageData(m.W, m.H); pintaMar(m, d, im, 0); at = { m, d, im, terra: pintaTerra(m), dados: [pintaDados(m, 'altura'), pintaDados(m, 'chuva')] }; suja = false; u = -1; };
return { est, passo(dt) { t += dt; if (tecla.nova(' ')) { est.semente = Math.random() * 1e6 | 0; suja = true; } }, mudou(k) { if (k !== 'vista') suja = true; u = -1; },
  desenha() { if (suja) gera(); if (est.vista) return g.drawImage(at.dados[est.vista - 1], 0, 0); if (t - u < .11 && u >= 0) return; u = t; pintaMar(at.m, at.d, at.im, t + .01); g.putImageData(at.im, 0, 0); g.drawImage(at.terra, 0, 0); },
  escolhas: [['Ver', ['Mapa', 'Altura', 'Chuva'], est, 'vista']], botoes: [['Outra ilha', () => { est.semente++; suja = true; }], ['Bordas no mar', est, 'bordas']], deslizes: [['Terra', .2, .7, .01, est, 'terra'], ['Costa picada', 1, 7, .1, est, 'relevos'], ['Montanha', .05, .4, .01, est, 'montanha']] };
} });
