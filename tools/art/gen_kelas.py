"""Generator SVG ruang kelas gaya coretan pulpen (3/4 dari belakang kelas)."""
import math, random

R = random.Random(7)
INK = "#1F3A93"
RED = "#D7263D"
out = []


def f(v):
    return f"{v:.1f}"


def wob(points, amp=0.9, closed=False):
    """Polyline -> path halus dengan goyangan kecil (kesan tangan)."""
    pts = []
    n = len(points)
    seq = points + ([points[0]] if closed else [])
    for i in range(len(seq) - 1):
        (x0, y0), (x1, y1) = seq[i], seq[i + 1]
        L = math.hypot(x1 - x0, y1 - y0)
        k = max(1, int(L / 14))
        nx, ny = (-(y1 - y0) / L, (x1 - x0) / L) if L else (0, 0)
        for j in range(k):
            t = j / k
            o = R.uniform(-amp, amp) if (j or i) else 0
            pts.append((x0 + (x1 - x0) * t + nx * o, y0 + (y1 - y0) * t + ny * o))
    pts.append(seq[-1])
    d = f"M{f(pts[0][0])} {f(pts[0][1])}"
    for i in range(1, len(pts) - 1):
        mx, my = (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2
        d += f" Q{f(pts[i][0])} {f(pts[i][1])} {f(mx)} {f(my)}"
    d += f" L{f(pts[-1][0])} {f(pts[-1][1])}"
    if closed:
        d += " Z"
    return d


def line(x0, y0, x1, y1, w=2.0, c=INK, amp=0.8, op=1):
    out.append(f'<path d="{wob([(x0, y0), (x1, y1)], amp)}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" opacity="{op}"/>')


def poly(pts, w=2.0, c=INK, fill="none", amp=0.8, closed=True, extra=""):
    out.append(f'<path d="{wob(pts, amp, closed)}" fill="{fill}" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {extra}/>')


def ell(cx, cy, rx, ry, w=2.0, c=INK, fill="none", amp=0.6, over=True, extra=""):
    n = 26
    a0 = R.uniform(0, 6.28)
    pts = []
    tot = n + (2 if over else 0)
    for i in range(tot + 1):
        a = a0 + 2 * math.pi * i / n
        rr = 1 + R.uniform(-0.025, 0.025)
        pts.append((cx + math.cos(a) * rx * rr, cy + math.sin(a) * ry * rr))
    d = wob(pts, amp * 0.3)
    out.append(f'<path d="{d}" fill="{fill}" stroke="{c}" stroke-width="{w}" stroke-linecap="round" {extra}/>')


def hatch(clip_id, x, y, w, h, gap=5, ang=45, c=INK, sw=1, op=0.55):
    """Arsiran garis sejajar di dalam clipPath."""
    s = []
    a = math.radians(ang)
    dx, dy = math.cos(a), math.sin(a)
    L = w + h
    cx, cy = x + w / 2, y + h / 2
    k = int(L / gap)
    for i in range(-k, k + 1):
        ox, oy = -dy * i * gap, dx * i * gap
        x0, y0 = cx + ox - dx * L, cy + oy - dy * L
        x1, y1 = cx + ox + dx * L, cy + oy + dy * L
        s.append(f"M{f(x0)} {f(y0)} L{f(x1)} {f(y1)}")
    out.append(f'<path d="{" ".join(s)}" stroke="{c}" stroke-width="{sw}" opacity="{op}" clip-path="url(#{clip_id})"/>')


clips = []


def clip_ellipse(cid, cx, cy, rx, ry):
    clips.append(f'<clipPath id="{cid}"><ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{f(rx)}" ry="{f(ry)}"/></clipPath>')


def clip_path(cid, d):
    clips.append(f'<clipPath id="{cid}"><path d="{d}"/></clipPath>')


def text(x, y, s, size=22, c=INK, fam="Caveat", weight=700, rot=0, anchor="start"):
    s = s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    out.append(f'<text x="{f(x)}" y="{f(y)}" font-family="{fam}" font-size="{size}" font-weight="{weight}" fill="{c}" text-anchor="{anchor}" transform="rotate({rot} {f(x)} {f(y)})">{s}</text>')


# ======================= RUANG =======================
W, H = 820, 680
FLOOR_Y = 150
# dinding depan (bidang menghadap kita)
poly([(6, 6), (814, 6), (814, FLOOR_Y), (6, FLOOR_Y)], 2.6, fill="#EEF3FB")
# garis lantai + list kayu
line(6, FLOOR_Y - 8, 814, FLOOR_Y - 8, 1.4)
# lantai: ubin
poly([(6, FLOOR_Y), (814, FLOOR_Y), (814, 674), (6, 674)], 2.6)
for x in range(66, 814, 62):
    line(x, FLOOR_Y + 2, x + (x - 410) * 0.06, 672, 0.9, "#7C8DB5", 0.6, 0.55)
for y in [196, 250, 312, 382, 460, 546, 640]:
    line(8, y, 812, y, 0.9, "#7C8DB5", 0.6, 0.55)

# papan tulis
poly([(170, 20), (650, 18), (652, 112), (168, 114)], 2.6, fill="#FFFFFF")
poly([(160, 112), (662, 110), (662, 122), (158, 124)], 2.0, fill="#C9D6EE")
# coretan dosen di papan: catatan kuliah yang "beneran"
text(180, 36, "Bab 4 · Persamaan Kuadrat", 16, RED, rot=-1)
line(180, 40, 336, 39, 1.4, RED)
text(180, 60, "ax² + bx + c = 0", 20)
text(180, 80, "x = (−b ± √(b² − 4ac)) / 2a", 15, fam="Caveat", weight=600)
text(180, 100, "contoh: x² − 5x + 6 = 0", 15, fam="Caveat", weight=600)
text(330, 100, "→ x = 2 atau 3", 15, RED, fam="Caveat", weight=700)
# sketsa grafik y = (x − 2)(x − 3)
GX, GY = 420, 28
AX = GY + 52
line(GX, AX, GX + 150, AX, 1.2)
line(GX + 14, GY + 2, GX + 14, GY + 76, 1.2)
text(GX + 152, AX + 4, "x", 12, fam="Caveat", weight=600)
text(GX + 18, GY + 8, "y", 12, fam="Caveat", weight=600)
U = 30
pts = []
for t in range(0, 41):
    x = 0.9 + t * 0.075
    pts.append((GX + 14 + x * U, AX - (x - 2) * (x - 3) * 18))
out.append(f'<path d="{wob(pts, 0.3, False)}" fill="none" stroke="{INK}" stroke-width="2" stroke-linecap="round"/>')
for xv in (2, 3):
    rx = GX + 14 + xv * U
    out.append(f'<circle cx="{rx}" cy="{AX}" r="3.4" fill="{RED}"/>')
    text(rx, AX - 8, str(xv), 12, RED, fam="Caveat", weight=700, anchor="middle")
# tanggal + kotak penting
text(642, 32, "Sel, 8/12", 14, anchor="end", fam="Caveat", weight=600)
poly([(578, 70), (644, 68), (645, 104), (577, 106)], 1.6, RED)
text(611, 84, "UAS:", 14, RED, anchor="middle")
text(611, 100, "bab 1–5!!", 14, RED, anchor="middle")
# penghapus & spidol di tray
poly([(250, 113), (282, 113), (282, 121), (250, 121)], 1.5, fill="#F4A259")
poly([(300, 115), (330, 114), (331, 119), (300, 120)], 1.3, fill=RED)

# jam dinding
ell(92, 56, 28, 28, 2.4, fill="#FFFFFF")
for k in range(12):
    a = k * math.pi / 6
    line(92 + math.cos(a) * 22, 56 + math.sin(a) * 22, 92 + math.cos(a) * 25, 56 + math.sin(a) * 25, 1.2)
line(92, 56, 92, 38, 2.2)
line(92, 56, 106, 62, 2.2, RED)
text(92, 100, "07:58", 16, anchor="middle")

# mading
poly([(690, 24), (796, 22), (798, 114), (688, 116)], 2.2, fill="#F3E2C4")
for (x, y, w, h, r, col) in [(700, 32, 34, 40, -4, "#FFFFFF"), (742, 30, 44, 30, 3, "#FFF6B8"), (744, 68, 40, 38, -2, "#FFD8E4"), (700, 80, 36, 28, 2, "#CFF1D6")]:
    out.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{col}" stroke="{INK}" stroke-width="1.2" transform="rotate({r} {x + w / 2} {y + h / 2})"/>')
    out.append(f'<circle cx="{x + w / 2}" cy="{y + 3}" r="3" fill="{RED}"/>')
text(708, 56, "UAS", 13)
text(750, 50, "lomba", 13)

# AC
poly([(36, 112), (148, 112), (148, 136), (36, 136)], 1.8, fill="#FFFFFF")
for i in range(5):
    line(44, 120 + i * 3.5, 140, 120 + i * 3.5, 0.8, "#7C8DB5")

# pintu (kiri, di lantai, terbuka dengan busur ayun)
poly([(8, 560), (22, 560), (22, 650), (8, 650)], 2.0, fill="#E9C893")
out.append(f'<path d="M22 560 A 90 90 0 0 1 104 640" fill="none" stroke="{INK}" stroke-width="1.2" stroke-dasharray="5 5"/>')
text(28, 666, "keluar", 15, fam="Kalam", weight=400)

# jendela (dinding kanan, digambar di tepi)
for y0 in [190, 330, 470]:
    poly([(800, y0), (814, y0), (814, y0 + 90), (800, y0 + 90)], 1.8, fill="#D6E9F8")
    line(807, y0 + 4, 807, y0 + 86, 1.0)
    # gorden bergelombang
    out.append(f'<path d="{wob([(796, y0 - 4), (790, y0 + 20), (796, y0 + 44), (790, y0 + 70), (796, y0 + 94)], 0.6)}" fill="none" stroke="{RED}" stroke-width="1.6" opacity="0.7"/>')

# tanaman pojok
poly([(770, 600), (800, 600), (796, 640), (774, 640)], 2.0, fill="#F4A259")
for a in [-60, -30, 0, 30, 60, -90, 90]:
    ra = math.radians(a - 90)
    x1, y1 = 785 + math.cos(ra) * 34, 600 + math.sin(ra) * 34
    out.append(f'<path d="M785 600 Q {f(785 + math.cos(ra) * 12 + 8)} {f(600 + math.sin(ra) * 20)} {f(x1)} {f(y1)}" fill="none" stroke="#2E8B57" stroke-width="2.2" stroke-linecap="round"/>')
    ell(x1, y1, 6, 4, 1.4, "#2E8B57", "#CFF1D6")

# tempat sampah + bola kertas
poly([(752, 166), (780, 166), (776, 204), (756, 204)], 2.0, fill="#FFFFFF")
for i in range(3):
    line(758 + i * 8, 170, 760 + i * 6, 200, 0.9, "#7C8DB5")
for (x, y) in [(766, 160), (730, 216)]:
    ell(x, y, 8, 7, 1.4, fill="#FFFFFF")
    line(x - 4, y - 2, x + 3, y + 2, 0.9)
    line(x - 2, y + 4, x + 4, y - 4, 0.9)

# ======================= MEJA DOSEN =======================
def meja(x, y, w, h, depth, warna="#E9C893", kaki=True):
    out.append(f'<rect x="{x + 6}" y="{y + h + depth}" width="{w - 4}" height="12" rx="6" fill="#1F3A93" opacity="0.08"/>')
    poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], 2.2, fill=warna)
    poly([(x, y + h), (x + w, y + h), (x + w, y + h + depth), (x, y + h + depth)], 2.2, fill="#D4B07A")
    for i in range(3):
        yy = y + 6 + i * (h - 10) / 2.5
        line(x + 10, yy, x + w * R.uniform(0.35, 0.6), yy + R.uniform(-1, 1), 0.8, "#A07A45", 0.5)
    if kaki:
        line(x + 6, y + h + depth, x + 6, y + h + depth + 10, 2.2)
        line(x + w - 6, y + h + depth, x + w - 6, y + h + depth + 10, 2.2)


