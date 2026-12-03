# Pomoduino : modèles 3D de la boîte du robot timer et du coffre-fort à téléphone.
# Unité : 1 unité Blender = 1 mm (les STL exportés sont donc en mm).
# Lancer :  blender -b -P pomoduino_modeles.py
import bpy, math, os

OUT = os.path.dirname(os.path.abspath(__file__))


def clean():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def box(name, x0, y0, z0, x1, y1, z1):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    o = bpy.context.active_object
    o.scale = (x1 - x0, y1 - y0, z1 - z0)
    bpy.ops.object.transform_apply(scale=True)
    o.name = name
    return o


def cyl(name, x, y, z, d, h, axis='Z', n=48):
    rot = {'Z': (0, 0, 0), 'X': (0, math.pi / 2, 0), 'Y': (math.pi / 2, 0, 0)}[axis]
    bpy.ops.mesh.primitive_cylinder_add(vertices=n, radius=d / 2, depth=h, location=(x, y, z), rotation=rot)
    o = bpy.context.active_object
    bpy.ops.object.transform_apply(rotation=True)
    o.name = name
    return o


def boolean(target, tools, op):
    for t in tools:
        m = target.modifiers.new('b', 'BOOLEAN')
        m.operation = op
        m.object = t
        m.solver = 'EXACT'
        bpy.context.view_layer.objects.active = target
        bpy.ops.object.modifier_apply(modifier=m.name)
        bpy.data.objects.remove(t, do_unlink=True)
    return target


def bevel(o, w, seg=3):
    m = o.modifiers.new('bev', 'BEVEL')
    m.width = w
    m.segments = seg
    m.limit_method = 'ANGLE'
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply(modifier=m.name)


def material(o, name, rgb):
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.diffuse_color = (*rgb, 1)
    o.data.materials.clear()
    o.data.materials.append(mat)


def export(o, fname):
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.wm.stl_export(filepath=os.path.join(OUT, fname), export_selected_objects=True, ascii_format=False)


# ===================================================================== ROBOT TIMER
# Boîte 130 x 80 x 70 mm, parois 2,5 mm, ouverte en dessous et fermée par un fond vissé.
# Face avant = visage du robot : 2 yeux (LEDs 5 mm) + bouche (écran OLED 0,96").
W, D, H, T = 130.0, 80.0, 70.0, 2.5
ROBOT = {}


def robot():
    shell = box('Boitier', 0, 0, 0, W, D, H)
    bevel(shell, 4, 4)
    cut = [box('int', T, T, -1, W - T, D - T, H - T)]
    boolean(shell, cut, 'DIFFERENCE')
    # 4 piliers de vissage dans les coins
    posts = []
    for x in (T, W - T - 7):
        for y in (T, D - T - 7):
            posts.append(box('pilier', x, y, 2.6, x + 7, y + 7, H - T + 0.5))
    boolean(shell, posts, 'UNION')
    holes = []
    for x in (T + 3.5, W - T - 3.5):
        for y in (T + 3.5, D - T - 3.5):
            holes.append(cyl('trou', x, y, 2.6 + 7, 2.5, 14))   # vis M3 autotaraudeuses
    # face avant : écran (bouche) + LEDs (yeux)
    holes.append(box('ecran', W / 2 - 12.5, -1, 28, W / 2 + 12.5, T + 1, 42))
    holes.append(cyl('oeil_g', W / 2 - 18, T / 2, 56, 5.2, T + 2, 'Y'))
    holes.append(cyl('oeil_d', W / 2 + 18, T / 2, 56, 5.2, T + 2, 'Y'))
    # dessus : bouton de panneau 12 mm
    holes.append(cyl('bouton', W / 2, D / 2, H - T / 2, 12.2, T + 2))
    # côté droit : grille du buzzer
    for dy, dz in [(0, 0), (4.5, 0), (-4.5, 0), (2.25, 3.9), (-2.25, 3.9), (2.25, -3.9), (-2.25, -3.9)]:
        holes.append(cyl('buzz', W - T / 2, D / 2 + dy, 50 + dz, 2.2, T + 2, 'X'))
    # arrière : USB-B et jack de l'Arduino + passage du câble du coffre
    UX = 11.0                      # bord gauche de l'Arduino
    holes.append(box('usb', UX + 38.1 - 6.5, D - T - 1, 8.5, UX + 38.1 + 6.5, D + 1, 21))
    holes.append(box('jack', UX + 7.6 - 5, D - T - 1, 8.5, UX + 7.6 + 5, D + 1, 21))
    holes.append(cyl('cable', 100, D - T / 2, 15, 8, T + 2, 'Y'))
    boolean(shell, holes, 'DIFFERENCE')
    material(shell, 'Rouge tomate', (0.85, 0.26, 0.18))
    ROBOT['shell'] = shell

    # ---- fond vissé avec entretoises pour l'Arduino Uno
    plate = box('Fond', T + 0.3, T + 0.3, 0, W - T - 0.3, D - T - 0.3, 2.5)
    # Arduino tourné : ports USB et jack vers l'arrière
    YB = 71.6
    uno = [(13.97, 2.54), (15.24, 50.8), (66.04, 7.62), (66.04, 35.56)]
    stands = [cyl('entretoise', UX + uy, YB - ux, 2.5 + 2.5, 6, 5) for ux, uy in uno]
    boolean(plate, stands, 'UNION')
    ph = [cyl('trou_uno', UX + uy, YB - ux, 5, 2.6, 12) for ux, uy in uno]
    for x in (T + 3.5, W - T - 3.5):
        for y in (T + 3.5, D - T - 3.5):
            ph.append(cyl('trou_vis', x, y, 1.25, 3.4, 4))
    # repère de la mini breadboard (47 x 35 mm), gravé 0,6 mm
    ph.append(box('repere', 72, 22, 1.9, 72 + 47, 22 + 35, 3))
    boolean(plate, ph, 'DIFFERENCE')
    material(plate, 'Gris', (0.25, 0.28, 0.3))
    ROBOT['plate'] = plate


