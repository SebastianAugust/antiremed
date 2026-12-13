/**
 * Kertas/kartu/sticky note yang MIRING, digambar miring langsung di tekstur (canvas 2D),
 * BUKAN sprite yang diputar saat runtime. Alasannya: sprite/teks yang di-setAngle kadang tergambar
 * bolong-bolong di renderer software (SwiftShader) — lihat catatan di DosenSprite & HANDOFF.
 *
 * Cara pakai:
 *   const m = new Miring(scene, x, y, w, h, -1);      // kotak w×h di (x,y), miring −1°
 *   m.kartu();                                         // latar kartu putih bergaris tinta
 *   m.teks(30, 20, 'Kampanye', 44);                    // teks di koordinat lokal kartu
 *   m.jadi();                                          // bikin tekstur + image
 *   const p = m.titik(120, 300);                       // posisi layar buat tombol interaktif
 */
import Phaser from 'phaser';
import { FONT, WARNA } from '../config/tema';
import { pasangTekstur, res, saatResBerubah, tajamkan } from './layar';
import { gayaTeks } from './ui';

let nomor = 0;

export class Miring {
  /** Konteks 2D koordinat lokal kartu. Semua perintahnya dicatat, supaya bisa digambar ulang di resolusi lain. */
  readonly ctx: CanvasRenderingContext2D;
  private asli!: CanvasRenderingContext2D;
  private kanvas!: HTMLCanvasElement;
  private readonly langkah: ((c: CanvasRenderingContext2D) => void)[] = [];
  private readonly pad: number;
  private readonly rad: number;
  img?: Phaser.GameObjects.Image;
  private readonly s: Phaser.Scene;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;

  constructor(s: Phaser.Scene, x: number, y: number, w: number, h: number, derajat: number) {
    this.s = s;
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.rad = (derajat * Math.PI) / 180;
    this.pad = Math.ceil(Math.max(w, h) * Math.abs(Math.sin(this.rad)) / 2) + 14;
    this.siapkan();
    this.ctx = this.perekam();
  }

  /** Kanvas baru di resolusi layar sekarang (RES × ukuran logika). */
  private siapkan() {
    const r = res();
    this.kanvas = document.createElement('canvas');
    this.kanvas.width = Math.ceil((this.w + this.pad * 2) * r);
    this.kanvas.height = Math.ceil((this.h + this.pad * 2) * r);
    const ctx = this.kanvas.getContext('2d')!;
    ctx.scale(r, r);
    ctx.translate(this.pad + this.w / 2, this.pad + this.h / 2);
    ctx.rotate(this.rad);
    ctx.translate(-this.w / 2, -this.h / 2);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    this.asli = ctx;
  }

  private jalan(f: (c: CanvasRenderingContext2D) => void) {
    this.langkah.push(f);
    f(this.asli);
  }

  private perekam(): CanvasRenderingContext2D {
    type Bebas = Record<PropertyKey, unknown>;
    return new Proxy({} as CanvasRenderingContext2D, {
      get: (_, k) => {
        const v = (this.asli as unknown as Bebas)[k];
        if (typeof v !== 'function') return v;
        return (...a: unknown[]) => this.jalan((c) => void (c as unknown as Record<PropertyKey, (...x: unknown[]) => unknown>)[k](...a));
      },
      set: (_, k, v) => {
        this.jalan((c) => void ((c as unknown as Bebas)[k] = v));
        return true;
      },
    });
  }

  /** Posisi layar dari koordinat lokal kartu. */
  titik(lx: number, ly: number) {
    const dx = lx - this.w / 2;
    const dy = ly - this.h / 2;
    const c = Math.cos(this.rad);
    const sn = Math.sin(this.rad);
    return { x: this.x + this.w / 2 + dx * c - dy * sn, y: this.y + this.h / 2 + dx * sn + dy * c };
  }

  /** Lebar teks kalau ditulis dengan teks() (buat cek muat atau tidak). */
  ukur(isi: string, ukuran: number, font: string = FONT.judul, tebal = true) {
    const t = new Phaser.GameObjects.Text(this.s, 0, 0, isi, gayaTeks(ukuran, WARNA.tinta, font, tebal));
    const w = t.width;
    t.destroy();
    return w;
  }

  /** Teks memakai gaya & font yang sama dengan teks Phaser (ui.teks). Mengembalikan ukurannya. */
  teks(lx: number, ly: number, isi: string, ukuran: number, warna: string = WARNA.tinta, font: string = FONT.judul,
    tebal = true, lebarBungkus = 0, ox = 0, oy = 0) {
    const t = new Phaser.GameObjects.Text(this.s, 0, 0, isi, gayaTeks(ukuran, warna, font, tebal, lebarBungkus));
    const w = t.width;
    const h = t.height;
    // Hurufnya ditulis langsung ke kertas (bukan menempel bitmap teks) supaya tetap tajam walau miring.
    // Tata letaknya persis Phaser.Text: padding, lalu baris setinggi metrics.fontSize, garis dasar = ascent.
    const baris = t.getWrappedText(isi);
    const m = t.getTextMetrics() as { ascent: number; fontSize: number };
    const { left, top } = t.padding as { left: number; top: number };
    const huruf = t.context.font;
    this.jalan((c) => {
      c.save();
      c.font = huruf;
      c.fillStyle = warna;
      c.textBaseline = 'alphabetic';
      baris.forEach((b, i) => c.fillText(b, lx - ox * w + left, ly - oy * h + top + Math.round(i * m.fontSize + m.ascent)));
      c.restore();
    });
    t.destroy();
    return { w, h };
  }

