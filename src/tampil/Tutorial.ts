/**
 * Tutorial Level 0 (mockup 11), diajarin sambil main lawan Pak R versi latihan:
 * 1 tahan buat nyontek → 2 kenali tanda → 3 lepas pas dia noleh (slow-motion pertama + "LEPAS SEKARANG!")
 * → 4 pake skill (pulpen & muka polos) → 5 kejar nilai C.
 * Petunjuk = sticky note kuning + panah ke bagian layar yang dibahas.
 */
import Phaser from 'phaser';
import { FONT, WARNA, hex } from '../config/tema';
import type { Peristiwa, StatusSim } from '../sim';
import { TARGET } from '../sim';
import { gayaTeks } from './ui';
import { labelTuts, pengaturan } from '../simpan';

type Langkah = 1 | 2 | 3 | 4 | 5 | 6;

const D = 4000;

export class Tutorial {
  private readonly s: Phaser.Scene;
  private readonly hp: boolean;
  private langkah: Langkah = 1;
  private readonly note: Phaser.GameObjects.Container;
  private readonly noteBg: Phaser.GameObjects.Graphics;
  private readonly noteNomor: Phaser.GameObjects.Text;
  private readonly noteTeks: Phaser.GameObjects.Text;
  private readonly panah: Phaser.GameObjects.Graphics;
  private readonly lepas: Phaser.GameObjects.Text;
  private readonly pemain: { x: number; y: number };
  /** Pengali kecepatan waktu (slow-motion). */
  skala = 1;
  private sudahSlow = false;
  private lewat = 0;
  private skillDipakai = false;

  constructor(s: Phaser.Scene, pemain: { x: number; y: number }, hp: boolean) {
    this.s = s;
    this.hp = hp;
    this.pemain = pemain;
    this.noteBg = s.add.graphics();
    this.noteNomor = s.add.text(22, 20, '', gayaTeks(18, '#FFFFFF', FONT.badan, true)).setOrigin(0.5);
    this.noteTeks = s.add.text(42, 8, '', gayaTeks(19, WARNA.tinta, FONT.judul, true, 250));
    this.note = s.add.container(0, 0, [this.noteBg, this.noteNomor, this.noteTeks]).setDepth(D);
    this.panah = s.add.graphics().setDepth(D);
    this.lepas = s.add.text(493, 300, 'LEPAS SEKARANG!', gayaTeks(64, WARNA.merah, FONT.marker, false))
      .setOrigin(0.5).setDepth(D + 1).setStroke('#FFFFFF', 8).setVisible(false);
    this.tampil();
  }

  private isi(): { teks: string; x: number; y: number; ke: { x: number; y: number } | null } {
    const p = this.pemain;
    const tombol = this.hp ? 'tombol TAHAN' : labelTuts(pengaturan().tuts.nyontek);
    switch (this.langkah) {
      case 1: return { teks: `Tahan ${tombol} buat nyontek. Selama ditahan, nilai naik... curiga juga ikut naik pelan.`, x: p.x + 70, y: p.y - 170, ke: { x: p.x + 14, y: p.y - 30 } };
      case 2: return { teks: 'Pak R lagi main HP. Perhatiin: sebelum ngelirik, dia NARUH HP dulu. Itu tandanya!', x: 560, y: 190, ke: { x: 500, y: 196 } };
      case 3: return { teks: 'Tuh, HP-nya turun! Lepas tombol sebelum sorotnya nyampe ke kamu.', x: 560, y: 190, ke: { x: 500, y: 196 } };
      case 4: return {
        teks: this.hp ? 'Curiga udah naik? Pencet skill di kiri: "mikir" (curiga −40) atau "pulpen" (dosen noleh).' : `Curiga udah naik? Pencet ${labelTuts(pengaturan().tuts.skill[1])} = muka polos (curiga −40), atau ${labelTuts(pengaturan().tuts.skill[0])} = jatuhin pulpen (dosen noleh 4 dtk).`,
        x: 560, y: 470, ke: this.hp ? null : { x: 900, y: 600 },
      };
      case 5: return { teks: `Sip! Sekarang kejar nilai C (${TARGET.C}). Lewat garis C = lulus. B dan A buat bintang.`, x: 560, y: 120, ke: { x: 900, y: 150 } };
      default: return { teks: '', x: 0, y: 0, ke: null };
    }
  }

