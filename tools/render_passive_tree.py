import bpy, math, json, os, sys
from mathutils import Vector

# MyArpg — render Blender usando a geometria e o grafo oficiais de PoE2.
# Não inventa rotas: posições e ligações vêm diretamente do export da GGG.
ROOT = os.getcwd()
SOURCE = os.environ.get("POE2_TREE_DATA", "/tmp/poe2-tree-data.json")
OUT_DIR = os.path.join(ROOT, "assets", "passive-tree")
os.makedirs(OUT_DIR, exist_ok=True)
PNG_PATH = os.path.join(OUT_DIR, "passive-tree-v2.png")
JSON_PATH = os.path.join(OUT_DIR, "passive-tree-v2.json")

with open(SOURCE, "r", encoding="utf-8") as f:
    data = json.load(f)

raw_nodes = data.get("nodes", {})
if isinstance(raw_nodes, list):
    raw_nodes = {str(n.get("id", i)): n for i, n in enumerate(raw_nodes)}
nodes = []
byid = {}
key_to_id = {}
for key, n in raw_nodes.items():
    if "x" not in n or "y" not in n:
        continue
    nid = str(n.get("id", key))
    item = dict(n)
    item["_id"] = nid
    item["_source_key"] = str(key)
    nodes.append(item)
    byid[nid] = item
    key_to_id[str(key)] = nid

# Arestas dirigidas do export são convertidas em pares únicos não direcionados.
edge_pairs = set()
for n in nodes:
    raw_out = n.get("out", [])
    targets = [raw_out] if isinstance(raw_out, (str, int)) else raw_out
    for target in targets:
        target = key_to_id.get(str(target), str(target))
        if target in byid and target != n["_id"]:
            edge_pairs.add(tuple(sorted((n["_id"], target))))
edges = sorted(edge_pairs)

min_x = float(data.get("min_x", min(n["x"] for n in nodes)))
max_x = float(data.get("max_x", max(n["x"] for n in nodes)))
min_y = float(data.get("min_y", min(n["y"] for n in nodes)))
max_y = float(data.get("max_y", max(n["y"] for n in nodes)))
cx, cy = (min_x + max_x) / 2, (min_y + max_y) / 2
span = max(max_x - min_x, max_y - min_y) * 1.08
WORLD = 22.0 / span
def xy(n):
    return ((float(n["x"]) - cx) * WORLD, (float(n["y"]) - cy) * WORLD)

# Limpa a cena.
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)

def emission(name, color, strength=1.0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*color, 1)
    em.inputs["Strength"].default_value = strength
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return m

# Paleta mantém a leitura clássica de PoE, com pequenos acentos de fantasia-tech.
mat_bg = emission("Fundo abissal", (0.006, 0.012, 0.028), 0.8)
mat_lines = emission("Rotas — prata azulada", (0.24, 0.34, 0.48), 1.0)
mat_lines_hidden = emission("Rotas ocultas — baixa intensidade", (0.10, 0.16, 0.25), 0.75)
mat_small = emission("Passivas — aço frio", (0.50, 0.66, 0.82), 1.25)
mat_attr = emission("Atributos — âmbar", (0.95, 0.72, 0.36), 1.5)
mat_notable = emission("Notáveis — ouro", (1.0, 0.76, 0.30), 1.8)
mat_keystone = emission("Keystones — violeta arcano", (0.72, 0.56, 1.0), 1.8)
mat_asc = emission("Ascendência — ciano", (0.40, 0.88, 0.94), 1.5)
mat_socket = emission("Sockets — cristal", (0.36, 0.86, 0.72), 1.5)

# Fundo com textura suave, sem alterar a geometria da árvore.
bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, -0.8))
bg = bpy.context.object
bg.name = "Fundo temático MyArpg"
bg.data.materials.append(mat_bg)
bgmat = bg.data.materials[0]
nt = bgmat.node_tree
em = next(n for n in nt.nodes if n.type == "EMISSION")
noise = nt.nodes.new("ShaderNodeTexNoise")
noise.inputs["Scale"].default_value = 0.42
noise.inputs["Detail"].default_value = 3.0
ramp = nt.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].color = (0.003, 0.007, 0.018, 1)
ramp.color_ramp.elements[1].color = (0.025, 0.045, 0.085, 1)
nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
nt.links.new(ramp.outputs["Color"], em.inputs["Color"])

# Todas as ligações oficiais, numa única curva Blender para reduzir o peso da cena.
curve = bpy.data.curves.new("Grafo oficial — todas as conexões", "CURVE")
curve.dimensions = "3D"
curve.resolution_u = 1
curve.bevel_depth = 0.0048
curve.bevel_resolution = 1
for a, b in edges:
    na, nb = byid[a], byid[b]
    ax, ay = xy(na); bx, by = xy(nb)
    sp = curve.splines.new("POLY")
    sp.points.add(1)
    sp.points[0].co = (ax, ay, -0.12, 1)
    sp.points[1].co = (bx, by, -0.12, 1)
edge_obj = bpy.data.objects.new("Conexões oficiais PoE2", curve)
bpy.context.collection.objects.link(edge_obj)
curve.materials.append(mat_lines)

