/**
 * HUD kanan (mockup 01): judul + waktu, kartu nilai (garis C/B/A), curiga, panik (sebab + efek),
 * zoom kertas temen (goyang saat panik), 6 slot skill.
 */
import Phaser from 'phaser';
import type { Dosen } from '../config/dosen';
import { SKILL } from '../config/skill';
import { labelTuts, pengaturan } from '../simpan';
import { FONT, TARGET, WARNA, hex } from '../config/tema';
import { buatRng, caraNyontek, hurufNilai } from '../sim';
import type { CaraNyontek, StatusSim } from '../sim';
import { arsir, kotakPutus, kotakTangan } from './coret';
import { LAPIS } from './peta';

const X = 920;
const W = 336;
const BAR = { x: X + 18, w: W - 36 };

type Gaya = Phaser.Types.GameObjects.Text.TextStyle;
const gaya = (ukuran: number, warna: string = WARNA.tinta, font: string = FONT.judul, tebal = true): Gaya => ({
  fontFamily: font, fontSize: `${ukuran}px`, fontStyle: tebal ? 'bold' : 'normal', color: warna,
});

interface Slot {
  bg: Phaser.GameObjects.Graphics;
  tutup: Phaser.GameObjects.Graphics;
  wadah: Phaser.GameObjects.Container;
  hitung: Phaser.GameObjects.Text;
  nama: Phaser.GameObjects.Text;
  kunci: string;
}

export class Hud {
  private readonly s: Phaser.Scene;
  private readonly g: Phaser.GameObjects.Graphics; // bar-bar (digambar ulang kalau berubah)
  private readonly teksWaktu: Phaser.GameObjects.Text;
  private readonly teksNilai: Phaser.GameObjects.Text;
  private readonly teksHuruf: Phaser.GameObjects.Text;
  private readonly lingkarHuruf: Phaser.GameObjects.Graphics;
  private readonly bintang: Phaser.GameObjects.Graphics;
  private readonly teksCuriga: Phaser.GameObjects.Text;
  private readonly teksSebab: Phaser.GameObjects.Text;
  private readonly teksEfek: Phaser.GameObjects.Text;
  private readonly zoom: Phaser.GameObjects.Container;
  private readonly zoomLabel: Phaser.GameObjects.Text;
  private readonly zoomIsi: Phaser.GameObjects.Text;
  private readonly zoomKertas: Phaser.GameObjects.Graphics;
  private readonly slot: Slot[] = [];
  private jawaban: string[];
  private akhir = '';
  private cara: CaraNyontek | null = null;

  /** Objek bagian skill (disembunyikan di mode HP: skill pindah ke jempol kiri). */
  private readonly bagianSkill: (Phaser.GameObjects.Text | Phaser.GameObjects.Container)[] = [];

