"""Render the same Threshold prop mesh used by the WebGL character."""
import bpy
from mathutils import Euler, Vector
from os import environ
from pathlib import Path
from tempfile import gettempdir

root=Path.cwd()
bpy.ops.wm.read_factory_settings(use_empty=True)
with bpy.data.libraries.load(str(root/"art/threshold-character.blend"),link=False) as (source,dest):
    parts=("Tapered curved blade","Wrapped hilt","Diagonal charcoal wrap","Knotted end cap","Silver collar","Offset graphite guard")
    dest.objects=[name for name in source.objects if name.startswith(parts)]

scene=bpy.context.scene
orientation=Euler((.12,-.84,-.14),"XYZ").to_matrix()
center=Vector((.249,-.064,.523))
for asset in dest.objects:
    data=asset.data.copy()
    for v in data.vertices:
        v.co=orientation@(v.co-center)
    obj=bpy.data.objects.new(asset.name+" | studio",data)
    scene.collection.objects.link(obj)
    obj.select_set(True)
    bpy.context.view_layer.objects.active=obj

bpy.ops.export_scene.gltf(filepath=str(root/"public/cinematic/signature-blade.glb"),
                          export_format="GLB",use_selection=True,export_animations=False)

cam=bpy.data.objects.new("Editorial camera",bpy.data.cameras.new("Editorial camera"))
scene.collection.objects.link(cam)
cam.location=(.45,-3.3,.62)
cam.rotation_euler=(-cam.location).to_track_quat("-Z","Y").to_euler()
cam.data.type="ORTHO"
cam.data.ortho_scale=1.18
scene.camera=cam

def area(name, xyz, energy, color, dimensions):
    light=bpy.data.lights.new(name,"AREA")
    light.energy=energy
    light.color=color
    light.shape="RECTANGLE"
    light.size=dimensions[0]
    light.size_y=dimensions[1]
    obj=bpy.data.objects.new(name,light)
    scene.collection.objects.link(obj)
    obj.location=xyz
    obj.rotation_euler=(-obj.location).to_track_quat("-Z","Y").to_euler()

area("Long cold strip",(-.58,-.61,1.23),63,(.65,.83,1),(1.32,.17))
area("Soft tungsten fill",(.86,-.67,.78),25,(1,.93,.81),(.91,.38))
area("Edge strip",(.19,.72,-.30),57,(.38,.62,1),(.32,1.0))
scene.world=bpy.data.worlds.new("Studio graphite")
scene.world.use_nodes=True
scene.world.node_tree.nodes.get("Background").inputs[0].default_value=(.022,.033,.048,1)
scene.world.node_tree.nodes.get("Background").inputs[1].default_value=.42
scene.render.engine="CYCLES"
scene.cycles.samples=16
scene.cycles.use_denoising=True
scene.render.resolution_x=960
scene.render.resolution_y=960
scene.render.resolution_percentage=100
scene.render.film_transparent=True
scene.render.image_settings.color_mode="RGBA"
render_path = Path(environ.get("THRESHOLD_PROP_PNG", Path(gettempdir()) / "threshold-signature-blade.png"))
render_path.parent.mkdir(parents=True, exist_ok=True)
scene.render.filepath = str(render_path)
scene.view_settings.view_transform="AgX"
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/"art/threshold-blade.blend"),compress=True)
bpy.ops.render.render(write_still=True)
