/**
 * Port TypeScript dari tools/art/pena.py: bikin SVG gaya coretan pulpen (garis sedikit goyang).
 * Dipakai saat boot buat membuat tekstur (lihat gambar/aset.ts). Goyangannya pakai RNG ber-seed
 * supaya gambarnya sama tiap kali dimuat.
 *
 * Ingat: <text> di SVG yang dimuat jadi gambar TIDAK bisa pakai webfont → semua teks di Phaser.
 */
import { buatRng } from '../sim/rng.ts';
import type { Rng } from '../sim/rng.ts';

export const INK = '#1F3A93';
export const RED = '#D7263D';
export const SK = '#F6D5B8';

export type Pt = [number, number];

const f = (v: number) => v.toFixed(1);

export class Pena {
  readonly out: string[] = [];
  readonly defs: string[] = [];
  readonly R: Rng;
  private idClip = 0;

  constructor(seed: number) {
    this.R = buatRng(seed);
  }

  raw(s: string) {
    this.out.push(s);
  }

  /** Polyline → path halus dengan goyangan kecil (kesan tangan). */
  wob(points: Pt[], amp = 0.9, closed = false): string {
    const R = this.R;
    const pts: Pt[] = [];
    const seq = closed ? [...points, points[0]] : points;
    for (let i = 0; i < seq.length - 1; i++) {
      const [x0, y0] = seq[i];
      const [x1, y1] = seq[i + 1];
      const L = Math.hypot(x1 - x0, y1 - y0);
      const k = Math.max(1, Math.floor(L / 14));
      const nx = L ? -(y1 - y0) / L : 0;
      const ny = L ? (x1 - x0) / L : 0;
      for (let j = 0; j < k; j++) {
        const t = j / k;
        const o = j || i ? R.range(-amp, amp) : 0;
        pts.push([x0 + (x1 - x0) * t + nx * o, y0 + (y1 - y0) * t + ny * o]);
      }
    }
    pts.push(seq[seq.length - 1]);
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2;
      const my = (pts[i][1] + pts[i + 1][1]) / 2;
      d += ` Q${f(pts[i][0])} ${f(pts[i][1])} ${f(mx)} ${f(my)}`;
    }
    d += ` L${f(pts[pts.length - 1][0])} ${f(pts[pts.length - 1][1])}`;
    if (closed) d += ' Z';
    return d;
  }

  line(x0: number, y0: number, x1: number, y1: number, w = 2, c = INK, amp = 0.8, op = 1) {
    this.out.push(`<path d="${this.wob([[x0, y0], [x1, y1]], amp)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`);
  }

  poly(pts: Pt[], w = 2, c = INK, fill = 'none', amp = 0.8, closed = true, extra = '') {
    this.out.push(`<path d="${this.wob(pts, amp, closed)}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`);
  }

  /** Path bebas yang digoyang (tidak ditutup), mis. lengkung rambut. */
  coret(pts: Pt[], w = 2, c = INK, amp = 0.5, extra = '') {
    this.out.push(`<path d="${this.wob(pts, amp, false)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`);
  }

  ell(cx: number, cy: number, rx: number, ry: number, w = 2, c = INK, fill = 'none', amp = 0.6, over = true, extra = '') {
    const R = this.R;
    const n = 26;
    const a0 = R.range(0, 6.28);
    const tot = n + (over ? 2 : 0);
    const pts: Pt[] = [];
    for (let i = 0; i <= tot; i++) {
      const a = a0 + (2 * Math.PI * i) / n;
      const rr = 1 + R.range(-0.025, 0.025);
      pts.push([cx + Math.cos(a) * rx * rr, cy + Math.sin(a) * ry * rr]);
    }
    this.out.push(`<path d="${this.wob(pts, amp * 0.3)}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`);
  }

  clipEllipse(cx: number, cy: number, rx: number, ry: number): string {
    const id = `c${this.idClip++}`;
    this.defs.push(`<clipPath id="${id}"><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}"/></clipPath>`);
    return id;
  }

  clipPath(d: string): string {
    const id = `c${this.idClip++}`;
    this.defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
    return id;
  }

  /** Arsiran garis sejajar di dalam clipPath. */
  hatch(clipId: string, x: number, y: number, w: number, h: number, gap = 5, ang = 45, c = INK, sw = 1, op = 0.55) {
    const s: string[] = [];
    const a = (ang * Math.PI) / 180;
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    const L = w + h;
    const cx = x + w / 2;
    const cy = y + h / 2;
    const k = Math.floor(L / gap);
    for (let i = -k; i <= k; i++) {
      const ox = -dy * i * gap;
      const oy = dx * i * gap;
      s.push(`M${f(cx + ox - dx * L)} ${f(cy + oy - dy * L)} L${f(cx + ox + dx * L)} ${f(cy + oy + dy * L)}`);
    }
    this.out.push(`<path d="${s.join(' ')}" stroke="${c}" stroke-width="${sw}" opacity="${op}" clip-path="url(#${clipId})"/>`);
  }

  /** Bintang kilau 4 sudut. */
  kilau(sx: number, sy: number, r: number, fill = '#FFE066') {
    const p = (a: number, b: number) => `${f(sx + a)} ${f(sy + b)}`;
    this.out.push(`<path d="M${p(0, -r)} L${p(r * 0.3, -r * 0.3)} L${p(r, 0)} L${p(r * 0.3, r * 0.3)} L${p(0, r)} L${p(-r * 0.3, r * 0.3)} L${p(-r, 0)} L${p(-r * 0.3, -r * 0.3)} Z" fill="${fill}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`);
  }

  /** Bungkus jadi dokumen SVG. viewBox = [x, y, lebar, tinggi]. */
  svg(vb: [number, number, number, number]): string {
    const [x, y, w, h] = vb;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}"><defs>${this.defs.join('')}</defs>${this.out.join('')}</svg>`;
  }
}