  constructor(scene: Phaser.Scene, d: Dosen, seed: number, skill: readonly string[], judul?: [string, string]) {
    this.s = scene;
    const D = LAPIS.hud;
    const R = buatRng(seed ^ 0x2b1d);
    this.jawaban = Array.from({ length: 40 }, () => R.pick(['A', 'B', 'C', 'D']));
    const statis = scene.add.graphics().setDepth(D);

    // ---- judul & waktu
    scene.add.text(X, 10, judul?.[0] ?? d.ujian, gaya(judul && judul[0].length > 16 ? 32 : 38)).setDepth(D);
    scene.add.text(X + 1, 52, judul?.[1] ?? `${d.nama} · ${d.tandaSingkat}`, gaya(15, WARNA.sub, FONT.badan, false)).setDepth(D);
    this.teksWaktu = scene.add.text(X + W, 14, '', gaya(42, WARNA.merah)).setOrigin(1, 0).setDepth(D);

    // ---- nilai
    kotakTangan(statis, X, 83, W, 115, 0xffffff, hex(WARNA.tinta));
    scene.add.text(X + 18, 100, 'nilai', gaya(17, WARNA.tinta, FONT.badan)).setDepth(D);
    this.teksNilai = scene.add.text(X + 268, 120, '0', gaya(46)).setOrigin(1, 0.5).setDepth(D);
    this.lingkarHuruf = scene.add.graphics().setDepth(D);
    this.teksHuruf = scene.add.text(X + 296, 120, 'E', gaya(24, WARNA.merah, FONT.marker, false)).setOrigin(0.5).setDepth(D + 1);
    this.bintang = scene.add.graphics().setDepth(D + 1);
    for (const [huruf, v] of Object.entries(TARGET)) {
      const bx = BAR.x + (BAR.w * v) / 100;
      scene.add.text(bx + 9, 184, huruf, gaya(13, WARNA.tinta, FONT.badan, false)).setOrigin(0, 0.5).setDepth(D);
    }

    // ---- curiga
    statis.fillStyle(0xfff6f6).fillRoundedRect(X, 210, W, 68, 10);
    statis.lineStyle(2, hex(WARNA.merah));
    kotakPutus(statis, X, 210, W, 68);
    scene.add.text(X + 18, 220, 'curiga', gaya(17, WARNA.merah, FONT.badan)).setDepth(D);
    this.teksCuriga = scene.add.text(X + W - 18, 220, '0%', gaya(15, WARNA.merah, FONT.badan)).setOrigin(1, 0).setDepth(D);

    // ---- panik
    statis.fillStyle(0xfff6ec).fillRoundedRect(X, 290, W, 90, 10);
    statis.lineStyle(2, hex(WARNA.panik));
    kotakPutus(statis, X, 290, W, 90);
    scene.add.text(X + 18, 300, 'panik', gaya(17, WARNA.panik, FONT.badan)).setDepth(D);
    this.teksSebab = scene.add.text(X + W - 18, 304, '', gaya(12, WARNA.panik, FONT.badan, false)).setOrigin(1, 0).setDepth(D);
    this.teksEfek = scene.add.text(X + 18, 350, '', gaya(12, WARNA.panik, FONT.badan, false)).setDepth(D);

    // ---- zoom kertas temen
    kotakTangan(statis, X, 390, W, 113, 0xffffff, hex(WARNA.tinta));
    this.zoomLabel = scene.add.text(X + 18, 396, 'zoom: kertas temen', gaya(13, WARNA.tinta, FONT.badan, false)).setDepth(D);
    this.zoomKertas = scene.add.graphics();
    this.zoomIsi = scene.add.text(0, 0, '', { ...gaya(26), lineSpacing: -4 }).setOrigin(0, 0.5);
    this.zoom = scene.add.container(X + W / 2 + 4, 458, [this.zoomKertas, this.zoomIsi]).setDepth(D);

    // ---- skill
    this.bagianSkill.push(
      scene.add.text(X, 512, 'skill', gaya(17, WARNA.tinta, FONT.badan)).setDepth(D),
      scene.add.text(X + W, 516, `tahan ${labelTuts(pengaturan().tuts.nyontek)} = nyontek`, gaya(13, WARNA.tinta, FONT.badan, false)).setOrigin(1, 0).setDepth(D),
    );
    for (let i = 0; i < 6; i++) this.buatSlot(i, skill[i]);

    this.g = scene.add.graphics().setDepth(D);
  }

