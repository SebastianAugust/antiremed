/** Tampilan loading (mockup 09 kiri): tumpukan kertas soal, "Membagikan soal", pensil menggaris progres, tips. */
import Phaser from 'phaser';
import { FONT, WARNA, hex } from '../config/tema';
import { putusPutus } from './coret';
import { latarBuku, teks } from './ui';

export function gambarLoading(s: Phaser.Scene, tips: string, judul = 'Membagikan soal') {
  latarBuku(s);
  const g = s.add.graphics();
  // tumpukan kertas soal
  const kx = 580;
  const ky = 150;
  for (let i = 2; i >= 0; i--) {
    g.fillStyle(0xffffff).lineStyle(2.4, hex(WARNA.tinta));
    g.fillRect(kx + i * 5, ky + i * 5, 120, 150).strokeRect(kx + i * 5, ky + i * 5, 120, 150);
  }
  g.fillStyle(hex('#DCE6F7')).fillTriangle(kx + 96, ky, kx + 120, ky + 24, kx + 96, ky + 24);
  g.lineStyle(2, hex(WARNA.tinta)).lineBetween(kx + 96, ky, kx + 96, ky + 24).lineBetween(kx + 96, ky + 24, kx + 120, ky + 24);
  g.lineStyle(2, hex(WARNA.garisBuku));
  for (let i = 0; i < 4; i++) g.lineBetween(kx + 16, ky + 46 + i * 24, kx + (i % 2 ? 86 : 104), ky + 46 + i * 24);
  teks(s, kx + 16, ky + 12, 'SOAL UJIAN', 13, WARNA.tinta, FONT.badan, true);

  teks(s, 640, 330, judul, 46).setOrigin(0.5, 0);
  // garis progres + pensil
  const x0 = 380;
  const x1 = 900;
  const yL = 410;
  const garis = s.add.graphics();
  const pensil = s.add.graphics();
  const p = s.add.container(x0, yL, [pensil]);
  pensil.fillStyle(hex(WARNA.stabilo)).lineStyle(1.8, hex(WARNA.tinta));
  const badan = [new Phaser.Math.Vector2(4, -6), new Phaser.Math.Vector2(46, -18), new Phaser.Math.Vector2(50, -9), new Phaser.Math.Vector2(8, 3)];
  pensil.fillPoints(badan, true).strokePoints(badan, true);
  pensil.fillStyle(hex(WARNA.merah)).fillPoints([new Phaser.Math.Vector2(46, -18), new Phaser.Math.Vector2(53, -20), new Phaser.Math.Vector2(57, -11), new Phaser.Math.Vector2(50, -9)], true);
  pensil.fillStyle(hex(WARNA.kulit)).fillTriangle(0, 0, 4, -6, 8, 3);
  pensil.fillStyle(hex(WARNA.tinta)).fillTriangle(0, 0, 1.6, -2.4, 3.2, 1.2);

  const kotak = s.add.graphics();
  kotak.lineStyle(2, hex(WARNA.tinta));
  putusPutus(kotak, [{ x: 380, y: 452 }, { x: 900, y: 452 }, { x: 900, y: 532 }, { x: 380, y: 532 }], 8, 6);
  const tTips = teks(s, 400, 466, '', 17, WARNA.tinta, FONT.badan, false, 480);
  aturTips(tTips, tips);
  teks(s, 382, 544, 'Tips diganti tiap loading, sesuai dosen di ujian berikutnya.', 13, WARNA.sub, FONT.badan, false);

  const atur = (v: number) => {
    const x = x0 + (x1 - x0) * Phaser.Math.Clamp(v, 0, 1);
    garis.clear();
    garis.lineStyle(5, hex(WARNA.tinta)).lineBetween(x0, yL, x, yL);
    garis.lineStyle(2, hex(WARNA.sub), 0.7);
    for (let xx = x + 6; xx < x1; xx += 12) garis.lineBetween(xx, yL, Math.min(x1, xx + 6), yL);
    p.x = x;
  };
  atur(0);
  return { atur, tips: (t: string) => aturTips(tTips, t) };
}

function aturTips(t: Phaser.GameObjects.Text, isi: string) {
  t.setText(`tips: ${isi}`);
}
