/**
 * Lapisan gambar kelas: ruang, papan (teks Phaser), jam, meja, murid, pemain (aura + "kamu" + kilau).
 * Cuma tampilan: posisi diambil dari denah simulasi lewat keLayar().
 */
import Phaser from 'phaser';
import type { Dosen } from '../config/dosen';
import { FONT, WARNA, hex } from '../config/tema';
import { JUMLAH_VARIAN_MEJA, JUMLAH_VARIAN_MURID, pasang } from '../gambar/aset';
import { BARIS_Y, KOLOM_X, buatRng } from '../sim';
import type { MuridSim } from '../sim';
import { LAPIS, keLayar } from './peta';
import { LORONG_X } from '../sim/dosen';

const teks = (s: Phaser.Scene, x: number, y: number, isi: string, ukuran: number, warna: string = WARNA.tinta, font: string = FONT.judul, tebal = true) =>
  s.add.text(x, y, isi, { fontFamily: font, fontSize: `${ukuran}px`, fontStyle: tebal ? 'bold' : 'normal', color: warna });

export interface SpriteMurid {
  id: number;
  img: Phaser.GameObjects.Image;
  x: number;
  y: number;
}

export class TampilanKelas {
  readonly murid = new Map<number, SpriteMurid>();
  pemain!: Phaser.GameObjects.Image;
  pemainPos = { x: 0, y: 0 };
  temenPos = { x: 0, y: 0 };
  /** Posisi kertas temen di meja (buat garis lirikan). */
  kertasTemen = { x: 0, y: 0 };
  private jarum!: Phaser.GameObjects.Graphics;
  private teksJam!: Phaser.GameObjects.Text;
  private aura!: Phaser.GameObjects.Container;
  private label!: Phaser.GameObjects.Container;
  private zz?: Phaser.GameObjects.Text;
  private readonly scene: Phaser.Scene;
  readonly idPemain: number;
  readonly idTemen: number;

  constructor(scene: Phaser.Scene, dosen: Dosen, seed: number, murid: MuridSim[], idTemen: number) {
    this.scene = scene;
    this.idPemain = murid.find((m) => m.pemain)!.id;
    this.idTemen = idTemen;
    pasang(scene, 'ruang', 84, 22).setDepth(LAPIS.ruang);
    this.buatPapan(dosen);
    this.buatJam();
    teks(scene, 112, 674, 'keluar', 15, WARNA.tinta, FONT.badan, false).setDepth(LAPIS.papan);
    pasang(scene, 'meja-dosen', 374, 150).setDepth(LAPIS.mejaDosen);
    for (const [k, x, y] of [['tas-pink', 108, 376], ['tas-biru', 108, 520], ['tas-biru', 878, 468]] as const) {
      pasang(scene, k, x, y).setDepth(y);
    }
    const p = murid.find((m) => m.pemain)!;
    this.buatMeja(seed, p.kolom, p.baris);
    this.buatMurid(seed, murid);
    this.buatPenandaPemain();
  }

