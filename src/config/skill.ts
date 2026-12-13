/** 9 skill, pemain bawa 6 per ujian. Angka masih draf: atur di tahap balancing. */
export interface Skill {
  id: string;
  tombol: string;
  nama: string;
  /** Nama pendek & keterangan pendek buat slot HUD. */
  label: string;
  ket: string;
  efek: string;
  cooldown: number | 'sekali'; // detik
  buka: number; // level terbuka
}

export const SKILL: Skill[] = [
  { id: 'pulpen', tombol: 'Q', nama: 'Jatuhin pulpen', label: 'pulpen', ket: 'dosen noleh', efek: 'Dosen noleh ke arah pulpen, 4 detik aman.', cooldown: 20, buka: 1 },
  { id: 'polos', tombol: 'W', nama: 'Muka polos', label: 'muka polos', ket: 'curiga −40', efek: 'Curiga −40.', cooldown: 25, buka: 1 },
  { id: 'toilet', tombol: 'E', nama: 'Izin toilet', label: 'toilet', ket: 'waktu berhenti', efek: 'Waktu berhenti, buka contekan sendiri.', cooldown: 'sekali', buka: 2 },
  { id: 'kode', tombol: 'A', nama: 'Kode temen', label: 'kode', ket: 'nilai ×2', efek: 'Nilai ×2 selama 5 detik.', cooldown: 30, buka: 2 },
  { id: 'nanya', tombol: 'S', nama: 'Suruh temen nanya', label: 'nanya', ket: 'dosen sibuk 6 dtk', efek: 'Dosen sibuk 6 detik.', cooldown: 35, buka: 3 },
  { id: 'chat', tombol: 'D', nama: 'Chat grup', label: 'chat grup', ket: 'bocoran', efek: '3 jawaban bocoran masuk, curiga +15.', cooldown: 45, buka: 4 },
  { id: 'buang', tombol: 'Z', nama: 'Buang barang bukti', label: 'buang bukti', ket: 'curiga beku', efek: 'Curiga beku 5 detik; ketahuan pun aman sekali.', cooldown: 40, buka: 3 },
  { id: 'napas', tombol: 'X', nama: 'Tarik napas', label: 'tarik napas', ket: 'panik −40', efek: 'Panik −40.', cooldown: 30, buka: 4 },
  { id: 'alarm', tombol: 'C', nama: 'Alarm HP palsu', label: 'alarm HP', ket: 'dosen ke pintu', efek: 'Sekelas heboh, dosen ke pintu 3 detik.', cooldown: 'sekali', buka: 5 },
];

/** Tombol slot 1–6 (GDD §2). Skill yang dibawa ditaruh di slot sesuai urutan pilihan. */
export const TOMBOL_SLOT = ['Q', 'W', 'E', 'A', 'S', 'D'] as const;

/** Bawaan sementara sampai layar pilih skill ada (Tahap 2): sama dengan mockup 01. */
export const SKILL_BAWAAN = ['pulpen', 'polos', 'toilet', 'kode', 'nanya', 'chat'];
