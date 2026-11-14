#!/usr/bin/env python3
"""
MOTEUR DE RENDU 3D CINÉMATIQUE POUR LE HERO DE CIVICA
Produit une animation cinématique 3D Full HD (1920x1080, 30 FPS, 15 secondes en boucle parfaite)
représentant la circulation des dossiers administratifs, la traçabilité et la dématérialisation républicaine.
"""

import sys
import math
import subprocess
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

WIDTH = 1920
HEIGHT = 1080
FPS = 30
DURATION_SEC = 15
TOTAL_FRAMES = FPS * DURATION_SEC  # 450 frames

OUT_DIR = "/home/nasaire/Nasaire Dossier/INFM1/S1/4027/Projet Civica/Frontend-Web-Civica/public/videos"
MP4_PATH = os.path.join(OUT_DIR, "hero-civica-3d.mp4")
WEBM_PATH = os.path.join(OUT_DIR, "hero-civica-3d.webm")
POSTER_PATH = os.path.join(OUT_DIR, "hero-civica-poster.jpg")

print(f"=== CIVICA 3D CINEMATIC RENDER ENGINE ===")
print(f"Resolution : {WIDTH}x{HEIGHT}")
print(f"Duration   : {DURATION_SEC}s ({TOTAL_FRAMES} frames @ {FPS}fps)")
print(f"Output     : {OUT_DIR}")

# ─────────────────────────────────────────────────────────────────────────────
# GÉOMÉTRIE & MATHÉMATIQUES 3D
# ─────────────────────────────────────────────────────────────────────────────

def mat4_identity():
    return np.eye(4, dtype=np.float32)

def mat4_rotation_x(angle):
    c, s = math.cos(angle), math.sin(angle)
    return np.array([
        [1, 0,  0, 0],
        [0, c, -s, 0],
        [0, s,  c, 0],
        [0, 0,  0, 1]
    ], dtype=np.float32)

def mat4_rotation_y(angle):
    c, s = math.cos(angle), math.sin(angle)
    return np.array([
        [ c, 0, s, 0],
        [ 0, 1, 0, 0],
        [-s, 0, c, 0],
        [ 0, 0, 0, 1]
    ], dtype=np.float32)

def mat4_rotation_z(angle):
    c, s = math.cos(angle), math.sin(angle)
    return np.array([
        [c, -s, 0, 0],
        [s,  c, 0, 0],
        [0,  0, 1, 0],
        [0,  0, 0, 1]
    ], dtype=np.float32)

def mat4_translate(tx, ty, tz):
    return np.array([
        [1, 0, 0, tx],
        [0, 1, 0, ty],
        [0, 0, 1, tz],
        [0, 0, 0, 1]
    ], dtype=np.float32)

# Modèle 3D d'un dossier administratif CIVICA
def create_dossier_geometry(width=2.2, height=3.0, depth=0.25):
    """Crée les sommets et faces 3D d'un dossier avec couverture et feuillets."""
    hw, hh, hd = width / 2.0, height / 2.0, depth / 2.0
    vertices = np.array([
        [-hw, -hh, -hd, 1],
        [ hw, -hh, -hd, 1],
        [ hw,  hh, -hd, 1],
        [-hw,  hh, -hd, 1],
        [-hw, -hh,  hd, 1],
        [ hw, -hh,  hd, 1],
        [ hw,  hh,  hd, 1],
        [-hw,  hh,  hd, 1],
    ], dtype=np.float32).T

    faces = [
        (0, 1, 2, 3), # Face avant (couverture principale)
        (5, 4, 7, 6), # Face arrière
        (4, 0, 3, 7), # Tranche gauche (reliure)
        (1, 5, 6, 2), # Tranche droite
        (3, 2, 6, 7), # Haut
        (4, 5, 1, 0), # Bas
    ]
    return vertices, faces

DOSSIER_VERTS, DOSSIER_FACES = create_dossier_geometry()

