"""Rebuild the original Kyzenn character rig and opening/return source scene.

Run from the portfolio root with Blender 4.5+ in background mode:
blender -b -t 4 -P art/build-cinematic.py
"""
from pathlib import Path
from math import cos, pi, sin, sqrt
from random import Random

import bpy
from mathutils import Matrix, Vector

ROOT = Path.cwd()
RANDOM = Random(470)
V = Vector


def material(name, color, roughness=.78, metallic=0):
    value = bpy.data.materials.new(name)
    value.diffuse_color = (*color, 1)
    value.use_nodes = True
    shader = value.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Metallic"].default_value = metallic
    return value


def mesh(name, verts, faces, surface, smooth=True):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    data.materials.append(surface)
    for polygon in data.polygons:
        polygon.use_smooth = smooth
    return obj


def shell(name, rings, surface, sides=12, wrinkles=0):
    # Each ring is a center and a pair of radii in its local cross section.
    axis = (V(rings[-1][0]) - V(rings[0][0])).normalized()
    across = V((1, 0, 0))
    across = (across - across.dot(axis) * axis).normalized()
    depth = axis.cross(across)
    verts = []
    for j, (center, width, height) in enumerate(rings):
        for i in range(sides):
            angle = i * 2 * pi / sides
            fold = 1 + wrinkles * sin(5 * angle + j * .7)
            verts.append(V(center) + fold * (across * cos(angle) * width + depth * sin(angle) * height))
    faces = [tuple(reversed(range(sides)))]
    for j in range(len(rings) - 1):
        for i in range(sides):
            a, b = j * sides + i, j * sides + (i + 1) % sides
            faces.append((a, b, b + sides, a + sides))
    faces.append(tuple(range(len(verts) - sides, len(verts))))
    return mesh(name, verts, faces, surface)


def ease(value):
    x = max(0, min(1, value))
    return x * x * (3 - 2 * x)


def bend_joint(hip, ankle, upper=.425, lower=.417, plane=V((0, 1, 0))):
    delta = ankle - hip
    distance = max(.04, min(delta.length, upper + lower - .001))
    axis = delta.normalized()
    plane = (plane - axis * axis.dot(plane)).normalized()
    along = (upper * upper - lower * lower + distance * distance) / (2 * distance)
    return hip + axis * along + plane * sqrt(max(0, upper * upper - along * along))


bpy.ops.wm.read_factory_settings(use_empty=True)
with bpy.data.libraries.load(str(ROOT / "art/portal-lighting.blend"), link=False) as (source, dest):
    dest.scenes = ["Portfolio | Portal studies"] if "Portfolio | Portal studies" in source.scenes else source.scenes[:1]
stage = dest.scenes[0]
bpy.context.window.scene = stage
stage.name = "Beyond the Interface | Cinematic source"
stage.render.fps = 24
stage.frame_end = 96

cloth = material("Charcoal wool", (.032, .041, .049))
coat = material("Waxed graphite cloak", (.037, .046, .054), .64)
seam = material("Worn coat edging", (.044, .056, .068), .72)
leather = material("Boot and glove leather", (.018, .023, .028), .58)
steel = material("Cold edge steel", (.42, .57, .68), .27, .57)
stone_mat = material("Fractured basalt", (.095, .112, .125), .94)

rest = {
    "hips": ((0, 0, .92), (0, 0, 1.08), None),
    "chest": ((0, 0, 1.08), (0, 0, 1.45), "hips"),
    "head": ((0, .014, 1.45), (0, .026, 1.71), "chest"),
    "cloak_top": ((0, -.105, 1.43), (0, -.21, .94), "chest"),
    "cloak_hem": ((0, -.21, .94), (0, -.285, .48), "cloak_top"),
}
for side, sign in (("L", -1), ("R", 1)):
    x = sign * .102
    rest[f"thigh.{side}"] = ((x, 0, .92), (x, .022, .502), "hips")
    rest[f"shin.{side}"] = ((x, .022, .502), (x, .012, .092), f"thigh.{side}")
    rest[f"boot.{side}"] = ((x, .012, .092), (x, .15, .075), f"shin.{side}")
    x = sign * .215
    rest[f"arm.{side}"] = ((x, 0, 1.397), (x + .025 * sign, .006, 1.12), "chest")
    rest[f"forearm.{side}"] = ((x + .025 * sign, .006, 1.12), (x + .027 * sign, .032, .875), f"arm.{side}")
    rest[f"hand.{side}"] = ((x + .027 * sign, .032, .875), (x + .027 * sign, .035, .792), f"forearm.{side}")