  private buatSlot(i: number, id: string | undefined) {
    const s = this.s;
    const w = 106;
    const h = 56;
    const x = X + (i % 3) * 115;
    const y = 546 + Math.floor(i / 3) * 66;
    const bg = s.add.graphics();
    const tutup = s.add.graphics();
    const hitung = s.add.text(17, 30, '', gaya(17, WARNA.tinta)).setOrigin(0.5);
    const badge = s.add.graphics();
    badge.fillStyle(hex(WARNA.tinta)).fillCircle(2, 2, 10);
    const huruf = s.add.text(2, 2, labelTuts(pengaturan().tuts.skill[i] ?? ''), gaya(13, '#FFFFFF', FONT.badan)).setOrigin(0.5);
    const sk = id ? SKILL.find((k) => k.id === id) : undefined;
    if (!sk) {
      bg.lineStyle(1.6, hex(WARNA.sub), 0.6);
      kotakPutus(bg, 0, 0, w, h, 6, 5);
      const kosong = s.add.text(w / 2, h / 2, 'kosong', gaya(14, WARNA.sub, FONT.badan, false)).setOrigin(0.5).setAlpha(0.6);
      const wadah = s.add.container(x, y, [bg, kosong, badge, huruf]).setDepth(LAPIS.hud);
      this.bagianSkill.push(wadah);
      this.slot.push({ bg, tutup, wadah, hitung, nama: kosong, kunci: '' });
      return;
    }
    kotakTangan(bg, 0, 0, w, h, 0xffffff, hex(WARNA.tinta), 2.2);
    const ikon = s.add.image(17, 30, `ikon-${sk.id}`).setScale(0.85);
    const nama = s.add.text(34, 8, sk.label, gaya(18));
    // nama panjang ("buang bukti") dikecilkan sampai muat di dalam kartu
    for (let u = 17; u >= 13 && nama.width > w - 39; u--) nama.setFontSize(u);
    const ket = s.add.text(34, 28, sk.ket, { ...gaya(11, WARNA.tinta, FONT.badan, false), wordWrap: { width: w - 38 } });
    const wadah = s.add.container(x, y, [bg, ikon, nama, ket, tutup, hitung, badge, huruf]).setDepth(LAPIS.hud);
    this.bagianSkill.push(wadah);
    this.slot.push({ bg, tutup, wadah, hitung, nama, kunci: '' });
  }

  /** cooldown 0..1 (1 = baru dipakai) = jarum jam di ikon + sisa detik; habis = dicoret; aktif = disorot stabilo. */
  aturSlot(i: number, cooldown: number, sisaDetik: number, habis: boolean, aktif: boolean) {
    const sl = this.slot[i];
    if (!sl || sl.nama.text === 'kosong') return;
    const kunci = `${Math.ceil(sisaDetik)}|${habis}|${aktif}|${Math.round(cooldown * 40)}`;
    if (kunci === sl.kunci) return;
    sl.kunci = kunci;
    const g = sl.tutup.clear();
    sl.hitung.setText('');
    if (habis) {
      g.fillStyle(0xf1f3fa, 0.9).fillRect(1, 1, 104, 54);
      g.lineStyle(2, hex(WARNA.sub), 0.9);
      kotakPutus(g, 0, 0, 106, 56, 6, 5);
      g.lineStyle(2, hex(WARNA.sub)).lineBetween(32, 18, 100, 15);
      sl.nama.setAlpha(0.5);
      return;
    }
    if (aktif) {
      g.fillStyle(hex(WARNA.stabilo), 0.45).fillRoundedRect(2, 2, 102, 52, 9);
    }
    if (cooldown > 0) {
      g.fillStyle(0xffffff, 0.55).fillRect(2, 2, 102, 52);
      g.fillStyle(hex(WARNA.tinta), 0.3);
      g.slice(17, 30, 16, -Math.PI / 2, -Math.PI / 2 + cooldown * Math.PI * 2, false).fillPath();
      g.lineStyle(1.4, hex(WARNA.tinta), 0.6).strokeCircle(17, 30, 16);
      sl.hitung.setText(String(Math.ceil(sisaDetik)));
    }
  }

  sembunyikanSkill() {
    for (const o of this.bagianSkill) o.setVisible(false);
  }

  /** Slot ditolak (masih cooldown / habis): goyang kecil. */
  tolakSlot(i: number) {
    const w = this.slot[i]?.wadah;
    if (w) this.s.tweens.add({ targets: w, x: w.x + 4, duration: 50, yoyo: true, repeat: 2 });
  }

  /** Kedip kecil saat tombol slot ditekan. */
  tekanSlot(i: number) {
    const w = this.slot[i]?.wadah;
    if (w) this.s.tweens.add({ targets: w, y: w.y + 3, duration: 70, yoyo: true });
  }

