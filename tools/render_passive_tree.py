import bpy, math, json, os
from mathutils import Vector
from math import sin, cos, pi

# MyArpg — arte original da árvore passiva.
# O Blender gera uma imagem raster real e um mapa JSON com coordenadas normalizadas.
ROOT = os.getcwd()
OUT_DIR = os.path.join(ROOT, "assets", "passive-tree")
os.makedirs(OUT_DIR, exist_ok=True)
PNG_PATH = os.path.join(OUT_DIR, "passive-tree-v1.png")
JSON_PATH = os.path.join(OUT_DIR, "passive-tree-v1.json")

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
for datablocks in (bpy.data.materials, bpy.data.curves, bpy.data.meshes, bpy.data.cameras, bpy.data.lights):
    pass

def emission(name, color, strength=1.0, metallic=0.0):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1)
    m.use_nodes=True; n=m.node_tree.nodes; n.clear()
    out=n.new("ShaderNodeOutputMaterial"); em=n.new("ShaderNodeEmission")
    em.inputs["Color"].default_value=(*color,1); em.inputs["Strength"].default_value=strength
    m.node_tree.links.new(em.outputs[0],out.inputs["Surface"])
    return m

def curve_line(name, points, material, bevel=0.018, cyclic=False):
    c=bpy.data.curves.new(name,"CURVE"); c.dimensions="3D"; c.resolution_u=16
    c.bevel_depth=bevel; c.bevel_resolution=3
    s=c.splines.new("POLY"); s.points.add(len(points)-1)
    for p,co in zip(s.points,points): p.co=(co[0],co[1],co[2] if len(co)>2 else 0,1)
    s.use_cyclic_u=cyclic
    o=bpy.data.objects.new(name,c); bpy.context.collection.objects.link(o); o.data.materials.append(material)
    return o

def circle(name,x,y,r,z,material,bevel=0.018,segments=96):
    pts=[(x+r*cos(2*pi*i/segments),y+r*sin(2*pi*i/segments),z) for i in range(segments)]
    return curve_line(name,pts,material,bevel,True)

def disk(name,x,y,r,z,material):
    bpy.ops.mesh.primitive_circle_add(vertices=48,radius=r,fill_type="NGON",location=(x,y,z))
    o=bpy.context.object; o.name=name; o.data.materials.append(material); return o

def sphere(name,x,y,z,r,material,scale_z=0.35):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,radius=r,location=(x,y,z))
    o=bpy.context.object; o.name=name; o.scale.z=scale_z; o.data.materials.append(material)
    bpy.ops.object.shade_smooth(); return o

def text_obj(body,x,y,size,material,align="CENTER",z=0.32):
    c=bpy.data.curves.new("Text_"+body,"FONT"); c.body=body; c.size=size
    c.align_x=align; c.align_y="CENTER"; c.extrude=0.001
    o=bpy.data.objects.new("Text_"+body,c); bpy.context.collection.objects.link(o)
    o.location=(x,y,z); o.data.materials.append(material); return o

# Palette: seis famílias de atributos, mantendo contraste sobre o fundo profundo.
gold=emission("Ouro antigo",(0.95,0.62,0.22),1.8)
gold_soft=emission("Ouro suave",(0.46,0.25,0.09),0.8)
white=emission("Marfim",(0.72,0.86,1.0),1.1)
muted=emission("Azul névoa",(0.16,0.29,0.48),0.8)
line_mat=emission("Conexões principais",(0.23,0.42,0.62),1.0)
branch_mat=emission("Conexões secundárias",(0.15,0.29,0.43),0.8)
core_mat=emission("Núcleo luminoso",(0.28,0.72,1.0),2.4)
sector_colors=[
    (0.30,0.78,1.00),(0.57,0.57,1.00),(0.45,0.91,0.82),
    (1.00,0.66,0.34),(1.00,0.46,0.35),(0.79,0.54,1.00)]
sector_mats=[emission("Atributo_"+str(i+1),c,1.7) for i,c in enumerate(sector_colors)]
sector_dim=[emission("Atributo_sombra_"+str(i+1),tuple(v*0.34 for v in c),0.8) for i,c in enumerate(sector_colors)]
small_fill=emission("Miolo dos nodos",(0.045,0.09,0.16),1.0)
medium_fill=emission("Miolo dos médios",(0.12,0.19,0.29),1.1)
background=emission("Fundo profundo",(0.008,0.014,0.035),0.8)

