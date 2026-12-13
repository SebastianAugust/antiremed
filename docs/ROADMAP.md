# Roadmap

Kerjakan urut. Centang `[x]` saat selesai, lalu perbarui `docs/HANDOFF.md`.
Tiap tahap diakhiri: `npm run build` lolos + dicek di `npm run dev`.

## Tahap 0 — Fondasi (SUDAH)
- [x] Vite + Phaser 4 + TypeScript, font (fontsource), favicon
- [x] Aset SVG dari mockup: `kelas-mockup.svg`, 5 dosen, ikon
- [x] Prototipe loop inti di `KelasScene` (tahan SPASI, nilai/curiga/panik, Pak R ngelirik berkala)

## Tahap 1 — Kelas yang hidup
- [x] Pisahkan simulasi ke `src/sim/` (murni TS, deterministik, input = waktu + tombol, pakai RNG ber-seed). Phaser cuma render.
- [x] Gambar kelas berlapis (bukan satu gambar statis): ruang + papan (teks materi pakai teks Phaser/fon tulisan tangan), meja, murid (variasi rambut/baju), pemain dengan aura + label "kamu" + kilau. Sumber gaya: `tools/art/gen_kelas.py`.
  Catatan: `<text>` di dalam SVG yang dimuat sebagai gambar TIDAK bisa pakai webfont → teks harus dibuat di Phaser.
- [x] Dosen sebagai sprite yang bergerak di lorong (rute dari `src/config/dosen.ts`, petakan dari denah 240×196 ke koordinat kelas), sorot pandang (cone) yang benar secara geometri.
- [x] HUD lengkap sesuai mockup 01: nilai + garis C/B/A, curiga, **panik**, zoom kertas temen (goyang saat panik), slot skill.
- [x] Combo besar di tengah layar + angka "+3" melayang.
- [x] Animasi cara nyontek berganti otomatis (lirik temen → kertas kecil → HP) sesuai nilai.

## Tahap 2 — Dosen, murid, skill
- [x] 5 perilaku dosen + tanda masing-masing (visual + ikon + suara placeholder) sesuai GDD §5.
- [x] Murid selesai & keluar (acak), murid diciduk (Bu Anit, Pak Akmal) → efek ke panik & sumber contekan.
- [x] Dosen di belakang: bayangan + suara.
- [x] 9 skill + cooldown + pemilihan 6 slot.
- [x] Layar ketahuan (mockup 08) dan layar hasil (mockup 05).

## Tahap 3 — Kampanye & menu
- [x] Menu pilih mode (mockup 04), alur 5 level, simpan progres (localStorage).
- [x] Tutorial Level 0 (mockup 11).
- [x] KHS & IPK, Pencapaian, Pengaturan (mockup 14–16).
- [x] Loading + jeda (mockup 09).
- [x] Kontrol HP landscape + layar putar HP + getar (mockup 10).

## Tahap 4 — Ujian Harian & peringkat
- [x] Generator kelas harian dari seed tanggal WIB (GDD §7).
- [x] Supabase: tabel skor + Edge Function replay/validasi (GDD §8). Kunci di `.env`. Tulis langkah setup Supabase di `docs/SETUP-SUPABASE.md` (Bas yang klik-klik di dashboard, jadi buat langkahnya sejelas mungkin; SQL siap tempel).
- [x] Papan semua / kelas / temen, nama panggilan + kode pemulihan.
- [x] Teks share + gambar OG (mockup 07).

## Tahap 5 — Suara, polish, rilis
- [x] Suara (GDD §10), musik berlapis.
- [x] Aksesibilitas: kurangi gerakan, tanda pakai ikon, ukuran teks.
- [x] Balancing angka (catat di GDD).
- [x] Siap deploy Vercel (build statis). Tulis `docs/DEPLOY.md` langkah import repo di Vercel.
