// Weasel -> png/, depois junta tudo em arte.js e demo.html (arquivo único). --so-juntar pula o Weasel.
import { execFile } from 'node:child_process'; import { promisify } from 'node:util'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const R = path.dirname(fileURLToPath(import.meta.url)), W = process.env.WEASEL || 'C:/Users/brleb/Documents/Projects/Weasel/cli/weasel.js', roda = promisify(execFile);
const jobs = fs.readdirSync(R + '/sprites').map(f => f.slice(0, -7)).filter(n => !['tema', 'lampiao', 'casa'].includes(n)).map(n => [n, n, []]);
for (let p = -3; p <= 2; p++) jobs.push(['lampiao', 'lampiao_' + p, ['--set', 'pose=' + p]]);
jobs.push(['casa', 'casa', []], ['casa', 'casa_azul', ['--variant', 'azul']]);
if (!process.argv.includes('--so-juntar')) await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) { const [f, o, x] = jobs.shift();
  try { const r = await roda('node', [W, `${R}/sprites/${f}.weasel`, ...x, '-t', '-s', '0.25', '-o', `${R}/png/${o}.png`]); if (/erro|aviso/.test(r.stdout + r.stderr)) console.log(o, r.stdout + r.stderr); } catch (e) { console.log(o, e.stdout, e.stderr); process.exitCode = 1; } } }));
const arte = {}; for (const f of fs.readdirSync(R + '/png')) arte[f.slice(0, -4)] = 'data:image/png;base64,' + fs.readFileSync(`${R}/png/${f}`, 'base64');
fs.writeFileSync(R + '/arte.js', 'window.ARTE=' + JSON.stringify(arte) + ';\n');
if (fs.existsSync(R + '/index.html')) fs.writeFileSync(R + '/demo.html', fs.readFileSync(R + '/index.html', 'utf8').replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>${fs.readFileSync(`${R}/${f}`, 'utf8')}</script>`));
console.log(Object.keys(arte).length, 'imagens');
