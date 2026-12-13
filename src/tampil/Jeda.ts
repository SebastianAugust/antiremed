/**
 * Jeda (mockup 09 kanan): kelas DITUTUP kertas bergaris miring biar jeda tidak bisa dipakai buat ngintip,
 * kartu "Ujian dijeda" + sisa waktu + tombol. Lanjut = hitung mundur 3-2-1.
 */
import Phaser from 'phaser';
import { FONT, WARNA, hex } from '../config/tema';
import { pengaturan } from '../simpan';
import { suara } from '../suara/Suara';
import { Miring } from './miring';
import { teks, tombolLonjong } from './ui';

const KELAS = { x: 84, y: 20, w: 820, h: 682 };
const D = 5000;

export class PanelJeda {
  private readonly s: Phaser.Scene;
  private readonly wadah: Phaser.GameObjects.Container;
  private readonly sisa: Phaser.GameObjects.Text;
  private readonly hitung: Phaser.GameObjects.Text;
  private readonly tutup: Phaser.GameObjects.Graphics;
  terbuka = false;
  /** Sedang hitung mundur 3-2-1. */
  mundur = false;

  constructor(s: Phaser.Scene, aksi: { lanjut: () => void; ulang: () => void; pengaturan: () => void; menu: () => void }) {
    this.s = s;
    const g = s.add.graphics();
    g.fillStyle(0xf3f6fd).fillRoundedRect(KELAS.x, KELAS.y, KELAS.w, KELAS.h, 12);
    g.lineStyle(10, hex('#DCE6F7'));
    for (let x = KELAS.x - KELAS.h; x < KELAS.x + KELAS.w; x += 30) {
      // garis miring dipotong di dalam kotak kelas
      const x0 = Math.max(KELAS.x, x);
      const y0 = KELAS.y + KELAS.h - (x0 - x);
      const x1 = Math.min(KELAS.x + KELAS.w, x + KELAS.h);
      const y1 = KELAS.y + KELAS.h - (x1 - x);
      g.lineBetween(x0, y0, x1, y1);
    }
    g.lineStyle(2.6, hex(WARNA.tinta)).strokeRoundedRect(KELAS.x, KELAS.y, KELAS.w, KELAS.h, 12);
    const m = new Miring(s, 300, 128, 390, 420, -1.5);
    m.latar('#FFFFFF', WARNA.tinta, 2.4, 6, 0.12);
    m.selotip(125, -14, 100, 28);
    m.teks(28, 30, 'Ujian dijeda', 44);
    m.teks(30, 86, 'Dosen juga ikut diam. Waktu berhenti.', 15, WARNA.sub, FONT.badan, false);
    const img = m.jadi();
    const ps = m.titik(362, 40);
    this.sisa = teks(s, ps.x, ps.y, '0:00', 24, WARNA.merah).setOrigin(1, 0);
    const isi: Phaser.GameObjects.GameObject[] = [g, img, this.sisa];
    const tombol: [string, 'stabilo' | 'garis', () => void, number][] = [
      ['lanjut (Esc)', 'stabilo', aksi.lanjut, 150],
      ['ulang dari awal', 'garis', aksi.ulang, 216],
      ['pengaturan', 'garis', aksi.pengaturan, 282],
      ['keluar ke menu', 'garis', aksi.menu, 348],
    ];
    for (const [label, gaya, f, y] of tombol) {
      const p = m.titik(30 + 82, y - 6);
      const t = tombolLonjong(s, p.x + 0, p.y, 170, 48, label, gaya, f);
      isi.push(t, t.getData('zona') as Phaser.GameObjects.Zone);
    }
    this.wadah = s.add.container(0, 0, isi).setDepth(D).setVisible(false);
    this.tutup = g;
    this.hitung = teks(s, 493, 330, '', 150, WARNA.merah, FONT.marker, false).setOrigin(0.5).setDepth(D + 1).setVisible(false);
    // zona tombol ikut container (supaya ikut tersembunyi & tidak bisa diklik saat tertutup)
    this.aturZona(false);
  }

  private aturZona(aktif: boolean) {
    for (const o of this.wadah.list) if (o instanceof Phaser.GameObjects.Zone && o.input) o.input.enabled = aktif;
  }

  buka(sisaDetik: number) {
    if (this.terbuka) return;
    this.terbuka = true;
    this.mundur = false;
    this.hitung.setVisible(false);
    this.s.tweens.killTweensOf(this.hitung);
    this.sisa.setText(`${Math.floor(sisaDetik / 60)}:${String(Math.floor(sisaDetik % 60)).padStart(2, '0')}`);
    this.wadah.setVisible(true);
    this.aturZona(true);
  }

  /** Tutup kartu lalu hitung mundur 3-2-1. selesai() dipanggil saat "1" habis. */
  lanjut(selesai: () => void) {
    if (!this.terbuka || this.mundur) return;
    this.mundur = true;
    this.aturZona(false);
    this.wadah.setVisible(false);
    const cepat = pengaturan().kurangiGerak;
    let n = 3;
    const tampil = () => {
      if (!this.mundur) return;
      if (n === 0) {
        this.hitung.setVisible(false);
        this.terbuka = false;
        this.mundur = false;
        selesai();
        return;
      }
      suara.detak(n);
      this.hitung.setText(String(n)).setVisible(true).setScale(cepat ? 1 : 1.5).setAlpha(1);
      if (!cepat) this.s.tweens.add({ targets: this.hitung, scale: 1, duration: 300, ease: 'Back.out' });
      n--;
      this.s.time.delayedCall(600, tampil);
    };
    tampil();
  }

  /** Tutup paksa tanpa hitung mundur (mis. keluar scene). */
  hancur() {
    this.wadah.destroy();
    this.hitung.destroy();
    this.tutup.destroy();
  }
}
