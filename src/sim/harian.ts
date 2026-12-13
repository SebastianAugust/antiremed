/**
 * Ujian Harian (GDD §7). Semua diacak dari TANGGAL WIB → semua orang dapat kelas yang sama.
 * MURNI & deterministik (tanpa Date.now di dalam), dipakai klien DAN Edge Function replay.
 *
 * Yang diacak: kursi pemain, sifat 4 tetangga, dosen (+ kecepatan sedikit diacak), 1 kejadian.
 */
import type { Dosen, IdDosen } from '../config/dosen.ts';
import { DOSEN } from '../config/dosen.ts';
import { BARIS_Y, KOLOM_X, idKursi } from './denah.ts';
import { buatRng, seedDariTeks } from './rng.ts';
import type { KonfigSim } from './sim.ts';

/** Ujian Harian #1. */
export const HARI_PERTAMA = '2026-12-01';

export type Sifat = 'biasa' | 'pinter' | 'pelit' | 'tinggi' | 'ngadu' | 'ngantuk';
export type Arah = 'depan' | 'kiri' | 'kanan' | 'belakang';
export type JenisKejadian = 'matiLampu' | 'hpBunyi' | 'acBerisik' | 'hujan';

export interface KursiPemain {
  kolom: number;
  baris: number;
  sisi: number;
}

export interface SpekHarian {
  tanggal: string;
  nomor: number;
  seed: number;
  dosen: IdDosen;
  /** Pengali kecepatan dosen (jalan & jeda lirik). */
  kecepatan: number;
  kursi: KursiPemain;
  /** Sifat tetangga per arah. null = tidak ada kursi di arah itu (tepi kelas). */
  tetangga: Record<Arah, Sifat | null>;
  kejadian: { jenis: JenisKejadian; pada: number; lama: number };
}

export const NAMA_SIFAT: Record<Sifat, string> = {
  biasa: 'biasa', pinter: 'temen pinter', pelit: 'temen pelit', tinggi: 'temen tinggi', ngadu: 'tukang ngadu', ngantuk: 'temen ngantuk',
};
export const KET_SIFAT: Record<Sifat, string> = {
  biasa: '',
  pinter: 'jawabannya bener semua',
  pelit: 'kertasnya ditutup tiap beberapa detik',
  tinggi: 'badannya nutupin kamu dari dosen',
  ngadu: 'bikin curiga naik',
  ngantuk: 'kertasnya kadang kebuka penuh',
};
export const NAMA_KEJADIAN: Record<JenisKejadian, string> = {
  matiLampu: 'mati lampu 5 detik', hpBunyi: 'HP orang bunyi', acBerisik: 'AC berisik', hujan: 'hujan deras',
};

const pad = (n: number) => String(n).padStart(2, '0');

