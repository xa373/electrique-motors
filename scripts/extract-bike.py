"""
Extraction du vélo VOLT RIDER 2 depuis la référence uploadée.
Stratégie :
  1. Classification serrée du fond : noir pur (max<=8), rouge rayure, crème (bande titre)
  2. Flood-fill depuis les bords -> fond extérieur transparent
  3. Composantes du fond non connectées aux bords -> transparent (interstices selle/pédale...)
  4. Étiquetage des composantes opaques : on garde la plus grande (le vélo)
  5. Érosion 1px + feather gaussien, upscale léger, export RGBA
"""
from PIL import Image, ImageFilter
import numpy as np
import sys

SRC = "upload/BDE80781-98DE-495D-B2C0-352B8091B273.png"
X0, Y0, X1, Y1 = 430, 60, 1310, 927

img = Image.open(SRC).convert("RGB")
a = np.asarray(img).astype(np.int16)
c = a[Y0:Y1, X0:X1]
h, w = c.shape[:2]
r, g, b = c[..., 0], c[..., 1], c[..., 2]
mx = c.max(axis=2)
mn = c.min(axis=2)
yy = np.arange(h)[:, None]

# --- 1. classification du fond ---
bg = np.zeros((h, w), bool)
bg |= mx <= 8                                   # noir pur (0-4 mesuré)
bg |= (r > 185) & (g >= 45) & (g < 125) & (b < 140)   # rouge rayure (253,69,76)
cream = (r > 205) & (g > 200) & (b > 185)
bg |= cream & (yy < 230)                        # bande du titre (crème 246,244,239)

# --- 2. flood-fill depuis les bords (dilatation itérative) ---
flood = np.zeros((h, w), bool)
flood[0, :] = bg[0, :]
flood[-1, :] = bg[-1, :]
flood[:, 0] = bg[:, 0]
flood[:, -1] = bg[:, -1]
while True:
    d = flood.copy()
    d[1:, :] |= flood[:-1, :]
    d[:-1, :] |= flood[1:, :]
    d[:, 1:] |= flood[:, :-1]
    d[:, :-1] |= flood[:, 1:]
    d &= bg
    if (d == flood).all():
        break
    flood = d

# --- 3. interstices enfermés (fond visible entre les tubes) ---
rem = bg & ~flood
removed_inner = int(rem.sum())

# Micro-trous noirs (crevasses du pneu, câbles) : on les garde opaques
# s'ils sont isolés (< 100px) — invisibles sur fond noir, évite les
# pointillés rouges quand une bande passe derrière le pneu.
rem_labels = np.zeros((h, w), np.int32)
rem_sizes = {}
rcur = 0
for i in range(h):
    for j in range(w):
        if rem[i, j] and rem_labels[i, j] == 0:
            rcur += 1
            stack = [(i, j)]
            rem_labels[i, j] = rcur
            n = 0
            while stack:
                y, x = stack.pop()
                n += 1
                for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
                    ny, nx = y+dy, x+dx
                    if 0 <= ny < h and 0 <= nx < w and rem[ny, nx] and rem_labels[ny, nx] == 0:
                        rem_labels[ny, nx] = rcur
                        stack.append((ny, nx))
            rem_sizes[rcur] = n
keep_black_rem = np.zeros((h, w), bool)
for cid, n in rem_sizes.items():
    if n < 100:
        keep_black_rem |= (rem_labels == cid)
rem = rem & ~keep_black_rem
removed_inner = int(rem.sum())

# --- 4. composantes opaques : garder la plus grande ---
opaque = ~(flood | rem)
labels = np.zeros((h, w), np.int32)
cur = 0
sizes = {}
for i in range(h):
    for j in range(w):
        if opaque[i, j] and labels[i, j] == 0:
            cur += 1
            stack = [(i, j)]
            labels[i, j] = cur
            n = 0
            while stack:
                y, x = stack.pop()
                n += 1
                for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
                    ny, nx = y+dy, x+dx
                    if 0 <= ny < h and 0 <= nx < w and opaque[ny, nx] and labels[ny, nx] == 0:
                        labels[ny, nx] = cur
                        stack.append((ny, nx))
            sizes[cur] = n
if not sizes:
    print("ERREUR: rien détecté")
    sys.exit(1)
biggest = max(sizes, key=sizes.get)
print(f"composantes: {len(sizes)} | vélo: {sizes[biggest]}px | fantômes supprimés: {sum(v for k,v in sizes.items() if k != biggest)}px")

alpha = (labels == biggest)

# --- 4b. nettoyage ciblé des résidus titre / rayures ---
# A) bande du titre (abs y<260) : le vélo n'existe que dans le zone guidon x 790-1170
abs_y = yy + Y0
abs_x = np.arange(w)[None, :] + X0
alpha[(abs_y < 260) & (abs_x < 790)] = False
alpha[(abs_y < 260) & (abs_x > 1170)] = False

# C) franges corail (AA rayure->fond / rayure->crème) élargi
#    protections : feu arrière + réflecteur orange de la pédale
taillight = (abs_x >= 460) & (abs_x <= 510) & (abs_y >= 552) & (abs_y <= 598)
reflector = (abs_x >= 950) & (abs_x <= 1045) & (abs_y >= 785) & (abs_y <= 865)
coral = (r > g + 30) & (r > b + 30) & (g < 175) & (r < 240) & ~taillight & ~reflector
alpha &= ~coral

