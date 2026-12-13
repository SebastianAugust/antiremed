/**
 * Layar HD. Semua kode posisi tetap memakai koordinat logika 1280×720; file ini yang memetakannya ke piksel layar asli.
 *
 * - RES = lebar game di layar (piksel fisik, sudah termasuk devicePixelRatio) / 1280, dijepit 1..3.
 *   Kanvas = 1280·RES × 720·RES, jadi 1 piksel kanvas = 1 piksel layar (tidak di-stretch browser).
 * - Tiap kamera di-zoom RES (plugin scene `PluginLayar` buat kamera utama, aturKamera() buat kamera tambahan).
 * - Teks (`scene.add.text`) otomatis jadi TeksHd: digambar di resolusi RES, ukuran logikanya sama.
 * - Tekstur kanvas (SVG, kertas miring) dibuat RES× lebih besar lewat pasangTekstur(); ukuran logikanya sama.
 * - Jendela di-resize / pindah monitor: kanvas & kamera langsung ikut, teks & tekstur digambar ulang setelah diam sebentar.
 *
 * Debug: ?res=1 memaksa RES (1 = tampilan lama yang buram).
 */
import Phaser from 'phaser';

export const LEBAR = 1280;
export const TINGGI = 720;
const RES_MIN = 1;
const RES_MAKS = 3;

interface Ukuran {
  res: number;
  /** Ukuran kanvas (piksel). */
  w: number;
  h: number;
  /** Ukuran & posisi kanvas di halaman (piksel CSS). */
  cssW: number;
  kiri: number;
  atas: number;
}

const wadah = () => document.getElementById('game')!;

function ukur(): Ukuran | null {
  const k = wadah().getBoundingClientRect();
  if (k.width < 1 || k.height < 1) return null;
  const dpr = window.devicePixelRatio || 1;
  // dihitung dalam piksel fisik bulat supaya kanvas pas 1:1 dan tidak jatuh di setengah piksel
  const pw = Math.round(k.width * dpr);
  const ph = Math.round(k.height * dpr);
  const skala = Math.min(pw / LEBAR, ph / TINGGI);
  const tampilW = Math.max(1, Math.round(LEBAR * skala));
  const tampilH = Math.max(1, Math.round(TINGGI * skala));
  const paksa = Number(new URLSearchParams(location.search).get('res'));
  const res = Phaser.Math.Clamp(paksa || tampilW / LEBAR, RES_MIN, RES_MAKS);
  return {
    res,
    w: Math.round(LEBAR * res),
    h: res * LEBAR === tampilW ? tampilH : Math.round(TINGGI * res),
    cssW: tampilW / dpr,
    kiri: Math.floor((pw - tampilW) / 2) / dpr,
    atas: Math.floor((ph - tampilH) / 2) / dpr,
  };
}

let kini: Ukuran = ukur() ?? { res: 1, w: LEBAR, h: TINGGI, cssW: LEBAR, kiri: 0, atas: 0 };

/** Faktor render sekarang: piksel kanvas per satuan logika. */
export const res = () => kini.res;

/** Potongan config Phaser: kanvas awal + skala manual (Phaser cuma memasang, hitungannya di sini). */
export const skalaAwal = (): Phaser.Types.Core.ScaleConfig => ({
  mode: Phaser.Scale.NONE, autoCenter: Phaser.Scale.NO_CENTER, width: kini.w, height: kini.h, zoom: kini.cssW / kini.w,
});

// ------------------------------------------------------------------ kamera

/** Jendela kamera dalam koordinat logika: kotak di layar, titik dunia di tengahnya, zoom logika. */
export interface Pandangan {
  x: number; y: number; w: number; h: number;
  tengahX: number; tengahY: number;
  zoom?: number;
}

const UTUH: Pandangan = { x: 0, y: 0, w: LEBAR, h: TINGGI, tengahX: LEBAR / 2, tengahY: TINGGI / 2 };
const pandangan = new WeakMap<Phaser.Cameras.Scene2D.Camera, Pandangan>();

/** Pasang jendela kamera pakai koordinat logika. Ikut menyesuaikan kalau ukuran layar berubah. */
export function aturKamera(kam: Phaser.Cameras.Scene2D.Camera, p: Pandangan) {
  pandangan.set(kam, p);
  const r = kini.res;
  if (p === UTUH) kam.setViewport(0, 0, kini.w, kini.h);
  else {
    // tepi dibulatkan ke piksel; ukurannya dihitung dari tepi supaya kamera bersebelahan tidak bercelah
    const x = Math.round(p.x * r);
    const y = Math.round(p.y * r);
    kam.setViewport(x, y, Math.round((p.x + p.w) * r) - x, Math.round((p.y + p.h) * r) - y);
  }
  kam.setZoom(r * (p.zoom ?? 1));
  // Pusat jendela setelah pembulatan bisa geser < 1 piksel dari pusat logika: koreksi supaya isinya tetap pas.
  const geser = (awal: number, ukuran: number, mulai: number, panjang: number) => (mulai + panjang / 2 - (awal + ukuran / 2) * r) / kam.zoom;
  kam.centerOn(p.tengahX + geser(p.x, p.w, kam.x, kam.width), p.tengahY + geser(p.y, p.h, kam.y, kam.height));
  return kam;
}

