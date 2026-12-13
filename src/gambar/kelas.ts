/**
 * Generator SVG kelas berlapis (port dari tools/art/gen_kelas.py).
 * Tiap fungsi mengembalikan satu SVG = satu tekstur. Teks TIDAK di sini (dibuat di Phaser).
 *
 * Koordinat:
 * - ruang & meja dosen: koordinat layar langsung (viewBox mengikuti posisi di layar).
 * - meja murid: (0,0) = pusat meja.
 * - murid/pemain: (0,0) = pusat kepala.
 */
import { INK, Pena, RED, SK } from './pena.ts';
import type { Pt } from './pena.ts';

export interface DefSvg {
  key: string;
  svg: string;
  /** Titik asal (origin) sprite, 0..1. */
  ox: number;
  oy: number;
}

// ======================= RUANG =======================
export function svgRuang(): DefSvg {
  const p = new Pena(7);
  const { poly, line, ell } = bind(p);
  // dinding depan
  poly([[90, 28], [898, 28], [898, 165], [90, 165]], 2.6, INK, '#EEF3FB');
  line(92, 157, 896, 157, 1.4);
  // lantai: ubin buku kotak-kotak
  poly([[90, 170], [898, 170], [898, 692], [90, 692]], 2.6);
  for (let x = 152; x < 898; x += 62) line(x, 172, x + (x - 494) * 0.06, 690, 0.9, '#7C8DB5', 0.6, 0.5);
  for (const y of [214, 262, 314, 370, 432, 500, 574, 652]) line(92, y, 896, y, 0.9, '#7C8DB5', 0.6, 0.5);

  // papan tulis + tray
  poly([[252, 38], [735, 36], [737, 130], [250, 132]], 2.6, INK, '#FFFFFF');
  poly([[242, 130], [747, 128], [747, 140], [240, 142]], 2.0, INK, '#C9D6EE');
  poly([[332, 131], [366, 131], [366, 139], [332, 139]], 1.5, INK, '#F4A259');
  poly([[384, 133], [416, 132], [417, 137], [384, 138]], 1.3, INK, RED);

  // jam dinding (jarum digambar Phaser supaya bisa jalan)
  ell(176, 75, 28, 28, 2.4, INK, '#FFFFFF');
  for (let k = 0; k < 12; k++) {
    const a = (k * Math.PI) / 6;
    line(176 + Math.cos(a) * 22, 75 + Math.sin(a) * 22, 176 + Math.cos(a) * 25, 75 + Math.sin(a) * 25, 1.2);
  }
  // AC
  poly([[120, 132], [232, 132], [232, 156], [120, 156]], 1.8, INK, '#FFFFFF');
  for (let i = 0; i < 5; i++) line(128, 139 + i * 3.5, 224, 139 + i * 3.5, 0.8, '#7C8DB5');

  // mading
  poly([[773, 42], [880, 40], [882, 134], [771, 136]], 2.2, INK, '#F3E2C4');
  const kertasMading: [number, number, number, number, number, string][] = [
    [782, 50, 34, 40, -4, '#FFFFFF'], [824, 48, 46, 30, 3, '#FFF6B8'], [826, 86, 42, 40, -2, '#FFD8E4'], [782, 98, 36, 30, 2, '#CFF1D6'],
  ];
  for (const [x, y, w, h, r, col] of kertasMading) {
    p.raw(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}" stroke="${INK}" stroke-width="1.2" transform="rotate(${r} ${x + w / 2} ${y + h / 2})"/>`);
    p.raw(`<circle cx="${x + w / 2}" cy="${y + 3}" r="3" fill="${RED}"/>`);
  }

  // pintu (kiri bawah) + busur ayun
  poly([[92, 586], [106, 586], [106, 672], [92, 672]], 2.0, INK, '#E9C893');
  p.raw(`<path d="M106 586 A 84 84 0 0 1 182 664" fill="none" stroke="${INK}" stroke-width="1.2" stroke-dasharray="5 5"/>`);

  // jendela dinding kanan + gorden
  for (const y0 of [210, 350, 490]) {
    poly([[884, y0], [898, y0], [898, y0 + 90], [884, y0 + 90]], 1.8, INK, '#D6E9F8');
    line(891, y0 + 4, 891, y0 + 86, 1.0);
    p.raw(`<path d="${p.wob([[880, y0 - 4], [874, y0 + 20], [880, y0 + 44], [874, y0 + 70], [880, y0 + 94]], 0.6)}" fill="none" stroke="${RED}" stroke-width="1.6" opacity="0.7"/>`);
  }

  // tanaman pojok kanan bawah
  poly([[852, 640], [882, 640], [878, 680], [856, 680]], 2.0, INK, '#F4A259');
  for (const a of [-60, -30, 0, 30, 60, -90, 90]) {
    const ra = ((a - 90) * Math.PI) / 180;
    const x1 = 867 + Math.cos(ra) * 34;
    const y1 = 640 + Math.sin(ra) * 34;
    p.raw(`<path d="M867 640 Q ${(867 + Math.cos(ra) * 12 + 8).toFixed(1)} ${(640 + Math.sin(ra) * 20).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="#2E8B57" stroke-width="2.2" stroke-linecap="round"/>`);
    ell(x1, y1, 6, 4, 1.4, '#2E8B57', '#CFF1D6');
  }

  // tempat sampah + bola kertas
  poly([[836, 186], [864, 186], [860, 224], [840, 224]], 2.0, INK, '#FFFFFF');
  for (let i = 0; i < 3; i++) line(842 + i * 8, 190, 844 + i * 6, 220, 0.9, '#7C8DB5');
  for (const [x, y] of [[850, 180], [812, 236]] as Pt[]) {
    ell(x, y, 8, 7, 1.4, INK, '#FFFFFF');
    line(x - 4, y - 2, x + 3, y + 2, 0.9);
    line(x - 2, y + 4, x + 4, y - 4, 0.9);
  }
  return { key: 'ruang', svg: p.svg([84, 22, 820, 676]), ox: 0, oy: 0 };
}

