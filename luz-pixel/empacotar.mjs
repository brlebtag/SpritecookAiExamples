// Junta os PNG de mapas/ em web/mapas.js (base64), para o index.html abrir com dois cliques, sem servidor.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const R = path.dirname(fileURLToPath(import.meta.url)), o = {};
for (const f of fs.readdirSync(R + '/mapas')) if (f.endsWith('.png')) o[f.slice(0, -4)] = 'data:image/png;base64,' + fs.readFileSync(`${R}/mapas/${f}`, 'base64');
const s = `window.MAPAS=${JSON.stringify(o)};\nwindow.HEROI=${fs.readFileSync(R + '/mapas/heroi.json', 'utf8')};\n`;
fs.writeFileSync(R + '/web/mapas.js', s); console.log(Object.keys(o).length, 'mapas,', (s.length / 1024).toFixed(0), 'KB');
// demo.html: tudo num arquivo só
const pega = f => fs.readFileSync(`${R}/${f}`, 'utf8');
fs.writeFileSync(R + '/demo.html', pega('index.html').replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>${pega(f)}</script>`)); console.log('demo.html');
