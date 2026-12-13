# Anti Remed — Game Design Document

> Draf hasil diskusi desain (Des 2026). Angka bertanda *(draf)* boleh diubah saat balancing.
> Gambar acuan: `docs/mockup/`.

## 1. Konsep
Kamu mahasiswa yang lagi ujian. **Tahan tombol buat nyontek** (nilai naik), **lepas** pas dosen ngelirik.
Tiap dosen punya kebiasaan dan **tanda** sebelum dia noleh, jadi game ini soal membaca pola.
Platform: web (desktop + HP landscape). Bahasa: Indonesia.

## 2. Kontrol
| Aksi | Desktop | HP (landscape) |
|---|---|---|
| Nyontek | tahan SPASI (bisa diganti "ketuk" di pengaturan) | tahan tombol TAHAN bulat kanan bawah |
| Skill | Q W E A S D (slot 1–6) | 6 tombol 2 kolom di jempol kiri |
| Jeda | Esc | tombol `||` kiri atas |

Kalau HP dipegang tegak → layar "putar HP kamu" (mockup 10).

## 3. Tiga bar (HUD kanan, mockup 01)
### Nilai (0–100)
- Naik saat nyontek. Kecepatan dasar **1,15/detik** (Tahap 5; dulu 1,6) × pengali combo × (1 − panik%×0,5).
- Garis target **sama di semua level: C ≥ 58 · B ≥ 68 · A ≥ 78**. C = lulus (1★), B = 2★, A = 3★.
- **Combo**: nyontek tanpa ketahuan lirikan beruntun menaikkan pengali (×1,2 → ×1,5 → ×1,8 → ×2,0 → ×3 maks).
  Reset kalau curiga naik tajam. Tampil BESAR di tengah layar (starburst "COMBO ×1.8!").
  *Implementasi (`src/sim/angka.ts`)*: combo naik satu tingkat tiap **10 dtk nyontek aman** (Tahap 5; dulu 8), atau
  saat **lolos lirikan** (lirikan dosen selesai / sorot cuma nyerempet, kamu sempat nyontek ≥1 dtk sebelumnya
  dan tidak kena). "Naik tajam" = nyontek di dalam sorot → combo langsung 0.
- Zoom panel "kertas temen" menampilkan jawaban yang lagi dicontek.

### Curiga (0–100) — perhatian dosen ke kamu
- Naik sangat cepat kalau kamu nyontek saat **sorot pandang dosen** kena kamu; naik pelan kalau nyontek di luar sorot.
- Turun pelan saat tidak nyontek.
- **100 = KETAHUAN** → layar ketahuan (mockup 08), nilai E, level gagal.
- *Angka Tahap 1 (draf)*: +70/dtk nyontek di dalam sorot, +2/dtk di luar, −6/dtk saat lepas. Lama ujian 90 dtk.
- **Dosen dekat** (Tahap 5): nyontek saat dosen jalan/berdiri di dekatmu nambah curiga sampai **+30/dtk** (persis di sebelah),
  turun linear sampai 0 di jarak 50 satuan denah, walau sorotnya tidak kena. Dosen yang duduk/main HP tidak dihitung.
  Tujuannya: dosen yang keliling (Anit, Akmal, Helen) benar-benar bikin deg-degan, bukan cuma sorot sempitnya.

### Panik (0–100) — kondisi kamu sendiri (BARU)
- **Tidak bikin kalah.** Efeknya bikin main lebih susah.
- Naik karena:
  - kelas makin sepi (murid selesai & keluar, waktunya **acak**) — sumber contekan juga ikut berkurang
  - dosen dekat (makin dekat makin cepat; berdiri di sebelah kamu = paling parah)
  - temen diciduk (+15 sekali)
  - sorot dosen lewat dekat kursi (+5)
  - waktu tinggal 1 menit (pelan)
  - curiga > 70 (pelan)
- Efek: nilai naik lebih lambat (hingga −50% saat penuh), zoom kertas temen goyang, karakter keringetan, HP getar kecil.
  **Panik 100 = "blank" 0,8 detik** (tidak bisa nyontek), lalu panik turun ke 70.
