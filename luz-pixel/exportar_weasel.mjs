// O desenho sai 4x maior e o ffmpeg pega 1 ponto de cada 4 (sem misturar): o "art pixel" reduziria os degradês das alturas.
// Exporta cada camada (cor, nrm, alt, fun, luz) de cada .weasel para mapas/, 1 px por bloco.
import { spawn, spawnSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const R = path.dirname(fileURLToPath(import.meta.url)), W = process.env.WEASEL || 'C:/Users/brleb/Documents/Projects/Weasel/cli/weasel.js';
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'mapas-'));
const only = process.argv.slice(2), jobs = [];
for (const f of fs.readdirSync(R + '/weasel')) { const n = f.replace('.weasel', '');
  if (n === 'tema' || (only.length && !only.includes(n))) continue;
  const src = fs.readFileSync(`${R}/weasel/${f}`, 'utf8');
  for (const m of src.matchAll(/^layer (\w+)/gm)) jobs.push([n, m[1]]); }
let bad = 0;
const run = ([n, l]) => new Promise(ok => { const p = spawn('node', [W, `${R}/weasel/${n}.weasel`, '--layers', l, '-t', '-o', `${T}/${n}_${l}.png`]);
  let o = ''; p.stdout.on('data', d => o += d); p.stderr.on('data', d => o += d);
  p.on('close', c => { if (c || /erro|aviso/.test(o)) console.log(n, l, c, o.slice(0, 700)); if (c) bad++; else { const q = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', `${T}/${n}_${l}.png`, '-vf', 'scale=iw/4:ih/4:flags=neighbor', '-pix_fmt', 'rgba', `${R}/mapas/${n}_${l}.png`]); if (q.status) { bad++; console.log(String(q.stderr)); } } ok(); }); });
await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) await run(jobs.shift()); }));
console.log(bad ? `${bad} falharam` : 'ok'); process.exit(bad ? 1 : 0);
