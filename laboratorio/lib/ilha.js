/* Gerador do mapa de ilha: dois mapas de ruído (altura e chuva), biomas por parcela da terra e sprites.
   Técnica: https://www.spritecook.ai/blog/procedural-island-world-map-noise-biomes
   Funciona no navegador (Tec.Ilha) e no Node (require). Não desenha nada. */
(T => {
'use strict';
// Mudou um número aqui? Todos os mundos mudam: guarde a versão junto com a semente.
const VERSAO = 1;
const AJUSTES = { larg: 270, alt: 336,
  terra: .42,      // parcela do mapa que é terra
  praia: .07,      // a terra mais baixa
  montanha: .16,   // a terra mais alta
  neve: .05,       // o topo, dentro da montanha
  deserto: .28,    // a terra mais seca
  floresta: .38,   // a terra mais molhada
  relevos: 2.6,    // ondulações no lado menor; mais = costa mais picada
  borda: .45,      // quanto as bordas descem para o mar
  menor: 12 };     // ilhas com menos células que isto somem
const MAR = 0, PRAIA = 1, DESERTO = 2, GRAMA = 3, FLORESTA = 4, MONTANHA = 5, NEVE = 6;

// --- ruído: OpenSimplex2S com FBm, a mesma conta do FastNoiseLite (TYPE_SIMPLEX_SMOOTH do Godot)
const PX = 501125321, PY = 1136930381, G2 = (3 - Math.sqrt(3)) / 6, F2 = (Math.sqrt(3) - 1) / 2;
const GRAD = new Float64Array(256);
for (let i = 0; i < 128; i++) { const g = i < 120 ? 82.5 - 15 * (i % 24) : 67.5 - 45 * (i - 120), a = g * Math.PI / 180; GRAD[i * 2] = Math.cos(a); GRAD[i * 2 + 1] = Math.sin(a); }
function canto(s, i, j, x, y) {
  const a = 2 / 3 - x * x - y * y; if (a <= 0) return 0;
  let h = Math.imul(s ^ i ^ j, 0x27d4eb2d); h ^= h >> 15; h &= 254;
  return a * a * a * a * (x * GRAD[h] + y * GRAD[h | 1]);
}
function simplex(s, x, y) {
  let i = Math.floor(x), j = Math.floor(y); const xi = x - i, yi = y - j; i = Math.imul(i, PX); j = Math.imul(j, PY);
  const t = (xi + yi) * G2, x0 = xi - t, y0 = yi - t, k = 1 - 2 * G2, d = xi - yi;
  let v = canto(s, i, j, x0, y0) + canto(s, i + PX | 0, j + PY | 0, x0 - k, y0 - k);
  if (t > G2) {
    v += xi + d > 1 ? canto(s, i + PX * 2 | 0, j + PY | 0, x0 + 3 * G2 - 2, y0 + 3 * G2 - 1) : canto(s, i, j + PY | 0, x0 + G2, y0 + G2 - 1);
    v += yi - d > 1 ? canto(s, i + PX | 0, j + PY * 2 | 0, x0 + 3 * G2 - 1, y0 + 3 * G2 - 2) : canto(s, i + PX | 0, j, x0 + G2 - 1, y0 + G2);
  } else {
    v += xi + d < 0 ? canto(s, i - PX | 0, j, x0 + 1 - G2, y0 - G2) : canto(s, i + PX | 0, j, x0 + G2 - 1, y0 + G2);
    v += yi < d ? canto(s, i, j - PY | 0, x0 - G2, y0 + 1 - G2) : canto(s, i, j + PY | 0, x0 + G2, y0 + G2 - 1);
  }
  return v * 18.24196194486065;
}
function ruido(semente, freq, oitavas, x, y) {
  x *= freq; y *= freq; const t = (x + y) * F2; x += t; y += t;
  let soma = 0, amp = 1, total = 0;
  for (let o = 0; o < oitavas; o++) { soma += simplex(semente + o | 0, x, y) * amp; total += amp; amp *= .5; x *= 2; y *= 2; }
  return soma / total;
}

// o valor que esta parcela da lista não passa
function corte(valores, parcela) { const o = Float32Array.from(valores).sort(); return o[Math.max(0, Math.min(o.length - 1, Math.floor(parcela * o.length)))]; }
function sorteio(a) { a = Math.imul(a ^ 0x5bd1e995, 0x9e3779b1); return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function gerar(semente, ajustes) {
  const A = { ...AJUSTES, ...ajustes }, { larg: W, alt: H } = A, n = W * H, altura = new Float32Array(n), chuva = new Float32Array(n), bioma = new Uint8Array(n);
  const f = A.relevos / Math.min(W, H);
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
    const nx = 2 * x / (W - 1) - 1, ny = 2 * y / (H - 1) - 1, meio = (1 - nx * nx) * (1 - ny * ny), h = ruido(semente * 2, f, 5, x, y) * .5 + .5;
    altura[i] = h + (meio - h) * A.borda;
    chuva[i] = ruido(semente * 2 + 1, f * .7, 3, x, y) * .5 + .5;
  }
  const mar = corte(altura, 1 - A.terra), ht = altura.filter(h => h > mar), ct = chuva.filter((_, i) => altura[i] > mar);
  const praia = corte(ht, A.praia), pe = corte(ht, 1 - A.montanha), neve = corte(ht, 1 - A.neve), seco = corte(ct, A.deserto), molhado = corte(ct, 1 - A.floresta);
  for (let i = 0; i < n; i++) { const h = altura[i];
    bioma[i] = h <= mar ? MAR : h > neve ? NEVE : h > pe ? MONTANHA : h <= praia ? PRAIA : chuva[i] <= seco ? DESERTO : chuva[i] > molhado ? FLORESTA : GRAMA; }
  const m = { semente, ajustes: A, versao: VERSAO, W, H, altura, chuva, bioma, mar };
  m.ilhas = tiraMigalhas(m); m.sprites = sprites(m, corte(ht, 1 - .42)); return m;
}

// Pedaços de terra ligados em cruz; os pequenos viram mar. Devolve os tamanhos dos que ficaram.
function tiraMigalhas({ W, H, bioma, ajustes }) {
  const visto = new Uint8Array(W * H), fila = new Int32Array(W * H), tam = [];
  for (let s = 0; s < W * H; s++) { if (visto[s] || !bioma[s]) continue;
    let a = 0, b = 0; fila[b++] = s; visto[s] = 1; const põe = j => { if (!visto[j] && bioma[j]) { visto[j] = 1; fila[b++] = j; } };
    while (a < b) { const i = fila[a++], x = i % W; if (x) põe(i - 1); if (x < W - 1) põe(i + 1); if (i >= W) põe(i - W); if (i < W * (H - 1)) põe(i + W); }
    if (b < ajustes.menor) for (let k = 0; k < b; k++) bioma[fila[k]] = MAR; else tam.push(b); }
  return tam.sort((a, b) => b - a);
}

// tipo: imagem [largura, altura]; passo entre sprites; chance de cada lugar; folga: distância dos dois pontos ao lado do pé
const TIPOS = {
  pico: { bioma: NEVE, img: [32, 30], passo: [15, 8], chance: 1, folga: 5 }, montanha: { bioma: MONTANHA, img: [28, 24], passo: [14, 9], chance: 1, folga: 4 },
  arvore: { bioma: FLORESTA, img: [16, 16], passo: [9, 7], chance: 1, folga: 3 }, pinheiro: { img: [16, 20] },
  cacto: { bioma: DESERTO, img: [16, 16], passo: [20, 17], chance: .5, folga: 4 }, palmeira: { bioma: PRAIA, img: [16, 20], passo: [14, 12], chance: 1 / 3, folga: 3 },
  solta: { bioma: GRAMA, img: [16, 16], passo: [26, 22], chance: .45, folga: 4 }, cidade: { img: [28, 22] } };
const VARIACOES = 4;

function sprites(m, altoPinheiro) {
  const { W, H, bioma, altura } = m, r = sorteio(m.semente), lista = [], cidades = [];
  const b = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? MAR : bioma[y * W + x], grama = (x, y) => b(x, y) === GRAMA;
  // cidades: grama aberta; a primeira é o primeiro lugar que serve, as outras o mais longe possível
  const vagas = []; for (let k = 0; k < 4000; k++) { const x = Math.floor(r() * W), y = Math.floor(r() * H);
    if (grama(x, y) && grama(x - 13, y) && grama(x + 13, y) && grama(x, y - 12) && grama(x - 9, y - 12) && grama(x + 9, y - 12)) vagas.push([x, y]); }
  while (vagas.length && cidades.length < 4) {
    let melhor = vagas[0], dist = 1e9;
    if (cidades.length) { dist = 0; for (const v of vagas) { const d = Math.min(...cidades.map(c => Math.hypot(c.x - v[0], c.y - v[1]))); if (d > dist) { dist = d; melhor = v; } } }
    if (dist < 50) break; cidades.push({ tipo: 'cidade', x: melhor[0], y: melhor[1], v: Math.floor(r() * VARIACOES) });
  }
  const cobre = (x, y, [w, h]) => cidades.some(c => Math.abs(c.x - x) < (w + 28) / 2 - 3 && y > c.y - 20 && y - h < c.y);
  for (const [nome, t] of Object.entries(TIPOS)) { if (!t.passo) continue; const [px, py] = t.passo;
    for (let l = 0; l * py < H; l++) for (let c = 0; c * px < W + px; c++) {
      const x = Math.round((c + (l & 1) / 2 + (r() - .5) * .4) * px), y = Math.round((l + (r() - .5) * .4) * py), sorte = r(), v = Math.floor(r() * VARIACOES);
      if (sorte >= t.chance || b(x, y) !== t.bioma || b(x - t.folga, y) !== t.bioma || b(x + t.folga, y) !== t.bioma) continue;
      let tipo = nome === 'solta' ? 'arvore' : nome; if (nome === 'arvore' && altura[y * W + x] > altoPinheiro) tipo = 'pinheiro';
      if (!cobre(x, y, TIPOS[tipo].img)) lista.push({ tipo, x, y, v, bioma: t.bioma, folga: t.folga });
    } }
  return lista.concat(cidades).sort((a, c) => a.y - c.y || a.x - c.x);
}
const Mundo = { VERSAO, AJUSTES, TIPOS, VARIACOES, NOMES: ['Mar', 'Praia', 'Deserto', 'Grama', 'Floresta', 'Montanha', 'Neve'], gerar, ruido };
T.Ilha = Mundo;
})(globalThis.Tec ??= {}); if (typeof module !== 'undefined') module.exports = globalThis.Tec;
