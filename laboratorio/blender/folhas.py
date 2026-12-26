"""Folhas do laboratório: herói de lado, gosma, pássaro, peixe e os modelos fatiados (sprite stacking).
Uso: blender -b --factory-startup -P laboratorio/blender/folhas.py -- lado gosma bando fatias"""
import importlib.util, math, os, sys
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); alvo = sys.argv[sys.argv.index('--') + 1:]; sys.argv = ['x', '--']
def modulo(n, p):
    s = importlib.util.spec_from_file_location(n, os.path.join(AQUI, p)); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
B = modulo('bichos', 'bichos.py'); P = B.P
import bpy
from mathutils import Matrix, Vector
P.MAPAS = os.path.join(AQUI, '..', 'png'); T, R, S = P.T, P.R, P.S
P.C.update(gosma='58c26a', gosmaE='2f8a5c', gosmaC='c8f4b0', ave='4a5478', aveC='8a94b8', aveE='2c3252', peixe='f08a3a', peixeC='ffd08a', peixeE='b84a2a')

def poe(m, mx, c): o = bpy.data.objects.new(c, m); o.matrix_world = mx; k = P.cor(P.C[c]); o.color = (*k[:3], 0); bpy.context.collection.objects.link(o)
def bola(mx, r, c): poe(P.esfera, mx @ S(*(r if isinstance(r, tuple) else (r,)*3)), c)
def tubo(mx, a, b, r1, r2, c):
    a, b = Vector(a), Vector(b); d = b - a; poe(P.cone(r2 / r1), mx @ Matrix.Translation(a) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ S(r1, r1, d.length), c)
    bola(mx @ Matrix.Translation(a), r1, c); bola(mx @ Matrix.Translation(b), r2, c)
def bloco(mx, t, c): poe(P.cubo, mx @ S(*t), c)

def lado(nome, cw, ch, cols, lins, esc, monta):
    """Câmera de lado (olha para +y). monta(raiz, coluna, linha); o chão fica 4 px acima do pé da célula."""
    for l in range(lins):
        for c in range(cols): monta(T((c + .5) * cw, 0, -(l + 1) * ch + 4 / esc), c, l)
    W, H = cw * cols, ch * lins; cam = bpy.data.cameras.new(nome); cam.type = 'ORTHO'; cam.ortho_scale = max(W, H); cam.clip_end = 9000
    o = bpy.data.objects.new(nome, cam); P.cena.collection.objects.link(o); o.location = (W / 2, -3000, -H / 2); o.rotation_euler = (math.pi / 2, 0, 0)
    bpy.context.view_layer.update(); w, h = round(W * esc), round(H * esc)
    P.salva(nome, B.assa(P.render(o, 'cor', w, h), P.render(o, 'nrm', w, h), 0))
    for o in list(P.cena.collection.objects): bpy.data.objects.remove(o)

