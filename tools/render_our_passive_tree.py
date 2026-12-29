import bpy, math, json, os, random
from mathutils import Vector

# MyArpg — árvore própria. A referência PoE2 inspira a lógica, não dita a topologia.
ROOT = os.getcwd()
OUT = os.path.join(ROOT, "assets", "passive-tree")
os.makedirs(OUT, exist_ok=True)
PNG = os.path.join(OUT, "passive-tree-our-design.png")
JSON = os.path.join(OUT, "passive-tree-our-design.json")
random.seed(1988)

# Grafo determinístico: núcleo, seis setores, galhos orgânicos e conexões entre setores.
nodes, edges, lookup = [], [], {}
def add_node(key, x, y, kind, sector=None, label=None):
    if key in lookup: return key
    n = {"id":key, "x":round(x,4), "y":round(y,4), "kind":kind, "sector":sector, "label":label}
    nodes.append(n); lookup[key]=n
    return key
def link(a,b):
    if a != b: edges.append([a,b])

core = add_node("character-core",0,0,"character",None,"Personagem")
# Six ascendancy-inspired archetype nodes sit close to the character, not in a remote wheel.
archetypes=[]
for i in range(6):
    a=math.radians(-90+i*60)
    k=add_node(f"core-archetype-{i+1}",1.12*math.cos(a),1.12*math.sin(a),"archetype",i)
    link(core,k); archetypes.append(k)

sector_names=["Força","Força + Destreza","Destreza","Destreza + Inteligência","Inteligência","Inteligência + Força"]
sector_colors=["strength","hybrid_sd","dexterity","hybrid_di","intelligence","hybrid_is"]
sector_ends=[]
for s in range(6):
    base=math.radians(-90+s*60)
    # Two opening attribute nodes are linear and deliberately have no branches.
    prev=archetypes[s]
    for j,r in enumerate((2.45,3.25),start=1):
        a=base + math.radians((j-1)*1.5)
        k=add_node(f"s{s+1}-attribute-{j}",r*math.cos(a),r*math.sin(a),"attribute",s,sector_names[s])
        link(prev,k); prev=k
    # Main trunk after the first two attributes; branch roots are spread along it.
    for j,r in enumerate((4.15,5.75,7.35,8.95),start=3):
        a=base + math.radians((j-3)*1.0)
        k=add_node(f"s{s+1}-attribute-{j}",r*math.cos(a),r*math.sin(a),"attribute",s,sector_names[s])
        link(prev,k); prev=k
        # Branches are distributed through the whole sector, not pushed to its corners.
        if j in (3,4,5,6):
            side = -1 if (s+j)%2 else 1
            count = 1 + ((s*3+j)%3)  # one, two or three small nodes
            spread = math.radians(7 + (j%2)*3)
            branch_angle = base + side*spread
            parent=k
            for b in range(count):
                rr=0.82 + b*0.72
                aa=branch_angle + math.radians((b-(count-1)/2)*2.0)
                bk=add_node(f"s{s+1}-b{j}-{b+1}",(r+rr)*math.cos(aa),(r+rr)*math.sin(aa),"small",s)
                link(parent,bk); parent=bk
            # Medium nodes cap branches; no filler-only small nodes.
            mr=r+0.82+count*0.72
            mk=add_node(f"s{s+1}-b{j}-medium",mr*math.cos(branch_angle),mr*math.sin(branch_angle),"medium",s)
            link(parent,mk)
    sector_ends.append(prev)

# Inner bridge hexagon: a third connection layer, closer to the character.
# Each of the six nodes joins the third attribute node of two neighboring sectors.
inner_bridge_radius = 4.75
for s in range(6):
    boundary_angle = math.radians(-90 + s*60 + 30)
    key = f"inner-bridge-{s+1}"
    p = add_node(key,
        inner_bridge_radius*math.cos(boundary_angle),
        inner_bridge_radius*math.sin(boundary_angle),
        "hexbridge", s)
    link(p, f"s{s+1}-attribute-3")
    link(p, f"s{(s+1)%6+1}-attribute-3")

