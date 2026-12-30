"""Gera arvore.json: nós, endereços, atributos e ligações. Coordenadas em pixels (y para baixo)."""
import json, math, os

ESC = 1.45                                            # espaço para os galhos
LADO = 2800
CX, CY = LADO // 2, LADO // 2
R = [ESC * r for r in (0, 92, 178, 265, 350, 434, 520, 610, 700, 792)]   # distância do centro por nível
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

# Galhos: ver ramos.py
g = [0]
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ramos.py')).read())

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'arvore.json')
json.dump({'lado': LADO, 'nos': list(nodes.values()), 'ligacoes': edges}, open(out, 'w'), ensure_ascii=False, separators=(',', ':'))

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
