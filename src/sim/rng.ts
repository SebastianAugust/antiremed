/**
 * RNG ber-seed (mulberry32). Deterministik di semua mesin JS: cuma pakai operasi integer 32-bit.
 * Simulasi WAJIB pakai ini, jangan pernah Math.random().
 */
export interface Rng {
  /** Angka 0 <= x < 1. */
  next(): number;
  /** Angka real a <= x < b. */
  range(a: number, b: number): number;
  /** Bilangan bulat a <= x <= b. */
  int(a: number, b: number): number;
  pick<T>(arr: readonly T[]): T;
  /** Keadaan internal (buat cek replay). */
  keadaan(): number;
}

export function buatRng(seed: number): Rng {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (a, b) => a + (b - a) * next(),
    int: (a, b) => a + Math.floor(next() * (b - a + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    keadaan: () => s,
  };
}

/** Hash string -> seed 32-bit (FNV-1a). Buat seed dari teks, mis. tanggal. */
export function seedDariTeks(teks: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < teks.length; i++) {
    h ^= teks.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}
