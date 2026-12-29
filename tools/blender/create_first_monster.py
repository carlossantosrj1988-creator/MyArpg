import bpy, math, os, sys, json
from mathutils import Vector

def arg_after(name, default):
    args = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
    return args[args.index(name)+1] if name in args else default

OUT = os.path.abspath(arg_after("--output", "public/assets/monsters/ashen_brute"))
os.makedirs(OUT, exist_ok=True)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)

def material(name, color, metallic=0.0, roughness=0.72, emission=None):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    m.use_nodes = True
    bs = m.node_tree.nodes.get("Principled BSDF")
    bs.inputs["Base Color"].default_value = (*color, 1)
    bs.inputs["Metallic"].default_value = metallic
    bs.inputs["Roughness"].default_value = roughness
    if emission:
        bs.inputs["Emission Color"].default_value = (*emission, 1)
        bs.inputs["Emission Strength"].default_value = 2.2
    return m

stone = material("Charred volcanic hide", (0.105, 0.125, 0.12), roughness=0.9)
stone_light = material("Raised ash-grey plates", (0.22, 0.245, 0.22), roughness=0.82)
armor = material("Blackened iron", (0.035, 0.045, 0.052), metallic=0.58, roughness=0.42)
iron_edge = material("Worn iron edges", (0.22, 0.19, 0.15), metallic=0.72, roughness=0.38)
bone = material("Aged bone", (0.48, 0.39, 0.27), roughness=0.8)
cloth = material("Tattered dark leather", (0.075, 0.035, 0.025), roughness=0.95)
ember = material("Molten orange eyes", (0.9, 0.075, 0.008), roughness=0.25, emission=(1.0, 0.035, 0.002))
rune = material("Dull ember seams", (0.35, 0.045, 0.008), roughness=0.5, emission=(0.45, 0.018, 0.001))

def ico(name, loc, scale, mat, subdivisions=1):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=subdivisions, radius=1, location=loc)
    o = bpy.context.object
    o.name = name
    o.scale = scale
    o.data.materials.append(mat)
    return o

def cube(name, loc, scale, mat, bevel=0.06):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.name = name
    o.dimensions = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(mat)
    if bevel:
        mod = o.modifiers.new("Chipped bevels", "BEVEL")
        mod.width = bevel
        mod.segments = 1
        o.modifiers.new("Weighted corner normals", "WEIGHTED_NORMAL")
    return o

def spike(name, base, tip, radius, mat, vertices=7):
    a, b = Vector(base), Vector(tip)
    direction = b - a
    mid = (a + b) * 0.5
    bpy.ops.mesh.primitive_cone_add(vertices=vertices, radius1=radius, radius2=0.006,
                                   depth=direction.length, location=mid)
    o = bpy.context.object
    o.name = name
    o.rotation_euler = direction.to_track_quat("Z", "Y").to_euler()
    o.data.materials.append(mat)
    return o

def limb(name, a, b, radius_a, radius_b, mat, vertices=9):
    p1, p2 = Vector(a), Vector(b)
    d = p2 - p1
    bpy.ops.mesh.primitive_cone_add(vertices=vertices, radius1=radius_a, radius2=radius_b,
                                   depth=d.length, location=(p1+p2)*0.5)
    o = bpy.context.object
    o.name = name
    o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    o.data.materials.append(mat)
    return o

# The creature faces -Y. Its silhouette is deliberately top-heavy and asymmetrical.
# Legs: short, massive and planted.
for side in (-1, 1):
    x = side * 0.39
    ico("Heavy thigh", (x, 0.015, 0.94), (0.34, 0.39, 0.55), stone, 2)
    limb("Shin", (x, -0.005, 0.78), (x*1.08, -0.015, 0.30), 0.27, 0.22, stone_light)
    cube("Iron greave", (x*1.08, -0.245, 0.49), (0.34, 0.16, 0.48), armor, 0.055)
    ico("Split-toe boot", (x*1.08, -0.22, 0.19), (0.34, 0.48, 0.18), armor, 1)
    spike("Boot spur", (x*1.08, 0.05, 0.23), (x*1.08, 0.34, 0.12), 0.10, iron_edge)

