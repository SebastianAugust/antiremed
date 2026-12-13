/**
 * Sprite dosen: posisi dari simulasi (denah → layar), pose dari mode simulasi (lihat gambar/dosen.ts),
 * balon kata + ikon tanda (aksesibilitas: tanda selalu ikon + teks + suara).
 *
 * Dosen di BELAKANG pemain (di luar pandangan): sprite jadi siluet tipis, dan bayangannya
 * merayap di atas meja ke arah depan kelas (keputusan Bas, Tahap 2).
 */
import Phaser from 'phaser';
import type { Dosen } from '../config/dosen';
import { MEJA_DOSEN } from '../config/dosen';
import { FONT, WARNA, hex } from '../config/tema';
import type { StatusSim } from '../sim';
import { tajamkan } from './layar';
import { LAPIS, RUANG, SKALA_DOSEN, keLayar } from './peta';

const TINGGI = 210 * SKALA_DOSEN; // tinggi tekstur dosen di layar

/** Dosen ada di belakang pemain (lebih dekat ke kamera) & tidak di mejanya. */
export function dosenDiBelakang(s: StatusSim): boolean {
  const d = s.dosen;
  const p = s.murid.find((m) => m.pemain)!;
  return d.y > p.y + 4 && !diMeja(s);
}

function diMeja(s: StatusSim) {
  const d = s.dosen;
  return Math.abs(d.x - MEJA_DOSEN.x) < 0.5 && Math.abs(d.y - MEJA_DOSEN.y) < 0.5 && d.mode !== 'jalan';
}

export class SpriteDosen {
  readonly img: Phaser.GameObjects.Image;
  private readonly bayang: Phaser.GameObjects.Graphics;
  private readonly balon: Phaser.GameObjects.Container;
  private readonly balonBg: Phaser.GameObjects.Graphics;
  private readonly balonTeks: Phaser.GameObjects.Text;
  private readonly ikon: Phaser.GameObjects.Container;
  private readonly ikonTeks: Phaser.GameObjects.Text;
  private readonly d: Dosen;
  private teksSekarang = '';
  private samar = 0;
  /** Posisi kepala di layar (buat efek lain). */
  kepala = { x: 0, y: 0 };
  /** Lagi di belakang pemain? (dipakai sorot & suara) */
  belakang = false;

