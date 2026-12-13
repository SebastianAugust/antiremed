/** 12 stiker pencapaian (mockup 15). Teks bebas diubah; logika cek di scenes/akhir.ts. */
export interface Pencapaian {
  id: string;
  nama: string;
  ket: string;
  /** Tulisan di tengah stiker. */
  ikon: string;
  /** Pencapaian berprogres: target hitungan. */
  target?: number;
}

export const PENCAPAIAN: Pencapaian[] = [
  { id: 'sejati', nama: 'Anti Remed Sejati', ket: 'nilai A di semua level', ikon: 'A+' },
  { id: 'tembok', nama: 'Muka Tembok', ket: 'lulus tanpa pake skill sama sekali', ikon: '0' },
  { id: 'nyaris', nama: 'Nyaris', ket: 'lulus dengan curiga 95% ke atas', ikon: '95%' },
  { id: 'elang', nama: 'Mata Elang', ket: 'nilai A di level Pak Akmal', ikon: 'A' },
  { id: 'rajin', nama: 'Rajin Hadir', ket: 'ujian harian 7 hari berturut-turut', ikon: '7', target: 7 },
  { id: 'kompak', nama: 'Kompak', ket: 'pake kode temen 20 kali', ikon: '20', target: 20 },
  { id: 'toilet', nama: 'Langganan Toilet', ket: 'izin toilet di 10 ujian berbeda', ikon: 'WC', target: 10 },
  { id: 'combo', nama: 'Combo Gila', ket: 'combo sampai ×3', ikon: '×3' },
  { id: 'hp', nama: 'Selagi Main HP', ket: 'nyontek nonstop selama Bu Helen main HP', ikon: 'HP' },
  { id: 'juara', nama: 'Juara Kelas', ket: 'peringkat 1 di papan kelas', ikon: '#1' },
  { id: 'lampu', nama: 'Mati Lampu', ket: 'lulus A pas ada kejadian mati lampu', ikon: 'OFF' },
  { id: 'remed', nama: 'Langganan Remed', ket: 'ketahuan 10 kali', ikon: '10×', target: 10 },
];
