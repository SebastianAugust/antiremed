import Phaser from 'phaser';
import { cariDosen } from '../config/dosen';
import { TIPS_DOSEN } from '../config/teksAkhir';
import { pengaturan } from '../simpan';
import { suara } from '../suara/Suara';
import { gambarLoading } from '../tampil/loading';
import type { DataUjian } from './alur';

/** Loading sebelum ujian (mockup 09): kertas soal dibagi, pensil menggaris, tips dosen ujian berikutnya. */
export class MuatScene extends Phaser.Scene {
  private data_!: DataUjian;

  constructor() {
    super('Muat');
  }

  init(d: DataUjian) {
    this.data_ = d;
  }

  create() {
    const d = this.data_;
    const dosen = cariDosen(d.dosen);
    const tips = d.mode === 'tutorial'
      ? 'tahan SPASI (atau tombol TAHAN di HP) buat nyontek. Lepas pas dosen mau noleh.'
      : TIPS_DOSEN[dosen.id];
    const judul = d.mode === 'tutorial' ? 'Kuis latihan' : d.mode === 'harian' ? 'Ujian Harian' : 'Membagikan soal';
    const l = gambarLoading(this, tips, judul);
    suara.musik(null);
    suara.kertas();
    const lama = pengaturan().kurangiGerak ? 700 : 1500;
    const obj = { p: 0 };
    this.tweens.add({
      targets: obj, p: 1, duration: lama, ease: 'Sine.inOut',
      onUpdate: () => l.atur(obj.p),
      onComplete: () => this.time.delayedCall(250, () => this.scene.start('Kelas', d)),
    });
  }
}
