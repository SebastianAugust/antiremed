/**
 * Sprite 5 dosen dalam banyak pose. Port + perluasan dari tools/art/dosen_fig.py (gaya pulpen sama).
 * Titik acuan (cx, cy) = pusat kepala, kaki di cy+150. viewBox 10 8 170 210 (sama dengan aset lama).
 *
 * Pose dirakit dari bagian: kaki (diam/langkah), badan (depan/belakang), lengan (biasa/hp/meja/angkat/
 * tunjuk/belakang), kepala (depan/kiri/kanan/bawah/belakang). Hasil: tekstur `d-<id>-<pose>`.
 */
import type { IdDosen } from '../config/dosen.ts';
import { INK, Pena, RED, SK } from './pena.ts';
import type { Pt } from './pena.ts';
import type { DefSvg } from './kelas.ts';

export type ArahKepala = 'depan' | 'kiri' | 'kanan' | 'bawah' | 'bawahKiri' | 'bawahKanan' | 'belakang';
export type Tangan = 'biasa' | 'hp' | 'meja' | 'angkat' | 'tunjuk' | 'belakang';
type Ekspresi = 'datar' | 'galak' | 'nyebelin' | 'lemas' | 'senyum_seram';

interface Pose {
  /** 0 = diam, 1 = kaki kanan (layar) diangkat, −1 = kaki kiri diangkat. */
  langkah: 0 | 1 | -1;
  duduk: boolean;
  belakang: boolean;
  kepala: ArahKepala;
  tangan: Tangan;
  /** Badan condong (derajat, + = ke kanan layar), buat "ngeliat kertas murid". */
  condong?: number;
  ekspresi?: Ekspresi;
}

/** Daftar pose yang dibuat buat tiap dosen. Kiri = hasil flip dari kanan di DosenSprite. */
export const POSE: Record<string, Pose> = {
  depan: { langkah: 0, duduk: false, belakang: false, kepala: 'depan', tangan: 'biasa' },
  kiri: { langkah: 0, duduk: false, belakang: false, kepala: 'kiri', tangan: 'biasa' },
  kanan: { langkah: 0, duduk: false, belakang: false, kepala: 'kanan', tangan: 'biasa' },
  jalan1: { langkah: 1, duduk: false, belakang: false, kepala: 'depan', tangan: 'biasa' },
  jalan2: { langkah: -1, duduk: false, belakang: false, kepala: 'depan', tangan: 'biasa' },
  samping1: { langkah: 1, duduk: false, belakang: false, kepala: 'kanan', tangan: 'biasa' },
  samping2: { langkah: -1, duduk: false, belakang: false, kepala: 'kanan', tangan: 'biasa' },
  belakang0: { langkah: 0, duduk: false, belakang: true, kepala: 'belakang', tangan: 'biasa' },
  belakang1: { langkah: 1, duduk: false, belakang: true, kepala: 'belakang', tangan: 'biasa' },
  belakang2: { langkah: -1, duduk: false, belakang: true, kepala: 'belakang', tangan: 'biasa' },
  duduk: { langkah: 0, duduk: true, belakang: false, kepala: 'depan', tangan: 'meja' },
  dudukKiri: { langkah: 0, duduk: true, belakang: false, kepala: 'kiri', tangan: 'meja' },
  dudukKanan: { langkah: 0, duduk: true, belakang: false, kepala: 'kanan', tangan: 'meja' },
  dudukHp: { langkah: 0, duduk: true, belakang: false, kepala: 'bawah', tangan: 'hp' },
  dudukTanda: { langkah: 0, duduk: true, belakang: false, kepala: 'depan', tangan: 'meja', ekspresi: 'galak' },
  hp: { langkah: 0, duduk: false, belakang: false, kepala: 'bawah', tangan: 'hp' },
  lihat: { langkah: 0, duduk: false, belakang: false, kepala: 'bawahKanan', tangan: 'belakang', condong: 6 },
  angkat: { langkah: 0, duduk: false, belakang: false, kepala: 'depan', tangan: 'angkat', ekspresi: 'galak' },
  tunjuk: { langkah: 0, duduk: false, belakang: false, kepala: 'kanan', tangan: 'tunjuk', ekspresi: 'galak' },
};

interface Spek {
  baju: string;
  lengan: string;
  lenganPendek?: boolean;
  ekspresi: Ekspresi;
}

const SPEK: Record<IdDosen, Spek> = {
  r: { baju: '#EFE3C6', lengan: '#EFE3C6', lenganPendek: true, ekspresi: 'datar' },
  dwi: { baju: '#F08A3C', lengan: '#F08A3C', ekspresi: 'lemas' },
  helen: { baju: '#2E3E6B', lengan: '#2E3E6B', ekspresi: 'nyebelin' },
  anit: { baju: '#C9935A', lengan: '#C9935A', ekspresi: 'galak' },
  akmal: { baju: '#CFE0F5', lengan: '#CFE0F5', ekspresi: 'senyum_seram' },
};