# Six outer bridges create alternate routes between neighboring sectors, including NE.
for s in range(6):
    a=sector_ends[s]; b=sector_ends[(s+1)%6]
    link(a,b)

# A few deliberate mid-tree cross-links allow flexible travel between sectors.
for s in range(6):
    base=math.radians(-90+s*60)
    nxt=math.radians(-90+((s+1)%6)*60)
    r=6.35
    p1=add_node(f"bridge-{s+1}-a",r*math.cos(base+math.radians(20)),r*math.sin(base+math.radians(20)),"medium",s)
    p2=add_node(f"bridge-{s+1}-b",r*math.cos(nxt-math.radians(20)),r*math.sin(nxt-math.radians(20)),"medium",(s+1)%6)
    # Tie these nodes into their nearest trunk nodes and each other.
    link(f"s{s+1}-attribute-5",p1)
    link(f"s{(s+1)%6+1}-attribute-5",p2)
    link(p1,p2)

# De-duplicate undirected links.
edges=sorted({tuple(sorted(e)) for e in edges})
# Scene
bpy.ops.object.select_all(action="SELECT"); bpy.ops.object.delete(use_global=False)
def mat(name,color,strength=1.0):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    nt=m.node_tree; nt.nodes.clear(); out=nt.nodes.new("ShaderNodeOutputMaterial")
    em=nt.nodes.new("ShaderNodeEmission"); em.inputs["Color"].default_value=(*color,1); em.inputs["Strength"].default_value=strength
    nt.links.new(em.outputs[0],out.inputs["Surface"]); return m
bgmat=mat("Cosmos azul profundo",(0.004,0.009,0.025),0.8)
line_mat=mat("Conexões azul-prata",(0.20,0.36,0.52),1.0)
small_mat=mat("Passivas pequenas",(0.48,0.68,0.82),1.2)
attr_mat=mat("Atributos",(1.0,0.72,0.32),1.5)
medium_mat=mat("Passivas médias",(0.35,0.82,0.90),1.6)
hexbridge_mat=mat("Pontes hexagonais",(0.22,0.88,1.0),2.2)
arch_mat=mat("Arquétipos centrais",(0.78,0.48,1.0),1.8)
core_mat=mat("Personagem central",(1.0,0.86,0.52),2.0)
# Living but restrained cosmic background.
bpy.ops.mesh.primitive_plane_add(size=200, location=(0,0,-0.8)); bg=bpy.context.object; bg.name="Fundo cósmico vivo"; bg.data.materials.append(bgmat)
nt=bgmat.node_tree; em=next(n for n in nt.nodes if n.type=="EMISSION")
noise=nt.nodes.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value=0.34; noise.inputs["Detail"].default_value=4
ramp=nt.nodes.new("ShaderNodeValToRGB"); ramp.color_ramp.elements[0].color=(0.002,0.005,0.018,1); ramp.color_ramp.elements[1].color=(0.025,0.055,0.11,1)
nt.links.new(noise.outputs["Fac"],ramp.inputs["Fac"]); nt.links.new(ramp.outputs["Color"],em.inputs["Color"])
# Curved edges, gently bent around each link's midpoint.
curve=bpy.data.curves.new("Caminhos orgânicos","CURVE"); curve.dimensions="3D"; curve.bevel_depth=0.018; curve.bevel_resolution=2
for a,b in edges:
    na,nb=lookup[a],lookup[b]; ax,ay=na["x"],na["y"]; bx,by=nb["x"],nb["y"]
    dx,dy=bx-ax,by-ay; length=max(math.hypot(dx,dy),0.001)
    bend=min(0.12,length*0.035)
    nx,ny=-dy/length,dx/length
    sp=curve.splines.new("BEZIER"); sp.bezier_points.add(1)
    for bp,xx,yy,sgn in [(sp.bezier_points[0],ax,ay,1),(sp.bezier_points[1],bx,by,1)]:
        bp.co=(xx,yy,-0.12); bp.handle_left_type="AUTO"; bp.handle_right_type="AUTO"
    sp.bezier_points[0].handle_right=(ax+dx*0.34+nx*bend,ay+dy*0.34+ny*bend,-0.12)
    sp.bezier_points[1].handle_left=(ax+dx*0.66+nx*bend,ay+dy*0.66+ny*bend,-0.12)