/** Plugin scene: tiap scene mulai, kamera utamanya langsung menampilkan 1280×720 logika. */
export class PluginLayar extends Phaser.Plugins.ScenePlugin {
  boot() {
    this.systems!.events.on(Phaser.Scenes.Events.START, () => aturKamera(this.systems!.cameras.main, UTUH));
  }
}

/** Layar goyang. Phaser mengalikan goyangan dengan lebar kanvas DAN zoom → dibagi RES supaya kuatnya sama di semua layar. */
export function goyangLayar(s: Phaser.Scene, ms: number, kuat: number) {
  s.cameras.main.shake(ms, kuat / kini.res);
}

// ------------------------------------------------------------------ teks & tekstur

type Bergambar = Phaser.GameObjects.Image | Phaser.GameObjects.Text;

/**
 * Objek digambar tepat 1 piksel tekstur = 1 piksel layar & tidak diputar? Kalau ya, sudutnya dibulatkan ke piksel,
 * soalnya posisi pecahan (mis. 10,4) bikin gambar dihaluskan = kelihatan agak buram.
 */
function pasSatuSatu(o: Bergambar, kam: Phaser.Cameras.Scene2D.Camera) {
  let skala = kam.zoom;
  for (let p: Phaser.GameObjects.Container | null = o.parentContainer; p; p = p.parentContainer) {
    if (p.rotation !== 0 || p.scaleX !== p.scaleY) return false;
    skala *= p.scaleX;
  }
  return o.rotation === 0 && o.scaleX === o.scaleY && Math.abs(o.scaleX * skala - o.frame.source.resolution) < 1e-4;
}

/** Aktifkan pembulatan piksel (lihat pasSatuSatu) buat gambar yang diam. */
export function tajamkan<T extends Phaser.GameObjects.Image>(img: T): T {
  img.willRoundVertices = (kam) => pasSatuSatu(img, kam);
  return img;
}

/**
 * Teks Phaser di resolusi layar + RUANG TINTA di keempat sisi.
 *
 * Phaser membuat kanvas teks selebar `measureText().width` (lebar maju huruf). Tinta huruf tulisan tangan menjorok
 * keluar dari angka itu (ekor kanan "0", "t", "i"; ekor kiri "j"; bawah "g"), jadi terpotong di tepi kanvas.
 * Di sini kanvasnya digambar lebih besar, lalu frame-nya digeser balik (trim negatif): `width`, `height`, origin,
 * dan hit area tetap ukuran logika lama, jadi tidak ada teks yang pindah tempat.
 */
export class TeksHd extends Phaser.GameObjects.Text {
  constructor(s: Phaser.Scene, x: number, y: number, isi: string | string[], gaya?: Phaser.Types.GameObjects.Text.TextStyle) {
    super(s, x, y, isi, { ...gaya, resolution: kini.res });
  }

  updateText() {
    const st = this.style;
    const r = st.resolution || 1;
    const huruf = (st as unknown as { metrics: { fontSize: number } }).metrics.fontSize;
    // dibulatkan ke piksel kanvas supaya hurufnya tetap pas 1:1 dengan layar
    const ruang = Math.ceil((huruf * 0.35 + st.strokeThickness) * r) / r;
    const p = this.padding as { left: number; top: number; right: number; bottom: number };
    const asli = { ...p };
    const { fixedWidth, fixedHeight, backgroundColor } = st;
    p.left += ruang; p.right += ruang; p.top += ruang; p.bottom += ruang;
    if (fixedWidth) st.fixedWidth = fixedWidth + ruang * 2;
    if (fixedHeight) st.fixedHeight = fixedHeight + ruang * 2;
    st.backgroundColor = null as unknown as string; // latar cuma selebar kotak teks, digambar di bawah
    super.updateText();
    Object.assign(p, asli);
    st.fixedWidth = fixedWidth;
    st.fixedHeight = fixedHeight;
    st.backgroundColor = backgroundColor;

    this.width -= ruang * 2;
    this.height -= ruang * 2;
    this.updateDisplayOrigin();
    if (this.input && !this.input.customHitArea) {
      this.input.hitArea.width = this.width;
      this.input.hitArea.height = this.height;
    }

    const kanvas = this.canvas;
    if (backgroundColor) {
      const c = this.context;
      c.save();
      c.globalCompositeOperation = 'destination-over';
      c.fillStyle = backgroundColor;
      c.fillRect(ruang * r, ruang * r, this.width * r, this.height * r);
      c.restore();
      const rd = this.renderer as Phaser.Renderer.WebGL.WebGLRenderer;
      if (rd?.gl) this.frame.source.glTexture = rd.canvasToTexture(kanvas, this.frame.source.glTexture!, true);
    }
    // RES pecahan → ukuran kanvas dipotong browser ke bilangan bulat, tapi frame-nya tetap pecahan (teks jadi melar
    // tipis = buram). Samakan frame dengan ukuran kanvas yang sebenarnya, lalu geser sejauh ruang tinta.
    this.frame.setSize(kanvas.width, kanvas.height);
    this.frame.source.updateSize(kanvas.width, kanvas.height);
    this.frame.setTrim(this.width, this.height, -ruang, -ruang, kanvas.width / r, kanvas.height / r);
    return this;
  }

