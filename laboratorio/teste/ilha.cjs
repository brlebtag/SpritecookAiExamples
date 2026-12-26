// As conferências do artigo, em 200 sementes. Uso: node teste/ilha.cjs [primeira] [quantas]
const M = require('../lib/ilha.js').Ilha, ini = +(process.argv[2] ?? 1), q = +(process.argv[3] ?? 200), erros = [], vistos = new Set();
const hash = m => { let h = 7; for (const b of m.bioma) h = Math.imul(h, 31) + b | 0; return h + JSON.stringify(m.sprites); };
const toca = m => { for (let x = 0; x < m.W; x++) if (m.bioma[x] || m.bioma[m.W * (m.H - 1) + x]) return true; for (let y = 0; y < m.H; y++) if (m.bioma[y * m.W] || m.bioma[y * m.W + m.W - 1]) return true; return false; };
let semCidade = 0, minIlha = 1, dMin = 1, dMax = 0, fMin = 1, fMax = 0, tMin = 1, tMax = 0, ms = 0, soltas = 0;
for (let s = ini; s < ini + q; s++) {
  const t0 = performance.now(), m = M.gerar(s); ms += performance.now() - t0; const c = Array(7).fill(0); for (const b of m.bioma) c[b]++;
  const terra = m.bioma.length - c[0], e = x => erros.push(`semente ${s}: ${x}`), h = hash(m);
  if (vistos.has(h)) e('mapa repetido'); vistos.add(h); if (s % 10 === 0 && hash(M.gerar(s)) !== h) e('não se repete');
  if (toca(m)) e('terra na borda'); if (m.ilhas[0] / terra < .85) e('ilha maior ' + m.ilhas[0] / terra);
  if (Math.abs(terra / m.bioma.length - .42) > .01) e('terra ' + terra / m.bioma.length); if (c.some(x => !x)) e('falta bioma ' + c);
  const d = c[2] / terra, f = c[4] / terra; if (d < .1 || d > .3) e('deserto ' + d);
  for (const p of m.sprites) { if (p.tipo === 'cidade') continue; if ([-p.folga, 0, p.folga].some(k => m.bioma[p.y * m.W + p.x + k] !== p.bioma)) e('sprite fora do bioma'); }
  if (!m.sprites.some(p => p.tipo === 'cidade')) semCidade++; if (s <= ini + 29 && toca(M.gerar(s, { borda: 0 }))) soltas++;
  minIlha = Math.min(minIlha, m.ilhas[0] / terra); dMin = Math.min(dMin, d); dMax = Math.max(dMax, d); fMin = Math.min(fMin, f); fMax = Math.max(fMax, f); tMin = Math.min(tMin, terra / m.bioma.length); tMax = Math.max(tMax, terra / m.bioma.length);
}
const p = x => (x * 100).toFixed(1) + '%';
console.log(`${q} sementes, ${vistos.size} mapas diferentes, ${(ms / q).toFixed(0)} ms cada\nterra ${p(tMin)} a ${p(tMax)} · deserto ${p(dMin)} a ${p(dMax)} · floresta ${p(fMin)} a ${p(fMax)} · ilha maior no mínimo ${p(minIlha)}\nsem cidade: ${semCidade} · com borda 0, terra na borda em ${soltas} de 30`);
console.log(erros.length ? erros.length + ' ERROS\n' + erros.slice(0, 15).join('\n') : 'nenhum erro'); process.exit(erros.length ? 1 : 0);