# ===================================================================== COFFRE-FORT
# Boîte 100 x 215 x 32 mm pour un téléphone, couvercle coulissant.
# Un servo SG90 couché lève son bras dans la fente du couvercle : le couvercle ne sort plus.
CW, CL, CH, CT = 100.0, 215.0, 32.0, 3.0
COFFRE = {}


def coffre():
    base = box('Coffre', 0, 0, 0, CW, CL, CH)
    bevel(base, 3, 3)
    cuts = [box('int', CT, CT, CT, CW - CT, CL - CT, CH + 1),
            # rainures du couvercle (côtés + fond)
            box('rainure', 1.5, -1, 26, CW - 1.5, CL - 1.5, 28.6),
            # face avant abaissée pour glisser le couvercle
            box('entree', 1.5, -1, 26, CW - 1.5, CT + 0.01, CH + 1),
            # passage du câble du servo
            cyl('cable', 45, CT / 2, 9, 7, CT + 2, 'Y')]
    boolean(base, cuts, 'DIFFERENCE')
    # berceau du servo SG90 (couché, axe vers +X)
    cradle = box('berceau', CT, CT, CT - 0.01, 33, 38, 13)
    boolean(cradle, [box('logement', 5, CT - 0.5, 10, 28, 35.8, 14)], 'DIFFERENCE')
    boolean(base, [cradle], 'UNION')
    material(base, 'Jaune', (0.95, 0.72, 0.29))
    COFFRE['base'] = base

    lid = box('Couvercle', 1.7, 0.2, 26.1, CW - 1.7, CL - 1.8, 28.4)
    grip = box('poignee', CW / 2 - 30, 3, 28.39, CW / 2 + 30, 8, 31)
    boolean(lid, [grip], 'UNION')
    # fente où passe le bras du servo (axe à x ≈ 30, y ≈ 13,9)
    boolean(lid, [box('fente', 26, 10, 25, 35, 18, 32)], 'DIFFERENCE')
    material(lid, 'Gris', (0.25, 0.28, 0.3))
    COFFRE['lid'] = lid


# ===================================================================== RENDU
def render(objs, fname, cam_loc, target, ortho=None):
    scn = bpy.context.scene
    scn.render.engine = 'BLENDER_WORKBENCH'
    scn.display.shading.light = 'STUDIO'
    scn.display.shading.color_type = 'MATERIAL'
    scn.display.shading.show_cavity = True
    scn.display.shading.show_shadows = True
    scn.render.film_transparent = True
    scn.render.resolution_x, scn.render.resolution_y = 1200, 800
    for o in bpy.data.objects:
        if o.type == 'MESH':
            o.hide_render = o not in objs
    cam = bpy.data.objects.get('Cam')
    if not cam:
        cam = bpy.data.objects.new('Cam', bpy.data.cameras.new('Cam'))
        scn.collection.objects.link(cam)
    cam.location = cam_loc
    d = [target[i] - cam_loc[i] for i in range(3)]
    cam.rotation_euler = (math.atan2(math.hypot(d[0], d[1]), -d[2]), 0, math.atan2(d[1], d[0]) - math.pi / 2)
    cam.data.lens = 50
    cam.data.clip_end = 5000
    scn.camera = cam
    scn.render.filepath = os.path.join(OUT, fname)
    bpy.ops.render.render(write_still=True)