meja(300, 176, 210, 36, 14)
# laptop (bagian belakang layar kelihatan)
poly([(320, 160), (392, 160), (394, 200), (318, 200)], 2.0, fill="#C9D6EE")
ell(356, 180, 6, 6, 1.2)
# mug + uap
poly([(418, 178), (436, 178), (434, 200), (420, 200)], 1.8, fill="#FFFFFF")
ell(440, 189, 6, 6, 1.4)
out.append(f'<path d="{wob([(424, 172), (420, 164), (426, 156), (422, 148)], 0.5)}" fill="none" stroke="#7C8DB5" stroke-width="1.4"/>')
out.append(f'<path d="{wob([(431, 172), (435, 164), (430, 156), (434, 148)], 0.5)}" fill="none" stroke="#7C8DB5" stroke-width="1.4"/>')
# tumpukan kertas ujian
for i in range(4):
    poly([(452 + i, 196 - i * 3), (500 + i, 194 - i * 3), (502 + i, 206 - i * 3), (454 + i, 208 - i * 3)], 1.3, fill="#FFFFFF")

# ======================= SOROT PANDANG DOSEN (stabilo) =======================
EYE = (600, 126)
cone = [EYE, (150, 640), (470, 676)]
clip_path("cone", f"M{EYE[0]} {EYE[1]} L150 640 L470 676 Z")
out.append(f'<path d="M{EYE[0]} {EYE[1]} L150 640 L470 676 Z" fill="#FFE066" opacity="0.42"/>')
hatch("cone", 140, 180, 500, 500, gap=11, ang=-35, c="#E8B800", sw=2.2, op=0.45)
poly(cone, 1.4, "#E8B800", closed=True, extra='stroke-dasharray="8 6"')