// ======================= MEJA =======================
function meja(p: Pena, x: number, y: number, w: number, h: number, depth: number, kaki = true) {
  const { poly, line } = bind(p);
  p.raw(`<rect x="${x + 6}" y="${y + h + depth}" width="${w - 4}" height="10" rx="5" fill="${INK}" opacity="0.08"/>`);
  poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], 2.2, INK, '#E9C893');
  poly([[x, y + h], [x + w, y + h], [x + w, y + h + depth], [x, y + h + depth]], 2.2, INK, '#D4B07A');
  for (let i = 0; i < 3; i++) {
    const yy = y + 5 + (i * (h - 8)) / 2.5;
    line(x + 10, yy, x + w * p.R.range(0.35, 0.6), yy + p.R.range(-1, 1), 0.8, '#A07A45', 0.5);
  }
  if (kaki) {
    line(x + 6, y + h + depth, x + 6, y + h + depth + 8, 2.2);
    line(x + w - 6, y + h + depth, x + w - 6, y + h + depth + 8, 2.2);
  }
}

export function svgMejaDosen(): DefSvg {
  const p = new Pena(11);
  const { poly, ell } = bind(p);
  meja(p, 384, 192, 210, 30, 12);
  // laptop (punggung layar)
  poly([[404, 174], [474, 174], [476, 212], [402, 212]], 2.0, INK, '#C9D6EE');
  ell(439, 193, 6, 6, 1.2);
  // mug + uap
  poly([[500, 194], [516, 194], [514, 214], [502, 214]], 1.8, INK, '#FFFFFF');
  ell(520, 204, 5, 5, 1.4);
  p.coret([[505, 188], [501, 180], [507, 172], [503, 164]], 1.4, '#7C8DB5');
  p.coret([[511, 188], [515, 180], [510, 172], [514, 164]], 1.4, '#7C8DB5');
  // tumpukan kertas ujian
  for (let i = 0; i < 4; i++) {
    poly([[534 + i, 210 - i * 3], [580 + i, 208 - i * 3], [582 + i, 219 - i * 3], [536 + i, 221 - i * 3]], 1.3, INK, '#FFFFFF');
  }
  // viewBox mulai y 150 supaya uap tidak terpotong
  return { key: 'meja-dosen', svg: p.svg([374, 150, 230, 96]), ox: 0, oy: 0 };
}

