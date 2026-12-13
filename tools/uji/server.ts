/**
 * Tes Edge Function `anti-remed` tanpa Supabase: logika asli + database di memori.
 * Dijalankan oleh `npm run uji:sim`.
 */
import { buatLayanan } from '../../supabase/sumber/logika.ts';
import type { BarisDb, Db, Pemain, Saring, Skor } from '../../supabase/sumber/logika.ts';
import { Simulasi, buatRng, konfigHarian, periksaKiriman, tanggalWIB } from '../../src/sim/index.ts';
import type { Masukan } from '../../src/sim/index.ts';

let gagal = 0;
const cek = (ok: boolean, pesan: string) => {
  console.log(`${ok ? 'OK  ' : 'GAGAL'} ${pesan}`);
  if (!ok) gagal++;
};

// ---------------------------------------------------------------- db memori
function dbMemori(): Db & { pemain: Pemain[]; skor: (Skor & { dibuat: number })[] } {
  const pemain: Pemain[] = [];
  const skor: (Skor & { dibuat: number })[] = [];
  let urut = 0;
  const lolos = (s: Skor, tanggal: string, f: Saring) => {
    if (s.tanggal !== tanggal || s.ditahan) return false;
    if (f.kelas && pemain.find((p) => p.id === s.pemain_id)?.kelas !== f.kelas) return false;
    if (f.ids && !f.ids.includes(s.pemain_id)) return false;
    return true;
  };
  return {
    pemain, skor,
    async tambahPemain(p) {
      if (pemain.some((x) => x.kode_temen === p.kode_temen || x.hash_pulih === p.hash_pulih)) return 'bentrok';
      const id = crypto.randomUUID();
      pemain.push({ ...p, id });
      return { ...p, id };
    },
    async pemainDariId(id) { return pemain.find((p) => p.id === id) ?? null; },
    async pemainDariPulih(h) { return pemain.find((p) => p.hash_pulih === h) ?? null; },
    async idDariKodeTemen(k) { return pemain.filter((p) => k.includes(p.kode_temen)).map((p) => p.id); },
    async ubahPemain(id, d) { Object.assign(pemain.find((p) => p.id === id)!, d); },
    async tambahSkor(s) {
      if (skor.some((x) => x.pemain_id === s.pemain_id && x.tanggal === s.tanggal)) return 'sudah';
      skor.push({ ...s, dibuat: urut++ });
      return 'ok';
    },
    async skorPemain(id, t) { return skor.find((s) => s.pemain_id === id && s.tanggal === t) ?? null; },
    async papan(t, f, batas) {
      const xs = skor.filter((s) => lolos(s, t, f)).sort((a, b) => b.nilai - a.nilai || a.curiga_maks - b.curiga_maks || a.dibuat - b.dibuat);
      return {
        baris: xs.slice(0, batas).map((s): BarisDb => ({ pemain_id: s.pemain_id, nama: pemain.find((p) => p.id === s.pemain_id)!.nama, nilai: s.nilai, curiga_maks: s.curiga_maks })),
        jumlah: xs.length,
      };
    },
    async lebihBaik(t, n, c, f) { return skor.filter((s) => lolos(s, t, f) && (s.nilai > n || (s.nilai === n && s.curiga_maks < c))).length; },
  };
}

// ---------------------------------------------------------------- bot main Ujian Harian
function mainHarian(tanggal: string, skill: string[], seedBot: number, pinter: boolean) {
  const sim = new Simulasi(konfigHarian(tanggal, skill));
  const bot = buatRng(seedBot);
  let tahan = false;
  let jeda = 0;
  while (!sim.status.selesai) {
    const s = sim.status;
    jeda--;
    const bahaya = pinter && (s.dosen.sorot.aktif || s.dosen.fase === 'tanda' || s.dosen.mode === 'mauJalan' || s.curiga > 70);
    const mau: boolean = bahaya ? false : jeda > 0 ? tahan : bot.next() < 0.75;
    if (jeda <= 0) jeda = bot.int(10, 90);
    if (s.curiga > 60 && bot.next() < 0.05) sim.masukan({ jenis: 'skill', slot: bot.int(0, skill.length - 1) });
    if (mau !== tahan) {
      sim.masukan({ jenis: mau ? 'tahan' : 'lepas' });
      tahan = mau;
    }
    sim.langkah();
  }
  return { status: sim.status, rekaman: [...sim.rekaman] as Masukan[] };
}

const TGL = '2026-12-11';
const JAM10 = Date.parse('2026-12-11T10:00:00+07:00');
const SKILL = ['pulpen', 'polos', 'toilet', 'kode', 'nanya', 'chat'];
const db = dbMemori();
const layani = buatLayanan(db, () => JAM10);
const panggil = async (isi: Record<string, unknown>) => layani(isi);