# ======================= MEJA MAHASISWA =======================
DESK_W, DESK_H, DESK_D = 206, 30, 10
COLS = [56, 306, 556]
ROWS = [262, 392, 522]


def kursi_belakang(cx, top):
    """Sandaran kursi (menutupi punggung bawah)."""
    poly([(cx - 22, top + 10), (cx + 22, top + 10), (cx + 20, top + 22), (cx - 20, top + 22)], 2.0, fill="#B9C6E4")
    line(cx - 16, top + 22, cx - 16, top + 32, 2.0)
    line(cx + 16, top + 22, cx + 16, top + 32, 2.0)


HAIR = ["#2C2C2A", "#4A3423", "#1B1B2F", "#6B4226"]


def mahasiswa(cx, cy, baju, gaya, rambut="#2C2C2A", noleh=0, tidur=False, keringat=False, pemain=False):
    """Mahasiswa duduk dilihat dari belakang-atas. cy = pusat kepala."""
    uid = f"h{int(cx)}_{int(cy)}"
    # badan / punggung
    body = [(cx - 26, cy + 56), (cx - 24, cy + 22), (cx - 12, cy + 12), (cx + 12, cy + 12), (cx + 24, cy + 22), (cx + 26, cy + 56)]
    poly(body, 2.2, fill=baju)
    if pemain:
        # tudung hoodie
        out.append(f'<path d="{wob([(cx - 16, cy + 14), (cx - 10, cy + 30), (cx + 10, cy + 30), (cx + 16, cy + 14)], 0.5, False)}" fill="none" stroke="{INK}" stroke-width="1.8"/>')
    else:
        line(cx, cy + 16, cx, cy + 52, 1.0, INK, 0.5, 0.5)
    # lengan (siku keliatan di samping)
    ell(cx - 30, cy + 30, 7, 12, 2.0, fill=baju)
    ell(cx + 30, cy + 30, 7, 12, 2.0, fill=baju)
    # kepala
    hx = cx + noleh * 4
    if gaya == "hijab":
        poly([(hx - 24, cy + 18), (hx - 22, cy - 8), (hx - 10, cy - 22), (hx + 10, cy - 22), (hx + 22, cy - 8), (hx + 24, cy + 18), (hx, cy + 26)], 2.2, fill="#F7C6D9")
        out.append(f'<path d="{wob([(hx - 12, cy - 10), (hx - 2, cy + 18)], 0.4, False)}" stroke="{INK}" stroke-width="1" fill="none" opacity="0.6"/>')
        out.append(f'<path d="{wob([(hx + 8, cy - 14), (hx + 14, cy + 16)], 0.4, False)}" stroke="{INK}" stroke-width="1" fill="none" opacity="0.6"/>')
        return
    # telinga
    ell(hx - 19, cy + 2, 4, 6, 1.6, fill="#F6D5B8")
    ell(hx + 19, cy + 2, 4, 6, 1.6, fill="#F6D5B8")
    if noleh:
        # sisi muka kelihatan saat noleh ke kanan: pipi, mata melirik
        ell(hx + 10, cy + 4, 10, 12, 1.8, fill="#F6D5B8")
        ell(hx + 15, cy + 1, 2.6, 2.6, 1.2, fill=INK)
        line(hx + 11, cy - 5, hx + 19, cy - 7, 1.4)
    ell(hx, cy, 18, 19, 2.2, fill=rambut if gaya != "botak" else "#F6D5B8")
    clip_ellipse(uid, hx, cy, 18, 19)
    if gaya in ("pendek", "jabrik", "keriting"):
        hatch(uid, hx - 20, cy - 20, 40, 40, gap=3.2, ang=70 if gaya != "keriting" else 20, c="#FFFFFF", sw=0.8, op=0.35)
    if gaya == "jabrik":
        out.append(f'<path d="{wob([(hx - 16, cy - 10), (hx - 12, cy - 26), (hx - 6, cy - 14), (hx, cy - 30), (hx + 6, cy - 14), (hx + 12, cy - 26), (hx + 16, cy - 10)], 0.4)}" fill="{rambut}" stroke="{INK}" stroke-width="2" stroke-linejoin="round"/>')
    if gaya == "keriting":
        for a in range(0, 360, 36):
            ra = math.radians(a)
            ell(hx + math.cos(ra) * 17, cy + math.sin(ra) * 18, 5, 5, 1.6, fill=rambut)
    if gaya == "kuncir":
        out.append(f'<path d="{wob([(hx, cy + 14), (hx + 4, cy + 34), (hx - 2, cy + 46)], 0.4, False)}" fill="none" stroke="{rambut}" stroke-width="9" stroke-linecap="round"/>')
        ell(hx, cy + 16, 5, 4, 1.6, fill=RED)
    if gaya == "panjang":
        poly([(hx - 18, cy), (hx - 20, cy + 40), (hx + 20, cy + 40), (hx + 18, cy)], 2.0, fill=rambut)
        ell(hx, cy, 18, 19, 2.2, fill=rambut)
    # pusaran rambut
    if tidur:
        text(hx + 18, cy - 18, "z", 18, rot=-10)
        text(hx + 28, cy - 30, "Z", 24, rot=-10)
    if keringat:
        for (dx, dy, s) in [(-24, -10, 1), (24, -16, 1.2), (28, 6, 0.9)]:
            x, y = hx + dx, cy + dy
            out.append(f'<path d="M{f(x)} {f(y - 8 * s)} Q {f(x + 5 * s)} {f(y)} {f(x)} {f(y + 3 * s)} Q {f(x - 5 * s)} {f(y)} {f(x)} {f(y - 8 * s)} Z" fill="#9FD3F5" stroke="{INK}" stroke-width="1.2"/>')