clean()
robot()
coffre()
s, p, b, l = ROBOT['shell'], ROBOT['plate'], COFFRE['base'], COFFRE['lid']
for o in (s, p, b, l):
    export(o, {'Boitier': 'robot_boitier.stl', 'Fond': 'robot_fond.stl',
               'Coffre': 'coffre_base.stl', 'Couvercle': 'coffre_couvercle.stl'}[o.name])
# ===================================================================== VUES DE MONTAGE
# Pièces du commerce en volumes simples (non exportées), pour les images de la notice.
def deco(name, x0, y0, z0, x1, y1, z1, rgb):
    o = box(name, x0, y0, z0, x1, y1, z1)
    material(o, name, rgb)
    return o


def deco_cyl(name, x, y, z, d, h, rgb, axis='Z'):
    o = cyl(name, x, y, z, d, h, axis, 24)
    material(o, name, rgb)
    return o


UX, YB = 11.0, 71.6
uno = [deco('Arduino', UX, YB - 68.6, 7.5, UX + 53.4, YB, 9.1, (0.05, 0.42, 0.62)),
       deco('USB', UX + 38.1 - 6, YB - 1, 9.1, UX + 38.1 + 6, YB + 6.3, 20, (0.75, 0.76, 0.78)),
       deco('Jack', UX + 7.6 - 4.5, YB - 10, 9.1, UX + 7.6 + 4.5, YB + 2, 20, (0.08, 0.08, 0.09)),
       deco('Headers', UX + 1, YB - 66, 9.1, UX + 3.5, YB - 18, 17.6, (0.08, 0.08, 0.09)),
       deco('Headers2', UX + 50, YB - 62, 9.1, UX + 52.5, YB - 20, 17.6, (0.08, 0.08, 0.09)),
       deco('Puce', UX + 20, YB - 50, 9.1, UX + 30, YB - 15, 12, (0.08, 0.08, 0.09))]
bboard = [deco('Breadboard', 72, 22, 1.9, 72 + 47, 22 + 35, 10.4, (0.95, 0.95, 0.93))]
face = [deco_cyl('LED rouge', W / 2 - 18, -1.5, 56, 5, 4, (0.95, 0.12, 0.1), 'Y'),
        deco_cyl('LED verte', W / 2 + 18, -1.5, 56, 5, 4, (0.15, 0.8, 0.3), 'Y'),
        deco('Ecran', W / 2 - 13, 2.6, 26, W / 2 + 13, 4, 44, (0.02, 0.05, 0.12)),
        deco('Ecran texte', W / 2 - 9, 1.2, 33, W / 2 + 9, 2.6, 37, (0.55, 0.85, 1.0)),
        deco_cyl('Bouton', W / 2, D / 2, H + 2, 11.5, 5, (0.95, 0.72, 0.29))]
render([p] + uno + bboard, 'montage_fond.png', (-60, -150, 190), (65, 40, 5))
render([s] + face, 'montage_face.png', (65, -260, 130), (65, 40, 35))
# vue éclatée : le boîtier monte au-dessus du fond
s.location.z += 70
for o in face:
    o.location.z += 70
render([s, p] + uno + bboard + face, 'montage_eclate.png', (-170, -260, 230), (65, 40, 60))
s.location.z -= 70
for o in face:
    o.location.z -= 70
render([s, p] + face, 'montage_dos.png', (180, 300, 120), (65, 40, 30))
# coffre : servo dans son berceau, couvercle à moitié sorti
servo = [deco('Servo', 5, 8, 10, 27.7, 30.5, 22.2, (0.12, 0.35, 0.85)),
         deco('Pattes servo', 18, 3.1, 10, 20.5, 35.4, 22.2, (0.12, 0.35, 0.85)),
         deco_cyl('Axe', 29.5, 13.9, 16.1, 5, 4, (0.95, 0.95, 0.95), 'X'),
         deco('Bras', 30, 12, 16.1, 32, 28, 18.5, (0.95, 0.95, 0.95))]
l.location.x += 115
l.location.z -= 26
render([b, l] + servo, 'montage_coffre.png', (-90, -250, 300), (105, 100, 5))
l.location.x -= 115
l.location.z += 26
for o in uno + bboard + face + servo:
    o.hide_render = True

# mise en scène : coffre à droite du robot
for o in (b, l):
    o.location.x += 170
    o.location.y -= 60
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'pomoduino_modeles.blend'))
render([s, p], 'apercu_robot.png', (-120, -230, 170), (65, 40, 30))
render([p], 'apercu_fond.png', (65, -170, 230), (65, 40, 0))
render([b, l], 'apercu_coffre.png', (60, -300, 260), (220, 47, 15))
render([s, p, b, l], 'apercu_ensemble.png', (-160, -420, 320), (150, 30, 20))
print('OK modeles')