- Turun: lepas tombol / pura-pura nulis (pelan), skill **Tarik napas** (−40), dosen jauh & sibuk.
- Panik awal per level ada di data dosen.

## 4. Kelas
- Kamera dari belakang kelas, 3 kolom meja × 4 baris, tiap meja 2 murid. Kursi pemain ditandai **aura stabilo berdenyut + label "kamu" + kilau**.
- Lorong: 2 lorong antar kolom + 2 pinggir. Dosen bergerak di lorong (tidak menembus meja).
- Kalau dosen di belakang (di luar layar): tampilkan **bayangan merayap di meja + suara hak sepatu**, plus minimap kecil opsional.
- Murid lain bisa **selesai & keluar** (acak) atau **diciduk** (diusir keluar). Kursi kosong = sumber contekan berkurang.
- Papan tulis berisi materi mata kuliah dosen tersebut (lihat tabel dosen).

## 5. Dosen (5 level kampanye)
Gambar: `public/assets/dosen/*.svg`, detail & rute animasi: mockup 02. Data di `src/config/dosen.ts`.

| Lv | Dosen | Ujian | Panik awal | Perilaku | Tanda sebelum noleh / celah |
|---|---|---|---|---|---|
| 1 | **Pak R** — 60an, rambut tipis putih, kacamata baca melorot, kemeja kotak lengan pendek, celana bahan coklat | Kuis Kewirausahaan (Business Model Canvas) | 0% | Duduk terus, main HP/laptop. Ngelirik tiap 8–12 dtk *(draf)*. Pola teratur, buat belajar. | HP diturunin + kacamata didorong naik → 1,5 dtk lagi ngelirik |
| 2 | **Bu Dwi** — berhijab ungu motif titik, agak berisi, tunik bunga warna-warni, rok hijau, kacamata; lagi sakit (tisu, termos) | UTS Kalkulus (persamaan kuadrat) | 5% | Kebanyakan duduk sambil ngelirik. Sesekali jalan lurus: turun lewat satu lorong tengah, naik lewat lorong tengah lainnya. **Tidak lewat pinggir.** Saat jalan nengok kiri-kanan. | Kursi digeser + batuk kecil = mau jalan. Kursi di samping lorong paling bahaya. |
| 3 | **Bu Helen** — 40an, minimalis: blus putih tulang, cardigan navy panjang, kulot krem, hijab pashmina mustard, selalu pegang HP | UTS Struktur Data (stack/queue) | 5% | Siklus tetap: duduk → keliling baris depan → keliling kelas → **berdiri lama di belakang** → balik. Kadang **berhenti main HP** di tengah jalan (diam di tempat). | Layar HP nyala = celah aman. Di belakang: cuma bayangan + bunyi hak sepatu. |
| 4 | **Bu Anit** — dosen muda stylish agak korporat: blazer camel, dalaman hitam, celana slim hitam, sepatu runcing, hijab pashmina abu, jam tangan, bawa laptop | UAS Aljabar Linear (matriks) | 10% | Keliling terus, rute tidak ketebak, berhenti di samping/belakang murid (termasuk sebelah kamu). **Kadang nyiduk murid lain.** | Bunyi langkah berhenti = dia berdiri di sebelah seseorang. |
| 5 | **Pak Akmal** — Kaprodi, kemeja biru muda bergaris lengan panjang, agak berisi, rambut disisir rapi ke belakang (uban samping), **murah senyum tapi auranya menekan**, bawa map merah | UAS Pemrograman (for loop) | 30% | Awalnya duduk sambil **menyapu pandangan pelan** ke seluruh kelas. Lalu keliling teliti lewat **semua lorong termasuk pinggir**, berhenti di tiap baris, ngeliat 2 meja sekaligus. **Sering nyiduk.** | Tanda paling tipis: map ditutup = berdiri. |

**Sorot pandang (cone)**: segitiga stabilo dari mata dosen. Saat duduk bisa menyapu; saat jalan mengarah ke depan arah jalan + nengok.
Tanda selalu muncul **dalam bentuk suara + ikon di atas kepala dosen** (aksesibilitas).

