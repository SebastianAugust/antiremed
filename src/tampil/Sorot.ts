/**
 * Sorot pandang dosen: segitiga stabilo + arsiran + garis putus-putus.
 * Bentuknya dihitung dari segitiga denah simulasi (segitigaSorot) yang dipetakan ke layar,
 * jadi area yang kelihatan PERSIS area yang dipakai simulasi buat cek "kena".
 */
import Phaser from 'phaser';
import { WARNA, hex } from '../config/tema';
import { segitigaSorot } from '../sim';
import type { StatusSim } from '../sim';
import { arsir, isiPoligon, potongKotak, putusPutus } from './coret';
import { LAPIS, RUANG, keLayar } from './peta';

export class TampilanSorot {
  private readonly g: Phaser.GameObjects.Graphics;
  private alpha = 0;

  constructor(scene: Phaser.Scene) {
    this.g = scene.add.graphics().setDepth(LAPIS.sorot);
  }

  /** samar = dosen di belakang pemain: cuma garis putus-putus tipis (kamu tidak bisa lihat dia). */
  perbarui(s: StatusSim, dtDetik: number, samar = false) {
    const o = s.dosen.sorot;
    // pudar masuk/keluar biar tidak kedip
    const target = o.aktif ? 1 : 0;
    const k = Math.min(1, dtDetik * 10);
    this.alpha += (target - this.alpha) * k;
    const g = this.g.clear();
    if (this.alpha < 0.02 || o.setengahSudut <= 0) return;

    const tri = segitigaSorot(o).map((t) => keLayar(t.x, t.y));
    const poly = potongKotak(tri, RUANG.kiri + 2, RUANG.lantaiAtas, RUANG.kanan - 2, RUANG.bawah - 2);
    if (poly.length < 3) return;
    const a = this.alpha;
    const bahaya = s.kena && s.nyontek;
    if (samar) {
      g.lineStyle(1.4, hex(bahaya ? WARNA.merah : WARNA.tinta), 0.35 * a);
      putusPutus(g, poly, 5, 9);
      return;
    }
    g.fillStyle(hex(bahaya ? '#FFB3B3' : WARNA.stabilo), 0.42 * a);
    isiPoligon(g, poly);
    g.lineStyle(2.2, hex(bahaya ? WARNA.merah : WARNA.stabiloGelap), 0.45 * a);
    arsir(g, poly, 11, -35);
    g.lineStyle(1.6, hex(bahaya ? WARNA.merah : WARNA.stabiloGelap), 0.9 * a);
    putusPutus(g, poly, 8, 6);
  }
}
