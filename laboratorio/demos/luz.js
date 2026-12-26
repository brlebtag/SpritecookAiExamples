// Pixel art com luz 3D: cada sprite tem mapas de normal, altura e fundo.
Lab({ id: 'luz', nome: 'Pixel art com luz 3D', grupo: 'Luz e sombra', w: 480, h: 270, texto: 'Cada pixel guarda para onde aponta e a que altura está; a luz caminha até ele e vê o que tapa.', dica: 'Mouse: tocha · clique: deixa uma luz · WASD: anda',
cria({ g, W, H, arte, tec: T, tecla, mouse }) {
const R2 = Math.SQRT2, tela = Object.assign(document.createElement('canvas'), { width: W, height: H }), L = T.LuzPixel(tela, W, H), tex = L.tex, sprite = L.sprite;
for (const n in arte) if (n.startsWith('luz/')) L.carrega(n.slice(4), arte[n]);
// --- a cena: x, y do pé de cada peça na tela; ox, oy: onde fica o pé dentro da imagem; r: raio que barra o personagem
const PE = { coluna: [16, 84, 15], toco: [16, 40, 15], barril: [14, 34, 13], braseiro: [14, 34, 12], cristal: [18, 42, 14], caixote: [14, 40, 17], pilar: [12, 95, 0], bandeira: [13, 66, 0], chao: [0, 0, 0], parede: [0, 0, 0] };
const CENA = [['chao', 0, 0], ['parede', 0, 0], ['pilar', 60, 100], ['pilar', 240, 100], ['pilar', 420, 100], ['bandeira', 110, 86], ['bandeira', 370, 86],
  ['coluna', 118, 165], ['coluna', 362, 165], ['braseiro', 178, 118], ['braseiro', 302, 118], ['cristal', 240, 187], ['caixote', 28, 142], ['caixote', 48, 168], ['barril', 82, 128], ['barril', 440, 140], ['barril', 456, 162], ['toco', 72, 236], ['toco', 412, 236]];
const FOGOS = [[178, 118], [302, 118]];

const heroi = { x: 240, y: 232, d: 2, f: 0, anda: true, auto: true, a: Math.PI / 2 }, est = { modo: 0, sombra: true, dia: false, sol: .9, tocha: true, soltas: [], t: 0 };
const livreEm = (x, y) => x > 14 && x < W - 14 && y > 112 && y < H - 6 && !CENA.some(([n, px, py]) => { const r = PE[n][2]; if (!r) return false; const cy = n === 'caixote' ? py - 10 : py; return Math.hypot(x - px, (y - cy) * R2) < r + 8; });

function anda(dt) {
  let { x: vx, y: vy } = tecla.eixo();
  const h = heroi;
  if (vx || vy) h.auto = false;
  if (h.auto) { h.a -= dt * .42; const nx = 240 + Math.cos(h.a) * 82, ny = 187 + Math.sin(h.a) * 44; vx = nx - h.x; vy = (ny - h.y) * R2; h.x = nx; h.y = ny; h.anda = true; }
  else { h.anda = !!(vx || vy); if (h.anda) { const k = 52 * dt / Math.hypot(vx, vy), nx = h.x + vx * k, ny = h.y + vy * k / R2; if (livreEm(nx, h.y)) h.x = nx; if (livreEm(h.x, ny)) h.y = ny; } }
  if (vx || vy) h.d = ((Math.round(Math.atan2(vx, vy) / (Math.PI / 4)) % 8) + 8) % 8;
  h.f += dt * (h.anda ? 10 : 5);
}

return {
  passo(dt) { est.t += dt; anda(dt); if (est.dia) est.sol += dt * .25; if (mouse.clicou) { const c = [[2, .5, .9], [.5, 1.9, .7], [.7, .8, 2.4]][est.soltas.length % 3]; est.soltas.push([mouse.x, -mouse.y * R2 - 34, 34, 0, ...c, 150]); if (est.soltas.length > 3) est.soltas = []; } },
  desenha() {
    const t = est.t; L.comeca(); for (const [n, x, y] of CENA) { const [ox, oy] = PE[n], i = tex[n + '_cor']; sprite(n, x - ox, y - oy, 0, 0, i.w, i.h); }
    const B = HEROI, h = heroi, l = h.anda ? Math.floor(h.f) % B.andar : B.andar + Math.floor(h.f) % B.parado, hx = Math.round(h.x), hy = Math.round(h.y);
    sprite('heroi', hx - B.cel / 2, hy - B.pe, h.d * B.cel, l * B.cel, B.cel, B.cel);
    const f = est.dia ? .55 : 1, luzes = [], tr = s => (1 + .09 * Math.sin(t * 11 + s) + .06 * Math.sin(t * 23 + s * 3)) * f;
    FOGOS.forEach(([x, y], i) => { const z = 28, q = Math.floor(t * 11 + i * 3) % B.fogo; sprite('fogo', x - 16, y - 54, q * 32, 0, 32, 40, z, true); luzes.push([x + Math.sin(t * 9 + i) * .8, -y * R2, z + 13, 9, 2.6 * tr(i), 1.15 * tr(i), .34 * f, 190]); });
    luzes.push([240, -187 * R2, 26, 17, .25 * f, .85 * f, 1.35 * f, 130 + 6 * Math.sin(t * 1.7)]);
    const p = B.lanterna[l][h.d]; luzes.push([hx + p[0], -hy * R2 + p[1], p[2], 5, 1.9 * tr(5), 1.25 * tr(5), .55 * f, 125]);
    if (est.tocha) { const mx = mouse.dentro ? mouse.x : 240 + 150 * Math.cos(t * .5), my = mouse.dentro ? mouse.y : 175 + 50 * Math.sin(t * .8); luzes.push([mx, -my * R2 - 34, 34, 0, 2.3 * f, 1.9 * f, 1.4 * f, 210]); }
    L.termina({ luzes: [...luzes, ...est.soltas], modo: est.modo, sombra: est.sombra, sol: est.dia ? [Math.sin(est.sol) * .75, -.55 - .2 * Math.cos(est.sol), .62] : [-.55, -.45, .7], solCor: est.dia ? [2.3, 2.05, 1.6] : [.10, .16, .34], ambiente: est.dia ? [.42, .5, .68] : [.035, .042, .085] });
    g.drawImage(tela, 0, 0);
  },
  escolhas: [['Ver', ['Resultado', 'Cor', 'Normal', 'Altura', 'Fundo', 'Só a luz', 'Comparar'], est, 'modo']], botoes: [['Sombras', est, 'sombra'], ['Dia', est, 'dia'], ['Tocha', est, 'tocha'], ['Andar sozinho', heroi, 'auto']],
}; } });