def kertas(x, y, isi=False, rot=0):
    out.append(f'<g transform="rotate({rot} {x + 18} {y + 12})">')
    poly([(x, y), (x + 38, y), (x + 38, y + 24), (x, y + 24)], 1.4, fill="#FFFFFF")
    for i in range(3):
        line(x + 4, y + 6 + i * 6, x + (30 if isi else 20 + i * 4), y + 6 + i * 6, 0.9, INK if isi else "#9AA3C0", 0.3)
    out.append("</g>")


def pensil(x, y, rot):
    out.append(f'<g transform="rotate({rot} {x} {y})"><path d="M{x} {y} h 30 l 6 3 l -6 3 h -30 z" fill="#FAC775" stroke="{INK}" stroke-width="1.3"/><path d="M{x} {y} h -5 v 6 h 5" fill="#F7C6D9" stroke="{INK}" stroke-width="1.3"/></g>')


def tas(x, y, warna):
    poly([(x, y), (x + 26, y - 2), (x + 28, y + 30), (x - 2, y + 30)], 2.0, fill=warna)
    poly([(x + 4, y + 14), (x + 22, y + 13), (x + 23, y + 26), (x + 3, y + 26)], 1.4)
    out.append(f'<path d="M{x + 6} {y} q 7 -10 14 0" fill="none" stroke="{INK}" stroke-width="1.6"/>')