# Fundo plano com uma névoa procedural discreta.
bpy.ops.mesh.primitive_plane_add(size=200, location=(0,0,-1.5))
bg=bpy.context.object; bg.name="Fundo cósmico"; bg.data.materials.append(background)
mat=background; nodes=mat.node_tree.nodes; links=mat.node_tree.links
em=next(n for n in nodes if n.type=="EMISSION")
tex=nodes.new("ShaderNodeTexNoise"); tex.inputs["Scale"].default_value=0.55; tex.inputs["Detail"].default_value=4
ramp=nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].position=0.22; ramp.color_ramp.elements[0].color=(0.004,0.009,0.025,1)
ramp.color_ramp.elements[1].position=0.78; ramp.color_ramp.elements[1].color=(0.035,0.065,0.13,1)
mid=ramp.color_ramp.elements.new(0.52); mid.color=(0.014,0.025,0.065,1)
links.new(tex.outputs["Fac"],ramp.inputs["Fac"]); links.new(ramp.outputs["Color"],em.inputs["Color"])

# Ornamentos concêntricos e arcos quebrados, como gravuras de um mapa astral.
for r,b,m in [(8.9,0.009,gold_soft),(9.25,0.006,muted),(1.12,0.012,gold_soft),(1.32,0.006,muted)]:
    circle("Órbita ornamental",0,0,r,-0.35,m,b,220)
for radius,start,end,matr in [(8.55,-155,30,muted),(8.55,42,218,gold_soft),(7.95,-78,112,muted),(7.95,130,280,muted)]:
    pts=[(radius*cos(math.radians(a)),radius*sin(math.radians(a)),-0.25) for a in range(start,end,2)]
    curve_line("Arco gravado",pts,matr,0.012)
# Estrelas pequenas distribuídas de forma determinística, fora do miolo da árvore.
for i in range(170):
    a=(i*137.507764)%360; r=3.0+((i*47)%570)/100
    x=r*cos(math.radians(a)); y=r*sin(math.radians(a))
    if abs(x)<1.55 and abs(y)<1.55: continue
    sphere("Estrela",x,y,-0.75,0.012+((i*13)%5)*0.004,white,0.25)

# Geometria de grafo — posições guardadas também no JSON para as hitboxes.
nodes=[]; edges=[]; byid={}
def add_node(nid,x,y,kind="small",sector=None,role="branch"):
    d={"id":nid,"x":round(x,5),"y":round(y,5),"type":kind,"sector":sector,"role":role}
    nodes.append(d); byid[nid]=d; return nid
def add_edge(a,b,kind="branch",curve=0.0):
    edges.append({"from":a,"to":b,"kind":kind,"curve":curve})
def connect_chain(ids,kind="main"):
    for a,b in zip(ids,ids[1:]): add_edge(a,b,kind)

directions=[
    {"label":"INT","angle":90,"sector":0},
    {"label":"INT + DES","angle":30,"sector":1},
    {"label":"DES","angle":-30,"sector":2},
    {"label":"FOR + DES","angle":-90,"sector":3},
    {"label":"FOR","angle":-150,"sector":4},
    {"label":"INT + FOR","angle":150,"sector":5}
]
radii=[1.00,1.62,2.30,3.02,3.78,4.55,5.32,6.08]
main={}
for p in directions:
    s=p["sector"]; a=math.radians(p["angle"]); ids=[]
    for i,r in enumerate(radii):
        offset=[0,0.7,-0.5,0.8,-0.7,0.45,-0.35,0][i]
        aa=a+math.radians(offset)
        x=r*cos(aa); y=r*sin(aa)
        nid="attr-%d-%02d"%(s+1,i+1)
        add_node(nid,x,y,"attribute",s,"main-attribute"); ids.append(nid)
    main[s]=ids; connect_chain(ids,"attribute-spine")
# Rede de atributos: seis setores conectados pela borda externa.
for s in range(6): add_edge(main[s][-1],main[(s+1)%6][-1],"attribute-network",0.08 if s%2==0 else -0.08)

# Duas ligações de referência, cada uma com dois pequenos intermediários reais.
def bridge(a,b,prefix,bend=0.0):
    A=byid[a]; B=byid[b]; dx=B["x"]-A["x"]; dy=B["y"]-A["y"]; length=math.hypot(dx,dy)
    nx=-dy/length; ny=dx/length; prev=a
    for i,t in enumerate((1/3,2/3),1):
        off=bend*(1 if i==1 else -0.65)
        nid=prefix+"-"+str(i)
        add_node(nid,A["x"]+dx*t+nx*off,A["y"]+dy*t+ny*off,"small",None,"bridge")
        add_edge(prev,nid,"bridge"); prev=nid
    add_edge(prev,b,"bridge")
bridge(main[0][1],main[1][4],"bridge-inner",0.20)
bridge(main[0][2],main[1][6],"bridge-upper",0.35)

