/**
 * Nama panggilan, kode kelas, kode pemulihan: aturan yang SAMA di klien & server (Edge Function).
 * Murni: tanpa DOM/localStorage.
 */

/** Huruf kode (tanpa I, O, 0, 1 biar tidak ketuker). */
export const HURUF_KODE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const KASAR = [
  'anjing', 'anjg', 'anjir', 'bangsat', 'bngst', 'babi', 'kontol', 'kntl', 'memek', 'mmk', 'ngentot', 'ngntt', 'entot', 'jancok', 'jancuk', 'cok',
  'tolol', 'goblok', 'gblk', 'bego', 'idiot', 'tai', 'taik', 'asu', 'pepek', 'pantek', 'lonte', 'perek', 'bajingan', 'keparat', 'setan',
  'fuck', 'shit', 'bitch', 'dick', 'pussy', 'nigga', 'nigger', 'sex', 'porn', 'bokep', 'jembut', 'titit', 'peler',
];

/** Rapikan nama: huruf kecil/angka/garis bawah/titik, 3–16 karakter. null = tidak boleh. */
export function rapikanNama(nama: string): string | null {
  const n = nama.trim().toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_.]/g, '').slice(0, 16);
  if (n.length < 3) return null;
  const polos = n.replace(/4/g, 'a').replace(/1/g, 'i').replace(/0/g, 'o').replace(/3/g, 'e').replace(/[_.0-9]/g, '');
  if (KASAR.some((k) => (k.length <= 3 ? polos === k || n.split(/[_.]/).includes(k) : polos.includes(k)))) return null;
  return n;
}


/** Kode kelas: huruf besar/angka/strip, maks 10 (mis. TI-B). '' = tidak ikut kelas. */
export function rapikanKelas(kelas: string): string {
  return kelas.trim().toUpperCase().replace(/\s+/g, '-').replace(/[^A-Z0-9-]/g, '').slice(0, 10);
}