BASE = dict(q=23, tr=0, cab=0, cd=0, ce=0, jd=0, je=0, bd=0, be=0, ad=20, ae=20, esp=None, deita=0, dx=0)
def pose(c, l):
    p = dict(BASE); f = c / 8; s, k = math.sin(2*math.pi*f), math.cos(2*math.pi*f)
    if l == 0:
        if c < 4: b = math.sin(math.pi*c/2); p.update(q=23 + .8*b, bd=-6 + 4*b, be=6 - 4*b)
        elif c == 4: p.update(q=25, tr=4, cd=52, jd=70, ce=-22, je=20, bd=120, be=-70)          # pulo
        elif c == 5: p.update(q=25, tr=8, cd=30, jd=30, ce=-26, je=46, bd=100, be=110, ad=30, ae=30)  # queda
        elif c == 6: p.update(q=13, tr=34, cab=-22, cd=78, jd=118, ce=30, je=104, bd=40, be=-20)       # agachado
        else: p.update(q=22, tr=-24, cab=-14, cd=26, jd=8, ce=-12, je=30, bd=70, be=60)              # ferido
    elif l == 1: p.update(q=22.5 + 1.6*abs(k), tr=14, cab=-8, cd=46*s, ce=-46*s, jd=14 + 62*max(0, k), je=14 + 62*max(0, -k), bd=-48*s, be=48*s, ad=62, ae=62)
    elif l == 2 and c < 4: g = (-1)**(c//2); m = c % 2; p.update(q=24 + 2*m, tr=6, cab=-14, cd=60 if g > 0 else 24, jd=82 if g > 0 else 40, ce=24 if g > 0 else 60, je=40 if g > 0 else 82, bd=165 if g < 0 else 105, be=105 if g < 0 else 165, ad=14, ae=14)
    elif l == 2: # ataque: recua, sobe, corta, segue
        a = [(-14, 200, 40, 230), (6, 150, 20, 160), (22, 84, 4, 80), (18, 40, 4, 20)][c-4]
        p.update(tr=a[0], bd=a[1], ad=a[2], esp=a[3], be=-40, cd=30, jd=16, ce=-26, je=14, q=21.5)
    elif c < 6: # morte: cai para trás
        d = [14, 34, 58, 80, 92, 90][c]; p.update(deita=-d, tr=-10 + c*2, cab=-10, cd=30 - c*4, jd=20, ce=-6, je=24 - c*3, bd=80 - c*10, be=60 - c*6, q=23 - (0, 2, 5, 9, 11.5, 12.5)[c], dx=-c*1.2)
    else: p.update(cab=-30 if c == 6 else 14)
    return p
def heroi_lado(raiz, c, l):
    p = pose(c, l); r = raiz @ T(p['dx'], 0, p['q']) @ R(p['deita'], 'Y')           # +x é a frente
    def perna(y, a, j, claro):
        q = r @ T(0, y, 0) @ R(-a, 'Y'); tubo(q, (0, 0, 0), (0, 0, -9), 4.2, 3.6, 'calca'); q = q @ T(0, 0, -9) @ R(j, 'Y')
        tubo(q, (0, 0, 0), (0, 0, -8), 3.7, 3.2, 'bota'); bola(q @ T(2.4, 0, -10), (5, 3.2, 2.7), 'bota')
    def braco(y, a, d, esp):
        q = t @ T(0, y, 17) @ R(-a, 'Y'); tubo(q, (0, 0, 0), (0, 0, -8), 3.1, 2.8, 'tunica'); q = q @ T(0, 0, -8) @ R(-d, 'Y')
        tubo(q, (0, 0, 0), (0, 0, -6), 2.8, 2.6, 'cinto'); bola(q @ T(0, 0, -8.4), 3, 'pele')
        if esp is not None:
            m = Matrix.Translation((q @ T(0, 0, -8.4)).translation) @ R(-esp, 'Y') @ R(180, 'Y'); bloco(m @ T(0, 0, 4), (8, 3, 2.4), 'fivela'); bloco(m @ T(0, 0, 17), (4, 2, 26), 'aco')
    t = r @ R(p['tr'], 'Y'); perna(4, p['ce'], p['je'], 0); braco(8.4, p['be'], p['ae'], None); perna(-4, p['cd'], p['jd'], 1)
    poe(P.cone(.72), t @ T(0, 0, -3) @ S(8.2, 8.8, 23), 'tunica'); poe(P.cone(1), t @ T(0, 0, 3) @ S(8, 8.5, 3), 'cinto'); poe(P.cone(.9), t @ T(0, 0, 19) @ S(6.6, 7, 4.4), 'cachecol')
    a = Vector((-5, -2, 21))
    for i in range(3): b = a + Vector((-4.4, 0, (-.6 if l == 1 else -3) + .9*math.sin(c*1.57 + i))); tubo(t, a, b, 2, 1.7, 'cachecol'); a = b
    h = t @ T(.6, 0, 29) @ R(p['cab'], 'Y'); bola(h, (8.4, 8.4, 8.2), 'pele'); bola(h @ T(7.6, -3.6, -.4), (1, 1.5, 2.1), 'olho')
    bola(h @ T(1.4, 0, 4), (8.4, 8.6, 5.2), 'cabelo'); bola(h @ T(-2.4, 0, 2), (9, 9.6, 9.6), 'capa'); bola(h @ T(-.6, 0, 5), (8.8, 8.9, 7), 'capa'); tubo(h, (-6, 0, 7), (-14, 0, 4), 4.6, 1.2, 'capa')
    braco(-8.4, p['bd'], p['ad'], p['esp'])

def gosma(raiz, c, l):
    if l == 0: k = math.sin(math.pi*c/2) if c < 4 else 0; w, h = (13 - 1.3*k, 11 + 1.6*k) if c < 4 else [(10, 14), (11, 13), (15, 8), (14, 10)][c-4]
    else: w, h = [(11, 14), (14, 9), (16, 6), (17, 4), (18, 3), (18.5, 2.2), (18.5, 2), (18.5, 2)][c]
    base = raiz @ T(0, 0, h*.62); bola(base, (w, w*.8, h*.98), 'gosma'); bola(raiz @ T(0, 0, max(1.4, h*.2)), (w*1.12, w*.85, max(1.6, h*.26)), 'gosmaE')
    if h > 5:
        bola(base @ T(-w*.42, -w*.66, h*.5), (w*.2, 1.5, h*.16), 'gosmaC')
        for x in (.1, .62): (bola(base @ T(w*x, -w*.76, h*.2), (1.5, 1.4, 2.2), 'olho') if not (l == 0 and c == 5) and l == 0 else bloco(base @ T(w*x, -w*.84, h*.1), (3.4, 1.4, 1.2), 'olho'))
    if l == 1 and c > 1:
        for i, x in enumerate((-1.25, 1.3, 1.6)): bola(raiz @ T(w*x*.85, 0, max(1.2, (6 - c*1.2) + i)), 1.9, 'gosma')

def bando(raiz, c, l):
    ave = l < 3; inc = (-15, 0, 15)[l % 3]; m = raiz @ T(0, 0, 6) @ R(inc, 'Y')
    if ave:
        bola(m, (4.6, 1.8, 1.9), 'ave'); bola(m @ T(4, 0, .8), 1.7, 'ave'); bola(m @ T(6, 0, .5), (1.3, .6, .6), 'peixeC'); bola(m @ T(-5, 0, .3), (2.2, 1.2, .7), 'aveE')
        g = (62, 12, -44, 0)[c]; bola(m @ T(0, -1.2, .8) @ R(g, 'X') @ T(-.6, -3.4, 0), (2.4, 4, .9), 'aveC'); bola(m @ T(0, 1.2, .8) @ R(-g, 'X') @ T(-.6, 3.4, 0), (2.4, 4, .9), 'aveE')
    else:
        q = (26, 0, -26, 0)[c]; bola(m, (4.4, 1.4, 2.4), 'peixe'); bola(m @ T(.4, -.8, -.9), (3, 1, 1.2), 'peixeC'); bola(m @ T(3.1, -1.3, .5), .7, 'olho')
        t = m @ T(-4, 0, 0) @ R(q, 'Z'); [bola(t @ T(-1.8, 0, s*1.2) @ R(s*30, 'Y'), (2, .6, 1), 'peixeE') for s in (-1, 1)]; bola(m @ T(0, 0, 2.4), (1.7, .5, 1), 'peixeE')

def fatias():
    """Cada modelo é feito de sólidos convexos do Blender; cada voxel dentro de um sólido vira um pixel da fatia."""
    def modelo(nome, w, h, n, pecas):
        v = np.zeros((n, h, w, 4), np.float32); z, y, x = np.mgrid[:n, :h, :w]; p = np.stack([x + .5 - w/2, y + .5 - h/2, z + .5], -1)
        for tipo, pos, tam, c, *g in pecas:
            me = {'c': P.cubo, 'e': P.esfera, 'z': P.cone(1)}[tipo]; m = T(*pos) @ (R(g[0], g[1]) if g else Matrix()) @ S(*tam); i = np.array(m.inverted()); q = p @ i[:3, :3].T + i[:3, 3]
            d = np.ones(q.shape[:3], bool)
            for f in me.polygons: d &= q @ np.array(f.normal) <= f.normal.dot(f.center) + 1e-5
            v[d] = P.cor(c)
        a = v[..., 3] > 0; e = np.pad(a, ((0,)*2, (1, 1), (1, 1))); borda = a & ~(e[:, 2:, 1:-1] & e[:, :-2, 1:-1] & e[:, 1:-1, 2:] & e[:, 1:-1, :-2])
        v[borda, :3] *= .74; v[:max(1, n//6), ..., :3] *= .8
        P.salva('fatias_' + nome, np.concatenate(list(v), 1)); print('fatias', nome, w, h, n)
    ver, vid, pre, cin, ama = 'd8483c', '8fd0e8', '2a2834', '8a90a4', 'ffd860'
    modelo('carro', 24, 43, 15, [('z', (x*8.5, y, 3), (4, 4, 5), pre, 90, 'Y') for x in (-1,) for y in ()] + [('c', (x*9, y*13, 3), (4, 9, 6), pre) for x in (-1, 1) for y in (-1, 1)] + [
        ('c', (0, 0, 5), (20, 41, 6), ver), ('c', (0, 0, 5), (22, 34, 4), ver), ('c', (0, -3, 10), (18, 22, 5), vid), ('c', (0, -3, 10), (14, 23, 5), vid), ('c', (0, -3, 13), (17, 18, 3), ver), ('c', (0, 20, 5.5), (18, 2, 3), cin),
        ('c', (-7, 20.5, 7), (4, 2, 2), ama), ('c', (7, 20.5, 7), (4, 2, 2), ama), ('c', (-7, -20.5, 7), (4, 2, 2), '8a1c28'), ('c', (7, -20.5, 7), (4, 2, 2), '8a1c28'), ('c', (0, 0, 8), (4, 41, 1.2), 'f4efe4'), ('c', (0, -3, 14.4), (4, 18, 1.2), 'f4efe4')])
    modelo('nave', 40, 40, 13, [('c', (0, 4, 4), (36, 9, 2), '4a5a8a'), ('c', (0, 10, 4), (24, 9, 2.4), '6a7cb0'), ('c', (-17, 0, 5), (3, 16, 3), ver), ('c', (17, 0, 5), (3, 16, 3), ver), ('e', (0, 0, 5), (6.5, 19, 5), 'dfe4f0'), ('c', (0, 13, 5), (12, 9, 6), cin),
        ('e', (0, -5, 8), (4, 7, 4), vid), ('c', (-4, 18, 5), (4, 3, 4), ama), ('c', (4, 18, 5), (4, 3, 4), ama), ('c', (0, 12, 10), (2, 10, 6), ver)])
    tel = 'c9524a'; modelo('casa', 34, 40, 28, [('c', (0, 0, 7), (28, 34, 15), 'f0e2c0'), ('c', (0, 0, 1.5), (30, 36, 3), '9a94a4'), ('c', (0, 17, 6), (7, 2, 11), '6e4632')] + [('c', (x*14, y*9, 9), (2, 6, 5), 'ffd878') for x in (-1, 1) for y in (-1, 1)] +
        [('c', (0, 0, 14.5 + i), (34 - 2.8*i, 40, 1.1), tel if i % 3 else '8f3648') for i in range(12)] + [('c', (8, -10, 21), (5, 5, 13), '6c667c')])
    modelo('arvore', 30, 30, 36, [('z', (0, 0, 0), (2.6, 2.6, 14), '7a5034'), ('e', (0, 0, 18), (13, 13, 7), '2f6b46'), ('e', (-2, 1, 24), (11, 11, 7), '4f9a48'), ('e', (1, -1, 30), (7.5, 7.5, 5), '83c85a')])
    modelo('heli', 40, 46, 16, [('c', (x*7, 0, .5), (2, 26, 1), pre) for x in (-1, 1)] + [('c', (x*6, y*7, 2.5), (1.4, 2, 4), cin) for x in (-1, 1) for y in (-1, 1)] + [('e', (0, -5, 8.5), (8, 13, 6), 'e8a03a'), ('e', (0, -11, 8.5), (6.6, 7.5, 5), vid), ('c', (0, 13, 9.5), (3, 20, 3), 'c07a28'), ('c', (0, 21, 11), (2, 4, 8), ver), ('z', (0, -4, 12), (1.6, 1.6, 4), cin)])
    modelo('helice', 40, 40, 2, [('c', (0, 0, 1), (39, 3, 1.4), 'c8ccd8'), ('c', (0, 0, 1), (3, 39, 1.4), 'c8ccd8')])
if 'lado' in alvo: lado('heroi_lado', 96, 80, 8, 4, .5, heroi_lado)
if 'gosma' in alvo: lado('gosma', 48, 40, 8, 2, 1, gosma)
if 'bando' in alvo: lado('bando', 20, 16, 4, 6, 1, bando)
if 'fatias' in alvo: fatias()
print('PRONTO', *alvo)
