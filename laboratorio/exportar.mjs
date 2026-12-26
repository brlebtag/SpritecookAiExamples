// Weasel -> png/, depois junta biblioteca, arte e demonstrações em demo.html (um arquivo só).
// Uso: node exportar.mjs [--so-juntar] [vila luz ilha pecas camadas]
import { execFile } from 'node:child_process'; import { promisify } from 'node:util'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const R = path.dirname(fileURLToPath(import.meta.url)), W = process.env.WEASEL || 'C:/Users/brleb/Documents/Projects/Weasel/cli/weasel.js', roda = promisify(execFile);
const args = process.argv.slice(2), so = args.includes('--so-juntar'), quer = args.filter(a => a[0] !== '-'), usa = n => !quer.length || quer.includes(n), jobs = [];
const pasta = p => fs.readdirSync(`${R}/sprites/${p}`).filter(f => f !== 'tema.weasel').map(f => f.slice(0, -7));
const um = (f, o, ...x) => jobs.push(['node', [W, `${R}/sprites/${f}.weasel`, ...x, '-t', '-s', '0.25', '-o', `${R}/png/${o}.png`]]);
if (!so) {
  for (const n of ['pecas', 'camadas']) if (usa(n)) um(n, n);
  if (usa('ilha')) for (const n of pasta('ilha')) for (let v = 0; v < 4; v++) um('ilha/' + n, `ilha/${n}_${v}`, '--set', 'v=' + v);
  if (usa('vila')) for (const n of pasta('vila')) if (n === 'lampiao') for (let p = -3; p <= 2; p++) um('vila/lampiao', 'vila/lampiao_' + p, '--set', 'pose=' + p); else { um('vila/' + n, 'vila/' + n); if (n === 'casa') um('vila/casa', 'vila/casa_azul', '--variant', 'azul'); }
  // luz: cada camada é um mapa (cor, normal, altura...). Sai a 4x e o ffmpeg pega 1 ponto de cada 4: o "art pixel" reduziria os degradês das alturas.
  if (usa('luz')) { const T = fs.mkdtempSync(path.join(os.tmpdir(), 'mapas-'));
    for (const n of pasta('luz')) for (const m of fs.readFileSync(`${R}/sprites/luz/${n}.weasel`, 'utf8').matchAll(/^layer (\w+)/gm)) { const t = `${T}/${n}_${m[1]}.png`; jobs.push(['node', [W, `${R}/sprites/luz/${n}.weasel`, '--layers', m[1], '-t', '-o', t], ['ffmpeg', ['-v', 'error', '-y', '-i', t, '-vf', 'scale=iw/4:ih/4:flags=neighbor', '-pix_fmt', 'rgba', `${R}/png/luz/${n}_${m[1]}.png`]]]); } }
  await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) { const [c, a, dep] = jobs.shift(); try { const r = await roda(c, a); if (/erro|aviso/.test(r.stdout + r.stderr)) console.log(r.stdout + r.stderr); if (dep) await roda(...dep); } catch (e) { console.log(a[1], e.stdout, e.stderr); process.exitCode = 1; } } }));
}
const arte = {}, le = (p, pre) => { for (const f of fs.readdirSync(p, { withFileTypes: true })) if (f.isDirectory()) le(`${p}/${f.name}`, f.name + '/'); else if (f.name.endsWith('.png')) arte[pre + f.name.slice(0, -4)] = 'data:image/png;base64,' + fs.readFileSync(`${p}/${f.name}`, 'base64'); };
le(R + '/png', ''); const js = p => fs.readdirSync(`${R}/${p}`).filter(f => f.endsWith('.js')).sort((a, b) => (b === 'base.js') - (a === 'base.js') || (a < b ? -1 : 1)).map(f => `<script>\n// ${p}/${f}\n${fs.readFileSync(`${R}/${p}/${f}`, 'utf8')}</script>`).join('\n');
if (fs.existsSync(R + '/index.html')) fs.writeFileSync(R + '/demo.html', fs.readFileSync(R + '/index.html', 'utf8').replace('<!--ARTE-->', () => `<script>window.ARTE=${JSON.stringify(arte)};window.HEROI=${fs.readFileSync(R + '/png/luz/heroi.json', 'utf8')};</script>`).replace('<!--LIB-->', () => js('lib')).replace('<!--DEMOS-->', () => js('demos')));
console.log(Object.keys(arte).length, 'imagens');
