/**
 * Teks layar ketahuan (mockup 08) & hasil (mockup 05). Bahasa santai, pakai "kamu".
 * Tidak dipakai simulasi (boleh diubah bebas).
 */
import type { IdDosen } from './dosen.ts';

export const KOMENTAR_KETAHUAN: Record<IdDosen, string> = {
  r: '"Kertasnya saya simpan. Ketemu lagi pas remed ya."',
  dwi: '"Uhuk... Ibu boleh sakit, tapi mata Ibu masih jalan, Nak."',
  helen: '"Kamu kira saya beneran lagi main HP?"',
  anit: '"Keluar. Nilai kamu nol."',
  akmal: '"Silakan ke ruangan saya setelah ini, ya."',
};

export const TIPS_DOSEN: Record<IdDosen, string> = {
  r: 'Pak R selalu naruh HP dulu sebelum ngelirik. Lepas tombol pas HP-nya turun.',
  dwi: 'Bu Dwi batuk dulu sebelum jalan. Pas dia keliling, lepas tombol tiap sorotnya mendekat.',
  helen: 'HP Bu Helen nyala = dia diam di tempat, itu celah aman. Dengerin hak sepatunya kalau dia di belakang.',
  anit: 'Langkah Bu Anit berhenti = dia lagi berdiri di samping murid. Diam dulu sampai dia jalan lagi.',
  akmal: 'Map Pak Akmal ditutup = dia mau berdiri. Pandangannya nyapu pelan, tunggu sorotnya lewat.',
};

export const SEBAB_KETAHUAN: Record<string, string> = {
  lirik: 'nyontek pas dosen lagi ngelirik ke kamu',
  jalan: 'kena pandangan dosen yang lagi keliling',
  samping: 'dosen berdiri pas di samping kamu',
  berhenti: 'dosen berhenti dan ngeliat ke arah kamu',
  pelan: 'nyontek kelamaan, curiga numpuk pelan-pelan',
};
export const SEBAB_ABAIKAN_TANDA = 'curiga naik terus padahal dosen udah kasih tanda';

/** Komentar dosen di kertas hasil: [kutipan, celetukan kamu]. */
export function komentarHasil(dosen: IdDosen, huruf: 'A' | 'B' | 'C' | 'E'): [string, string] {
  if (huruf === 'A' && dosen === 'akmal') return ['"Hmm. Nilai kamu bagus... terlalu bagus."', '(deg)'];
  if (huruf === 'A') return ['"Wah, kamu belajar ya?"', '(nggak)'];
  if (huruf === 'B') return ['"Lumayan. Pertahankan."', '(semoga)'];
  if (huruf === 'C') return ['"Pas-pasan, yang penting lulus."', '(lega)'];
  if (dosen === 'dwi') return ['"Uhuk... remed minggu depan ya, Nak."', '(yah...)'];
  return ['"Sampai ketemu di remed ya."', '(yah...)'];
}

/** Alamat game di teks share (tanpa https://). Diatur lewat VITE_URL_GAME. */
export const URL_GAME = String(import.meta.env.VITE_URL_GAME ?? 'https://antiremed.vercel.app').replace(/^https?:\/\//, '').replace(/\/$/, '');