// --- harian murni
cek(tanggalWIB(Date.parse('2026-12-11T23:30:00+07:00')) === '2026-12-11' && tanggalWIB(Date.parse('2026-12-11T17:30:00Z')) === '2026-12-12', 'tanggal WIB ganti jam 00.00 WIB');
{
  const a = mainHarian(TGL, SKILL, 9, true);
  const b = periksaKiriman({ tanggal: TGL, skill: SKILL, rekaman: JSON.parse(JSON.stringify(a.rekaman)) }, JAM10);
  cek(b.ok && b.nilai === Math.round(a.status.nilai) && b.curigaMaks === Math.round(a.status.curigaMaks), `replay harian = main di HP (nilai ${Math.round(a.status.nilai)}, ${a.status.selesai})`);
  let semuaSama = true;
  for (const t of ['2026-12-01', '2026-12-25', '2027-02-14', '2027-07-04']) {
    const r = mainHarian(t, SKILL, 3, false);
    const p = periksaKiriman({ tanggal: t, skill: SKILL, rekaman: r.rekaman }, Date.parse(`${t}T12:00:00+07:00`));
    if (!p.ok || p.nilai !== Math.round(r.status.nilai) || p.hasil !== r.status.selesai) semuaSama = false;
  }
  cek(semuaSama, 'replay harian sama di 4 tanggal lain (termasuk kejadian & tetangga)');
}

// --- akun
const d1 = (await panggil({ aksi: 'daftar', nama: 'Bas Nyontek', kode: 'K7Q2MX', kelas: 'ti b' })).isi as Record<string, string>;
cek(!!d1.id && !!d1.token && d1.kode === 'K7Q2MX' && d1.nama === 'bas_nyontek' && d1.kelas === 'TI-B' && /^[A-Z0-9]{5}$/.test(d1.kodeTemen), 'daftar: nama & kelas dirapikan, kode pemulihan dari HP dipakai');
const d1b = (await panggil({ aksi: 'daftar', nama: 'kembar', kode: 'K7Q2MX' })).isi as Record<string, string>;
cek(d1b.kode !== 'K7Q2MX' && d1b.kode.length === 6, 'daftar: kode pemulihan bentrok → server bikin kode baru');
cek(!db.pemain.some((p) => JSON.stringify(p).includes(d1.token) || JSON.stringify(p).includes('K7Q2MX')), 'token & kode pemulihan cuma disimpan sebagai hash');
cek((await panggil({ aksi: 'ubah', id: d1.id, token: d1.token, nama: 'anjing123' })).status === 400, 'ubah: nama kasar ditolak');
cek((await panggil({ aksi: 'ubah', id: d1.id, token: 'salah', nama: 'abc' })).status === 401, 'ubah: token salah ditolak');
const pul = await panggil({ aksi: 'pulihkan', kode: 'k7q2mx' });
const tokenBaru = (pul.isi as Record<string, string>).token;
cek(pul.status === 200 && (pul.isi as Record<string, string>).id === d1.id && tokenBaru !== d1.token, 'pulihkan: kode → akun yang sama + token baru');
cek((await panggil({ aksi: 'kirim', id: d1.id, token: d1.token, tanggal: TGL, skill: SKILL, rekaman: [] })).status === 401, 'token lama mati setelah pulihkan');
cek((await panggil({ aksi: 'pulihkan', kode: 'ZZZZZZ' })).status === 404, 'pulihkan: kode ngawur ditolak');

