import Phaser from 'phaser';
import { FONT, WARNA } from '../config/tema';
import { namaAcak, rapikanNama, simpanan, ubah } from '../simpan';
import { Miring } from '../tampil/miring';
import { kotakKetik, latarBuku, pindah, teks, tombolLonjong } from '../tampil/ui';
import { tutorialBaru } from './BootScene';

/**
 * Kenalan: isi nama panggilan (dipakai di kertas hasil, KHS, dan peringkat). Muncul sekali di awal,
 * bisa diganti di Pengaturan → Akun. Nama disaring dari kata kasar (simpan.ts rapikanNama).
 */
export class KenalanScene extends Phaser.Scene {
  constructor() {
    super('Kenalan');
  }

  create() {
    latarBuku(this);
    this.add.image(640, 112, 'ikon').setDisplaySize(96, 96);
    const m = new Miring(this, 380, 190, 520, 330, -1);
    m.kartu();
    m.selotip(205, -14, 110, 30);
    m.teks(36, 28, 'Kenalan dulu', 46);
    m.teks(38, 90, 'Nama panggilan kamu? Ini yang ditulis di kertas ujian & papan peringkat.', 16, WARNA.sub, FONT.badan, false, 450);
    m.teks(38, 232, 'huruf kecil, angka, titik, garis bawah. 3–16 huruf.', 14, WARNA.sub, FONT.badan, false);
    m.jadi();
    const p = m.titik(40, 160);
    const info = teks(this, 420, 470, '', 17, WARNA.merah, FONT.badan, false);
    const el = kotakKetik(this, p.x, p.y, 330, 50, namaAcak(), {
      huruf: 32,
      saatEnter: () => oke(),
      saatUbah: () => info.setText(''),
    });
    const oke = () => {
      const n = rapikanNama(el.value);
      if (!n) {
        info.setText('nama itu nggak bisa dipakai, coba yang lain ya');
        return;
      }
      ubah((s) => {
        s.akun.nama = n;
      });
      pindah(this, simpanan().tutorial ? 'Menu' : 'Muat', simpanan().tutorial ? undefined : tutorialBaru());
    };
    const pa = m.titik(440, 185);
    tombolLonjong(this, pa.x, pa.y, 92, 42, 'acak', 'garis', () => {
      el.value = namaAcak();
      info.setText('');
    });
    const pb = m.titik(400, 280);
    tombolLonjong(this, pb.x, pb.y, 150, 50, 'oke →', 'stabilo', oke);
    this.time.delayedCall(50, () => el.focus());
  }
}
