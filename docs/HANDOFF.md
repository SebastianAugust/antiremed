# Handoff

> Perbarui file ini setiap selesai satu bagian dan SEGERA saat mendekati batas usage/konteks.
> Format: tanggal · siapa · status · berikutnya · file disentuh · masalah terbuka.

## 2026-12-13 · Claude Code · Teks terpotong — STATUS: SELESAI
Penyebab: kanvas teks Phaser selebar lebar maju huruf, tinta huruf tulisan tangan menjorok keluar. Diperbaiki di satu tempat
(`TeksHd.updateText` di `tampil/layar.ts`); rincian & aturan pakai: `docs/ART.md` bagian "Teks tidak boleh terpotong".

**Ikut dibetulkan** (ketemu waktu audit): nama skill panjang keluar kartu (`Hud.ts`), "Ujian berikutnya" ketutup lencana tuts
(dipindah ke samping judul "Jurus darurat", `PilihSkillScene.ts`), "klik buat tukar" mepet tepi kotak, judul panjang menabrak
lingkaran nilai (`HasilScene.ts` + `miring.ts`), progres pencapaian menimpa deskripsi 2 baris (`PencapaianScene.ts`),
kotak ketik menembus catatan Kredit (`PengaturanScene.ts`), angka cooldown HP menimpa nama skill (`KontrolHp.ts`).

**Hasil cek** (Chrome headless): audit piksel semua objek teks di 17 tampilan × 3 layar: sebelum 68 teks berbeda terpotong,
sesudah 0; juga 0 dengan "teks besar" + nama 16 huruf lebar (1920×1080). Posisi objek hanya bergeser pada yang disebut di atas.
`npm run build` & `npm run uji:sim` lolos, `src/sim/` tidak disentuh. Gambar: `docs/cek-hd/teks/`.

**Belum dicek**: HP asli, Safari/Firefox, renderer Canvas (cadangan tanpa WebGL). Di papan tulis, dosen yang berdiri di meja
menutupi ujung tulisan "x = 2 atau 3": itu tumpukan gambar, bukan teks terpotong.

## 2026-12-13 · Claude Code · Grafik HD — STATUS: SELESAI
Game sekarang dirender di piksel layar asli (RES 1..3), koordinat logika tetap 1280×720, `src/sim/` tidak disentuh.
Cara kerja & aturan pakai: `docs/ART.md` bagian "Tajam di semua layar".

**File**: baru `src/tampil/layar.ts`. Diubah: `main.ts`, `gambar/aset.ts`, `tampil/{miring,KontrolHp,DosenSprite,Efek,Skill,ui}.ts`,
`scenes/{Boot,Kelas,Ketahuan,PilihSkill}Scene.ts`, `docs/ART.md`. Gambar bukti: `docs/cek-hd/` (`*-sebelum.png`, `*-sesudah.png`, `banding-*.png`).

**Hasil cek** (Chrome headless, GPU d3d11)
- Geometri semua objek di 14 tampilan × 3 layar dibandingkan otomatis: geser 0 px di 1920×1080 DPR 1 dan 1280×720 DPR 1.5,
  0,33 px CSS di 844×390 DPR 3 (kanvas ditengahkan pas ke piksel).
- Lolos: mouse tahan/lepas, penggeser, kotak ketik, TAHAN + 6 skill + jeda sentuh, resize + ganti DPR saat main/jeda, konteks WebGL hilang lalu pulih.
- `npm run build` dan `npm run uji:sim` lolos. Skrip banding ada di scratchpad sesi (tidak masuk repo).

**Keputusan**: RES minimal 1, jadi di jendela yang lebih kecil dari 1280 piksel fisik kanvas tetap 1280×720 dan dikecilkan browser.
Teks di kertas miring tidak lagi kepotong di tepi (dulu koma di angka IPK hilang separuh).

**Masalah terbuka**
- Belum dites di HP asli / monitor 4K asli. Kalau 4K terasa berat di laptop lama, turunkan `RES_MAKS` di `layar.ts`.
- Teks terpotong di kanan: sudah diperbaiki (entri di atas).

# RINGKASAN BUAT BAS (kerja malam 2026-12-11) — STATUS: SELESAI
Tahap 3, 4, 5 di ROADMAP tercentang semua. `npm run build` lolos (tanpa error/warning TS),
`npm run uji:sim` lolos (tes simulasi + 27 tes server peringkat). Tidak ada commit/push, tidak ada instal global,
tidak ada file buatan orang lain yang dihapus. Dev server yang saya nyalakan sudah dimatikan.

