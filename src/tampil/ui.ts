/** Potongan UI gaya buku tulis yang dipakai beberapa layar (menu, ketahuan, hasil, dst). */
import Phaser from 'phaser';
import { FONT, WARNA, hex } from '../config/tema';
import { pengaturan } from '../simpan';
import { suara } from '../suara/Suara';

/** Pengali ukuran teks isi (Kalam) kalau pengaturan "ukuran teks: besar". Judul tidak diperbesar. */
export const skalaTeks = (font: string) => (font === FONT.badan && pengaturan().teksBesar ? 1.15 : 1);

export function gayaTeks(ukuran: number, warna: string = WARNA.tinta, font: string = FONT.judul, tebal = true, lebarBungkus = 0): Phaser.Types.GameObjects.Text.TextStyle {
  const u = Math.round(ukuran * skalaTeks(font));
  return {
    fontFamily: font, fontSize: `${u}px`, fontStyle: tebal ? 'bold' : 'normal', color: warna,
    // glyph tulisan tangan (Caveat) suka menjorok keluar kotak → beri ruang biar huruf terakhir tidak kepotong
    padding: { left: 2, right: Math.ceil(u * 0.25), top: 2, bottom: 2 },
    ...(lebarBungkus ? { wordWrap: { width: lebarBungkus } } : {}),
  };
}

export const teks = (
  s: Phaser.Scene, x: number, y: number, isi: string, ukuran: number,
  warna: string = WARNA.tinta, font: string = FONT.judul, tebal = true, lebarBungkus = 0,
) => s.add.text(x, y, isi, gayaTeks(ukuran, warna, font, tebal, lebarBungkus));

/** Latar kertas bergaris + margin merah. */
export function latarBuku(s: Phaser.Scene, latar: string = WARNA.kertas) {
  s.cameras.main.setBackgroundColor(latar);
  const g = s.add.graphics();
  g.lineStyle(1, hex(WARNA.garisBuku));
  for (let y = 31; y < 720; y += 32) g.lineBetween(0, y, 1280, y);
  g.lineStyle(2, hex(WARNA.margin)).lineBetween(64, 0, 64, 720);
  return g;
}

/** Judul halaman "Pengaturan  ditulis di halaman belakang buku" (mockup 14–16). */
export function judulHalaman(s: Phaser.Scene, judul: string, sub: string) {
  const t = teks(s, 98, 24, judul, 58);
  teks(s, 98 + t.width + 6, 52, sub, 19, WARNA.sub, FONT.badan, false);
  return t;
}

/** Lingkaran tangan (dobel, sedikit tidak rapi) — buat huruf nilai dilingkari. */
export function lingkaranTangan(g: Phaser.GameObjects.Graphics, x: number, y: number, rx: number, ry: number, tebal = 4) {
  const titik: Phaser.Math.Vector2[] = [];
  const n = 40;
  for (let i = 0; i <= n + 6; i++) {
    const a = -1.9 + (i / n) * Math.PI * 2;
    const k = 1 + 0.025 * Math.sin(i * 0.45) + (i > n ? 0.05 * ((i - n) / 6) : 0);
    titik.push(new Phaser.Math.Vector2(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k));
  }
  g.lineStyle(tebal, hex(WARNA.merah)).strokePoints(titik, false);
}

/** Versi canvas 2D dari lingkaranTangan (buat kertas miring). */
export function lingkaranKanvas(c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, tebal = 4, warna: string = WARNA.merah) {
  const n = 40;
  c.strokeStyle = warna;
  c.lineWidth = tebal;
  c.beginPath();
  for (let i = 0; i <= n + 6; i++) {
    const a = -1.9 + (i / n) * Math.PI * 2;
    const k = 1 + 0.025 * Math.sin(i * 0.45) + (i > n ? 0.05 * ((i - n) / 6) : 0);
    const px = x + Math.cos(a) * rx * k;
    const py = y + Math.sin(a) * ry * k;
    if (i === 0) c.moveTo(px, py);
    else c.lineTo(px, py);
  }
  c.stroke();
}

export type GayaTombol = 'stabilo' | 'garis' | 'tinta' | 'merah';

