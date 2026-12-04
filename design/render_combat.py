"""Render original, lightweight 2.5D combat sprites for Nighttail.
Run: blender-python design/render_combat.py
Blender supplies the camera, lights and eight real 3D poses. Web output is PNG.
"""
import bpy
import math
import os
from mathutils import Vector

OUT = os.path.abspath("nighttail/art/combat")
os.makedirs(OUT, exist_ok=True)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
scene = bpy.context.scene
scene.render.engine = "BLENDER_WORKBENCH"
scene.render.resolution_x = 192
scene.render.resolution_y = 192
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.film_transparent = True
scene.display.shading.light = "STUDIO"
scene.display.shading.studiolight_rotate_z = 0.6
scene.display.shading.color_type = "MATERIAL"
scene.display.shading.show_shadows = True
scene.display.shading.show_cavity = True
scene.display.shading.cavity_type = "BOTH"
scene.display.shading.background_type = "WORLD"
scene.world.color = (0.03, 0.02, 0.08)
scene.view_settings.view_transform = "Standard"


def material(name, color):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Roughness"].default_value = 0.48
    return m


def part(name, location, scale, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, location=location)
    ob = bpy.context.object
    ob.name = name
    ob.scale = scale
    ob.data.materials.append(mat)
    for poly in ob.data.polygons:
        poly.use_smooth = True
    return ob


def rod(name, a, b, radius, mat):
    a, b = Vector(a), Vector(b)
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=radius, depth=(b-a).length, location=(a+b)/2)
    ob = bpy.context.object
    ob.name = name
    ob.rotation_euler = (b-a).to_track_quat("Z", "Y").to_euler()
    ob.data.materials.append(mat)
    return ob


def cube(name, location, scale, mat, bevel=0.04):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    ob = bpy.context.object
    ob.name = name
    ob.scale = scale
    ob.data.materials.append(mat)
    mod = ob.modifiers.new("soft painted edges", "BEVEL")
    mod.width = bevel
    mod.segments = 2
    ob.modifiers.new("weighted normals", "WEIGHTED_NORMAL")
    return ob


def setup(story):
    for ob in list(bpy.data.objects):
        if ob.type not in {"CAMERA", "LIGHT"}:
            bpy.data.objects.remove(ob, do_unlink=True)
    dark = material("ink", (0.055, 0.045, 0.10))
    cyan = material("cyan blade", (0.15, 0.9, 1.0))
    if story == 2:
        body = material("porcelain armour", (0.88, 0.87, 0.98))
        accent = material("pink circuit", (0.95, 0.22, 0.52))
        skin = material("runner face", (0.68, 0.47, 0.42))
    else:
        body = material("courier fur", (0.42 if story == 0 else 0.28, 0.19, 0.12))
        accent = material("blue scarf", (0.08, 0.30, 0.72))
        skin = material("warm muzzle", (0.64, 0.43, 0.28))
    return dark, body, accent, skin, cyan


POSES = [
    # hip, front hand, back hand, lean, front foot, back foot, blade angle
    (1.20, (0.35,-0.15,1.72), (-0.20,0.10,1.62), 0.00, (0.24,0,0.18), (-0.25,0,0.18), -20),
    (1.16, (0.42,-0.15,1.62), (-0.26,0.10,1.53), 0.07, (0.34,0,0.18), (-0.30,0,0.22), -5),
    (1.18, (-0.32,-0.12,2.12), (-0.50,0.08,1.82), -0.14, (0.18,0,0.18), (-0.34,0,0.18), 65),
    (1.05, (0.78,-0.18,1.37), (0.05,0.10,1.50), 0.25, (0.52,0,0.18), (-0.40,0,0.18), -48),
    (1.08, (0.70,-0.18,1.95), (0.05,0.10,1.75), 0.15, (0.45,0,0.18), (-0.40,0,0.22), 15),
    (1.00, (0.92,-0.20,1.25), (0.10,0.10,1.35), 0.32, (0.62,0,0.18), (-0.45,0,0.18), -75),
    (1.13, (0.22,-0.15,1.82), (-0.30,0.10,1.62), 0.02, (0.28,0,0.18), (-0.30,0,0.18), 35),
    (1.20, (0.35,-0.15,1.72), (-0.20,0.10,1.62), 0.00, (0.24,0,0.18), (-0.25,0,0.18), -20),
]


