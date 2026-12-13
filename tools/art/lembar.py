"""Helper bersama untuk artboard gaya buku tulis Anti Remed."""
I = '#1F3A93'; R = '#D7263D'; Y = '#FFE066'; P = '#FBF7EA'; SUB = '#4A5A8C'; HIJAU = '#2E8B57'
PM = "font-family=\"'Permanent Marker', cursive\""

FONT_LINK = ('<link rel="preconnect" href="https://fonts.googleapis.com">\n'
             '<link href="https://fonts.googleapis.com/css2?family=Kalam:wght@400;700&amp;family=Caveat:wght@600;700&amp;family=Permanent+Marker&amp;display=swap" rel="stylesheet">')


def ikon(size=96, label="Ikon Anti Remed: kertas ujian dengan nilai A dilingkari merah"):
    """Ikon terpilih: opsi A, Nilai A."""
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 100 100" role="img" aria-label="{label}" style="display: block; flex: none">'
            f'<rect x="4" y="4" width="92" height="92" rx="22" fill="{Y}"/>'
            f'<g transform="translate(50 52) scale(1.16) translate(-50 -52) rotate(-6 50 52)">'
            f'<path d="M26 20 H62 L76 34 V84 H26 Z" fill="#FFFFFF" stroke="{I}" stroke-width="5" stroke-linejoin="round"/>'
            f'<path d="M62 20 V34 H76" fill="#DCE6F5" stroke="{I}" stroke-width="5" stroke-linejoin="round"/>'
            f'<path d="M34 46 h20 M34 56 h14" stroke="#BFD7F0" stroke-width="4" stroke-linecap="round"/></g>'
            f'<g transform="translate(60 64) rotate(-10)"><path d="M-22 2 q -2 -24 24 -25 q 23 1 22 25 q -2 22 -24 22 q -24 -1 -22 -26 q 4 -14 18 -19" fill="#FFFFFF" fill-opacity="0.85" stroke="{R}" stroke-width="6" stroke-linecap="round"/>'
            f'<text x="0" y="11" text-anchor="middle" {PM} font-size="30" fill="{R}">A</text></g></svg>')


def wordmark(px=40):
    return (f'<span style="font-family: \'Permanent Marker\', cursive; font-size: {px}px; color: {I}; line-height: 1; white-space: nowrap">'
            f'Anti <span style="color: {R}">Remed</span></span>')


def logo(icon=56, px=40, gap=14):
    return f'<div style="display: flex; align-items: center; gap: {gap}px">{ikon(icon)}{wordmark(px)}</div>'


def kartu(inner, pad="16px 20px", rot="0deg", bg="#FFFFFF", border=f"2.5px solid {I}", extra=""):
    return (f'<div style="background: {bg}; border: {border}; border-radius: 14px 9px 13px 10px; padding: {pad}; '
            f'transform: rotate({rot}); {extra}">{inner}</div>')


def tombol(text, primer=False, px=24):
    bg = Y if primer else '#FFFFFF'
    return (f'<button style="font-family: \'Caveat\', cursive; font-size: {px}px; font-weight: 700; color: {I}; background: {bg}; '
            f'border: 2.5px solid {I}; padding: 4px 22px; min-height: 48px; border-radius: 44% 48% 42% 46% / 58% 60% 55% 62%; cursor: pointer">{text}</button>')


def judul(h, sub=""):
    s = f'<span style="font-size: 17px; color: {SUB}">{sub}</span>' if sub else ''
    return (f'<div style="display: flex; align-items: baseline; gap: 18px; margin-bottom: 18px">'
            f'<h1 style="margin: 0; font-family: \'Caveat\', cursive; font-size: 52px; font-weight: 700; line-height: 1">{h}</h1>{s}</div>')


def halaman(title, w, h, body, css="", pad="28px 34px 30px 96px", margin=True):
    garis = (f'<div style="position: absolute; left: 64px; top: 0; bottom: 0; width: 2px; background: #E58C8C"></div>' if margin else '')
    return f'''<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
{FONT_LINK}
<style>
body{{margin:0}}
{css}
</style>
</helmet>
<div style="width: {w}px; height: {h}px; box-sizing: border-box; padding: {pad}; position: relative; overflow: hidden; background-color: {P}; background-image: repeating-linear-gradient(to bottom, transparent 0, transparent 31px, #BFD7F0 31px, #BFD7F0 32px); font-family: 'Kalam', cursive; color: {I}">
{garis}
{body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{
renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''


def simpan(nama, html):
    open(f'/home/claude/lirikdesign/project/{nama}', 'w').write(html)