  private tampil() {
    const t = this.isi();
    if (!t.teks) {
      this.note.setVisible(false);
      this.panah.clear();
      return;
    }
    this.noteNomor.setText(String(Math.min(this.langkah, 5)));
    this.noteTeks.setText(t.teks);
    const w = 310;
    const h = Math.max(70, this.noteTeks.height + 18);
    const g = this.noteBg.clear();
    g.fillStyle(0x000000, 0.08).fillRect(5, 6, w, h);
    g.fillStyle(hex('#FFF4B8')).fillRect(0, 0, w, h);
    g.fillStyle(0xffffff, 0.6).fillRect(w / 2 - 40, -10, 80, 20);
    g.fillStyle(hex(WARNA.tinta)).fillCircle(22, 20, 14);
    // jaga note tetap di dalam kelas
    const x = Phaser.Math.Clamp(t.x, 96, 890 - w);
    const y = Phaser.Math.Clamp(t.y, 30, 690 - h);
    this.note.setPosition(x, y).setVisible(true).setAlpha(0);
    this.s.tweens.add({ targets: this.note, alpha: 1, duration: 200 });
    const pa = this.panah.clear();
    if (t.ke) {
      // panah dari tepi note terdekat ke sasaran
      const dari = { x: Phaser.Math.Clamp(t.ke.x, x, x + w), y: Phaser.Math.Clamp(t.ke.y, y, y + h) };
      if (Math.hypot(dari.x - t.ke.x, dari.y - t.ke.y) > 20) {
        pa.lineStyle(3, hex(WARNA.merah));
        const mx = (dari.x + t.ke.x) / 2 + 20;
        const my = (dari.y + t.ke.y) / 2 - 20;
        const kurva = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(dari.x, dari.y), new Phaser.Math.Vector2(mx, my), new Phaser.Math.Vector2(t.ke.x, t.ke.y));
        kurva.draw(pa, 24);
        const a = Math.atan2(t.ke.y - my, t.ke.x - mx);
        pa.lineBetween(t.ke.x, t.ke.y, t.ke.x - Math.cos(a - 0.5) * 14, t.ke.y - Math.sin(a - 0.5) * 14);
        pa.lineBetween(t.ke.x, t.ke.y, t.ke.x - Math.cos(a + 0.5) * 14, t.ke.y - Math.sin(a + 0.5) * 14);
      }
    }
  }

  private ke(l: Langkah) {
    if (l === this.langkah) return;
    this.langkah = l;
    this.lewat = 0;
    this.tampil();
  }

  /** Dipanggil tiap frame. dt detik nyata. */
  perbarui(st: StatusSim, ev: Peristiwa[], dt: number) {
    this.lewat += dt;
    for (const e of ev) {
      if (e.jenis === 'skill' && e.ok) this.skillDipakai = true;
      if (e.jenis === 'tanda' && this.langkah <= 3) {
        this.ke(3);
        if (!this.sudahSlow) {
          this.sudahSlow = true;
          this.skala = 0.3;
        }
      }
      if (e.jenis === 'selesaiLirik' && this.langkah === 3) {
        this.skala = 1;
        this.ke(4);
      }
    }
    if (this.langkah === 1 && st.nilai >= 6) this.ke(2);
    // slow-motion: "LEPAS SEKARANG!" kalau masih nahan
    const bahaya = this.skala < 1 && (st.dosen.fase === 'tanda' || st.dosen.fase === 'lirik');
    this.lepas.setVisible(bahaya && st.tahan);
    if (this.lepas.visible) this.lepas.setScale(1 + Math.abs(Math.sin(st.waktu * 8)) * 0.06);
    if (this.skala < 1 && st.dosen.fase === 'santai' && this.langkah === 3 && this.lewat > 1) this.skala = 1;
    if (this.langkah === 4 && (this.skillDipakai || this.lewat > 14)) this.ke(5);
    if (this.langkah === 5 && st.nilai >= TARGET.C) this.ke(6);
  }
}