obj=bpy.data.objects.new("Conexões da árvore própria",curve); bpy.context.collection.objects.link(obj); curve.materials.append(line_mat)
# Node rings with hierarchy.
groups={"small":(small_mat,0.075),"attribute":(attr_mat,0.105),"medium":(medium_mat,0.145),"archetype":(arch_mat,0.22),"character":(core_mat,0.32)}
for kind,(material,radius) in groups.items():
    c=bpy.data.curves.new("Marcadores "+kind,"CURVE"); c.dimensions="3D"; c.bevel_depth=0.025 if kind in ("archetype","character") else 0.014; c.bevel_resolution=2
    for n in nodes:
        if n["kind"]!=kind: continue
        sp=c.splines.new("POLY"); seg=24 if radius>0.1 else 16; sp.points.add(seg-1)
        for i,p in enumerate(sp.points):
            ang=2*math.pi*i/seg; p.co=(n["x"]+radius*math.cos(ang),n["y"]+radius*math.sin(ang),0.04,1)
        sp.use_cyclic_u=True
    o=bpy.data.objects.new("Nós "+kind,c); bpy.context.collection.objects.link(o); c.materials.append(material)
# Draw the six inner bridges as unmistakable hexagonal connectors.
hex_curve=bpy.data.curves.new("Pontes hexagonais internas","CURVE"); hex_curve.dimensions="3D"; hex_curve.bevel_depth=0.035; hex_curve.bevel_resolution=3
for n in nodes:
    if n["kind"]!="hexbridge": continue
    sp=hex_curve.splines.new("POLY"); sp.points.add(5)
    radius=0.22
    for i,p in enumerate(sp.points):
        ang=2*math.pi*i/6 + math.pi/6
        p.co=(n["x"]+radius*math.cos(ang),n["y"]+radius*math.sin(ang),0.12,1)
    sp.use_cyclic_u=True
hex_obj=bpy.data.objects.new("Seis hexágonos da terceira camada",hex_curve); bpy.context.collection.objects.link(hex_obj); hex_curve.materials.append(hexbridge_mat)
# Camera and render.
bpy.ops.object.camera_add(location=(0,0,35)); cam=bpy.context.object; cam.data.type="ORTHO"; cam.data.ortho_scale=23; cam.rotation_euler=(0,0,0); bpy.context.scene.camera=cam
scene=bpy.context.scene; scene.render.engine="BLENDER_EEVEE"; scene.render.resolution_x=2400; scene.render.resolution_y=2400; scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG"; scene.render.image_settings.color_mode="RGBA"; scene.render.image_settings.color_depth="8"; scene.render.film_transparent=False; scene.render.filepath=PNG
scene.view_settings.view_transform="Standard"; scene.view_settings.look="Medium High Contrast"; scene.view_settings.exposure=0; scene.view_settings.gamma=1
scene.world.color=(0.004,0.009,0.025)
bpy.ops.render.render(write_still=True)
# Interactive map mirrors this custom graph, not the GGG export.
for n in nodes:
    n["image_x"]=round((n["x"]+11.5)/23,7); n["image_y"]=round((11.5-n["y"])/23,7)
payload={"version":1,"design":"MyArpg original six-sector passive tree","width":2400,"height":2400,"nodes":nodes,"connections":[{"from":a,"to":b} for a,b in edges],"counts":{"nodes":len(nodes),"connections":len(edges),"sectors":6}}
with open(JSON,"w",encoding="utf-8") as f: json.dump(payload,f,ensure_ascii=False,separators=(",",":"))
print("MYARPG TREE:",len(nodes),"nodes |",len(edges),"connections")
