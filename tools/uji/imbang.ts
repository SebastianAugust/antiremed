/**
 * Studi balancing pakai bot: `node tools/uji/imbang.ts [jumlahSeed]`.
 * Tiga gaya main (reaksi manusia ditiru dengan "telat" beberapa tick):
 *   ngawur  — tahan/lepas acak, tidak memperhatikan dosen
 *   biasa   — lepas kalau lihat tanda / sorot hampir kena, reaksi 0,35 dtk, tanpa skill
 *   jago    — lebih waspada (margin sorot lebih lebar, jaga curiga), reaksi 0,2 dtk, pakai skill
 * Keluaran: % lulus, % ketahuan, % nilai A, rata-rata nilai per dosen (+ Ujian Harian 30 hari).
 */
import { DOSEN } from '../../src/config/dosen.ts';
import { SKILL_BAWAAN } from '../../src/config/skill.ts';
import { Simulasi, buatRng, jarak, jarakKeSegitiga, konfigHarian, segitigaSorot, TARGET, tanggalSebelum } from '../../src/sim/index.ts';
import { ANGKA } from '../../src/sim/index.ts';
import type { KonfigSim, StatusSim } from '../../src/sim/index.ts';

// coba-coba angka tanpa edit file: IMBANG='nilaiDasar=1.2;comboTiapDetik=10;pengaliCombo=[1,1.2,1.5,1.8,2,3]'
const env = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env;
for (const kv of (env.IMBANG ?? '').split(';').filter(Boolean)) {
  const [k, v] = kv.split('=');
  (ANGKA as unknown as Record<string, unknown>)[k.trim()] = JSON.parse(v);
}

type Gaya = 'ngawur' | 'biasa' | 'jago';
/** biasa: lihat bar curiga juga (lepas di atas 85). jago: reaksi lebih cepat, margin lebih lebar, pakai skill. */
const ATUR: Record<Exclude<Gaya, 'ngawur'>, { telat: number; margin: number; curigaAman: number; dekat: number; skill: boolean }> = {
  biasa: { telat: 21, margin: 16, curigaAman: 85, dekat: 28, skill: false },
  jago: { telat: 10, margin: 20, curigaAman: 80, dekat: 36, skill: true },
};

export function mainBot(konfig: KonfigSim, gaya: Gaya, seedBot: number): StatusSim {
  const sim = new Simulasi({ ...konfig, skill: konfig.skill ?? SKILL_BAWAAN });
  const bot = buatRng(seedBot);
  const p = sim.pemain;
  const lalu: boolean[] = [];
  let tahan = false;
  let jeda = 0;
  let dtkA: number | null = null;
  const slot = (id: string) => sim.status.skill.findIndex((k) => k.id === id);
  const pakai = (id: string) => {
    const i = slot(id);
    if (i >= 0 && !sim.status.skill[i].habis && sim.status.skill[i].sisa <= 0) sim.masukan({ jenis: 'skill', slot: i });
  };
  while (!sim.status.selesai) {
    const s = sim.status;
    let mau: boolean;
    if (gaya === 'ngawur') {
      jeda--;
      mau = jeda > 0 ? tahan : bot.next() < 0.7;
      if (jeda <= 0) jeda = bot.int(10, 90);
    } else {
      const a = ATUR[gaya];
      const d = s.dosen;
      const dekatSorot = d.sorot.aktif && jarakKeSegitiga(p, segitigaSorot(d.sorot)) < a.margin;
      // biasa: tidak berani nyontek selama dosen ngelirik; dua-duanya lepas kalau dosen jalan mendekat
      const lirik = gaya === 'biasa' && d.fase === 'lirik';
      const mendekat = (d.mode === 'jalan' || d.mode === 'berhenti') && jarak(d, p) < a.dekat;
      const bahaya = d.fase === 'tanda' || d.mode === 'mauJalan' || dekatSorot || lirik || mendekat || s.curiga > a.curigaAman;
      lalu.push(bahaya);
      const lihat = lalu.length > a.telat ? lalu[lalu.length - 1 - a.telat] : false;
      mau = !lihat;
      if (a.skill) {
        const dekat = jarak(d, p) < 60;
        if (s.curiga > 55) pakai('polos');
        if (dekat && d.mode === 'jalan') pakai(bot.next() < 0.5 ? 'pulpen' : 'nanya');
        if (s.waktuUjian > 35 && !bahaya) pakai('chat');
        if (s.waktuUjian > 55 && s.dosen.mode === 'jalan') pakai('toilet');
        if (!bahaya && s.combo >= 2) pakai('kode');
      }
    }
    if (mau !== tahan) {
      sim.masukan({ jenis: mau ? 'tahan' : 'lepas' });
      tahan = mau;
    }
    sim.langkah();
    if (sim.status.nilai >= TARGET.A && dtkA === null) dtkA = Math.round(sim.status.waktuUjian);
  }
  return Object.assign(sim.status, { dtkA: dtkA ?? 90 });
}

interface Ringkas { lulus: number; ketahuan: number; a: number; rata: number; dtkA: number }
function ringkas(xs: StatusSim[]): Ringkas {
  const n = xs.length;
  const pct = (f: (s: StatusSim) => boolean) => Math.round((100 * xs.filter(f).length) / n);
  return {
    lulus: pct((s) => s.selesai === 'lulus'),
    ketahuan: pct((s) => s.selesai === 'ketahuan'),
    a: pct((s) => s.selesai === 'lulus' && s.nilai >= TARGET.A),
    rata: Math.round(xs.reduce((t, s) => t + (s.selesai === 'ketahuan' ? 0 : s.nilai), 0) / n),
    dtkA: Math.round(xs.reduce((t, s) => t + ((s as StatusSim & { dtkA?: number }).dtkA ?? 90), 0) / n),
  };
}
const fmt = (r: Ringkas) => `lulus ${String(r.lulus).padStart(3)}% · ketahuan ${String(r.ketahuan).padStart(3)}% · A ${String(r.a).padStart(3)}% · rata ${String(r.rata).padStart(3)} · A di dtk ${r.dtkA}`;

const argv = (globalThis as unknown as { process: { argv: string[] } }).process.argv;
if (argv[1]?.endsWith('imbang.ts')) {
  const N = Number(argv[2] ?? 60);
  for (const d of DOSEN) {
    console.log(`\n${d.nama} (Lv ${d.level})`);
    for (const g of ['ngawur', 'biasa', 'jago'] as Gaya[]) {
      const xs = Array.from({ length: N }, (_, i) => mainBot({ seed: 1000 + i, dosen: d }, g, 77 + i));
      console.log(`  ${g.padEnd(7)} ${fmt(ringkas(xs))}`);
    }
  }
  console.log('\nUjian Harian (30 hari terakhir)');
  const hari = Array.from({ length: 30 }, (_, i) => tanggalSebelum('2026-12-31', i));
  for (const g of ['ngawur', 'biasa', 'jago'] as Gaya[]) {
    const xs = hari.map((t, i) => mainBot(konfigHarian(t, SKILL_BAWAAN), g, 5 + i));
    console.log(`  ${g.padEnd(7)} ${fmt(ringkas(xs))}`);
  }
}
