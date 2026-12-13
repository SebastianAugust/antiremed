/**
 * Daftar semua tekstur hasil generator SVG + cara memuatnya ke Phaser.
 * SVG dibuat saat runtime → blob URL → canvas di resolusi layar → tekstur. Titik asal (origin) tiap tekstur
 * disimpan di ASAL supaya sprite bisa dipasang pakai pasang().
 */
import Phaser from 'phaser';
import { buatRng } from '../sim/rng.ts';
import {
  GAYA, SPEK_TEMEN, WARNA_BAJU, WARNA_HIJAB, WARNA_RAMBUT,
  svgContekan, svgHp, svgKeringat, svgKilau, svgKursiKosong, svgMeja, svgMejaDosen, svgMurid,
  svgPemain, svgRuang, svgTas, svgCoretanPapan,
} from './kelas.ts';
import type { DefSvg, SpekMurid } from './kelas.ts';
import { pasangTekstur, res, saatResBerubah, tajamkan } from '../tampil/layar';
import { SKALA_DOSEN, SKALA_MURID } from '../tampil/peta.ts';
import { svgIkonSkill } from './ikon.ts';
import { svgDosen } from './dosen.ts';
import { svgKetahuan } from './ketahuan.ts';

export const JUMLAH_VARIAN_MURID = 20;
export const JUMLAH_VARIAN_MEJA = 6;

const ASAL = new Map<string, [number, number]>();

function semuaDef(): DefSvg[] {
  const defs: DefSvg[] = [svgRuang(), svgMejaDosen(), svgKeringat(), svgKilau(), svgContekan(), svgHp(), svgKursiKosong(SKALA_MURID)];
  for (const pose of ['lurus', 'noleh', 'nunduk'] as const) defs.push(svgPemain(pose, SKALA_MURID));
  defs.push(svgMurid('temen', 77, SPEK_TEMEN, SKALA_MURID));
  // variasi murid: baju × gaya × warna rambut, diacak sekali dengan seed tetap
  const R = buatRng(2026);
  for (let i = 0; i < JUMLAH_VARIAN_MURID; i++) {
    const gaya = GAYA[i % GAYA.length];
    const spek: SpekMurid = {
      baju: WARNA_BAJU[(i * 5 + R.int(0, 5)) % WARNA_BAJU.length],
      gaya,
      rambut: R.pick(WARNA_RAMBUT),
      hijab: R.pick(WARNA_HIJAB),
    };
    defs.push(svgMurid(`murid-${i}`, 100 + i, spek, SKALA_MURID));
  }
  for (let i = 0; i < JUMLAH_VARIAN_MEJA; i++) defs.push(svgMeja(`meja-${i}`, 300 + i, false));
  defs.push(svgMeja('meja-temen', 399, true));
  defs.push(svgTas('tas-pink', '#F7C6D9'), svgTas('tas-biru', '#B9C6E4'));
  // ikon dipakai kecil (slot) & besar (kartu pilih skill, tirai toilet): dua tekstur, soalnya mengecilkan yang besar jadi kasar
  for (const d of svgIkonSkill()) defs.push(d, { ...d, key: `${d.key}-besar` });
  for (const id of ['r', 'dwi', 'helen', 'anit', 'akmal']) defs.push(svgCoretanPapan(id));
  defs.push(...svgDosen(), ...svgKetahuan());
  return defs;
}

/** Skala tampil terbesar tiap tekstur (setScale di kode tampilan). Rasternya RES × angka ini, jadi pas 1:1 di layar. */
function skalaTampil(key: string): number {
  if (key === 'ikon-toilet-besar') return 3; // tirai izin toilet
  if (key.startsWith('ikon-')) return key.endsWith('-besar') ? 1.5 : 0.9;
  if (key === 'ikon') return 0.75;
  if (key.startsWith('d-')) return key.endsWith('-angkat-besar') ? 0.74 : SKALA_DOSEN;
  if (key === 'kt-pemain') return 1.2;
  if (key.startsWith('kt-')) return 0.8;
  if (key === 'contekan') return 1.3;
  if (key === 'hp') return 1.2;
  return 1;
}

/** Batas sisi tekstur & total piksel semua tekstur SVG (4 byte/piksel di GPU). HP dikasih jatah lebih kecil. */
const SISI_MAKS = 4096;
const PIKSEL_MAKS = { hp: 24e6, desktop: 64e6 };