## 1. Yang sudah jadi
- **Tahap 3**: kenalan (nama panggilan), menu (04), alur 5 level + simpan progres, tutorial Level 0 (11, slow-motion
  "LEPAS SEKARANG!"), loading & jeda (09, hitung mundur 3-2-1, auto-jeda saat pindah tab/HP diputar), KHS & IPK (14),
  pencapaian 12 stiker (15), pengaturan (16: suara, getar, teks besar, kurangi gerakan, ikon tanda, ganti tuts, tahan/ketuk,
  akun & kode pemulihan, hapus progres ketik "REMED"), kontrol HP landscape 844×390 (10) + layar "putar HP".
  Efek miring (kertas hasil, sticky note, kartu, stempel) sekarang digambar ke tekstur (`tampil/miring.ts`), bukan rotasi sprite.
  Tombol "ke menu" → menu utama.
- **Tahap 4**: Ujian Harian dari tanggal WIB (kursi, 4 tetangga, dosen+kecepatan, 1 kejadian), 1 percobaan resmi/hari,
  streak; peringkat semua/kelas/temen; teks share + `public/og.png`. Server: `supabase/` (SQL + Edge Function replay
  anti-curang). **Tanpa Supabase game tetap jalan** (papan mode lokal).
- **Tahap 5**: suara sintetis Web Audio (tanda khas per dosen, efek, musik 3 lapis ikut curiga, gitar di menu);
  aksesibilitas dicek; balancing pakai bot (`npm run uji:imbang`, tabel di GDD §12); `vercel.json` + `docs/DEPLOY.md`.

## 2. Yang belum / belum bisa dites
- Peringkat online belum pernah nyambung ke Supabase asli (belum ada akun). Logika server dites di Node dengan DB memori,
  query PostgREST cuma dicek bentuk URL-nya. Cek pertama kali sesuai `docs/SETUP-SUPABASE.md` langkah 6.
- Balancing cuma dari bot; perlu dites tangan (terutama Bu Dwi & Pak Akmal, lihat GDD §12).
- Belum dites di HP asli / GPU asli (semua dicek di Chrome headless SwiftShader). Suara belum didengar telinga manusia
  (cuma diukur levelnya: musik ±0,04, efek ±0,6 → musik mungkin kepelanan).
- Lapor nama, rate limit server, bahasa Inggris: belum ada.

## 3. Keputusan yang perlu dicek Bas
- Angka: nilai 1,15/dtk (dulu 1,6), combo tiap 10 dtk (dulu 8), **aturan baru** curiga +30/dtk kalau dosen jalan/berdiri dekat.
- Stiker "Nyaris" = lulus dengan curiga ≥95% (bukan 99%).
- Ujian Harian: semua 9 skill boleh dibawa; kursi pemain selalu sisi kiri meja.
- Skor janggal ditahan (klik >12/dtk, atau nilai ≥90 dengan curiga <10). Kiriman ke-2 di hari sama = latihan.
  Kiriman ujian kemarin masih diterima 15 menit lewat 00.00 WIB.
- Layout HP = 3 kamera (panel skill kiri, kelas di-zoom, HUD kanan).
- KHS: tombol "kerjain" juga muncul buat level terbuka yang belum lulus.
- OG image statis: chip "Ujian Harian baru tiap hari" (bukan "#42").
- Bahasa English tampil tapi dimatikan. Tutorial di HP: sticky note tanpa panah kalau targetnya HUD.
- Starburst combo & beberapa teks melayang masih pakai rotasi runtime (sudah ada dari Tahap 2, belum kena bug).

## 4. Yang harus Bas kerjakan sendiri
1. **Cek & commit**: `npm install`, `npm run build`, `npm run uji:sim`, main sebentar `npm run dev`, lalu commit & push.
   File baru penting: `supabase/`, `vercel.json`, `public/og.png`, `tools/og/`, `tools/uji/{server,imbang}.ts`, `docs/{SETUP-SUPABASE,DEPLOY}.md`.
2. **Supabase** (opsional, buat peringkat online): ikuti `docs/SETUP-SUPABASE.md` (bikin proyek → tempel SQL → tempel
   Edge Function `anti-remed` → matikan Verify JWT → isi `.env`).
