/**
 * Data 5 dosen kampanye. Detail perilaku: docs/GDD.md bagian "Dosen".
 * Koordinat titik jalan memakai denah 240x196 di mockup (docs/mockup/02-dosen.png).
 * Simulasi (src/sim/) bekerja di koordinat denah ini; tampilan memetakannya ke layar
 * lewat src/tampil/peta.ts.
 *
 * File ini dipakai juga oleh simulasi, jadi JANGAN impor apa pun dari Phaser/DOM di sini.
 */
export type TitikJalan = { x: number; y: number; jeda: number };

export type IdDosen = 'r' | 'dwi' | 'helen' | 'anit' | 'akmal';

export interface Dosen {
  id: IdDosen;
  nama: string;
  level: number;
  ujian: string;
  papan: string[];
  panikAwal: number; // 0..100
  tanda: string;
  /** Versi pendek buat subjudul HUD, mis. "batuk = mau jalan". */
  tandaSingkat: string;
  /** Teks balon kata saat tanda muncul. */
  balon: { lirik: string; jalan: string };
  nyiduk: boolean; // bisa menciduk murid lain
  /** Kecepatan jalan, satuan denah per detik. (draf) */
  kecepatan: number;
  /** Seberapa jauh kepala nengok kiri-kanan saat jalan (radian). */
  nengok: number;
  /** Saat duduk: jeda santai [min,maks] dtk, lama tanda dtk, lama ngelirik dtk. (draf) */
  lirik: { jeda: [number, number]; tanda: number; lama: number };
  rute: TitikJalan[]; // kosong = selalu duduk; titik 0 = meja dosen, jeda-nya = lama duduk
}

export const MEJA_DOSEN = { x: 120, y: 44 } as const;
const MEJA = MEJA_DOSEN;

