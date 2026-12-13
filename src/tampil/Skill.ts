/**
 * Tampilan efek 9 skill. Data dari simulasi (status.efek + peristiwa 'skill').
 * Teks pakai bahasa santai ("kamu"), gaya tulisan tangan.
 */
import Phaser from 'phaser';
import { FONT, WARNA, hex } from '../config/tema';
import type { Peristiwa, StatusSim } from '../sim';
import { goyangLayar } from './layar';
import { LAPIS, RUANG, keLayar } from './peta';
import type { TampilanKelas } from './Kelas';
import type { Efek } from './Efek';
import type { Hud } from './Hud';

const gaya = (u: number, w: string = WARNA.tinta, font: string = FONT.judul): Phaser.Types.GameObjects.Text.TextStyle => ({
  fontFamily: font, fontSize: `${u}px`, fontStyle: 'bold', color: w, stroke: '#FFFFFF', strokeThickness: 4,
});

export class TampilanSkill {
  private readonly s: Phaser.Scene;
  private readonly k: TampilanKelas;
  private readonly efek: Efek;
  private readonly hud: Hud;
  private readonly pulpen: Phaser.GameObjects.Image;
  private readonly perisai: Phaser.GameObjects.Graphics;
  private readonly x2: Phaser.GameObjects.Text;
  private readonly tirai: Phaser.GameObjects.Container;
  private readonly tiraiTeks: Phaser.GameObjects.Text;
  private readonly balonPenanya: Phaser.GameObjects.Text;
  private readonly kring: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, kelas: TampilanKelas, efek: Efek, hud: Hud) {
    this.s = scene;
    this.k = kelas;
    this.efek = efek;
    this.hud = hud;
    const { x, y } = kelas.pemainPos;
    this.pulpen = scene.add.image(0, 0, 'ikon-pulpen').setScale(0.9).setVisible(false);
    this.perisai = scene.add.graphics().setDepth(y + 3).setVisible(false);
    this.perisai.lineStyle(3, hex('#5AA9E6'), 0.8).strokeEllipse(x, y + 10, 92, 98);
    this.perisai.lineStyle(1.4, hex(WARNA.tinta), 0.6).strokeEllipse(x, y + 10, 98, 104);
    this.x2 = scene.add.text(x - 46, y - 30, '×2', gaya(26, WARNA.hijau, FONT.marker)).setOrigin(0.5).setDepth(LAPIS.efek - 2).setVisible(false);
    scene.tweens.add({ targets: this.x2, scale: 1.15, duration: 300, yoyo: true, repeat: -1 });
    this.balonPenanya = scene.add.text(0, 0, 'Bu, mau nanya!', gaya(18)).setOrigin(0.5).setDepth(LAPIS.efek - 2).setVisible(false);
    this.kring = scene.add.text(0, 0, 'KRIIING!', gaya(30, WARNA.merah, FONT.marker)).setOrigin(0.5).setDepth(LAPIS.efek).setVisible(false);

    // izin toilet: kelas ditutup kertas, jam berhenti
    const W = RUANG.kanan - RUANG.kiri;
    const H = RUANG.bawah - RUANG.atas;
    const bg = scene.add.graphics();
    bg.fillStyle(hex(WARNA.kertas), 0.94).fillRect(0, 0, W, H);
    bg.lineStyle(1, hex(WARNA.garisBuku));
    for (let yy = 32; yy < H; yy += 32) bg.lineBetween(0, yy, W, yy);
    const ikon = scene.add.image(W / 2, H / 2 - 70, 'ikon-toilet-besar').setScale(3);
    this.tiraiTeks = scene.add.text(W / 2, H / 2 + 10, '', { ...gaya(40), align: 'center' }).setOrigin(0.5);
    const sub = scene.add.text(W / 2, H / 2 + 64, 'jam ujian berhenti · baca contekan sendiri di bilik', gaya(18, WARNA.sub, FONT.badan)).setOrigin(0.5);
    this.tirai = scene.add.container(RUANG.kiri, RUANG.atas, [bg, ikon, this.tiraiTeks, sub]).setDepth(LAPIS.efek + 5).setVisible(false);
  }

  perbarui(st: StatusSim, peristiwa: Peristiwa[], waktu: number) {
    const e = st.efek;
    for (const ev of peristiwa) {
      if (ev.jenis === 'skill') {
        if (!ev.ok) {
          this.hud.tolakSlot(ev.slot);
          continue;
        }
        this.hud.tekanSlot(ev.slot);
        this.mulai(ev.id, st);
      } else if (ev.jenis === 'perisai') {
        this.efek.tulis('bukti udah dibuang. selamat!', WARNA.hijau, 22, 0, -84);
        this.s.cameras.main.flash(200, 255, 255, 255);
      }
    }

    // pulpen tergeletak di lorong selama dosen noleh
    if (e.pulpen) {
      const p = keLayar(e.pulpen.x, e.pulpen.y);
      this.pulpen.setVisible(true).setPosition(p.x, p.y + 20).setDepth(p.y + 21).setAngle(70);
    } else this.pulpen.setVisible(false);

    this.perisai.setVisible(e.perisai || e.beku > 0).setAlpha(0.6 + Math.sin(waktu * 6) * 0.3);
    this.x2.setVisible(e.kode > 0);

    // murid yang nanya
    const penanya = e.penanya >= 0 ? this.k.murid.get(e.penanya) : undefined;
    if (penanya && e.sibuk > 0) this.balonPenanya.setVisible(true).setPosition(penanya.x, penanya.y - 40);
    else this.balonPenanya.setVisible(false);

    // alarm: sekelas heboh
    if (e.alarm > 0) {
      this.kring.setVisible(true).setAngle(Math.sin(waktu * 40) * 6);
      for (const m of this.k.murid.values()) {
        if (m.img.visible) m.img.y = m.y - Math.abs(Math.sin(waktu * 14 + m.id)) * 4;
      }
    } else if (this.kring.visible) {
      this.kring.setVisible(false);
      for (const m of this.k.murid.values()) m.img.y = m.y;
    }

    // toilet
    if (e.toilet > 0) {
      this.tirai.setVisible(true);
      this.tiraiTeks.setText(`izin ke toilet...\n${e.toilet.toFixed(1)} dtk`);
    } else this.tirai.setVisible(false);
    this.k.pemain.setVisible(e.toilet <= 0);
  }

  private mulai(id: string, st: StatusSim) {
    const ef = this.efek;
    switch (id) {
      case 'pulpen':
        ef.tulis('*tik... pulpen jatuh*', WARNA.tinta, 20, 0, -84);
        break;
      case 'polos':
        ef.tulis('(muka polos)  curiga −40', WARNA.hijau, 22, 0, -84);
        break;
      case 'kode': {
        const t = this.k.murid.get(this.k.idTemen);
        if (t) {
          const tx = this.s.add.text(t.x + 10, t.y - 40, 'psst!', gaya(20, WARNA.hijau)).setOrigin(0.5).setDepth(LAPIS.efek - 2);
          this.s.tweens.add({ targets: tx, y: tx.y - 20, alpha: 0, duration: 1500, onComplete: () => tx.destroy() });
        }
        ef.tulis('temen sodorin kertas!', WARNA.hijau, 22, 0, -84);
        break;
      }
      case 'nanya':
        ef.tulis('temen disuruh nanya...', WARNA.tinta, 20, 0, -84);
        break;
      case 'chat':
        ef.tulis('*ting* 3 jawaban masuk! curiga +15', WARNA.merah, 20, 0, -84);
        break;
      case 'buang':
        ef.tulis('buang barang bukti!', WARNA.tinta, 22, 0, -84);
        break;
      case 'napas':
        ef.tulis('tarik napas... buang...  panik −40', WARNA.hijau, 20, 0, -84);
        break;
      case 'alarm': {
        const hadir = st.murid.filter((m) => m.hadir && !m.pemain);
        const m = hadir.length ? this.k.murid.get(hadir[(st.tick * 7) % hadir.length].id) : undefined;
        this.kring.setPosition(m?.x ?? 494, (m?.y ?? 400) - 46);
        goyangLayar(this.s, 300, 0.004);
        break;
      }
      case 'toilet':
        break;
    }
  }
}