murid = {
    (0, 0): [("#BFD7F0", "pendek"), ("#F7C6D9", "hijab")],
    (1, 0): [("#CFF1D6", "kuncir"), ("#FFF6B8", "jabrik")],
    (2, 0): [("#E2D6F5", "keriting"), ("#BFD7F0", "pendek")],
    (0, 1): [("#FFF6B8", "panjang"), ("#CFF1D6", "pendek")],
    (1, 1): [("PLAYER", ""), ("TEMEN", "")],
    (2, 1): [("#F7C6D9", "hijab"), ("#E2D6F5", "jabrik")],
    (0, 2): [("#CFF1D6", "keriting"), ("#BFD7F0", "pendek")],
    (1, 2): [("#E2D6F5", "pendek"), ("#FFF6B8", "panjang")],
    (2, 2): [("#BFD7F0", "jabrik"), ("#F7C6D9", "kuncir")],
}

for r, y in enumerate(ROWS):
    for c, x in enumerate(COLS):
        meja(x, y, DESK_W, DESK_H, DESK_D)
        for s in range(2):
            px = x + 52 + s * 102
            kertas(px - 19, y + 3, isi=(r, c, s) == (1, 1, 1), rot=R.uniform(-6, 6))
            if R.random() < 0.6:
                pensil(px + 14, y + 22, R.uniform(-30, 20))
        for s in range(2):
            px = x + 52 + s * 102
            spec = murid[(c, r)][s]
            cy = y + DESK_H + DESK_D + 26
            if spec[0] == "PLAYER":
                mahasiswa(px, cy, "#F4A259", "pendek", "#1B1B2F", noleh=1, keringat=True, pemain=True)
            elif spec[0] == "TEMEN":
                mahasiswa(px, cy, "#9FE1CB", "pendek", "#4A3423")
                # kacamata temen dari belakang (gagang)
                line(px - 18, cy - 2, px - 24, cy, 1.4)
                line(px + 18, cy - 2, px + 24, cy, 1.4)
            else:
                tidur = (c, r, s) == (2, 2, 0)
                mahasiswa(px, cy, spec[0], spec[1], HAIR[(c + r + s) % 4], tidur=tidur)
            kursi_belakang(px, cy + 34)
        if (c + r) % 2 == 0 and (c, r) != (0, 2):
            tas(x - 34, y + 54, "#B9C6E4" if c else "#F7C6D9")

