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

def cabe(novos, ligs, origem):
    pos = lambda i: (nodes[origem]['x'], nodes[origem]['y']) if i == -1 else novos[i]
    existentes = [(n['x'], n['y'], n['tipo']) for n in nodes.values()]
    linhas = [((nodes[a]['x'], nodes[a]['y']), (nodes[b]['x'], nodes[b]['y']), a, b) for a, b in edges]
    for i, p in enumerate(novos):
        if not (50 < p[0] < LADO-50 and 50 < p[1] < LADO-50): return False
        r = math.hypot(p[0]-CX, p[1]-CY)
        if r < 130 or r > R[9] + 300: return False
        if r > R[9]-40 and abs(((math.degrees(math.atan2(p[1]-CY, p[0]-CX))+90+30) % 60)-30) < 5: return False
        if any(math.hypot(p[0]-x, p[1]-y) < (72 if t == 'maior' else 46 if t == 'atributo' else 58) for x, y, t in existentes): return False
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
    haste = max(0, n-2)                                   # n=2: 0, n=3: 1, n=4 ou 5: 2
    haste = min(haste, 2)
    pts = [(PASSO*(i+1), 0) for i in range(haste)]
    lig = [(i-1, i) for i in range(haste)]
    u0 = PASSO*haste
    k = 1 if n == 2 else rnd.choice((1, 3))               # outro lado da escolha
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

# ligações entre regiões: anel do meio -> média -> anel externo (3 pequenas de cada lado)
def ponte(a, b):
    A, B = (nodes[a]['x'], nodes[a]['y']), (nodes[b]['x'], nodes[b]['y'])
    dx, dy = B[0]-A[0], B[1]-A[1]; d = math.hypot(dx, dy)
    if not 6*46 < d < 7*66: return False
    for curva_ in (45, -45):
        novos = [(A[0]+dx*t - dy/d*curva_*math.sin(math.pi*t), A[1]+dy*t + dx/d*curva_*math.sin(math.pi*t)) for t in (i/8 for i in range(1, 8))]
        # o último trecho liga no nó de destino
        ligs = [(i-1, i) for i in range(7)]
        if cabe(novos, ligs, a) and not any(_cruza(novos[-1], B, (nodes[p]['x'], nodes[p]['y']), (nodes[q]['x'], nodes[q]['y'])) for p, q in edges):
            poe(novos, ligs, [3], a); link(f'g{g[0]}', b)
            usos[a] += 1; usos[b] += 1
            return True
    return False
for d in (0, 2, 4):
    pares = [(a, b) for a in ancoras for b in ancoras if setor(a) == setor(b) == d
             and nodes[a].get('anel') == 'm' and nodes[b].get('anel') == 'e']
    rnd.shuffle(pares)
    any(ponte(a, b) for a, b in pares)

# cota por setor e zona, para a árvore ficar equilibrada
baralho = []
def sorteia(zona_):
    while True:
        if not baralho:
            baralho.extend([escolha]*4 + [curva]*2 + [forquilha]*2 + [onda, zigue, cotovelo, reta]); rnd.shuffle(baralho)
        return baralho.pop()
caracois = 0
for z, cota, tamanhos in ((2, 4, (4, 5)), (1, 4, (3,)), (0, 2, (2,))):
    for d in range(6):
        feitos = 0
        while feitos < cota:
            forma, n = sorteia(z), rnd.choice(tamanhos)
            if z == 2 and feitos == 0 and d % 2 == 0 and caracois < 3:
                forma, n = caracol, 5
            if z == 0 and forma in (onda, cotovelo): forma = curva
            livres = [i for i in ancoras if zona(i) == z and setor(i) == d and not usos[i]]
            ok = any(tenta(forma, n, rnd.choice(livres)) for _ in range(400)) if livres else False
            if not ok:
                reserva = [i for i in ancoras if zona(i) == z and setor(i) == d and not usos[i]]
                ok = bool(reserva) and any(tenta(rnd.choice((curva, reta)), n, rnd.choice(reserva)) for _ in range(600))
                if not ok: break
            else:
                caracois += forma is caracol
            feitos += 1
        if feitos < cota: print('setor', d, 'zona', z, 'só', feitos)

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