  /** Bayangan tipis + kertas. */
  latar(isi: string, garis: string | null = WARNA.tinta, tebal = 2.4, radius = 14, bayangan = 0.08) {
    const c = this.ctx;
    if (bayangan > 0) {
      c.fillStyle = `rgba(0,0,0,${bayangan})`;
      jalurKotak(c, 6, 7, this.w, this.h, radius);
      c.fill();
    }
    c.fillStyle = isi;
    jalurKotak(c, 0, 0, this.w, this.h, radius);
    c.fill();
    if (garis) {
      c.strokeStyle = garis;
      c.lineWidth = tebal;
      jalurKotak(c, 0, 0, this.w, this.h, radius, true);
      c.stroke();
    }
    return this;
  }

  /** Kartu putih bergaris tinta (gaya tampil/ui.kartu). */
  kartu(isi = '#FFFFFF', garis: string = WARNA.tinta) {
    return this.latar(isi, garis);
  }

  /** Selotip di atas kartu. */
  selotip(lx: number, ly: number, w = 110, h = 28, warna = 'rgba(255,224,102,0.85)') {
    const c = this.ctx;
    c.fillStyle = warna;
    c.beginPath();
    c.moveTo(lx, ly + 2);
    c.lineTo(lx + w, ly);
    c.lineTo(lx + w - 1, ly + h);
    c.lineTo(lx + 1, ly + h + 1);
    c.closePath();
    c.fill();
    return this;
  }

  garis(x1: number, y1: number, x2: number, y2: number, warna: string = WARNA.tinta, tebal = 2, putus: number[] = []) {
    const c = this.ctx;
    c.strokeStyle = warna;
    c.lineWidth = tebal;
    c.setLineDash(putus);
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.stroke();
    c.setLineDash([]);
    return this;
  }

  /** Garis buku tulis horizontal + margin (buat kertas nilai). */
  garisBuku(jarak: number, mulai: number, marginX: number | null) {
    const c = this.ctx;
    c.strokeStyle = WARNA.garisBuku;
    c.lineWidth = 1;
    for (let yy = mulai; yy < this.h; yy += jarak) {
      c.beginPath();
      c.moveTo(0, yy);
      c.lineTo(this.w, yy);
      c.stroke();
    }
    if (marginX !== null) this.garis(marginX, 0, marginX, this.h, WARNA.margin, 2);
    return this;
  }

  /** Selesai menggambar: jadi tekstur + image di scene. Tekstur dihapus saat scene mati. */
  jadi(depth = 0) {
    const key = `miring-${nomor++}`;
    const textures = this.s.textures;
    // ukuran logika sama dengan dulu (dibulatkan ke atas), jadi origin 0,5 tidak bergeser
    const pasang = () => pasangTekstur(textures, key, this.kanvas, Math.ceil(this.w + this.pad * 2), Math.ceil(this.h + this.pad * 2), res());
    pasang();
    this.img = tajamkan(this.s.add.image(this.x - this.pad, this.y - this.pad, key).setOrigin(0, 0).setDepth(depth));
    const lepas = saatResBerubah(() => {
      this.siapkan();
      for (const f of this.langkah) f(this.asli);
      pasang();
    });
    this.s.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      lepas();
      if (this.s.textures.exists(key)) this.s.textures.remove(key);
    });
    return this.img;
  }
}

/** Kotak sudut membulat yang sedikit tidak simetris (gaya tangan). */
export function jalurKotak(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, wobble = false) {
  const rr = [r, r * 0.65, r * 0.93, r * 0.72].map((v) => Math.min(v, w / 2, h / 2));
  const k = wobble ? 0.8 : 0;
  c.beginPath();
  c.moveTo(x + rr[0], y);
  c.quadraticCurveTo(x + w / 2, y - k, x + w - rr[1], y);
  c.quadraticCurveTo(x + w, y, x + w, y + rr[1]);
  c.quadraticCurveTo(x + w + k, y + h / 2, x + w, y + h - rr[2]);
  c.quadraticCurveTo(x + w, y + h, x + w - rr[2], y + h);
  c.quadraticCurveTo(x + w / 2, y + h + k, x + rr[3], y + h);
  c.quadraticCurveTo(x, y + h, x, y + h - rr[3]);
  c.quadraticCurveTo(x - k, y + h / 2, x, y + rr[0]);
  c.quadraticCurveTo(x, y, x + rr[0], y);
  c.closePath();
}
