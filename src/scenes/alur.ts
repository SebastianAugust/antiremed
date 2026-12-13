/** Data yang dibawa antar layar: menu → pilih skill → loading → kelas → hasil/ketahuan. */
import type { IdDosen } from '../config/dosen';

export type Mode = 'kampanye' | 'harian' | 'tutorial';

export interface DataUjian {
  mode: Mode;
  dosen: IdDosen;
  seed: number;
  skill: string[];
  /** Ujian Harian: tanggal WIB (YYYY-MM-DD). */
  tanggal?: string;
  /** Ujian Harian: percobaan resmi pertama hari itu (dikirim ke peringkat). */
  resmi?: boolean;
}

/** Ke layar pilih skill sebelum ujian. */
export interface DataPilihSkill {
  mode: Mode;
  dosen: IdDosen;
  tanggal?: string;
}

export const seedBaru = () => Math.floor(Math.random() * 1e9);