## 6. Skill (bawa 6 dari 9)
Data di `src/config/skill.ts`. Ikon gaya coretan pulpen, kotak dengan badge huruf (mockup 06).

| Tombol | Skill | Efek | Cooldown | Buka |
|---|---|---|---|---|
| Q | Jatuhin pulpen | Dosen noleh ke arah pulpen, 4 dtk aman | 20 dtk | Lv1 |
| W | Muka polos | Curiga −40 | 25 dtk | Lv1 |
| E | Izin toilet | Waktu berhenti, buka contekan sendiri | 1×/ujian | Lv2 |
| A | Kode temen | Nilai ×2 selama 5 dtk | 30 dtk | Lv2 |
| S | Suruh temen nanya | Dosen sibuk 6 dtk | 35 dtk | Lv3 |
| D | Chat grup | 3 jawaban bocoran, curiga +15 | 45 dtk | Lv4 |
| Z | Buang barang bukti | Curiga beku 5 dtk; ketahuan pun aman sekali | 40 dtk | Lv3 |
| X | Tarik napas | Panik −40 | 30 dtk | Lv4 |
| C | Alarm HP palsu | Sekelas heboh, dosen ke pintu 3 dtk | 1×/ujian | Lv5 |

Cooldown ditampilkan sebagai overlay jarum jam (conic). Skill sekali pakai yang habis → dicoret + garis putus-putus.
*Cara nyontek* (lirik temen / kertas / HP) **bukan opsi**: cuma animasi berbeda, berganti otomatis sesuai nilai (0–40 lirik temen, 40–70 kertas kecil, 70+ HP).

## 7. Mode
### Kampanye
5 level berurutan (tabel dosen). Lulus C membuka level berikut. Nilai C bisa diulang lewat "ambil remed" di KHS.
### Tutorial (Level 0)
Pak R versi latihan (lebih lambat, tidak bisa bikin ketahuan). 5 langkah (mockup 11): tahan buat nyontek → kenali tanda → lepas pas dia noleh (slow-motion pertama kali + "LEPAS SEKARANG!") → pakai skill (cuma pulpen & muka polos) → kejar nilai C. Muncul otomatis saat pertama main, bisa dilewati & diulang dari Pengaturan.
### Ujian Harian (mockup 12)
- Diacak dari **seed = tanggal (WIB)**, semua orang dapat kelas yang sama. Ganti tiap 00.00 WIB.
- Yang diacak: **posisi kursi** (depan: kertas jelas tapi dosen dekat; belakang: aman tapi buram), **4 tetangga** (pinter / pelit / tinggi / tukang ngadu / ngantuk), **dosen** (salah satu dari 5, kecepatan sedikit diacak), **1 kejadian** (mati lampu 5 dtk, HP orang bunyi, AC berisik, hujan deras).
- 1 percobaan resmi/hari, sisanya latihan. Streak 7 hari = stiker.
- Hasil bisa dibagikan sebagai teks: `Anti Remed #42 / ★★★ · nilai 87 / curiga maks 91% · 2 skill / <url>`.

## 8. Peringkat (mockup 13)
- Tanpa login: nama panggilan + kode pemulihan 6 huruf. Papan: semua · kelas (kode kelas, mis. TI-B) · temen.
- **Anti curang**: klien kirim **rekaman input** (timestamp tekan/lepas + skill), server (Supabase Edge Function) memutar ulang simulasi deterministik dengan seed hari itu dan menghitung skor sendiri. Logika simulasi harus **deterministik & bisa jalan tanpa render** (pisahkan `sim/` dari Phaser).
- 1 kiriman resmi per hari per perangkat, skor janggal ditahan. Nama disaring kata kasar.