# Ramificações laterais: variam em extensão e direção; os dois primeiros atributos
# de cada saída ficam livres de ramificações.
branch_specs=[
    (0,2,-1,2),(0,4,1,3),
    (1,2,1,3),(1,4,-1,2),
    (2,2,-1,4),(2,4,1,2),
    (3,2,1,2),(3,4,-1,4),
    (4,2,-1,3),(4,4,1,2),
    (5,2,1,4),(5,4,-1,3)
]
medium_ids=[]
for bi,(s,idx,side,count) in enumerate(branch_specs):
    anchor=byid[main[s][idx]]
    base=math.radians(directions[s]["angle"])
    # Saídas laterais alternam para criar grupos assimétricos e corredores de leitura.
    ang=base+side*math.radians(48+(bi%3)*9)
    ux,uy=cos(ang),sin(ang); px,py=-uy,ux
    prev=main[s][idx]; last=None
    for j in range(count):
        t=(j+1)*0.47
        bend=0.07*(j+1)*(1 if bi%2==0 else -1)
        x=anchor["x"]+ux*t+px*bend
        y=anchor["y"]+uy*t+py*bend
        nid="branch-%02d-small-%02d"%(bi+1,j+1)
        add_node(nid,x,y,"small",s,"branch-small"); add_edge(prev,nid,"branch")
        prev=nid; last=nid
    t=(count+1)*0.47
    x=anchor["x"]+ux*t+px*(0.07*(count+1)*(1 if bi%2==0 else -1))
    y=anchor["y"]+uy*t+py*(0.07*(count+1)*(1 if bi%2==0 else -1))
    mid="branch-%02d-medium"%(bi+1)
    add_node(mid,x,y,"medium",s,"branch-medium"); add_edge(prev,mid,"branch")
    medium_ids.append(mid)

# Dois galhos secundários curtos nas regiões periféricas, sem alterar a malha principal.
for k,(source,angdeg) in enumerate([( "branch-05-small-02",-5),("branch-11-small-02",175)],1):
    src=byid[source]; a=math.radians(angdeg); prev=source
    for j in range(2):
        nid="twig-%d-small-%d"%(k,j+1)
        x=src["x"]+(j+1)*0.43*cos(a); y=src["y"]+(j+1)*0.43*sin(a)
        add_node(nid,x,y,"small",None,"secondary-branch"); add_edge(prev,nid,"branch"); prev=nid
    mid="twig-%d-medium"%k
    x=src["x"]+1.38*cos(a); y=src["y"]+1.38*sin(a)
    add_node(mid,x,y,"medium",None,"branch-medium"); add_edge(prev,mid,"branch")
    medium_ids.append(mid)

# Render das conexões primeiro, para que os nodos permaneçam na frente.
for e in edges:
    a=byid[e["from"]]; b=byid[e["to"]]
    dx=b["x"]-a["x"]; dy=b["y"]-a["y"]; d=math.hypot(dx,dy) or 1
    bend=e["curve"]*min(d,1.0)
    mx=(a["x"]+b["x"])/2-dy/d*bend; my=(a["y"]+b["y"])/2+dx/d*bend
    pts=[]
    for q in range(17):
        t=q/16; u=1-t
        pts.append((u*u*a["x"]+2*u*t*mx+t*t*b["x"],u*u*a["y"]+2*u*t*my+t*t*b["y"],-0.03))
    ismain=e["kind"] in ("attribute-spine","attribute-network")
    curve_line("Ligação "+e["from"]+" "+e["to"],pts,line_mat if ismain else branch_mat,0.022 if ismain else 0.014)

# Nodos com anéis metálicos, halos, núcleo luminoso e miolo.
for n in nodes:
    x,y=n["x"],n["y"]; typ=n["type"]; s=n["sector"]
    mat=sector_mats[s] if s is not None else gold
    dim=sector_dim[s] if s is not None else gold_soft
    if typ=="medium":
        circle("Halo médio",x,y,0.235,-0.005,dim,0.025)
        circle("Aro médio",x,y,0.155,0.07,mat,0.026)
        disk("Centro médio",x,y,0.115,0.08,medium_fill)
        # pequenos traços de orientação dão uma silhueta própria aos destinos médios.
        for a in (45,135,225,315):
            aa=math.radians(a)
            sphere("Pino médio",x+0.19*cos(aa),y+0.19*sin(aa),0.10,0.025,mat,0.3)
    else:
        circle("Halo pequeno",x,y,0.155,-0.005,dim,0.018)
        circle("Aro pequeno",x,y,0.095,0.075,mat,0.020)
        disk("Centro pequeno",x,y,0.065,0.08,small_fill)
        sphere("Ponto central",x,y,0.105,0.027,mat,0.35)

