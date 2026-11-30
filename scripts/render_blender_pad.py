"""
Comfy Sanitary Pad Concept - 3D Blender Render Automation Script
-----------------------------------------------------------------
Yêu cầu: Blender 3.0 trở lên (bản cài đặt hoặc bản Portable).
Cách chạy không cần mở giao diện Blender (headless mode):
    blender -b -P scripts/render_blender_pad.py

Script này tự động:
1. Xóa cảnh mặc định (cube, light, camera cơ bản).
2. Thiết lập hệ thống studio lighting (Key, Fill, Rim Light mint green #4DB6AC).
3. Dựng hình học 8 khối concept mang tính tham khảo hình dáng (không khẳng định cấu tạo thực tế).
4. Thiết lập kịch bản chuyển động:
   - Frame 1 -> 30: Pad xoay 360 độ quanh trục Z (Turntable).
   - Frame 31 -> 60: Tách 8 khối hình học concept (Exploded view) theo trục Z.
5. Render 60 frame WebP 1080x1080 lưu vào thư mục public/frames/frame_001.webp -> frame_060.webp.
"""

import os
import math
import bpy

def setup_scene():
    # Xóa toàn bộ objects cũ
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene

    # Thiết lập độ phân giải 1080x1080
    scene.render.resolution_x = 1080
    scene.render.resolution_y = 1080
    scene.render.resolution_percentage = 100

    # Thiết lập Frame Range: 1 đến 60
    scene.frame_start = 1
    scene.frame_end = 60
    scene.render.fps = 30

    # Định dạng xuất WebP
    scene.render.image_settings.file_format = 'WEBP'
    scene.render.image_settings.quality = 90

    # Thư mục xuất ra
    output_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "public", "frames"))
    os.makedirs(output_dir, exist_ok=True)
    scene.render.filepath = os.path.join(output_dir, "frame_###")

    # Render engine: EEVEE hoặc CYCLES (mặc định EEVEE để render cực nhanh trên mọi máy)
    scene.render.engine = 'BLENDER_EEVEE_NEXT' if hasattr(bpy.types, 'RenderSettings') and 'BLENDER_EEVEE_NEXT' in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE'

    return scene

def create_materials():
    mats = {}

    # 1. Base / Body White Matte
    mat_white = bpy.data.materials.new(name="Comfy_White_Matte")
    mat_white.use_nodes = True
    bsdf = mat_white.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs['Base Color'].default_value = (0.95, 0.96, 0.96, 1.0)
        bsdf.inputs['Roughness'].default_value = 0.6
    mats['white'] = mat_white

    # 2. Absorbent Soft Core
    mat_core = bpy.data.materials.new(name="Comfy_Core_Soft")
    mat_core.use_nodes = True
    bsdf = mat_core.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs['Base Color'].default_value = (0.91, 0.94, 0.95, 1.0)
        bsdf.inputs['Roughness'].default_value = 0.8
    mats['core'] = mat_core

    # 3. Mint / Teal Accent (#4DB6AC)
    mat_teal = bpy.data.materials.new(name="Comfy_Teal_Accent")
    mat_teal.use_nodes = True
    bsdf = mat_teal.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        # #4DB6AC = sRGB (77/255, 182/255, 172/255) -> Linear RGB
        bsdf.inputs['Base Color'].default_value = (0.073, 0.468, 0.418, 1.0)
        bsdf.inputs['Roughness'].default_value = 0.35
    mats['teal'] = mat_teal

    # 4. Subtle Base Film
    mat_film = bpy.data.materials.new(name="Comfy_Base_Film")
    mat_film.use_nodes = True
    bsdf = mat_film.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs['Base Color'].default_value = (0.86, 0.92, 0.90, 1.0)
        bsdf.inputs['Roughness'].default_value = 0.5
    mats['film'] = mat_film

    return mats

