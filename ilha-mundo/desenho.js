/* Desenha o mapa do mundo.js: 1 célula = 1 pixel. A terra é pintada uma vez; só o mar perto da costa se move. */
'use strict';
const $ = id => document.getElementById(id), hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
//            cor base, clara (em cima), escura (embaixo), detalhe
const COR = [['#2f7fb0'], ['#f0dca0', '#fff0c0', '#c9a870', '#e2c98a'], ['#e6b765', '#f8d58a', '#b5803f', '#d6a354'], ['#8fc45c', '#b5dc72', '#5a8f4a', '#7fb552'],
  ['#5f9f50', '#86bf5c', '#3c7048', '#54924c'], ['#a59aa0', '#c6bec0', '#6e6678', '#968b94'], ['#e8eefa', '#ffffff', '#a8b8d8', '#d4deF2']].map(l => l.map(hex));
const MARES = ['#dff6f4', '#7fd0d8', '#55b2cc', '#3f97c0', '#2f7fb0'].map(hex), NIVEL = [0, 1, 2, 2, 2, 3, 4];
const grao = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const novo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const arte = {}; let vista = 'mapa', ajustes = {}, atual = null;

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
  for (const s of m.sprites) { const a = arte[s.tipo + '_' + s.v]; // sombra no chão, para a direita
    g.fillStyle = 'rgba(42,36,56,.22)'; const w = a.width * .8 | 0; g.fillRect(s.x - (w >> 1) + 2, s.y - 1, w, 2); g.fillRect(s.x - (w >> 1) + 4, s.y + 1, w - 4, 1); }
  for (const s of m.sprites) { const a = arte[s.tipo + '_' + s.v]; g.drawImage(a, s.x - (a.width >> 1), s.y - a.height + 1); }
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
function inteiro(m) { const c = novo(m.W, m.H), g = c.getContext('2d'), im = g.createImageData(m.W, m.H); pintaMar(m, costa(m), im, 0); g.putImageData(im, 0, 0); g.drawImage(pintaTerra(m), 0, 0); return c; }

const tela = $('mapa'), ctx = tela.getContext('2d');
function mostra(s) {
  s = Math.max(0, Math.min(999999999, Math.floor(s) || 0)); const m = Mundo.gerar(s, ajustes); $('sem').value = s; history.replaceState?.(null, '', '#' + s);
  tela.width = m.W; tela.height = m.H; const im = ctx.createImageData(m.W, m.H), d = costa(m); pintaMar(m, d, im, 0);
  atual = { m, d, im, terra: pintaTerra(m), altura: pintaDados(m, 'altura'), chuva: pintaDados(m, 'chuva') };
  const c = Array(7).fill(0); for (const b of m.bioma) c[b]++; const terra = m.bioma.length - c[0];
  $('bio').innerHTML = Mundo.NOMES.map((n, b) => `<span style="--c:rgb(${COR[b][0]})">${n} ${(100 * c[b] / (b ? terra : m.bioma.length)).toFixed(0)}%</span>`).join('') + `<span style="--c:#d85a48">Cidades ${m.sprites.filter(p => p.tipo === 'cidade').length}</span>`;
  window.ilha = m; desenha(0); botoes(); fila(s); ajusta();
}
function desenha(t) { if (!atual) return; if (vista !== 'mapa') { ctx.drawImage(atual[vista], 0, 0); return; } pintaMar(atual.m, atual.d, atual.im, t); ctx.putImageData(atual.im, 0, 0); ctx.drawImage(atual.terra, 0, 0); }

