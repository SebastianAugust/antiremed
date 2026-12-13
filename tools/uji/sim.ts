/**
 * Tes simulasi tanpa render: `npm run uji:sim` (Node >= 23, type stripping bawaan).
 * 1) Determinisme: jalan langsung vs putar ulang rekaman → sidik jari harus sama persis.
 * 2) Seed beda → hasil beda (RNG benar-benar dipakai).
 * 3) Semua dosen bisa jalan sampai selesai tanpa error / NaN.
 */
import { DOSEN } from '../../src/config/dosen.ts';
import { Simulasi, putarUlang, sidik, buatRng, TICK_HZ } from '../../src/sim/index.ts';
import type { Masukan, StatusSim } from '../../src/sim/index.ts';

let gagal = 0;
const cek = (ok: boolean, pesan: string) => {
  console.log(`${ok ? 'OK  ' : 'GAGAL'} ${pesan}`);
  if (!ok) gagal++;
};

/** Pemain bot: tahan/lepas acak (pakai RNG sendiri), hindari sorot kalau "pinter". */
function main(seed: number, idDosen: string, pinter: boolean) {
  const dosen = DOSEN.find((d) => d.id === idDosen)!;
  const sim = new Simulasi({ seed, dosen });
  const bot = buatRng(seed ^ 0x5eed);
  let tahan = false;
  let jeda = 0;
  let maksPanik = 0;
  let nan = false;
  let combo = 0;
  while (!sim.status.selesai) {
    const s = sim.status;
    jeda--;
    const bahaya = pinter && (s.dosen.sorot.aktif || s.dosen.fase === 'tanda' || s.dosen.mode === 'mauJalan');
    const mau: boolean = bahaya ? false : jeda > 0 ? tahan : bot.next() < 0.7;
    if (jeda <= 0) jeda = bot.int(10, 90);
    if (bot.next() < 0.004) sim.masukan({ jenis: 'skill', slot: bot.int(0, 5) });
    if (mau !== tahan) {
      sim.masukan({ jenis: mau ? 'tahan' : 'lepas' });
      tahan = mau;
    }
    for (const e of sim.langkah()) if (e.jenis === 'combo') combo = Math.max(combo, e.level);
    maksPanik = Math.max(maksPanik, s.panik);
    if ([s.nilai, s.curiga, s.panik, s.dosen.x, s.dosen.y].some(Number.isNaN)) nan = true;
  }
  return { sim, maksPanik, nan, combo };
}

for (const d of DOSEN) {
  for (const pinter of [false, true]) {
    const { sim, nan, maksPanik, combo } = main(1234, d.id, pinter);
    const s: StatusSim = sim.status;
    const ulang = putarUlang({ seed: 1234, dosen: d }, sim.rekaman as Masukan[]);
    cek(sidik(ulang) === sidik(s), `${d.nama.padEnd(9)} ${pinter ? 'pinter' : 'ngawur'}: replay sama (${s.selesai}, nilai ${s.nilai.toFixed(1)}, curiga maks ${s.curigaMaks.toFixed(0)}, panik maks ${maksPanik.toFixed(0)}, combo maks ${combo}, ${(s.tick / TICK_HZ).toFixed(1)} dtk, ${sim.rekaman.length} input)`);
    cek(!nan, `${d.nama}: tidak ada NaN`);
  }
}

// seed beda → jadwal lirik Pak R beda
const a = main(1, 'r', true).sim.status;
const b = main(2, 'r', true).sim.status;
cek(sidik(a) !== sidik(b), 'seed beda menghasilkan jalannya ujian beda');

// dosen berjalan benar-benar pindah tempat
{
  const sim = new Simulasi({ seed: 7, dosen: DOSEN.find((d) => d.id === 'dwi')! });
  let jauh = 0;
  for (let i = 0; i < 60 * 40; i++) {
    sim.langkah();
    jauh = Math.max(jauh, sim.status.dosen.y);
  }
  cek(jauh > 150, `Bu Dwi sampai ke belakang kelas (y maks ${jauh.toFixed(0)})`);
}

