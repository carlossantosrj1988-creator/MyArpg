# Galhos (semente fixa). Regras do Carlos: perto do centro 2 pequenas + 1 média; longe, de 3 a 5 pequenas;
# algumas com duas rotas até a mesma média. Pouca repetição de formas.
import random
rnd = random.Random(2)
PASSO = 56

def _d(p, a, b):
    vx, vy = b[0]-a[0], b[1]-a[1]
    t = max(0, min(1, ((p[0]-a[0])*vx + (p[1]-a[1])*vy) / (vx*vx + vy*vy or 1)))
    return math.hypot(p[0]-a[0]-t*vx, p[1]-a[1]-t*vy)
def _cruza(a, b, c, d):
    o = lambda p, q, r: (q[0]-p[0])*(r[1]-p[1]) - (q[1]-p[1])*(r[0]-p[0])
    return o(a, b, c)*o(a, b, d) < 0 and o(c, d, a)*o(c, d, b) < 0

# obstáculos: rótulos e nomes dos caminhos
rotulos = []
for n in nodes.values():
    if n.get('rotulo'):
        ux, uy = n['x']-CX, n['y']-CY; d = math.hypot(ux, uy); ux, uy = ux/d, uy/d
        if n.get('anel'):
            k = -29 if n['id'] in ('m-H', 'm-T', 'i-L') else 30
            rotulos.append((n['x']+ux*k, n['y']+uy*k))
        else:
            rotulos.append((n['x']-uy*27, n['y']+ux*27))

def cabe(novos, ligs, origem, folga=58):
    pos = lambda i: (nodes[origem]['x'], nodes[origem]['y']) if i == -1 else novos[i]
    existentes = [(n['x'], n['y'], n['tipo']) for n in nodes.values() if not (n['id'] == origem and n['tipo'] == 'maior')]
    linhas = [((nodes[a]['x'], nodes[a]['y']), (nodes[b]['x'], nodes[b]['y']), a, b) for a, b in edges]
    for i, p in enumerate(novos):
        if not (50 < p[0] < LADO-50 and 50 < p[1] < LADO-50): return False
        r = math.hypot(p[0]-CX, p[1]-CY)
        if r < 130 or r > R[9] + 300: return False
        if r > R[9]-40 and abs(((math.degrees(math.atan2(p[1]-CY, p[0]-CX))+90+30) % 60)-30) < 5: return False
        if any(math.hypot(p[0]-x, p[1]-y) < (folga+14 if t == 'maior' else 46 if t == 'atributo' else folga) for x, y, t in existentes): return False
        if any(math.hypot(p[0]-x, p[1]-y) < 27 for x, y in rotulos): return False
        if any(_d(p, a, b) < 36 for a, b, _, _ in linhas): return False
        if any(math.hypot(p[0]-q[0], p[1]-q[1]) < 40 for q in novos[:i]): return False
    for a, b in ligs:
        pa, pb = pos(a), pos(b)
        if any(_cruza(pa, pb, c, d) for c, d, _, _ in linhas): return False
        if any(math.hypot(n['x']-CX, n['y']-CY) > 1 and n['id'] != origem and _d((n['x'], n['y']), pa, pb) < 26 for n in nodes.values()): return False
        if any(_d(novos[k], pa, pb) < 30 for k in range(len(novos)) if k not in (a, b)): return False
        if any(_cruza(pa, pb, pos(c), pos(d)) for c, d in ligs): return False
    return True


# formas: (pontos locais, ligações, médias); -1 = origem; u = para fora, v = para o lado; n = pequenas até a média
def linha(angulos, s):
    x = y = 0; pts = []
    for a in angulos:
        x += PASSO*math.cos(a); y += PASSO*math.sin(a); pts.append((x, s*y))
    m = len(pts)
    return pts, [(i-1, i) for i in range(m)], [m-1]
