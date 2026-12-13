/**
 * Efek sesaat: starburst COMBO besar di tengah kelas, angka "+N" melayang dari pemain,
 * tulisan kecil (combo putus, panik +5, blank, ganti cara nyontek).
 * Tampilan saja; datanya dari peristiwa & status simulasi.
 */
import Phaser from 'phaser';
import { FONT, WARNA, hex } from '../config/tema';
import type { Peristiwa, StatusSim } from '../sim';
import { pengaturan } from '../simpan';
import { goyangLayar } from './layar';
import { LAPIS } from './peta';

/** Pusat starburst combo (tengah kelas, agak kanan seperti mockup 01). */
const PUSAT_COMBO = { x: 610, y: 330 };

export class Efek {
  private readonly s: Phaser.Scene;
  private readonly combo: Phaser.GameObjects.Container;
  private readonly comboAngka: Phaser.GameObjects.Text;
  private readonly comboBintang: Phaser.GameObjects.Graphics;
  private tweenCombo?: Phaser.Tweens.TweenChain;
  private readonly pemain: { x: number; y: number };
  private tambahan = 0;
  private jedaAngka = 0;
  private nilaiTerakhir = 0;

  constructor(scene: Phaser.Scene, pemain: { x: number; y: number }) {
    this.s = scene;
    this.pemain = pemain;
    this.comboBintang = scene.add.graphics();
    const judul = scene.add.text(-6, -36, 'COMBO', {
      fontFamily: FONT.marker, fontSize: '34px', color: '#6B3FA0', stroke: '#FFFFFF', strokeThickness: 2,
    }).setOrigin(0.5).setAngle(-6);
    this.comboAngka = scene.add.text(4, 18, '', {
      fontFamily: FONT.marker, fontSize: '64px', color: WARNA.merah, stroke: WARNA.tinta, strokeThickness: 3,
    }).setOrigin(0.5);
    this.combo = scene.add.container(PUSAT_COMBO.x, PUSAT_COMBO.y, [this.comboBintang, judul, this.comboAngka])
      .setDepth(LAPIS.efek).setAngle(-8).setVisible(false);
    this.gambarBintang();
  }

  private gambarBintang() {
    const g = this.comboBintang.clear();
    const pts: Phaser.Math.Vector2[] = [];
    const n = 13;
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI * 2;
      const r = i % 2 ? 66 + ((i * 7) % 5) * 2 : 112 + ((i * 13) % 7) * 4;
      pts.push(new Phaser.Math.Vector2(Math.cos(a) * r * 1.15, Math.sin(a) * r * 0.78));
    }
    g.fillStyle(hex(WARNA.stabilo)).fillPoints(pts, true);
    g.lineStyle(3, hex(WARNA.tinta)).strokePoints(pts, true);
    // garis dalam biar kesan coretan
    g.lineStyle(1.4, hex(WARNA.stabiloGelap));
    pts.forEach((p, i) => {
      if (i % 2 === 0) g.lineBetween(p.x * 0.72, p.y * 0.72, p.x * 0.86, p.y * 0.86);
    });
  }

  perbarui(st: StatusSim, peristiwa: Peristiwa[], dt: number) {
    for (const e of peristiwa) {
      if (e.jenis === 'combo') this.tampilCombo(st.pengali, e.sebab === 'lolos');
      else if (e.jenis === 'comboPutus') this.tulis('combo putus!', WARNA.merah, 22);
      else if (e.jenis === 'sorotLewat') this.tulis('deg! panik +5', WARNA.panik, 18, -40);
      else if (e.jenis === 'blank') this.tulis('blank...', WARNA.sub, 26, 0, -70);
      else if (e.jenis === 'kenaSorot' && !pengaturan().kurangiGerak) goyangLayar(this.s, 140, 0.003);
    }
    // angka "+N" melayang: kumpulkan kenaikan nilai, keluarkan tiap ~0,9 detik
    this.tambahan += Math.max(0, st.nilai - this.nilaiTerakhir);
    this.nilaiTerakhir = st.nilai;
    this.jedaAngka -= dt;
    if (this.jedaAngka <= 0 && this.tambahan >= 1) {
      const n = Math.floor(this.tambahan);
      this.tambahan -= n;
      this.jedaAngka = 0.9;
      this.angka(`+${n}`);
    }
  }

  /** Tulisan kecil melayang dari atas kepala pemain. */
  tulis(isi: string, warna: string, ukuran = 20, dx = 0, dy = -40) {
    const { x, y } = this.pemain;
    const t = this.s.add.text(x + dx, y + dy, isi, { fontFamily: FONT.judul, fontSize: `${ukuran}px`, fontStyle: 'bold', color: warna, stroke: '#FFFFFF', strokeThickness: 4 })
      .setOrigin(0.5).setDepth(LAPIS.efek - 1).setAngle(-4);
    this.s.tweens.add({ targets: t, y: t.y - 34, alpha: 0, duration: 1300, ease: 'Sine.out', onComplete: () => t.destroy() });
  }

  /** Ikon suara (pengaturan "tanda dosen juga pake ikon"): teks kecil di posisi sumber bunyi. */
  ikonSuara(isi: string, x: number, y: number) {
    const t = this.s.add.text(Math.max(110, Math.min(880, x)), y, `♪ ${isi}`, {
      fontFamily: FONT.judul, fontSize: '20px', fontStyle: 'bold', color: WARNA.sub, stroke: '#FFFFFF', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(LAPIS.efek - 2);
    this.s.tweens.add({ targets: t, y: y - 26, alpha: 0, duration: 900, ease: 'Sine.out', onComplete: () => t.destroy() });
  }

  private angka(isi: string) {
    const { x, y } = this.pemain;
    const t = this.s.add.text(x + 48, y - 8, isi, {
      fontFamily: FONT.judul, fontSize: '30px', fontStyle: 'bold', color: WARNA.hijau, stroke: '#FFFFFF', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(LAPIS.efek - 1).setAngle(-6).setScale(0.6);
    this.s.tweens.add({ targets: t, scale: 1, duration: 160, ease: 'Back.out' });
    this.s.tweens.add({ targets: t, y: y - 52, x: x + 58, alpha: 0, delay: 250, duration: 900, ease: 'Sine.in', onComplete: () => t.destroy() });
  }

  private tampilCombo(pengali: number, lolos: boolean) {
    this.comboAngka.setText(`×${pengali % 1 ? pengali.toFixed(1) : pengali}!`);
    this.tweenCombo?.stop();
    this.combo.setVisible(true).setAlpha(1).setScale(pengaturan().kurangiGerak ? 0.9 : 0.2);
    this.tweenCombo = this.s.tweens.chain({
      targets: this.combo,
      tweens: [
        { scale: 1.12, duration: 220, ease: 'Back.out' },
        { scale: 1, duration: 120 },
        { scale: 1.04, duration: 550, yoyo: true, ease: 'Sine.inOut' },
        { scale: 0.6, alpha: 0, duration: 260, ease: 'Sine.in' },
      ],
      onComplete: () => this.combo.setVisible(false),
    });
    if (lolos) this.tulis('lolos!', WARNA.hijau, 24, 0, -78);
  }
}