export const DOSEN: Dosen[] = [
  {
    id: 'r', nama: 'Pak R', level: 1, ujian: 'Kuis Kewirausahaan',
    papan: ['Business Model Canvas', '9 blok bisnis', 'value proposition, customer', 'segment, channels, revenue...'],
    panikAwal: 0, nyiduk: false,
    tanda: 'HP diturunin + kacamata didorong naik, 1,5 detik kemudian ngelirik',
    tandaSingkat: 'HP turun = mau ngelirik',
    balon: { lirik: '*HP ditaruh*', jalan: '' },
    kecepatan: 22, nengok: 0.3,
    lirik: { jeda: [8, 12], tanda: 1.5, lama: 2 },
    rute: [],
  },
  {
    id: 'dwi', nama: 'Bu Dwi', level: 2, ujian: 'UTS Kalkulus',
    papan: ['Bab 4 · Persamaan Kuadrat', 'ax² + bx + c = 0', 'x = (−b ± √(b² − 4ac)) / 2a', 'contoh: x² − 5x + 6 = 0 → x = 2 atau 3'],
    panikAwal: 5, nyiduk: false,
    tanda: 'kursi digeser + batuk kecil = mau jalan',
    tandaSingkat: 'batuk = mau jalan',
    balon: { lirik: 'hmm...', jalan: 'uhuk... uhuk!' },
    kecepatan: 20, nengok: 0.65,
    lirik: { jeda: [6, 10], tanda: 1.2, lama: 2 },
    rute: [
      { ...MEJA, jeda: 16 }, { x: 84, y: 50, jeda: 0 }, { x: 84, y: 184, jeda: 0.8 },
      { x: 156, y: 184, jeda: 0.8 }, { x: 156, y: 50, jeda: 0 }, { ...MEJA, jeda: 0 },
    ],
  },
  {
    id: 'helen', nama: 'Bu Helen', level: 3, ujian: 'UTS Struktur Data',
    papan: ['Stack & Queue', 'Stack: push, pop (LIFO)', 'Queue: enqueue, dequeue (FIFO)', 'contoh: undo = stack, antrian = queue'],
    panikAwal: 5, nyiduk: false,
    tanda: 'layar HP nyala = diam di tempat (celah aman); hak sepatu = jalan di belakang',
    tandaSingkat: 'HP nyala = aman',
    balon: { lirik: '*notif HP*', jalan: '*tok tok tok*' },
    kecepatan: 26, nengok: 0.4,
    lirik: { jeda: [7, 11], tanda: 1.2, lama: 2 },
    rute: [
      { ...MEJA, jeda: 3 }, { x: 11, y: 50, jeda: 0 }, { x: 229, y: 50, jeda: 0 },
      { x: 229, y: 117, jeda: 3 }, { x: 229, y: 186, jeda: 0 }, { x: 120, y: 186, jeda: 6 },
      { x: 11, y: 186, jeda: 0 }, { x: 11, y: 52, jeda: 0 }, { ...MEJA, jeda: 0 },
    ],
  },
  {
    id: 'anit', nama: 'Bu Anit', level: 4, ujian: 'UAS Aljabar Linear',
    papan: ['Matriks & Determinan', 'det [a b; c d] = ad − bc', 'A · A⁻¹ = I', 'contoh: det [2 1; 3 4] = 8 − 3 = 5'],
    panikAwal: 10, nyiduk: true,
    tanda: 'bunyi langkah berhenti = sedang berdiri di sebelah murid',
    tandaSingkat: 'langkah berhenti = awas',
    balon: { lirik: '...', jalan: '*tak tuk tak tuk*' },
    kecepatan: 30, nengok: 0.35,
    lirik: { jeda: [5, 8], tanda: 1, lama: 2 },
    rute: [
      { ...MEJA, jeda: 1.5 }, { x: 156, y: 50, jeda: 0 }, { x: 156, y: 100, jeda: 2.5 },
      { x: 156, y: 134, jeda: 3 }, { x: 156, y: 186, jeda: 0 }, { x: 48, y: 186, jeda: 2.5 },
      { x: 11, y: 186, jeda: 0 }, { x: 11, y: 117, jeda: 0 }, { x: 84, y: 117, jeda: 2.5 },
      { x: 84, y: 50, jeda: 0 }, { ...MEJA, jeda: 0 },
    ],
  },
  {
    id: 'akmal', nama: 'Pak Akmal', level: 5, ujian: 'UAS Pemrograman',
    papan: ['Perulangan for', 'for (int i = 0; i < n; i++) {', '    total += a[i];', '}'],
    panikAwal: 30, nyiduk: true,
    tanda: 'map ditutup = berdiri; tiap berhenti ngeliat 2 meja sekaligus',
    tandaSingkat: 'map ditutup = berdiri',
    balon: { lirik: '*senyum*', jalan: '*map ditutup*' },
    kecepatan: 18, nengok: 0.5,
    lirik: { jeda: [4, 7], tanda: 0.9, lama: 2.5 },
    rute: [
      { ...MEJA, jeda: 8 }, { x: 11, y: 50, jeda: 0 }, { x: 11, y: 117, jeda: 1.5 },
      { x: 11, y: 186, jeda: 1.5 }, { x: 84, y: 186, jeda: 0 }, { x: 84, y: 151, jeda: 1.5 },
      { x: 84, y: 83, jeda: 1.5 }, { x: 84, y: 50, jeda: 0 }, { x: 156, y: 50, jeda: 0 },
      { x: 156, y: 117, jeda: 1.5 }, { x: 156, y: 186, jeda: 1.5 }, { x: 229, y: 186, jeda: 0 },
      { x: 229, y: 117, jeda: 1.5 }, { x: 229, y: 50, jeda: 0 }, { ...MEJA, jeda: 0 },
    ],
  },
];

export function cariDosen(id: string): Dosen {
  return DOSEN.find((d) => d.id === id) ?? DOSEN[0];
}