// --- kirim skor
const main1 = mainHarian(TGL, SKILL, 11, true);
const k1 = await panggil({ aksi: 'kirim', id: d1.id, token: tokenBaru, tanggal: TGL, skill: SKILL, rekaman: main1.rekaman, nilai: 100 });
const i1 = k1.isi as Record<string, unknown>;
cek(k1.status === 200 && i1.nilai === Math.round(main1.status.nilai) && i1.peringkat === 1, `kirim: skor dihitung server (${i1.nilai}), "nilai: 100" dari klien diabaikan`);
const k1b = await panggil({ aksi: 'kirim', id: d1.id, token: tokenBaru, tanggal: TGL, skill: SKILL, rekaman: mainHarian(TGL, SKILL, 99, false).rekaman });
cek(k1b.status === 200 && (k1b.isi as Record<string, unknown>).nilai === i1.nilai && !!(k1b.isi as Record<string, unknown>).pesan, 'kirim kedua di hari sama: tetap skor pertama');
const tolak = async (isi: Record<string, unknown>, pesan: string, now = JAM10) => {
  const r = await buatLayanan(db, () => now)({ aksi: 'kirim', id: d1.id, token: tokenBaru, tanggal: TGL, skill: SKILL, rekaman: main1.rekaman, ...isi });
  cek(r.status === 400, `tolak: ${pesan} (${(r.isi as Record<string, string>).pesan})`);
};
await tolak({ tanggal: '2026-12-10' }, 'tanggal kemarin');
await tolak({ tanggal: '2026-12-12' }, 'tanggal besok');
await tolak({ skill: ['pulpen', 'terbang'] }, 'skill palsu');
await tolak({ skill: ['pulpen', 'pulpen'] }, 'skill dobel');
await tolak({ skill: [...SKILL, 'alarm'] }, '7 skill');
await tolak({ rekaman: [{ tick: 10, jenis: 'tahan' }, { tick: 5, jenis: 'lepas' }] }, 'tick mundur');
await tolak({ rekaman: [{ tick: 10, jenis: 'skor', nilai: 100 }] }, 'jenis input palsu');
await tolak({ rekaman: [{ tick: 10, jenis: 'skill', slot: 9 }] }, 'slot skill di luar');
await tolak({ rekaman: Array.from({ length: 5000 }, (_, i) => ({ tick: i, jenis: i % 2 ? 'lepas' : 'tahan' })) }, 'rekaman kepanjangan');
{
  const r = periksaKiriman({ tanggal: '2026-12-10', skill: SKILL, rekaman: mainHarian('2026-12-10', SKILL, 4, true).rekaman }, Date.parse('2026-12-11T00:10:00+07:00'));
  cek(r.ok, 'kiriman ujian kemarin masih diterima 10 menit setelah tengah malam');
}
{
  // makro: tekan-lepas tiap 2 tick sepanjang ujian
  const sim = new Simulasi(konfigHarian(TGL, []));
  let t = false;
  while (!sim.status.selesai) {
    if (sim.status.tick % 2 === 0) { t = !t; sim.masukan({ jenis: t ? 'tahan' : 'lepas' }); }
    sim.langkah();
  }
  const r = periksaKiriman({ tanggal: TGL, skill: [], rekaman: sim.rekaman }, JAM10);
  cek(r.ok && r.ditahan, `makro (30 klik/dtk) → skor ditahan (${r.ok ? r.alasan : ''})`);
}

// --- papan: banyak pemain
const pemainLain: { id: string; token: string; kodeTemen: string; nilai: number }[] = [];
for (let i = 0; i < 14; i++) {
  const d = (await panggil({ aksi: 'daftar', nama: `murid_${i}`, kelas: i % 3 === 0 ? 'TI-B' : 'SI-A' })).isi as Record<string, string>;
  const m = mainHarian(TGL, SKILL, 200 + i, i % 2 === 0);
  const r = (await panggil({ aksi: 'kirim', id: d.id, token: d.token, tanggal: TGL, skill: SKILL, rekaman: m.rekaman })).isi as Record<string, number>;
  pemainLain.push({ id: d.id, token: d.token, kodeTemen: d.kodeTemen, nilai: r.nilai });
}
const semua = (await panggil({ aksi: 'papan', tanggal: TGL, jenis: 'semua', id: d1.id })).isi as { baris: { peringkat: number; nama: string; nilai: number; kamu?: boolean }[]; jumlah: number };
const turun = semua.baris.every((b, i, a) => i === 0 || a[i - 1].nilai >= b.nilai || b.kamu);
cek(semua.jumlah === 15 && semua.baris.length >= 10 && turun && semua.baris.filter((b) => b.kamu).length === 1, `papan semua: 15 peserta, urut nilai, "kamu" muncul sekali (peringkat ${semua.baris.find((b) => b.kamu)?.peringkat})`);
const kelas = (await panggil({ aksi: 'papan', tanggal: TGL, jenis: 'kelas', kelas: 'ti-b', id: d1.id })).isi as { jumlah: number };
cek(kelas.jumlah === 6, `papan kelas TI-B: cuma anggota kelas (${kelas.jumlah})`);
const temen = (await panggil({ aksi: 'papan', tanggal: TGL, jenis: 'temen', id: d1.id, temen: [pemainLain[0].kodeTemen, pemainLain[5].kodeTemen, 'XXXXX'] })).isi as { jumlah: number };
cek(temen.jumlah === 3, `papan temen: kamu + 2 temen (${temen.jumlah})`);

if (gagal) throw new Error(`${gagal} tes server gagal`);
console.log('\nsemua tes server lolos');