  willRoundVertices(kam: Phaser.Cameras.Scene2D.Camera) {
    return pasSatuSatu(this, kam);
  }
}

// semua `scene.add.text(...)` memakai TeksHd
Phaser.GameObjects.GameObjectFactory.remove('text');
Phaser.GameObjects.GameObjectFactory.register('text', function (this: Phaser.GameObjects.GameObjectFactory, x: number, y: number, isi: string | string[], gaya?: Phaser.Types.GameObjects.Text.TextStyle) {
  return this.existing(new TeksHd(this.scene, x, y, isi, gaya));
});

/**
 * Daftarkan (atau perbarui di tempat) tekstur dari kanvas yang digambar r× lebih besar dari ukuran logika w×h.
 * Buat sprite-nya, ukuran tekstur tetap w×h: setScale/origin/setDisplaySize tidak perlu diubah.
 */
export function pasangTekstur(textures: Phaser.Textures.TextureManager, key: string, kanvas: HTMLCanvasElement, w: number, h: number, r: number) {
  let t: Phaser.Textures.Texture;
  if (textures.exists(key)) {
    t = textures.get(key);
    t.source[0].updateSource(kanvas);
  } else {
    t = textures.create(key, kanvas as unknown as HTMLImageElement, kanvas.width, kanvas.height)!;
    t.add('__BASE', 0, 0, 0, w, h);
  }
  t.source[0].resolution = r;
  const f = t.get('__BASE');
  f.setSize(w, h);
  f.setCutSize(kanvas.width, kanvas.height);
}

// ------------------------------------------------------------------ perubahan ukuran layar

const pendengar = new Set<(r: number) => void>();

/** Dipanggil setelah RES berubah & jendelanya sudah diam (buat menggambar ulang tekstur). Mengembalikan fungsi lepas. */
export function saatResBerubah(f: (r: number) => void) {
  pendengar.add(f);
  return () => void pendengar.delete(f);
}

function segarkanTeks(daftar: Phaser.GameObjects.GameObject[]) {
  for (const o of daftar) {
    if (o instanceof Phaser.GameObjects.Container) segarkanTeks(o.list);
    else if (o instanceof TeksHd) o.setResolution(kini.res);
  }
}

/** Panggil sekali setelah `new Phaser.Game(...)`. */
export function pasangLayar(game: Phaser.Game) {
  let resGambar = kini.res;
  let jeda = 0;

  const gambarUlang = () => {
    if (kini.res === resGambar) return;
    resGambar = kini.res;
    for (const s of game.scene.getScenes(false)) if (s.sys.displayList) segarkanTeks(s.children.list);
    for (const f of [...pendengar]) f(kini.res);
  };

  const terapkan = () => {
    const u = ukur();
    if (!u) return;
    kini = u;
    const gaya = game.canvas.style;
    gaya.marginLeft = `${u.kiri}px`;
    gaya.marginTop = `${u.atas}px`;
    if (game.scale.width !== u.w || game.scale.height !== u.h) game.scale.setGameSize(u.w, u.h);
    game.scale.setZoom(u.cssW / u.w);
    for (const s of game.scene.getScenes(false)) {
      for (const kam of s.cameras?.cameras ?? []) {
        const p = pandangan.get(kam);
        if (p) aturKamera(kam, p);
      }
    }
    window.clearTimeout(jeda);
    jeda = window.setTimeout(gambarUlang, 250);
  };

  const mulai = () => {
    terapkan();
    new ResizeObserver(terapkan).observe(wadah());
    window.addEventListener('resize', terapkan);
    // pindah monitor / zoom browser: DPR berubah walau ukuran CSS-nya bisa tetap
    const pantauDpr = () => {
      matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`).addEventListener('change', () => {
        terapkan();
        pantauDpr();
      }, { once: true });
    };
    pantauDpr();
  };
  if (game.isBooted) mulai();
  else game.events.once(Phaser.Core.Events.READY, mulai);
}