/** Tanggal WIB (UTC+7) dari waktu epoch ms, format YYYY-MM-DD. */
export function tanggalWIB(ms: number): string {
  const d = new Date(ms + 7 * 3600 * 1000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

/** Detik tersisa sampai 00.00 WIB berikutnya. */
export function detikKeGantiHari(ms: number): number {
  const wib = ms + 7 * 3600 * 1000;
  const hari = 86400 * 1000;
  return Math.ceil((hari - (wib % hari)) / 1000);
}

function hariKe(tgl: string): number {
  const [y, m, d] = tgl.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}

export function nomorHarian(tgl: string): number {
  return hariKe(tgl) - hariKe(HARI_PERTAMA) + 1;
}

export function tanggalSebelum(tgl: string, n = 1): string {
  const [y, m, d] = tgl.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d) - n * 86400000);
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

/** "Selasa, 8 Des" */
export function tanggalCantik(tgl: string): string {
  const [y, m, d] = tgl.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return `${HARI[t.getUTCDay()]}, ${d} ${BULAN[m - 1]}`;
}

export function buatHarian(tanggal: string): SpekHarian {
  const seed = seedDariTeks(`antiremed-harian-${tanggal}`);
  const R = buatRng(seed);
  const dosen = R.pick(DOSEN).id;
  const kecepatan = Math.round(R.range(0.9, 1.25) * 100) / 100;
  // kursi pemain: selalu sisi kiri meja (temen sebangku di kanan), kolom & baris acak
  const kursi: KursiPemain = { kolom: R.int(0, KOLOM_X.length - 1), baris: R.int(0, BARIS_Y.length - 1), sisi: 0 };
  const sifat: Sifat[] = ['pinter', 'pelit', 'tinggi', 'ngadu', 'ngantuk', 'biasa'];
  const acak = () => R.pick(sifat);
  const tetangga: Record<Arah, Sifat | null> = {
    kanan: acak(),
    kiri: kursi.kolom > 0 ? acak() : null,
    depan: kursi.baris > 0 ? acak() : null,
    belakang: kursi.baris < BARIS_Y.length - 1 ? acak() : null,
  };
  // "tinggi" cuma masuk akal di depan; tukang ngadu jangan lebih dari satu
  for (const a of ['kanan', 'kiri', 'belakang'] as const) if (tetangga[a] === 'tinggi') tetangga[a] = 'biasa';
  let adaNgadu = false;
  for (const a of ['depan', 'kanan', 'kiri', 'belakang'] as const) {
    if (tetangga[a] === 'ngadu') {
      if (adaNgadu) tetangga[a] = 'biasa';
      adaNgadu = true;
    }
  }
  const jenis = R.pick<JenisKejadian>(['matiLampu', 'hpBunyi', 'acBerisik', 'hujan']);
  const pada = Math.round(R.range(20, 60) * 10) / 10;
  const lama = jenis === 'matiLampu' ? 5 : jenis === 'hpBunyi' ? 3 : 25;
  return { tanggal, nomor: nomorHarian(tanggal), seed, dosen, kecepatan, kursi, tetangga, kejadian: { jenis, pada, lama } };
}

/** Salinan data dosen dengan kecepatan hari itu (jalan lebih cepat, jeda lirik lebih pendek). */
export function dosenHarian(spek: SpekHarian): Dosen {
  const d = DOSEN.find((x) => x.id === spek.dosen) ?? DOSEN[0];
  const k = spek.kecepatan;
  return {
    ...d,
    kecepatan: d.kecepatan * k,
    lirik: { ...d.lirik, jeda: [d.lirik.jeda[0] / k, d.lirik.jeda[1] / k] },
    rute: d.rute.map((t) => ({ ...t, jeda: t.jeda / k })),
  };
}

/** Konfigurasi simulasi Ujian Harian. SATU sumber buat klien & Edge Function replay (harus identik). */
export function konfigHarian(tanggal: string, skill: string[]): KonfigSim {
  const spek = buatHarian(tanggal);
  return { seed: spek.seed, dosen: dosenHarian(spek), skill: [...skill], harian: spek };
}

/** Id kursi tetangga per arah (buat sim & tampilan). */
export function kursiTetangga(k: KursiPemain): Record<Arah, number | null> {
  return {
    kanan: idKursi(k.kolom, k.baris, 1),
    kiri: k.kolom > 0 ? idKursi(k.kolom - 1, k.baris, 1) : null,
    depan: k.baris > 0 ? idKursi(k.kolom, k.baris - 1, 0) : null,
    belakang: k.baris < BARIS_Y.length - 1 ? idKursi(k.kolom, k.baris + 1, 0) : null,
  };
}

/** Teks chip di menu (mockup 04): kecepatan, kursi, sebelah. */
export function chipHarian(spek: SpekHarian): string[] {
  const kol = ['kiri', 'tengah', 'kanan'][spek.kursi.kolom];
  const baris = spek.kursi.baris === 0 ? 'depan meja dosen' : spek.kursi.baris === 3 ? 'paling belakang' : `baris ${spek.kursi.baris + 1}, kolom ${kol}`;
  const cepat = spek.kecepatan >= 1.05 ? `pengawas ${String(spek.kecepatan).replace('.', ',')}× lebih cepat` : spek.kecepatan <= 0.95 ? 'pengawas agak lelet' : 'pengawas normal';
  const sb = spek.tetangga.kanan ?? 'biasa';
  return [cepat, `kursi: ${baris}`, `sebelah: ${NAMA_SIFAT[sb]}`];
}
