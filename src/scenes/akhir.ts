/** Data yang dibawa dari KelasScene ke layar ketahuan / hasil, plus pencatatan progres & pencapaian. */
import { DOSEN } from '../config/dosen';
import type { IdDosen } from '../config/dosen';
import { PENCAPAIAN } from '../config/pencapaian';
import { SKILL } from '../config/skill';
import type { Hasil, StatusSim, Statistik } from '../sim';
import { hurufNilai } from '../sim';
import { buatHarian, tanggalSebelum } from '../sim/harian';
import { catatLevel, simpanan, ubah } from '../simpan';
import type { Simpanan } from '../simpan';
import { seedBaru } from './alur';
import type { DataUjian } from './alur';

export interface DataAkhir {
  ujian: DataUjian;
  dosen: IdDosen;
  skill: string[];
  hasil: Hasil;
  nilai: number;
  curigaMaks: number;
  statistik: Statistik;
  /** Skill yang dipakai: [nama, label pendek, berapa kali], urut paling sering. */
  dipakai: [string, string, number][];
  /** Diisi catatHasil(). */
  levelBaru?: boolean;
  pencapaianBaru?: string[];
  /** Ujian Harian resmi: rekaman input buat dikirim ke server. */
  rekaman?: unknown[];
}

const BINTANG = { A: 3, B: 2, C: 1, E: 0 } as const;

export function bintangDari(d: { hasil: Hasil; nilai: number }): number {
  return d.hasil === 'lulus' ? BINTANG[hurufNilai(d.nilai)] : 0;
}

export function rangkum(st: StatusSim, ujian: DataUjian): DataAkhir {
  const dipakai = st.skill
    .filter((k) => k.dipakai > 0)
    .map((k): [string, string, number] => {
      const sk = SKILL.find((s) => s.id === k.id);
      return [sk?.nama.toLowerCase() ?? k.id, sk?.label ?? k.id, k.dipakai];
    })
    .sort((a, b) => b[2] - a[2]);
  return {
    ujian, dosen: ujian.dosen, skill: ujian.skill, hasil: st.selesai ?? 'remed', nilai: Math.round(st.nilai), curigaMaks: Math.round(st.curigaMaks),
    statistik: { ...st.statistik }, dipakai,
  };
}

/** Info tambahan dari tampilan (yang tidak dihitung simulasi). */
export interface InfoTambahan {
  /** Nyontek nonstop selama satu periode Bu Helen main HP. */
  nyontekSelamaHp: boolean;
}

/** Streak harian yang masih berlaku hari ini (putus kalau kemarin tidak main). */
export function streakAktif(s: Simpanan, hariIni: string): number {
  const t = s.hitung.harianTerakhir;
  return t === hariIni || t === tanggalSebelum(hariIni) ? s.hitung.streak : 0;
}

/**
 * Catat hasil ke simpanan: progres kampanye, hasil harian + streak, hitungan, pencapaian.
 * Mengisi d.levelBaru & d.pencapaianBaru.
 */
export function catatHasil(d: DataAkhir, st: StatusSim, info: InfoTambahan) {
  const u = d.ujian;
  const nb = bintangDari(d);
  if (u.mode === 'kampanye') d.levelBaru = catatLevel(u.dosen, d.nilai, nb);
  if (u.mode === 'tutorial') {
    ubah((s) => {
      s.tutorial = true;
    });
  }
  const sebelum = new Set(simpanan().pencapaian);
  ubah((s) => {
    const h = s.hitung;
    if (d.hasil === 'ketahuan' && u.mode !== 'tutorial') h.ketahuan += 1;
    h.kode += st.skill.filter((k) => k.id === 'kode').reduce((n, k) => n + k.dipakai, 0);
    const pakaiToilet = st.skill.some((k) => k.id === 'toilet' && k.dipakai > 0);
    const idUjian = u.mode === 'harian' ? `harian-${u.tanggal}` : `${u.mode}-${u.dosen}-${u.seed}`;
    if (pakaiToilet && !h.toilet.includes(idUjian)) h.toilet = [...h.toilet, idUjian].slice(-30);

    if (u.mode === 'harian' && u.tanggal) {
      const lama = s.harian[u.tanggal];
      const resmi = !lama;
      if (resmi) {
        s.harian[u.tanggal] = {
          nilai: d.nilai, bintang: nb, curigaMaks: d.curigaMaks,
          skill: d.dipakai.reduce((n, x) => n + x[2], 0), resmi: true, terkirim: false,
        };
        h.harianMain += 1;
        h.harianJumlahNilai += d.nilai;
        if (h.harianTerakhir === tanggalSebelum(u.tanggal)) h.streak += 1;
        else if (h.harianTerakhir !== u.tanggal) h.streak = 1;
        h.harianTerakhir = u.tanggal;
        h.streakTerbaik = Math.max(h.streakTerbaik, h.streak);
      }
      u.resmi = resmi;
    }

    // ---- pencapaian
    const dapat = (id: string) => {
      if (!s.pencapaian.includes(id)) s.pencapaian.push(id);
    };
    const lulus = d.hasil === 'lulus' && u.mode !== 'tutorial';
    const huruf = hurufNilai(d.nilai);
    if (lulus && d.dipakai.length === 0) dapat('tembok');
    if (lulus && st.curigaMaks >= 95) dapat('nyaris');
    if (lulus && huruf === 'A' && u.dosen === 'akmal' && u.mode === 'kampanye') dapat('elang');
    if (DOSEN.every((x) => (s.level[x.id]?.bintang ?? 0) >= 3)) dapat('sejati');
    if (h.streakTerbaik >= 7) dapat('rajin');
    if (h.kode >= 20) dapat('kompak');
    if (h.toilet.length >= 10) dapat('toilet');
    if (st.statistik.comboMaks >= 5 && u.mode !== 'tutorial') dapat('combo');
    if (info.nyontekSelamaHp && u.dosen === 'helen' && u.mode !== 'tutorial') dapat('hp');
    if (lulus && huruf === 'A' && u.mode === 'harian' && u.tanggal && buatHarian(u.tanggal).kejadian.jenis === 'matiLampu') dapat('lampu');
    if (h.ketahuan >= 10) dapat('remed');
  });
  d.pencapaianBaru = simpanan().pencapaian.filter((id) => !sebelum.has(id));
}

/** Progres pencapaian berhitung (buat layar pencapaian). */
export function progresPencapaian(id: string): number {
  const s = simpanan();
  switch (id) {
    case 'rajin': return Math.max(s.hitung.streak, s.hitung.streakTerbaik);
    case 'kompak': return s.hitung.kode;
    case 'toilet': return s.hitung.toilet.length;
    case 'remed': return s.hitung.ketahuan;
    default: return 0;
  }
}

export const namaPencapaian = (id: string) => PENCAPAIAN.find((p) => p.id === id)?.nama ?? id;

/** Main lagi: kampanye/tutorial = seed baru; harian = soal sama (latihan). */
export function dataUlang(d: DataAkhir): DataUjian {
  const u = d.ujian;
  return { ...u, seed: u.mode === 'harian' ? u.seed : seedBaru(), resmi: false };
}

export const formatDetik = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
