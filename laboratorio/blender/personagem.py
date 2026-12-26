"""Monta o personagem em 3D, anima e gera as folhas 2D (cor, normal, altura, fundo, luz).
Uso: blender -b --factory-startup -P blender/personagem.py [-- heroi | -- fogo]
Uma única cena tem todas as poses: 8 direções (colunas) x 14 quadros (linhas: 0-7 andar, 8-13 parado).
Cada mapa é um render só. 1 unidade = 1 px na horizontal; câmera ortográfica a 45 graus.
"""
import bpy, json, math, os, sys, tempfile
import numpy as np
from mathutils import Matrix, Vector

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAPAS = os.path.join(RAIZ, 'png', 'luz')
CEL, DIRS, WALK, IDLE, FOGO = 64, 8, 8, 6, 8
PE = 48                       # linha do chão dentro da célula
K = math.sqrt(0.5)
LINHAS = WALK + IDLE
C = dict(pele='e0a070', cabelo='4a2a20', capa='2f6b62', capaE='1f4a48', tunica='c9b48a', cinto='5a3320', fivela='e8b84a',
         calca='4a4460', bota='6a4028', cachecol='c8382e', aco='b8c4d4', metal='6a5a3a', olho='1a1420', chama='ffe09a')

def cor(h): return tuple(int(h[i:i+2], 16) / 255 for i in (0, 2, 4)) + (1,)

bpy.ops.wm.read_factory_settings(use_empty=True)
cena = bpy.context.scene

# --- material: emissão pura; a entrada muda a cada mapa
mat = bpy.data.materials.new('mapa'); mat.use_nodes = True
nt = mat.node_tree; nt.nodes.clear(); N, L = nt.nodes.new, nt.links.new
saida, emi = N('ShaderNodeOutputMaterial'), N('ShaderNodeEmission'); L(emi.outputs[0], saida.inputs[0])
info, geo = N('ShaderNodeObjectInfo'), N('ShaderNodeNewGeometry')
nrm = N('ShaderNodeVectorMath'); nrm.operation = 'MULTIPLY_ADD'
nrm.inputs[1].default_value = nrm.inputs[2].default_value = (.5, .5, .5); L(geo.outputs['Normal'], nrm.inputs[0])
sep, alt = N('ShaderNodeSeparateXYZ'), N('ShaderNodeMath')
L(geo.outputs['Position'], sep.inputs[0]); alt.operation = 'MULTIPLY'; alt.inputs[1].default_value = 2 / 255
L(sep.outputs[2], alt.inputs[0])
luz = N('ShaderNodeMath'); luz.operation = 'GREATER_THAN'; luz.inputs[1].default_value = .5; L(info.outputs['Alpha'], luz.inputs[0])
# a chama: cor pelo ângulo com a câmera (meio claro, borda vermelha)
peso, rampa = N('ShaderNodeLayerWeight'), N('ShaderNodeValToRGB'); peso.inputs[0].default_value = .5
L(peso.outputs['Facing'], rampa.inputs[0]); rampa.color_ramp.interpolation = 'CONSTANT'
e = rampa.color_ramp.elements; e[0].color = cor('fff6c8'); e[1].position = .8; e[1].color = cor('d8401a')
for p, c in ((.22, 'ffd34a'), (.48, 'ff8a22')): x = e.new(p); x.color = cor(c)
MAPA = {'cor': info.outputs['Color'], 'nrm': nrm.outputs[0], 'alt': alt.outputs[0], 'luz': luz.outputs[0], 'fogo': rampa.outputs[0]}

# --- malhas de base, compartilhadas
def malha(nome, f):
    f(); m = bpy.context.object.data; m.name = nome; m.materials.append(mat)
    o = bpy.context.object; bpy.data.objects.remove(o); return m
esfera = malha('esfera', lambda: bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=1))
cubo = malha('cubo', lambda: bpy.ops.mesh.primitive_cube_add(size=1))
esfera.shade_smooth()
_cones = {}
def cone(r):  # base raio 1 em z=0, topo raio r em z=1
    r = round(r, 2)
    if r not in _cones:
        _cones[r] = malha(f'cone{r}', lambda: bpy.ops.mesh.primitive_cone_add(vertices=20, radius1=1, radius2=r, depth=1, location=(0, 0, 0)))
        _cones[r].transform(Matrix.Translation((0, 0, .5))); _cones[r].shade_smooth()
    return _cones[r]