3. **Vercel**: ikuti `docs/DEPLOY.md` (impor repo → isi env `VITE_URL_GAME` (+ Supabase kalau ada) → Deploy).
4. **Ingat**: tiap ubah `src/sim/` atau `src/config/{dosen,skill}.ts` → `npm run supabase:bundel` lalu deploy ulang fungsi.

## Lingkungan
Tidak ada proses yang masih jalan (dev server port 5173 sudah dimatikan). Uji visual pakai Chrome headless dari
scratchpad sesi (tidak disimpan di repo). Parameter URL uji: `?bisu=1 &langsung=1 &mode=tutorial|harian &dosen= &seed=
&tanggal= &semua=1 &hp=1|0 &nojeda=1 &layar=Khs`; hook dev `window.antiremed = {sim, scene}`.


## 2026-12-11 · Claude Code (malam, tanpa pengawasan) · Tahap 3, 4, 5 SELESAI (rincian)
**STATUS: SELESAI.** Ringkasan di atas. Rincian per tahap di bawah.

**Tahap 5 — file:** `src/sim/angka.ts` (nilaiDasar 1.15, comboTiapDetik 10, curigaDekat 30 + curigaDekatJarak 50),
`src/sim/sim.ts` (curiga dosen dekat), `tools/uji/imbang.ts` (studi bot, `npm run uji:imbang`), `docs/GDD.md` (§3 + §12),
`src/scenes/MenuScene.ts` (chip harian diukur pakai skala teks besar), `vercel.json`, `docs/DEPLOY.md`, `README.md`.
Suara dicek di browser: semua fungsi `suara.*` jalan tanpa error, lapisan musik naik saat curiga 95.

**Tahap 4 — file:** `src/sim/periksa.ts` (validasi kiriman + replay, murni), `src/sim/harian.ts` `konfigHarian()` (satu sumber
klien & server), `src/config/nama.ts` (filter nama/kelas, dipakai klien & server), `supabase/sumber/{logika,db-rest,anti-remed}.ts`
(Edge Function; logika bisa dites di Node dengan Db memori), `supabase/functions/anti-remed/index.ts` (BUNDEL, `npm run supabase:bundel`),
`supabase/migrations/20261211000000_anti_remed.sql`, `tools/uji/server.ts` (27 tes, ikut `npm run uji:sim`), `docs/SETUP-SUPABASE.md`,
`tools/og/og.html` → `public/og.png` (screenshot 1200×630 via dev server). `tsconfig.json` include + `supabase/sumber`.
Belum bisa dites ke Supabase asli (belum ada akun): query PostgREST di `db-rest.ts` cuma dicek bentuk URL-nya (smoke test bundel).

**Tahap 3 — file baru:** `src/simpan.ts` (localStorage `antiremed.v1`, migrasi `antiremed.skill`), `src/tampil/miring.ts`
(miring digambar ke kanvas, bukan rotasi sprite), `src/scenes/{Kenalan,Menu,Muat,Khs,Pencapaian,Pengaturan,Peringkat}Scene.ts`,
`src/scenes/alur.ts`, `src/tampil/{loading,KontrolHp,Jeda,Tutorial,Harian}.ts`, `src/config/pencapaian.ts`,
`src/sim/harian.ts`, `src/online/papan.ts`. **Ditulis ulang:** `tampil/ui.ts`, `scenes/{Boot,Kelas,Hasil,akhir}*`,
`suara/Suara.ts` (Web Audio sintetis + musik berlapis). **Diubah:** `sim/sim.ts` (mode latihan/harian, efek tetangga &
kejadian), `sim/angka.ts`, `sim/denah.ts`, `tampil/{Kelas,Skill,Hud,Efek}.ts`, `Ketahuan/PilihSkillScene.ts`, `main.ts`,
`index.html` (meta OG + overlay putar HP), `vite.config.ts`, `.env.example`, `config/teksAkhir.ts`.
Parameter URL uji: `?bisu=1 &langsung=1 &mode=tutorial|harian &dosen= &seed= &tanggal= &semua=1 &hp=1|0 &nojeda=1 &layar=Khs`.
Catatan: jam ujian pakai `game.loop.rawDelta` (delta Phaser dipotong ke 16,7 ms saat jendela tak fokus → 90 dtk jadi lebih lama).