# Torso: hunched shoulders, narrow waist, heavy chest.
ico("Abdomen", (0, 0.015, 1.68), (0.55, 0.40, 0.64), stone, 2)
ico("Barrel chest", (0, -0.005, 2.18), (0.82, 0.48, 0.66), stone_light, 2)
ico("Upper back hump", (0, 0.28, 2.43), (0.66, 0.38, 0.53), stone, 1)
# Chest cuirass split into angular plates, with a glowing central fracture.
cube("Chest cuirass", (0, -0.405, 2.12), (1.10, 0.16, 0.56), armor, 0.12)
for side in (-1, 1):
    plate = cube("Ribbed chest plate", (side*0.30, -0.505, 2.14), (0.42, 0.07, 0.42), iron_edge, 0.045)
    plate.rotation_euler[1] = side * -0.16
ico("Furnace core", (0, -0.53, 2.10), (0.105, 0.045, 0.14), ember, 1)
for z in (1.83, 1.96, 2.26, 2.39):
    cube("Cuirass rivet", (0, -0.56, z), (0.045, 0.025, 0.045), bone, 0.01)

# Belt and hanging torn hide.
cube("Heavy waist belt", (0, -0.02, 1.42), (0.92, 0.53, 0.18), armor, 0.05)
cube("Belt buckle", (0, -0.31, 1.43), (0.20, 0.055, 0.19), iron_edge, 0.025)
for side in (-1, 1):
    flap = cube("Tattered waist guard", (side*0.28, -0.29, 1.16), (0.34, 0.12, 0.49), cloth, 0.025)
    flap.rotation_euler[1] = side * 0.12
    spike("Waist bone shard", (side*0.40, -0.24, 1.31), (side*0.53, -0.27, 1.02), 0.075, bone)

# Arms: one armored shield-like forearm, one oversized club arm.
for side in (-1, 1):
    shoulder = (side*0.72, 0.0, 2.42)
    elbow = (side*0.94, -0.015, 1.92)
    wrist = (side*1.00, -0.10, 1.47)
    ico("Shoulder mass", shoulder, (0.43, 0.43, 0.46), stone, 1)
    limb("Upper arm", shoulder, elbow, 0.32, 0.27, stone_light)
    limb("Forearm", elbow, wrist, 0.30, 0.25, stone)
    # Angular shoulder pauldron and riveted bracer.
    pauldron = cube("Spiked iron pauldron", (side*0.76, -0.31, 2.48), (0.66, 0.22, 0.38), armor, 0.10)
    pauldron.rotation_euler[1] = side * -0.16
    spike("Pauldron spike", (side*0.78, -0.28, 2.65), (side*0.83, -0.31, 3.02), 0.13, bone)
    bracer = cube("Forearm iron plate", (side*0.98, -0.31, 1.79), (0.42, 0.15, 0.48), armor, 0.07)
    bracer.rotation_euler[1] = side * 0.18
    for z in (1.64, 1.82, 1.98):
        ico("Bracer rivet", (side*0.98, -0.405, z), (0.045, 0.025, 0.045), iron_edge, 1)
    ico("Knuckle fist", wrist, (0.29, 0.31, 0.27), stone_light, 1)
    for j in range(3):
        spike("Knuckle talon", (side*1.0 + (j-1)*0.13, -0.31, 1.40),
              (side*1.0 + (j-1)*0.17, -0.50, 1.23), 0.065, bone)

# Oversized crude stone-and-bone maul in the right hand.
limb("Maul haft", (1.02, -0.16, 1.43), (1.20, -0.20, 0.78), 0.085, 0.105, cloth, 7)
ico("Maul head", (1.22, -0.20, 0.70), (0.31, 0.27, 0.38), bone, 1)
spike("Maul crown spike", (1.22, -0.20, 0.95), (1.22, -0.20, 1.27), 0.11, iron_edge)
spike("Maul side spike", (1.45, -0.20, 0.72), (1.70, -0.20, 0.82), 0.10, iron_edge)

