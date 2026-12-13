/**
 * Simpanan lokal (GDD §11): progres kampanye, bintang, skill dipilih, pencapaian, pengaturan,
 * nama panggilan, streak harian. Satu kunci localStorage `antiremed.v1` (JSON).
 * Semua akses lewat `simpanan()` + `simpanSekarang()`. Mode privat / localStorage mati → tetap jalan di memori.
 */
import type { IdDosen } from './config/dosen';
import { DOSEN } from './config/dosen';
import { HURUF_KODE } from './config/nama';

const KUNCI = 'antiremed.v1';

export interface Pengaturan {
  /** 0..1 */
  musik: number;
  efek: number;
  getar: boolean;
  teksBesar: boolean;
  kurangiGerak: boolean;
  /** Tanda dosen juga tampil sebagai ikon besar (buat yang main tanpa suara). */
  ikonTanda: boolean;
  /** tahan = tahan tombol; ketuk = ketuk sekali mulai, ketuk lagi berhenti. */
  cara: 'tahan' | 'ketuk';
  /** Tuts keyboard (nama KeyboardEvent.code tanpa "Key", mis. "Q", "SPACE", "ESC"). */
  tuts: { nyontek: string; skill: string[]; jeda: string };
}

export interface HasilLevel {
  /** Nilai terbaik yang lulus (atau nilai terakhir kalau belum pernah lulus). */
  nilai: number;
  bintang: number;
  main: number;
}

export interface HasilHarian {
  nilai: number;
  bintang: number;
  curigaMaks: number;
  skill: number;
  /** Percobaan resmi pertama hari itu (yang dikirim ke peringkat). */
  resmi: boolean;
  terkirim: boolean;
}

export interface Simpanan {
  versi: 1;
  tutorial: boolean;
  level: Partial<Record<IdDosen, HasilLevel>>;
  skill: string[] | null;
  pengaturan: Pengaturan;
  akun: {
    nama: string;
    /** Kode pemulihan 6 huruf (rahasia, buat pindah HP). */
    kode: string;
    /** Kode kelas, mis. TI-B (opsional). */
    kelas: string;
    /** Id & token server (Supabase), terisi setelah daftar online. */
    id: string;
    token: string;
    /** Kode temen publik (5 huruf), terisi setelah daftar online. */
    kodeTemen: string;
    temen: string[];
  };
  hitung: {
    ketahuan: number;
    kode: number;
    /** Ujian (id unik: dosen/harian-tanggal) yang memakai izin toilet. */
    toilet: string[];
    harianMain: number;
    harianJumlahNilai: number;
    streak: number;
    streakTerbaik: number;
    /** Tanggal WIB (YYYY-MM-DD) ujian harian resmi terakhir. */
    harianTerakhir: string;
  };
  pencapaian: string[];
  harian: Record<string, HasilHarian>;
}

export const PENGATURAN_AWAL: Pengaturan = {
  musik: 0.6, efek: 0.8, getar: true, teksBesar: false, kurangiGerak: false, ikonTanda: true, cara: 'tahan',
  tuts: { nyontek: 'SPACE', skill: ['Q', 'W', 'E', 'A', 'S', 'D'], jeda: 'ESC' },
};


export function kodeAcak(n = 6): string {
  const buf = new Uint32Array(n);
  crypto.getRandomValues(buf);
  return Array.from(buf, (v) => HURUF_KODE[v % HURUF_KODE.length]).join('');
}

function awal(): Simpanan {
  return {
    versi: 1,
    tutorial: false,
    level: {},
    skill: null,
    pengaturan: { ...PENGATURAN_AWAL, tuts: { ...PENGATURAN_AWAL.tuts, skill: [...PENGATURAN_AWAL.tuts.skill] } },
    akun: { nama: '', kode: kodeAcak(6), kelas: '', id: '', token: '', kodeTemen: '', temen: [] },
    hitung: { ketahuan: 0, kode: 0, toilet: [], harianMain: 0, harianJumlahNilai: 0, streak: 0, streakTerbaik: 0, harianTerakhir: '' },
    pencapaian: [],
    harian: {},
  };
}

let isi: Simpanan | null = null;

/** Gabung data lama dengan bawaan (kalau ada kolom baru di versi berikutnya). */
function rapikan(x: unknown): Simpanan {
  const a = awal();
  if (!x || typeof x !== 'object') return a;
  const o = x as Partial<Simpanan>;
  return {
    ...a,
    ...o,
    versi: 1,
    level: { ...(o.level ?? {}) },
    pengaturan: {
      ...a.pengaturan, ...(o.pengaturan ?? {}),
      tuts: { ...a.pengaturan.tuts, ...(o.pengaturan?.tuts ?? {}) },
    },
    akun: { ...a.akun, ...(o.akun ?? {}), temen: Array.isArray(o.akun?.temen) ? o.akun!.temen : [] },
    hitung: { ...a.hitung, ...(o.hitung ?? {}), toilet: Array.isArray(o.hitung?.toilet) ? o.hitung!.toilet : [] },
    pencapaian: Array.isArray(o.pencapaian) ? o.pencapaian : [],
    harian: { ...(o.harian ?? {}) },
  };
}