# Cada nó conserva exatamente sua posição original. As classes de nó só mudam
# a aparência do marcador; nenhum nó/ligação é deslocado ou inventado.
node_curve = bpy.data.curves.new("Nós oficiais — marcadores", "CURVE")
node_curve.dimensions = "3D"
node_curve.resolution_u = 1
node_curve.bevel_depth = 0.010
node_curve.bevel_resolution = 2
materials = [mat_small, mat_attr, mat_notable, mat_keystone, mat_asc, mat_socket]
material_indices = [0, 0, 0, 0, 0, 0]
def marker_radius(n):
    if n.get("isKeystone"): return 0.105
    if n.get("isNotable"): return 0.070
    if n.get("isJewelSocket"): return 0.060
    if n.get("ascendancyId"): return 0.044
    if n.get("isGenericAttribute") or any(n.get(k) for k in ("grantedStrength","grantedDexterity","grantedIntelligence")): return 0.046
    return 0.030

def marker_material(n):
    if n.get("isKeystone"): return 3
    if n.get("isNotable"): return 2
    if n.get("isJewelSocket"): return 5
    if n.get("ascendancyId"): return 4
    if n.get("isGenericAttribute") or any(n.get(k) for k in ("grantedStrength","grantedDexterity","grantedIntelligence")): return 1
    return 0

for n in nodes:
    x, y = xy(n)
    r = marker_radius(n)
    sp = node_curve.splines.new("POLY")
    segments = 12 if r < 0.06 else 20
    sp.points.add(segments - 1)
    for i, p in enumerate(sp.points):
        ang = 2 * math.pi * i / segments
        p.co = (x + r * math.cos(ang), y + r * math.sin(ang), 0.02, 1)
    sp.use_cyclic_u = True
    material_indices.append(marker_material(n))
node_obj = bpy.data.objects.new("Nós da árvore oficial PoE2", node_curve)
bpy.context.collection.objects.link(node_obj)
for m in materials:
    node_curve.materials.append(m)
# Curves use a single material slot; split markers by material into grouped curve objects.
bpy.data.objects.remove(node_obj, do_unlink=True)
for mat_index, material in enumerate(materials):
    c = bpy.data.curves.new("Marcadores " + str(mat_index), "CURVE")
    c.dimensions = "3D"; c.resolution_u = 1
    c.bevel_depth = 0.010; c.bevel_resolution = 2
    for n in nodes:
        if marker_material(n) != mat_index: continue
        x, y = xy(n); r = marker_radius(n)
        sp = c.splines.new("POLY")
        segments = 12 if r < 0.06 else 20
        sp.points.add(segments - 1)
        for i, p in enumerate(sp.points):
            ang = 2 * math.pi * i / segments
            p.co = (x + r * math.cos(ang), y + r * math.sin(ang), 0.02, 1)
        sp.use_cyclic_u = True
    obj = bpy.data.objects.new("Grupo de nós " + str(mat_index), c)
    bpy.context.collection.objects.link(obj)
    c.materials.append(material)

# Câmera ortográfica enquadra o retângulo oficial completo.
bpy.ops.object.camera_add(location=(0, 0, 35))
cam = bpy.context.object
cam.data.type = "ORTHO"
cam.data.ortho_scale = 23.0
cam.rotation_euler = (0, 0, 0)
bpy.context.scene.camera = cam
scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE"
if hasattr(scene, "eevee"):
    scene.eevee.taa_render_samples = 32
scene.render.resolution_x = 3200
scene.render.resolution_y = 2800
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.image_settings.color_depth = "8"
scene.render.film_transparent = False
scene.render.filepath = PNG_PATH
scene.view_settings.view_transform = "Standard"
scene.view_settings.look = "Medium High Contrast"
scene.view_settings.exposure = 0
scene.view_settings.gamma = 1
scene.world.color = (0.006, 0.012, 0.028)
bpy.ops.render.render(write_still=True)

# Mapa completo para futuras hitboxes e validação de topologia.
out_nodes = []
for n in nodes:
    x, y = xy(n)
    out_nodes.append({
        "id": n["_id"],
        "x": round(float(n["x"]), 5),
        "y": round(float(n["y"]), 5),
        "image_x": round((x / 23.0) + 0.5, 7),
        "image_y": round(0.5 - (y / (23.0 * 2800.0 / 3200.0)), 7),
        "kind": ("keystone" if n.get("isKeystone") else "notable" if n.get("isNotable") else "jewel" if n.get("isJewelSocket") else "ascendancy" if n.get("ascendancyId") else "attribute" if marker_material(n) == 1 else "small"),
        "group": n.get("group"),
        "ascendancyId": n.get("ascendancyId"),
        "classStartIndex": n.get("classStartIndex")
    })
out_edges = [{"from": a, "to": b} for a, b in edges]
payload = {
    "version": 2,
    "source": "https://github.com/grindinggear/poe2-skilltree-export",
    "source_commit": os.environ.get("POE2_TREE_COMMIT", "1a72b08b75823aae3110523a81f164a99511e7e7"),
    "image": "passive-tree-v2.png",
    "width": 3200, "height": 2800,
    "coordinate_system": "normalized-top-left-origin",
    "nodes": out_nodes,
    "connections": out_edges,
    "counts": {
        "nodes": len(out_nodes),
        "connections": len(out_edges),
        "groups": len(data.get("groups", {})),
        "classes": len(data.get("classes", []))
    }
}
with open(JSON_PATH, "w", encoding="utf-8") as f:
    json.dump(payload, f, ensure_ascii=False, separators=(",", ":"))
print("POE2 OFFICIAL TREE RENDERED:", PNG_PATH, "NODES:", len(out_nodes), "CONNECTIONS:", len(out_edges))