function kertas(p: Pena, x: number, y: number, isi: boolean, rot: number) {
  p.raw(`<g transform="rotate(${rot.toFixed(1)} ${x + 16} ${y + 10})">`);
  p.poly([[x, y], [x + 32, y], [x + 32, y + 20], [x, y + 20]], 1.3, INK, '#FFFFFF');
  for (let i = 0; i < 3; i++) {
    p.line(x + 4, y + 5 + i * 5, x + (isi ? 27 : 16 + i * 4), y + 5 + i * 5, 0.8, isi ? INK : '#9AA3C0', 0.3);
  }
  p.raw('</g>');
}

function pensil(p: Pena, x: number, y: number, rot: number) {
  p.raw(`<g transform="rotate(${rot.toFixed(1)} ${x} ${y})"><path d="M${x} ${y} h 24 l 5 2.5 l -5 2.5 h -24 z" fill="#FAC775" stroke="${INK}" stroke-width="1.2"/><path d="M${x} ${y} h -4 v 5 h 4" fill="#F7C6D9" stroke="${INK}" stroke-width="1.2"/></g>`);
}

/** Lebar meja murid di layar (2 kursi). */
export const MEJA_W = 172;
export const MEJA_H = 24;
export const MEJA_D = 8;

/** Meja murid; (0,0) = pusat permukaan meja. `isiKanan` = kertas kanan sudah penuh jawaban (temen). */
export function svgMeja(key: string, seed: number, isiKanan: boolean): DefSvg {
  const p = new Pena(seed);
  const x = -MEJA_W / 2;
  const y = -MEJA_H / 2;
  meja(p, x, y, MEJA_W, MEJA_H, MEJA_D);
  for (let s = 0; s < 2; s++) {
    const px = (s ? 1 : -1) * 44;
    kertas(p, px - 16, y + 2, s === 1 && isiKanan, p.R.range(-6, 6));
    if (p.R.next() < 0.6) pensil(p, px + 12, y + 16, p.R.range(-30, 20));
  }
  const vb: [number, number, number, number] = [x - 6, y - 8, MEJA_W + 12, MEJA_H + MEJA_D + 26];
  return { key, svg: p.svg(vb), ox: -vb[0] / vb[2], oy: -vb[1] / vb[3] };
}

// ======================= MURID =======================
export type GayaRambut = 'pendek' | 'jabrik' | 'keriting' | 'kuncir' | 'panjang' | 'hijab';

export interface SpekMurid {
  baju: string;
  gaya: GayaRambut;
  rambut: string;
  hijab?: string;
  kacamata?: boolean;
}

export const WARNA_BAJU = ['#BFD7F0', '#F7C6D9', '#CFF1D6', '#FFF6B8', '#E2D6F5', '#9FE1CB'];
export const WARNA_RAMBUT = ['#2C2C2A', '#4A3423', '#1B1B2F', '#6B4226'];
export const WARNA_HIJAB = ['#F7C6D9', '#E2D6F5', '#CFF1D6', '#BFD7F0'];
export const GAYA: GayaRambut[] = ['pendek', 'hijab', 'kuncir', 'jabrik', 'keriting', 'panjang'];

/** Viewbox murid (satuan asli sebelum skala), pusat kepala = (0,0). */
const VB_MURID: [number, number, number, number] = [-42, -36, 84, 108];

function kursiBelakang(p: Pena, cx: number, top: number) {
  p.poly([[cx - 22, top + 10], [cx + 22, top + 10], [cx + 20, top + 22], [cx - 20, top + 22]], 2.0, INK, '#B9C6E4');
  p.line(cx - 16, top + 22, cx - 16, top + 30, 2.0);
  p.line(cx + 16, top + 22, cx + 16, top + 30, 2.0);
}

interface OpsiGambarMurid {
  noleh?: number; // 0 lurus, 1 noleh kanan
  pemain?: boolean;
  nunduk?: boolean;
}

