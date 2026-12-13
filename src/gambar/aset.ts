/**
 * Daftar semua tekstur hasil generator SVG + cara memuatnya ke Phaser.
 * SVG dibuat saat runtime → blob URL → this.load.svg(). Titik asal (origin) tiap tekstur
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
import { SKALA_MURID } from '../tampil/peta.ts';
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
  defs.push(...svgIkonSkill());
  for (const id of ['r', 'dwi', 'helen', 'anit', 'akmal']) defs.push(svgCoretanPapan(id));
  defs.push(...svgDosen(), ...svgKetahuan());
  return defs;
}

/**
 * Rasterisasi semua SVG hasil generator jadi tekstur canvas. Panggil (await) di create() BootScene.
 *
 * KENAPA tidak pakai this.load.svg(): loader Phaser mengunggah elemen <img> SVG langsung ke WebGL,
 * padahal Chrome merasterisasi SVG per petak secara malas → tekstur kadang terunggah setengah jadi
 * (bug "kepala Pak Akmal hilang di lorong kiri": potongan persegi sprite hilang). drawImage ke
 * canvas 2D setelah img.decode() selalu menggambar SVG utuh.
 */
export async function rasterSemuaSvg(scene: Phaser.Scene, progres?: (p: number) => void) {
  const defs = semuaDef();
  let selesai = 0;
  await Promise.all(defs.map(async (d) => {
    ASAL.set(d.key, [d.ox, d.oy]);
    const url = URL.createObjectURL(new Blob([d.svg], { type: 'image/svg+xml' }));
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const m = /<svg[^>]*?width="([\d.]+)"[^>]*?height="([\d.]+)"/.exec(d.svg);
      const w = Math.ceil(m ? Number(m[1]) : img.naturalWidth);
      const h = Math.ceil(m ? Number(m[2]) : img.naturalHeight);
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      c.getContext('2d')!.drawImage(img, 0, 0, w, h);
      if (scene.textures.exists(d.key)) scene.textures.remove(d.key);
      scene.textures.addCanvas(d.key, c);
    } finally {
      URL.revokeObjectURL(url);
    }
    progres?.(++selesai / defs.length);
  }));
}

/** Pasang gambar hasil generator dengan origin yang benar. */
export function pasang(scene: Phaser.Scene, key: string, x: number, y: number) {
  const [ox, oy] = ASAL.get(key) ?? [0.5, 0.5];
  return scene.add.image(x, y, key).setOrigin(ox, oy);
}
