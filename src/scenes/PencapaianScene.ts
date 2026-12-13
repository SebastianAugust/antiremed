import Phaser from 'phaser';
import { PENCAPAIAN } from '../config/pencapaian';
import { FONT, WARNA, hex } from '../config/tema';
import { simpanan } from '../simpan';
import { putusPutus } from '../tampil/coret';
import { judulHalaman, latarBuku, pindah, tautan, teks } from '../tampil/ui';
import { progresPencapaian } from './akhir';

/** Pencapaian (mockup 15): 12 stiker "ditempel di sampul buku", sebagian dengan progres. */
export class PencapaianScene extends Phaser.Scene {
  constructor() {
    super('Pencapaian');
  }

  create() {
    latarBuku(this);
    const dapat = new Set(simpanan().pencapaian);
    judulHalaman(this, 'Pencapaian', `${dapat.size} dari ${PENCAPAIAN.length} udah kebuka · ditempel kayak stiker di sampul buku`);
    PENCAPAIAN.forEach((p, i) => {
      const x = 184 + (i % 6) * 195;
      const y = 146 + Math.floor(i / 6) * 246;
      const ok = dapat.has(p.id);
      const prog = p.target ? progresPencapaian(p.id) : 0;
      const g = this.add.graphics();
      if (ok) {
        g.fillStyle(0x000000, 0.08).fillCircle(x + 3, y + 4, 52);
        g.lineStyle(2.4, hex(WARNA.tinta)).strokeCircle(x, y, 52);
        g.fillStyle(hex(WARNA.stabilo)).fillCircle(x, y, 45);
        g.lineStyle(3.4, hex(WARNA.tinta)).strokeCircle(x, y, 45);
      } else {
        g.fillStyle(0xf1f3fa).fillCircle(x, y, 45);
        g.lineStyle(3, hex(p.target && prog > 0 ? '#9AA3C4' : '#B7BCCF'));
        const titik = Array.from({ length: 41 }, (_, k) => ({ x: x + Math.cos((k / 40) * Math.PI * 2) * 45, y: y + Math.sin((k / 40) * Math.PI * 2) * 45 }));
        putusPutus(g, titik, 7, 6, false);
      }
      const ikon = ok || (p.target && prog > 0) ? p.ikon : '?';
      const u = ikon.length >= 3 ? 30 : 40;
      teks(this, x, y, ikon, u, ok ? WARNA.merah : '#9AA3C4', FONT.marker, false).setOrigin(0.5);
      teks(this, x, y + 68, p.nama, 23, ok ? WARNA.tinta : '#9AA3C4', FONT.judul, true).setOrigin(0.5, 0);
      const ket = teks(this, x, y + 98, p.ket, 13, ok ? WARNA.tinta : '#9AA3C4', FONT.badan, false, 160).setOrigin(0.5, 0).setAlign('center');
      if (p.target && !ok) {
        const v = Math.min(1, prog / p.target);
        const bg = this.add.graphics();
        // di bawah deskripsi, yang bisa jadi dua baris (apalagi dengan teks besar)
        const yb = Math.max(y + 136, ket.y + ket.height + 4);
        bg.fillStyle(0xffffff).fillRoundedRect(x - 56, yb, 112, 12, 3);
        bg.fillStyle(hex(WARNA.tinta)).fillRoundedRect(x - 56, yb, Math.max(4, 112 * v), 12, 3);
        bg.lineStyle(2, hex(WARNA.tinta)).strokeRoundedRect(x - 56, yb, 112, 12, 3);
        teks(this, x, yb + 18, `${Math.min(prog, p.target)}/${p.target}`, 13, WARNA.tinta, FONT.badan, false).setOrigin(0.5, 0);
      }
    });
    tautan(this, 100, 680, '← kembali', () => pindah(this, 'Menu'));
    this.input.keyboard!.on('keydown-ESC', () => pindah(this, 'Menu'));
  }
}