rig = bpy.data.objects.new("Wayfarer", bpy.data.armatures.new("Wayfarer skeleton"))
bpy.context.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
rig.select_set(True)
bpy.ops.object.mode_set(mode="EDIT")
for name, (head, tail, parent) in rest.items():
    bone = rig.data.edit_bones.new(name)
    bone.head, bone.tail = head, tail
    if parent:
        bone.parent = rig.data.edit_bones[parent]
bpy.ops.object.mode_set(mode="OBJECT")
parts = []


def skin(obj, joint):
    # Solid items keep a rigid bind around that real armature joint.
    group = obj.vertex_groups.new(name=joint)
    group.add(list(range(len(obj.data.vertices))), 1, "REPLACE")
    mod = obj.modifiers.new("Wayfarer rig", "ARMATURE")
    mod.object = rig
    obj.parent = rig
    parts.append(obj)
    return obj


def sleeve(name, joint, radii, surface, wrinkles=.045):
    start, end = map(V, rest[joint][:2])
    rings = [(start.lerp(end, t), x, y) for t, x, y in radii]
    return skin(shell(name, rings, surface, wrinkles=wrinkles), joint)


skin(shell("Layered canvas chest", [
    ((0, -.005, .90), .15, .10), ((0, 0, 1.02), .164, .106),
    ((0, .004, 1.18), .178, .11), ((0, .001, 1.36), .217, .112),
    ((0, -.004, 1.43), .183, .102), ((0, .009, 1.49), .105, .078),
], cloth, wrinkles=.035), "chest")
skin(shell("Double wrap sash", [
    ((0, -.003, .951), .164, .112), ((0, 0, .982), .172, .12),
    ((0, 0, 1.011), .169, .118), ((0, 0, 1.034), .161, .115),
], seam, wrinkles=.056), "hips")
skin(shell("Deep travelling hood", [
    ((0, -.024, 1.421), .112, .094), ((0, .019, 1.489), .106, .103),
    ((0, .025, 1.566), .102, .108), ((0, .010, 1.644), .086, .098),
    ((0, -.008, 1.696), .052, .064), ((0, -.023, 1.720), .018, .022),
], coat, sides=16, wrinkles=.04), "head")
skin(shell("Shadow inset beneath hood", [
    ((0, .075, 1.48), .053, .034), ((0, .092, 1.535), .067, .046),
    ((0, .086, 1.606), .061, .041), ((0, .066, 1.639), .032, .027),
], leather), "head")

for side, sign in (("L", -1), ("R", 1)):
    sleeve("Travel trousers " + side, f"thigh.{side}", [(-.13,.088,.096),(.2,.09,.091),(.62,.074,.075),(1.12,.052,.058)], cloth)
    sleeve("Wrapped calf " + side, f"shin.{side}", [(-.11,.058,.060),(.15,.062,.066),(.56,.053,.047),(.93,.043,.052),(1.1,.048,.055)], leather)
    sleeve("Split-toe boot " + side, f"boot.{side}", [(-.43,.036,.056),(-.11,.053,.064),(.45,.053,.043),(1.13,.042,.032),(1.28,.025,.022)], leather)
    sleeve("Coat sleeve " + side, f"arm.{side}", [(-.23,.062,.065),(.05,.073,.077),(.48,.063,.065),(1.12,.047,.049)], coat)
    sleeve("Gauntlet " + side, f"forearm.{side}", [(-.13,.051,.053),(.3,.055,.053),(.65,.044,.043),(1.08,.031,.035)], seam)
    sleeve("Closed glove " + side, f"hand.{side}", [(-.15,.029,.035),(.18,.037,.034),(.72,.036,.028),(1.12,.024,.024)], leather)

