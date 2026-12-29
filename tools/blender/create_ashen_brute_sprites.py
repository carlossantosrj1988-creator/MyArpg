import bpy, math, os, json, subprocess
from array import array

# Reutiliza exatamente o modelo procedural atual e seu preview.
exec(compile(open("tools/blender/create_first_monster.py", encoding="utf-8").read(),
             "tools/blender/create_first_monster.py", "exec"))

OUT = os.path.abspath("public/assets/monsters/ashen_brute")
scene = bpy.context.scene
camera = scene.camera
scene.render.resolution_x = 192
scene.render.resolution_y = 256
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.film_transparent = True

# Rig procedural por pivôs: articulações rígidas, simples e reutilizáveis.
def empty(name, location):
    bpy.ops.object.empty_add(type="PLAIN_AXES", location=location)
    obj = bpy.context.object
    obj.name = name
    obj.empty_display_size = 0.12
    return obj

root = empty("RIG_ROOT", (0, 0, 0))
pivots = {
    "leg_l": empty("RIG_LEG_L", (-0.39, 0, 0.94)),
    "leg_r": empty("RIG_LEG_R", (0.39, 0, 0.94)),
    "arm_l": empty("RIG_ARM_L", (-0.72, 0, 2.42)),
    "arm_r": empty("RIG_ARM_R", (0.72, 0, 2.42)),
    "head": empty("RIG_HEAD", (0, 0, 2.68))
}
for pivot in pivots.values():
    world = pivot.matrix_world.copy()
    pivot.parent = root
    pivot.matrix_world = world

def belongs(name, prefixes):
    return any(name.startswith(prefix) for prefix in prefixes)

arm_prefixes = ("Shoulder mass", "Upper arm", "Forearm", "Spiked iron pauldron",
                "Pauldon spike", "Forearm iron plate", "Bracer rivet",
                "Knuckle fist", "Knuckle talon", "Maul haft", "Maul head",
                "Maul crown spike", "Maul side spike")
leg_prefixes = ("Heavy thigh", "Shin", "Iron greave", "Split-toe boot", "Boot spur")
head_prefixes = ("Neck", "Skull", "Lower jaw", "Iron face mask", "Eye socket",
                 "Burning eye", "Crown horn", "Jaw fang", "Forehead ridge")

meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
for obj in meshes:
    name = obj.name
    x = obj.matrix_world.translation.x
    target = None
    if belongs(name, arm_prefixes):
        target = pivots["arm_r" if x >= 0 else "arm_l"]
    elif belongs(name, leg_prefixes):
        target = pivots["leg_r" if x >= 0 else "leg_l"]
    elif belongs(name, head_prefixes):
        target = pivots["head"]
    if target is not None:
        world = obj.matrix_world.copy()
        obj.parent = target
        obj.matrix_world = world
    else:
        world = obj.matrix_world.copy()
        obj.parent = root
        obj.matrix_world = world

# Cada direção é uma orientação real do modelo, não espelhamento de imagem.
directions = ["e", "se", "s", "sw", "w", "nw", "n", "ne"]
frame_count = 8
temp_dir = "/tmp/ashen_brute_frames"
os.makedirs(temp_dir, exist_ok=True)

def reset_pose():
    root.location = (0, 0, 0)
    root.rotation_euler = (0, 0, 0)
    for pivot in pivots.values():
        pivot.rotation_euler = (0, 0, 0)

def pose_walk(frame):
    phase = 2 * math.pi * frame / frame_count
    swing = math.sin(phase) * 0.34
    pivots["leg_l"].rotation_euler[0] = swing
    pivots["leg_r"].rotation_euler[0] = -swing
    pivots["arm_l"].rotation_euler[0] = -swing * 0.58
    pivots["arm_r"].rotation_euler[0] = swing * 0.58
    pivots["head"].rotation_euler[0] = math.sin(phase * 2) * 0.025
    root.location.z = abs(math.sin(phase)) * 0.025

def pose_attack(frame):
    # Braço do malho recua, golpeia à frente e retorna.
    arm = [-0.08, -0.28, -0.62, -0.42, 0.34, 0.58, 0.30, 0.02][frame]
    pivots["arm_r"].rotation_euler[0] = arm
    pivots["arm_l"].rotation_euler[0] = [-0.02, -0.04, -0.08, -0.02, 0.12, 0.10, 0.04, 0][frame]
    pivots["head"].rotation_euler[0] = [0, -0.03, -0.07, -0.03, 0.10, 0.06, 0.02, 0][frame]
    root.rotation_euler[0] = [0, 0, -0.025, -0.015, 0.07, 0.035, 0.01, 0][frame]

def render_sheet(animation, direction_index):
    reset_pose()
    # Modelo originalmente olha para -Y; alinha-o ao vetor de cada direção.
    root.rotation_euler[2] = direction_index * math.pi / 4 + math.pi / 2
    frame_paths = []
    for frame in range(frame_count):
        if animation == "walk":
            pose_walk(frame)
        else:
            pose_attack(frame)
        path = os.path.join(temp_dir, f"{animation}_{direction_index}_{frame}.png")
        scene.render.filepath = path
        bpy.ops.render.render(write_still=True)
        frame_paths.append(path)

    sheet = bpy.data.images.new(f"{animation}_{directions[direction_index]}",
                                width=192 * frame_count, height=256, alpha=True)
    combined = array("f", [0.0]) * (192 * frame_count * 256 * 4)
    for frame, path in enumerate(frame_paths):
        image = bpy.data.images.load(path, check_existing=False)
        pixels = array("f", [0.0]) * (192 * 256 * 4)
        image.pixels.foreach_get(pixels)
        for row in range(256):
            src = row * 192 * 4
            dst = (row * 192 * frame_count + frame * 192) * 4
            combined[dst:dst + 192 * 4] = pixels[src:src + 192 * 4]
        bpy.data.images.remove(image)
    sheet.pixels.foreach_set(combined)
    sheet.filepath_raw = os.path.join(OUT, f"{animation}-{directions[direction_index]}.png")
    sheet.file_format = "PNG"
    sheet.save()
    bpy.data.images.remove(sheet)
    for path in frame_paths:
        os.remove(path)
    print("Generated", animation, directions[direction_index])

for index in range(8):
    render_sheet("walk", index)
for index in range(8):
    render_sheet("attack", index)

metadata = {
    "name": "Ashen Brute",
    "stage": "rigged-8-direction-animation",
    "camera": "fixed three-quarter isometric",
    "frameSize": [192, 256],
    "framesPerDirection": frame_count,
    "directions": directions,
    "animations": {
        "walk": {"frames": frame_count, "fps": 12, "loop": True},
        "attack": {"frames": frame_count, "fps": 12, "loop": False, "impactFrame": 4}
    },
    "note": "Rig procedural por pivôs rígidos; spritesheets renderizados do modelo 3D em oito orientações."
}
with open(os.path.join(OUT, "sprite-metadata.json"), "w", encoding="utf-8") as f:
    json.dump(metadata, f, indent=2, ensure_ascii=False)
print("Ashen Brute: rig and 8-direction sprite sheets generated.")
