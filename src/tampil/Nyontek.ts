/**
 * Animasi cara nyontek pemain, berganti otomatis sesuai nilai (GDD §6):
 *   0–40  lirik temen  : kepala noleh + garis lirikan merah ke kertas temen + "jawaban!"
 *   40–70 kertas kecil : nunduk, kertas contekan di pangkuan
 *   70+   HP           : nunduk, HP menyala di pangkuan
 * Plus keringat saat panik, dan "???" saat blank.
 */
import Phaser from 'phaser';
import { FONT, WARNA, hex } from '../config/tema';
import { caraNyontek } from '../sim';
import type { CaraNyontek, StatusSim } from '../sim';
import { pasang } from '../gambar/aset';
import { LAPIS } from './peta';
import type { TampilanKelas } from './Kelas';
import type { Efek } from './Efek';

const NAMA_CARA: Record<CaraNyontek, string> = {
  lirik: 'lirik temen',
  kertas: 'buka contekan!',
  hp: 'buka HP!',
};

export class AnimasiNyontek {
  private readonly k: TampilanKelas;
  private readonly efek: Efek;
  private readonly garis: Phaser.GameObjects.Graphics;
  private readonly tulisJawaban: Phaser.GameObjects.Text;
  private readonly contekan: Phaser.GameObjects.Image;
  private readonly hp: Phaser.GameObjects.Image;
  private readonly keringat: Phaser.GameObjects.Image;
  private readonly bingung: Phaser.GameObjects.Text;
  private caraTerakhir: CaraNyontek | null = null;

  constructor(scene: Phaser.Scene, kelas: TampilanKelas, efek: Efek) {
    this.k = kelas;
    this.efek = efek;
    const { x, y } = kelas.pemainPos;
    const depth = y + 1;
    this.garis = scene.add.graphics().setDepth(LAPIS.efek - 5);
    this.tulisJawaban = scene.add.text(kelas.kertasTemen.x + 22, kelas.kertasTemen.y - 26, 'jawaban!', {
      fontFamily: FONT.judul, fontSize: '20px', fontStyle: 'bold', color: WARNA.merah,
    }).setOrigin(0.5).setAngle(-4).setDepth(LAPIS.efek - 5).setVisible(false);
    this.contekan = pasang(scene, 'contekan', x - 36, y + 16).setScale(1.3).setDepth(depth).setVisible(false);
    this.hp = pasang(scene, 'hp', x + 36, y + 14).setScale(1.2).setDepth(depth).setVisible(false);
    this.keringat = pasang(scene, 'keringat', x, y + 2).setDepth(depth).setVisible(false);
    this.bingung = scene.add.text(x, y - 34, '???', { fontFamily: FONT.marker, fontSize: '22px', color: WARNA.sub })
      .setOrigin(0.5).setDepth(LAPIS.efek - 1).setVisible(false);
    scene.tweens.add({ targets: this.hp, alpha: 0.75, duration: 380, yoyo: true, repeat: -1 });
  }

  perbarui(st: StatusSim, waktu: number) {
    const cara = caraNyontek(st.nilai);
    if (this.caraTerakhir && cara !== this.caraTerakhir) this.efek.tulis(NAMA_CARA[cara], WARNA.tinta, 22, 0, -84);
    this.caraTerakhir = cara;

    const aktif = st.nyontek;
    const pose = !aktif ? 'lurus' : cara === 'lirik' ? 'noleh' : 'nunduk';
    const key = `pemain-${pose}`;
    if (this.k.pemain.texture.key !== key) this.k.pemain.setTexture(key);

    // lirik temen: garis putus-putus melengkung dari kepala ke kertas temen + lingkaran merah
    const g = this.garis.clear();
    const lirik = aktif && cara === 'lirik';
    this.tulisJawaban.setVisible(lirik);
    if (lirik) {
      const { x, y } = this.k.pemainPos;
      const t = this.k.kertasTemen;
      const titik = new Phaser.Curves.QuadraticBezier(
        new Phaser.Math.Vector2(x + 16, y - 6),
        new Phaser.Math.Vector2(x + 52, y - 52),
        new Phaser.Math.Vector2(t.x - 14, t.y + 2),
      ).getPoints(24);
      g.lineStyle(1.8, hex(WARNA.merah));
      // putus-putus mengalir (offset ikut waktu)
      const geser = Math.floor(waktu * 12) % 2;
      for (let i = geser; i < titik.length - 1; i += 2) g.lineBetween(titik[i].x, titik[i].y, titik[i + 1].x, titik[i + 1].y);
      g.strokeEllipse(t.x, t.y, 50, 32);
    }
    this.contekan.setVisible(aktif && cara === 'kertas');
    if (this.contekan.visible) this.contekan.setAngle(Math.sin(waktu * 9) * 6);
    this.hp.setVisible(aktif && cara === 'hp');

    // keringat & blank
    const panik = st.panik > 40 || st.blank > 0;
    this.keringat.setVisible(panik);
    if (panik) this.keringat.setY(this.k.pemainPos.y + 2 + Math.abs(Math.sin(waktu * 5)) * 3);
    this.bingung.setVisible(st.blank > 0);
  }
}