def T(x, y, z): return Matrix.Translation((x, y, z))
def R(g, eixo): return Matrix.Rotation(math.radians(g), 4, eixo)
def S(x, y, z): return Matrix.Diagonal((x, y, z, 1))

def heroi(raiz, anda, f, lanterna=True):
    """Olha para -y. f: fase de 0 a 1. Devolve a posição da lanterna no mundo (ou None, com as mãos livres)."""
    s, c = math.sin(2*math.pi*f), math.cos(2*math.pi*f)
    s2 = math.sin(4*math.pi*f)
    col = bpy.context.collection
    def põe(m, mx, cr, brilho=0):
        o = bpy.data.objects.new(cr, m); o.matrix_world = raiz @ mx
        k = cor(C[cr]); o.color = (k[0], k[1], k[2], brilho); col.objects.link(o)
    def bola(mx, r, cr, b=0): põe(esfera, mx @ S(*(r if isinstance(r, tuple) else (r,)*3)), cr, b)
    def tubo(mx, a, b, r1, r2, cr):
        a, b = Vector(a), Vector(b); d = b - a
        m = mx @ Matrix.Translation(a) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
        põe(cone(r2 / r1), m @ S(r1, r1, d.length), cr); bola(mx @ Matrix.Translation(a), r1, cr); bola(mx @ Matrix.Translation(b), r2, cr)
    def bloco(mx, t, cr): põe(cubo, mx @ S(*t), cr)

    quique = abs(c) * 2.0 - .4 if anda else .7 * s
    corpo = T(0, 0, quique) @ R(5 if anda else 0, 'X') @ R(6 * s if anda else 0, 'Z')
    # pernas: coxa e canela
    for lado in (-1, 1):
        g = 34 * s * lado if anda else 0
        dobra = max(0, -c * lado) * 48 + 6 if anda else 0
        q = T(4.2 * lado, 0, 19 + (quique if anda else quique * .2)) @ R(-g, 'X')
        tubo(q, (0, 0, 0), (0, 0, -8), 4, 3.4, 'calca')
        j = q @ T(0, 0, -8) @ R(-dobra, 'X')
        tubo(j, (0, 0, 0), (0, 0, -7), 3.6, 3.4, 'bota'); bola(j @ T(0, -2, -8.4), (3.5, 5.2, 2.6), 'bota')
    # tronco
    põe(cone(.66), corpo @ T(0, 0, 14) @ S(9.6, 7.6, 21), 'tunica')
    põe(cone(1), corpo @ T(0, 0, 21.5) @ S(8.9, 7.1, 2.8), 'cinto'); bloco(corpo @ T(0, -7.2, 23), (3.4, 1.6, 3.2), 'fivela')
    bola(corpo @ T(0, 0, 34), (7.6, 6, 4), 'capa')
    # capa: gomos que ondulam
    for i in range(-3, 4):
        o1 = math.sin(2*math.pi*(f*(2 if anda else 1)) + i * .9) * (1.6 if anda else .7)
        abre = 8 if anda else 2.5
        a, b, d = (i*1.9, 4.6 - abs(i)*.5, 35), (i*2.7, 7.6 + abre*.4 - abs(i)*.5, 22), (i*3.4 + o1*.4, 8.5 + abre + o1 - abs(i)*.6, 9 + (2 if anda else 0))
        tubo(corpo, a, b, 2.3, 2.6, 'capa'); tubo(corpo, b, d, 2.6, 2.6, 'capa' if i % 2 else 'capaE')
    # cachecol e a ponta solta
    põe(cone(.9), corpo @ T(0, 0, 35.2) @ S(6.4, 5.6, 4), 'cachecol')
    p = Vector((3.5, 5, 37))
    for i in range(4):
        n = p + Vector((1 + .8*math.sin(2*math.pi*(f - i*.17)), (3.6 if anda else 1.6), -1.2 + 1.5*math.sin(2*math.pi*(f - i*.2)) - (0 if anda else 1.5)))
        tubo(corpo, p, n, 1.9, 1.7, 'cachecol'); p = n
    # espada nas costas
    e = corpo @ T(-1, 9.5, 29) @ R(38, 'Y')
    bloco(e @ T(0, 0, -5), (3.4, 2, 24), 'cinto'); bloco(e @ T(0, 0, 8), (10, 2.6, 2), 'fivela')
    tubo(e, (0, 0, 9), (0, 0, 15), 1.3, 1.3, 'bota'); bola(e @ T(0, 0, 16.4), 2, 'aco')
    # cabeça com capuz
    h = corpo @ T(0, -.6, 45) @ R(-26 + (2*s2 if anda else 1.5*s), 'X')
    bola(h, (8.4, 8, 8.2), 'pele')
    for x in (-3.2, 3.2): bola(h @ T(x, -7.3, -.6), (1.15, 1, 1.9), 'olho')
    bola(h @ T(0, -.2, 3.6), (8.6, 8.2, 5.4), 'cabelo')
    for x, z in ((-6, 2.6), (-2.4, 4.4), (2, 4.2), (6.2, 2)): bola(h @ T(x, -6 + abs(x)*.35, z), (2.4, 1.8, 2.4), 'cabelo')
    bola(h @ T(0, .8, 4.2), (9, 7.9, 7.4), 'capa'); bola(h @ T(0, 2.6, 2), (10, 9.4, 9.8), 'capa'); tubo(h, (0, 6, 7), (0, 13, 5), 5, 1.2, 'capa')
    # braço esquerdo balança; o direito ergue a lanterna
    o = corpo @ T(8.4, 0, 33) @ R(-28*s if anda else -4, 'X') @ R(-10, 'Y')
    tubo(o, (0, 0, 0), (0, 0, -8), 3.1, 2.7, 'tunica'); o = o @ T(0, 0, -8) @ R(-22, 'X')
    tubo(o, (0, 0, 0), (0, 0, -5.5), 2.7, 2.5, 'cinto'); bola(o @ T(0, 0, -7.6), 2.7, 'pele')
    b = corpo @ T(-8.4, 0, 33) @ (R(18, 'Y') @ R(-58 + 5*s, 'X') if lanterna else R(28*s if anda else -4, 'X') @ R(10, 'Y'))
    tubo(b, (0, 0, 0), (0, 0, -8), 3.1, 2.7, 'tunica'); b = b @ T(0, 0, -8) @ R(-34 if lanterna else -22, 'X')
    tubo(b, (0, 0, 0), (0, 0, -6), 2.7, 2.5, 'cinto'); bola(b @ T(0, 0, -8), 2.7, 'pele')
    if not lanterna: return None
    mao = (b @ T(0, 0, -8)).translation
    l = Matrix.Translation(mao) @ R((9 if anda else 4) * math.sin(2*math.pi*f - .8), 'X')
    tubo(l, (0, 0, 0), (0, 0, -3), .7, .7, 'metal')
    põe(cone(.4), l @ T(0, 0, -5.6) @ S(3.4, 3.4, 2.8), 'metal')
    bola(l @ T(0, 0, -8), (2.9, 2.9, 3), 'chama', 1); põe(cone(1), l @ T(0, 0, -12.4) @ S(3.2, 3.2, 1.8), 'metal')
    return (raiz @ l @ T(0, 0, -8)).translation