// ---- Tahap 2: perilaku khas & skill
const semua = ['pulpen', 'polos', 'toilet', 'kode', 'nanya', 'chat', 'buang', 'napas', 'alarm'];
const dsn = (id: string) => DOSEN.find((d) => d.id === id)!;
function jalanKosong(id: string, seed: number, detik: number, tiap?: (sim: Simulasi) => void) {
  const sim = new Simulasi({ seed, dosen: dsn(id), skill: semua.slice(0, 6) });
  const ev: string[] = [];
  for (let i = 0; i < 60 * detik && !sim.status.selesai; i++) {
    for (const e of sim.langkah()) ev.push(e.jenis === 'keluar' ? `keluar-${e.sebab}` : e.jenis);
    tiap?.(sim);
  }
  return { sim, ev };
}
{
  let ciduk = 0, hp = 0, keluar = 0, diLuarLorong = 0;
  for (let seed = 1; seed <= 8; seed++) {
    for (const id of ['anit', 'akmal']) {
      const { ev } = jalanKosong(id, seed, 90, (sim) => {
        const d = sim.status.dosen;
        if (id === 'anit' && d.mode === 'jalan' && d.y > 60 && d.y < 180 && ![11, 84, 156, 229].some((x) => Math.abs(x - d.x) < 0.01)) diLuarLorong++;
      });
      ciduk += ev.filter((e) => e === 'ciduk').length;
      keluar += ev.filter((e) => e === 'keluar-selesai').length;
    }
    hp += jalanKosong('helen', seed, 90).ev.filter((e) => e === 'mainHp').length;
  }
  cek(ciduk > 0, `Bu Anit/Pak Akmal nyiduk murid (${ciduk}× di 16 ujian)`);
  cek(keluar > 0, `murid selesai & keluar sendiri (${keluar} murid di 16 ujian)`);
  cek(hp > 0, `Bu Helen berhenti main HP (${hp}× di 8 ujian)`);
  cek(diLuarLorong === 0, 'Bu Anit tidak pernah jalan menembus meja');
}
{
  // toilet: jam ujian berhenti 5 dtk, nilai naik tanpa nyontek
  const sim = new Simulasi({ seed: 3, dosen: dsn('r'), skill: ['toilet'] });
  for (let i = 0; i < 60; i++) sim.langkah();
  sim.masukan({ jenis: 'skill', slot: 0 });
  const w0 = sim.status.waktuUjian;
  for (let i = 0; i < 60 * 5; i++) sim.langkah();
  cek(Math.abs(sim.status.waktuUjian - w0) < 0.05 && sim.status.nilai > 7, `toilet: jam berhenti (${(sim.status.waktuUjian - w0).toFixed(2)} dtk), nilai +${sim.status.nilai.toFixed(1)}`);
  sim.masukan({ jenis: 'skill', slot: 0 });
  sim.langkah();
  cek(sim.status.skill[0].habis && sim.status.skill[0].dipakai === 1, 'toilet cuma bisa sekali');
}
{
  // buang barang bukti: curiga beku 5 dtk, lalu ketahuan pun aman sekali
  const sim = new Simulasi({ seed: 3, dosen: dsn('r'), skill: ['buang', 'polos'] });
  sim.masukan({ jenis: 'skill', slot: 0 });
  sim.masukan({ jenis: 'tahan' });
  sim.langkah();
  sim.status.curiga = 99.99;
  for (let i = 0; i < 60 * 4; i++) sim.langkah();
  cek(Math.abs(sim.status.curiga - 99.99) < 1e-9, 'buang bukti: curiga beku');
  let selamat = false;
  for (let i = 0; i < 60 * 2; i++) for (const e of sim.langkah()) if (e.jenis === 'perisai') selamat = true;
  cek(selamat && sim.status.selesai === null && sim.status.curiga < 65, `perisai menyelamatkan sekali (curiga jadi ${sim.status.curiga.toFixed(0)})`);
  sim.masukan({ jenis: 'skill', slot: 1 });
  sim.langkah();
  cek(sim.status.curiga < 25 && sim.status.skill[1].sisa > 24, 'muka polos: curiga −40 + cooldown 25 dtk');
}
{
  // pulpen: selama 4 dtk dosen noleh, kamu tidak bisa kena sorot
  const sim = new Simulasi({ seed: 5, dosen: dsn('akmal'), skill: ['pulpen'] });
  sim.masukan({ jenis: 'tahan' });
  sim.masukan({ jenis: 'skill', slot: 0 });
  let kena = 0;
  for (let i = 0; i < 60 * 4 - 2; i++) { sim.langkah(); if (sim.status.kena) kena++; }
  cek(kena === 0 && sim.status.dosen.mode === 'noleh', 'pulpen: dosen noleh, kamu aman 4 dtk');
}

if (gagal) throw new Error(`${gagal} tes gagal`);
console.log('\nsemua tes simulasi lolos');