# Open, overlapping cloth falls behind the shoulders. Both panels use soft
# blending between the shoulder and hem bones, so the folds stay connected.
for sign, suffix in ((-1, "L"), (1, "R")):
    verts, faces = [], []
    cols, rows = 13, 16
    for j in range(rows):
        t = j / (rows - 1)
        for i in range(cols):
            s = i / (cols - 1)
            x = sign * (.009 + s * (.234 + .09*t - .035*t*t)) + .043 * t*t
            y = -.095 - .185*t - .055*t*t + (.015+.029*t) * cos(s * 6*pi + t * .9)
            z = 1.456 - t*(.93 + .039*cos(s * 4*pi))
            verts.append((x, y, z))
            if i and j:
                k = j*cols+i
                faces.append((k-cols-1,k-cols,k,k-1) if sign > 0 else (k-1,k,k-cols,k-cols-1))
    obj = mesh("Folded cloak " + suffix, verts, faces, coat)
    top = obj.vertex_groups.new(name="cloak_top")
    hem = obj.vertex_groups.new(name="cloak_hem")
    for j in range(rows):
        weight = ease((j/(rows-1) - .28) / .52)
        for i in range(cols):
            top.add([j*cols+i], 1-weight, "REPLACE")
            hem.add([j*cols+i], weight, "REPLACE")
    obj.modifiers.new("Weighted cloak", "ARMATURE").object = rig
    obj.parent = rig
    parts.append(obj)

# The hilt and blade share the right hand's bind transform in every clip.
hand = V(rest["hand.R"][0]).lerp(V(rest["hand.R"][1]), .49)
direction = V((-.015, -.37, -.93)).normalized()
axis_x = V((1, 0, 0))
axis_y = direction.cross(axis_x).normalized()
blade_verts = []
for along, bend, half_width, half_height in ((.082,0,.016,.004),(.31,.012,.014,.0038),(.61,.043,.010,.003),(.78,.065,.001,.0008)):
    mid = hand + direction*along + axis_y*bend
    blade_verts.extend([mid+axis_y*half_width,mid+axis_x*half_height,mid-axis_y*half_width,mid-axis_x*half_height])
skin(mesh("Tapered curved blade", blade_verts,
          [(0,3,2,1)] + [(j*4+i,j*4+(i+1)%4,(j+1)*4+(i+1)%4,(j+1)*4+i) for j in range(3) for i in range(4)]
          + [(12,13,14,15)], steel, smooth=False), "hand.R")
skin(shell("Wrapped hilt", [(hand+direction*t,.016,.021) for t in (-.142,-.126,-.085,-.03,.062,.078)], leather), "hand.R")
skin(shell("Oval guard", [(hand+direction*t,.039,.034) for t in (.07,.078,.09)], seam), "hand.R")

stone_vertices = []
sides=14
rings=((0,.52),(.055,.57),(.16,.54),(.28,.42),(.38,.34),(.43,.23))
for j, (z, radius) in enumerate(rings):
    for i in range(sides):
        angle = i*2*pi/sides + j*.25
        bias = 1 + .14*cos(3*angle) - .08*sin(5*angle)
        r=radius * bias * RANDOM.uniform(.89,1.18)
        stone_vertices.append((r*cos(angle)+.025*j, r*sin(angle)*.75, z + (RANDOM.random()-.5)*(.06+.012*j)))
stone_faces=[]
for j in range(len(rings)-1):
    for i in range(sides):
        a,b=j*sides+i,j*sides+(i+1)%sides
        c,d=b+sides,a+sides
        stone_faces.extend(((a,b,d),(b,c,d)) if (j+i)%2 else ((a,b,c),(a,c,d)))
top=(len(rings)-1)*sides
stone_vertices.append((.11,0,.44))
stone_faces.extend((len(stone_vertices)-1,top+i,top+(i+1)%sides) for i in range(sides))
stone = mesh("Finale basalt",stone_vertices,stone_faces,stone_mat,smooth=False)
stone.location=(1.0,3.0,0)