const ukuranSvg = (svg: string): [number, number] => {
  const m = /<svg[^>]*?width="([\d.]+)"[^>]*?height="([\d.]+)"/.exec(svg)!;
  return [Math.ceil(Number(m[1])), Math.ceil(Number(m[2]))];
};

/** RES dasar buat raster, diturunkan kalau total tekstur melewati jatah memori. */
function resRaster(ukuran: { key: string; w: number; h: number }[]): number {
  const hp = matchMedia('(pointer: coarse)').matches;
  const luas = ukuran.reduce((n, u) => n + u.w * u.h * skalaTampil(u.key) ** 2, 0);
  return Math.min(res(), Math.sqrt((hp ? PIKSEL_MAKS.hp : PIKSEL_MAKS.desktop) / luas));
}

let giliran = 0;
let resTerpasang = 0;
let pengawas = false;

/**
 * Rasterisasi semua SVG hasil generator jadi tekstur di resolusi layar (RES × skala tampil); ukuran logikanya tetap.
 * Panggil (await) di create() BootScene. Saat RES berubah jauh (> 8%) atau konteks WebGL pulih, digambar ulang sendiri.
 *
 * KENAPA tidak pakai this.load.svg(): loader Phaser mengunggah elemen <img> SVG langsung ke WebGL,
 * padahal Chrome merasterisasi SVG per petak secara malas → tekstur kadang terunggah setengah jadi
 * (bug "kepala Pak Akmal hilang di lorong kiri": potongan persegi sprite hilang). drawImage ke
 * canvas 2D setelah img.decode() selalu menggambar SVG utuh.
 */
export async function rasterSemuaSvg(scene: Phaser.Scene, progres?: (p: number) => void) {
  const game = scene.game;
  const logo = scene.cache.text.get('svg-ikon') as string;
  if (!pengawas) {
    pengawas = true;
    const ulang = () => void raster(game, logo);
    saatResBerubah((r) => Math.abs(r / resTerpasang - 1) > 0.08 && ulang());
    if (game.renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer) game.renderer.on(Phaser.Renderer.Events.RESTORE_WEBGL, ulang);
  }
  await raster(game, logo, progres);
}

async function raster(game: Phaser.Game, logo: string, progres?: (p: number) => void) {
  const nomor = ++giliran;
  const defs = [...semuaDef(), { key: 'ikon', svg: logo, ox: 0.5, oy: 0.5 }].map((d) => {
    const [w, h] = d.key === 'ikon' ? [128, 128] : ukuranSvg(d.svg);
    return { ...d, w, h };
  });
  const webgl = game.renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer;
  const sisiMaks = webgl ? Math.min(SISI_MAKS, (game.renderer as Phaser.Renderer.WebGL.WebGLRenderer).getMaxTextureSize()) : SISI_MAKS;
  resTerpasang = res();
  const dasar = resRaster(defs);
  let selesai = 0;
  await Promise.all(defs.map(async (d) => {
    ASAL.set(d.key, [d.ox, d.oy]);
    const r = Math.min(dasar * skalaTampil(d.key), sisiMaks / Math.max(d.w, d.h));
    // ukuran SVG-nya sendiri dibesarkan (bukan cuma drawImage) supaya semua browser menggambarnya sebagai vektor di resolusi akhir
    const svg = d.svg.replace(/<svg[^>]*>/, (t) => t
      .replace(/ (width|height|preserveAspectRatio)="[^"]*"/g, '')
      .replace('<svg', `<svg width="${d.w * r}" height="${d.h * r}" preserveAspectRatio="none"`));
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      if (nomor !== giliran) return; // ukuran layar berubah lagi: giliran yang lebih baru yang menang
      const c = document.createElement('canvas');
      c.width = Math.ceil(d.w * r - 1e-6);
      c.height = Math.ceil(d.h * r - 1e-6);
      c.getContext('2d')!.drawImage(img, 0, 0, d.w * r, d.h * r);
      pasangTekstur(game.textures, d.key, c, d.w, d.h, r);
      // isinya sudah di GPU; lepas salinan di RAM (penting di HP). Konteks WebGL hilang → raster ulang (RESTORE_WEBGL).
      if (webgl) c.width = c.height = 1;
    } finally {
      URL.revokeObjectURL(url);
    }
    progres?.(++selesai / defs.length);
  }));
}

/** Pasang gambar hasil generator dengan origin yang benar. */
export function pasang(scene: Phaser.Scene, key: string, x: number, y: number) {
  const [ox, oy] = ASAL.get(key) ?? [0.5, 0.5];
  return tajamkan(scene.add.image(x, y, key).setOrigin(ox, oy));
}