**Keputusan yang perlu dicek Bas** (Tahap 3)
- Stiker "Nyaris" = lulus dengan curiga ≥95% (GDD 99% hampir mustahil karena 100% = ketahuan).
- Bahasa English tampil tapi dimatikan (belum ada terjemahan).
- Ujian Harian: semua 9 skill boleh dibawa; kursi pemain selalu sisi kiri meja.
- Layout HP = 3 kamera (panel skill kiri, kelas di-zoom, HUD kanan) sesuai mockup 10.
- KHS: tombol "kerjain" juga muncul buat level terbuka yang belum lulus.
- Starburst combo & beberapa teks melayang masih pakai rotasi runtime (sudah ada sebelumnya, belum kena bug).
- Lapor nama ("bisa dilaporin") belum dibuat; cuma filter kata kasar.
- Tutorial: di HP panah stiker tidak digambar kalau targetnya HUD.
- (Tahap 4) Baca papan juga lewat Edge Function (tabel dikunci RLS tanpa policy) → kunci publik tidak bisa baca apa pun langsung.
- (Tahap 4) Skor "ditahan" kalau klik >12/dtk rata-rata, atau nilai ≥90 dengan curiga maks <10. Kiriman kedua di hari sama = latihan.
- (Tahap 4) Kiriman ujian kemarin masih diterima 15 menit setelah 00.00 WIB. Tidak ada rate limit / lapor nama.
- (Tahap 4) OG image statis: chip "Ujian Harian baru tiap hari" (bukan "#42", karena gambarnya tidak berubah per hari).

## 2026-12-10 · Claude Code · Tahap 2 SELESAI
**STATUS: SELESAI.** Semua item Tahap 2 di ROADMAP tercentang. `npm run build` & `npm run uji:sim` lolos.
Keputusan Bas: dosen di belakang = siluet tipis + sorot garis putus samar + bayangan di meja + bunyi hak;
tombol skill = slot Q W E A S D sesuai urutan pilih.

**Yang dikerjakan**
1. Skill: `sim.ts` `pakaiSkill` (9 efek, cooldown per slot, sekali-pakai, perisai, toilet menghentikan jam ujian),
   `status.skill/efek/statistik`. Tampilan: slot HUD (jarum cooldown + detik, stabilo = aktif, coret = habis),
   `tampil/Skill.ts` (pulpen di lorong, ×2, perisai, "Bu, mau nanya!", KRIIING!, tirai toilet).
   Layar `scenes/PilihSkillScene.ts` (mockup 06), simpan pilihan di localStorage `antiremed.skill`.
2. Pose dosen `gambar/dosen.ts`: 19 pose × 5 dosen + `angkat-besar` (lembar kontak: `node tools/uji/lembar-dosen.ts out.html`).
3. Perilaku khas (`sim/dosen.ts`): R/Helen duduk main HP, Dwi route + nengok lebar, Helen berhenti main HP (sorot mati),
   Anit jalan acak via lorong & berhenti di samping murid (`lihat`), Akmal sapu pelan + sorot lebar 2 meja, nyiduk
   (Anit 18%, Akmal 30% per berhenti). Skill menyela dosen (`sela_`). Suara placeholder `suara/Suara.ts` (`?bisu=1`).
4. Murid selesai/keluar acak & diciduk → panik +15, `status.sumber` turun (min 0.4) kalau tetangga pergi;
   animasi jalan ke pintu `Kelas.keluar`.
5. Dosen di belakang: `dosenDiBelakang()` di DosenSprite → siluet, bayangan merayap ke arah pemain, sorot samar, bunyi hak.
6. Layar ketahuan `scenes/KetahuanScene.ts` (08) & hasil `scenes/HasilScene.ts` (05), data dari `scenes/akhir.ts`
   (`rangkum`), teks di `config/teksAkhir.ts`, helper UI `tampil/ui.ts`, murid tampak depan `gambar/ketahuan.ts`.
   R = coba lagi (seed baru), M / tombol = ke menu (sementara → PilihSkill sampai menu Tahap 3 ada).
7. Bug kepala Pak Akmal: penyebab = sprite DIPUTAR (goyang jalan) di renderer software SwiftShader → potongan persegi
   hilang. GPU asli (d3d11) aman. Fix: dosen & murid jalan tidak diputar lagi. ATURAN: jangan `setAngle` sprite yang
   sering bergerak (catatan di DosenSprite). SVG kini dirasterisasi ke canvas (`rasterSemuaSvg`, Boot.create).