/** Tombol lonjong tulisan tangan. */
export function tombolLonjong(s: Phaser.Scene, x: number, y: number, w: number, h: number, label: string, gaya: GayaTombol, aksi: () => void) {
  const g = s.add.graphics();
  const isi = gaya === 'stabilo' ? hex(WARNA.stabilo) : gaya === 'tinta' ? hex(WARNA.tinta) : 0xffffff;
  const garis = gaya === 'merah' ? hex(WARNA.merah) : hex(WARNA.tinta);
  g.fillStyle(isi).fillEllipse(0, 0, w, h, 96);
  g.lineStyle(2.4, garis).strokeEllipse(0, 0, w, h, 96);
  const t = teks(s, 0, 0, label, Math.round(h * 0.5), gaya === 'tinta' ? '#FFFFFF' : gaya === 'merah' ? WARNA.merah : WARNA.tinta).setOrigin(0.5);
  const c = s.add.container(x, y, [g, t]);
  const zona = s.add.zone(x, y, w, h).setInteractive({ useHandCursor: true });
  zona.on('pointerover', () => c.setScale(1.05));
  zona.on('pointerout', () => c.setScale(1));
  zona.on('pointerdown', () => {
    suara.klik();
    aksi();
  });
  c.setData('zona', zona);
  return c;
}

/** Tombol kotak kecil (pilihan "normal | besar", tuts). aktif = isi tinta. */
export function tombolKotak(s: Phaser.Scene, x: number, y: number, w: number, h: number, label: string, aktif: boolean, aksi: () => void, ukuran = 16) {
  const g = s.add.graphics();
  const t = teks(s, 0, 0, label, ukuran, aktif ? '#FFFFFF' : WARNA.tinta, FONT.badan, true).setOrigin(0.5);
  const gambar = (on: boolean) => {
    g.clear();
    g.fillStyle(on ? hex(WARNA.tinta) : 0xffffff).fillRoundedRect(-w / 2, -h / 2, w, h, 9);
    g.lineStyle(2, hex(WARNA.tinta)).strokeRoundedRect(-w / 2, -h / 2, w, h, 9);
    t.setColor(on ? '#FFFFFF' : WARNA.tinta);
  };
  gambar(aktif);
  const c = s.add.container(x, y, [g, t]);
  const zona = s.add.zone(x, y, w, h).setInteractive({ useHandCursor: true });
  zona.on('pointerdown', () => {
    suara.klik();
    aksi();
  });
  return { c, gambar, teks: t, zona };
}

/** Tautan bergaris bawah (menu bawah: KHS & IPK, pencapaian, pengaturan). */
export function tautan(s: Phaser.Scene, x: number, y: number, label: string, aksi: () => void, ukuran = 21, warna: string = WARNA.tinta) {
  const t = teks(s, x, y, label, ukuran, warna, FONT.badan, false).setOrigin(0, 0.5);
  const g = s.add.graphics();
  g.lineStyle(1.6, hex(warna)).lineBetween(x + 2, y + ukuran * 0.62, x + t.width - ukuran * 0.25, y + ukuran * 0.6);
  t.setInteractive({ useHandCursor: true }).on('pointerdown', () => {
    suara.klik();
    aksi();
  });
  t.on('pointerover', () => t.setColor(WARNA.merah));
  t.on('pointerout', () => t.setColor(warna));
  return t;
}

/** Kotak kartu putih dengan sudut tangan. */
export function kartu(s: Phaser.Scene, x: number, y: number, w: number, h: number, isi = 0xffffff, garis: string = WARNA.tinta) {
  const g = s.add.graphics();
  g.fillStyle(isi).fillRoundedRect(x, y, w, h, 14);
  g.lineStyle(2.4, hex(garis)).strokeRoundedRect(x, y, w, h, 14);
  return g;
}

export function bintang(jumlah: number): string {
  return '★'.repeat(jumlah) + '☆'.repeat(3 - jumlah);
}

/** Saklar bulat (mockup 16): kuning = nyala. */
export function saklar(s: Phaser.Scene, x: number, y: number, nyala: boolean, ubah: (v: boolean) => void) {
  const g = s.add.graphics();
  let v = nyala;
  const gambar = () => {
    g.clear();
    g.fillStyle(v ? hex(WARNA.stabilo) : 0xffffff).fillRoundedRect(x - 27, y - 15, 54, 30, 15);
    g.lineStyle(2.2, hex(WARNA.tinta)).strokeRoundedRect(x - 27, y - 15, 54, 30, 15);
    g.fillStyle(hex(WARNA.tinta)).fillCircle(v ? x + 12 : x - 12, y, 10);
  };
  gambar();
  s.add.zone(x, y, 60, 36).setInteractive({ useHandCursor: true }).on('pointerdown', () => {
    v = !v;
    suara.klik();
    gambar();
    ubah(v);
  });
  return g;
}