# Head: small, recessed and brutal, with a heavy brow and split jaw.
ico("Neck", (0, -0.005, 2.68), (0.36, 0.36, 0.36), stone, 1)
ico("Skull", (0, -0.075, 3.02), (0.43, 0.39, 0.48), stone_light, 2)
ico("Lower jaw", (0, -0.32, 2.78), (0.34, 0.22, 0.20), bone, 1)
cube("Iron face mask", (0, -0.405, 2.91), (0.64, 0.12, 0.22), armor, 0.045)
for side in (-1, 1):
    # Deep eye socket rim, then a small bright ember set back inside.
    ico("Eye socket", (side*0.18, -0.435, 3.08), (0.13, 0.075, 0.12), armor, 1)
    ico("Burning eye", (side*0.18, -0.50, 3.08), (0.055, 0.035, 0.045), ember, 1)
    spike("Crown horn", (side*0.27, 0.015, 3.30), (side*0.43, 0.07, 3.82), 0.15, bone)
    spike("Jaw fang", (side*0.16, -0.49, 2.80), (side*0.18, -0.51, 2.63), 0.065, bone)
# A central forehead ridge and scars make the face readable at small size.
spike("Forehead ridge", (0, -0.39, 3.18), (0, -0.43, 3.48), 0.09, iron_edge)
for side in (-1, 1):
    spike("Back shoulder spine", (side*0.48, 0.22, 2.65), (side*0.68, 0.38, 2.98), 0.11, bone)

# Small ember cracks on the front torso.
for side in (-1, 1):
    limb("Molten chest scar", (side*0.12, -0.57, 2.30), (side*0.05, -0.575, 2.00), 0.018, 0.008, rune, 5)

# Camera and dramatic but readable lighting.
def aim(obj, point):
    obj.rotation_euler = (Vector(point) - obj.location).to_track_quat("-Z", "Y").to_euler()

bpy.ops.object.camera_add(location=(4.5, -8.5, 4.6))
camera = bpy.context.object
aim(camera, (0, 0, 1.95))
camera.data.type = "ORTHO"
camera.data.ortho_scale = 4.45
bpy.context.scene.camera = camera

def area_light(name, loc, power, size, color):
    bpy.ops.object.light_add(type="AREA", location=loc)
    o = bpy.context.object
    o.name = name
    o.data.energy = power
    o.data.shape = "DISK"
    o.data.size = size
    o.data.color = color
    aim(o, (0, 0, 1.8))

area_light("Warm key", (1.5, -5.0, 6.5), 1050, 4.0, (1.0, 0.78, 0.56))
area_light("Cold rim", (-4.0, 1.5, 4.8), 1350, 3.0, (0.42, 0.58, 1.0))
area_light("Front fill", (4.0, -3.0, 2.8), 420, 3.0, (0.75, 0.82, 1.0))

scene = bpy.context.scene
engine_items = {item.identifier for item in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items}
scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in engine_items else "BLENDER_EEVEE"
scene.render.resolution_x = 384
scene.render.resolution_y = 512
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.film_transparent = True
scene.render.resolution_percentage = 100
scene.render.fps = 12
scene.world.color = (0.025, 0.025, 0.025)
scene.view_settings.view_transform = "Standard"
scene.view_settings.look = "AgX - Medium High Contrast" if "AgX - Medium High Contrast" in [x.name for x in scene.view_settings.bl_rna.properties["look"].enum_items] else "None"

# Stage 1B: high-resolution static concept render only. No animation or gameplay changes.
scene.frame_set(1)
scene.render.filepath = os.path.join(OUT, "ashen_brute_idle_preview.png")
bpy.ops.render.render(write_still=True)

with open(os.path.join(OUT, "sprite-metadata.json"), "w", encoding="utf-8") as f:
    json.dump({
        "name": "Ashen Brute",
        "stage": "static-model-refinement",
        "camera": "fixed three-quarter isometric",
        "frameSize": [384, 512],
        "directions": 1,
        "animations": {},
        "filename": "ashen_brute_idle_preview.png",
        "note": "Etapa 1B: modelo estático refinado em alta resolução. Ainda não integrado ao combate."
    }, f, indent=2, ensure_ascii=False)
print("Generated refined static Ashen Brute preview in", OUT)