class Gambar {
  readonly p: Pena;
  constructor(seed: number) {
    this.p = new Pena(seed);
  }
  P(s: string) {
    this.p.raw(s);
  }
  poly(pts: Pt[], w: number, fill = 'none') {
    this.p.poly(pts, w, INK, fill);
  }
  line(x0: number, y0: number, x1: number, y1: number, w: number, c = INK) {
    this.p.line(x0, y0, x1, y1, w, c);
  }
  ell(x: number, y: number, rx: number, ry: number, w: number, fill = 'none', over = true) {
    this.p.ell(x, y, rx, ry, w, INK, fill, 0.6, over);
  }
  arm(pts: Pt[], warna: string, lebar = 10) {
    const d = this.p.wob(pts, 0.4, false);
    this.P(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${lebar + 4}" stroke-linecap="round" stroke-linejoin="round"/>`);
    this.P(`<path d="${d}" fill="none" stroke="${warna}" stroke-width="${lebar}" stroke-linecap="round" stroke-linejoin="round"/>`);
  }
  tangan(x: number, y: number, r = 5.5) {
    this.ell(x, y, r, r, 1.8, SK);
  }
  motif(pts: Pt[], jenis: 'kotak' | 'garis' | 'bunga', c1: string, c2?: string) {
    const id = this.p.clipPath(this.p.wob(pts, 0, true));
    const xs = pts.map((q) => q[0]);
    const ys = pts.map((q) => q[1]);
    const x0 = Math.floor(Math.min(...xs)) - 10;
    const x1 = Math.floor(Math.max(...xs)) + 10;
    const y0 = Math.floor(Math.min(...ys)) - 6;
    const y1 = Math.floor(Math.max(...ys)) + 6;
    const d: string[] = [];
    if (jenis === 'kotak') {
      for (let x = x0; x < x1; x += 9) d.push(`M${x} ${y0} V${y1}`);
      for (let y = y0; y < y1; y += 9) d.push(`M${x0} ${y} H${x1}`);
      this.P(`<path d="${d.join(' ')}" stroke="${c1}" stroke-width="1.4" opacity="0.8" clip-path="url(#${id})"/>`);
    } else if (jenis === 'garis') {
      for (let x = x0; x < x1; x += 6) d.push(`M${x} ${y0} V${y1}`);
      this.P(`<path d="${d.join(' ')}" stroke="${c1}" stroke-width="1.2" opacity="0.85" clip-path="url(#${id})"/>`);
    } else {
      const warna = [c1, c2 ?? c1, '#3E9C5A', '#FFFFFF'];
      let k = 0;
      let j = 0;
      for (let y = y0 + 8; y < y1; y += 17, j++) {
        for (let x = x0 + (j % 2) * 9; x < x1; x += 18) {
          const c = warna[k++ % warna.length];
          const pet = ([[0, -3.6], [3.4, 0], [0, 3.6], [-3.4, 0]] as const).map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="3.2"/>`).join('');
          this.P(`<g fill="${c}" stroke="${INK}" stroke-width="0.7" clip-path="url(#${id})">${pet}<circle cx="${x}" cy="${y}" r="1.8" fill="#FFE066"/></g>`);
        }
      }
    }
  }
}

// ---------------------------------------------------------------- muka & kepala
function geserKepala(arah: ArahKepala): { dx: number; dy: number; bawah: boolean } {
  switch (arah) {
    case 'kiri': return { dx: -10, dy: 0, bawah: false };
    case 'kanan': return { dx: 10, dy: 0, bawah: false };
    case 'bawah': return { dx: 0, dy: 4, bawah: true };
    case 'bawahKiri': return { dx: -6, dy: 4, bawah: true };
    case 'bawahKanan': return { dx: 6, dy: 4, bawah: true };
    default: return { dx: 0, dy: 0, bawah: false };
  }
}

function muka(g: Gambar, cx0: number, cy0: number, eks: Ekspresi, arah: ArahKepala, kacamata: 'bulat' | 'baca' | 'kotak' | null, pipi = false, wanita = false) {
  const { dx, dy, bawah } = geserKepala(arah);
  const cx = cx0 + dx;
  const cy = cy0 + dy;
  const P = (s: string) => g.P(s);
  // alis
  if (eks === 'galak') P(`<path d="M${cx - 16} ${cy - 12} L${cx - 4} ${cy - 6} M${cx + 16} ${cy - 12} L${cx + 4} ${cy - 6}" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`);
  else if (eks === 'nyebelin') {
    P(`<path d="M${cx - 14} ${cy - 8} q 5 -2 10 0" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`);
    P(`<path d="M${cx + 4} ${cy - 10} q 6 -5 11 -1" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`);
  } else if (eks === 'lemas') P(`<path d="M${cx - 15} ${cy - 7} l 11 -3 M${cx + 15} ${cy - 7} l -11 -3" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`);
  else if (eks !== 'senyum_seram') {
    g.line(cx - 15, cy - 9, cx - 4, cy - 8, 2.2);
    g.line(cx + 4, cy - 8, cx + 15, cy - 9, 2.2);
  }
  // mata
  if (bawah) {
    // melihat ke bawah: kelopak turun
    P(`<path d="M${cx - 13} ${cy + 1} q 4 3 8 0 M${cx + 5} ${cy + 1} q 4 3 8 0" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`);
  } else if (eks === 'lemas') {
    P(`<path d="M${cx - 13} ${cy + 1} q 4 3 8 0 M${cx + 5} ${cy + 1} q 4 3 8 0" fill="none" stroke="${INK}" stroke-width="2"/>`);
  } else if (eks === 'senyum_seram') {
    P(`<path d="M${cx - 13} ${cy + 2} q 4 -4 8 0 M${cx + 5} ${cy + 2} q 4 -4 8 0" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`);
  } else {
    // pupil ikut arah nengok
    const px = Math.sign(dx) * 1.5;
    g.ell(cx - 9 + px, cy + 1, 2.7, 2.9, 1, INK);
    g.ell(cx + 9 + px, cy + 1, 2.7, 2.9, 1, INK);
  }
  if (wanita && !bawah && eks !== 'lemas' && eks !== 'galak') {
    P(`<path d="M${cx - 12} ${cy - 2} l -3 -3 M${cx - 9} ${cy - 2.5} l -1 -4 M${cx + 12} ${cy - 2} l 3 -3 M${cx + 9} ${cy - 2.5} l 1 -4" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>`);
  }
  if (kacamata === 'bulat') {
    g.ell(cx - 9, cy + 1, 7.5, 7, 2.0);
    g.ell(cx + 9, cy + 1, 7.5, 7, 2.0);
    g.line(cx - 1.5, cy, cx + 1.5, cy, 1.6);
  } else if (kacamata === 'kotak') {
    g.poly([[cx - 16, cy - 4], [cx - 2, cy - 4], [cx - 3, cy + 6], [cx - 15, cy + 6]], 2.0);
    g.poly([[cx + 2, cy - 4], [cx + 16, cy - 4], [cx + 15, cy + 6], [cx + 3, cy + 6]], 2.0);
  } else if (kacamata === 'baca') {
    P(`<path d="M${cx - 16} ${cy + 6} q 7 8 14 0 M${cx + 2} ${cy + 6} q 7 8 14 0 M${cx - 16} ${cy + 6} H${cx - 2} M${cx + 2} ${cy + 6} H${cx + 16}" fill="none" stroke="${INK}" stroke-width="2"/>`);
  }
  // hidung (miring ke arah nengok)
  const hx = Math.sign(dx) * 3;
  P(`<path d="M${cx} ${cy + 2} q ${-3 + hx} 7 ${1 + hx} 9" fill="none" stroke="${INK}" stroke-width="1.4"/>`);
  if (pipi) {
    g.ell(cx - 14, cy + 12, 4, 2.5, 0, '#F2A7A7', false);
    g.ell(cx + 14, cy + 12, 4, 2.5, 0, '#F2A7A7', false);
  }
  // mulut
  if (wanita && eks !== 'lemas' && eks !== 'galak') P(`<path d="M${cx - 6} ${cy + 16} q 6 5 12 0 q -6 -2 -12 0 z" fill="#D9707A" stroke="${INK}" stroke-width="1.2"/>`);
  else if (eks === 'senyum_seram') {
    P(`<path d="M${cx - 9} ${cy + 15} q 9 8 18 0" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>`);
    P(`<path d="M${cx - 15} ${cy - 9} L${cx - 4} ${cy - 7} M${cx + 15} ${cy - 9} L${cx + 4} ${cy - 7}" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>`);
  } else if (eks === 'galak') P(`<path d="M${cx - 7} ${cy + 20} q 7 -5 14 0" fill="none" stroke="${INK}" stroke-width="2.2"/>`);
  else if (eks === 'nyebelin') P(`<path d="M${cx - 6} ${cy + 18} q 8 3 12 -3" fill="none" stroke="${INK}" stroke-width="2"/>`);
  else if (eks === 'lemas') P(`<path d="M${cx - 5} ${cy + 19} q 5 -2 10 0" fill="none" stroke="${INK}" stroke-width="1.8"/>`);
  else g.line(cx - 5, cy + 18, cx + 5, cy + 18, 1.8);
}

function kepalaPria(g: Gambar, cx: number, cy: number, rambut: 'tipis_putih' | 'klimis_belakang', arah: ArahKepala) {
  const P = (s: string) => g.P(s);
  const { dx } = geserKepala(arah);
  const blk = arah === 'belakang';
  // telinga: yang searah nengok ketutup
  if (blk || dx >= 0) g.ell(cx - 23, cy + 3, 5, 7, 1.8, SK);
  if (blk || dx <= 0) g.ell(cx + 23, cy + 3, 5, 7, 1.8, SK);
  g.ell(cx, cy, 23, 26, 2.4, SK);
  if (rambut === 'tipis_putih') {
    if (blk) {
      // botak mengkilap di atas, rambut putih tipis cuma di tengkuk & samping
      P(`<path d="M${cx - 23} ${cy + 2} Q${cx - 21} ${cy + 20} ${cx} ${cy + 23} Q${cx + 21} ${cy + 20} ${cx + 23} ${cy + 2} Q${cx + 16} ${cy + 10} ${cx} ${cy + 11} Q${cx - 16} ${cy + 10} ${cx - 23} ${cy + 2} Z" fill="#D8D8D2" stroke="${INK}" stroke-width="1.2" opacity="0.95"/>`);
      P(`<path d="M${cx - 10} ${cy - 18} q 8 -5 18 -1" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.9"/>`);
      return;
    }
    P(`<path d="M${cx - 23} ${cy + 2} q -2 -14 6 -20 M${cx + 23} ${cy + 2} q 2 -14 -6 -20" fill="none" stroke="#C9C9C4" stroke-width="6" stroke-linecap="round"/>`);
    P(`<path d="M${cx - 23} ${cy + 2} q -2 -14 6 -20 M${cx + 23} ${cy + 2} q 2 -14 -6 -20" fill="none" stroke="${INK}" stroke-width="1" stroke-linecap="round" opacity="0.6"/>`);
    P(`<path d="M${cx - 12} ${cy - 22} q 10 -8 24 -2 M${cx - 9} ${cy - 18} q 10 -7 20 -1" fill="none" stroke="#B4B4AE" stroke-width="1.4"/>`);
    P(`<path d="M${cx - 6} ${cy - 14} q 5 -2 10 0" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.8"/>`);
    P(`<path d="M${cx - 10 + dx} ${cy - 12} q 10 -3 20 0" fill="none" stroke="${INK}" stroke-width="0.9" opacity="0.6"/>`);
  } else {
    if (blk) {
      P(`<path d="M${cx - 24} ${cy + 6} Q${cx - 28} ${cy - 32} ${cx} ${cy - 30} Q${cx + 28} ${cy - 32} ${cx + 24} ${cy + 6} Q${cx + 18} ${cy + 22} ${cx} ${cy + 22} Q${cx - 18} ${cy + 22} ${cx - 24} ${cy + 6} Z" fill="#2B2B33" stroke="${INK}" stroke-width="1.8"/>`);
      P(`<path d="M${cx - 16} ${cy - 18} q 16 -6 32 0 M${cx - 18} ${cy - 6} q 18 -6 36 0 M${cx - 16} ${cy + 6} q 16 -5 32 0" fill="none" stroke="#6E6E78" stroke-width="1.2"/>`);
      P(`<path d="M${cx - 22} ${cy + 8} l 2 6 M${cx + 22} ${cy + 8} l -2 6" stroke="#C9C9C4" stroke-width="3"/>`);
      return;
    }
    P(`<path d="M${cx - 24} ${cy + 2} q -4 -30 24 -32 q 28 2 24 32 q -4 -12 -8 -16 q -8 -6 -16 -6 q -10 0 -16 6 q -6 4 -8 16 z" fill="#2B2B33" stroke="${INK}" stroke-width="1.8"/>`);
    P(`<path d="M${cx - 14} ${cy - 22} q 14 -8 30 0 M${cx - 10} ${cy - 26} q 12 -6 24 0" fill="none" stroke="#6E6E78" stroke-width="1.2"/>`);
    P(`<path d="M${cx - 24} ${cy - 2} l 3 -8 M${cx + 24} ${cy - 2} l -3 -8" stroke="#C9C9C4" stroke-width="3"/>`);
  }
}

interface SpekHijab {
  warna: string;
  panjang: number;
  lebar: number;
  motif?: string;
  dalam: string;
  bros: boolean;
}

function hijab(g: Gambar, cx: number, cy: number, h: SpekHijab, arah: ArahKepala) {
  const P = (s: string) => g.P(s);
  const gelap = 'rgba(0,0,0,0.18)';
  const L = h.panjang;
  const lb = h.lebar;
  const blk = arah === 'belakang';
  // juntaian: depan menutup dada, belakang menutup punggung (lebih panjang & rata)
  const drape = blk
    ? `M${cx - 24} ${cy + 14} C${cx - lb - 8} ${cy + 30} ${cx - lb - 6} ${cy + L + 8} ${cx - lb + 4} ${cy + L + 14} Q${cx} ${cy + L + 22} ${cx + lb - 4} ${cy + L + 14} C${cx + lb + 6} ${cy + L + 8} ${cx + lb + 8} ${cy + 30} ${cx + 24} ${cy + 14} Z`
    : `M${cx - 22} ${cy + 16} C${cx - lb - 8} ${cy + 30} ${cx - lb - 4} ${cy + L} ${cx - lb + 6} ${cy + L + 4} Q${cx - 6} ${cy + L + 16} ${cx + 4} ${cy + L + 10} Q${cx + 18} ${cy + L + 4} ${cx + lb - 2} ${cy + L - 2} C${cx + lb + 6} ${cy + L - 14} ${cx + lb + 4} ${cy + 28} ${cx + 22} ${cy + 16} Z`;
  P(`<path d="${drape}" fill="${h.warna}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`);
  P(`<path d="M${cx - 18} ${cy + 30} q -8 ${L * 0.4} -4 ${L * 0.75} M${cx + 4} ${cy + 34} q 4 ${L * 0.4} -2 ${L * 0.7} M${cx + 20} ${cy + 30} q 8 ${L * 0.35} 6 ${L * 0.6}" fill="none" stroke="${gelap}" stroke-width="2.2" stroke-linecap="round"/>`);
  P(`<path d="M${cx - 27} ${cy + 8} Q${cx - 30} ${cy - 33} ${cx} ${cy - 33} Q${cx + 30} ${cy - 33} ${cx + 27} ${cy + 8} Q${cx + 26} ${cy + 26} ${cx} ${cy + 32} Q${cx - 26} ${cy + 26} ${cx - 27} ${cy + 8} Z" fill="${h.warna}" stroke="${INK}" stroke-width="2.4"/>`);
  if (h.motif) {
    const id = `hj${g.p.defs.length}`;
    g.p.defs.push(`<clipPath id="${id}"><path d="${drape}"/><ellipse cx="${cx}" cy="${cy - 2}" rx="28" ry="33"/></clipPath>`);
    let dots = '';
    for (let x = Math.floor(cx - lb - 6); x < cx + lb + 6; x += 8) for (let y = Math.floor(cy - 32); y < cy + L + 14; y += 8) dots += `<circle cx="${x}" cy="${y}" r="1.5"/>`;
    P(`<g fill="${h.motif}" clip-path="url(#${id})" opacity="0.75">${dots}</g>`);
  }
  if (blk) {
    // lipatan kain di belakang kepala
    P(`<path d="M${cx - 14} ${cy - 20} q -6 20 0 44 M${cx + 12} ${cy - 22} q 6 22 0 46 M${cx} ${cy + 8} q 0 10 -2 22" fill="none" stroke="${gelap}" stroke-width="2.2" stroke-linecap="round"/>`);
    return;
  }
  const { dx, dy } = geserKepala(arah);
  const fx = cx + dx * 0.8;
  P(`<ellipse cx="${fx}" cy="${cy + 4 + dy * 0.3}" rx="17" ry="20.5" fill="${SK}" stroke="${INK}" stroke-width="2"/>`);
  P(`<path d="M${fx - 16} ${cy - 4} Q${fx} ${cy - 19} ${fx + 16} ${cy - 4}" fill="none" stroke="${h.dalam}" stroke-width="3.2" stroke-linecap="round"/>`);
  P(`<path d="M${cx - 21} ${cy - 8} q -3 14 2 26 M${cx + 21} ${cy - 8} q 3 14 -2 26" fill="none" stroke="${gelap}" stroke-width="2"/>`);
  if (h.bros) P(`<circle cx="${cx + 19}" cy="${cy + 22}" r="2.6" fill="#E8C35A" stroke="${INK}" stroke-width="1"/>`);
}

// ---------------------------------------------------------------- kaki
/** Angkat kaki: [kiri, kanan] (px ke atas). */
const angkatKaki = (l: 0 | 1 | -1): [number, number] => (l === 1 ? [0, 7] : l === -1 ? [7, 0] : [0, 0]);

function kaki(g: Gambar, id: IdDosen, cx: number, cy: number, l: 0 | 1 | -1) {
  const [a, b] = angkatKaki(l);
  const P = (s: string) => g.P(s);
  const sepatu = (warna: string, dx: number, rx = 11, ry = 5) => {
    g.ell(cx - dx, cy + 149 - a, rx, ry - a * 0.15, 2, warna);
    g.ell(cx + dx, cy + 149 - b, rx, ry - b * 0.15, 2, warna);
  };
  switch (id) {
    case 'r':
      g.poly([[cx - 20, cy + 84], [cx + 20, cy + 84], [cx + 18, cy + 146 - b], [cx + 3, cy + 146 - b], [cx, cy + 100], [cx - 3, cy + 146 - a], [cx - 18, cy + 146 - a]], 2.2, '#8A6A4A');
      sepatu('#3A2A22', 11);
      break;
    case 'dwi':
      sepatu('#5A3A2E', 14);
      g.poly([[cx - 40, cy + 96], [cx + 40, cy + 96], [cx + 44 + l * 2, cy + 146 - b * 0.5], [cx - 44 + l * 2, cy + 146 - a * 0.5]], 2.2, '#2F6B4F');
      break;
    case 'helen':
      P(`<path d="M${cx - 26} ${cy + 94} L${cx + 26} ${cy + 94} L${cx + 34} ${cy + 144 - b} L${cx + 2} ${cy + 144 - b} L${cx} ${cy + 112} L${cx - 2} ${cy + 144 - a} L${cx - 34} ${cy + 144 - a} Z" fill="#E3D3B4" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`);
      g.ell(cx - 16, cy + 147 - a, 11, 4.5, 1.8, '#B5835A');
      g.ell(cx + 16, cy + 147 - b, 11, 4.5, 1.8, '#B5835A');
      break;
    case 'anit':
      P(`<path d="M${cx - 20} ${cy + 94} L${cx + 20} ${cy + 94} L${cx + 17} ${cy + 144 - b} L${cx + 5} ${cy + 144 - b} L${cx} ${cy + 108} L${cx - 5} ${cy + 144 - a} L${cx - 17} ${cy + 144 - a} Z" fill="#26262E" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`);
      P(`<path d="M${cx - 19} ${cy + 144 - a} l -8 6 h 14 z M${cx + 19} ${cy + 144 - b} l 8 6 h -14 z" fill="#7A2333" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`);
      break;
    case 'akmal':
      g.poly([[cx - 24, cy + 92], [cx + 24, cy + 92], [cx + 22, cy + 146 - b], [cx + 3, cy + 146 - b], [cx, cy + 108], [cx - 3, cy + 146 - a], [cx - 22, cy + 146 - a]], 2.2, '#2B2B33');
      sepatu('#111', 12);
      break;
  }
}

// ---------------------------------------------------------------- badan (depan / belakang)
function badan(g: Gambar, id: IdDosen, cx: number, cy: number, blk: boolean) {
  const P = (s: string) => g.P(s);
  switch (id) {
    case 'r': {
      const t: Pt[] = [[cx - 30, cy + 86], [cx - 31, cy + 40], [cx - 18, cy + 26], [cx + 18, cy + 26], [cx + 31, cy + 40], [cx + 30, cy + 86]];
      g.poly(t, 2.4, '#EFE3C6');
      g.motif(t, 'kotak', '#B98A5A');
      if (!blk) {
        P(`<path d="M${cx - 8} ${cy + 26} l 8 12 l 8 -12" fill="#EFE3C6" stroke="${INK}" stroke-width="2"/>`);
        g.line(cx, cy + 38, cx, cy + 82, 1.4);
        for (const yy of [48, 60, 72]) g.ell(cx + 2, cy + yy, 1.6, 1.6, 0.8, INK);
      } else g.poly([[cx - 10, cy + 26], [cx + 10, cy + 26], [cx + 9, cy + 32], [cx - 9, cy + 32]], 1.6, '#EFE3C6');
      g.poly([[cx - 30, cy + 80], [cx + 30, cy + 80], [cx + 30, cy + 86], [cx - 30, cy + 86]], 1.6, '#3A2A22');
      if (!blk) {
        g.poly([[cx - 4, cy + 79], [cx + 4, cy + 79], [cx + 4, cy + 87], [cx - 4, cy + 87]], 1.2, '#C9A227');
        g.poly([[cx - 24, cy + 44], [cx - 10, cy + 44], [cx - 10, cy + 56], [cx - 24, cy + 56]], 1.4);
        g.line(cx - 20, cy + 38, cx - 20, cy + 50, 2.6, '#1F3A93');
      }
      break;
    }
    case 'dwi': {
      const t: Pt[] = [[cx - 44, cy + 106], [cx - 42, cy + 44], [cx - 26, cy + 26], [cx + 26, cy + 26], [cx + 42, cy + 44], [cx + 44, cy + 106]];
      g.poly(t, 2.4, '#F08A3C');
      g.motif(t, 'bunga', '#D7263D', '#7B4FB0');
      break;
    }
    case 'helen':
      if (blk) {
        P(`<path d="M${cx - 32} ${cy + 116} L${cx - 34} ${cy + 42} Q${cx - 30} ${cy + 28} ${cx - 18} ${cy + 26} L${cx + 18} ${cy + 26} Q${cx + 30} ${cy + 28} ${cx + 34} ${cy + 42} L${cx + 32} ${cy + 116} Z" fill="#2E3E6B" stroke="${INK}" stroke-width="2.2"/>`);
        P(`<path d="M${cx} ${cy + 60} V${cy + 114}" stroke="#1E2A4D" stroke-width="1.6"/>`);
        break;
      }
      P(`<path d="M${cx - 28} ${cy + 98} L${cx - 30} ${cy + 40} Q${cx - 26} ${cy + 28} ${cx - 18} ${cy + 26} L${cx + 18} ${cy + 26} Q${cx + 26} ${cy + 28} ${cx + 30} ${cy + 40} Q${cx + 22} ${cy + 70} ${cx + 28} ${cy + 98} Z" fill="#F6F1E4" stroke="${INK}" stroke-width="2.2"/>`);
      P(`<path d="M${cx - 32} ${cy + 116} L${cx - 34} ${cy + 42} Q${cx - 30} ${cy + 28} ${cx - 18} ${cy + 26} L${cx - 10} ${cy + 34} L${cx - 14} ${cy + 118} Z" fill="#2E3E6B" stroke="${INK}" stroke-width="2.2"/>`);
      P(`<path d="M${cx + 32} ${cy + 116} L${cx + 34} ${cy + 42} Q${cx + 30} ${cy + 28} ${cx + 18} ${cy + 26} L${cx + 10} ${cy + 34} L${cx + 14} ${cy + 118} Z" fill="#2E3E6B" stroke="${INK}" stroke-width="2.2"/>`);
      break;
    case 'anit':
      if (blk) {
        P(`<path d="M${cx - 30} ${cy + 104} Q${cx - 26} ${cy + 70} ${cx - 32} ${cy + 44} Q${cx - 30} ${cy + 30} ${cx - 20} ${cy + 26} L${cx + 20} ${cy + 26} Q${cx + 30} ${cy + 30} ${cx + 32} ${cy + 44} Q${cx + 26} ${cy + 70} ${cx + 30} ${cy + 104} Z" fill="#C9935A" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`);
        P(`<path d="M${cx} ${cy + 72} V${cy + 104} M${cx - 22} ${cy + 66} q 22 6 44 0" fill="none" stroke="#9C6C3C" stroke-width="1.6"/>`);
        break;
      }
      P(`<path d="M${cx - 14} ${cy + 26} L${cx + 14} ${cy + 26} L${cx + 16} ${cy + 96} L${cx - 16} ${cy + 96} Z" fill="#2C2C2A" stroke="${INK}" stroke-width="2"/>`);
      for (const s of [-1, 1]) {
        P(`<path d="M${cx + s * 6} ${cy + 30} L${cx + s * 20} ${cy + 26} Q${cx + s * 30} ${cy + 30} ${cx + s * 32} ${cy + 44} Q${cx + s * 26} ${cy + 70} ${cx + s * 30} ${cy + 104} L${cx + s * 8} ${cy + 104} L${cx + s * 10} ${cy + 64} Z" fill="#C9935A" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`);
        P(`<path d="M${cx + s * 8} ${cy + 34} L${cx + s * 18} ${cy + 50} L${cx + s * 12} ${cy + 62}" fill="none" stroke="${INK}" stroke-width="1.6"/>`);
      }
      g.ell(cx + 10, cy + 76, 2, 2, 1, '#2C2C2A');
      break;
    case 'akmal': {
      const t: Pt[] = [[cx - 34, cy + 94], [cx - 38, cy + 64], [cx - 34, cy + 40], [cx - 20, cy + 26], [cx + 20, cy + 26], [cx + 34, cy + 40], [cx + 38, cy + 64], [cx + 34, cy + 94]];
      g.poly(t, 2.4, '#CFE0F5');
      g.motif(t, 'garis', '#7C9BC9');
      if (!blk) {
        P(`<path d="M${cx - 9} ${cy + 26} l 9 10 l 9 -10" fill="#CFE0F5" stroke="${INK}" stroke-width="2"/>`);
        g.line(cx, cy + 36, cx, cy + 90, 1.4);
      } else g.poly([[cx - 11, cy + 26], [cx + 11, cy + 26], [cx + 10, cy + 32], [cx - 10, cy + 32]], 1.6, '#CFE0F5');
      g.poly([[cx - 34, cy + 88], [cx + 34, cy + 88], [cx + 34, cy + 95], [cx - 34, cy + 95]], 1.6, '#111');
      if (!blk) g.poly([[cx - 4, cy + 87], [cx + 4, cy + 87], [cx + 4, cy + 96], [cx - 4, cy + 96]], 1.2, '#B9B9B9');
      break;
    }
  }
}

function aura(g: Gambar, cx: number, cy: number) {
  g.P(`<path d="M${cx - 58} ${cy + 150} C${cx - 70} ${cy + 60} ${cx - 54} ${cy - 30} ${cx} ${cy - 40} C${cx + 54} ${cy - 30} ${cx + 70} ${cy + 60} ${cx + 58} ${cy + 150} Z" fill="#3B2F6B" opacity="0.08"/>`);
  g.P(`<path d="M${cx - 52} ${cy + 110} q -12 -30 -2 -60 q -10 -20 4 -44 M${cx + 52} ${cy + 110} q 12 -30 2 -60 q 10 -20 -4 -44 M${cx - 30} ${cy - 34} q 10 -8 20 -4 M${cx + 30} ${cy - 34} q -10 -8 -20 -4" fill="none" stroke="#1F1B3A" stroke-width="2.2" stroke-linecap="round" opacity="0.45"/>`);
}

// ---------------------------------------------------------------- lengan
/** Lengan bawaan tiap dosen (pose asli dari dosen_fig.py) — bagian yang di depan badan. */
function lenganAsli(g: Gambar, id: IdDosen, cx: number, cy: number) {
  const P = (s: string) => g.P(s);
  switch (id) {
    case 'r':
      g.arm([[cx - 30, cy + 36], [cx - 40, cy + 56]], '#EFE3C6', 12);
      g.arm([[cx - 40, cy + 56], [cx - 30, cy + 74], [cx - 8, cy + 66]], SK, 7);
      g.arm([[cx + 30, cy + 36], [cx + 40, cy + 56]], '#EFE3C6', 12);
      g.arm([[cx + 40, cy + 56], [cx + 52, cy + 66], [cx + 58, cy + 48]], SK, 7);
      P(`<g transform="rotate(12 ${cx + 58} ${cy + 36})"><rect x="${cx + 50}" y="${cy + 22}" width="16" height="28" rx="3" fill="#2C2C2A" stroke="${INK}" stroke-width="2"/><rect x="${cx + 52}" y="${cy + 25}" width="12" height="20" fill="#9FD3F5"/></g>`);
      g.tangan(cx + 57, cy + 48);
      g.tangan(cx - 8, cy + 66);
      break;
    case 'dwi':
      g.arm([[cx - 40, cy + 46], [cx - 52, cy + 72], [cx - 30, cy + 84]], '#F08A3C', 13);
      g.tangan(cx - 30, cy + 84);
      g.poly([[cx - 36, cy + 66], [cx - 26, cy + 62], [cx - 20, cy + 74], [cx - 30, cy + 78]], 1.4, '#FFFFFF');
      g.arm([[cx + 40, cy + 46], [cx + 52, cy + 72], [cx + 46, cy + 92]], '#F08A3C', 13);
      g.poly([[cx + 40, cy + 76], [cx + 56, cy + 76], [cx + 56, cy + 112], [cx + 40, cy + 112]], 2, '#9FD3F5');
      g.poly([[cx + 40, cy + 70], [cx + 56, cy + 70], [cx + 56, cy + 78], [cx + 40, cy + 78]], 1.6, '#1F3A93');
      g.tangan(cx + 46, cy + 92);
      break;
    case 'helen':
      g.arm([[cx - 32, cy + 44], [cx - 42, cy + 74], [cx - 36, cy + 98]], '#2E3E6B', 11);
      g.tangan(cx - 36, cy + 99, 5);
      g.arm([[cx + 32, cy + 44], [cx + 42, cy + 80], [cx + 20, cy + 84]], '#2E3E6B', 11);
      P(`<rect x="${cx + 4}" y="${cy + 62}" width="15" height="25" rx="3" fill="#2C2C2A" stroke="${INK}" stroke-width="2"/><rect x="${cx + 6}" y="${cy + 65}" width="11" height="17" fill="#9FD3F5"/>`);
      g.tangan(cx + 19, cy + 84, 5);
      break;
    case 'anit':
      g.arm([[cx + 32, cy + 46], [cx + 40, cy + 76], [cx + 36, cy + 100]], '#C9935A', 11);
      g.poly([[cx + 30, cy + 92], [cx + 42, cy + 92], [cx + 42, cy + 97], [cx + 30, cy + 97]], 1.2, '#E8C35A');
      g.tangan(cx + 36, cy + 101, 5);
      P(`<rect x="${cx - 44}" y="${cy + 50}" width="30" height="40" rx="4" fill="#3D4A6B" stroke="${INK}" stroke-width="2" transform="rotate(-8 ${cx - 29} ${cy + 70})"/>`);
      g.arm([[cx - 32, cy + 46], [cx - 40, cy + 70], [cx - 18, cy + 76]], '#C9935A', 11);
      g.tangan(cx - 18, cy + 76, 5);
      break;
    case 'akmal':
      g.arm([[cx + 34, cy + 42], [cx + 46, cy + 72], [cx + 42, cy + 98]], '#CFE0F5', 13);
      g.poly([[cx + 36, cy + 90], [cx + 48, cy + 90], [cx + 48, cy + 96], [cx + 36, cy + 96]], 1.4, '#C9A227');
      g.tangan(cx + 42, cy + 100);
      g.arm([[cx - 34, cy + 42], [cx - 46, cy + 70], [cx - 14, cy + 74]], '#CFE0F5', 13);
      g.poly([[cx - 30, cy + 50], [cx + 2, cy + 46], [cx + 4, cy + 86], [cx - 28, cy + 90]], 2.2, RED);
      g.line(cx - 24, cy + 58, cx - 4, cy + 56, 1.4, '#FFFFFF');
      g.tangan(cx - 14, cy + 74);
      break;
  }
}

/** Satu lengan generik: bahu → siku → tangan. Lengan pendek (Pak R) = lengan baju sampai siku. */
function satuLengan(g: Gambar, s: Spek, bahu: Pt, siku: Pt, tangan: Pt, tebal = 12) {
  if (s.lenganPendek) {
    const tengah: Pt = [(bahu[0] + siku[0]) / 2 + (siku[0] - bahu[0]) * 0.2, (bahu[1] + siku[1]) / 2 + (siku[1] - bahu[1]) * 0.2];
    g.arm([bahu, tengah], s.lengan, tebal);
    g.arm([tengah, siku, tangan], SK, 7);
  } else g.arm([bahu, siku, tangan], s.lengan, tebal - 1);
}

function hpDiTangan(g: Gambar, x: number, y: number, sudut = 0) {
  g.P(`<g transform="rotate(${sudut} ${x} ${y})"><rect x="${x - 8}" y="${y - 13}" width="16" height="26" rx="3" fill="#2C2C2A" stroke="${INK}" stroke-width="2"/><rect x="${x - 6}" y="${y - 10}" width="12" height="18" fill="#9FD3F5"/><path d="M${x - 4} ${y - 6} h8 M${x - 4} ${y - 2} h6 M${x - 4} ${y + 2} h7" stroke="#1F3A93" stroke-width="1"/></g>`);
}

function kertasDiangkat(g: Gambar, x: number, y: number) {
  g.P(`<g transform="rotate(-10 ${x} ${y})"><rect x="${x - 20}" y="${y - 26}" width="40" height="30" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/><path d="M${x - 14} ${y - 18} h22 M${x - 14} ${y - 12} h26 M${x - 14} ${y - 6} h18" stroke="${INK}" stroke-width="1.3"/><path d="M${x - 16} ${y - 2} q 12 -5 30 -1" stroke="${RED}" stroke-width="1.6" fill="none"/></g>`);
}

// ---------------------------------------------------------------- rakit
const HIJAB: Partial<Record<IdDosen, SpekHijab>> = {
  dwi: { warna: '#8E3B8E', panjang: 46, lebar: 40, motif: '#E9B8E9', dalam: '#2C2C2A', bros: false },
  helen: { warna: '#E0A526', panjang: 36, lebar: 32, dalam: '#8A5A12', bros: true },
  anit: { warna: '#9AA0AE', panjang: 28, lebar: 28, dalam: '#2C2C2A', bros: true },
};

function kepala(g: Gambar, id: IdDosen, cx: number, cy: number, arah: ArahKepala, eks: Ekspresi) {
  const h = HIJAB[id];
  if (h) {
    hijab(g, cx, cy, h, arah);
    if (arah !== 'belakang') muka(g, cx + geserKepala(arah).dx * -0.2, cy, eks, arah, id === 'dwi' ? 'bulat' : null, id === 'dwi', true);
    return;
  }
  kepalaPria(g, cx, cy, id === 'r' ? 'tipis_putih' : 'klimis_belakang', arah);
  if (arah === 'belakang') return;
  muka(g, cx, cy, eks, arah, id === 'r' ? 'baca' : null);
  if (id === 'r') g.P(`<path d="M${cx - 18} ${cy + 16} q -2 6 2 8 M${cx + 18} ${cy + 16} q 2 6 -2 8" fill="none" stroke="${INK}" stroke-width="1" opacity="0.6"/>`);
  if (id === 'akmal') g.P(`<path d="M${cx - 16} ${cy - 4} h 32" stroke="#1F1B3A" stroke-width="7" opacity="0.12"/>`);
}

function gambarPose(id: IdDosen, pose: Pose, seed: number): Pena {
  const g = new Gambar(seed);
  const s = SPEK[id];
  const cx = 95;
  const cy = 52;
  const eks = pose.ekspresi ?? s.ekspresi;
  // pose "galak" buat Pak Akmal tetap senyum seram (lebih nakutin)
  const eksAkhir: Ekspresi = id === 'akmal' && pose.ekspresi === 'galak' ? 'senyum_seram' : eks;
  const blk = pose.belakang;
  if (id === 'akmal') aura(g, cx, cy);
  const ayun = pose.langkah * 5; // ayunan lengan saat jalan

  if (pose.condong) g.P(`<g transform="rotate(${pose.condong} ${cx} ${cy + 96})">`);
  // lengan di BELAKANG badan
  if (pose.tangan === 'belakang') {
    satuLengan(g, s, [cx - 30, cy + 42], [cx - 38, cy + 70], [cx - 14, cy + 90]);
    satuLengan(g, s, [cx + 30, cy + 42], [cx + 38, cy + 70], [cx + 14, cy + 90]);
  }
  if (pose.condong) g.P('</g>');
  if (!pose.duduk) kaki(g, id, cx, cy, pose.langkah);
  if (pose.condong) g.P(`<g transform="rotate(${pose.condong} ${cx} ${cy + 96})">`);
  badan(g, id, cx, cy, blk);

  // lengan
  let setelahKepala: (() => void) | null = null;
  const bahuKiri: Pt = [cx - 31, cy + 42];
  const bahuKanan: Pt = [cx + 31, cy + 42];
  if (blk) {
    satuLengan(g, s, bahuKiri, [cx - 38, cy + 70 - ayun], [cx - 35 - ayun * 0.4, cy + 96 - ayun]);
    satuLengan(g, s, bahuKanan, [cx + 38, cy + 70 + ayun], [cx + 35 - ayun * 0.4, cy + 96 + ayun]);
    g.tangan(cx - 35 - ayun * 0.4, cy + 97 - ayun);
    g.tangan(cx + 35 - ayun * 0.4, cy + 97 + ayun);
  } else if (pose.tangan === 'biasa') {
    lenganAsli(g, id, cx, cy);
  } else if (pose.tangan === 'hp') {
    satuLengan(g, s, bahuKiri, [cx - 40, cy + 72], [cx - 9, cy + 70]);
    satuLengan(g, s, bahuKanan, [cx + 40, cy + 72], [cx + 9, cy + 70]);
    setelahKepala = () => {
      hpDiTangan(g, cx, cy + 62, -4);
      g.tangan(cx - 9, cy + 70, 5);
      g.tangan(cx + 9, cy + 70, 5);
    };
  } else if (pose.tangan === 'meja') {
    satuLengan(g, s, bahuKiri, [cx - 40, cy + 74], [cx - 18, cy + 88]);
    satuLengan(g, s, bahuKanan, [cx + 40, cy + 74], [cx + 18, cy + 88]);
    setelahKepala = () => {
      g.tangan(cx - 18, cy + 88, 5.5);
      g.tangan(cx + 18, cy + 88, 5.5);
    };
  } else if (pose.tangan === 'angkat') {
    satuLengan(g, s, bahuKiri, [cx - 50, cy + 66], [cx - 30, cy + 86]);
    g.tangan(cx - 30, cy + 86);
    satuLengan(g, s, bahuKanan, [cx + 50, cy + 22], [cx + 52, cy - 14]);
    setelahKepala = () => {
      kertasDiangkat(g, cx + 54, cy - 22);
      g.tangan(cx + 52, cy - 14);
    };
  } else if (pose.tangan === 'tunjuk') {
    satuLengan(g, s, bahuKiri, [cx - 36, cy + 70], [cx - 34, cy + 96]);
    g.tangan(cx - 34, cy + 97);
    satuLengan(g, s, bahuKanan, [cx + 50, cy + 50], [cx + 68, cy + 40]);
    setelahKepala = () => {
      g.tangan(cx + 68, cy + 40, 5);
      g.line(cx + 72, cy + 38, cx + 82, cy + 34, 3.4, INK);
      g.line(cx + 72, cy + 38, cx + 81, cy + 34, 2, SK);
    };
  }

  kepala(g, id, cx, cy, pose.kepala, eksAkhir);
  setelahKepala?.();
  if (pose.condong) g.P('</g>');
  return g.p;
}

const VB: [number, number, number, number] = [10, 8, 170, 210];
const VB_ANGKAT: [number, number, number, number] = [10, -40, 180, 258];
/** y titik kaki di gambar (sama dengan origin 0.95 dari viewBox lama). */
const KAKI_Y = 8 + 210 * 0.95;

/** Semua tekstur pose dosen. `besar` = pose angkat 2× buat layar ketahuan. */
export function svgDosen(): DefSvg[] {
  const out: DefSvg[] = [];
  const ids: IdDosen[] = ['r', 'dwi', 'helen', 'anit', 'akmal'];
  ids.forEach((id, i) => {
    let k = 0;
    for (const [nama, pose] of Object.entries(POSE)) {
      // pose angkat: kertas di atas kepala → viewBox lebih tinggi (kaki tetap di y 202 → origin disesuaikan)
      const vb = pose.tangan === 'angkat' ? VB_ANGKAT : VB;
      const svg = gambarPose(id, pose, 700 + i * 40 + k++).svg(vb);
      out.push({ key: `d-${id}-${nama}`, svg, ox: 0.5, oy: (KAKI_Y - vb[1]) / vb[3] });
    }
    const besar = gambarPose(id, POSE.angkat, 699 + i).svg(VB_ANGKAT)
      .replace(`width="${VB_ANGKAT[2]}" height="${VB_ANGKAT[3]}"`, `width="${VB_ANGKAT[2] * 2.5}" height="${VB_ANGKAT[3] * 2.5}"`);
    out.push({ key: `d-${id}-angkat-besar`, svg: besar, ox: 0.5, oy: (KAKI_Y - VB_ANGKAT[1]) / VB_ANGKAT[3] });
  });
  return out;
}
