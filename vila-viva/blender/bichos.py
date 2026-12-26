"""Folhas 2D do herói (sem lanterna, a 75%) e das galinhas. Usa a cena e o render do luz-pixel/blender/personagem.py.
Uso: blender -b --factory-startup -P vila-viva/blender/bichos.py -- [heroi|galinha]
Colunas: 8 direções (0 = de frente, depois girando para a direita da tela). A luz é assada em 3 tons, com contorno."""
import importlib.util, math, os, sys
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__))
alvo = sys.argv[sys.argv.index('--') + 1:]
sys.argv = ['x', '--', 'nada']
sp = importlib.util.spec_from_file_location('personagem', os.path.join(AQUI, '..', '..', 'luz-pixel', 'blender', 'personagem.py'))
P = importlib.util.module_from_spec(sp); sp.loader.exec_module(P)
from mathutils import Matrix, Vector
P.MAPAS = os.path.join(AQUI, '..', 'png'); T, R, S, K = P.T, P.R, P.S, P.K

def assa(cor, nrm, cel):
    n = nrm[..., :3] * 2 - 1; l = np.array([-.5, -.55, .67]); l /= np.linalg.norm(l); d = (n @ l)[..., None]
    tom = np.where(d > .72, [1.16, 1.13, 1.04], np.where(d > .12, [1, 1, 1], [.68, .66, .8]))
    o = cor.copy(); o[..., :3] = np.clip(cor[..., :3] * tom, 0, 1); a = cor[..., 3] > .5; o[~a] = 0
    v = np.zeros_like(a); v[1:] |= a[:-1]; v[:-1] |= a[1:]; v[:, 1:] |= a[:, :-1]; v[:, :-1] |= a[:, 1:]
    o[v & ~a] = P.cor('2a2438'); return o

def folha(nome, larg, altu, esc, cel):
    cam = P.camera(nome, larg, altu); w, h = round(larg * esc), round(altu * esc)
    P.salva(nome, assa(P.render(cam, 'cor', w, h), P.render(cam, 'nrm', w, h), cel))

def heroi():
    C, n = P.CEL, P.WALK + P.IDLE
    for l in range(n):
        anda = l < P.WALK; f = l / P.WALK if anda else (l - P.WALK) / P.IDLE
        for d in range(8): P.heroi(Matrix.Translation(((d + .5)*C, -(l*C + P.PE)/K, 0)) @ R(45*d, 'Z'), anda, f, False)
    folha('heroi', C*8, C*n, .75, 48)

P.C.update(pena='f4efe4', pena2='c07a48', asa='d8cfc4', asa2='8c4f34', crista='d83a3a', bico='f0a030')
def ave(raiz, pose, marrom):
    """pose: 0 parada, 1 bicando, 2 correndo de asa aberta, 3 passo."""
    col = P.bpy.context.collection; pena, asa = ('pena2', 'asa2') if marrom else ('pena', 'asa')
    def bola(m, r, c):
        o = P.bpy.data.objects.new(c, P.esfera); o.matrix_world = raiz @ m @ S(*r); k = P.cor(P.C[c]); o.color = (*k[:3], 0); col.objects.link(o)
    incl = (0, 34, -8, 4)[pose]; c = T(0, 0, 7.6) @ R(incl, 'X')
    bola(c, (4.3, 5.6, 4.2), pena); bola(c @ T(0, 5.2, 2.6) @ R(-35, 'X'), (2.2, 3.2, 3), pena); bola(c @ T(0, 7, 4.6), (1.5, 1.8, 2.4), asa)
    h = c @ T(0, -4.4, (5.4, 2.6, 4.6, 5)[pose])
    bola(c @ T(0, -3.6, 2.8), (2.6, 2.6, 3.6), pena); bola(h, (2.6, 2.7, 2.6), pena)
    bola(h @ T(0, -3, -.4), (1.1, 1.7, 1), 'bico'); bola(h @ T(0, .2, 2.9), (.9, 2, 1.5), 'crista'); bola(h @ T(0, -2, -2.3), (.9, .9, 1.2), 'crista')
    for x in (-1, 1):
        bola(h @ T(x*2, -1.5, .5), (.75, .75, .85), 'olho')
        if pose == 2: bola(c @ T(x*5.6, .6, 3.6) @ R(-x*48, 'Y'), (4, 3, 1.2), asa)
        else: bola(c @ T(x*3.9, .8, .4), (1.3, 3.7, 2.7), asa)
        dy = {2: x*3.2, 3: x*2.4}.get(pose, 0); z = 1.4 if pose == 2 and x > 0 else 0
        bola(T(x*1.7, dy*.5 + .4, 2.6 + z), (.8, .8, 2.4), 'bico'); bola(T(x*1.7, dy - .8, .7 + z), (1.2, 1.9, .7), 'bico')

def galinha():
    C = 28
    for l in range(8):
        for d in range(8): ave(Matrix.Translation(((d + .5)*C, -(l*C + 21)/K, 0)) @ R(45*d, 'Z'), l % 4, l > 3)
    folha('galinha', C*8, C*8, 1, C)
for a in alvo: globals()[a]()
print('PRONTO', *alvo)