# Núcleo: medalhão central reservado ao personagem e à futura ascendência.
circle("Borda externa do núcleo",0,0,0.91,0.04,gold,0.045,160)
circle("Borda interna do núcleo",0,0,0.78,0.08,core_mat,0.024,160)
disk("Fundo do retrato",0,0,0.70,0.02,small_fill)
# Silhueta original simples de busto, apenas como espaço reservado ao retrato.
sphere("Cabeça do personagem",0,0.20,0.18,0.19,core_mat,0.75)
curve_line("Ombros do personagem",[(-0.39,-0.39,0.19),(-0.31,-0.20,0.19),(-0.12,-0.09,0.19),(0.12,-0.09,0.19),(0.31,-0.20,0.19),(0.39,-0.39,0.19)],core_mat,0.055)
# Seis marcas discretas no medalhão indicam as direções de progressão, não sockets.
for i,p in enumerate(directions):
    a=math.radians(p["angle"]); x=0.84*cos(a); y=0.84*sin(a)
    sphere("Marca direcional",x,y,0.14,0.045,sector_mats[i],0.35)

# Identificação das seis rotas ao redor da árvore.
for p in directions:
    a=math.radians(p["angle"]); x=7.45*cos(a); y=7.45*sin(a)
    text_obj(p["label"],x,y,0.24,sector_mats[p["sector"]])
text_obj("MYARPG  /  ÁRVORE DE PASSIVAS",0,9.72,0.25,white)
text_obj("NÚCLEO DO PERSONAGEM",0,-1.18,0.105,muted)

# Câmera ortográfica, iluminação ambiente e render de alta resolução.
bpy.ops.object.camera_add(location=(0,0,30))
cam=bpy.context.object; cam.name="Câmera frontal"; cam.data.type="ORTHO"; cam.data.ortho_scale=21.0
cam.rotation_euler=(0,0,0); bpy.context.scene.camera=cam
scene=bpy.context.scene
scene.render.engine="BLENDER_EEVEE"
scene.eevee.taa_render_samples=64
scene.render.resolution_x=2800; scene.render.resolution_y=2800; scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG"; scene.render.image_settings.color_mode="RGBA"; scene.render.image_settings.color_depth="8"
scene.render.film_transparent=False; scene.render.filepath=PNG_PATH
scene.view_settings.view_transform="Standard"; scene.view_settings.look="Medium High Contrast"; scene.view_settings.exposure=0; scene.view_settings.gamma=1
scene.world.color=(0.008,0.012,0.03)
# Glow suave nos elementos emissivos. Blender 5 mudou a API do compositor.
if bpy.app.version >= (5, 0, 0):
    nt=bpy.data.node_groups.new("Passive Tree Compositor","CompositorNodeTree")
    scene.compositing_node_group=nt
    nt.interface.new_socket(name="Image",in_out="OUTPUT",socket_type="NodeSocketColor")
    rl=nt.nodes.new("CompositorNodeRLayers")
    glare=nt.nodes.new("CompositorNodeGlare")
    glare.glare_type="FOG_GLOW"; glare.quality="HIGH"; glare.threshold=1.4; glare.size=7
    out=nt.nodes.new("NodeGroupOutput")
    nt.links.new(rl.outputs["Image"],glare.inputs["Image"])
    nt.links.new(glare.outputs["Image"],out.inputs["Image"])
else:
    scene.use_nodes=True
    nt=scene.node_tree; nt.nodes.clear()
    rl=nt.nodes.new("CompositorNodeRLayers")
    glare=nt.nodes.new("CompositorNodeGlare")
    glare.glare_type="FOG_GLOW"; glare.quality="HIGH"; glare.threshold=1.4; glare.size=7
    comp=nt.nodes.new("CompositorNodeComposite")
    nt.links.new(rl.outputs["Image"],glare.inputs["Image"])
    nt.links.new(glare.outputs["Image"],comp.inputs["Image"])
scene.render.image_settings.color_mode="RGBA"
bpy.ops.render.render(write_still=True)

# JSON com as posições normalizadas da imagem; o jogo usará isso para hitboxes.
# A origem do mundo é o centro da imagem; escala ortográfica 21 unidades.
scale=scene.camera.data.ortho_scale
for n in nodes:
    n["image_x"]=round((n["x"]/scale+0.5),7)
    n["image_y"]=round((0.5-n["y"]/scale),7)
payload={
    "version":1,"image":"passive-tree-v1.png","width":2800,"height":2800,
    "coordinate_system":"normalized-top-left-origin",
    "node_hit_radius_px":{"small":28,"attribute":28,"medium":39},
    "nodes":nodes,"connections":edges,
    "counts":{"nodes":len(nodes),"connections":len(edges),"attributes":48,"mediums":len(medium_ids)}
}
with open(JSON_PATH,"w",encoding="utf-8") as f: json.dump(payload,f,ensure_ascii=False,indent=2)
print("PASSIVE TREE RENDERED:",PNG_PATH,"NODES:",len(nodes),"CONNECTIONS:",len(edges))