/** Penggeser 0..1 (mockup 16: musik/efek). */
export function penggeser(s: Phaser.Scene, x: number, y: number, w: number, nilai: number, ubah: (v: number) => void, label?: Phaser.GameObjects.Text) {
  const g = s.add.graphics();
  let v = nilai;
  const gambar = () => {
    g.clear();
    g.lineStyle(6, hex(WARNA.garisBuku)).lineBetween(x, y, x + w, y);
    g.lineStyle(6, hex(WARNA.tinta)).lineBetween(x, y, x + w * v, y);
    g.fillStyle(hex(WARNA.stabilo)).fillCircle(x + w * v, y, 13);
    g.lineStyle(2.2, hex(WARNA.tinta)).strokeCircle(x + w * v, y, 13);
    label?.setText(`${Math.round(v * 100)}%`);
  };
  gambar();
  const z = s.add.zone(x + w / 2, y, w + 30, 36).setInteractive({ useHandCursor: true, draggable: false });
  const atur = (p: Phaser.Input.Pointer) => {
    v = Phaser.Math.Clamp((p.worldX - x) / w, 0, 1);
    v = Math.round(v * 20) / 20;
    gambar();
    ubah(v);
  };
  z.on('pointerdown', atur);
  z.on('pointermove', (p: Phaser.Input.Pointer) => {
    if (p.isDown) atur(p);
  });
  return g;
}

/**
 * Kotak ketik HTML di atas kanvas (Phaser tidak punya input teks). Posisi dalam koordinat game 1280×720,
 * ikut skala kanvas. Dihapus otomatis saat scene mati.
 */
export function kotakKetik(s: Phaser.Scene, x: number, y: number, w: number, h: number, awal: string, opsi: {
  maks?: number; huruf?: number; saatEnter?: (v: string) => void; saatUbah?: (v: string) => void; placeholder?: string; kapital?: boolean;
} = {}) {
  const el = document.createElement('input');
  el.type = 'text';
  el.value = awal;
  el.maxLength = opsi.maks ?? 16;
  el.placeholder = opsi.placeholder ?? '';
  el.autocomplete = 'off';
  el.spellcheck = false;
  Object.assign(el.style, {
    position: 'absolute', border: 'none', borderBottom: `2.5px solid ${WARNA.tinta}`, background: 'transparent',
    color: WARNA.tinta, fontFamily: FONT.judul, fontWeight: '700', outline: 'none', padding: '0 4px', margin: '0',
    boxSizing: 'border-box', textTransform: opsi.kapital ? 'uppercase' : 'none', zIndex: '5',
  } satisfies Partial<CSSStyleDeclaration>);
  document.body.appendChild(el);
  const tempatkan = () => {
    const r = s.game.canvas.getBoundingClientRect();
    const k = r.width / 1280;
    el.style.left = `${r.left + x * k}px`;
    el.style.top = `${r.top + y * k}px`;
    el.style.width = `${w * k}px`;
    el.style.height = `${h * k}px`;
    el.style.fontSize = `${(opsi.huruf ?? 28) * k}px`;
  };
  tempatkan();
  s.scale.on(Phaser.Scale.Events.RESIZE, tempatkan);
  window.addEventListener('resize', tempatkan);
  // tombol keyboard Phaser jangan ikut bereaksi saat mengetik
  const henti = (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === 'Enter') opsi.saatEnter?.(el.value);
  };
  el.addEventListener('keydown', henti);
  el.addEventListener('keyup', (e) => e.stopPropagation());
  el.addEventListener('input', () => opsi.saatUbah?.(el.value));
  const hapus = () => {
    window.removeEventListener('resize', tempatkan);
    s.scale.off(Phaser.Scale.Events.RESIZE, tempatkan);
    el.remove();
  };
  s.events.once(Phaser.Scenes.Events.SHUTDOWN, hapus);
  return el;
}

/** Pindah scene dengan sapuan kertas singkat. */
export function pindah(s: Phaser.Scene, ke: string, data?: object) {
  if (s.registry.get('pindah')) return;
  s.registry.set('pindah', true);
  const r = s.add.rectangle(640, 360, 1280, 720, hex(WARNA.kertas)).setDepth(9999).setAlpha(0);
  s.tweens.add({
    targets: r, alpha: 1, duration: pengaturan().kurangiGerak ? 1 : 140,
    onComplete: () => {
      s.registry.set('pindah', false);
      s.scene.start(ke, data);
    },
  });
}
