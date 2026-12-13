/**
 * Pemeriksa kiriman Ujian Harian (GDD §8, anti curang). MURNI: dipakai Edge Function & tes.
 *
 * Klien TIDAK mengirim skor. Klien mengirim tanggal + skill yang dibawa + rekaman input (tick tekan/lepas/skill).
 * Di sini rekaman itu dicek bentuknya, lalu simulasinya diputar ulang dengan kelas hari itu → skor dihitung server.
 */
import { SKILL } from '../config/skill.ts';
import { HARI_PERTAMA, konfigHarian, tanggalWIB } from './harian.ts';
import { putarUlang } from './sim.ts';
import type { Hasil, Masukan } from './sim.ts';
import { TICK_HZ } from './angka.ts';

/** Batas aman (ujian 90 dtk; toilet menghentikan jam, jadi beri ruang). */
export const BATAS = {
  /** Maksimal input per kiriman. */
  input: 4000,
  /** Tick terakhir yang masuk akal (10 menit). */
  tick: TICK_HZ * 60 * 10,
  /** Kiriman telat setelah ganti hari masih diterima (menit). */
  telatMenit: 15,
  /** Input tahan/lepas lebih dari ini per detik rata-rata = kemungkinan bot/makro. */
  inputPerDetik: 12,
};

export interface Kiriman {
  tanggal: unknown;
  skill: unknown;
  rekaman: unknown;
}

export type HasilPeriksa =
  | { ok: false; pesan: string }
  | {
      ok: true;
      tanggal: string;
      skill: string[];
      rekaman: Masukan[];
      nilai: number;
      curigaMaks: number;
      hasil: Hasil;
      skillDipakai: number;
      detikNyontek: number;
      /** Skor janggal → disimpan tapi tidak tampil di papan sampai dicek. */
      ditahan: boolean;
      alasan: string | null;
    };

const ID_SKILL = new Set(SKILL.map((s) => s.id));
const gagal = (pesan: string): HasilPeriksa => ({ ok: false, pesan });

/** Tanggal yang boleh dikirim sekarang: hari ini (WIB), atau kemarin kalau baru lewat tengah malam. */
export function tanggalBoleh(sekarangMs: number): string[] {
  const t = [tanggalWIB(sekarangMs)];
  const tadi = tanggalWIB(sekarangMs - BATAS.telatMenit * 60_000);
  if (tadi !== t[0]) t.push(tadi);
  return t;
}

export function periksaKiriman(k: Kiriman, sekarangMs: number): HasilPeriksa {
  // --- tanggal
  if (typeof k.tanggal !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(k.tanggal)) return gagal('tanggal tidak valid');
  const tanggal = k.tanggal;
  if (tanggal < HARI_PERTAMA) return gagal('Ujian Harian belum dimulai di tanggal itu');
  if (!tanggalBoleh(sekarangMs).includes(tanggal)) return gagal('ujian harian tanggal itu sudah tutup');

  // --- skill: maks 6, unik, semua dikenal
  if (!Array.isArray(k.skill) || k.skill.length > 6) return gagal('daftar skill tidak valid');
  const skill = k.skill as unknown[];
  if (!skill.every((s): s is string => typeof s === 'string' && ID_SKILL.has(s))) return gagal('ada skill yang tidak dikenal');
  if (new Set(skill).size !== skill.length) return gagal('skill dobel');

  // --- rekaman
  if (!Array.isArray(k.rekaman) || k.rekaman.length > BATAS.input) return gagal('rekaman tidak valid');
  const rekaman: Masukan[] = [];
  let tickLalu = 0;
  for (const m of k.rekaman as unknown[]) {
    if (!m || typeof m !== 'object') return gagal('rekaman rusak');
    const { tick, jenis, slot } = m as { tick?: unknown; jenis?: unknown; slot?: unknown };
    if (typeof tick !== 'number' || !Number.isInteger(tick) || tick < 0 || tick > BATAS.tick || tick < tickLalu) return gagal('rekaman rusak (tick)');
    tickLalu = tick;
    if (jenis === 'tahan' || jenis === 'lepas') rekaman.push({ tick, jenis });
    else if (jenis === 'skill') {
      if (typeof slot !== 'number' || !Number.isInteger(slot) || slot < 0 || slot >= skill.length) return gagal('rekaman rusak (slot skill)');
      rekaman.push({ tick, jenis, slot });
    } else return gagal('rekaman rusak (jenis)');
  }

  // --- putar ulang
  const st = putarUlang(konfigHarian(tanggal, skill), rekaman, BATAS.tick);
  if (!st.selesai) return gagal('rekaman tidak sampai ujian selesai');
  const nilai = Math.round(st.nilai);
  const curigaMaks = Math.round(st.curigaMaks);

  // --- janggal? (disimpan tapi ditahan)
  let alasan: string | null = null;
  const tombol = rekaman.filter((m) => m.jenis !== 'skill').length;
  const detik = Math.max(1, st.tick / TICK_HZ);
  if (tombol / detik > BATAS.inputPerDetik) alasan = 'tombol terlalu cepat (makro?)';
  else if (nilai >= 90 && curigaMaks < 10) alasan = 'nilai tinggi tanpa curiga sama sekali';

  return {
    ok: true, tanggal, skill: skill as string[], rekaman, nilai, curigaMaks, hasil: st.selesai,
    skillDipakai: st.skill.filter((s) => s.dipakai > 0).length,
    detikNyontek: Math.round(st.statistik.detikNyontek),
    ditahan: alasan !== null, alasan,
  };
}