  // ---------------------------------------------------------------- papan
  private buatPapan(d: Dosen) {
    const s = this.scene;
    const L = LAPIS.papan;
    const [judul, ...baris] = d.papan;
    const tJudul = teks(s, 264, 40, judul, 19, WARNA.merah).setDepth(L).setAngle(-1);
    const g = s.add.graphics().setDepth(L);
    g.lineStyle(1.6, hex(WARNA.merah)).lineBetween(264, 64, 264 + Math.min(tJudul.width, 230), 63);
    baris.forEach((b, i) => {
      // baris "contoh: ... → hasil" bagian setelah panah ditulis merah
      const [kiri, kanan] = b.split(' → ');
      const y = [63, 90, 109][i] ?? 109;
      const t = teks(s, 266, y, kiri, i === 0 ? 22 : 16).setDepth(L);
      if (kanan) teks(s, 266 + t.width + 6, y, `→ ${kanan}`, 16, WARNA.merah).setDepth(L);
    });
    // label mading
    teks(s, 799, 62, 'UAS', 14).setOrigin(0.5).setAngle(-4).setDepth(L);
    teks(s, 847, 62, 'lomba', 14).setOrigin(0.5).setAngle(3).setDepth(L);
    pasang(s, `papan-${d.id}`, 500, 36).setDepth(L);
    teks(s, 727, 40, 'Sel, 8/12', 15).setOrigin(1, 0).setDepth(L);
    teks(s, 695, 88, 'UAS:', 15, WARNA.merah).setOrigin(0.5, 0).setDepth(L);
    teks(s, 695, 104, 'bab 1–5!!', 14, WARNA.merah).setOrigin(0.5, 0).setDepth(L);
    // label kecil di sketsa
    const lbl = (x: number, y: number, t: string, w: string = WARNA.tinta, u = 13) => teks(s, x, y, t, u, w).setOrigin(0.5).setDepth(L);
    if (d.id === 'dwi') {
      lbl(575, 92, '2', WARNA.merah); lbl(605, 92, '3', WARNA.merah); lbl(659, 102, 'x'); lbl(526, 46, 'y');
    } else if (d.id === 'r') {
      lbl(582, 72, 'VP', WARNA.tinta, 14); lbl(549, 112, 'biaya', WARNA.tinta, 12); lbl(617, 112, 'pendapatan', WARNA.tinta, 12);
    } else if (d.id === 'helen') {
      lbl(530, 108, 'A'); lbl(530, 91, 'B'); lbl(530, 74, 'C'); lbl(574, 62, 'push', WARNA.tinta, 12);
      lbl(582, 100, '1'); lbl(601, 100, '2'); lbl(620, 100, '3'); lbl(639, 100, '4');
    } else if (d.id === 'anit') {
      lbl(532, 70, '2', WARNA.tinta, 18); lbl(556, 70, '1', WARNA.tinta, 18); lbl(532, 96, '3', WARNA.tinta, 18); lbl(556, 96, '4', WARNA.tinta, 18);
      lbl(578, 83, '·', WARNA.tinta, 22);
      lbl(600, 70, 'a', WARNA.tinta, 18); lbl(626, 70, 'b', WARNA.tinta, 18); lbl(600, 96, 'c', WARNA.tinta, 18); lbl(626, 96, 'd', WARNA.tinta, 18);
    } else {
      ['5', '2', '8', '1', '4'].forEach((v, i) => lbl(524 + i * 27, 82, v, WARNA.tinta, 16));
      lbl(530, 58, 'a[ ]', WARNA.tinta, 14); lbl(596, 116, 'i', WARNA.merah, 15);
    }
  }

  private buatJam() {
    this.jarum = this.scene.add.graphics().setDepth(LAPIS.papan);
    this.teksJam = teks(this.scene, 176, 106, '07:30', 17).setOrigin(0.5, 0).setDepth(LAPIS.papan);
    this.aturJam(0);
  }