# ======================= DOSEN: Bu Dwi (menghadap kelas) =======================
import dosen_fig, pena as _pena
_pena.out.clear(); _pena.clips.clear()
dosen_fig.bu_dwi(600, 138)
clips.extend(_pena.clips)
out.append('<g transform="translate(600 150) scale(0.78) translate(-600 -138)">' + "".join(_pena.out) + '</g>')

# balon kata
poly([(656, 76), (808, 70), (812, 112), (680, 118), (652, 134), (664, 116), (658, 114)], 2.2, fill="#FFFFFF")
text(734, 102, "uhuk... uhuk!", 24, anchor="middle")

# ======================= ANOTASI PULPEN MERAH =======================
PX, PY = COLS[1] + 52, ROWS[1] + DESK_H + DESK_D + 26
# efek penanda pemain: aura stabilo berdenyut + panah "kamu" yang mantul + kilau
out.append(f'<g class="pemain-aura" style="transform-origin: {PX}px {PY + 14}px"><ellipse cx="{PX}" cy="{PY + 14}" rx="48" ry="50" fill="none" stroke="#FFE066" stroke-width="12" opacity="0.75"/>'
           f'<path d="{wob([(PX - 46, PY - 4), (PX - 30, PY - 34), (PX, PY - 40), (PX + 32, PY - 32), (PX + 48, PY + 2), (PX + 46, PY + 36), (PX + 24, PY + 62), (PX - 18, PY + 64), (PX - 44, PY + 38)], 0.8, True)}" fill="none" stroke="#E8B800" stroke-width="2.2"/></g>')