# Génération des particules d'ambiance cosmique/numérique
np.random.seed(42)
NUM_PARTICLES = 280
PARTICLE_POS = np.random.uniform(-18.0, 18.0, (NUM_PARTICLES, 3))
PARTICLE_SIZES = np.random.uniform(1.2, 3.5, NUM_PARTICLES)
PARTICLE_COLORS = []
for _ in range(NUM_PARTICLES):
    r = np.random.rand()
    if r < 0.60:
        # Bleu institutionnel / cyan
        PARTICLE_COLORS.append((50, 130, 240))
    elif r < 0.85:
        # Émeraude républicain
        PARTICLE_COLORS.append((34, 197, 94))
    else:
        # Or républicain
        PARTICLE_COLORS.append((245, 158, 11))

# Nœuds du circuit administratif (6 grandes étapes républicaines)
ETAPES_NODES = [
    {"nom": "Dépôt Citoyen", "pos": np.array([-6.5, -1.2, 0.0]), "col": (59, 130, 246)},
    {"nom": "Enregistrement", "pos": np.array([-3.5, 2.2, 2.8]), "col": (96, 165, 250)},
    {"nom": "Transmission Sécurisée", "pos": np.array([0.0, 3.2, -1.8]), "col": (52, 211, 153)},
    {"nom": "Instruction DGSN / Mairie", "pos": np.array([4.2, 1.2, 2.2]), "col": (251, 191, 36)},
    {"nom": "Validation Juridique", "pos": np.array([6.0, -1.8, -0.8]), "col": (248, 113, 113)},
    {"nom": "Délivrance Certifiée", "pos": np.array([0.0, -3.2, 0.8]), "col": (34, 197, 94)},
]

# Dossiers circulant dans la scène - couleurs vibrantes et contrastées
DOSSIERS_CONFIG = [
    {"demarche": "CNI Biométrique", "orbit_radius": 5.4, "speed": 1.0, "phase": 0.0, "tint": (37, 99, 235), "border": (251, 191, 36), "seal": (52, 211, 153)},
    {"demarche": "Acte de Naissance", "orbit_radius": 6.0, "speed": 1.0, "phase": math.pi / 3.0, "tint": (16, 185, 129), "border": (56, 189, 248), "seal": (245, 158, 11)},
    {"demarche": "Casier Judiciaire", "orbit_radius": 4.8, "speed": 1.0, "phase": 2 * math.pi / 3.0, "tint": (30, 41, 59), "border": (248, 113, 113), "seal": (239, 68, 68)},
    {"demarche": "Certificat Nationalité", "orbit_radius": 6.4, "speed": 1.0, "phase": math.pi, "tint": (79, 70, 229), "border": (129, 140, 248), "seal": (34, 197, 94)},
    {"demarche": "Agrément Administratif", "orbit_radius": 5.2, "speed": 1.0, "phase": 4 * math.pi / 3.0, "tint": (217, 119, 6), "border": (253, 224, 71), "seal": (56, 189, 248)},
    {"demarche": "Passeport Ordinaire", "orbit_radius": 5.8, "speed": 1.0, "phase": 5 * math.pi / 3.0, "tint": (159, 18, 57), "border": (251, 191, 36), "seal": (52, 211, 153)},
]

# ─────────────────────────────────────────────────────────────────────────────
# MOTEUR DE PROJECTION & RENDU D'UNE IMAGE
# ─────────────────────────────────────────────────────────────────────────────

