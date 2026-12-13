/**
 * Logika Edge Function `anti-remed` (tanpa Deno, tanpa fetch) → bisa dites di Node: `npm run uji:sim`.
 * Database disuntik lewat antarmuka `Db` (asli: db-rest.ts → PostgREST Supabase; tes: memori).
 *
 * Aksi (POST JSON { aksi, ... }):
 *   daftar    { nama, kode?, kelas? }                → { id, token, kode, kodeTemen, nama, kelas }
 *   pulihkan  { kode }                               → sama seperti daftar (token baru)
 *   ubah      { id, token, nama?, kelas? }           → { nama, kelas }
 *   kirim     { id, token, tanggal, skill, rekaman } → { nilai, curigaMaks, hasil, peringkat, jumlah, ditahan, pesan? }
 *   papan     { tanggal, jenis, id?, kelas?, temen? } → { baris: [{ peringkat, nama, nilai, kamu? }], jumlah }
 */
import { HURUF_KODE, rapikanKelas, rapikanNama } from '../../src/config/nama.ts';
import { periksaKiriman } from '../../src/sim/periksa.ts';

export interface Pemain {
  id: string;
  nama: string;
  kelas: string;
  kode_temen: string;
  hash_token: string;
  hash_pulih: string;
}

export interface Skor {
  pemain_id: string;
  tanggal: string;
  nilai: number;
  curiga_maks: number;
  hasil: string;
  skill: string[];
  skill_dipakai: number;
  detik_nyontek: number;
  rekaman: unknown[];
  ditahan: boolean;
  alasan: string | null;
}

/** Saring papan: semua, satu kelas, atau daftar id pemain (temen). */
export interface Saring {
  kelas?: string;
  ids?: string[];
}

export interface BarisDb {
  pemain_id: string;
  nama: string;
  nilai: number;
  curiga_maks: number;
}

export interface Db {
  /** 'bentrok' = kode_temen / hash_pulih sudah dipakai (unique). */
  tambahPemain(p: Omit<Pemain, 'id'>): Promise<Pemain | 'bentrok'>;
  pemainDariId(id: string): Promise<Pemain | null>;
  pemainDariPulih(hash: string): Promise<Pemain | null>;
  idDariKodeTemen(kode: string[]): Promise<string[]>;
  ubahPemain(id: string, data: Partial<Omit<Pemain, 'id'>>): Promise<void>;
  /** 'sudah' = pemain ini sudah punya kiriman resmi di tanggal itu (unique pemain_id+tanggal). */
  tambahSkor(s: Skor): Promise<'ok' | 'sudah'>;
  skorPemain(id: string, tanggal: string): Promise<Skor | null>;
  /** 10 teratas (nilai turun, curiga naik) yang tidak ditahan + jumlah peserta. */
  papan(tanggal: string, saring: Saring, batas: number): Promise<{ baris: BarisDb[]; jumlah: number }>;
  /** Berapa skor (tidak ditahan) yang LEBIH BAIK dari (nilai, curiga). */
  lebihBaik(tanggal: string, nilai: number, curiga: number, saring: Saring): Promise<number>;
}

export interface Jawaban {
  status: number;
  isi: Record<string, unknown>;
}

const ok = (isi: Record<string, unknown>): Jawaban => ({ status: 200, isi });
const salah = (status: number, pesan: string): Jawaban => ({ status, isi: { pesan } });

export async function sha256(teks: string): Promise<string> {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(teks));
  return Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');
}

function acak(n: number): string {
  const buf = new Uint32Array(n);
  crypto.getRandomValues(buf);
  return Array.from(buf, (v) => HURUF_KODE[v % HURUF_KODE.length]).join('');
}

function token(): string {
  const b = new Uint8Array(24);
  crypto.getRandomValues(b);
  return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
}

const teks = (v: unknown, maks = 200) => (typeof v === 'string' ? v.slice(0, maks) : '');
const garam = (kode: string) => `antiremed-pulih:${kode}`;