out.append(f'<g class="pemain-panah"><path d="M{PX - 34} {PY - 92} q 34 -10 68 0 l -2 24 q -32 6 -64 0 z" fill="#FFE066" stroke="{INK}" stroke-width="2.2"/>'
           f'<text x="{PX}" y="{PY - 73}" font-family="Caveat" font-size="22" font-weight="700" fill="{INK}" text-anchor="middle">kamu</text>'
           f'<path d="M{PX - 9} {PY - 66} l 9 14 l 9 -14 z" fill="#FFE066" stroke="{INK}" stroke-width="2.2" stroke-linejoin="round"/></g>')
for i, (sx, sy, r) in enumerate([(PX + 54, PY - 20, 7), (PX - 56, PY + 8, 5), (PX + 50, PY + 50, 5)]):
    out.append(f'<path class="pemain-kilau pk{i}" style="transform-origin: {sx}px {sy}px" d="M{sx} {sy - r} L{sx + r * 0.3} {sy - r * 0.3} L{sx + r} {sy} L{sx + r * 0.3} {sy + r * 0.3} L{sx} {sy + r} L{sx - r * 0.3} {sy + r * 0.3} L{sx - r} {sy} L{sx - r * 0.3} {sy - r * 0.3} Z" fill="#FFE066" stroke="{INK}" stroke-width="1.4"/>')
# garis lirikan ke kertas temen
TX, TY = COLS[1] + 154, ROWS[1] + 14
out.append(f'<path d="M{PX + 18} {PY - 6} Q {PX + 60} {PY - 50} {TX - 18} {TY + 6}" fill="none" stroke="{RED}" stroke-width="1.8" stroke-dasharray="4 5"/>')
text(TX + 24, TY - 6, "jawaban!", 20, RED, rot=-4)
ell(TX, TY + 12, 26, 18, 1.8, RED)

body = "\n".join(out)
svg = (f'<svg width="820" height="680" viewBox="0 0 820 680" style="position: absolute; left: 84px; top: 20px" role="img" '
       f'aria-label="Ruang kelas digambar pulpen dari belakang: Bu Dwi berhijab ungu dan bertunik bunga berdiri di depan papan tulis sambil batuk, '
       f'sorot pandangnya diarsir stabilo, pemain berhoodie oranye di baris tengah ditandai aura kuning dan panah bertuliskan kamu, sedang melirik kertas temen">'
       f'<defs>{"".join(clips)}</defs>\n{body}\n</svg>')
open("/home/claude/lirikdesign/kelas.svg", "w").write(svg)
print(len(svg))
