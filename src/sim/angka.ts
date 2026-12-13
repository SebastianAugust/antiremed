/**
 * Semua angka balancing simulasi di satu tempat. Bertanda (draf) = boleh diubah saat balancing
 * (catat perubahannya di docs/GDD.md).
 */

/** Simulasi jalan dengan langkah tetap 60 Hz supaya hasilnya sama persis saat diputar ulang. */
export const TICK_HZ = 60;
export const DT = 1 / TICK_HZ;

/** Target nilai sama di semua level. */
export const TARGET = { C: 58, B: 68, A: 78 } as const;

export const ANGKA = {
  /** Lama ujian (detik). (draf) */
  durasi: 90,

  // ---- nilai
  /** Kenaikan nilai dasar per detik saat nyontek. (draf) */
  nilaiDasar: 1.15,
  /** Panik penuh memperlambat nilai sebesar ini (0.5 = −50%). */
  panikPerlambat: 0.5,

  // ---- combo
  /** Pengali per level combo. Level 0 = tanpa combo. */
  pengaliCombo: [1, 1.2, 1.5, 1.8, 2.0, 3.0] as readonly number[],
  /** Tiap sekian detik nyontek aman berturut, combo naik satu. (draf) */
  comboTiapDetik: 10,
  /** Minimal detik nyontek sejak lirikan terakhir supaya "lolos lirikan" dihitung. (draf) */
  lolosMinNyontek: 1,

  // ---- curiga
  /** Curiga naik per detik kalau nyontek DI DALAM sorot dosen. (draf) */
  curigaSorot: 70,
  /** Curiga naik per detik kalau nyontek di luar sorot. (draf) */
  curigaLuar: 2,
  /** Curiga turun per detik saat tidak nyontek. (draf) */
  curigaTurun: 6,
  /** Nyontek pas dosen berdiri/jalan DEKAT (walau sorot tidak kena): curiga naik sampai segini per detik
   *  saat dosen persis di sebelah, berkurang linear sampai 0 di `curigaDekatJarak`. Dosen main HP/duduk tidak dihitung. (draf) */
  curigaDekat: 30,
  curigaDekatJarak: 50,

  // ---- panik
  panikDekatJarak: 60, // satuan denah; di bawah ini panik mulai naik
  panikDekatMaks: 14, // per detik saat dosen persis di sebelah
  panikSebelahJarak: 20,
  panikSorotLewat: 5, // sekali, saat sorot nyerempet
  sorotLewatJarak: 12, // satuan denah
  sorotLewatJeda: 3, // detik minimal antar "nyerempet"
  panikSepiMaks: 4, // per detik kalau kelas kosong total
  panikMenitTerakhir: 0.5, // per detik
  panikCurigaTinggi: 3, // per detik kalau curiga > 70
  panikTurunLepas: 2.5, // per detik saat tidak nyontek
  panikTurunAman: 1.5, // tambahan turun saat dosen jauh & lagi santai
  blankLama: 0.8,
  panikSetelahBlank: 70,

  // ---- sorot pandang dosen (radian & satuan denah)
  sorotLirik: { setengahSudut: 0.27, jarak: 180, sapuan: 0.65 },
  sorotJalan: { setengahSudut: 0.36, jarak: 64 },
  sorotBerhenti: { setengahSudut: 0.36, jarak: 64, sapuan: 1.0, periode: 3 },
  periodeNengok: 2.2,
  sorotAkmalDuduk: { setengahSudut: 0.22, jarak: 180, sapuan: 0.75, periode: 7 },
  sorotAkmalBerhenti: { setengahSudut: 0.5, jarak: 58, sapuan: 1.25, periode: 3.2 },
  sorotAnitLihat: { setengahSudut: 0.5, jarak: 36 },

  // ---- perilaku khas dosen (draf)
  helenPeluangHp: 0.3, // peluang tiap titik rute Bu Helen berhenti main HP
  helenLamaHp: [2.5, 4] as readonly [number, number],
  anitPeluangCiduk: 0.18, // tiap selesai berhenti di samping murid
  akmalPeluangCiduk: 0.3,
  lamaNyiduk: 2.2,

  // ---- murid lain (draf)
  /** Murid biasa selesai & keluar di antara (a..b) × durasi; > 1 = tidak sempat keluar. */
  muridSelesai: [0.55, 1.6] as readonly [number, number],
  temenSelesai: [0.8, 1.2] as readonly [number, number],
  panikTemenDiciduk: 15,
  /** Sumber contekan minimal kalau semua tetangga sudah pergi (cuma ngaruh ke lirik temen). */
  sumberMin: 0.4,

  // ---- skill (draf)
  pulpenLama: 4,
  toiletLama: 5,
  toiletNilai: 8,
  kodeLama: 5,
  nanyaLama: 6,
  chatNilai: 7.5,
  bekuLama: 5,
  curigaSetelahPerisai: 60,
  alarmLama: 3,
  alarmPengali: 1.5,
  /** Pintu kelas di denah (kiri belakang). */
  pintu: { x: 0, y: 178 },

  // ---- Ujian Harian (draf)
  /** Pengali sumber contekan per baris kursi: depan jelas, belakang buram. */
  barisSumber: [1.15, 1.05, 1, 0.85] as readonly number[],
  pinterSumber: 1.25,
  ngantukSumber: 1.12,
  /** Temen pelit menutup kertas tiap `pelitSiklus` dtk selama `pelitTutup` dtk. */
  pelitSiklus: 7,
  pelitTutup: 2.5,
  pelitSumber: 0.35,
  /** Temen tinggi di depan: curiga dari sorot dosen yang di depan dikali ini. */
  tinggiSorot: 0.55,
  /** Tukang ngadu: curiga di luar sorot dikali ini. */
  ngaduLuar: 2.5,
  /** Mati lampu: nyontek tetap bisa tapi gelap. */
  gelapSumber: 0.45,

  /** Tutorial: curiga mentok di sini (tidak bisa ketahuan). */
  curigaMaksLatihan: 95,

  /** Ketahuan < sekian detik setelah tanda = "padahal udah dikasih tanda". */
  jendelaTanda: 3,
} as const;