/** Buat penangan aksi. `sekarang` disuntik biar bisa dites. */
export function buatLayanan(db: Db, sekarang: () => number = Date.now) {
  async function cekToken(id: unknown, tkn: unknown): Promise<Pemain | null> {
    if (typeof id !== 'string' || typeof tkn !== 'string' || !/^[0-9a-f-]{36}$/i.test(id)) return null;
    const p = await db.pemainDariId(id);
    return p && p.hash_token === (await sha256(tkn)) ? p : null;
  }

  async function akunBaru(p: Pemain, tkn: string, kode: string) {
    return { id: p.id, token: tkn, kode, kodeTemen: p.kode_temen, nama: p.nama, kelas: p.kelas };
  }

  async function daftar(b: Record<string, unknown>): Promise<Jawaban> {
    const nama = rapikanNama(teks(b.nama, 40)) ?? `anak_baru${Math.floor(Math.random() * 900 + 100)}`;
    const kelas = rapikanKelas(teks(b.kelas, 20));
    const usul = teks(b.kode, 6).toUpperCase();
    for (let coba = 0; coba < 5; coba++) {
      // pakai kode pemulihan dari HP kalau formatnya benar (biar yang sudah dicatat pemain tetap berlaku)
      const kode = coba === 0 && new RegExp(`^[${HURUF_KODE}]{6}$`).test(usul) ? usul : acak(6);
      const tkn = token();
      const p = await db.tambahPemain({
        nama, kelas, kode_temen: acak(5), hash_token: await sha256(tkn), hash_pulih: await sha256(garam(kode)),
      });
      if (p !== 'bentrok') return ok(await akunBaru(p, tkn, kode));
    }
    return salah(503, 'server lagi sibuk, coba lagi');
  }

  async function pulihkan(b: Record<string, unknown>): Promise<Jawaban> {
    const kode = teks(b.kode, 6).toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(kode)) return salah(400, 'kode pemulihan harus 6 huruf/angka');
    const p = await db.pemainDariPulih(await sha256(garam(kode)));
    if (!p) return salah(404, 'kode pemulihan nggak ketemu');
    const tkn = token();
    await db.ubahPemain(p.id, { hash_token: await sha256(tkn) });
    return ok(await akunBaru(p, tkn, kode));
  }

  async function ubah(b: Record<string, unknown>): Promise<Jawaban> {
    const p = await cekToken(b.id, b.token);
    if (!p) return salah(401, 'akun tidak dikenal, coba pulihkan pakai kode');
    const data: Partial<Pemain> = {};
    if (typeof b.nama === 'string') {
      const n = rapikanNama(b.nama);
      if (!n) return salah(400, 'nama itu nggak boleh');
      data.nama = n;
    }
    if (typeof b.kelas === 'string') data.kelas = rapikanKelas(b.kelas);
    if (Object.keys(data).length) await db.ubahPemain(p.id, data);
    return ok({ nama: data.nama ?? p.nama, kelas: data.kelas ?? p.kelas });
  }

  async function kirim(b: Record<string, unknown>): Promise<Jawaban> {
    const p = await cekToken(b.id, b.token);
    if (!p) return salah(401, 'akun tidak dikenal, coba pulihkan pakai kode');
    const h = periksaKiriman({ tanggal: b.tanggal, skill: b.skill, rekaman: b.rekaman }, sekarang());
    if (!h.ok) return salah(400, h.pesan);
    const hasil = await db.tambahSkor({
      pemain_id: p.id, tanggal: h.tanggal, nilai: h.nilai, curiga_maks: h.curigaMaks, hasil: h.hasil, skill: h.skill,
      skill_dipakai: h.skillDipakai, detik_nyontek: h.detikNyontek, rekaman: h.rekaman, ditahan: h.ditahan, alasan: h.alasan,
    });
    // kiriman kedua di hari yang sama: yang dipakai tetap yang pertama
    const s = hasil === 'sudah' ? await db.skorPemain(p.id, h.tanggal) : null;
    const nilai = s?.nilai ?? h.nilai;
    const curiga = s?.curiga_maks ?? h.curigaMaks;
    const ditahan = s?.ditahan ?? h.ditahan;
    const atas = await db.lebihBaik(h.tanggal, nilai, curiga, {});
    const { jumlah } = await db.papan(h.tanggal, {}, 0);
    return ok({
      nilai, curigaMaks: curiga, hasil: s?.hasil ?? h.hasil, peringkat: ditahan ? null : atas + 1, jumlah, ditahan,
      pesan: hasil === 'sudah' ? 'percobaan resmi hari ini sudah tercatat, yang ini dihitung latihan' : undefined,
    });
  }

  async function papan(b: Record<string, unknown>): Promise<Jawaban> {
    const tanggal = teks(b.tanggal, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) return salah(400, 'tanggal tidak valid');
    const jenis = b.jenis === 'kelas' || b.jenis === 'temen' ? b.jenis : 'semua';
    const id = typeof b.id === 'string' && /^[0-9a-f-]{36}$/i.test(b.id) ? b.id : null;
    let saring: Saring = {};
    if (jenis === 'kelas') {
      const kelas = rapikanKelas(teks(b.kelas, 20));
      if (!kelas) return ok({ baris: [], jumlah: 0 });
      saring = { kelas };
    } else if (jenis === 'temen') {
      const kode = Array.isArray(b.temen) ? b.temen.filter((k): k is string => typeof k === 'string' && /^[A-Z0-9]{5}$/.test(k)).slice(0, 50) : [];
      const ids = kode.length ? await db.idDariKodeTemen(kode) : [];
      if (id) ids.push(id);
      if (!ids.length) return ok({ baris: [], jumlah: 0 });
      saring = { ids };
    }
    const r = await db.papan(tanggal, saring, 10);
    const baris: Record<string, unknown>[] = [];
    // peringkat bersama kalau nilai & curiga sama persis
    let lalu: BarisDb | null = null;
    r.baris.forEach((x, i) => {
      const peringkat = lalu && lalu.nilai === x.nilai && lalu.curiga_maks === x.curiga_maks ? (baris[i - 1].peringkat as number) : i + 1;
      baris.push({ peringkat, nama: x.nama, nilai: x.nilai, ...(x.pemain_id === id ? { kamu: true } : {}) });
      lalu = x;
    });
    // "kamu" di luar 10 besar → tambahkan di bawah
    if (id && !r.baris.some((x) => x.pemain_id === id)) {
      const s = await db.skorPemain(id, tanggal);
      const p = s && !s.ditahan ? await db.pemainDariId(id) : null;
      if (s && p) baris.push({ peringkat: (await db.lebihBaik(tanggal, s.nilai, s.curiga_maks, saring)) + 1, nama: p.nama, nilai: s.nilai, kamu: true });
    }
    return ok({ baris, jumlah: r.jumlah });
  }

  const aksi: Record<string, (b: Record<string, unknown>) => Promise<Jawaban>> = { daftar, pulihkan, ubah, kirim, papan };

  return async function layani(isi: unknown): Promise<Jawaban> {
    if (!isi || typeof isi !== 'object') return salah(400, 'isi permintaan harus JSON');
    const b = isi as Record<string, unknown>;
    const f = typeof b.aksi === 'string' ? aksi[b.aksi] : undefined;
    if (!f) return salah(400, 'aksi tidak dikenal');
    try {
      return await f(b);
    } catch (e) {
      console.error(e);
      return salah(500, 'server error');
    }
  };
}
