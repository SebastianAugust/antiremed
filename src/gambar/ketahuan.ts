/**
 * Gambar buat layar ketahuan (mockup 08): murid tampak DEPAN (setengah badan, muka kaget).
 * Gaya sama dengan gambar lain (Pena). viewBox 0 0 140 150, pusat kepala (70, 50).
 */
import { INK, Pena, SK } from './pena.ts';
import type { DefSvg, SpekMurid } from './kelas.ts';
import { SPEK_PEMAIN } from './kelas.ts';

function muridDepan(key: string, seed: number, spek: SpekMurid, opsi: { keringat?: boolean; tangan?: boolean } = {}): DefSvg {
  const p = new Pena(seed);
  const cx = 70;
  const cy = 50;
  const P = (s: string) => p.raw(s);
  // badan (bahu bulat) + kerah
  P(`<path d="M${cx - 50} 150 Q${cx - 52} ${cy + 46} ${cx - 22} ${cy + 36} L${cx + 22} ${cy + 36} Q${cx + 52} ${cy + 46} ${cx + 50} 150 Z" fill="${spek.baju}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`);
  P(`<path d="M${cx - 12} ${cy + 36} q 12 12 24 0" fill="none" stroke="${INK}" stroke-width="2"/>`);
  P(`<path d="M${cx - 30} ${cy + 60} q -2 30 0 60 M${cx + 30} ${cy + 60} q 2 30 0 60" fill="none" stroke="rgba(0,0,0,0.15)" stroke-width="2.4"/>`);
  if (opsi.tangan) {
    // tangan ke meja (bawah)
    p.coret([[cx - 44, cy + 64], [cx - 50, cy + 96]], 12, INK);
    p.coret([[cx - 44, cy + 64], [cx - 50, cy + 96]], 8, spek.baju);
    p.coret([[cx + 44, cy + 64], [cx + 50, cy + 96]], 12, INK);
    p.coret([[cx + 44, cy + 64], [cx + 50, cy + 96]], 8, spek.baju);
  }
  // kepala
  const hijab = spek.gaya === 'hijab' && spek.hijab;
  if (hijab) {
    P(`<path d="M${cx - 28} ${cy + 8} Q${cx - 30} ${cy - 30} ${cx} ${cy - 30} Q${cx + 30} ${cy - 30} ${cx + 28} ${cy + 8} Q${cx + 30} ${cy + 40} ${cx} ${cy + 44} Q${cx - 30} ${cy + 40} ${cx - 28} ${cy + 8} Z" fill="${spek.hijab}" stroke="${INK}" stroke-width="2.2"/>`);
    P(`<ellipse cx="${cx}" cy="${cy + 4}" rx="17" ry="20" fill="${SK}" stroke="${INK}" stroke-width="2"/>`);
  } else {
    p.ell(cx - 22, cy + 4, 5, 7, 1.8, INK, SK);
    p.ell(cx + 22, cy + 4, 5, 7, 1.8, INK, SK);
    p.ell(cx, cy, 22, 24, 2.4, INK, SK);
    // rambut: tutup atas kepala
    const tebal = spek.gaya === 'jabrik' ? 'M' : '';
    P(`<path d="M${cx - 23} ${cy + 2} Q${cx - 26} ${cy - 28} ${cx} ${cy - 27} Q${cx + 26} ${cy - 28} ${cx + 23} ${cy + 2} Q${cx + 16} ${cy - 12} ${cx + 4} ${cy - 12} Q${cx - 8} ${cy - 8} ${cx - 23} ${cy + 2} Z" fill="${spek.rambut}" stroke="${INK}" stroke-width="2"/>`);
    if (tebal) P(`<path d="M${cx - 18} ${cy - 22} l -4 -8 l 8 4 l 2 -9 l 6 7 l 4 -8 l 4 8 l 7 -5 l -1 9" fill="${spek.rambut}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`);
    if (spek.gaya === 'panjang' || spek.gaya === 'kuncir') P(`<path d="M${cx - 23} ${cy} q -6 24 -2 40 l 8 -4 q -2 -18 0 -30 Z M${cx + 23} ${cy} q 6 24 2 40 l -8 -4 q 2 -18 0 -30 Z" fill="${spek.rambut}" stroke="${INK}" stroke-width="1.6"/>`);
  }
  // muka kaget: mata bulat besar, alis naik, mulut "o"
  P(`<path d="M${cx - 14} ${cy - 9} q 5 -4 10 -1 M${cx + 4} ${cy - 10} q 5 -3 10 1" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`);
  p.ell(cx - 8, cy + 2, 3.4, 3.8, 1.2, INK, INK);
  p.ell(cx + 8, cy + 2, 3.4, 3.8, 1.2, INK, INK);
  P(`<circle cx="${cx - 7}" cy="${cy + 1}" r="1" fill="#FFFFFF"/><circle cx="${cx + 9}" cy="${cy + 1}" r="1" fill="#FFFFFF"/>`);
  if (spek.kacamata) {
    p.ell(cx - 8, cy + 2, 7, 6.5, 1.8);
    p.ell(cx + 8, cy + 2, 7, 6.5, 1.8);
  }
  p.ell(cx, cy + 15, 3.6, 4.4, 1.8, INK, '#9C3D46');
  if (opsi.keringat) {
    for (const [x, y, s] of [[cx - 34, cy - 14, 1], [cx + 34, cy - 10, 1.1], [cx + 38, cy + 8, 0.8]] as const) {
      P(`<path d="M${x} ${y - 7 * s} q ${5 * s} ${7 * s} 0 ${11 * s} q ${-5 * s} ${-4 * s} 0 ${-11 * s} Z" fill="#9FD3F5" stroke="${INK}" stroke-width="1.3"/>`);
    }
  }
  return { key, svg: p.svg([0, 0, 140, 150]), ox: 0.5, oy: 1 };
}

export function svgKetahuan(): DefSvg[] {
  return [
    muridDepan('kt-pemain', 901, SPEK_PEMAIN, { keringat: true, tangan: true }),
    muridDepan('kt-kiri', 902, { baju: '#BFD7F0', gaya: 'pendek', rambut: '#4A3423' }),
    muridDepan('kt-kanan', 903, { baju: '#CFF1D6', gaya: 'pendek', rambut: '#1B1B2F' }),
  ];
}
