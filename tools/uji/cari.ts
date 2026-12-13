// Cari detik menarik buat screenshot. node tools/uji/cari.ts <dosen> <seed>
import { DOSEN } from '../../src/config/dosen.ts';
import { Simulasi } from '../../src/sim/sim.ts';
const argv = (globalThis as unknown as { process: { argv: string[] } }).process.argv;
const [id, seed] = [argv[2], +argv[3]];
const sim = new Simulasi({ seed, dosen: DOSEN.find((d) => d.id === id)! });
const pernah = new Set<string>();
const p = sim.pemain;
while (!sim.status.selesai && sim.status.tick < 60 * 90) {
  const ev = sim.langkah();
  const d = sim.status.dosen;
  const tanda: string[] = [];
  if (d.mode === 'berhenti' && d.target >= 0) tanda.push('lihat');
  if (d.mode === 'berhenti' && d.target === 0 + p.id) tanda.push('lihatKamu');
  if (d.mode === 'mainHp') tanda.push('hp');
  if (d.y > p.y + 4 && d.mode === 'jalan') tanda.push('belakang');
  if (d.mode === 'jalan' && Math.sin(d.hadap) < -0.5) tanda.push('punggung');
  for (const e of ev) if (e.jenis === 'ciduk' || e.jenis === 'keluar') tanda.push(e.jenis);
  for (const t of tanda) if (!pernah.has(t)) { pernah.add(t); console.log(t, (sim.status.tick / 60).toFixed(2), d.x.toFixed(0), d.y.toFixed(0)); }
}