def chama(raiz, f):
    """Uma gota que sobe e se torce, com línguas soltas."""
    for n in range(4):
        vs, fs = [], []; NA, NZ = 16, 14
        fase = 2*math.pi*f + n*1.9; alto = (25, 17, 15, 13)[n] * (1 + .14*math.sin(fase)); raio = (6.5, 4, 3.8, 3.4)[n]
        ang = n * 2.1; bx, by = (0, 0) if n == 0 else (4*math.cos(ang), 3*math.sin(ang))
        for i in range(NZ + 1):
            t = i / NZ; r = raio * (math.sin(math.pi * min(1, t*1.25 + .18)**.75) if t < .66 else 0)
            r = raio * (1 - t)**.8 * (0.55 + 1.5*t) * 1.25
            dx = bx*(1 - t*.5) + 3.2*t*math.sin(fase - t*5); dy = by*(1 - t*.5) + 2*t*math.cos(fase - t*4)
            for j in range(NA):
                a = 2*math.pi*j/NA; vs.append((dx + r*math.cos(a), dy + r*math.sin(a), t*alto))
        for i in range(NZ):
            for j in range(NA):
                j2 = (j+1) % NA; fs.append((i*NA+j, i*NA+j2, (i+1)*NA+j2, (i+1)*NA+j))
        m = bpy.data.meshes.new('chama'); m.from_pydata(vs, [], fs); m.materials.append(mat); m.shade_smooth()
        o = bpy.data.objects.new('chama', m); o.matrix_world = raiz; bpy.context.collection.objects.link(o)

