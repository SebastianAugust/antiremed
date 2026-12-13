/** Palet & font gaya "buku tulis". Lihat docs/ART.md. */
export const WARNA = {
  tinta: '#1F3A93',
  merah: '#D7263D',
  stabilo: '#FFE066',
  stabiloGelap: '#E8B800',
  kertas: '#FBF7EA',
  garisBuku: '#BFD7F0',
  margin: '#E58C8C',
  kulit: '#F6D5B8',
  kayu: '#E9C893',
  kayuGelap: '#D4B07A',
  sub: '#4A5A8C',
  panik: '#E0702A',
  hijau: '#2E8B57',
} as const;

export const hex = (c: string) => Number.parseInt(c.slice(1), 16);

export const FONT = {
  judul: 'Caveat',
  badan: 'Kalam',
  marker: 'Permanent Marker',
} as const;

/** Target nilai sama di semua level (sumbernya di simulasi). */
export { TARGET } from '../sim/angka.ts';
