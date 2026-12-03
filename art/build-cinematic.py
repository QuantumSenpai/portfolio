"""Rebuild the original Kyzenn character rig and opening/return source scene.

Run from the portfolio root with Blender 4.5+ in background mode:
blender -b -t 4 -P art/build-cinematic.py
"""
from pathlib import Path
from math import atan2, cos, pi, sin, sqrt
from random import Random

import bpy
from mathutils import Matrix, Vector
from mathutils.noise import noise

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
    uv=data.uv_layers.new(name="Fabric and rock UV")
    for polygon in data.polygons:
        for index in polygon.loop_indices:
            point=data.vertices[data.loops[index].vertex_index].co
            uv.data[index].uv=(atan2(point.y,point.x)/(2*pi)+.5,point.z)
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
stage.name = "Through the Threshold | Character and source blocking"
stage.render.fps = 24
stage.frame_end = 96

cloth = material("Charcoal wool", (.032, .041, .049))
coat = material("Woven ivory twill", (.64, .65, .60), .81)
binding = material("Ivory jacket binding", (.42, .44, .43), .76)
sole = material("Frost vulcanized sole", (.58, .61, .61), .86)
skin_tone = material("Neutral ear and face tones", (.36, .213, .157), .76)
hair = material("Dark swept hair", (.023, .025, .031), .79)
hardware = material("Brushed silver hardware", (.42,.46,.49), .32,.64)
seam = material("Worn coat edging", (.044, .056, .068), .72)
leather = material("Boot and glove leather", (.018, .023, .028), .58)
steel = material("Cold edge steel", (.42, .57, .68), .27, .57)
stone_mat = material("Fractured basalt", (.10, .122, .139), .64)

