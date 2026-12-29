import bpy, math, os, sys, json

def arg_after(name, default):
    args = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
    return args[args.index(name)+1] if name in args else default

OUT=os.path.abspath(arg_after("--output","public/assets/monsters/ashen_brute"))
os.makedirs(OUT,exist_ok=True)
bpy.ops.object.select_all(action="SELECT"); bpy.ops.object.delete(use_global=False)

def mat(name,color,metal=0):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    bs=m.node_tree.nodes.get("Principled BSDF"); bs.inputs["Base Color"].default_value=(*color,1)
    bs.inputs["Metallic"].default_value=metal; bs.inputs["Roughness"].default_value=.78
    return m
skin=mat("Ashen stone",(0.19,.22,.20)); armor=mat("Dark armor",(.055,.065,.07),.25)
bone=mat("Old ivory",(.62,.52,.34)); ember=mat("Ember eyes",(.9,.10,.02),.1)

def pivot(name,loc,parent=None):
    o=bpy.data.objects.new(name,None); bpy.context.collection.objects.link(o); o.location=loc
    if parent: o.parent=parent
    return o
def sphere(name,loc,scale,ma,parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=1,location=loc)
    o=bpy.context.object; o.name=name; o.scale=scale; o.data.materials.append(ma)
    if parent: o.parent=parent; o.matrix_parent_inverse=parent.matrix_world.inverted()
    return o
def cone(name,loc,radius,depth,ma,parent=None):
    bpy.ops.mesh.primitive_cone_add(vertices=7,radius1=radius,radius2=.02,depth=depth,location=loc)
    o=bpy.context.object; o.name=name; o.data.materials.append(ma)
    if parent: o.parent=parent; o.matrix_parent_inverse=parent.matrix_world.inverted()
    return o

root=pivot("Creature_Root",(0,0,0))
torso=pivot("Torso_Pivot",(0,0,1.75),root)
sphere("Broad torso",(0,0,1.78),(.78,.48,.92),skin,torso)
sphere("Chest armor",(0,-.035,1.93),(.72,.49,.43),armor,torso)
head=pivot("Head_Pivot",(0,0,2.55),torso)
sphere("Head",(0,-.02,2.62),(.42,.39,.48),skin,head)
sphere("Jaw",(0,-.27,2.43),(.30,.20,.19),bone,head)
for x in (-.18,.18): sphere("Glowing eye",(x,-.37,2.68),(.065,.035,.055),ember,head)
for x,tilt in ((-.28,-.25),(.28,.25)):
    h=cone("Horn",(x,-.02,3.08),.16,.55,bone,head); h.rotation_euler[1]=tilt
arms=[]; legs=[]
for side in (-1,1):
    p=pivot("Arm_L" if side<0 else "Arm_R",(side*.70,0,2.25),torso)
    sphere("Upper arm",(side*.16,0,-.34),(.28,.31,.48),skin,p)
    sphere("Forearm bracer",(side*.19,-.015,-.76),(.30,.32,.40),armor,p)
    sphere("Fist",(side*.19,-.10,-1.02),(.27,.28,.25),skin,p)
    if side>0: sphere("Stone club",( .20,-.20,-1.35),(.27,.30,.43),bone,p)
    arms.append(p)
for side in (-1,1):
    p=pivot("Leg_L" if side<0 else "Leg_R",(side*.34,0,1.05),root)
    sphere("Thick leg",(0,0,-.36),(.30,.34,.52),skin,p)
    sphere("Foot",(0,-.18,-.78),(.31,.46,.20),armor,p); legs.append(p)

bpy.ops.object.camera_add(location=(4.8,-7.8,5.4))
camera=bpy.context.object; camera.rotation_euler=(-camera.location).to_track_quat("-Z","Y").to_euler()
camera.data.type="ORTHO"; camera.data.ortho_scale=4.15; bpy.context.scene.camera=camera
def light(name,loc,power,size):
    bpy.ops.object.light_add(type="AREA",location=loc); o=bpy.context.object; o.name=name
    o.data.energy=power; o.data.shape="DISK"; o.data.size=size
    o.rotation_euler=(-o.location).to_track_quat("-Z","Y").to_euler()
light("Key softbox",(1,-5,7),850,5); light("Rim light",(-4,2,5),1100,4)
scene=bpy.context.scene; scene.render.engine="BLENDER_EEVEE_NEXT"
scene.render.resolution_x=128; scene.render.resolution_y=160; scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG"; scene.render.image_settings.color_mode="RGBA"
scene.render.film_transparent=True; scene.render.fps=12; scene.world.color=(.08,.08,.08)
scene.view_settings.view_transform="Standard"

def key(o,f,loc=None,rot=None):
    if loc is not None: o.location=loc; o.keyframe_insert(data_path="location",frame=f)
    if rot is not None: o.rotation_euler=rot; o.keyframe_insert(data_path="rotation_euler",frame=f)
def animate(action,frames):
    for o in [root,torso,head,*arms,*legs]: o.animation_data_clear()
    if action=="idle":
        for f,bob in ((1,0),(3,.035),(5,0),(7,-.02),(9,0)):
            key(torso,f,(0,0,1.75+bob),(0,0,0)); key(head,f,(0,0,2.55+bob),(.025*math.sin(f),0,0))
    elif action=="walk":
        for f in range(1,13,2):
            phase=(f-1)/12*math.tau
            for i,p in enumerate(legs): key(p,f,rot=(.55*math.sin(phase+i*math.pi),0,0))
            for i,p in enumerate(arms): key(p,f,rot=(-.45*math.sin(phase+i*math.pi),0,0))
            key(torso,f,(0,0,1.75+.045*(1+math.cos(phase*2))),(.035*math.sin(phase),0,0))
    elif action=="attack":
        for f,swing,lean in ((1,0,0),(3,-.45,.18),(5,-1.35,-.12),(7,-.35,.12),(9,.25,0),(11,0,0)):
            key(arms[1],f,rot=(swing,0,0)); key(torso,f,(0,0,1.75),(lean,0,0))
            key(head,f,(0,0,2.55),(-lean*.5,0,0))
    for o in [root,torso,head,*arms,*legs]:
        if o.animation_data and o.animation_data.action:
            for fc in o.animation_data.action.fcurves:
                for kp in fc.keyframe_points: kp.interpolation="BEZIER"

actions={"idle":[1,3,5,7,9,11],"walk":[1,3,5,7,9,11],"attack":[1,3,5,7,9,11]}
for action,frames in actions.items():
    animate(action,frames)
    for d in range(8):
        root.rotation_euler[2]=d*math.tau/8
        for fi,frame in enumerate(frames):
            scene.frame_set(frame); root.rotation_euler[2]=d*math.tau/8
            scene.render.filepath=os.path.join(OUT,f"{action}_d{d:02d}_f{fi:02d}.png")
            bpy.ops.render.render(write_still=True)
with open(os.path.join(OUT,"sprite-metadata.json"),"w",encoding="utf-8") as f:
    json.dump({"name":"Ashen Brute","camera":"fixed three-quarter isometric","frameSize":[128,160],
      "directions":8,"animations":{a:{"frames":len(fs),"fps":12} for a,fs in actions.items()},
      "filenamePattern":"{animation}_d{direction:02d}_f{frame:02d}.png",
      "note":"Procedural prototype; combat integration intentionally separate."},f,indent=2)
print("Generated Ashen Brute sprites in",OUT)
