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


