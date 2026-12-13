import Phaser from 'phaser';
import { FONT } from '../config/tema';
import { rasterSemuaSvg } from '../gambar/aset';
import { simpanan } from '../simpan';
import { gambarLoading } from '../tampil/loading';
import type { DataUjian } from './alur';
import { seedBaru } from './alur';
import { cariDosen } from '../config/dosen';
import { SKILL, SKILL_BAWAAN } from '../config/skill';

/**
 * Muat font & aset (loading mockup 09), lalu:
 * - belum punya nama → Kenalan; belum tutorial → tutorial; selain itu → Menu.
 * Debug: ?langsung=1&dosen=akmal&seed=4 langsung ke kelas; ?layar=Khs dst langsung ke layar itu.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    this.load.text('svg-ikon', 'assets/ikon.svg'); // dirasterisasi bareng SVG lain (gambar/aset.ts)
  }

  async create() {
    // Pastikan font sudah siap sebelum teks Phaser digambar.
    await Promise.all([
      document.fonts.load(`700 32px "${FONT.judul}"`),
      document.fonts.load(`600 32px "${FONT.judul}"`),
      document.fonts.load(`400 16px "${FONT.badan}"`),
      document.fonts.load(`700 16px "${FONT.badan}"`),
      document.fonts.load(`400 32px "${FONT.marker}"`),
    ]);
    const l = gambarLoading(this, 'tiap dosen punya kebiasaan sebelum noleh. Hafalin tandanya!', 'Membagikan soal');
    await rasterSemuaSvg(this, (p) => l.atur(p));

    const q = new URLSearchParams(location.search);
    if (q.get('langsung') === '1') {
      const dosen = cariDosen(q.get('dosen') ?? 'r');
      const semua = q.get('semua') === '1';
      const data: DataUjian = {
        mode: (q.get('mode') as DataUjian['mode']) ?? 'kampanye',
        dosen: dosen.id,
        seed: q.get('seed') ? Number(q.get('seed')) : seedBaru(),
        skill: SKILL_BAWAAN.filter((id) => semua || (SKILL.find((k) => k.id === id)?.buka ?? 9) <= dosen.level),
        tanggal: q.get('tanggal') ?? undefined,
      };
      if (data.mode === 'tutorial') data.skill = ['pulpen', 'polos'];
      this.scene.start('Kelas', data);
      return;
    }
    const layar = q.get('layar');
    if (layar && this.scene.get(layar)) {
      this.scene.start(layar);
      return;
    }
    const s = simpanan();
    if (!s.akun.nama) this.scene.start('Kenalan');
    else if (!s.tutorial) this.scene.start('Muat', tutorialBaru());
    else this.scene.start('Menu');
  }
}

export function tutorialBaru(): DataUjian {
  return { mode: 'tutorial', dosen: 'r', seed: 7, skill: ['pulpen', 'polos'] };
}