  perbarui(st: StatusSim) {
    const menit = Math.floor(st.sisa / 60);
    const detik = Math.floor(st.sisa % 60);
    this.teksWaktu.setText(`${menit}:${String(detik).padStart(2, '0')}`);
    this.teksWaktu.setScale(st.sisa < 10 ? 1 + Math.abs(Math.sin(st.waktu * 6)) * 0.08 : 1);

    // nilai
    const n = Math.floor(st.nilai);
    this.teksNilai.setText(String(n));
    const huruf = hurufNilai(st.nilai);
    if (this.teksHuruf.text !== huruf) {
      this.teksHuruf.setText(huruf);
      this.s.tweens.add({ targets: this.teksHuruf, scale: { from: 1.6, to: 1 }, duration: 260, ease: 'Back.out' });
    }
    this.lingkarHuruf.clear().lineStyle(2.6, hex(WARNA.merah)).strokeEllipse(X + 296, 120, 42, 40);

    const kunci = `${n}|${Math.round(st.curiga)}|${Math.round(st.panik)}|${st.sebabPanik.join()}|${st.blank > 0}`;
    if (kunci !== this.akhir) {
      this.akhir = kunci;
      this.gambarBar(st);
    }
    this.perbaruiZoom(st);
    const e = st.efek;
    const aktif: Record<string, boolean> = {
      pulpen: e.aman > 0, kode: e.kode > 0, nanya: e.sibuk > 0, buang: e.beku > 0 || e.perisai, alarm: e.alarm > 0, toilet: e.toilet > 0,
    };
    st.skill.forEach((k, i) => this.aturSlot(i, k.maks ? k.sisa / k.maks : 0, k.sisa, k.habis, !!aktif[k.id]));
  }

  private gambarBar(st: StatusSim) {
    const g = this.g.clear();
    const bar = (y: number, h: number, v: number, warna: string, isi: 'arsir' | 'penuh', latar: number) => {
      g.fillStyle(latar).fillRoundedRect(BAR.x, y, BAR.w, h, h / 2);
      const w = Math.max(0, (BAR.w * v) / 100);
      if (w > 1) {
        if (isi === 'penuh') {
          g.fillStyle(hex(warna), 0.55).fillRoundedRect(BAR.x, y, w, h, Math.min(h / 2, w / 2));
          g.fillStyle(hex(warna), 1).fillRoundedRect(BAR.x + w * 0.35, y, w * 0.65, h, Math.min(h / 2, w / 3));
        } else {
          g.lineStyle(2.4, hex(warna));
          arsir(g, [{ x: BAR.x + 2, y: y + 2 }, { x: BAR.x + w, y: y + 2 }, { x: BAR.x + w, y: y + h - 2 }, { x: BAR.x + 2, y: y + h - 2 }], 4.5, -55);
          g.lineStyle(2, hex(warna)).lineBetween(BAR.x + w, y + 2, BAR.x + w, y + h - 2);
        }
      }
      g.lineStyle(2.2, hex(warna)).strokeRoundedRect(BAR.x, y, BAR.w, h, h / 2);
    };
    // nilai + garis target C/B/A
    bar(146, 24, st.nilai, WARNA.tinta, 'arsir', 0xffffff);
    const b = this.bintang.clear();
    for (const v of Object.values(TARGET)) {
      const bx = BAR.x + (BAR.w * v) / 100;
      g.lineStyle(1.6, hex(WARNA.merah), 0.8).lineBetween(bx, 142, bx, 174);
      const capai = st.nilai >= v;
      bintang(b, bx, 184, 6, capai ? hex(WARNA.stabilo) : 0xffffff);
    }
    // curiga
    bar(248, 18, st.curiga, WARNA.merah, 'arsir', 0xffffff);
    this.teksCuriga.setText(`${Math.round(st.curiga)}%`);
    // panik
    bar(326, 18, st.panik, WARNA.panik, 'penuh', 0xffffff);
    const sebab = [...st.sebabPanik, `${Math.round(st.panik)}%`].join(' · ');
    this.teksSebab.setText(sebab);
    const lambat = Math.round(st.panik * 0.5);
    this.teksEfek.setText(st.blank > 0 ? 'BLANK! otak kosong sebentar...' : lambat >= 1 ? `nilai naik ${lambat}% lebih lambat` : 'masih tenang');
  }