def reta(n, s):    return linha([0]*(n+1), s)
def curva(n, s):   k = rnd.uniform(.32, .5); return linha([k*i for i in range(n+1)], s)
def zigue(n, s):   return linha([0] + [.75 if i % 2 == 0 else -.75 for i in range(n)], s)
def onda(n, s):    return linha([.95*math.sin(i*2*math.pi/n) for i in range(n+1)], s)
def cotovelo(n, s):return linha([0]*(n//2+1) + [1.35]*(n-n//2), s)
def caracol(n, s): return linha([0, .5, 1.3, 2.2, 3.2, 4.4][:n+1], s)

def escolha(n, s):
    k = rnd.choice((1, 2, 3)) if n < 5 else 2              # outro lado (nunca passa de 5 pequenas)
    haste = n - min(2, k)                                 # o caminho mais barato custa sempre n
    pts = [(PASSO*(i+1), 0) for i in range(haste)]
    lig = [(i-1, i) for i in range(haste)]
    u0 = PASSO*haste
    comp = PASSO*.8*(max(2, k)+1)
    fim_de_rota = []
    for lado, q in ((s, 2), (-s, k)):
        ant = haste-1
        for i in range(q):
            t = (i+1)/(q+1)
            pts.append((u0 + comp*t, lado*PASSO*.95*math.sin(math.pi*t)))
            lig.append((ant, len(pts)-1)); ant = len(pts)-1
        fim_de_rota.append(ant)
    pts.append((u0 + comp, 0))
    lig += [(e, len(pts)-1) for e in fim_de_rota]
    return pts, lig, [len(pts)-1]

def forquilha(n, s):
    haste = 1 if n < 4 else 2
    pts = [(PASSO*(i+1), 0) for i in range(haste)]
    lig = [(i-1, i) for i in range(haste)]
    medias = []
    for lado in (-1, 1):
        ant, (x, y) = haste-1, pts[haste-1]
        for i in range(n-haste+1):
            a = lado*max(.15, .95 - .4*i)
            x += PASSO*math.cos(a); y += PASSO*math.sin(a)
            pts.append((x, y)); lig.append((ant, len(pts)-1)); ant = len(pts)-1
        medias.append(ant)
    return pts, lig, medias

ancoras = [i for i, n in nodes.items() if n['tipo'] == 'atributo' and (n.get('anel') or int(n['rotulo']) >= 3)]
usos = {i: 0 for i in ancoras}
def raio(i): return math.hypot(nodes[i]['x']-CX, nodes[i]['y']-CY)
def setor(i): return int((math.degrees(math.atan2(nodes[i]['y']-CY, nodes[i]['x']-CX))+90+.5) % 360 // 60)
def zona(i): return 0 if raio(i) <= R[3]*1.02 else 1 if raio(i) <= R[6]*1.02 else 2

def poe(novos, ligs, medias, origem):
    ids = []
    for i, (x, y) in enumerate(novos):
        g[0] += 1
        ids.append(add(f'g{g[0]}', x, y, 'maior' if i in medias else 'pequena'))
    for x, y in ligs:
        link(origem if x == -1 else ids[x], ids[y])

def tenta(forma, n, origem):
    o = nodes[origem]
    radial = math.atan2(o['y']-CY, o['x']-CX)
    if o.get('anel'):
        lado = int((math.degrees(radial)+90) % 360 // 60)
        base = math.radians(-60 + 60*lado) + rnd.choice((0, math.pi))
    else:
        base = radial + rnd.choice((-1, 1))*math.pi/2
    a = base + rnd.uniform(-.6, .6)
    pts, ligs, medias = forma(n, rnd.choice((-1, 1)))
    c, s = math.cos(a), math.sin(a)
    novos = [(o['x']+u*c-v*s, o['y']+u*s+v*c) for u, v in pts]
    if not cabe(novos, ligs, origem): return False
    poe(novos, ligs, medias, origem)
    usos[origem] += 1
    return True

def celula(x, y):
    """(setor, faixa): 0 dentro do 1º hexágono, 1 entre 1º e 2º, 2 entre 2º e 3º, 3 fora."""
    ang = (math.degrees(math.atan2(y-CY, x-CX)) + 90) % 360
    h = math.hypot(x-CX, y-CY) * math.cos(math.radians(ang % 60 - 30)) / math.cos(math.radians(30))
    return int(ang//60), sum(h > R[k] for k in (3, 6, 9))

caracois = 0
def candidato(forma, n, origem, alvo):
    o = nodes[origem]
    radial = math.atan2(o['y']-CY, o['x']-CX)
    if o.get('anel'):
        lado = int((math.degrees(radial)+90) % 360 // 60)
        base = math.radians(-60 + 60*lado) + rnd.choice((0, math.pi))
    else:
        base = radial + rnd.choice((-1, 1))*math.pi/2
    a = base + rnd.uniform(-1.1, 1.1)
    pts, ligs, medias = forma(n, rnd.choice((-1, 1)))
    c, s = math.cos(a), math.sin(a)
    novos = [(o['x']+u*c-v*s, o['y']+u*s+v*c) for u, v in pts]
    if any(celula(*p) != alvo for p in novos) or not cabe(novos, ligs, origem, 52): return None
    soltos = [(m['x'], m['y']) for m in nodes.values() if m['tipo'] != 'atributo']
    folga = sum(min(170, min((math.dist(p, q) for q in soltos), default=170)) for p in novos) / len(novos)
    return folga, novos, ligs, medias

# mesma quantidade e mesmo preço em todos os setores de cada faixa
PLANO = {0: (2, 1), 1: (3, 3), 2: (4, 3), 3: (5, 2)}     # faixa: (pequenas até a média, galhos)
FORMAS = {2: [escolha, curva, reta, zigue], 3: [escolha, forquilha, curva, zigue, onda],
          4: [escolha, forquilha, onda, cotovelo, curva], 5: [escolha, forquilha, caracol, onda, cotovelo]}
baralhos = {}
def sorteia(n):
    b = baralhos.setdefault(n, [])
    if not b:
        b.extend(FORMAS[n] + [escolha]); rnd.shuffle(b)
    return b.pop()
for faixa in (3, 0, 1, 2):
    n, qtd = PLANO[faixa]
    for k in range(qtd):
        for d in range(6):
            forma = sorteia(n)
            if forma is caracol and caracois >= 3: forma = onda
            escolhido = None
            for f in (forma, escolha if forma is not escolha else curva, curva, reta):
                livres = [i for i in ancoras if not usos[i]]
                op = [c + (i,) for i in livres for _ in range(14) if (c := candidato(f, n, i, (d, faixa)))]
                if op:
                    escolhido = max(op, key=lambda c: c[0]); forma = f
                    break
            if not escolhido:
                print('sem espaço: setor', d, 'faixa', faixa); continue
            _, novos, ligs, medias, origem = escolhido
            poe(novos, ligs, medias, origem); usos[origem] += 1
            caracois += forma is caracol

# trilhas entre hexágonos: uma média já existente segue por pequenas até um nó do hexágono vizinho
def nivel(i):
    n = nodes[i]
    if n.get('anel'): return 'ime'.index(n['anel'])
    return {'3': 0, '6': 1, '9': 2}.get(n.get('rotulo'))
def raiz(i):                                             # nó de atributo de onde o galho saiu
    fila, visto = [i], {i}
    for u in fila:
        if nodes[u]['tipo'] == 'atributo': return u
        for a, b in edges:
            if u in (a, b):
                v = b if a == u else a
                if v not in visto: visto.add(v); fila.append(v)

def custo(origem):
    """Menor número de pequenas do nó de atributo `origem` até cada média (sem passar por outro atributo)."""
    viz_ = {}
    for a, b in edges:
        viz_.setdefault(a, []).append(b); viz_.setdefault(b, []).append(a)
    melhor, fila = {origem: 0}, [origem]
    for u in fila:
        for v in viz_.get(u, []):
            if nodes[v]['tipo'] == 'atributo': continue
            c = melhor[u] + (nodes[v]['tipo'] == 'pequena')
            if c < melhor.get(v, 99): melhor[v] = c; fila.append(v)
    return {v: c for v, c in melhor.items() if nodes[v]['tipo'] == 'maior'}

def trilha(a, b, k, curva_, ondas):
    """k pequenas entre a média a e o atributo b, com o desvio necessário para caber."""
    A, B = (nodes[a]['x'], nodes[a]['y']), (nodes[b]['x'], nodes[b]['y'])
    dx, dy = B[0]-A[0], B[1]-A[1]; d = math.hypot(dx, dy)
    def ponto(t):
        v = curva_*math.sin(math.pi*t*ondas)
        return A[0]+dx*t - dy/d*v, A[1]+dy*t + dx/d*v
    linha_ = [ponto(i/200) for i in range(201)]
    soma = [0]
    for p, q in zip(linha_, linha_[1:]): soma.append(soma[-1] + math.dist(p, q))
    passo = soma[-1]/(k+1)
    if not 46 <= passo <= 68: return None
    novos = [linha_[next(i for i, v in enumerate(soma) if v >= passo*(n+1))] for n in range(k)]
    ligs = [(i-1, i) for i in range(k)]
    fim = novos[-1]
    if not cabe(novos, ligs, a, 44): return None
    if any(b not in (p, q) and _cruza(fim, B, (nodes[p]['x'], nodes[p]['y']), (nodes[q]['x'], nodes[q]['y'])) for p, q in edges): return None
    if any(i not in (a, b) and _d((n['x'], n['y']), fim, B) < 28 for i, n in nodes.items()): return None
    return novos, ligs

trilhas, usados = 0, set()
curvas = [(c*s, o) for o in (1, 2) for c in range(0, 170, 10) for s in (1, -1)]
medias_ = [(i, raiz(i)) for i, n in nodes.items() if n['tipo'] == 'maior']
for d in range(6):
    pares = ((1, 2), (0, 1)) if d % 2 == 0 else ((0, 1), (1, 2))      # só algumas: uma por setor
    feito = False
    for de, para in pares:
        opcoes = []
        for m, r in medias_:
            if m in usados or setor(r) != d or nivel(r) not in (de, para): continue
            k = custo(r)[m]                                  # mesmo preço pelos dois lados
            outro = para if nivel(r) == de else de
            for b in ancoras:
                if nivel(b) == outro and b not in usados:
                    dist = math.hypot(nodes[m]['x']-nodes[b]['x'], nodes[m]['y']-nodes[b]['y'])
                    if dist <= (k+1)*68: opcoes.append((abs(dist-(k+1)*55), m, b, k))
        for _, m, b, k in sorted(opcoes):
            t = next((t for c, o in curvas if (t := trilha(m, b, k, c, o))), None)
            if t:
                poe(t[0], t[1], [], m); link(f'g{g[0]}', b)
                usados |= {m, b}; trilhas += 1; feito = True
                break
        if feito: break
    if not feito: print('sem trilha no setor', d)
print('trilhas:', trilhas)

# conferência: no máximo 5 pequenas seguidas até uma média
viz = {i: [] for i in nodes}
for a, b in edges:
    viz[a].append(b); viz[b].append(a)
dist = {i: 0 for i, n in nodes.items() if n['tipo'] == 'atributo'}
fila = list(dist)
for u in fila:
    for v in viz[u]:
        if nodes[v]['tipo'] == 'pequena' and v not in dist:
            dist[v] = dist[u] + 1; fila.append(v)
print('pequenas seguidas (máx):', max(dist.values()), '| caracóis:', caracois,
      '| médias:', sum(n['tipo'] == 'maior' for n in nodes.values()))
