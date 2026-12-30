"""Gera arvore.json: nós, endereços, atributos e ligações. Coordenadas em pixels (y para baixo)."""
import json, math, os

CX, CY = 900, 900
R = [0, 92, 178, 265, 350, 434, 520, 610, 700, 792]   # distância do centro por nível
DIRS = [('INT', {'int': 5}), ('DES+INT', {'des': 2, 'int': 2}), ('DES', {'des': 5}),
        ('FOR+DES', {'for': 2, 'des': 2}), ('FOR', {'for': 5}), ('FOR+INT', {'for': 2, 'int': 2})]
ESCOLHA = [{'for': 5}, {'des': 5}, {'int': 5}, {'for': 2, 'des': 2, 'int': 2}]

nodes, edges = {}, []
def add(i, x, y, tipo, rotulo='', **extra):
    nodes[i] = dict(id=i, x=round(x, 1), y=round(y, 1), tipo=tipo, rotulo=rotulo, **extra)
    return i
def link(*ids):
    for a, b in zip(ids, ids[1:]):
        edges.append([a, b])
def polar(d, r):
    a = math.radians(-90 + 60 * d)
    return CX + r * math.cos(a), CY + r * math.sin(a)

add('centro', CX, CY, 'centro')
# 6 caminhos retos, níveis 1 a 9
for d, (nome, fixo) in enumerate(DIRS):
    anterior = 'centro'
    for n in range(1, 10):
        extra = {'escolha': ESCOLHA} if n <= 6 else {'atributos': fixo}
        atual = add(f'c{d}-{n}', *polar(d, R[n]), 'atributo', str(n), caminho=nome, **extra)
        link(anterior, atual)
        anterior = atual

def letra(i):
    abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    return abc[i] if i < 26 else 'A' + abc[i - 26]

# 3 anéis: (prefixo, nível dos cantos, pontos por lado)
for anel, nivel, qtd in (('i', 3, 3), ('m', 6, 5), ('e', 9, 7)):
    k = 0
    for d in range(6):
        p, q = polar(d, R[nivel]), polar((d + 1) % 6, R[nivel])
        anterior = f'c{d}-{nivel}'
        for j in range(qtd):
            t = (j + 1) / (qtd + 1)
            if anel == 'e':
                # metade para cada lado; o ponto do meio pende para o híbrido (índice ímpar)
                puro, hib = (d, (d + 1) % 6) if d % 2 == 0 else ((d + 1) % 6, d)
                perto_do_puro = (j < 3) if puro == d else (j > 3)
                extra = {'atributos': DIRS[puro if perto_do_puro else hib][1]}
            else:
                extra = {'escolha': ESCOLHA}
            atual = add(f'{anel}-{letra(k)}', p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t,
                        'atributo', letra(k), anel=anel, **extra)
            link(anterior, atual)
            anterior, k = atual, k + 1
        link(anterior, f'c{(d + 1) % 6}-{nivel}')

# Galhos (desenhados a partir da imagem-base). 'p' = passiva pequena, 'M' = passiva maior.
g = [0]
def galho(origem, *pontos):
    anterior = origem
    for x, y, t in pontos:
        g[0] += 1
        atual = add(f'g{g[0]}', x, y, 'maior' if t == 'M' else 'pequena')
        link(anterior, atual)
        anterior = atual
    return anterior
p, M = 'p', 'M'
# externo D: três braços
h = galho('e-D', (1242, 252, p), (1242, 196, p))
galho(h, (1185, 174, p), (1130, 141, p), (1075, 108, M))
galho(h, (1242, 141, p), (1242, 84, M))
galho(h, (1299, 174, p), (1356, 141, p), (1413, 108, M))
# caminho INT, nível 6
h = galho('c0-6', (931, 343, p), (962, 303, p), (993, 263, p))
galho(h, (1024, 222, M))
galho(h, (1047, 274, p), (1101, 285, M))
# meio A
galho('m-A', (1022, 397, p), (1071, 368, p), (1120, 339, M))
# caminho INT, nível 3: dois braços
galho('c0-3', (861, 614, p), (819, 590, p), (772, 563, M))
galho('c0-3', (939, 614, p), (981, 590, p), (1028, 563, M))
# interno C: laço que se reconecta
h = galho('i-C', (1036, 768, p), (1002, 768, p))
fim = galho(h, (972, 744, p), (942, 768, M))
h2 = galho(h, (983, 800, p))
link(h2, fim)
# interno F
galho('i-F', (1184, 962, p), (1238, 962, p), (1292, 962, M))
# interno L: bifurcação
h = galho('i-L', (706, 1094, p), (688, 1128, p), (668, 1163, p))
galho(h, (630, 1158, p), (592, 1150, M))
galho(h, (676, 1201, p), (686, 1243, M))
# meio H: duas pontas
h = galho('m-H', (1394, 900, p), (1442, 900, p), (1490, 900, p))
galho(h, (1529, 856, M))
galho(h, (1529, 944, M))
# externo M
galho('e-M', (1635, 1064, p), (1686, 1031, p), (1736, 998, p), (1773, 965, M))
# caminho FOR, nível 6
galho('c4-6', (484, 1210, p), (517, 1257, p), (550, 1305, p), (583, 1352, M))
# ponte do anel do meio (N) ao externo (Q), passando por uma passiva maior
fim = galho('m-N', (1097, 1360, p), (1145, 1393, p), (1196, 1427, M), (1240, 1434, p), (1284, 1438, p))
link(fim, 'e-Q')

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'arvore.json')
json.dump({'nos': list(nodes.values()), 'ligacoes': edges}, open(out, 'w'), ensure_ascii=False, separators=(',', ':'))

# --- conferência ---
adj = {i: set() for i in nodes}
for a, b in edges:
    adj[a].add(b); adj[b].add(a)
visto, fila = {'centro'}, ['centro']
while fila:
    for v in adj[fila.pop()] - visto:
        visto.add(v); fila.append(v)
assert visto == set(nodes), 'há nó inalcançável'
assert not any(nodes[v]['tipo'] != 'atributo' and v != 'centro' for d in range(6) for n in (1, 2) for v in adj[f'c{d}-{n}'])
for anel, total in (('i', 18), ('m', 30), ('e', 42)):
    assert sum(n.get('anel') == anel for n in nodes.values()) == total
def dist_seg(p, a, b):
    ax, ay, bx, by = a['x'], a['y'], b['x'], b['y']
    t = max(0, min(1, ((p['x']-ax)*(bx-ax) + (p['y']-ay)*(by-ay)) / ((bx-ax)**2 + (by-ay)**2)))
    return math.hypot(p['x'] - ax - t*(bx-ax), p['y'] - ay - t*(by-ay))
L = list(nodes.values())
perto = [(a['id'], b['id']) for i, a in enumerate(L) for b in L[i+1:]
         if 'centro' not in (a['id'], b['id']) and math.hypot(a['x']-b['x'], a['y']-b['y']) < 27]
sobre = [(n['id'], a, b) for n in L for a, b in edges
         if n['id'] not in (a, b) and 'centro' not in (a, b, n['id']) and dist_seg(n, nodes[a], nodes[b]) < 19]
print(len(nodes), 'nós,', len(edges), 'ligações | nós colados:', perto, '| linha sobre nó:', sobre)