rest = {
    "hips": ((0, 0, .92), (0, 0, 1.08), None),
    "chest": ((0, 0, 1.08), (0, 0, 1.45), "hips"),
    "head": ((0, .014, 1.45), (0, .026, 1.71), "chest"),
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


def detail_line(name, points, radius, surface, joint):
    path = bpy.data.curves.new(name, "CURVE")
    path.dimensions = "3D"
    path.bevel_depth = radius
    path.bevel_resolution = 1
    curve = path.splines.new("POLY")
    curve.points.add(len(points)-1)
    for control, xyz in zip(curve.points,points):
        control.co = (*xyz,1)
    obj=bpy.data.objects.new(name,path)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(surface)
    bpy.context.view_layer.objects.active=obj
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    return skin(bpy.context.object,joint)

skin(shell("Asymmetric ivory jacket", [
    ((0,-.003,.924),.142,.086),((0,0,.949),.167,.101),
    ((0,0,.992),.171,.108),((0,-.002,1.055),.165,.10),
    ((0,.003,1.118),.176,.105),((0,.006,1.199),.181,.109),
    ((0,.008,1.284),.188,.111),((0,.002,1.354),.209,.113),
    ((0,.001,1.413),.199,.104),((0,.004,1.446),.145,.087),
    ((0,.014,1.466),.083,.063),
],coat,sides=28,wrinkles=.019),"chest")
skin(shell("Raised stand collar", [
    ((0,.012,1.438),.085,.064),((0,.018,1.466),.079,.067),
    ((0,.021,1.493),.074,.064),((0,.024,1.518),.067,.060),
],coat,sides=24,wrinkles=.012),"chest")
detail_line("Offset jacket placket",[(.077,.062,1.48),(.115,.074,1.398),(.112,.091,1.286),(.088,.104,1.15),(.074,.106,.975)],.003,binding,"chest")
detail_line("Rear shoulder yoke",[(-.178,-.055,1.39),(-.105,-.093,1.398),(0,-.107,1.399),(.102,-.093,1.397),(.176,-.057,1.393)],.00225,binding,"chest")

skin(shell("Original head and neck", [
    ((0,.019,1.433),.047,.043),((0,.028,1.501),.047,.043),
    ((0,.043,1.522),.047,.053),((0,.035,1.55),.064,.061),
    ((0,.029,1.59),.073,.075),((0,.027,1.63),.070,.075),
    ((0,.022,1.67),.060,.065),((0,.016,1.692),.029,.039),
],skin_tone,sides=22),"head")
skin(shell("Swept dark hair", [
    ((0,-.035,1.562),.057,.025),((-.003,-.009,1.583),.074,.052),
    ((-.003,.009,1.622),.078,.086),((-.009,.006,1.666),.071,.079),
    ((-.018,.009,1.703),.052,.061),((-.022,.012,1.718),.013,.025),
],hair,sides=30,wrinkles=.035),"head")
for sign in (-1,1):
    skin(shell("Ear",[
        ((sign*.063,.021,1.55),.009,.009),((sign*.073,.024,1.572),.012,.012),((sign*.068,.022,1.597),.009,.009)
    ],skin_tone,sides=10),"head")

for side, sign in (("L",-1),("R",1)):
    sleeve("Tapered trouser " + side, f"thigh.{side}", [(-.12,.08,.086),(.15,.082,.086),(.54,.071,.072),(.86,.058,.062),(1.11,.049,.052)], cloth)
    sleeve("Trouser cuff " + side, f"shin.{side}", [(-.12,.052,.054),(.22,.055,.057),(.51,.047,.054),(.82,.038,.042),(1.08,.037,.039)], cloth)
    x=sign*.102
    skin(shell("Sneaker upper "+side,[
        ((x,-.046,.060),.031,.035),((x,-.019,.068),.043,.045),
        ((x,.041,.064),.042,.041),((x,.101,.043),.045,.029),((x,.162,.031),.043,.021),((x,.191,.026),.023,.012)
    ],coat,sides=20),f"boot.{side}")
    skin(shell("Layered rubber outsole "+side,[
        ((x,-.051,.025),.029,.013),((x,-.017,.023),.044,.015),
        ((x,.092,.021),.044,.014),((x,.162,.022),.047,.013),((x,.195,.027),.028,.008)
    ],sole,sides=20),f"boot.{side}")
    for i in range(3):
        y=.033+i*.018
        detail_line("Recessed lacing "+side,[(x-.026,y,.097-i*.004),(x,y+.005,.104-i*.005),(x+.026,y+.009,.095-i*.005)],.002,binding,f"boot.{side}")
    sleeve("Ivory shoulder sleeve " + side, f"arm.{side}", [(-.22,.065,.064),(-.04,.076,.074),(.34,.067,.065),(.71,.055,.057),(1.15,.048,.049)],coat)
    sleeve("Ivory forearm " + side, f"forearm.{side}", [(-.18,.050,.051),(.02,.056,.052),(.25,.051,.047),(.55,.045,.046),(.91,.037,.039),(1.05,.034,.036)],coat)
    sleeve("Folded cuff "+side,f"forearm.{side}",[(.89,.038,.041),(.92,.039,.04),(1.08,.036,.037)],binding,.018)
    sleeve("Hands " + side, f"hand.{side}", [(-.17,.024,.027),(.21,.032,.031),(.61,.034,.026),(1.10,.021,.021)],skin_tone)

# The hilt and blade share the right hand's bind transform in every clip.
hand = V(rest["hand.R"][0]).lerp(V(rest["hand.R"][1]), .49)
direction = V((-.015, -.37, -.93)).normalized()
axis_x = V((1, 0, 0))
axis_y = direction.cross(axis_x).normalized()
blade_verts = []
for along, bend, half_width, half_height in ((.082,0,.016,.004),(.18,.005,.016,.004),(.31,.012,.014,.0038),(.47,.024,.013,.0036),(.61,.043,.010,.003),(.71,.056,.007,.002),(.78,.065,.001,.0008)):
    mid = hand + direction*along + axis_y*bend
    blade_verts.extend([mid+axis_y*half_width,mid+axis_x*half_height,mid-axis_y*half_width,mid-axis_x*half_height])
skin(mesh("Tapered curved blade", blade_verts,
          [(0,3,2,1)] + [(j*4+i,j*4+(i+1)%4,(j+1)*4+(i+1)%4,(j+1)*4+i) for j in range(6) for i in range(4)]
          + [(24,25,26,27)], steel, smooth=False), "hand.R")
skin(shell("Wrapped hilt", [(hand+direction*t,.016,.021) for t in (-.142,-.126,-.085,-.03,.062,.078)], leather), "hand.R")
skin(shell("Offset graphite guard", [(hand+direction*t,.040,.031) for t in (.07,.078,.088)], seam,sides=8), "hand.R")
skin(shell("Silver collar",[(hand+direction*t,.016,.013) for t in (.087,.11,.115)],hardware,sides=12),"hand.R")
skin(shell("Knotted end cap",[(hand+direction*t,.017,.020) for t in (-.142,-.131)],hardware,sides=12),"hand.R")
for sign in (-1,1):
    wrap=[]
    for i in range(65):
        t=i/64
        center=hand+direction*(-.128+t*.19)
        theta=sign*t*12*pi
        wrap.append(center+axis_x*(.016*cos(theta))+axis_y*(.021*sin(theta)))
    detail_line("Diagonal charcoal wrap",wrap,.00175,seam,"hand.R")

skin(shell("Graphite scabbard",[
    ((-.177,-.054,1.018),.024,.021),((-.19,-.093,.978),.025,.021),
    ((-.216,-.259,.857),.023,.02),((-.239,-.358,.661),.023,.018),
    ((-.253,-.464,.48),.020,.016),((-.263,-.485,.432),.014,.013),
],leather,sides=14),"hips")

stone_vertices = []
sides=30
rings=tuple((z,r) for z,r in ((0,.5),(.026,.55),(.055,.57),(.093,.558),(.132,.55),(.16,.54),(.21,.49),(.24,.47),(.28,.42),(.31,.4),(.34,.38),(.38,.34),(.41,.285),(.43,.23)))
for j, (z, radius) in enumerate(rings):
    for i in range(sides):
        angle = i*2*pi/sides + j*.25
        bias = 1 + .14*cos(3*angle) - .08*sin(5*angle)
        r=radius * bias * RANDOM.uniform(.945,1.072)
        stone_vertices.append((r*cos(angle)+.025*j, r*sin(angle)*.75, z + (RANDOM.random()-.5)*(.026+.0029*j)))
stone_faces=[]
for j in range(len(rings)-1):
    for i in range(sides):
        a,b=j*sides+i,j*sides+(i+1)%sides
        c,d=b+sides,a+sides
        stone_faces.extend(((a,b,d),(b,c,d)) if (j+i)%2 else ((a,b,c),(a,c,d)))
top=(len(rings)-1)*sides
stone_vertices.append((.11,0,.44))
stone_faces.extend((len(stone_vertices)-1,top+i,top+(i+1)%sides) for i in range(sides))
stone = mesh("Finale basalt",stone_vertices,stone_faces,stone_mat)
stone.location=(1.0,3.0,0)


def solve_pose(kind, t):
    stepping = kind in {"Walk", "Brace", "Return", "Approach", "Cross", "Stop"}
    gust = kind in {"Brace", "BraceIdle"}
    approach = .028 if kind == "Approach" else (.052 if kind == "Cross" else 0)
    finish = ease(t/.58) if kind == "Kneel" else (1 if kind in {"Rest","Place"} else 0)
    plant = ease((t-.61)/.22) if kind == "Kneel" else (ease(t) if kind == "Place" else (1 if kind == "Rest" else 0))
    phase = t % 1
    breath = sin(t*2*pi) * .007
    sway = sin(phase*2*pi)*.025 if stepping else 0
    hip = V((sway, -.043*finish, .885 - .403*finish + (cos(phase*4*pi)*.021 if stepping else breath)))
    rib = hip + V((-.004, .063*gust + .11*finish + approach, .182))
    neck = rib + V((0,.052*gust+.075*finish+approach*.4,.32-.03*finish))
    head = neck + V((0,.029+.085*finish,.205-.022*finish))
    points = {
        "hips": (hip,rib), "chest": (rib,neck), "head": (neck,head),
    }
    for side, sign in (("L",-1),("R",1)):
        k = (phase + (.5 if sign==1 else 0)) % 1
        if stepping:
            # The stance foot travels back at constant speed relative to the
            # pelvis. Its swing uses an eased return with a single vertical arc.
            span=(.38 if gust else .48)*(1-ease(t)*.83 if kind=="Stop" else 1)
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


for kind, frames in (("Idle",48),("Walk",24),("Brace",24),("BraceIdle",36),("Return",24),("Kneel",84),("Rest",48),("Approach",24),("Cross",24),("Stop",24),("Place",24)):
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
bpy.ops.export_scene.gltf(filepath=str(ROOT/"public/cinematic/threshold.glb"),export_format="GLB",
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
# Source-only rocky blocking relief. The browser terrain is generated by the
# equivalent metre-scale relief in lib/threshold-world.ts.
for obj in stage.objects:
    if obj.name.lower().startswith("basalt"):
        obj.hide_render=True
        obj.hide_viewport=True
floor_verts = []
floor_count = 105
for j in range(floor_count):
    y = -14 + j * .56
    for i in range(floor_count):
        x = -29 + i * .56
        road = min(1,abs(x-1.32)*.58)
        v = noise(V((x*.65,y*.47,2.7)))
        detail = noise(V((x*2.1,y*2.2,7.5)))
        floor_verts.append((x,y,-.02+(v*.51+detail*.14)*(.19+road*.81)))
floor_faces = [(j*floor_count+i,j*floor_count+i+1,(j+1)*floor_count+i+1,(j+1)*floor_count+i)
               for i in range(floor_count-1) for j in range(floor_count-1)]
floor = mesh("Threshold relief and walking path",floor_verts,floor_faces,stone_mat)
uv = floor.data.uv_layers.active
for poly in floor.data.polygons:
    for index in poly.loop_indices:
        p = floor.data.vertices[floor.data.loops[index].vertex_index].co
        uv.data[index].uv = (p.x/2.4,p.y/2.4)
nodes=stone_mat.node_tree.nodes
shader=nodes.get("Principled BSDF")
for kind,target in (("albedo","Base Color"),("roughness","Roughness"),("normal","Normal")):
    file=ROOT/f"public/cinematic/terrain-{kind}.webp"
    if not file.exists():
        continue
    texture=nodes.new("ShaderNodeTexImage")
    texture.image=bpy.data.images.load(str(file),check_existing=True)
    if kind != "albedo":
        texture.image.colorspace_settings.name="Non-Color"
    texture.image.pack()
    output=texture.outputs["Color"]
    if kind=="normal":
        normals=nodes.new("ShaderNodeNormalMap")
        normals.inputs["Strength"].default_value=.57
        stone_mat.node_tree.links.new(output,normals.inputs["Color"])
        output=normals.outputs["Normal"]
    stone_mat.node_tree.links.new(output,shader.inputs[target])
for obj in list(stage.objects):
    if obj.name.startswith("Figure "):
        obj.hide_render=True
        obj.hide_viewport=True
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/"art/threshold-character.blend"),compress=True)
