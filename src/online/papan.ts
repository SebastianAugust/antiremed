/**
 * Peringkat Ujian Harian + akun tanpa login (nama panggilan + kode pemulihan).
 *
 * Online (VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY terisi di .env): semua lewat SATU Edge Function
 * `anti-remed` (kode: supabase/sumber/anti-remed.ts). Klien kirim REKAMAN INPUT, server memutar ulang
 * simulasi dan menghitung skornya sendiri (anti curang, GDD §8).
 * Offline (env kosong / server tidak bisa dihubungi): papan lokal = skor di perangkat ini saja.
 */
import { simpanan, ubah } from '../simpan';
import type { DataUjian } from '../scenes/alur';

export type JenisPapan = 'semua' | 'kelas' | 'temen';

export interface BarisPapan {
  peringkat: number;
  nama: string;
  nilai: number;
  kamu?: boolean;
}

export interface Papan {
  baris: BarisPapan[];
  /** Jumlah orang yang ikut hari itu. */
  jumlah: number;
  online: boolean;
  pesan?: string;
}

const URL_SB = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim().replace(/\/$/, '') ?? '';
const KUNCI = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

/** Supabase diatur? (kalau tidak, semua fitur online jalan mode lokal) */
export const adaServer = !!(URL_SB && KUNCI);

async function panggil<T>(aksi: string, isi: Record<string, unknown>): Promise<T> {
  const kontrol = new AbortController();
  const batas = setTimeout(() => kontrol.abort(), 8000);
  try {
    const r = await fetch(`${URL_SB}/functions/v1/anti-remed`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: KUNCI, ...(KUNCI.startsWith('eyJ') ? { Authorization: `Bearer ${KUNCI}` } : {}) },
      body: JSON.stringify({ aksi, ...isi }),
      signal: kontrol.signal,
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j?.pesan ?? `server ${r.status}`);
    return j as T;
  } finally {
    clearTimeout(batas);
  }
}

// ---------------------------------------------------------------- akun

/** Daftar ke server kalau belum (dipanggil otomatis sebelum kirim skor). */
export async function pastikanAkun(): Promise<boolean> {
  if (!adaServer) return false;
  const a = simpanan().akun;
  if (a.id && a.token) return true;
  const r = await panggil<{ id: string; token: string; kode: string; kodeTemen: string; nama: string }>('daftar', {
    nama: a.nama || 'anak_baru', kode: a.kode, kelas: a.kelas,
  });
  ubah((s) => {
    Object.assign(s.akun, { id: r.id, token: r.token, kode: r.kode, kodeTemen: r.kodeTemen, nama: r.nama });
  });
  return true;
}

/** Pindah HP: ambil akun dari kode pemulihan. */
export async function pulihkan(kode: string): Promise<string> {
  if (!adaServer) return 'Peringkat online belum nyala, jadi kode pemulihan belum bisa dipakai.';
  try {
    const r = await panggil<{ id: string; token: string; kode: string; kodeTemen: string; nama: string; kelas: string }>('pulihkan', { kode: kode.trim().toUpperCase() });
    ubah((s) => {
      Object.assign(s.akun, r);
    });
    return `Selamat datang balik, ${r.nama}!`;
  } catch (e) {
    return `Gagal: ${(e as Error).message}`;
  }
}

/** Simpan nama/kelas ke server (kalau sudah terdaftar). */
export async function sinkronAkun(): Promise<string | null> {
  if (!adaServer) return null;
  const a = simpanan().akun;
  if (!a.id) return null;
  try {
    const r = await panggil<{ nama: string }>('ubah', { id: a.id, token: a.token, nama: a.nama, kelas: a.kelas });
    if (r.nama !== a.nama) ubah((s) => {
      s.akun.nama = r.nama;
    });
    return null;
  } catch (e) {
    return (e as Error).message;
  }
}

// ---------------------------------------------------------------- skor & papan

/** Kirim percobaan resmi (rekaman input). Server menghitung ulang skornya. */
export async function kirimSkor(u: DataUjian, rekaman: unknown[]): Promise<{ peringkat: number | null; pesan?: string }> {
  if (!adaServer || !u.tanggal) return { peringkat: null, pesan: 'Peringkat online belum nyala (mode offline).' };
  try {
    await pastikanAkun();
    const a = simpanan().akun;
    const r = await panggil<{ nilai: number; peringkat: number; ditahan: boolean; pesan?: string }>('kirim', {
      id: a.id, token: a.token, tanggal: u.tanggal, skill: u.skill, rekaman,
    });
    ubah((s) => {
      const h = s.harian[u.tanggal!];
      if (h) h.terkirim = true;
    });
    return { peringkat: r.ditahan ? null : r.peringkat, pesan: r.ditahan ? 'Skor ditahan dulu buat dicek (kelihatan janggal).' : r.pesan };
  } catch (e) {
    return { peringkat: null, pesan: `Gagal ngirim skor: ${(e as Error).message}. Dicoba lagi nanti.` };
  }
}

/** Coba kirim ulang skor resmi yang belum terkirim (mis. waktu itu offline). Rekaman tidak disimpan → cuma hari ini. */
export function adaSkorTertunda(tanggal: string): boolean {
  const h = simpanan().harian[tanggal];
  return !!h && h.resmi && !h.terkirim;
}

/** Papan lokal: cuma skor kamu sendiri di perangkat ini. */
export function papanLokal(tanggal: string, pesan = 'mode offline: cuma skor di HP ini'): Papan {
  const h = simpanan().harian[tanggal];
  if (!h) return { baris: [], jumlah: 0, online: false, pesan: 'belum ada skor hari ini. Kerjain dulu!' };
  return { baris: [{ peringkat: 1, nama: simpanan().akun.nama || 'kamu', nilai: h.nilai, kamu: true }], jumlah: 1, online: false, pesan };
}

const cache = new Map<string, { t: number; p: Papan }>();

export async function ambilPapan(tanggal: string, jenis: JenisPapan = 'semua'): Promise<Papan> {
  if (!adaServer) return papanLokal(tanggal);
  const kunci = `${tanggal}|${jenis}`;
  const c = cache.get(kunci);
  if (c && Date.now() - c.t < 20000) return c.p;
  const a = simpanan().akun;
  try {
    const r = await panggil<{ baris: BarisPapan[]; jumlah: number }>('papan', {
      tanggal, jenis, id: a.id || undefined, kelas: a.kelas || undefined, temen: a.temen,
    });
    const p: Papan = { baris: r.baris, jumlah: r.jumlah, online: true };
    if (!p.baris.length) p.pesan = jenis === 'kelas' && !a.kelas ? 'isi kode kelas dulu di pengaturan' : 'belum ada yang ngerjain. Jadi yang pertama!';
    cache.set(kunci, { t: Date.now(), p });
    return p;
  } catch {
    return papanLokal(tanggal, 'server peringkat lagi nggak bisa dihubungi');
  }
}

/** Tambah temen pakai kode temen (5 huruf). */
export function tambahTemen(kode: string): string {
  const k = kode.trim().toUpperCase();
  if (!/^[A-Z0-9]{5}$/.test(k)) return 'kode temen harus 5 huruf/angka';
  if (k === simpanan().akun.kodeTemen) return 'itu kode kamu sendiri :)';
  ubah((s) => {
    if (!s.akun.temen.includes(k)) s.akun.temen = [...s.akun.temen, k].slice(-50);
  });
  cache.clear();
  return 'temen ditambah!';
}