def render_frame(frame_idx):
    # Paramètre temporel cyclique parfait [0, 2*pi]
    u = frame_idx / TOTAL_FRAMES
    theta = u * 2.0 * math.pi

    # Caméra cinématique rapprochée pour une présence 3D spectaculaire et bien visible
    cam_r = 11.8 + 1.0 * math.sin(theta)
    cam_x = cam_r * math.sin(theta * 0.5)
    cam_y = 2.2 + 1.5 * math.cos(theta)
    cam_z = cam_r * math.cos(theta * 0.5)

    cam_pos = np.array([cam_x, cam_y, cam_z], dtype=np.float32)
    target_pos = np.array([0.0, 0.0, 0.0], dtype=np.float32)

    # Matrice View (LookAt)
    forward = target_pos - cam_pos
    forward = forward / np.linalg.norm(forward)
    up = np.array([0.0, 1.0, 0.0], dtype=np.float32)
    right = np.cross(forward, up)
    right = right / np.linalg.norm(right)
    actual_up = np.cross(right, forward)

    R_view = np.eye(4, dtype=np.float32)
    R_view[0, :3] = right
    R_view[1, :3] = actual_up
    R_view[2, :3] = -forward
    T_view = mat4_translate(-cam_pos[0], -cam_pos[1], -cam_pos[2])
    V_matrix = R_view @ T_view

    # Projection perspective
    fov_deg = 55.0
    f = (HEIGHT / 2.0) / math.tan(math.radians(fov_deg / 2.0))
    cx, cy = WIDTH / 2.0, HEIGHT / 2.0

    def project_point(p3):
        p_hom = np.array([p3[0], p3[1], p3[2], 1.0], dtype=np.float32)
        p_cam = V_matrix @ p_hom
        xc, yc, zc = p_cam[0], p_cam[1], -p_cam[2] # zc > 0 devant la caméra
        if zc <= 0.2:
            return None, zc
        sx = cx + (xc * f) / zc
        sy = cy - (yc * f) / zc
        return (sx, sy), zc

    # Création du fond spatial aux couleurs de CIVICA avec dégradé subtil
    img = Image.new("RGB", (WIDTH, HEIGHT), (6, 12, 28))
    draw = ImageDraw.Draw(img)

    # Grille cybernétique en perspective au sol
    grid_y = -4.2
    for gx in np.linspace(-15, 15, 16):
        p1, z1 = project_point((gx, grid_y, -15))
        p2, z2 = project_point((gx, grid_y, 15))
        if p1 and p2:
            alpha = max(0, min(1, 1.0 - (z1 + z2) / 45.0))
            col = (int(25 * alpha + 20), int(60 * alpha + 40), int(140 * alpha + 60))
            draw.line([p1, p2], fill=col, width=1)
    for gz in np.linspace(-15, 15, 16):
        p1, z1 = project_point((-15, grid_y, gz))
        p2, z2 = project_point((15, grid_y, gz))
        if p1 and p2:
            alpha = max(0, min(1, 1.0 - (z1 + z2) / 45.0))
            col = (int(25 * alpha + 20), int(60 * alpha + 40), int(140 * alpha + 60))
            draw.line([p1, p2], fill=col, width=1)

    # 1. Dessiner les particules 3D d'arrière-plan
    particles_to_draw = []
    for i in range(NUM_PARTICLES):
        px, py, pz = PARTICLE_POS[i]
        # Légère dérive harmonique
        px += 0.8 * math.sin(theta + i)
        py += 0.6 * math.cos(theta + i * 1.5)
        pz += 0.8 * math.sin(theta * 0.7 + i * 2.0)
        proj, z_depth = project_point((px, py, pz))
        if proj and 0 <= proj[0] < WIDTH and 0 <= proj[1] < HEIGHT:
            particles_to_draw.append((z_depth, proj, PARTICLE_SIZES[i], PARTICLE_COLORS[i]))

    # Tri des particules par profondeur
    particles_to_draw.sort(key=lambda item: item[0], reverse=True)
    for z_depth, proj, base_size, color in particles_to_draw:
        size = max(1.0, (base_size * f) / (z_depth * 15.0))
        brightness = max(0.2, min(1.0, 18.0 / z_depth))
        c = (int(color[0] * brightness), int(color[1] * brightness), int(color[2] * brightness))
        draw.ellipse([proj[0] - size, proj[1] - size, proj[0] + size, proj[1] + size], fill=c)

    # 2. Dessiner le circuit / pipeline de transmission lumineux entre les nœuds
    nodes_projected = []
    for node in ETAPES_NODES:
        proj, z_depth = project_point(node["pos"])
        nodes_projected.append((proj, z_depth, node["col"], node["nom"]))

    # Arêtes du réseau républicain reliant les étapes
    num_nodes = len(ETAPES_NODES)
    for i in range(num_nodes):
        n1 = ETAPES_NODES[i]["pos"]
        n2 = ETAPES_NODES[(i + 1) % num_nodes]["pos"]

        # Trajectoire courbe avec points intermédiaires
        curve_pts = []
        for s in np.linspace(0, 1, 14):
            mid = (1 - s) * n1 + s * n2
            # Arc cinématique montant
            mid_y = mid[1] + 1.2 * math.sin(s * math.pi)
            proj, _ = project_point((mid[0], mid_y, mid[2]))
            if proj:
                curve_pts.append(proj)

        if len(curve_pts) > 1:
            for k in range(len(curve_pts) - 1):
                # Double passe pour effet faisceau laser néon
                draw.line([curve_pts[k], curve_pts[k + 1]], fill=(30, 90, 220), width=5)
                draw.line([curve_pts[k], curve_pts[k + 1]], fill=(125, 211, 252), width=2)

        # Paquets de données / photons lumineux circulant sur la courbe
        packet_s = (u * 3.0 + i / num_nodes) % 1.0
        pkt_pos = (1 - packet_s) * n1 + packet_s * n2
        pkt_pos[1] += 1.2 * math.sin(packet_s * math.pi)
        pkt_proj, pkt_z = project_point(pkt_pos)
        if pkt_proj:
            # Lueur pulsante émeraude / or agrandie et éclatante
            glow_size = max(5, int(180 / pkt_z))
            draw.ellipse([pkt_proj[0] - glow_size, pkt_proj[1] - glow_size,
                          pkt_proj[0] + glow_size, pkt_proj[1] + glow_size],
                         fill=(34, 197, 94))
            draw.ellipse([pkt_proj[0] - glow_size*0.6, pkt_proj[1] - glow_size*0.6,
                          pkt_proj[0] + glow_size*0.6, pkt_proj[1] + glow_size*0.6],
                         fill=(251, 191, 36))
            draw.ellipse([pkt_proj[0] - glow_size*0.3, pkt_proj[1] - glow_size*0.3,
                          pkt_proj[0] + glow_size*0.3, pkt_proj[1] + glow_size*0.3],
                         fill=(255, 255, 255))

    # 3. Nœuds de traitement avec anneaux de validation néon
    for proj, z_depth, col, nom in nodes_projected:
        if proj and z_depth > 0:
            rad = max(6, int(180 / z_depth))
            # Halo néon externe
            draw.ellipse([proj[0] - rad*2.0, proj[1] - rad*2.0, proj[0] + rad*2.0, proj[1] + rad*2.0],
                         outline=(col[0], col[1], col[2]), width=2)
            # Anneau intermédiaire
            draw.ellipse([proj[0] - rad*1.4, proj[1] - rad*1.4, proj[0] + rad*1.4, proj[1] + rad*1.4],
                         outline=(255, 255, 255), width=1)
            # Cœur lumineux éclatant
            draw.ellipse([proj[0] - rad, proj[1] - rad, proj[0] + rad, proj[1] + rad],
                         fill=col)
            draw.ellipse([proj[0] - rad*0.4, proj[1] - rad*0.4, proj[0] + rad*0.4, proj[1] + rad*0.4],
                         fill=(255, 255, 255))

    # 4. Dossiers administratifs 3D en rotation orbitale cinématique
    dossiers_to_render = []

    for d_idx, cfg in enumerate(DOSSIERS_CONFIG):
        angle = theta * cfg["speed"] + cfg["phase"]
        r_orbit = cfg["orbit_radius"]

        # Trajectoire spatiale inclinée (plan orbital élégant à 25 deg)
        dx = r_orbit * math.cos(angle)
        dz = r_orbit * math.sin(angle)
        dy = 1.6 * math.sin(angle * 2.0 + cfg["phase"]) + 0.5 * math.sin(theta)

        # Rotations propres du dossier
        rot_x = 0.35 * math.sin(angle)
        rot_y = -angle + math.pi / 2.0
        rot_z = 0.18 * math.cos(angle * 1.5)

        M_model = mat4_translate(dx, dy, dz) @ mat4_rotation_y(rot_y) @ mat4_rotation_x(rot_x) @ mat4_rotation_z(rot_z)
        M_mv = V_matrix @ M_model

        # Transformer tous les sommets du dossier dans le repère caméra
        verts_cam = M_mv @ DOSSIER_VERTS # (4, 8)
        zc_center = np.mean(-verts_cam[2, :]) # Distance moyenne

        dossiers_to_render.append((zc_center, verts_cam, cfg))

    # Tri des dossiers par profondeur décroissante (Painter's algorithm)
    dossiers_to_render.sort(key=lambda item: item[0], reverse=True)

    for zc_center, verts_cam, cfg in dossiers_to_render:
        if zc_center <= 0.5:
            continue

        # Projeter les 8 sommets à l'écran
        screen_pts = []
        for v_i in range(8):
            xc = verts_cam[0, v_i]
            yc = verts_cam[1, v_i]
            zc = -verts_cam[2, v_i]
            if zc <= 0.1:
                screen_pts.append(None)
            else:
                sx = cx + (xc * f) / zc
                sy = cy - (yc * f) / zc
                screen_pts.append((sx, sy))

        if any(pt is None for pt in screen_pts):
            continue

        # Rendu des 6 faces du dossier avec ombrage de Lambert contrasté
        for face_idx, (v0, v1, v2, v3) in enumerate(DOSSIER_FACES):
            p0, p1, p2, p3 = screen_pts[v0], screen_pts[v1], screen_pts[v2], screen_pts[v3]

            # Calcul de la normale en repère écran (2D cross product pour culling)
            cross = (p1[0] - p0[0]) * (p2[1] - p0[1]) - (p1[1] - p0[1]) * (p2[0] - p0[0])
            if cross <= 0:
                continue # Back-face culling

            # Shading en fonction de l'orientation et des couleurs vives
            base_col = cfg["tint"]
            border_col = cfg.get("border", (245, 158, 11))
            border_w = 3

            if face_idx == 0:
                # Face avant : chemise principale avec sceau officiel et haute luminance
                fill_color = (
                    min(255, int(base_col[0] * 1.35)),
                    min(255, int(base_col[1] * 1.35)),
                    min(255, int(base_col[2] * 1.35))
                )
                border_color = border_col
                border_w = 3
            elif face_idx == 1:
                # Face arrière
                fill_color = (int(base_col[0] * 0.75), int(base_col[1] * 0.75), int(base_col[2] * 0.75))
                border_color = (50, 100, 220)
                border_w = 2
            elif face_idx == 2:
                # Reliure gauche (tranche)
                fill_color = (min(255, int(base_col[0] * 1.5)), min(255, int(base_col[1] * 1.5)), min(255, int(base_col[2] * 1.5)))
                border_color = (255, 255, 255)
                border_w = 2
            else:
                # Autres tranches (feuillets blancs / papier visibles)
                fill_color = (235, 240, 255)
                border_color = (180, 200, 240)
                border_w = 2

            # Dessiner le polygone de la face
            draw.polygon([p0, p1, p2, p3], fill=fill_color, outline=border_color)

            # Liseré renforcé si face avant
            if face_idx == 0:
                draw.line([p0, p1], fill=border_color, width=border_w)
                draw.line([p1, p2], fill=border_color, width=border_w)
                draw.line([p2, p3], fill=border_color, width=border_w)
                draw.line([p3, p0], fill=border_color, width=border_w)

                # Centre du dossier
                face_center_x = (p0[0] + p1[0] + p2[0] + p3[0]) / 4.0
                face_center_y = (p0[1] + p1[1] + p2[1] + p3[1]) / 4.0
                seal_rad = max(6, int(55.0 / zc_center))

                # Sceau officiel républicain holographique
                seal_col = cfg["seal"]
                draw.ellipse([face_center_x - seal_rad*1.3, face_center_y - seal_rad*1.3,
                              face_center_x + seal_rad*1.3, face_center_y + seal_rad*1.3],
                             outline=(255, 255, 255), width=2)
                draw.ellipse([face_center_x - seal_rad, face_center_y - seal_rad,
                              face_center_x + seal_rad, face_center_y + seal_rad],
                             fill=seal_col, outline=border_col, width=1)
                # Étoile dorée / point central blanc
                draw.ellipse([face_center_x - seal_rad*0.35, face_center_y - seal_rad*0.35,
                              face_center_x + seal_rad*0.35, face_center_y + seal_rad*0.35],
                             fill=(255, 255, 255))

                # Lignes de texte officielles gravées sur le dossier
                line_len = max(8, int(75.0 / zc_center))
                for l_offset in [-seal_rad*1.6, -seal_rad*1.2, seal_rad*1.3, seal_rad*1.7]:
                    ly = face_center_y + l_offset
                    draw.line([(face_center_x - line_len, ly), (face_center_x + line_len, ly)],
                              fill=(230, 240, 255), width=2)

    return img