  constructor(scene: Phaser.Scene, d: Dosen) {
    this.d = d;
    this.img = tajamkan(scene.add.image(0, 0, `d-${d.id}-duduk`).setOrigin(0.5, 0.95).setScale(SKALA_DOSEN));
    this.bayang = scene.add.graphics().setDepth(LAPIS.hud - 60);

    this.balonBg = scene.add.graphics();
    this.balonTeks = scene.add.text(0, 0, '', { fontFamily: FONT.judul, fontSize: '24px', fontStyle: 'bold', color: WARNA.tinta }).setOrigin(0.5);
    this.balon = scene.add.container(0, 0, [this.balonBg, this.balonTeks]).setDepth(LAPIS.hud - 20).setVisible(false);

    const lingkar = scene.add.graphics();
    lingkar.fillStyle(hex(WARNA.stabilo)).fillCircle(0, 0, 13).lineStyle(2, hex(WARNA.merah)).strokeCircle(0, 0, 13);
    this.ikonTeks = scene.add.text(0, 1, '!', { fontFamily: FONT.marker, fontSize: '18px', color: WARNA.merah }).setOrigin(0.5);
    this.ikon = scene.add.container(0, 0, [lingkar, this.ikonTeks]).setDepth(LAPIS.hud - 19).setVisible(false);
    scene.tweens.add({ targets: this.ikon, scale: 1.2, duration: 260, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }

  /** Pilih pose (nama tekstur tanpa prefix) + flip. */
  private pose(s: StatusSim): { nama: string; flip: boolean } {
    const ds = s.dosen;
    const id = this.d.id;
    const o = ds.sorot;
    const cos = Math.cos(o.arah);
    const sin = Math.sin(o.arah);
    const nengok = cos < -0.3 ? 'Kiri' : cos > 0.3 ? 'Kanan' : '';
    const langkah = Math.floor(ds.tempuh / 6) % 2 === 0 ? '1' : '2';
    if (diMeja(s)) {
      if (ds.mode === 'duduk' || ds.mode === 'mauJalan' || ds.mode === 'noleh' || ds.mode === 'sibuk' || ds.mode === 'kePintu') {
        if (ds.mode === 'duduk' && ds.fase === 'santai' && (id === 'r' || id === 'helen')) return { nama: 'dudukHp', flip: false };
        if ((ds.mode === 'duduk' && ds.fase === 'tanda') || ds.mode === 'mauJalan') return { nama: 'dudukTanda', flip: false };
        if (ds.mode === 'duduk' && ds.fase === 'santai' && id !== 'akmal') return { nama: 'duduk', flip: false };
        return { nama: `duduk${nengok}`, flip: false };
      }
    }
    switch (ds.mode) {
      case 'jalan': {
        const c = Math.cos(ds.hadap);
        const sn = Math.sin(ds.hadap);
        if (Math.abs(c) > 0.5) return { nama: `samping${langkah}`, flip: c < 0 };
        return sn < 0 ? { nama: `belakang${langkah}`, flip: false } : { nama: `jalan${langkah}`, flip: false };
      }
      case 'mainHp':
        return { nama: 'hp', flip: false };
      case 'nyiduk': {
        const t = s.murid[ds.target];
        return { nama: 'tunjuk', flip: !!t && t.x < ds.x };
      }
      case 'berhenti': {
        const t = ds.target >= 0 ? s.murid[ds.target] : null;
        if (id === 'anit' && t) return { nama: 'lihat', flip: t.x < ds.x };
        if (sin < -0.4) return { nama: 'belakang0', flip: false };
        return { nama: nengok ? nengok.toLowerCase() : 'depan', flip: false };
      }
      default:
        // disela skill (noleh/sibuk/kePintu) sambil berdiri
        if (sin < -0.4 && Math.abs(cos) < 0.5) return { nama: 'belakang0', flip: false };
        return { nama: nengok ? nengok.toLowerCase() : 'depan', flip: false };
    }
  }

  perbarui(s: StatusSim, waktu: number, dt = 1 / 60) {
    const ds = s.dosen;
    const p = keLayar(ds.x, ds.y);
    let x = p.x;
    let y = p.y;
    let depth = p.y;
    const meja = diMeja(s);
    if (meja) {
      // duduk di balik meja: sedikit lebih rendah, digambar di belakang meja
      y += 14;
      depth = LAPIS.mejaDosen - 1;
      if (ds.mode === 'mauJalan') {
        x += Math.sin(waktu * 40) * 1.5; // kursi digeser
        y -= Math.min(1, ds.lewat / 1.2) * 12; // mulai berdiri
      } else if (ds.fase === 'lirik') y -= 4;
    } else if (ds.mode === 'jalan') {
      // langkah = 2 frame kaki + naik-turun. JANGAN diputar (setAngle): di renderer software
      // (SwiftShader, dipakai Chrome kalau GPU diblokir) sprite yang diputar kadang tergambar
      // terpotong persegi — ini bug "kepala Pak Akmal hilang di lorong kiri".
      y -= Math.abs(Math.sin(ds.tempuh * 0.52)) * 3;
    } else if (ds.mode === 'nyiduk') {
      x += Math.sin(waktu * 30) * (ds.lewat < 0.4 ? 2 : 0);
    }
    const { nama, flip } = this.pose(s);
    const key = `d-${this.d.id}-${nama}`;
    if (this.img.texture.key !== key) this.img.setTexture(key);
    this.img.setPosition(x, y).setDepth(depth).setFlipX(flip);
    this.kepala = { x, y: y - TINGGI * 0.78 };

    // di belakang pemain → siluet tipis + bayangan merayap di meja
    this.belakang = dosenDiBelakang(s);
    const target = this.belakang ? 1 : 0;
    this.samar += (target - this.samar) * Math.min(1, dt * 8);
    if (this.samar > 0.02) {
      this.img.setTint(hex(WARNA.tinta)).setTintMode(Phaser.TintModes.FILL).setAlpha(1 - this.samar * 0.78);
    } else {
      this.img.setTint(0xffffff).setTintMode(Phaser.TintModes.MULTIPLY).setAlpha(1);
    }
    this.gambarBayang(s, x, p.y, waktu);

    // tanda: ikon "!" + balon kata
    let isi = '';
    if (ds.mode === 'duduk' && ds.fase === 'tanda') isi = this.d.balon.lirik;
    else if (ds.mode === 'mauJalan') isi = this.d.balon.jalan || this.d.balon.lirik;
    else if (ds.mode === 'nyiduk') isi = this.d.id === 'akmal' ? 'silakan keluar.' : 'kamu. keluar.';
    else if (ds.mode === 'mainHp') isi = '*scroll scroll*';
    else if (ds.mode === 'sibuk') isi = 'iya, kenapa?';
    else if (ds.mode === 'kePintu') isi = 'HP siapa itu?!';
    const tanda = (ds.mode === 'duduk' && ds.fase === 'tanda') || ds.mode === 'mauJalan' || ds.mode === 'nyiduk';
    const bx = this.aturBalon(isi, x, this.kepala.y);
    // ikon di sisi kepala yang tidak ketutup balon
    this.ikon.setVisible(tanda).setPosition(bx !== null && bx < x ? x + 34 : x - 34, this.kepala.y - 30);
  }

  /** Bayangan dosen merayap di atas meja ke arah pemain (cuma saat dosen di belakang pemain). */
  private gambarBayang(s: StatusSim, x: number, yKaki: number, waktu: number) {
    const g = this.bayang.clear();
    if (this.samar < 0.02) return;
    const ds = s.dosen;
    const pm = s.murid.find((m) => m.pemain)!;
    const tuju = keLayar(pm.x, pm.y);
    // makin dekat ke pemain, bayangan makin panjang (sampai menyentuh mejamu)
    const jarakLayar = Math.hypot(tuju.x - x, tuju.y - yKaki);
    const dekat = Phaser.Math.Clamp(1 - Math.hypot(ds.x - pm.x, ds.y - pm.y) / 100, 0.2, 1);
    const L = Math.min(jarakLayar * 0.95, 110 + dekat * 120);
    const sudut = Math.atan2(tuju.y - yKaki, tuju.x - x);
    const ux = Math.cos(sudut);
    const uy = Math.sin(sudut);
    const goyang = ds.mode === 'jalan' ? Math.sin(ds.tempuh * 0.32) * 4 : Math.sin(waktu * 1.5) * 2;
    // titik lokal (u sepanjang bayangan, v menyamping) → layar
    const T = (u: number, v: number) => new Phaser.Math.Vector2(x + ux * u - uy * (v + goyang * (u / L)), yKaki + uy * u + ux * (v + goyang * (u / L)));
    const a = 0.2 * this.samar;
    g.fillStyle(hex(WARNA.tinta), a);
    const bahu = L * 0.74;
    g.fillPoints([T(0, -11), T(bahu * 0.5, -16), T(bahu, -22), T(bahu + 6, -12), T(bahu + 6, 12), T(bahu, 22), T(bahu * 0.5, 16), T(0, 11)], true);
    // kepala
    const kepala: Phaser.Math.Vector2[] = [];
    for (let i = 0; i < 16; i++) {
      const t = (i / 16) * Math.PI * 2;
      kepala.push(T(bahu + 22 + Math.cos(t) * 17, Math.sin(t) * 15));
    }
    g.fillPoints(kepala, true);
  }

  private aturBalon(isi: string, x: number, yKepala: number): number | null {
    if (!isi) {
      this.balon.setVisible(false);
      this.teksSekarang = '';
      return null;
    }
    if (isi !== this.teksSekarang) {
      this.teksSekarang = isi;
      this.balonTeks.setText(isi);
      const w = this.balonTeks.width + 28;
      const h = 44;
      const g = this.balonBg.clear();
      g.fillStyle(0xffffff).lineStyle(2.2, hex(WARNA.tinta));
      g.beginPath();
      g.moveTo(-w / 2, -h / 2); g.lineTo(w / 2, -h / 2 - 3); g.lineTo(w / 2 + 2, h / 2); g.lineTo(-w / 2 + 26, h / 2 + 1);
      g.lineTo(-w / 2 - 6, h / 2 + 16); g.lineTo(-w / 2 + 10, h / 2); g.lineTo(-w / 2, h / 2);
      g.closePath(); g.fillPath(); g.strokePath();
      this.balon.setData('w', w);
    }
    const w = this.balon.getData('w') as number;
    // balon di kanan atas kepala, dijaga tetap di dalam ruang kelas
    const bx = Phaser.Math.Clamp(x + 40 + w / 2, RUANG.kiri + w / 2 + 4, RUANG.kanan - w / 2 - 4);
    const by = Math.max(RUANG.atas + 30, yKepala - 34);
    this.balon.setVisible(true).setPosition(bx, by);
    return bx;
  }
}
