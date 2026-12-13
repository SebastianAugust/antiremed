/**
 * Pemetaan denah simulasi (240 × 196, tampak atas) ke layar kelas (1280 × 720).
 * Sengaja affine (tanpa perspektif): segitiga sorot di denah tetap segitiga di layar,
 * jadi yang kelihatan = yang dihitung simulasi.
 */
export const RUANG = {
  kiri: 90,
  kanan: 898,
  atas: 28,
  dindingBawah: 165,
  lantaiAtas: 170,
  bawah: 692,
} as const;

const SX = (RUANG.kanan - RUANG.kiri) / 240;
const SY = 2.85;
const Y0 = 240; // layar y untuk denah y = 44 (posisi dosen di meja)

export function keLayar(x: number, y: number) {
  return { x: RUANG.kiri + x * SX, y: Y0 + (y - 44) * SY };
}

export function dariLayar(x: number, y: number) {
  return { x: (x - RUANG.kiri) / SX, y: (y - Y0) / SY + 44 };
}

/** Skala gambar murid & meja (mockup pakai 3 baris; kita 4 baris jadi sedikit lebih kecil). */
export const SKALA_MURID = 0.8;
/** Skala sprite dosen. */
export const SKALA_DOSEN = 0.72;

/** Kedalaman (depth) per lapis. Objek di lantai pakai y layar sebagai depth. */
export const LAPIS = {
  ruang: 0,
  papan: 5,
  sorot: 20, // di atas lantai, di bawah meja/murid
  mejaDosen: 236,
  hud: 2000,
  efek: 3000,
} as const;