## 9. Layar lain
| Layar | Mockup | Catatan |
|---|---|---|
| Pilih mode / menu | 04 | Logo ikon "Nilai A" + wordmark Anti Remed |
| Hasil + share | 05 | Kertas nilai dilingkari, komentar dosen, sticky note share |
| Ketahuan | 08 | Dosen nyamperin, angkat kertas "Ini apa?!", stempel KETAHUAN! jatuh + layar goyang, nilai E, tips dosen |
| Loading & jeda | 09 | Loading: kertas soal dibagi, pensil menggaris progres, tips dosen. Jeda menutup kelas dengan kertas (anti curang) + hitung mundur 3-2-1 |
| KHS & IPK | 14 | Rapor 5 ujian, IPK (A=4,B=3,C=2), predikat "Cumlaude Jalur Lirik" ≥3,5 |
| Pencapaian | 15 | 12 stiker, sebagian dengan progres |
| Pengaturan | 16 | Suara, getar, ukuran teks, kurangi gerakan, tanda pakai ikon, kontrol, akun, bahasa, ulang tutorial, hapus progres (ketik "REMED") |
| Preview link (OG) | 07 | 1200×630 |

## 10. Suara (mockup 17)
- **Tanda dosen** (wajib jelas): HP ditaruh (Pak R), kursi digeser + batuk kecil (Bu Dwi), notif HP + hak sepatu (Bu Helen), langkah berhenti (Bu Anit), map ditutup (Pak Akmal).
- Efek: kertas kresek, pulpen nulis, "tring" naik nada per combo, stempel DUK!, bel kampus, klik pulpen.
- Musik 3 lapis mengikuti curiga: tenang (0–40) → +detak jam (40–80) → +biola cepat (80+). Menu: gitar santai. Ketahuan: musik mati.
- Tahap awal boleh pakai suara sintetis Web Audio; nanti bisa diganti aset CC0 (Kenney/Freesound).

## 11. Simpanan
LocalStorage: progres kampanye, bintang, skill terbuka & dipilih, pencapaian, pengaturan, nama panggilan, streak harian.

## 12. Balancing (Tahap 5)
Alat: `npm run uji:imbang` (`tools/uji/imbang.ts`), 3 bot main 60 seed per dosen + 30 hari Ujian Harian.
- **ngawur**: tahan/lepas acak tanpa lihat dosen. **biasa**: lepas saat tanda/lirikan/sorot mendekat/dosen dekat/curiga > 85,
  reaksi 0,35 dtk, tanpa skill. **jago**: reaksi 0,2 dtk, jaga jarak dari sorot, pakai skill.
- Angka coba-coba tanpa edit file: `IMBANG='nilaiDasar=1.2;comboTiapDetik=12' npm run uji:imbang`.

Hasil dengan angka sekarang (lulus / ketahuan / nilai A):

| Dosen | ngawur | biasa | jago |
|---|---|---|---|
| Pak R | 17 / 82 / 10 % | 100 / 0 / 100 % | 100 / 0 / 100 % |
| Bu Dwi | 2 / 98 / 0 % | 100 / 0 / 5 % | 100 / 0 / 100 % |
| Bu Helen | 30 / 70 / 12 % | 100 / 0 / 80 % | 100 / 0 / 100 % |
| Bu Anit | 38 / 60 / 27 % | 92 / 3 / 65 % | 100 / 0 / 100 % |
| Pak Akmal | 0 / 98 / 0 % | 28 / 72 / 0 % | 100 / 0 / 100 % |
| Harian (30 hari) | 10 / 90 / 7 % | 77 / 7 / 67 % | 100 / 0 / 97 % |

Sebelumnya (nilai 1,6, combo 8 dtk, tanpa curiga dosen dekat) main **ngawur** bisa lulus A di Bu Helen (68%) & Bu Anit (75%),
dan bot jago dapat 100 sebelum detik 35. Sekarang main asal hampir selalu ketahuan, dan nilai A butuh hampir seluruh waktu ujian.
**Perlu dites manusia:** bot "jago" punya info sempurna (geometri sorot), jadi pemain asli kemungkinan di antara biasa dan jago.
Bu Dwi (A jarang buat pemain biasa) dan Pak Akmal (biasa sering ketahuan) paling perlu dicek.

