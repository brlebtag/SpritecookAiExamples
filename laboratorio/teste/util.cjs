const fs = require('fs'), path = require('path'), L = path.join(__dirname, '..', 'lib');
for (const f of ['base.js', ...fs.readdirSync(L).filter(f => f !== 'base.js' && f.endsWith('.js'))]) require(path.join(L, f));
let ruins = 0, n = 0;
exports.T = globalThis.Tec;
exports.ok = (nome, v, extra = '') => { n++; if (!v) ruins++; console.log((v ? 'ok    ' : 'FALHA ') + nome + (extra !== '' ? '  [' + extra + ']' : '')); };
exports.perto = (nome, v, alvo, tol) => exports.ok(nome, Math.abs(v - alvo) <= tol, (+v).toFixed(3) + ' / ' + alvo);
exports.fim = () => { console.log(`${n - ruins}/${n}`); process.exitCode = ruins ? 1 : 0; };