function gambarMurid(p: Pena, spek: SpekMurid, o: OpsiGambarMurid = {}) {
  const { poly, ell, line } = bind(p);
  const cx = 0;
  const cy = 0;
  const noleh = o.noleh ?? 0;
  const body: Pt[] = [[cx - 26, cy + 56], [cx - 24, cy + 22], [cx - 12, cy + 12], [cx + 12, cy + 12], [cx + 24, cy + 22], [cx + 26, cy + 56]];
  poly(body, 2.2, INK, spek.baju);
  if (o.pemain) p.coret([[cx - 16, cy + 14], [cx - 10, cy + 30], [cx + 10, cy + 30], [cx + 16, cy + 14]], 1.8);
  else line(cx, cy + 16, cx, cy + 52, 1.0, INK, 0.5, 0.5);
  ell(cx - 30, cy + 30, 7, 12, 2.0, INK, spek.baju);
  ell(cx + 30, cy + 30, 7, 12, 2.0, INK, spek.baju);
  const hx = cx + noleh * 4;
  const hy = cy + (o.nunduk ? 5 : 0);
  if (spek.gaya === 'hijab') {
    poly([[hx - 24, hy + 18], [hx - 22, hy - 8], [hx - 10, hy - 22], [hx + 10, hy - 22], [hx + 22, hy - 8], [hx + 24, hy + 18], [hx, hy + 26]], 2.2, INK, spek.hijab ?? '#F7C6D9');
    p.coret([[hx - 12, hy - 10], [hx - 2, hy + 18]], 1, INK, 0.4, 'opacity="0.6"');
    p.coret([[hx + 8, hy - 14], [hx + 14, hy + 16]], 1, INK, 0.4, 'opacity="0.6"');
  } else {
    ell(hx - 19, hy + 2, 4, 6, 1.6, INK, SK);
    ell(hx + 19, hy + 2, 4, 6, 1.6, INK, SK);
    if (noleh) {
      ell(hx + 10, hy + 4, 10, 12, 1.8, INK, SK);
      ell(hx + 15, hy + 1, 2.6, 2.6, 1.2, INK, INK);
      line(hx + 11, hy - 5, hx + 19, hy - 7, 1.4);
    }
    const r = spek.rambut;
    if (spek.gaya === 'panjang') poly([[hx - 18, hy], [hx - 20, hy + 40], [hx + 20, hy + 40], [hx + 18, hy]], 2.0, INK, r);
    ell(hx, hy, 18, 19, 2.2, INK, r);
    const uid = p.clipEllipse(hx, hy, 18, 19);
    if (spek.gaya === 'pendek' || spek.gaya === 'jabrik' || spek.gaya === 'keriting') {
      p.hatch(uid, hx - 20, hy - 20, 40, 40, 3.2, spek.gaya !== 'keriting' ? 70 : 20, '#FFFFFF', 0.8, 0.35);
    }
    if (spek.gaya === 'jabrik') {
      p.raw(`<path d="${p.wob([[hx - 16, hy - 10], [hx - 12, hy - 26], [hx - 6, hy - 14], [hx, hy - 30], [hx + 6, hy - 14], [hx + 12, hy - 26], [hx + 16, hy - 10]], 0.4)}" fill="${r}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`);
    }
    if (spek.gaya === 'keriting') {
      for (let a = 0; a < 360; a += 36) {
        const ra = (a * Math.PI) / 180;
        ell(hx + Math.cos(ra) * 17, hy + Math.sin(ra) * 18, 5, 5, 1.6, INK, r);
      }
    }
    if (spek.gaya === 'kuncir') {
      p.raw(`<path d="${p.wob([[hx, hy + 14], [hx + 4, hy + 34], [hx - 2, hy + 46]], 0.4)}" fill="none" stroke="${r}" stroke-width="9" stroke-linecap="round"/>`);
      ell(hx, hy + 16, 5, 4, 1.6, INK, RED);
    }
    if (spek.kacamata) {
      line(hx - 18, hy - 2, hx - 24, hy, 1.4);
      line(hx + 18, hy - 2, hx + 24, hy, 1.4);
    }
  }
  kursiBelakang(p, cx, cy + 34);
}

function bungkusMurid(p: Pena, key: string, skala: number): DefSvg {
  const [x, y, w, h] = VB_MURID;
  const inner = p.out.join('');
  p.out.length = 0;
  p.raw(`<g transform="scale(${skala})">${inner}</g>`);
  const vb: [number, number, number, number] = [x * skala, y * skala, w * skala, h * skala];
  return { key, svg: p.svg(vb), ox: -vb[0] / vb[2], oy: -vb[1] / vb[3] };
}

export function svgMurid(key: string, seed: number, spek: SpekMurid, skala: number): DefSvg {
  const p = new Pena(seed);
  gambarMurid(p, spek);
  return bungkusMurid(p, key, skala);
}