def solve_pose(kind, t):
    stepping = kind in {"Walk", "Brace", "Return"}
    gust = kind in {"Brace", "BraceIdle"}
    finish = ease(t/.58) if kind == "Kneel" else (1 if kind == "Rest" else 0)
    plant = ease((t-.61)/.22) if kind == "Kneel" else (1 if kind == "Rest" else 0)
    phase = t % 1
    breath = sin(t*2*pi) * .007
    sway = sin(phase*2*pi)*.025 if stepping else 0
    hip = V((sway, -.043*finish, .885 - .403*finish + (cos(phase*4*pi)*.021 if stepping else breath)))
    rib = hip + V((-.004, .063*gust + .11*finish, .182))
    neck = rib + V((0,.052*gust+.075*finish,.32-.03*finish))
    head = neck + V((0,.029+.085*finish,.205-.022*finish))
    points = {
        "hips": (hip,rib), "chest": (rib,neck), "head": (neck,head),
        "cloak_top": (neck+V((0,-.105,.004)), rib+V((.035*cos(t*2*pi),-.218-.14*gust,-.189))),
    }
    cloth_bend = points["cloak_top"][1]
    points["cloak_hem"] = (cloth_bend,cloth_bend+V((.045*sin(t*2*pi),-.125-.17*gust,-.42+.09*gust+.11*finish)))
    for side, sign in (("L",-1),("R",1)):
        k = (phase + (.5 if sign==1 else 0)) % 1
        if stepping:
            # The stance foot travels back at constant speed relative to the
            # pelvis. Its swing uses an eased return with a single vertical arc.
            span=.38 if gust else .48
            if k < .59:
                foot_y=span*(.5-k/.59)
                lift=0
            else:
                s=(k-.59)/.41
                foot_y=span*(ease(s)-.5)
                lift=.135*sin(pi*s)**2
        else:
            foot_y, lift = (.06*sign,0)
        foot_y += (.43 if sign<0 else -.445)*finish
        ankle = V((sign*(.102+.023*finish),foot_y,.081+lift + .03*(sign>0)*finish))
        joint = hip + V((sign*.102,0,0))
        knee = bend_joint(joint,ankle)
        if sign > 0:
            knee = knee.lerp(V((.122,.037,.081)),finish)
        points[f"thigh.{side}"]=(joint,knee)
        points[f"shin.{side}"]=(knee,ankle)
        points[f"boot.{side}"]=(ankle,ankle+V((0,.145,-.022+.04*lift)))
        shoulder=neck+V((sign*.215,0,-.061))
        swing=(sin(phase*2*pi)*.091*sign if stepping else breath)
        elbow=shoulder+V((sign*(.038-.017*finish),swing+.079*gust+.118*finish,-.25+.024*finish))
        wrist=elbow+V((-sign*.012,swing*.52+.11*gust+.16*finish,-.214+.118*finish))
        if sign>0 and finish:
            wrist = wrist.lerp(shoulder+V((.055,.31+.09*plant,.169-.043*plant)),finish)
            elbow = bend_joint(shoulder,wrist,.278,.243,V((.7,0,-1)))
        points[f"arm.{side}"]=(shoulder,elbow)
        points[f"forearm.{side}"]=(elbow,wrist)
        points[f"hand.{side}"]=(wrist,wrist+V((0,.022+.036*plant*(sign>0),-.082)))
    return points