  private perbaruiZoom(st: StatusSim) {
    const cara = caraNyontek(st.nilai);
    if (cara !== this.cara) {
      this.cara = cara;
      this.gambarKertas(cara);
    }
    // isi jawaban: makin tinggi nilai makin banyak yang kebaca
    // 5 nomor terakhir; nomor yang lagi dicontek = "??"
    const kebaca = Math.min(this.jawaban.length - 1, Math.floor(st.nilai / 2.5));
    const awal = Math.max(0, kebaca - 4);
    const baris: string[] = [];
    for (let i = awal; i < awal + 5; i++) {
      baris.push(`${i + 1}. ${i < kebaca ? this.jawaban[i] : i === kebaca ? '??' : '__'}`);
    }
    let isi = `${baris.slice(0, 3).join('  ')}\n${baris.slice(3).join('  ')}`;
    if (cara === 'hp') isi = `${baris.slice(1, 3).join('  ')}\n${baris.slice(3, 5).join('  ')}`;
    if (this.zoomIsi.text !== isi) this.zoomIsi.setText(isi);
    // goyang makin parah kalau panik (tampilan saja, boleh pakai Math.random)
    const k = Math.pow(st.panik / 100, 1.5);
    const blank = st.blank > 0;
    this.zoom.setPosition(X + W / 2 + 4 + (Math.random() - 0.5) * 10 * k, 458 + (Math.random() - 0.5) * 6 * k);
    this.zoom.setAngle((cara === 'hp' ? 0 : -1.5) + (Math.random() - 0.5) * 4 * k);
    this.zoomIsi.setAlpha(blank ? 0.15 : 1 - k * 0.35);
  }

  private gambarKertas(cara: CaraNyontek) {
    const g = this.zoomKertas.clear();
    if (cara === 'hp') {
      this.zoomLabel.setText('zoom: layar HP (grup kelas)');
      g.fillStyle(hex('#2B3A67')).fillRoundedRect(-120, -44, 240, 88, 14);
      g.fillStyle(hex('#E8F4FF')).fillRoundedRect(-112, -38, 224, 76, 8);
      g.fillStyle(0xffffff).lineStyle(1.4, hex(WARNA.tinta)).fillRoundedRect(-104, -32, 170, 64, { tl: 10, tr: 10, br: 10, bl: 2 });
      g.strokeRoundedRect(-104, -32, 170, 64, { tl: 10, tr: 10, br: 10, bl: 2 });
      this.zoomIsi.setPosition(-94, 0).setFontSize(22);
    } else if (cara === 'kertas') {
      this.zoomLabel.setText('zoom: kertas contekan');
      g.fillStyle(0xfffbe0).lineStyle(1.6, hex(WARNA.tinta));
      g.fillRect(-110, -42, 220, 84).strokeRect(-110, -42, 220, 84);
      g.lineStyle(1, hex(WARNA.margin)).lineBetween(-92, -42, -92, 42);
      this.zoomIsi.setPosition(-84, 0).setFontSize(24);
    } else {
      this.zoomLabel.setText('zoom: kertas temen');
      g.fillStyle(0xffffff).lineStyle(1.6, hex('#B8C2DC'));
      g.fillRect(-124, -42, 248, 84).strokeRect(-124, -42, 248, 84);
      g.lineStyle(1, hex(WARNA.garisBuku));
      for (let y = -26; y < 42; y += 17) g.lineBetween(-124, y, 124, y);
      this.zoomIsi.setPosition(-104, 0).setFontSize(26);
    }
  }
}

function bintang(g: Phaser.GameObjects.Graphics, x: number, y: number, r: number, isi: number) {
  const pts: Phaser.Math.Vector2[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    pts.push(new Phaser.Math.Vector2(x + Math.cos(a) * rr, y + Math.sin(a) * rr));
  }
  g.fillStyle(isi).fillPoints(pts, true);
  g.lineStyle(1.2, hex(WARNA.tinta)).strokePoints(pts, true);
}
