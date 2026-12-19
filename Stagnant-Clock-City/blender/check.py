import bpy,sys,json
from pathlib import Path
from mathutils import Vector
sys.path.insert(0,str(Path.home()/'.codex/skills/blender-asset-qa/scripts'))
import qa_check
r=qa_check.run()
Path('qa.json').write_text(json.dumps(r,ensure_ascii=False,indent=1))
s=bpy.context.scene
bpy.ops.object.camera_add(location=(29,-130,36))
c=bpy.context.object
c.rotation_euler=(Vector((0,6,44))-c.location).to_track_quat('-Z','Y').to_euler()
c.data.lens=50;c.data.clip_end=400
s.camera=c
s.render.engine='BLENDER_WORKBENCH'
s.display.shading.color_type='MATERIAL';s.display.shading.show_cavity=True
s.render.resolution_x=500;s.render.resolution_y=770;s.render.resolution_percentage=100
s.render.filepath=str(Path('review.png').resolve())
bpy.ops.render.render(write_still=True)