export const SPEK_PEMAIN: SpekMurid = { baju: '#F4A259', gaya: 'pendek', rambut: '#1B1B2F' };
export const SPEK_TEMEN: SpekMurid = { baju: '#9FE1CB', gaya: 'pendek', rambut: '#4A3423', kacamata: true };

/** Pemain: pose lurus, noleh (lirik temen), nunduk (liat kertas/HP). */
export function svgPemain(pose: 'lurus' | 'noleh' | 'nunduk', skala: number): DefSvg {
  const p = new Pena(99);
  gambarMurid(p, SPEK_PEMAIN, { pemain: true, noleh: pose === 'noleh' ? 1 : 0, nunduk: pose === 'nunduk' });
  return bungkusMurid(p, `pemain-${pose}`, skala);
}

export function svgKursiKosong(skala: number): DefSvg {
  const p = new Pena(5);
  p.ell(0, 44, 22, 8, 1.6, INK, '#DCE4F4');
  kursiBelakang(p, 0, 34);
  return bungkusMurid(p, 'kursi-kosong', skala);
}

// ======================= PERNAK-PERNIK =======================
export function svgKeringat(): DefSvg {
  const p = new Pena(3);
  for (const [dx, dy, s] of [[-24, -10, 1], [24, -16, 1.2], [28, 6, 0.9]] as [number, number, number][]) {
    p.raw(`<path d="M${dx} ${dy - 8 * s} Q ${dx + 5 * s} ${dy} ${dx} ${dy + 3 * s} Q ${dx - 5 * s} ${dy} ${dx} ${dy - 8 * s} Z" fill="#9FD3F5" stroke="${INK}" stroke-width="1.2"/>`);
  }
  return { key: 'keringat', svg: p.svg([-34, -30, 68, 40]), ox: 0.5, oy: 0.75 };
}

export function svgKilau(): DefSvg {
  const p = new Pena(4);
  p.kilau(0, 0, 8);
  return { key: 'kilau', svg: p.svg([-10, -10, 20, 20]), ox: 0.5, oy: 0.5 };
}

export function svgTas(key: string, warna: string): DefSvg {
  const p = new Pena(key.length * 13);
  const x = 0;
  const y = 0;
  p.poly([[x, y], [x + 22, y - 2], [x + 24, y + 26], [x - 2, y + 26]], 2.0, INK, warna);
  p.poly([[x + 4, y + 12], [x + 19, y + 11], [x + 20, y + 22], [x + 3, y + 22]], 1.4);
  p.raw(`<path d="M${x + 5} ${y} q 6 -9 12 0" fill="none" stroke="${INK}" stroke-width="1.6"/>`);
  return { key, svg: p.svg([-5, -12, 34, 42]), ox: 0.5, oy: 1 };
}

/** Kertas contekan kecil (dipegang pemain). */
export function svgContekan(): DefSvg {
  const p = new Pena(21);
  p.raw('<g transform="rotate(-12 0 0)">');
  p.poly([[-9, -6], [9, -6], [9, 6], [-9, 6]], 1.4, INK, '#FFFFFF');
  for (let i = 0; i < 3; i++) p.line(-6, -3 + i * 3, 5, -3 + i * 3, 0.7, INK, 0.2);
  p.raw('</g>');
  return { key: 'contekan', svg: p.svg([-13, -11, 26, 22]), ox: 0.5, oy: 0.5 };
}

/** HP di pangkuan dengan layar menyala. */
export function svgHp(): DefSvg {
  const p = new Pena(22);
  p.raw(`<ellipse cx="0" cy="0" rx="20" ry="14" fill="#BFE3FF" opacity="0.55"/>`);
  p.poly([[-7, -11], [7, -11], [7, 11], [-7, 11]], 1.8, INK, '#2B3A67');
  p.poly([[-5, -8], [5, -8], [5, 7], [-5, 7]], 0.8, '#9FD3F5', '#D9F0FF');
  for (let i = 0; i < 3; i++) p.line(-3, -5 + i * 4, 3, -5 + i * 4, 0.8, INK, 0.2);
  return { key: 'hp', svg: p.svg([-22, -16, 44, 32]), ox: 0.5, oy: 0.5 };
}

function bind(p: Pena) {
  return {
    poly: p.poly.bind(p),
    line: p.line.bind(p),
    ell: p.ell.bind(p),
  };
}

