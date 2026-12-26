// Compara o ruído do mundo.js com o FastNoiseLite do Godot. Uso: node teste/ruido.cjs <godot.exe>
const { execFileSync } = require('child_process'), M = require('../lib/ilha.js').Ilha;
const t = execFileSync(process.argv[2], ['--headless', '-s', __dirname + '/ruido.gd'], { encoding: 'utf8' }), g = JSON.parse(t.match(/RUIDO(.*)/)[1]);
let pior = 0, i = 0; for (const s of [2, 3, 15, 401]) for (let k = 0; k < 500; k++) pior = Math.max(pior, Math.abs(g[i++] - M.ruido(s, 2.6 / 270, 5, k * 37 % 270, k * 53 % 336)));
console.log(`${i} pontos, maior diferença ${pior.toExponential(2)}`); process.exit(pior < 1e-4 ? 0 : 1);
