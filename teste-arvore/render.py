"""Desenha arvore.json no Blender (estilo circuito neon). Uso: python3 render.py"""
import bpy, json, math, os, random
AQUI = os.path.dirname(os.path.abspath(__file__))
dados = json.load(open(os.path.join(AQUI, 'arvore.json')))
nos = {n['id']: n for n in dados['nos']}
LADO = dados['lado']
C = LADO / 2
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
cena = bpy.context.scene

def cor(hexa):
    c = [int(hexa[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
_mats = {}
def mat(hexa):
    if hexa not in _mats:
        m = bpy.data.materials.new(hexa); m.use_nodes = True
        nt = m.node_tree; nt.nodes.clear()
        e = nt.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*cor(hexa), 1)
        o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs['Surface'])
        _mats[hexa] = m
    return _mats[hexa]
def P(x, y, z=0):
    return (x - LADO / 2, LADO / 2 - y, z)
def malha(verts, faces, hexa):
    me = bpy.data.meshes.new('m'); me.from_pydata(verts, [], faces); me.materials.append(mat(hexa))
    cena.collection.objects.link(bpy.data.objects.new('o', me))
def poli(x, y, r, lados, hexa, z, giro=math.pi / 6):
    v = [P(x + r*math.cos(giro + 2*math.pi*i/lados), y + r*math.sin(giro + 2*math.pi*i/lados), z) for i in range(lados)]
    malha(v, [list(range(lados))[::-1]], hexa)
def traco(ax, ay, bx, by, larg, hexa, z):
    dx, dy = bx - ax, by - ay; l = math.hypot(dx, dy) or 1
    nx, ny = -dy / l * larg / 2, dx / l * larg / 2
    malha([P(ax+nx, ay+ny, z), P(bx+nx, by+ny, z), P(bx-nx, by-ny, z), P(ax-nx, ay-ny, z)], [[0, 1, 2, 3]], hexa)
def texto(s, x, y, tam, hexa):
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.size = tam; c.align_x = 'CENTER'; c.align_y = 'CENTER'
    c.materials.append(mat(hexa))
    o = bpy.data.objects.new('t', c); o.location = P(x, y, 6); cena.collection.objects.link(o)

# fundo: grade de circuito e poeira de luz
poli(C, C, LADO, 4, '070818', -10, math.pi / 4)
for k in range(0, LADO + 1, 60):
    traco(k, 0, k, LADO, 1.2, '10122b', -9); traco(0, k, LADO, k, 1.2, '10122b', -9)
for _ in range(1300):
    poli(random.uniform(0, LADO), random.uniform(0, LADO), random.uniform(0.8, 2.4), 6,
         random.choice(['1d6f8f', '7a2a86', '3a3f8f', '8a6a1f']), -8)

def estilo(a, b):
    if 'atributo' not in (a['tipo'], b['tipo']) and 'centro' not in (a['tipo'], b['tipo']) or 'pequena' in (a['tipo'], b['tipo']):
        return 'ff3fd0'
    if a.get('anel') or b.get('anel'):
        return {'i': '21e6ff', 'm': '8b7bff', 'e': '2f9bff'}[a.get('anel') or b.get('anel')]
    return '35d6b5'
for i, j in dados['ligacoes']:
    a, b = nos[i], nos[j]; c = estilo(a, b)
    traco(a['x'], a['y'], b['x'], b['y'], 9, '161a3d', -3)
    traco(a['x'], a['y'], b['x'], b['y'], 3.2, c, -2)

for n in nos.values():
    x, y = n['x'], n['y']
    if n['tipo'] == 'centro':
        for r, c, z in ((66, '21e6ff', 1), (60, '0b0f26', 2), (52, 'ff3fd0', 3), (49, '121638', 4)):
            poli(x, y, r, 6, c, z, math.pi / 2)
        poli(x, y - 13, 13, 32, '6b73b8', 5)
        v = [(x + 27*math.cos(math.radians(g)), y + 27 - 24*math.sin(math.radians(g))) for g in range(0, 181, 12)]
        malha([P(px, py, 5) for px, py in v], [list(range(len(v)))], '6b73b8')
        continue
    borda, r, lados = {'atributo': ('21e6ff', 13, 6), 'pequena': ('ff3fd0', 12, 32), 'maior': ('ffd23f', 24, 8)}[n['tipo']]
    if n.get('anel') == 'm': borda = '8b7bff'
    if n.get('anel') == 'e': borda = '2f9bff'
    if 'atributos' in n and not n.get('anel'): borda = '5dffc8'   # especializados do caminho
    poli(x, y, r + 5, lados, '1b2052', 0)
    poli(x, y, r, lados, borda, 1)
    poli(x, y, r - 3.5, lados, '0b0f26', 2)
    poli(x, y, r * 0.34 if n['tipo'] != 'maior' else 10, lados, borda, 3)

# rótulos (números e letras)
for n in nos.values():
    if not n.get('rotulo'): continue
    x, y = n['x'], n['y']
    if n.get('anel'):
        d = math.hypot(x - C, y - C); ux, uy = (x - C) / d, (y - C) / d
        k = -29 if n['id'] in ('m-H', 'm-T', 'i-L') else 30   # do lado de dentro onde há galho
        texto(n['rotulo'], x + ux * k, y + uy * k, 18, 'aab4e8')
    else:
        d = math.hypot(x - C, y - C); ux, uy = (x - C) / d, (y - C) / d
        texto(n['rotulo'], x - uy * 27, y + ux * 27, 20, 'ffffff')
for i, nome in enumerate(['INT', 'DES + INT', 'DES', 'FOR + DES', 'FOR', 'FOR + INT']):
    a = math.radians(-90 + 60 * i)
    r = C - 48 if i in (0, 3) else C - 28
    x = C + r * math.cos(a); y = C + r * math.sin(a)
    if i in (1, 2): x += 0; y += (-42 if i == 1 else 42)
    if i in (4, 5): y += (42 if i == 4 else -42)
    texto(nome, x, y, 54, '21e6ff')

cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = LADO
co = bpy.data.objects.new('c', cam); co.location = (0, 0, 1000); cena.collection.objects.link(co); cena.camera = co
cam.clip_end = 3000
cena.render.engine = 'CYCLES'; cena.cycles.device = 'CPU'; cena.cycles.samples = 12
cena.cycles.max_bounces = 0; cena.cycles.use_denoising = False
cena.view_settings.view_transform = 'Standard'
cena.render.resolution_x = cena.render.resolution_y = 3600
cena.render.image_settings.file_format = 'PNG'; cena.render.image_settings.color_mode = 'RGB'
cena.render.filepath = os.path.join(AQUI, 'arvore-base.png')
bpy.ops.render.render(write_still=True)

# brilho neon
from PIL import Image, ImageFilter, ImageChops
img = Image.open(cena.render.filepath).convert('RGB')
luz = img.point(lambda v: 0 if v < 90 else v)
for raio, forca in ((7, 0.75), (24, 0.55)):
    img = ImageChops.screen(img, luz.filter(ImageFilter.GaussianBlur(raio)).point(lambda v: int(v * forca)))
img.save(os.path.join(AQUI, 'arvore.png'), optimize=True)
os.remove(cena.render.filepath)
