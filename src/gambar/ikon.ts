/** Ikon 9 skill gaya coretan pulpen (mockup 06). Kotak 32×32, key = `ikon-<id skill>`. */
import { INK, Pena, RED, SK } from './pena.ts';
import type { DefSvg } from './kelas.ts';

type Gambar = (p: Pena) => void;

const IKON: Record<string, Gambar> = {
  pulpen: (p) => {
    p.poly([[6, 26], [8, 20], [23, 5], [27, 9], [12, 24]], 2, INK, '#FFFFFF');
    p.line(20, 8, 24, 12, 1.6);
    p.line(6, 26, 8, 20, 1.6, RED);
    p.line(26, 24, 29, 24, 1.6);
    p.line(25, 28, 28, 27, 1.6);
  },
  polos: (p) => {
    p.ell(16, 17, 11, 11, 2, INK, SK);
    p.ell(12, 15, 1.4, 1.6, 1, INK, INK);
    p.ell(20, 15, 1.4, 1.6, 1, INK, INK);
    p.line(12, 21, 20, 21, 1.6);
    p.line(27, 5, 28, 8, 1.4);
  },
  toilet: (p) => {
    p.poly([[9, 4], [23, 4], [23, 28], [9, 28]], 2, INK, '#FFFFFF');
    p.ell(19, 16, 1.4, 1.4, 1, INK, INK);
    p.line(12, 9, 16, 9, 1.4);
    p.line(5, 28, 27, 28, 2);
  },
  kode: (p) => {
    p.poly([[8, 27], [7, 16], [10, 14], [12, 18], [12, 7], [15, 6], [16, 16], [17, 8], [20, 8], [20, 17], [22, 11], [25, 12], [23, 24], [18, 28]], 1.8, INK, SK);
    p.line(26, 6, 29, 4, 1.6, RED);
    p.line(27, 10, 30, 9, 1.6, RED);
  },
  nanya: (p) => {
    p.poly([[5, 5], [27, 5], [27, 19], [14, 19], [9, 24], [10, 19], [5, 19]], 2, INK, '#FFFFFF');
    p.coret([[13, 10], [15, 8], [18, 9], [18, 12], [16, 13], [16, 15]], 1.6);
    p.ell(16, 17, 0.6, 0.6, 1.2, INK, INK);
    p.coret([[11, 28], [16, 25], [21, 28]], 1.6);
  },
  chat: (p) => {
    p.poly([[9, 4], [22, 4], [22, 28], [9, 28]], 2, INK, '#FFFFFF');
    for (let i = 0; i < 3; i++) p.line(12, 10 + i * 4, 19 - i * 2, 10 + i * 4, 1.2);
    p.ell(23, 5, 4, 4, 1.2, INK, RED);
    p.line(21.5, 5, 24.5, 5, 1.2, '#FFFFFF');
  },
  buang: (p) => {
    p.poly([[8, 10], [24, 10], [22, 28], [10, 28]], 2, INK, '#FFFFFF');
    p.line(6, 9, 26, 9, 2);
    p.line(13, 6, 19, 6, 2);
    p.line(13, 14, 13, 24, 1.4);
    p.line(16, 14, 16, 24, 1.4);
    p.line(19, 14, 19, 24, 1.4);
    p.ell(24, 4, 3, 2.4, 1.2, INK, '#FFE066');
  },
  napas: (p) => {
    p.ell(13, 16, 9, 9, 2, INK, SK);
    p.coret([[24, 10], [26, 16], [24, 22]], 1.8, RED);
    p.coret([[28, 7], [30, 16], [28, 25]], 1.8, RED);
    p.line(11, 17, 17, 17, 1.4);
  },
  alarm: (p) => {
    p.ell(16, 18, 9, 9, 2, INK, '#FFFFFF');
    p.line(16, 18, 16, 13, 1.8);
    p.line(16, 18, 20, 20, 1.8);
    for (const [x0, y0, x1, y1] of [[3, 8, 7, 11], [29, 8, 25, 11], [16, 2, 16, 5], [5, 27, 8, 25], [27, 27, 24, 25]]) p.line(x0, y0, x1, y1, 1.6, RED);
  },
};

export function svgIkonSkill(): DefSvg[] {
  return Object.entries(IKON).map(([id, gambar], i) => {
    const p = new Pena(500 + i);
    gambar(p);
    return { key: `ikon-${id}`, svg: p.svg([0, 0, 32, 32]), ox: 0.5, oy: 0.5 };
  });
}