# ─────────────────────────────────────────────────────────────────────────────
# EXPORT VIDÉO PAR PIPE DIRECT FFMPEG
# ─────────────────────────────────────────────────────────────────────────────

def generate_cinematic_video():
    # 1. Sauvegarder d'abord le poster haute définition
    print("[1/3] Génération du poster cinématique HD...")
    poster_frame = render_frame(TOTAL_FRAMES // 3)
    poster_frame.save(POSTER_PATH, "JPEG", quality=95)
    print(f"-> Poster généré : {POSTER_PATH}")

    # 2. Générer le fichier MP4 (H.264)
    print(f"[2/3] Rendu et encodage cinématique MP4 (H.264, 1920x1080 @ 30fps)...")
    mp4_cmd = [
        "ffmpeg", "-y",
        "-f", "rawvideo",
        "-vcodec", "rawvideo",
        "-s", f"{WIDTH}x{HEIGHT}",
        "-pix_fmt", "rgb24",
        "-r", str(FPS),
        "-i", "-",
        "-c:v", "libx264",
        "-preset", "medium",
        "-crf", "22",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        MP4_PATH
    ]

    proc_mp4 = subprocess.Popen(mp4_cmd, stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)
    for frame_i in range(TOTAL_FRAMES):
        if frame_i % 45 == 0:
            print(f"   Rendu MP4 : frame {frame_i}/{TOTAL_FRAMES} ({frame_i * 100 // TOTAL_FRAMES}%)")
        frame_img = render_frame(frame_i)
        proc_mp4.stdin.write(frame_img.tobytes())

    proc_mp4.stdin.close()
    proc_mp4.wait()
    print(f"-> Vidéo MP4 générée avec succès : {MP4_PATH} ({os.path.getsize(MP4_PATH) / 1024 / 1024:.2f} Mo)")

    # 3. Convertir / générer le fichier WebM (VP9) pour compatibilité web optimale
    print(f"[3/3] Encodage cinématique WebM (VP9, boucle continue sans perte)...")
    webm_cmd = [
        "ffmpeg", "-y",
        "-i", MP4_PATH,
        "-c:v", "libvpx-vp9",
        "-crf", "28",
        "-b:v", "0",
        "-pix_fmt", "yuv420p",
        WEBM_PATH
    ]
    subprocess.run(webm_cmd, check=True, stderr=subprocess.DEVNULL)
    print(f"-> Vidéo WebM générée avec succès : {WEBM_PATH} ({os.path.getsize(WEBM_PATH) / 1024 / 1024:.2f} Mo)")

    print("=== FIN DU RENDU CINÉMATIQUE 3D ===")

if __name__ == "__main__":
    generate_cinematic_video()