# --- câmera e render
def camera(nome, larg, altu, frente=True):
    cam = bpy.data.cameras.new(nome); cam.type = 'ORTHO'; cam.ortho_scale = max(larg, altu); cam.clip_end = 9000
    o = bpy.data.objects.new(nome, cam); cena.collection.objects.link(o)
    centro = Vector((larg/2, -altu/2/K, 0)); d = Vector((0, -K, K)) * (1 if frente else -1) * 3000
    o.location = centro + d; z = d.normalized(); y = Vector((0, K, K)); x = y.cross(z)
    o.matrix_world = Matrix.Translation(centro + d) @ Matrix((x, y, z)).transposed().to_4x4(); return o

cena.render.engine = 'CYCLES'; cy = cena.cycles; cy.device = 'CPU'; cy.samples = 1
cy.use_adaptive_sampling = cy.use_denoising = False; cy.pixel_filter_type = 'BOX'; cy.max_bounces = 0
cena.render.filter_size = .01; cy.filter_width = .01
cena.render.use_persistent_data = True; cena.render.film_transparent = True; cena.render.dither_intensity = 0
cena.view_settings.view_transform = 'Raw'
im = cena.render.image_settings; im.file_format = 'PNG'; im.color_mode = 'RGBA'; im.color_depth = '8'
cena.render.resolution_percentage = 100
TMP = tempfile.mkdtemp()

def render(cam, mapa, larg, altu):
    L(MAPA[mapa], emi.inputs[0]); cena.camera = cam
    cena.render.resolution_x, cena.render.resolution_y = larg, altu
    p = cena.render.filepath = os.path.join(TMP, f'{cam.name}_{mapa}.png'); bpy.ops.render.render(write_still=True)
    i = bpy.data.images.load(p); i.colorspace_settings.name = 'Non-Color'
    a = np.array(i.pixels[:], np.float32).reshape(altu, larg, 4)[::-1]; bpy.data.images.remove(i); return a

def salva(nome, a):
    h, w = a.shape[:2]; i = bpy.data.images.new(nome, w, h, alpha=True); i.colorspace_settings.name = 'Non-Color'
    i.alpha_mode = 'STRAIGHT'; i.pixels = a[::-1].ravel(); i.filepath_raw = os.path.join(MAPAS, nome + '.png'); i.file_format = 'PNG'; i.save()

def fundo(alt, tras):
    f = alt.copy(); f[..., :3] = np.clip(alt[..., :3] - tras[:, ::-1, :3], 0, 1); return f

def faz_heroi():
    larg, altu = CEL*DIRS, CEL*LINHAS
    lanterna = []
    for l in range(LINHAS):
        linha = []
        anda = l < WALK; f = l / WALK if anda else (l - WALK) / IDLE
        for d in range(DIRS):
            pe = Vector(((d + .5)*CEL, -(l*CEL + PE)/K, 0))
            p = heroi(Matrix.Translation(pe) @ R(45*d, 'Z'), anda, f) - pe
            linha.append([round(v, 2) for v in p])
        lanterna.append(linha)
    fr, tr = camera('frente', larg, altu), camera('tras', larg, altu, False)
    a = {m: render(fr, m, larg, altu) for m in ('cor', 'nrm', 'alt', 'luz')}
    a['fun'] = fundo(a['alt'], render(tr, 'alt', larg, altu))
    for m, v in a.items(): salva('heroi_' + m, v)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(RAIZ, 'blender', 'personagem.blend'))
    json.dump(dict(cel=CEL, pe=PE, andar=WALK, parado=IDLE, fogo=FOGO, lanterna=lanterna), open(os.path.join(MAPAS, 'heroi.json'), 'w'))

def faz_fogo():
    W2, H2 = 32*FOGO, 40
    for i in range(FOGO): chama(Matrix.Translation(((i + .5)*32, -34/K, 0)), i / FOGO)
    fr = camera('fogo', W2, H2)
    salva('fogo_cor', render(fr, 'fogo', W2, H2)); salva('fogo_alt', render(fr, 'alt', W2, H2))

alvo = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['heroi', 'fogo']
if 'heroi' in alvo: faz_heroi()
if 'fogo' in alvo: faz_fogo()
print('PRONTO', *alvo)