def character(story, frame):
    dark, body, accent, skin, cyan = setup(story)
    hip, hand, back_hand, lean, foot, back_foot, angle = POSES[frame]
    # Three-quarter side-on construction keeps silhouettes readable at game size.
    part("hips", (0, 0, hip), (0.28, 0.20, 0.24), dark)
    chest = (lean, 0, hip + 0.47)
    part("chest", chest, (0.34, 0.22, 0.40), body)
    head = (lean + 0.03, -0.01, hip + 0.98)
    part("head", head, (0.25, 0.21, 0.27), body)
    part("muzzle", (head[0]+0.19, -0.14, head[2]-0.05), (0.16, 0.10, 0.11), skin)
    if story != 2:
        part("ear near", (head[0]-0.16, -0.13, head[2]+0.16), (0.10, 0.07, 0.13), skin)
        part("ear far", (head[0]+0.13, 0.10, head[2]+0.16), (0.10, 0.07, 0.13), skin)
        part("tail", (-0.40, 0.08, hip+0.13), (0.31, 0.08, 0.08), body)
    else:
        part("hair crest", (head[0]-0.13, 0.02, head[2]+0.20), (0.23, 0.16, 0.12), accent)
    # Mask, bright eye, armour and scarf separate the fighter from the background.
    part("mask", (head[0]+0.10, -0.185, head[2]+0.035), (0.16, 0.035, 0.08), dark)
    part("eye", (head[0]+0.17, -0.219, head[2]+0.06), (0.032, 0.018, 0.025), cyan)
    cube("chest armour", (chest[0]+0.10, -0.19, chest[2]), (0.30, 0.06, 0.42), accent)
    part("scarf knot", (chest[0]-0.18, 0.02, chest[2]+0.29), (0.16, 0.16, 0.10), accent)
    scarf = cube("scarf tail", (chest[0]-0.42, 0.04, chest[2]+0.23), (0.52, 0.07, 0.14), accent)
    scarf.rotation_euler.y = -0.2 - frame * 0.025
    shoulder = (chest[0]+0.14, -0.16, chest[2]+0.24)
    elbow = ((shoulder[0]+hand[0])/2, -0.20, (shoulder[2]+hand[2])/2-0.04)
    rod("front upper arm", shoulder, elbow, 0.09, body)
    rod("front forearm", elbow, hand, 0.075, dark)
    part("front glove", hand, (0.11, 0.08, 0.10), accent)
    far_shoulder = (chest[0]-0.13, 0.12, chest[2]+0.22)
    rod("back upper arm", far_shoulder, back_hand, 0.085, body)
    part("back glove", back_hand, (0.10, 0.08, 0.10), dark)
    knee = ((hip+foot[0])/2+0.10, -0.09, (hip+foot[2])/2)
    rod("front thigh", (0.12, -0.08, hip), knee, 0.12, body)
    rod("front shin", knee, foot, 0.09, dark)
    part("front boot", (foot[0]+0.09, -0.08, foot[2]), (0.21, 0.12, 0.09), accent)
    back_knee = ((hip+back_foot[0])/2-0.12, 0.10, (hip+back_foot[2])/2)
    rod("back thigh", (-0.12, 0.08, hip), back_knee, 0.12, body)
    rod("back shin", back_knee, back_foot, 0.09, dark)
    part("back boot", (back_foot[0]+0.09, 0.10, back_foot[2]), (0.21, 0.12, 0.09), dark)
    # A physical, bevelled sword is posed for each frame; no painted 3D text.
    direction = Vector((math.cos(math.radians(angle)), 0, math.sin(math.radians(angle))))
    hilt = Vector(hand)
    blade = cube("cyan short sword", hilt + direction * 0.58, (1.20, 0.065, 0.10), cyan, 0.025)
    blade.rotation_euler.y = -math.radians(angle)
    guard = cube("sword guard", hilt + direction * 0.05, (0.09, 0.14, 0.28), dark, 0.02)
    guard.rotation_euler.y = -math.radians(angle)


bpy.ops.object.camera_add(location=(4.0, -10.0, 3.3))
camera = bpy.context.object
camera.rotation_euler = (Vector((0.15, 0, 1.30))-camera.location).to_track_quat("-Z", "Y").to_euler()
camera.data.type = "ORTHO"
camera.data.ortho_scale = 3.7
scene.camera = camera
for name, position, power, size in [("key", (1,-4,6), 650, 4), ("rim", (-3,2,4), 900, 3)]:
    bpy.ops.object.light_add(type="AREA", location=position)
    light = bpy.context.object
    light.name = name
    light.data.energy = power
    light.data.shape = "DISK"
    light.data.size = size
    light.rotation_euler = (Vector((0,0,1.2))-light.location).to_track_quat("-Z", "Y").to_euler()

for story in (0, 1, 2):
    for frame in range(8):
        character(story, frame)
        scene.render.filepath = os.path.join(OUT, f"story{story}-{frame:02d}.png")
        bpy.ops.render.render(write_still=True)
print("Rendered 24 transparent combat frames to", OUT)