export function simpanan(): Simpanan {
  if (isi) return isi;
  try {
    isi = rapikan(JSON.parse(localStorage.getItem(KUNCI) ?? 'null'));
    // pindahan dari Tahap 2: pilihan skill disimpan di kunci terpisah
    if (!isi.skill) {
      const lama = JSON.parse(localStorage.getItem('antiremed.skill') ?? 'null');
      if (Array.isArray(lama)) isi.skill = lama.filter((v) => typeof v === 'string');
    }
  } catch {
    isi = awal();
  }
  return isi;
}

export function simpanSekarang() {
  const s = simpanan();
  // simpan 40 hari terakhir saja
  const tgl = Object.keys(s.harian).sort();
  for (const t of tgl.slice(0, Math.max(0, tgl.length - 40))) delete s.harian[t];
  try {
    localStorage.setItem(KUNCI, JSON.stringify(s));
  } catch {
    /* mode privat / penuh: biarkan di memori */
  }
}

export function ubah(f: (s: Simpanan) => void) {
  f(simpanan());
  simpanSekarang();
}

/** Hapus semua progres (Pengaturan → "hapus semua progres"). Pengaturan suara/tampilan ikut kembali ke awal. */
export function hapusSemua() {
  isi = awal();
  try {
    localStorage.removeItem(KUNCI);
    localStorage.removeItem('antiremed.skill');
  } catch {
    /* abaikan */
  }
  simpanSekarang();
}

export const pengaturan = () => simpanan().pengaturan;

/** Label tuts buat ditampilkan (SPACE → SPASI). */
export const labelTuts = (t: string) => (t === 'SPACE' ? 'SPASI' : t === 'ESC' ? 'Esc' : t.length > 6 ? t.slice(0, 6) : t);

// ---------------------------------------------------------------- kampanye

/** Level n terbuka kalau level sebelumnya lulus (≥ C). Level 1 selalu terbuka. */
export function levelTerbuka(level: number): boolean {
  if (level <= 1) return true;
  const sebelum = DOSEN.find((d) => d.level === level - 1);
  return !!sebelum && (simpanan().level[sebelum.id]?.bintang ?? 0) > 0;
}

/** Level tertinggi yang sudah terbuka (buat skill yang boleh dibawa). */
export function levelTertinggi(): number {
  let n = 1;
  for (const d of DOSEN) if (levelTerbuka(d.level)) n = Math.max(n, d.level);
  return n;
}

/** Level berikutnya yang belum lulus (atau level terakhir kalau semua sudah). */
export function levelLanjut(): IdDosen {
  for (const d of DOSEN) if ((simpanan().level[d.id]?.bintang ?? 0) === 0) return d.id;
  return DOSEN[DOSEN.length - 1].id;
}

/** Catat hasil ujian kampanye. Mengembalikan true kalau ini membuka level baru. */
export function catatLevel(id: IdDosen, nilai: number, bintang: number): boolean {
  const d = DOSEN.find((x) => x.id === id);
  const sebelumTerbuka = d ? levelTerbuka(d.level + 1) : true;
  ubah((s) => {
    const lama = s.level[id];
    const lebihBaik = !lama || bintang > lama.bintang || (bintang === lama.bintang && nilai > lama.nilai);
    s.level[id] = {
      nilai: lebihBaik ? nilai : lama!.nilai,
      bintang: lebihBaik ? bintang : lama!.bintang,
      main: (lama?.main ?? 0) + 1,
    };
  });
  return !!d && d.level < DOSEN.length && !sebelumTerbuka && levelTerbuka(d.level + 1);
}

/** IPK: rata-rata bobot (A=4, B=3, C=2) dari ujian yang sudah lulus. */
export function ipk(): { ipk: number; jumlah: number; bintang: number } {
  let total = 0;
  let n = 0;
  let b = 0;
  for (const d of DOSEN) {
    const h = simpanan().level[d.id];
    if (!h || h.bintang <= 0) continue;
    total += h.bintang + 1;
    n++;
    b += h.bintang;
  }
  return { ipk: n ? total / n : 0, jumlah: n, bintang: b };
}

// ---------------------------------------------------------------- nama panggilan

export { rapikanNama } from './config/nama';

export function namaAcak(): string {
  const depan = ['si_paling', 'anak', 'calon', 'mahasiswa', 'tukang', 'raja', 'ratu', 'jago'];
  const belakang = ['lirik', 'nyontek', 'remed', 'kuis', 'ngintip', 'begadang', 'ipk4', 'titip_absen'];
  const b = new Uint32Array(3);
  crypto.getRandomValues(b);
  return `${depan[b[0] % depan.length]}_${belakang[b[1] % belakang.length]}${b[2] % 90 + 10}`.slice(0, 16);
}

export function namaPemain(): string {
  return simpanan().akun.nama || 'kamu';
}