let vez = 0; // 12 miniaturas, uma por vez, para a página não travar
function fila(s) { const eu = ++vez, f = $('fila'), base = +f.dataset.base, chave = JSON.stringify(ajustes);
  if (f.dataset.chave === chave && s >= base && s < base + 12) { for (const b of f.children) b.setAttribute('aria-current', +b.dataset.s === s); if (f.children.length === 12) return; }
  else { f.replaceChildren(); f.dataset.base = s; f.dataset.chave = chave; }
  const passo = () => { if (eu !== vez || f.children.length > 11) return; const n = +f.dataset.base + f.children.length, b = document.createElement('button'); b.dataset.s = n; b.title = 'Semente ' + n; b.setAttribute('aria-label', b.title);
    b.append(inteiro(Mundo.gerar(n, ajustes)), String(n)); b.setAttribute('aria-current', n === s); b.onclick = () => mostra(n); f.append(b); setTimeout(passo, 15); }; setTimeout(passo, 60); }

const vistas = [['Mapa', 'mapa'], ['Altura', 'altura'], ['Chuva', 'chuva']].map(([t, v]) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { vista = v; botoes(); desenha(0); }; $('vistas').append(b); return [b, () => vista === v]; });
const semBorda = () => ajustes.borda === 0, trocaBorda = () => { ajustes = { ...ajustes, borda: semBorda() ? Mundo.AJUSTES.borda : 0 }; mostra(atual.m.semente); };
{ const b = document.createElement('button'); b.textContent = 'Bordas no mar'; b.onclick = trocaBorda; $('vistas').append(b); vistas.push([b, () => !semBorda()]); }
const SL = [['Terra', 'terra', .2, .7], ['Costa picada', 'relevos', 1, 7], ['Bordas', 'borda', 0, 1], ['Deserto', 'deserto', 0, .5], ['Floresta', 'floresta', 0, .5], ['Montanha', 'montanha', .05, .4]].map(([t, k, a, b]) => {
  const l = document.createElement('label'); l.className = 'a'; l.innerHTML = `<span>${t}</span><input type="range" min="${a}" max="${b}" step="${k === 'relevos' ? .1 : .01}"><output></output>`; $('aj').append(l);
  l.children[1].oninput = e => { ajustes = { ...ajustes, [k]: +e.target.value }; mostra(atual.m.semente); }; return [k, l]; });
{ const b = document.createElement('button'); b.textContent = 'Voltar aos números do artigo'; b.style.marginTop = '8px'; b.onclick = () => { ajustes = {}; mostra(atual.m.semente); }; $('aj').append(b); }
function botoes() { for (const [b, on] of vistas) b.setAttribute('aria-pressed', on()); for (const [k, l] of SL) { const v = ajustes[k] ?? Mundo.AJUSTES[k]; l.children[1].value = v; l.children[2].textContent = k === 'relevos' ? v.toFixed(1) : Math.round(v * 100) + '%'; } }
const sorteia = () => mostra(Math.random() * 1e6);
$('ant').onclick = () => mostra(atual.m.semente - 1); $('prox').onclick = () => mostra(atual.m.semente + 1); $('nova').onclick = sorteia; $('sem').onchange = e => mostra(+e.target.value);
addEventListener('keydown', e => { if (e.target.matches('input[type=number]') || e.ctrlKey || e.metaKey) return; const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); sorteia(); } else if (k === 't') trocaBorda(); else if ('123'.includes(k)) { vista = ['altura', 'chuva', 'mapa'][k - 1]; botoes(); desenha(0); } });
addEventListener('keyup', e => { if (e.key === ' ' && !e.target.matches('input')) e.preventDefault(); });
const ajusta = () => { const d = devicePixelRatio, k = Math.max(1, Math.floor(Math.min((innerHeight - 46) / tela.height, (document.documentElement.clientWidth - 46) / tela.width) * d)) / d; tela.style.width = tela.width * k + 'px'; tela.style.height = tela.height * k + 'px'; }; addEventListener('resize', ajusta);
(async () => { await Promise.all(Object.entries(ARTE).map(async ([n, s]) => { const i = new Image(); i.src = s; await i.decode(); arte[n] = i; }));
  mostra(parseInt(location.hash.slice(1)) || 7); let u = 0; const parado = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const laco = t => { if (!parado && vista === 'mapa' && t - u > 110) { u = t; desenha(t / 1000 + .01); } requestAnimationFrame(laco); }; requestAnimationFrame(laco); })();