def build_pad_concept(mats):
    root = bpy.data.objects.new("Pad_Root", None)
    bpy.context.collection.objects.link(root)

    # 8 hình học khối concept
    layers_config = [
        {"name": "Layer_01_BaseFilm", "mat": mats['film'], "z_base": -0.15, "z_explode": -0.9, "scale": (1.0, 2.2, 0.04)},
        {"name": "Layer_02_Core_A", "mat": mats['core'], "z_base": -0.10, "z_explode": -0.6, "scale": (0.92, 2.0, 0.05)},
        {"name": "Layer_03_Core_B", "mat": mats['core'], "z_base": -0.05, "z_explode": -0.3, "scale": (0.88, 1.8, 0.05)},
        {"name": "Layer_04_Core_Main", "mat": mats['core'], "z_base": 0.00, "z_explode": 0.0, "scale": (0.84, 1.7, 0.06)},
        {"name": "Layer_05_Wings", "mat": mats['white'], "z_base": 0.04, "z_explode": 0.25, "scale": (1.45, 1.0, 0.03)},
        {"name": "Layer_06_TopSheet", "mat": mats['white'], "z_base": 0.08, "z_explode": 0.55, "scale": (0.95, 2.1, 0.04)},
        {"name": "Layer_07_CenterBase", "mat": mats['white'], "z_base": 0.12, "z_explode": 0.85, "scale": (0.55, 1.2, 0.03)},
        {"name": "Layer_08_CenterZone", "mat": mats['teal'], "z_base": 0.15, "z_explode": 1.15, "scale": (0.45, 1.0, 0.04)},
    ]

    objects = []
    for cfg in layers_config:
        bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=1.0, depth=1.0, location=(0, 0, cfg["z_base"]))
        obj = bpy.context.active_object
        obj.name = cfg["name"]
        obj.scale = cfg["scale"]
        obj.parent = root
        if obj.data.materials:
            obj.data.materials[0] = cfg["mat"]
        else:
            obj.data.materials.append(cfg["mat"])

        # Keyframe Z position cho hiệu ứng bóc tách từ Frame 31 -> 60
        obj.location.z = cfg["z_base"]
        obj.keyframe_insert(data_path="location", frame=1)
        obj.keyframe_insert(data_path="location", frame=30)
        obj.location.z = cfg["z_explode"]
        obj.keyframe_insert(data_path="location", frame=60)

        objects.append(obj)

    # Keyframe xoay 360 độ từ Frame 1 -> 30
    root.rotation_euler = (math.radians(20), math.radians(15), 0)
    root.keyframe_insert(data_path="rotation_euler", frame=1)
    root.rotation_euler = (math.radians(20), math.radians(15), math.radians(360))
    root.keyframe_insert(data_path="rotation_euler", frame=30)
    # Giữ góc xoay cố định để người xem quan sát rõ khi tách lớp
    root.keyframe_insert(data_path="rotation_euler", frame=60)

    return root

def setup_camera_and_lights():
    # Camera
    cam_data = bpy.data.cameras.new("StudioCamera")
    cam_data.lens = 65
    cam = bpy.data.objects.new("StudioCamera", cam_data)
    cam.location = (0, -4.5, 3.2)
    cam.rotation_euler = (math.radians(55), 0, 0)
    bpy.context.collection.objects.link(cam)
    bpy.context.scene.camera = cam

    # Key Light
    light_key = bpy.data.lights.new("KeyLight", type='SUN')
    light_key.energy = 3.5
    light_key.color = (1.0, 0.98, 0.95)
    obj_key = bpy.data.objects.new("KeyLight", light_key)
    obj_key.rotation_euler = (math.radians(45), math.radians(25), math.radians(-30))
    bpy.context.collection.objects.link(obj_key)

    # Fill Light (Cooler tone)
    light_fill = bpy.data.lights.new("FillLight", type='AREA')
    light_fill.energy = 150.0
    light_fill.color = (0.90, 0.95, 1.0)
    light_fill.size = 3.0
    obj_fill = bpy.data.objects.new("FillLight", light_fill)
    obj_fill.location = (-3, -3, 2)
    bpy.context.collection.objects.link(obj_fill)

    # Rim Light (Comfy Mint Green #4DB6AC accent)
    light_rim = bpy.data.lights.new("RimLight", type='AREA')
    light_rim.energy = 220.0
    light_rim.color = (0.30, 0.71, 0.67) # #4DB6AC
    light_rim.size = 2.0
    obj_rim = bpy.data.objects.new("RimLight", light_rim)
    obj_rim.location = (0, 3.5, 1.5)
    obj_rim.rotation_euler = (math.radians(-140), 0, 0)
    bpy.context.collection.objects.link(obj_rim)

def main():
    print("[Comfy Studio] Đang khởi tạo kịch bản 3D Comfy...")
    setup_scene()
    mats = create_materials()
    build_pad_concept(mats)
    setup_camera_and_lights()
    print("[Comfy Studio] Khởi tạo hoàn tất. Đang tiến hành render 60 frames WebP...")
    bpy.ops.render.render(animation=True)
    print("[Comfy Studio] Hoàn tất render toàn bộ 60 frames vào public/frames/!")

if __name__ == "__main__":
    main()