// ======================= CORETAN PAPAN (per dosen) =======================
/** Sketsa materi di papan, area kira-kira x 505..655, y 40..128 (koordinat layar). Label angka dibuat Phaser. */
export function svgCoretanPapan(id: string): DefSvg {
  const p = new Pena(600 + id.length);
  const { poly, line } = bind(p);
  if (id === 'dwi') {
    const GX = 505, AX = 102;
    line(GX, AX, GX + 150, AX, 1.2);
    line(GX + 14, 44, GX + 14, 124, 1.2);
    const U = 30;
    const pts: Pt[] = [];
    for (let t = 0; t <= 40; t++) {
      const x = 0.9 + t * 0.075;
      pts.push([GX + 14 + x * U, AX - (x - 2) * (x - 3) * 18]);
    }
    p.raw(`<path d="${p.wob(pts, 0.3)}" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`);
    for (const xv of [2, 3]) p.raw(`<circle cx="${GX + 14 + xv * U}" cy="${AX}" r="3.4" fill="${RED}"/>`);
  } else if (id === 'r') {
    // Business Model Canvas mini: 5 kolom, 9 blok
    const x0 = 512, y0 = 48, w = 140, h = 72;
    poly([[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], 1.6);
    const c = w / 5;
    line(x0 + c, y0, x0 + c, y0 + h * 0.7, 1.2);
    line(x0 + 2 * c, y0, x0 + 2 * c, y0 + h * 0.7, 1.2);
    line(x0 + 3 * c, y0, x0 + 3 * c, y0 + h * 0.7, 1.2);
    line(x0 + 4 * c, y0, x0 + 4 * c, y0 + h * 0.7, 1.2);
    line(x0 + c, y0 + h * 0.35, x0 + 2 * c, y0 + h * 0.35, 1.2);
    line(x0 + 3 * c, y0 + h * 0.35, x0 + 4 * c, y0 + h * 0.35, 1.2);
    line(x0, y0 + h * 0.7, x0 + w, y0 + h * 0.7, 1.2);
    line(x0 + w / 2, y0 + h * 0.7, x0 + w / 2, y0 + h, 1.2);
    p.raw(`<rect x="${x0 + 2 * c + 3}" y="${y0 + 3}" width="${c - 6}" height="${h * 0.7 - 6}" fill="#FFE066" opacity="0.5"/>`);
  } else if (id === 'helen') {
    // stack: tumpukan kotak + panah; queue: deret kotak
    for (let i = 0; i < 3; i++) poly([[512, 100 - i * 17], [548, 100 - i * 17], [548, 116 - i * 17], [512, 116 - i * 17]], 1.6, INK, i === 2 ? '#FFE066' : 'none');
    p.coret([[556, 52], [556, 72]], 1.6);
    p.coret([[551, 66], [556, 72], [561, 66]], 1.6);
    for (let i = 0; i < 4; i++) poly([[574 + i * 19, 92], [591 + i * 19, 92], [591 + i * 19, 108], [574 + i * 19, 108]], 1.6);
    p.coret([[568, 118], [652, 118]], 1.4, RED);
    p.coret([[646, 114], [652, 118], [646, 122]], 1.4, RED);
  } else if (id === 'anit') {
    p.coret([[520, 56], [514, 56], [514, 110], [520, 110]], 2);
    p.coret([[566, 56], [572, 56], [572, 110], [566, 110]], 2);
    p.coret([[590, 56], [584, 56], [584, 110], [590, 110]], 2);
    p.coret([[636, 56], [642, 56], [642, 110], [636, 110]], 2);
  } else {
    // akmal: array a[0..4] + panah i
    for (let i = 0; i < 5; i++) poly([[512 + i * 27, 70], [537 + i * 27, 70], [537 + i * 27, 94], [512 + i * 27, 94]], 1.6, INK, i === 2 ? '#FFE066' : 'none');
    p.coret([[579, 116], [579, 100]], 1.6, RED);
    p.coret([[574, 105], [579, 99], [584, 105]], 1.6, RED);
  }
  // kotak penting merah "UAS"
  poly([[662, 88], [728, 86], [729, 124], [661, 126]], 1.6, RED);
  return { key: `papan-${id}`, svg: p.svg([500, 36, 236, 96]), ox: 0, oy: 0 };
}