**Beda dari mockup (sengaja)**: kertas hasil & sticky note tidak dimiringkan (aman dari bug rotasi di atas);
"Nama: kamu" (belum ada nama pemain); kartu peringkat = placeholder (Tahap 4); judul anotasi "Layar ketahuan"
di mockup 08 tidak ditampilkan (itu label mockup, bukan UI).

**Cara cek cepat**: `npm run dev` → `/?dosen=akmal&seed=4` (lewat layar pilih skill) atau tambah `&langsung=1`,
`&semua=1` (buka semua skill), `&bisu=1`. Hook dev `window.antiremed = {sim, scene}`;
`node tools/uji/cari.ts <dosen> <seed>` = daftar detik menarik (lihat/ciduk/belakang) buat screenshot.

**Masalah terbuka / berikutnya**
- Balancing masih kasar (angka "draf" di `sim/angka.ts`; bot pinter sering remed di dosen 3–5). Belum dites di GPU asli
  secara manual (Chrome extension tidak tersambung; cek visual via puppeteer headless + satu uji d3d11).
- Pose `angkat`/`tunjuk` kecil di kelas cuma dipakai `tunjuk` (nyiduk). Dosen belum "jalan nyamperin" di kelas
  sebelum layar ketahuan (langsung flash → layar 08 yang punya animasi nyamperin).
- Tahap 3 berikutnya: menu (mockup 04), alur 5 level + progres, tutorial, KHS/IPK, pengaturan.

**File disentuh**: sim/{sim,dosen,angka}.ts, config/teksAkhir.ts, gambar/{aset,dosen,ketahuan}.ts,
tampil/{Hud,DosenSprite,Sorot,Kelas,Skill,ui}.ts, scenes/{Boot,Kelas,PilihSkill,Ketahuan,Hasil,akhir}.ts,
suara/Suara.ts, main.ts, tools/uji/{sim,cari,lembar-dosen}.ts, docs/{ROADMAP,HANDOFF}.md, README.md.

## 2026-12-10 · Claude Code · Tahap 1 SELESAI
**STATUS: SELESAI.** Semua 6 poin Tahap 1 di ROADMAP dicentang. `npm run build` lolos, `npm run uji:sim` lolos,
dicek di `npm run dev` lewat screenshot headless (5 dosen, tanpa error konsol).

**Yang dikerjakan (per bagian)**
1. Simulasi `src/sim/` — murni TS, tanpa Phaser/DOM/Math.random/Date. Langkah tetap 60 Hz (`DT`).
   `rng.ts` (mulberry32), `angka.ts` (SEMUA angka draf), `denah.ts` (24 kursi, pemain kolom tengah baris 3 kiri),
   `geometri.ts` (segitiga sorot), `dosen.ts` (duduk: santai→tanda→lirik; punya rute: tanda mau jalan → keliling
   titik rute, berhenti sambil menyapu), `sim.ts` (`Simulasi`, `putarUlang`, `sidik`). Input direkam di
   `sim.rekaman` sebagai `{tick, jenis:'tahan'|'lepas'|'skill', slot}` → siap buat replay server (Tahap 4).
2. Kelas berlapis — SVG dibuat runtime oleh `src/gambar/` (port `pena.py`/`gen_kelas.py` ke TS), dimuat di Boot
   (`gambar/aset.ts`: blob URL → `load.svg`; origin di ASAL; pakai `pasang()`). `tampil/Kelas.ts`: ruang, papan
   (teks Phaser + sketsa materi per dosen), jam jalan (1 dtk = 1 menit dari 07.30), 12 meja, 20 varian murid
   diacak per seed, 1 murid tidur "z Z", pemain + aura/label "kamu"/kilau.
3. `tampil/DosenSprite.ts` (langkah, duduk di balik meja, ikon "!" + balon tanda) + `tampil/Sorot.ts`
   (segitiga denah dipetakan affine ke layar → yang terlihat = yang dihitung; merah kalau kamu kena).
4. `tampil/Hud.ts` — sesuai mockup 01 (nilai + garis/bintang C/B/A + huruf dilingkari, curiga, panik + sebab +
   efek, zoom kertas temen/contekan/HP yang goyang ∝ panik, 6 slot skill + `aturSlot()` buat cooldown).
5. `tampil/Efek.ts` — starburst COMBO ×N, "+N" hijau melayang, "lolos!", "combo putus!", "deg! panik +5", blank.
6. `tampil/Nyontek.ts` — pose & prop otomatis: 0–40 noleh + garis lirikan + "jawaban!", 40–70 kertas contekan,
   70+ HP menyala; keringat saat panik > 40; "???" saat blank.

