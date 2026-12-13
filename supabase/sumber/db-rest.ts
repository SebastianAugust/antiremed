/**
 * Db asli: PostgREST Supabase (`/rest/v1`) pakai kunci service role (cuma di server, tidak pernah ke klien).
 * Tabel & indeks: supabase/migrations/20261211000000_anti_remed.sql.
 */
import type { BarisDb, Db, Pemain, Saring, Skor } from './logika.ts';

export function dbRest(urlProyek: string, kunci: string): Db {
  const dasar = `${urlProyek.replace(/\/$/, '')}/rest/v1`;
  const kepala: Record<string, string> = {
    apikey: kunci,
    'Content-Type': 'application/json',
    // kunci lama (JWT "eyJ...") juga dikirim sebagai Bearer; kunci baru "sb_secret_..." cukup di apikey
    ...(kunci.startsWith('eyJ') ? { Authorization: `Bearer ${kunci}` } : {}),
  };

  async function minta(jalur: string, init: { method?: string; body?: unknown; prefer?: string } = {}) {
    const r = await fetch(`${dasar}/${jalur}`, {
      method: init.method ?? 'GET',
      headers: { ...kepala, ...(init.prefer ? { Prefer: init.prefer } : {}) },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
    return r;
  }

  async function json<T>(r: Response): Promise<T> {
    if (!r.ok) throw new Error(`PostgREST ${r.status}: ${await r.text()}`);
    return (await r.json()) as T;
  }

  /** Jumlah baris dari header Content-Range ("0-9/123" atau "*\/0"). */
  const jumlahDari = (r: Response) => Number(r.headers.get('content-range')?.split('/')[1] ?? 0) || 0;

  const e = encodeURIComponent;
  const daftarIn = (xs: string[]) => `(${xs.map((x) => `"${x.replace(/"/g, '')}"`).join(',')})`;

  /** Filter papan. Kelas lewat embed inner join ke tabel pemain. */
  function filter(tanggal: string, s: Saring): { pilih: string; q: string } {
    let q = `tanggal=eq.${e(tanggal)}&ditahan=is.false`;
    let pilih = 'pemain_id,nilai,curiga_maks,pemain(nama)';
    if (s.kelas) {
      pilih = 'pemain_id,nilai,curiga_maks,pemain!inner(nama,kelas)';
      q += `&pemain.kelas=eq.${e(s.kelas)}`;
    }
    if (s.ids) q += `&pemain_id=in.${e(daftarIn(s.ids))}`;
    return { pilih, q };
  }

  return {
    async tambahPemain(p) {
      const r = await minta('pemain', { method: 'POST', body: p, prefer: 'return=representation' });
      if (r.status === 409) return 'bentrok';
      const [baris] = await json<Pemain[]>(r);
      return baris;
    },
    async pemainDariId(id) {
      const r = await minta(`pemain?id=eq.${e(id)}&select=*`);
      return (await json<Pemain[]>(r))[0] ?? null;
    },
    async pemainDariPulih(hash) {
      const r = await minta(`pemain?hash_pulih=eq.${e(hash)}&select=*`);
      return (await json<Pemain[]>(r))[0] ?? null;
    },
    async idDariKodeTemen(kode) {
      const r = await minta(`pemain?kode_temen=in.${e(daftarIn(kode))}&select=id`);
      return (await json<{ id: string }[]>(r)).map((x) => x.id);
    },
    async ubahPemain(id, data) {
      await json<unknown>(await minta(`pemain?id=eq.${e(id)}`, { method: 'PATCH', body: data, prefer: 'return=representation' }));
    },
    async tambahSkor(s) {
      const r = await minta('skor', { method: 'POST', body: s, prefer: 'return=minimal' });
      if (r.status === 409) return 'sudah';
      if (!r.ok) throw new Error(`PostgREST ${r.status}: ${await r.text()}`);
      return 'ok';
    },
    async skorPemain(id, tanggal) {
      const r = await minta(`skor?pemain_id=eq.${e(id)}&tanggal=eq.${e(tanggal)}&select=*`);
      return (await json<Skor[]>(r))[0] ?? null;
    },
    async papan(tanggal, saring, batas) {
      const { pilih, q } = filter(tanggal, saring);
      const urut = 'order=nilai.desc,curiga_maks.asc,dibuat.asc';
      const r = await minta(`skor?select=${e(pilih)}&${q}&${urut}&limit=${Math.max(1, batas)}`, { prefer: 'count=exact' });
      const baris = await json<{ pemain_id: string; nilai: number; curiga_maks: number; pemain: { nama: string } | null }[]>(r);
      return {
        baris: batas > 0 ? baris.map((x): BarisDb => ({ pemain_id: x.pemain_id, nama: x.pemain?.nama ?? '?', nilai: x.nilai, curiga_maks: x.curiga_maks })) : [],
        jumlah: jumlahDari(r),
      };
    },
    async lebihBaik(tanggal, nilai, curiga, saring) {
      const { pilih, q } = filter(tanggal, saring);
      const atau = `or=(nilai.gt.${nilai},and(nilai.eq.${nilai},curiga_maks.lt.${curiga}))`;
      const r = await minta(`skor?select=${e(pilih)}&${q}&${atau}&limit=1`, { prefer: 'count=exact' });
      await json<unknown>(r);
      return jumlahDari(r);
    },
  };
}