  /** Jam dinding ikut waktu ujian: 1 detik main = 1 menit di jam (mulai 07.30). */
  aturJam(detik: number) {
    const menitTotal = 7 * 60 + 30 + Math.floor(detik);
    const jam = Math.floor(menitTotal / 60) % 12;
    const menit = menitTotal % 60;
    const g = this.jarum.clear();
    const cx = 176, cy = 75;
    const aM = (menit / 60) * Math.PI * 2 - Math.PI / 2;
    const aJ = ((jam + menit / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    g.lineStyle(2.4, hex(WARNA.tinta)).lineBetween(cx, cy, cx + Math.cos(aJ) * 13, cy + Math.sin(aJ) * 13);
    g.lineStyle(2.2, hex(WARNA.merah)).lineBetween(cx, cy, cx + Math.cos(aM) * 20, cy + Math.sin(aM) * 20);
    g.fillStyle(hex(WARNA.tinta)).fillCircle(cx, cy, 2.5);
    this.teksJam.setText(`${String(Math.floor(menitTotal / 60)).padStart(2, '0')}:${String(menit).padStart(2, '0')}`);
  }

  // ---------------------------------------------------------------- meja & murid
  private buatMeja(seed: number, kolomPemain: number, barisPemain: number) {
    const R = buatRng(seed ^ 0x3e7a);
    for (let b = 0; b < BARIS_Y.length; b++) {
      for (let k = 0; k < KOLOM_X.length; k++) {
        const p = keLayar(KOLOM_X[k], BARIS_Y[b]);
        const mejaPemain = k === kolomPemain && b === barisPemain;
        const key = mejaPemain ? 'meja-temen' : `meja-${R.int(0, JUMLAH_VARIAN_MEJA - 1)}`;
        pasang(this.scene, key, p.x, p.y).setDepth(p.y + 12);
        if (mejaPemain) this.kertasTemen = { x: p.x + 44, y: p.y - 2 };
      }
    }
  }

  private buatMurid(seed: number, murid: MuridSim[]) {
    const R = buatRng(seed ^ 0xa11ce);
    // urutan varian diacak, supaya tidak ada dua murid kembar berdekatan
    const urut = Array.from({ length: JUMLAH_VARIAN_MURID }, (_, i) => i);
    for (let i = urut.length - 1; i > 0; i--) {
      const j = R.int(0, i);
      [urut[i], urut[j]] = [urut[j], urut[i]];
    }
    let n = 0;
    const tidur = R.int(0, murid.length - 1);
    for (const m of murid) {
      const p = keLayar(m.x, m.y);
      let key: string;
      if (m.id === this.idPemain) key = 'pemain-lurus';
      else if (m.id === this.idTemen) key = 'temen';
      else key = `murid-${urut[n++ % urut.length]}`;
      const img = pasang(this.scene, key, p.x, p.y).setDepth(p.y);
      this.murid.set(m.id, { id: m.id, img, x: p.x, y: p.y });
      if (m.id === this.idPemain) {
        this.pemain = img;
        this.pemainPos = p;
      }
      if (m.id === this.idTemen) this.temenPos = p;
      if (m.id === tidur && m.id !== this.idPemain && m.id !== this.idTemen) {
        this.zz = teks(this.scene, p.x + 16, p.y - 36, 'z Z', 20).setDepth(p.y + 1).setAngle(-10);
        this.scene.tweens.add({ targets: this.zz, y: p.y - 44, alpha: 0.4, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      }
    }
  }

  /** Tandai murid yang sudah tidak hadir dengan kursi kosong (tanpa animasi, mis. saat mulai ulang). */
  aturHadir(murid: MuridSim[]) {
    for (const m of murid) {
      const sp = this.murid.get(m.id);
      if (!sp || m.pemain) continue;
      if (!m.hadir && sp.img.texture.key !== 'kursi-kosong') sp.img.setTexture('kursi-kosong');
    }
  }

  /**
   * Murid keluar: badannya jalan lewat lorong terdekat → koridor belakang → pintu (kiri bawah).
   * Kursinya langsung jadi kosong. Diciduk = label merah "diciduk!".
   */
  keluar(m: MuridSim, sebab: 'selesai' | 'diciduk') {
    const sp = this.murid.get(m.id);
    if (!sp || m.pemain) return;
    const s = this.scene;
    const badan = s.add.image(sp.img.x, sp.img.y, sp.img.texture.key).setOrigin(sp.img.originX, sp.img.originY).setDepth(sp.y);
    sp.img.setTexture('kursi-kosong');
    if (this.zz && Math.abs(this.zz.x - sp.x - 16) < 2) this.zz.setVisible(false);
    const lorong = LORONG_X.reduce((a, b) => (Math.abs(b - m.x) < Math.abs(a - m.x) ? b : a));
    const titik = [keLayar(lorong, m.y), keLayar(lorong, 186), keLayar(0, 186)];
    const label = teks(s, sp.x, sp.y - 64, sebab === 'diciduk' ? 'diciduk!' : 'selesai', sebab === 'diciduk' ? 24 : 18, sebab === 'diciduk' ? WARNA.merah : WARNA.sub)
      .setOrigin(0.5).setDepth(LAPIS.efek - 5).setStroke('#FFFFFF', 4);
    s.tweens.add({ targets: label, y: label.y - 18, alpha: 0, delay: 900, duration: 900, onComplete: () => label.destroy() });
    // diciduk: berdiri dulu sebentar, kepala tertunduk
    const tunda = sebab === 'diciduk' ? 900 : 250;
    let tempuh = 0;
    let prev = { x: badan.x, y: badan.y };
    const tw = s.tweens.chain({
      targets: badan,
      delay: tunda,
      tweens: titik.map((t, i) => {
        const dari = i === 0 ? { x: badan.x, y: badan.y } : titik[i - 1];
        const L = Math.hypot(t.x - dari.x, t.y - dari.y);
        return { x: t.x, y: t.y - 18, duration: Math.max(120, L * 9), ease: 'Linear' };
      }),
      onUpdate: () => {
        tempuh += Math.hypot(badan.x - prev.x, badan.y - prev.y);
        prev = { x: badan.x, y: badan.y };
        badan.setDepth(badan.y + 18).setScale(1, 1 - Math.abs(Math.sin(tempuh * 0.12)) * 0.05); // tanpa rotasi (lihat DosenSprite)
      },
      onComplete: () => {
        s.tweens.add({ targets: badan, alpha: 0, duration: 250, onComplete: () => badan.destroy() });
      },
    });
    if (sebab === 'diciduk') s.tweens.add({ targets: badan, y: badan.y - 14, duration: 300, ease: 'Back.out' });
    void tw;
  }

  // ---------------------------------------------------------------- penanda pemain
  private buatPenandaPemain() {
    const s = this.scene;
    const { x, y } = this.pemainPos;
    // aura stabilo berdenyut (di belakang pemain)
    const g = s.add.graphics();
    g.lineStyle(10, hex(WARNA.stabilo), 0.75).strokeEllipse(0, 0, 76, 80);
    g.lineStyle(2, hex(WARNA.stabiloGelap), 1);
    const pts: Phaser.Math.Vector2[] = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const r = 1 + Math.sin(i * 2.3) * 0.03;
      pts.push(new Phaser.Math.Vector2(Math.cos(a) * 42 * r, Math.sin(a) * 44 * r));
    }
    g.strokePoints(pts, true);
    this.aura = s.add.container(x, y + 12, [g]).setDepth(y - 0.5);
    s.tweens.add({ targets: this.aura, scale: 1.08, alpha: 0.75, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    // label "kamu" yang mantul
    const b = s.add.graphics();
    b.fillStyle(hex(WARNA.stabilo)).lineStyle(2, hex(WARNA.tinta));
    b.beginPath();
    b.moveTo(-28, -12); b.lineTo(28, -13); b.lineTo(27, 9); b.lineTo(8, 10); b.lineTo(0, 20); b.lineTo(-8, 10); b.lineTo(-27, 10);
    b.closePath(); b.fillPath(); b.strokePath();
    const t = teks(s, 0, -2, 'kamu', 20).setOrigin(0.5);
    this.label = s.add.container(x, y - 58, [b, t]).setDepth(LAPIS.hud - 10);
    s.tweens.add({ targets: this.label, y: y - 64, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    // kilau
    [[34, -18, 1], [-36, 6, 0.7], [32, 30, 0.7]].forEach(([dx, dy, sk], i) => {
      const k = pasang(s, 'kilau', x + dx, y + dy).setScale(sk).setDepth(y + 2);
      s.tweens.add({ targets: k, scale: sk * 0.3, alpha: 0.2, angle: 45, duration: 600, yoyo: true, repeat: -1, delay: i * 260, ease: 'Sine.inOut' });
    });
  }
}