**Keputusan (beda dari mockup / perlu diketahui)**
- 4 baris meja (24 kursi), dikonfirmasi Bas. Murid & meja diskala 0,8 biar muat (`SKALA_MURID` di `tampil/peta.ts`).
- Dosen "duduk" = sprite berdiri yang digeser turun di balik meja dosen (belum ada pose duduk/jalan/tampak belakang).
- Combo: naik tiap 8 dtk nyontek aman ATAU lolos lirikan; nyontek di dalam sorot → combo 0 (dicatat di GDD §3).
- Data dosen ditambah: `tandaSingkat`, `balon`, `kecepatan`, `nengok`, `lirik`; `papan` jadi 4 baris.
  Lama duduk Bu Dwi dinaikkan ke 16 dtk ("kebanyakan duduk"). Skill ditambah `label`/`ket` + `SKILL_BAWAAN`.
- tsconfig: `allowImportingTsExtensions` + `erasableSyntaxOnly`; `src/sim` & `config/dosen.ts` impor pakai `.ts`
  dan `import type`, tanpa parameter property/enum → bisa dijalankan Node langsung (dan Deno/Edge Function nanti).
- `public/assets/kelas-mockup.svg` tidak dimuat lagi (file dibiarkan, boleh dihapus).

**Berikutnya: Tahap 2** (ROADMAP). Saran urutan:
1. Efek 9 skill di `sim.ts` (input `skill` sudah masuk tapi diabaikan; lihat komentar "skill: Tahap 2"),
   cooldown di status → `hud.aturSlot()`.
2. Perilaku khas 5 dosen + tanda masing-masing di `sim/dosen.ts` (sekarang semua pakai pola umum).
3. Murid selesai/keluar acak + diciduk → set `murid[i].hadir=false` (tampilan & panik "kelas sepi" sudah siap).
4. Dosen di belakang: bayangan + suara. Layar ketahuan (08) & hasil (05) menggantikan teks sementara di `KelasScene.akhir()`.

**Cara cek**
- `npm run build` · `npm run uji:sim` · `npm run dev` lalu buka `http://localhost:5173/?dosen=dwi&seed=3`
  (`dosen=r|dwi|helen|anit|akmal`). Di mode dev ada `window.antiremed = { sim, scene }` buat debug.
- Ekstensi Chrome tidak tersambung di sesi ini; screenshot dibuat pakai puppeteer-core + Chrome sistem
  (`--use-angle=swiftshader`), skripnya di scratchpad sesi (tidak masuk repo).

**Masalah terbuka**
- Sekali di screenshot headless kepala Pak Akmal tidak tergambar saat jalan di lorong kiri; dicoba ulang di posisi
  yang sama 3× dan normal → kemungkinan glitch renderer headless. Tolong lihat sekilas di browser asli.
- Angka balancing masih kasar (bot "pinter" di `uji:sim` sering remed di dosen 3–5 karena sorot jalan lebar). Tahap 5.
- Balon tanda bisa menutupi tulisan papan saat dosen di meja (mockup juga begitu; boleh digeser nanti).
- Dev server sudah dimatikan di akhir sesi (port 5173 bebas).

**ATURAN KERAS**: jangan `git commit`/`git push`; jangan taruh kunci di repo; teks game pakai "kamu".

## 2026-12-10 · Claude (chat desain) · Tahap 0 selesai
**Status**
- Project Vite + Phaser 4 + TS sudah jalan. `npm run build` lolos.
- `KelasScene` = prototipe loop inti di atas gambar kelas statis (Pak R ngelirik tiap 8–12 dtk dengan tanda 1,5 dtk).
- Data 5 dosen (`src/config/dosen.ts`) & 9 skill (`src/config/skill.ts`) sudah sesuai GDD.
- Dokumen desain lengkap di `docs/`, mockup di `docs/mockup/`.

**Berikutnya**: Tahap 1 di `docs/ROADMAP.md`, mulai dari memisahkan simulasi ke `src/sim/`.

**Masalah terbuka**
- Teks di dalam `kelas-mockup.svg` tampil dengan font fallback (SVG-sebagai-gambar tidak bisa akses webfont). Wajar untuk tahap 0; diganti di tahap 1.
- Belum ada repo git di folder ini; Bas yang akan `git init`/commit/push sendiri.