# D) résidus de LETTRES (AA crème/gris clair) près du guidon :
#    croissance depuis la transparence limitée à 5 px et aux gris CLAIRS
#    (mn > 120) — le métal du guidon (gris foncé) et le vert sauge restent.
zone = (abs_y < 268) & (abs_x >= 780) & (abs_x <= 1180)
grayish = (mn > 120) & ((mx - mn) < 50) & (g - r <= 14)
coralish = (r > g + 30) & (r > b + 30) & (g < 200)
ghostish = (grayish | coralish) & zone
transp = (~alpha) & zone
for _ in range(5):
    grew = ghostish & (
        transp
        | np.roll(transp, 1, 0) | np.roll(transp, -1, 0)
        | np.roll(transp, 1, 1) | np.roll(transp, -1, 1)
    )
    new = grew & ~transp
    if not new.any():
        break
    transp |= new
alpha &= ~transp

# D-bis) consolidation : dans les bandes des rayures (y > 250), tout pixel
#    sombre adjacent au vélo devient opaque — bords nets du pneu/rayons
#    sur le rouge, supprime les pointillés.
stripe_bands = ((abs_x >= 486) & (abs_x <= 622)) | ((abs_x >= 651) & (abs_x <= 787))
solid_zone = stripe_bands & (abs_y > 250)
dark_px = (mx < 95)
transp2 = (~alpha) & solid_zone & dark_px
for _ in range(2):
    near_op = (
        alpha
        | np.roll(alpha, 1, 0) | np.roll(alpha, -1, 0)
        | np.roll(alpha, 1, 1) | np.roll(alpha, -1, 1)
        | np.roll(np.roll(alpha, 1, 0), 1, 1)
        | np.roll(np.roll(alpha, 1, 0), -1, 1)
        | np.roll(np.roll(alpha, -1, 0), 1, 1)
        | np.roll(np.roll(alpha, -1, 0), -1, 1)
    )
    new = transp2 & near_op & ~alpha
    if not new.any():
        break
    alpha |= new

# re-label après nettoyage : garder la plus grande composante
labels2 = np.zeros((h, w), np.int32)
cur = 0
sizes2 = {}
for i in range(h):
    for j in range(w):
        if alpha[i, j] and labels2[i, j] == 0:
            cur += 1
            stack = [(i, j)]
            labels2[i, j] = cur
            n = 0
            while stack:
                y, x = stack.pop()
                n += 1
                for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
                    ny, nx = y+dy, x+dx
                    if 0 <= ny < h and 0 <= nx < w and alpha[ny, nx] and labels2[ny, nx] == 0:
                        labels2[ny, nx] = cur
                        stack.append((ny, nx))
            sizes2[cur] = n
biggest2 = max(sizes2, key=sizes2.get)
print(f"après nettoyage: {sizes2[biggest2]}px | résidus éliminés: {sum(v for k,v in sizes2.items() if k != biggest2)}px")
alpha = (labels2 == biggest2)

# --- 5. érosion 1px + feather ---
er = alpha.copy()
er[1:, :] &= alpha[:-1, :]
er[:-1, :] &= alpha[1:, :]
er[:, 1:] &= alpha[:, :-1]
er[:, :-1] &= alpha[:, 1:]

alpha_img = Image.fromarray((er * 255).astype(np.uint8))
alpha_img = alpha_img.filter(ImageFilter.GaussianBlur(0.9))

# --- bbox + export ---
arr_a = np.asarray(alpha_img)
ys, xs = np.where(arr_a > 40)
pad = 6
bx0, by0 = max(xs.min()-pad, 0), max(ys.min()-pad, 0)
bx1, by1 = min(xs.max()+pad, w), min(ys.max()+pad, h)
print(f"bbox vélo dans crop: {bx0},{by0} -> {bx1},{by1}  (abs: {bx0+X0},{by0+Y0})")

rgba = np.dstack([c.astype(np.uint8), arr_a])
out = Image.fromarray(rgba, "RGBA").crop((bx0, by0, bx1, by1))

# upscale doux pour affichage hero
target_w = 1200
ratio = target_w / out.width
out = out.resize((target_w, int(out.height * ratio)), Image.LANCZOS)
out.save("public/products/rider2-cut.png")
print(f"rider2-cut.png: {out.size}, interstices retirés: {removed_inner}px")

# --- QA : composites ---
bgm = Image.new("RGB", out.size, (255, 0, 255))
bgm.paste(out, (0, 0), out)
bgm.save("/tmp/qa-magenta.png")
bgk = Image.new("RGB", out.size, (5, 5, 5))
bgk.paste(out, (0, 0), out)
bgk.save("/tmp/qa-black.png")

# --- vignettes (relevées sur la référence) ---
for i, (ty0, ty1) in enumerate([(365, 529), (548, 712), (731, 895)], 1):
    t = img.crop((1490, ty0, 1654, ty1))
    t.save(f"public/products/thumb-{i}.png")
print("vignettes sauvegardées")
