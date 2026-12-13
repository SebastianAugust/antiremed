/**
 * Denah kelas tampak atas, satuan sama dengan mockup 02 (240 × 196).
 * y kecil = depan (papan tulis), y besar = belakang (dekat kamera).
 * 3 kolom meja × 4 baris, tiap meja 2 kursi = 24 kursi.
 */
export const DENAH = { lebar: 240, tinggi: 196 } as const;

/** Pusat x tiap kolom meja. Lebar meja 52 → lorong di x = 11, 84, 156, 229. */
export const KOLOM_X = [48, 120, 192] as const;
export const LEBAR_MEJA = 52;
/** Jarak kursi dari pusat meja (kiri −, kanan +). */
export const SISI_DX = 13;
/** Pusat y meja tiap baris, dan y kursi (posisi murid) tepat di belakangnya. */
export const BARIS_Y = [66, 100, 134, 168] as const;
export const KURSI_DY = 14;

export const JUMLAH_KURSI = KOLOM_X.length * BARIS_Y.length * 2;

/** Kursi pemain: kolom tengah, baris ke-3, sisi kiri. Temen sebelahnya = sisi kanan. */
export const KURSI_PEMAIN = { kolom: 1, baris: 2, sisi: 0 } as const;

export interface Kursi {
  id: number;
  kolom: number;
  baris: number;
  sisi: number; // 0 kiri, 1 kanan
  x: number;
  y: number;
  pemain: boolean;
}

export function idKursi(kolom: number, baris: number, sisi: number) {
  return (baris * KOLOM_X.length + kolom) * 2 + sisi;
}

export function semuaKursi(kp: { kolom: number; baris: number; sisi: number } = KURSI_PEMAIN): Kursi[] {
  const out: Kursi[] = [];
  for (let baris = 0; baris < BARIS_Y.length; baris++) {
    for (let kolom = 0; kolom < KOLOM_X.length; kolom++) {
      for (let sisi = 0; sisi < 2; sisi++) {
        out.push({
          id: idKursi(kolom, baris, sisi),
          kolom, baris, sisi,
          x: KOLOM_X[kolom] + (sisi ? SISI_DX : -SISI_DX),
          y: BARIS_Y[baris] + KURSI_DY,
          pemain: kolom === kp.kolom && baris === kp.baris && sisi === kp.sisi,
        });
      }
    }
  }
  return out;
}

export const ID_PEMAIN = idKursi(KURSI_PEMAIN.kolom, KURSI_PEMAIN.baris, KURSI_PEMAIN.sisi);
export const ID_TEMEN = idKursi(KURSI_PEMAIN.kolom, KURSI_PEMAIN.baris, 1 - KURSI_PEMAIN.sisi);
