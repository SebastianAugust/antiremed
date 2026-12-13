/** Tampilan Ujian Harian: label sifat tetangga, temen pelit nutup kertas, kejadian (mati lampu, HP bunyi, AC, hujan). */
import Phaser from 'phaser';
import { FONT, WARNA, hex } from '../config/tema';
import type { Peristiwa, StatusSim } from '../sim';
import { NAMA_KEJADIAN, kursiTetangga } from '../sim/harian';
import type { SpekHarian } from '../sim/harian';
import { suara } from '../suara/Suara';
import type { TampilanKelas } from './Kelas';
import { LAPIS } from './peta';
import { gayaTeks } from './ui';

const WARNA_SIFAT: Record<string, string> = {
  pinter: '#D6F2DE', pelit: '#FCE0E8', tinggi: '#DCE6F7', ngadu: '#FFE3C9', ngantuk: '#EDE6FA',
};

export class TampilanHarian {
  private readonly s: Phaser.Scene;
  private readonly gelap: Phaser.GameObjects.Rectangle;
  private readonly hujan: Phaser.GameObjects.Graphics;
  private readonly label: Phaser.GameObjects.Text;
  private readonly tutup: Phaser.GameObjects.Text | null = null;
  private readonly spek: SpekHarian;
  private readonly k: TampilanKelas;

  constructor(s: Phaser.Scene, k: TampilanKelas, spek: SpekHarian) {
    this.s = s;
    this.k = k;
    this.spek = spek;
    const ids = kursiTetangga(spek.kursi);
    for (const a of ['depan', 'kiri', 'kanan', 'belakang'] as const) {
      const id = ids[a];
      const sf = spek.tetangga[a];
      if (id === null || !sf || sf === 'biasa') continue;
      const m = k.murid.get(id);
      if (!m) continue;
      const t = s.add.text(m.x, m.y - 62, sf, gayaTeks(16, WARNA.tinta, FONT.badan, true)).setOrigin(0.5).setDepth(LAPIS.hud - 30);
      t.setBackgroundColor(WARNA_SIFAT[sf] ?? '#FFFFFF').setPadding(6, 2, 8, 2);
      s.tweens.add({ targets: t, alpha: 0.35, delay: 7000, duration: 800 });
      if (sf === 'pelit') this.tutup = s.add.text(m.x, m.y - 30, 'ditutup!', gayaTeks(17, WARNA.merah, FONT.judul, true)).setOrigin(0.5).setDepth(LAPIS.hud - 29).setVisible(false);
    }
    this.gelap = s.add.rectangle(493, 361, 820, 682, 0x0b1230, 0.78).setDepth(LAPIS.hud - 40).setVisible(false);
    this.hujan = s.add.graphics().setDepth(LAPIS.hud - 41).setVisible(false);
    this.label = s.add.text(493, 640, '', gayaTeks(24, '#FFFFFF', FONT.judul, true)).setOrigin(0.5).setDepth(LAPIS.hud - 39).setVisible(false);
    this.label.setBackgroundColor(WARNA.tinta).setPadding(12, 4, 16, 4);
  }

  perbarui(st: StatusSim, ev: Peristiwa[], waktu: number) {
    for (const e of ev) {
      if (e.jenis === 'ditutup' && this.tutup) this.tutup.setVisible(e.tutup);
      if (e.jenis !== 'kejadian') continue;
      if (e.mulai) {
        this.label.setText(NAMA_KEJADIAN[e.macam].replace(' 5 detik', '') + '!').setVisible(true);
        if (e.macam === 'matiLampu') {
          this.gelap.setVisible(true);
          suara.lampuMati();
        } else if (e.macam === 'hpBunyi') suara.kring();
        else if (e.macam === 'acBerisik') suara.mulaiDengung('ac');
        else if (e.macam === 'hujan') suara.mulaiDengung('hujan');
        if (e.macam !== 'matiLampu') this.s.time.delayedCall(2500, () => this.label.setVisible(false));
      } else {
        this.label.setVisible(false);
        this.gelap.setVisible(false);
        this.hujan.setVisible(false);
        suara.mulaiDengung(null);
      }
    }
    if (st.kejadian?.jenis === 'hujan') {
      const g = this.hujan.clear().setVisible(true);
      g.lineStyle(1.4, hex('#7FA6D9'), 0.6);
      for (let i = 0; i < 40; i++) {
        const x = 870 + ((i * 37 + waktu * 300) % 40);
        const y = 200 + ((i * 53 + waktu * 900) % 380);
        g.lineBetween(x, y, x - 3, y + 12);
      }
    }
  }

  /** Kejadian yang bikin tanda dosen susah kedengeran. */
  get berisik(): boolean {
    return this.spek.kejadian.jenis === 'acBerisik' || this.spek.kejadian.jenis === 'hujan';
  }

  get kelas() {
    return this.k;
  }
}
