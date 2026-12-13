"""Gambar 5 dosen (tampak depan, berdiri) gaya pulpen. Semua menulis ke pena.out / pena.clips.
Titik acuan: (cx, cy) = pusat kepala. Tinggi badan ~ cy-34 .. cy+150."""
import sys
sys.path.insert(0, "/home/claude/lirikdesign")
import pena
from pena import poly, line, ell, wob, clip_path, INK, RED

SK = "#F6D5B8"
o = pena.out


def P(s):
    o.append(s)


def stroke_arm(pts, warna, lebar=10):
    d = wob(pts, 0.4, False)
    P(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{lebar + 4}" stroke-linecap="round" stroke-linejoin="round"/>')
    P(f'<path d="{d}" fill="none" stroke="{warna}" stroke-width="{lebar}" stroke-linecap="round" stroke-linejoin="round"/>')


def tangan(x, y, r=5.5):
    ell(x, y, r, r, 1.8, fill=SK)


def motif(cid, pts, jenis, c1, c2=None):
    """Isi motif di dalam poligon pts (sudah digambar)."""
    clip_path(cid, wob(pts, 0, True))
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    x0, x1, y0, y1 = int(min(xs)) - 10, int(max(xs)) + 10, int(min(ys)) - 6, int(max(ys)) + 6
    d = []
    if jenis == "kotak":
        for x in range(x0, x1, 9):
            d.append(f"M{x} {y0} V{y1}")
        for y in range(y0, y1, 9):
            d.append(f"M{x0} {y} H{x1}")
        P(f'<path d="{" ".join(d)}" stroke="{c1}" stroke-width="1.4" opacity="0.8" clip-path="url(#{cid})"/>')
    elif jenis == "garis":
        for x in range(x0, x1, 6):
            d.append(f"M{x} {y0} V{y1}")
        P(f'<path d="{" ".join(d)}" stroke="{c1}" stroke-width="1.2" opacity="0.85" clip-path="url(#{cid})"/>')
    elif jenis == "bunga":
        warna = [c1, c2 or c1, "#3E9C5A", "#FFFFFF"]
        k = 0
        for j, y in enumerate(range(y0 + 8, y1, 17)):
            for x in range(x0 + (j % 2) * 9, x1, 18):
                c = warna[k % len(warna)]; k += 1
                petals = "".join(f'<circle cx="{x + dx}" cy="{y + dy}" r="3.2"/>' for dx, dy in [(0, -3.6), (3.4, 0), (0, 3.6), (-3.4, 0)])
                P(f'<g fill="{c}" stroke="{INK}" stroke-width="0.7" clip-path="url(#{cid})">{petals}<circle cx="{x}" cy="{y}" r="1.8" fill="#FFE066"/></g>')


def muka(cx, cy, ekspresi="datar", kacamata=None, pipi=False, wanita=False):
    """Mata, alis, mulut. kacamata: None | 'bulat' | 'baca' | 'kotak'."""
    if ekspresi == "galak":
        P(f'<path d="M{cx - 16} {cy - 12} L{cx - 4} {cy - 6} M{cx + 16} {cy - 12} L{cx + 4} {cy - 6}" stroke="{INK}" stroke-width="3.6" stroke-linecap="round"/>')
    elif ekspresi == "nyebelin":
        P(f'<path d="M{cx - 14} {cy - 8} q 5 -2 10 0" fill="none" stroke="{INK}" stroke-width="1.6" stroke-linecap="round"/>')
        P(f'<path d="M{cx + 4} {cy - 10} q 6 -5 11 -1" fill="none" stroke="{INK}" stroke-width="1.6" stroke-linecap="round"/>')
    elif ekspresi == "lemas":
        P(f'<path d="M{cx - 15} {cy - 7} l 11 -3 M{cx + 15} {cy - 7} l -11 -3" stroke="{INK}" stroke-width="2.2" stroke-linecap="round"/>')
    else:
        line(cx - 15, cy - 9, cx - 4, cy - 8, 2.2)
        line(cx + 4, cy - 8, cx + 15, cy - 9, 2.2)
    # mata
    if ekspresi == "lemas":
        P(f'<path d="M{cx - 13} {cy + 1} q 4 3 8 0 M{cx + 5} {cy + 1} q 4 3 8 0" fill="none" stroke="{INK}" stroke-width="2"/>')
    elif ekspresi == "senyum_seram":
        P(f'<path d="M{cx - 13} {cy + 2} q 4 -4 8 0 M{cx + 5} {cy + 2} q 4 -4 8 0" fill="none" stroke="{INK}" stroke-width="2.4" stroke-linecap="round"/>')
    else:
        ell(cx - 9, cy + 1, 2.7, 2.9, 1, fill=INK)
        ell(cx + 9, cy + 1, 2.7, 2.9, 1, fill=INK)
    if wanita and ekspresi not in ("lemas", "galak"):
        P(f'<path d="M{cx - 12} {cy - 2} l -3 -3 M{cx - 9} {cy - 2.5} l -1 -4 M{cx + 12} {cy - 2} l 3 -3 M{cx + 9} {cy - 2.5} l 1 -4" stroke="{INK}" stroke-width="1.3" stroke-linecap="round"/>')
    if kacamata == "bulat":
        ell(cx - 9, cy + 1, 7.5, 7, 2.0)
        ell(cx + 9, cy + 1, 7.5, 7, 2.0)
        line(cx - 1.5, cy, cx + 1.5, cy, 1.6)
    elif kacamata == "kotak":
        poly([(cx - 16, cy - 4), (cx - 2, cy - 4), (cx - 3, cy + 6), (cx - 15, cy + 6)], 2.0)
        poly([(cx + 2, cy - 4), (cx + 16, cy - 4), (cx + 15, cy + 6), (cx + 3, cy + 6)], 2.0)
        line(cx - 2, cy - 2, cx + 2, cy - 2, 1.6)
    elif kacamata == "baca":  # kacamata baca melorot di hidung, setengah bingkai
        P(f'<path d="M{cx - 16} {cy + 6} q 7 8 14 0 M{cx + 2} {cy + 6} q 7 8 14 0 M{cx - 16} {cy + 6} H{cx - 2} M{cx + 2} {cy + 6} H{cx + 16}" fill="none" stroke="{INK}" stroke-width="2"/>')
    # hidung + mulut
    P(f'<path d="M{cx} {cy + 2} q -3 7 1 9" fill="none" stroke="{INK}" stroke-width="1.4"/>')
    if pipi:
        ell(cx - 14, cy + 12, 4, 2.5, 0, fill="#F2A7A7", over=False)
        ell(cx + 14, cy + 12, 4, 2.5, 0, fill="#F2A7A7", over=False)
    if wanita and ekspresi != "lemas":
        P(f'<path d="M{cx - 6} {cy + 16} q 6 5 12 0 q -6 -2 -12 0 z" fill="#D9707A" stroke="{INK}" stroke-width="1.2"/>')
    elif ekspresi == "senyum_seram":
        P(f'<path d="M{cx - 9} {cy + 15} q 9 8 18 0" fill="#FFFFFF" stroke="{INK}" stroke-width="2"/>')
        P(f'<path d="M{cx - 15} {cy - 9} L{cx - 4} {cy - 7} M{cx + 15} {cy - 9} L{cx + 4} {cy - 7}" stroke="{INK}" stroke-width="3.4" stroke-linecap="round"/>')
    elif ekspresi in ("galak",):
        P(f'<path d="M{cx - 7} {cy + 20} q 7 -5 14 0" fill="none" stroke="{INK}" stroke-width="2.2"/>')
    elif ekspresi == "nyebelin":
        P(f'<path d="M{cx - 6} {cy + 18} q 8 3 12 -3" fill="none" stroke="{INK}" stroke-width="2"/>')
    elif ekspresi in ("lemas",):
        P(f'<path d="M{cx - 5} {cy + 19} q 5 -2 10 0" fill="none" stroke="{INK}" stroke-width="1.8"/>')
    else:
        line(cx - 5, cy + 18, cx + 5, cy + 18, 1.8)


def kepala_pria(cx, cy, rambut):
    ell(cx - 23, cy + 3, 5, 7, 1.8, fill=SK)
    ell(cx + 23, cy + 3, 5, 7, 1.8, fill=SK)
    ell(cx, cy, 23, 26, 2.4, fill=SK)
    if rambut == "tipis_putih":
        P(f'<path d="M{cx - 23} {cy + 2} q -2 -14 6 -20 M{cx + 23} {cy + 2} q 2 -14 -6 -20" fill="none" stroke="#C9C9C4" stroke-width="6" stroke-linecap="round"/>')
        P(f'<path d="M{cx - 23} {cy + 2} q -2 -14 6 -20 M{cx + 23} {cy + 2} q 2 -14 -6 -20" fill="none" stroke="{INK}" stroke-width="1" stroke-linecap="round" opacity="0.6"/>')
        P(f'<path d="M{cx - 12} {cy - 22} q 10 -8 24 -2 M{cx - 9} {cy - 18} q 10 -7 20 -1" fill="none" stroke="#B4B4AE" stroke-width="1.4"/>')
        P(f'<path d="M{cx - 6} {cy - 14} q 5 -2 10 0" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.8"/>')
        # kerutan dahi
        P(f'<path d="M{cx - 10} {cy - 12} q 10 -3 20 0" fill="none" stroke="{INK}" stroke-width="0.9" opacity="0.6"/>')
    elif rambut == "klimis_belakang":
        P(f'<path d="M{cx - 24} {cy + 2} q -4 -30 24 -32 q 28 2 24 32 q -4 -12 -8 -16 q -8 -6 -16 -6 q -10 0 -16 6 q -6 4 -8 16 z" fill="#2B2B33" stroke="{INK}" stroke-width="1.8"/>')
        P(f'<path d="M{cx - 14} {cy - 22} q 14 -8 30 0 M{cx - 10} {cy - 26} q 12 -6 24 0" fill="none" stroke="#6E6E78" stroke-width="1.2"/>')
        P(f'<path d="M{cx - 24} {cy - 2} l 3 -8 M{cx + 24} {cy - 2} l -3 -8" stroke="#C9C9C4" stroke-width="3"/>')


def hijab(cx, cy, warna, panjang=40, lebar=34, motif_warna=None, dalam="#2C2C2A", gaya="pashmina"):
    """Hijab: tutup kepala pas, wajah oval, juntaian lembut di bahu & dada dengan lipatan."""
    gelap = "rgba(0,0,0,0.18)"
    L = panjang
    # juntaian di dada (digambar di atas badan)
    drape = (f"M{cx - 22} {cy + 16} C{cx - lebar - 8} {cy + 30} {cx - lebar - 4} {cy + L} {cx - lebar + 6} {cy + L + 4} "
             f"Q{cx - 6} {cy + L + 16} {cx + 4} {cy + L + 10} "
             f"Q{cx + 18} {cy + L + 4} {cx + lebar - 2} {cy + L - 2} "
             f"C{cx + lebar + 6} {cy + L - 14} {cx + lebar + 4} {cy + 28} {cx + 22} {cy + 16} Z")
    P(f'<path d="{drape}" fill="{warna}" stroke="{INK}" stroke-width="2.2" stroke-linejoin="round"/>')
    # lipatan juntaian
    P(f'<path d="M{cx - 18} {cy + 30} q -8 {L * 0.4} -4 {L * 0.75} M{cx + 4} {cy + 34} q 4 {L * 0.4} -2 {L * 0.7} M{cx + 20} {cy + 30} q 8 {L * 0.35} 6 {L * 0.6}" fill="none" stroke="{gelap}" stroke-width="2.2" stroke-linecap="round"/>')
    # penutup kepala
    P(f'<path d="M{cx - 27} {cy + 8} Q{cx - 30} {cy - 33} {cx} {cy - 33} Q{cx + 30} {cy - 33} {cx + 27} {cy + 8} '
      f'Q{cx + 26} {cy + 26} {cx} {cy + 32} Q{cx - 26} {cy + 26} {cx - 27} {cy + 8} Z" fill="{warna}" stroke="{INK}" stroke-width="2.4"/>')
    if motif_warna:
        cid = f"hj{int(cx)}{int(cy)}"
        P(f'<clipPath id="{cid}"><path d="{drape}"/><ellipse cx="{cx}" cy="{cy - 2}" rx="28" ry="33"/></clipPath>')
        dots = "".join(f'<circle cx="{x}" cy="{y}" r="1.5"/>' for x in range(int(cx - lebar - 6), int(cx + lebar + 6), 8) for y in range(int(cy - 32), int(cy + L + 14), 8))
        P(f'<g fill="{motif_warna}" clip-path="url(#{cid})" opacity="0.75">{dots}</g>')
    # wajah
    P(f'<ellipse cx="{cx}" cy="{cy + 4}" rx="17" ry="20.5" fill="{SK}" stroke="{INK}" stroke-width="2"/>')
    # ciput (dalaman) tipis di dahi
    P(f'<path d="M{cx - 16} {cy - 4} Q{cx} {cy - 19} {cx + 16} {cy - 4}" fill="none" stroke="{dalam}" stroke-width="3.2" stroke-linecap="round"/>')
    # lipatan samping wajah + bros
    P(f'<path d="M{cx - 21} {cy - 8} q -3 14 2 26 M{cx + 21} {cy - 8} q 3 14 -2 26" fill="none" stroke="{gelap}" stroke-width="2"/>')
    if gaya == "pashmina":
        P(f'<circle cx="{cx + 19}" cy="{cy + 22}" r="2.6" fill="#E8C35A" stroke="{INK}" stroke-width="1"/>')


# ============================================================ 5 DOSEN
def pak_r(cx, cy):
    """60an, rambut tipis putih, kemeja kotak lengan pendek dimasukkan, celana bahan coklat, pegang HP jauh."""
    # kaki
    poly([(cx - 20, cy + 84), (cx + 20, cy + 84), (cx + 18, cy + 146), (cx + 3, cy + 146), (cx, cy + 100), (cx - 3, cy + 146), (cx - 18, cy + 146)], 2.2, fill="#8A6A4A")
    ell(cx - 11, cy + 149, 11, 5, 2, fill="#3A2A22"); ell(cx + 11, cy + 149, 11, 5, 2, fill="#3A2A22")
    # badan
    t = [(cx - 30, cy + 86), (cx - 31, cy + 40), (cx - 18, cy + 26), (cx + 18, cy + 26), (cx + 31, cy + 40), (cx + 30, cy + 86)]
    poly(t, 2.4, fill="#EFE3C6")
    motif("prT", t, "kotak", "#B98A5A")
    P(f'<path d="M{cx - 8} {cy + 26} l 8 12 l 8 -12" fill="#EFE3C6" stroke="{INK}" stroke-width="2"/>')
    line(cx, cy + 38, cx, cy + 82, 1.4)
    for yy in (48, 60, 72):
        ell(cx + 2, cy + yy, 1.6, 1.6, 0.8, fill=INK)
    poly([(cx - 30, cy + 80), (cx + 30, cy + 80), (cx + 30, cy + 86), (cx - 30, cy + 86)], 1.6, fill="#3A2A22")
    poly([(cx - 4, cy + 79), (cx + 4, cy + 79), (cx + 4, cy + 87), (cx - 4, cy + 87)], 1.2, fill="#C9A227")
    # saku + pulpen
    poly([(cx - 24, cy + 44), (cx - 10, cy + 44), (cx - 10, cy + 56), (cx - 24, cy + 56)], 1.4)
    line(cx - 20, cy + 38, cx - 20, cy + 50, 2.6, "#1F3A93")
    # lengan pendek + tangan pegang HP jauh di depan
    stroke_arm([(cx - 30, cy + 36), (cx - 40, cy + 56)], "#EFE3C6", 12)
    stroke_arm([(cx - 40, cy + 56), (cx - 30, cy + 74), (cx - 8, cy + 66)], SK, 7)
    stroke_arm([(cx + 30, cy + 36), (cx + 40, cy + 56)], "#EFE3C6", 12)
    stroke_arm([(cx + 40, cy + 56), (cx + 52, cy + 66), (cx + 58, cy + 48)], SK, 7)
    P(f'<g transform="rotate(12 {cx + 58} {cy + 36})"><rect x="{cx + 50}" y="{cy + 22}" width="16" height="28" rx="3" fill="#2C2C2A" stroke="{INK}" stroke-width="2"/><rect x="{cx + 52}" y="{cy + 25}" width="12" height="20" fill="#9FD3F5"/></g>')
    tangan(cx + 57, cy + 48)
    tangan(cx - 8, cy + 66)
    kepala_pria(cx, cy, "tipis_putih")
    muka(cx, cy, "datar", "baca")
    P(f'<path d="M{cx - 18} {cy + 16} q -2 6 2 8 M{cx + 18} {cy + 16} q 2 6 -2 8" fill="none" stroke="{INK}" stroke-width="1" opacity="0.6"/>')


def bu_dwi(cx, cy):
    """Berhijab, badan berisi, tunik bunga warna-warni, rok panjang, kacamata, lagi sakit (tisu + termos)."""
    # rok panjang
    poly([(cx - 40, cy + 96), (cx + 40, cy + 96), (cx + 44, cy + 146), (cx - 44, cy + 146)], 2.2, fill="#2F6B4F")
    ell(cx - 14, cy + 149, 11, 5, 2, fill="#5A3A2E"); ell(cx + 14, cy + 149, 11, 5, 2, fill="#5A3A2E")
    # tunik berisi
    t = [(cx - 44, cy + 106), (cx - 42, cy + 44), (cx - 26, cy + 26), (cx + 26, cy + 26), (cx + 42, cy + 44), (cx + 44, cy + 106)]
    poly(t, 2.4, fill="#F08A3C")
    motif("dwT", t, "bunga", "#D7263D", "#7B4FB0")
    # lengan panjang, satu pegang tisu di dekat mulut, satu pegang termos
    stroke_arm([(cx - 40, cy + 46), (cx - 52, cy + 72), (cx - 30, cy + 84)], "#F08A3C", 13)
    tangan(cx - 30, cy + 84)
    poly([(cx - 36, cy + 66), (cx - 26, cy + 62), (cx - 20, cy + 74), (cx - 30, cy + 78)], 1.4, fill="#FFFFFF")
    stroke_arm([(cx + 40, cy + 46), (cx + 52, cy + 72), (cx + 46, cy + 92)], "#F08A3C", 13)
    poly([(cx + 40, cy + 76), (cx + 56, cy + 76), (cx + 56, cy + 112), (cx + 40, cy + 112)], 2, fill="#9FD3F5")
    poly([(cx + 40, cy + 70), (cx + 56, cy + 70), (cx + 56, cy + 78), (cx + 40, cy + 78)], 1.6, fill="#1F3A93")
    tangan(cx + 46, cy + 92)
    hijab(cx, cy, "#8E3B8E", panjang=46, lebar=40, motif_warna="#E9B8E9", gaya="instan")
    muka(cx, cy, "lemas", "bulat", pipi=True, wanita=True)


def bu_helen(cx, cy):
    """40an, minimalis: blus putih tulang longgar + cardigan navy panjang, kulot krem lebar, hijab pashmina mustard, pegang HP."""
    P(f'<path d="M{cx - 26} {cy + 94} L{cx + 26} {cy + 94} L{cx + 34} {cy + 144} L{cx + 2} {cy + 144} L{cx} {cy + 112} L{cx - 2} {cy + 144} L{cx - 34} {cy + 144} Z" fill="#E3D3B4" stroke="{INK}" stroke-width="2.2" stroke-linejoin="round"/>')
    ell(cx - 16, cy + 147, 11, 4.5, 1.8, fill="#B5835A"); ell(cx + 16, cy + 147, 11, 4.5, 1.8, fill="#B5835A")
    # blus dengan pinggang
    t = [(cx - 28, cy + 98), (cx - 30, cy + 40), (cx - 20, cy + 26), (cx + 20, cy + 26), (cx + 30, cy + 40), (cx + 28, cy + 98)]
    P(f'<path d="M{cx - 28} {cy + 98} L{cx - 30} {cy + 40} Q{cx - 26} {cy + 28} {cx - 18} {cy + 26} L{cx + 18} {cy + 26} Q{cx + 26} {cy + 28} {cx + 30} {cy + 40} Q{cx + 22} {cy + 70} {cx + 28} {cy + 98} Z" fill="#F6F1E4" stroke="{INK}" stroke-width="2.2"/>')
    # cardigan panjang terbuka
    P(f'<path d="M{cx - 32} {cy + 116} L{cx - 34} {cy + 42} Q{cx - 30} {cy + 28} {cx - 18} {cy + 26} L{cx - 10} {cy + 34} L{cx - 14} {cy + 118} Z" fill="#2E3E6B" stroke="{INK}" stroke-width="2.2"/>')
    P(f'<path d="M{cx + 32} {cy + 116} L{cx + 34} {cy + 42} Q{cx + 30} {cy + 28} {cx + 18} {cy + 26} L{cx + 10} {cy + 34} L{cx + 14} {cy + 118} Z" fill="#2E3E6B" stroke="{INK}" stroke-width="2.2"/>')
    stroke_arm([(cx - 32, cy + 44), (cx - 42, cy + 74), (cx - 36, cy + 98)], "#2E3E6B", 11)
    tangan(cx - 36, cy + 99, 5)
    stroke_arm([(cx + 32, cy + 44), (cx + 42, cy + 80), (cx + 20, cy + 84)], "#2E3E6B", 11)
    P(f'<rect x="{cx + 4}" y="{cy + 62}" width="15" height="25" rx="3" fill="#2C2C2A" stroke="{INK}" stroke-width="2"/><rect x="{cx + 6}" y="{cy + 65}" width="11" height="17" fill="#9FD3F5"/>')
    tangan(cx + 19, cy + 84, 5)
    hijab(cx, cy, "#E0A526", panjang=36, lebar=32, dalam="#8A5A12")
    muka(cx, cy, "nyebelin", None, wanita=True)


def bu_anit(cx, cy):
    """Dosen muda stylish, korporat: blazer camel pas badan, dalaman hitam, celana slim hitam, sepatu runcing, hijab pashmina modern abu, jam tangan, map laptop di tangan."""
    # celana slim
    P(f'<path d="M{cx - 20} {cy + 94} L{cx + 20} {cy + 94} L{cx + 17} {cy + 144} L{cx + 5} {cy + 144} L{cx} {cy + 108} L{cx - 5} {cy + 144} L{cx - 17} {cy + 144} Z" fill="#26262E" stroke="{INK}" stroke-width="2.2" stroke-linejoin="round"/>')
    P(f'<path d="M{cx - 19} {cy + 144} l -8 6 h 14 z M{cx + 19} {cy + 144} l 8 6 h -14 z" fill="#7A2333" stroke="{INK}" stroke-width="1.8" stroke-linejoin="round"/>')
    # dalaman hitam
    P(f'<path d="M{cx - 14} {cy + 26} L{cx + 14} {cy + 26} L{cx + 16} {cy + 96} L{cx - 16} {cy + 96} Z" fill="#2C2C2A" stroke="{INK}" stroke-width="2"/>')
    # blazer pas badan + kerah
    for sgn in (-1, 1):
        P(f'<path d="M{cx + sgn * 6} {cy + 30} L{cx + sgn * 20} {cy + 26} Q{cx + sgn * 30} {cy + 30} {cx + sgn * 32} {cy + 44} Q{cx + sgn * 26} {cy + 70} {cx + sgn * 30} {cy + 104} L{cx + sgn * 8} {cy + 104} L{cx + sgn * 10} {cy + 64} Z" fill="#C9935A" stroke="{INK}" stroke-width="2.2" stroke-linejoin="round"/>')
        P(f'<path d="M{cx + sgn * 8} {cy + 34} L{cx + sgn * 18} {cy + 50} L{cx + sgn * 12} {cy + 62}" fill="none" stroke="{INK}" stroke-width="1.6"/>')
    ell(cx + 10, cy + 76, 2, 2, 1, fill="#2C2C2A")
    # lengan blazer: kiri peluk map laptop, kanan lurus dgn jam
    stroke_arm([(cx + 32, cy + 46), (cx + 40, cy + 76), (cx + 36, cy + 100)], "#C9935A", 11)
    poly([(cx + 30, cy + 92), (cx + 42, cy + 92), (cx + 42, cy + 97), (cx + 30, cy + 97)], 1.2, fill="#E8C35A")
    tangan(cx + 36, cy + 101, 5)
    P(f'<rect x="{cx - 44}" y="{cy + 50}" width="30" height="40" rx="4" fill="#3D4A6B" stroke="{INK}" stroke-width="2" transform="rotate(-8 {cx - 29} {cy + 70})"/>')
    stroke_arm([(cx - 32, cy + 46), (cx - 40, cy + 70), (cx - 18, cy + 76)], "#C9935A", 11)
    tangan(cx - 18, cy + 76, 5)
    hijab(cx, cy, "#9AA0AE", panjang=28, lebar=28, dalam="#2C2C2A")
    muka(cx, cy, "galak", None, wanita=True)


def pak_akmal(cx, cy):
    """Kaprodi: kemeja biru muda garis lengan panjang dimasukkan, agak berisi, rambut disisir rapi ke belakang, galak, bawa map."""
    # aura: bayangan gelap bergelombang di belakang badan
    P(f'<path d="M{cx - 58} {cy + 150} C{cx - 70} {cy + 60} {cx - 54} {cy - 30} {cx} {cy - 40} C{cx + 54} {cy - 30} {cx + 70} {cy + 60} {cx + 58} {cy + 150} Z" fill="#3B2F6B" opacity="0.08"/>')
    P(f'<path d="M{cx - 52} {cy + 110} q -12 -30 -2 -60 q -10 -20 4 -44 M{cx + 52} {cy + 110} q 12 -30 2 -60 q 10 -20 -4 -44 M{cx - 30} {cy - 34} q 10 -8 20 -4 M{cx + 30} {cy - 34} q -10 -8 -20 -4" fill="none" stroke="#1F1B3A" stroke-width="2.2" stroke-linecap="round" opacity="0.45"/>')
    poly([(cx - 24, cy + 92), (cx + 24, cy + 92), (cx + 22, cy + 146), (cx + 3, cy + 146), (cx, cy + 108), (cx - 3, cy + 146), (cx - 22, cy + 146)], 2.2, fill="#2B2B33")
    ell(cx - 12, cy + 149, 11, 5, 2, fill="#111"); ell(cx + 12, cy + 149, 11, 5, 2, fill="#111")
    t = [(cx - 34, cy + 94), (cx - 38, cy + 64), (cx - 34, cy + 40), (cx - 20, cy + 26), (cx + 20, cy + 26), (cx + 34, cy + 40), (cx + 38, cy + 64), (cx + 34, cy + 94)]
    poly(t, 2.4, fill="#CFE0F5")
    motif("akT", t, "garis", "#7C9BC9")
    P(f'<path d="M{cx - 9} {cy + 26} l 9 10 l 9 -10" fill="#CFE0F5" stroke="{INK}" stroke-width="2"/>')
    line(cx, cy + 36, cx, cy + 90, 1.4)
    poly([(cx - 34, cy + 88), (cx + 34, cy + 88), (cx + 34, cy + 95), (cx - 34, cy + 95)], 1.6, fill="#111")
    poly([(cx - 4, cy + 87), (cx + 4, cy + 87), (cx + 4, cy + 96), (cx - 4, cy + 96)], 1.2, fill="#B9B9B9")
    # lengan: satu menyilang pegang map merah, satu lurus dengan jam tangan
    stroke_arm([(cx + 34, cy + 42), (cx + 46, cy + 72), (cx + 42, cy + 98)], "#CFE0F5", 13)
    poly([(cx + 36, cy + 90), (cx + 48, cy + 90), (cx + 48, cy + 96), (cx + 36, cy + 96)], 1.4, fill="#C9A227")
    tangan(cx + 42, cy + 100)
    stroke_arm([(cx - 34, cy + 42), (cx - 46, cy + 70), (cx - 14, cy + 74)], "#CFE0F5", 13)
    poly([(cx - 30, cy + 50), (cx + 2, cy + 46), (cx + 4, cy + 86), (cx - 28, cy + 90)], 2.2, fill=RED)
    line(cx - 24, cy + 58, cx - 4, cy + 56, 1.4, "#FFFFFF")
    tangan(cx - 14, cy + 74)
    kepala_pria(cx, cy, "klimis_belakang")
    muka(cx, cy, "senyum_seram", None)
    # bayangan di mata (aura)
    P(f'<path d="M{cx - 16} {cy - 4} h 32" stroke="#1F1B3A" stroke-width="7" opacity="0.12"/>')


GAMBAR = {"r": pak_r, "dwi": bu_dwi, "helen": bu_helen, "anit": bu_anit, "akmal": pak_akmal}


def svg_dosen(key, w=190, h=230, label=""):
    pena.out.clear(); pena.clips.clear()
    cx, cy = 95, 52
    GAMBAR[key](cx, cy)
    body = "".join(pena.out)
    return (f'<svg width="{w}" height="{h}" viewBox="10 8 170 210" role="img" aria-label="{label}" style="display: block; flex: none">'
            f'<defs>{"".join(pena.clips)}</defs>{body}</svg>')