for kind, frames in (("Idle",48),("Walk",24),("Brace",24),("BraceIdle",36),("Return",24),("Kneel",84),("Rest",48)):
    action=bpy.data.actions.new(kind)
    rig.animation_data_create().action=action
    for frame in range(frames+1):
        t=frame/frames
        points=solve_pose(kind,t)
        matrices={}
        for joint, (head,tail) in points.items():
            pb=rig.pose.bones[joint]
            base=pb.bone.matrix_local
            axis=base.to_quaternion() @ V((0,1,0))
            rotation=axis.rotation_difference((tail-head).normalized()) @ base.to_quaternion()
            pose=Matrix.Translation(head) @ rotation.to_matrix().to_4x4()
            if pb.parent:
                pb.matrix_basis=pb.bone.convert_local_to_pose(pose,base,
                    parent_matrix=matrices[pb.parent.name],parent_matrix_local=pb.parent.bone.matrix_local,invert=True)
            else:
                pb.matrix_basis=pb.bone.convert_local_to_pose(pose,base,invert=True)
            matrices[joint]=pose
            pb.rotation_mode="QUATERNION"
            for channel in ("location","rotation_quaternion"):
                pb.keyframe_insert(channel,frame=frame+1,group=joint)
    rig.animation_data.action=None
    track=rig.animation_data.nla_tracks.new()
    track.name=kind
    track.strips.new(kind,1,action)
    track.mute=True

bpy.ops.object.select_all(action="DESELECT")
for obj in [rig, stone, *parts]:
    obj.select_set(True)
bpy.context.view_layer.objects.active=rig
# NLA tracks group the clips by name for glTF. All tracks start at frame 1.
for track in rig.animation_data.nla_tracks:
    track.mute=False
stone.location=(0,0,0)
bpy.ops.export_scene.gltf(filepath=str(ROOT/"public/cinematic/wayfarer.glb"),export_format="GLB",
                          use_selection=True,export_animation_mode="NLA_TRACKS",export_yup=True)
# Source-only blocking and camera markers. Runtime re-times the same clips
# against page progress, so these keys do not ship in the GLB.
source_starts = {"Idle":1,"Walk":36,"Brace":84,"Return":145,"Kneel":183,"Rest":267}
for track in rig.animation_data.nla_tracks:
    track.mute = track.name not in source_starts
    if not track.mute:
        track.strips[0].frame_start = source_starts[track.name]

path = bpy.data.objects.new("Cinematic blocking path", None)
stage.collection.objects.link(path)
rig.parent = path
stone.location=(1.22,3.02,0)
for frame, xyz, yaw in (
    (1,(.82,1.42,0),-.32),(36,(.92,1.6,0),-.31),(84,(1.66,3.84,0),-.24),
    (129,(2.62,5.88,0),-.07),(145,(2.62,5.85,0),2.87),
    (183,(1.68,3.42,0),1.13),(314,(1.68,3.42,0),1.13),
):
    path.location = xyz
    path.rotation_euler.z = yaw
    path.keyframe_insert("location",frame=frame)
    path.keyframe_insert("rotation_euler",frame=frame)

def camera_key(camera, frame, location, focus, lens):
    camera.location = location
    camera.rotation_euler = (V(focus)-camera.location).to_track_quat("-Z","Y").to_euler()
    camera.data.lens = lens
    for prop in ("location","rotation_euler"):
        camera.keyframe_insert(prop, frame=frame)
    camera.data.keyframe_insert("lens",frame=frame)

opening = stage.camera
opening.name = "Camera | Arrival and crossing"
camera_key(opening,1,(-1.4,-9.8,2.25),(0,6,1.7),33)
camera_key(opening,96,(.84,-.2,1.94),(2.65,6,1.42),32)
camera_key(opening,135,(2.7,6.24,1.65),(2.7,9,1.62),32)
ending = bpy.data.objects.new("Camera | Return and stone", bpy.data.cameras.new("Return lens"))
stage.collection.objects.link(ending)
camera_key(ending,145,(-1.7,.75,1.38),(1.45,4.6,1.1),29)
camera_key(ending,314,(-2.9,-.32,1.43),(1.40,4.12,1),32)
stage.timeline_markers.new("01 | Arrival",frame=1).camera=opening
stage.timeline_markers.new("02 | Portal crossing",frame=128)
stage.timeline_markers.new("05 | Return",frame=145).camera=ending
stage.timeline_markers.new("06 | Katana finale",frame=183)
stage.frame_end=314
stage.frame_set(1)
for obj in list(stage.objects):
    if obj.name.startswith("Figure "):
        obj.hide_render=True
        obj.hide_viewport=True
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/"art/wayfarer-cinematic.blend"),compress=True)
