/** Utilitas gambar Graphics: potong poligon, arsiran di dalam poligon cembung, garis putus-putus. */
import Phaser from 'phaser';

export type P = { x: number; y: number };

const V = (p: P) => new Phaser.Math.Vector2(p.x, p.y);

/** Potong poligon dengan persegi panjang (Sutherland–Hodgman). */
export function potongKotak(poly: P[], x0: number, y0: number, x1: number, y1: number): P[] {
  const sisi: [(p: P) => boolean, (a: P, b: P) => P][] = [
    [(p) => p.x >= x0, (a, b) => ({ x: x0, y: a.y + ((b.y - a.y) * (x0 - a.x)) / (b.x - a.x) })],
    [(p) => p.x <= x1, (a, b) => ({ x: x1, y: a.y + ((b.y - a.y) * (x1 - a.x)) / (b.x - a.x) })],
    [(p) => p.y >= y0, (a, b) => ({ x: a.x + ((b.x - a.x) * (y0 - a.y)) / (b.y - a.y), y: y0 })],
    [(p) => p.y <= y1, (a, b) => ({ x: a.x + ((b.x - a.x) * (y1 - a.y)) / (b.y - a.y), y: y1 })],
  ];
  let out = poly;
  for (const [dalam, potong] of sisi) {
    const inp = out;
    out = [];
    for (let i = 0; i < inp.length; i++) {
      const a = inp[i];
      const b = inp[(i + 1) % inp.length];
      const da = dalam(a);
      const db = dalam(b);
      if (da) out.push(a);
      if (da !== db) out.push(potong(a, b));
    }
    if (!out.length) break;
  }
  return out;
}

/** Potong garis tak hingga (titik o, arah d) dengan poligon cembung → ruas [t0, t1] atau null. */
function potongGaris(o: P, d: P, poly: P[]): [number, number] | null {
  let t0 = -Infinity;
  let t1 = Infinity;
  // arah poligon (searah/berlawanan jarum jam)
  let luas = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    luas += a.x * b.y - b.x * a.y;
  }
  const s = luas > 0 ? 1 : -1;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    // normal ke dalam
    const nx = -(b.y - a.y) * s;
    const ny = (b.x - a.x) * s;
    const pembilang = nx * (o.x - a.x) + ny * (o.y - a.y);
    const penyebut = nx * d.x + ny * d.y;
    if (Math.abs(penyebut) < 1e-9) {
      if (pembilang < 0) return null;
      continue;
    }
    const t = -pembilang / penyebut;
    if (penyebut > 0) t0 = Math.max(t0, t);
    else t1 = Math.min(t1, t);
    if (t0 > t1) return null;
  }
  return [t0, t1];
}

/** Arsiran garis sejajar di dalam poligon cembung. */
export function arsir(g: Phaser.GameObjects.Graphics, poly: P[], jarakGaris: number, sudutDerajat: number) {
  if (poly.length < 3) return;
  const a = (sudutDerajat * Math.PI) / 180;
  const d = { x: Math.cos(a), y: Math.sin(a) };
  const n = { x: -d.y, y: d.x };
  let lo = Infinity;
  let hi = -Infinity;
  for (const p of poly) {
    const v = p.x * n.x + p.y * n.y;
    lo = Math.min(lo, v);
    hi = Math.max(hi, v);
  }
  for (let v = Math.ceil(lo / jarakGaris) * jarakGaris; v <= hi; v += jarakGaris) {
    const o = { x: n.x * v, y: n.y * v };
    const r = potongGaris(o, d, poly);
    if (!r) continue;
    g.lineBetween(o.x + d.x * r[0], o.y + d.y * r[0], o.x + d.x * r[1], o.y + d.y * r[1]);
  }
}

/** Keliling poligon putus-putus. */
export function putusPutus(g: Phaser.GameObjects.Graphics, poly: P[], garis = 8, celah = 6, tutup = true) {
  const n = tutup ? poly.length : poly.length - 1;
  for (let i = 0; i < n; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const L = Math.hypot(b.x - a.x, b.y - a.y);
    const ux = (b.x - a.x) / L;
    const uy = (b.y - a.y) / L;
    for (let t = 0; t < L; t += garis + celah) {
      const t2 = Math.min(L, t + garis);
      g.lineBetween(a.x + ux * t, a.y + uy * t, a.x + ux * t2, a.y + uy * t2);
    }
  }
}

export function isiPoligon(g: Phaser.GameObjects.Graphics, poly: P[]) {
  if (poly.length >= 3) g.fillPoints(poly.map(V), true);
}

/** Kotak tulisan tangan (sudut tidak simetris). */
export function kotakTangan(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, isi?: number, garis?: number, tebal = 2.5) {
  const r = { tl: 14, tr: 9, br: 13, bl: 10 };
  if (isi !== undefined) g.fillStyle(isi).fillRoundedRect(x, y, w, h, r);
  if (garis !== undefined) g.lineStyle(tebal, garis).strokeRoundedRect(x, y, w, h, r);
}

/** Kotak putus-putus dengan sudut membulat sederhana (buat kartu curiga/panik). */
export function kotakPutus(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, garis = 7, celah = 5) {
  const r = 10;
  const pts: P[] = [];
  const sudut = (cx: number, cy: number, a0: number) => {
    for (let i = 0; i <= 4; i++) {
      const a = a0 + (i / 4) * (Math.PI / 2);
      pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
    }
  };
  sudut(x + w - r, y + r, -Math.PI / 2);
  sudut(x + w - r, y + h - r, 0);
  sudut(x + r, y + h - r, Math.PI / 2);
  sudut(x + r, y + r, Math.PI);
  // jalan sepanjang keliling dengan pola putus-putus kontinu
  let sisa = 0;
  let gambar = true;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const L = Math.hypot(b.x - a.x, b.y - a.y);
    let t = 0;
    while (t < L) {
      if (sisa <= 0) {
        gambar = !gambar;
        sisa = gambar ? garis : celah;
      }
      const lang = Math.min(sisa, L - t);
      if (gambar) {
        const ux = (b.x - a.x) / L;
        const uy = (b.y - a.y) / L;
        g.lineBetween(a.x + ux * t, a.y + uy * t, a.x + ux * (t + lang), a.y + uy * (t + lang));
      }
      t += lang;
      sisa -= lang;
    }
  }
}
