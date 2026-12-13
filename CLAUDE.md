# Anti Remed — aturan kerja buat Claude Code

Game web "simulator nyontek di kelas" (dulu prototipe UAS Grafkom "Lirik Dikit").
Pemilik: Sebastian (Bas). Dia **nyerahin full** pengerjaan ke Claude Code: jangan minta dia ngoding,
nginstal, atau ngedit file sendiri. Kalau butuh keputusan desain, tanya singkat lalu lanjut.

## Aturan wajib
1. **JANGAN PERNAH `git commit` atau `git push`.** Bas yang commit & push sendiri. Boleh `git status`/`git diff` buat ngecek.
   Kalau folder belum jadi repo git, jangan `git init` kecuali diminta.
2. **Catatan serah terima (handoff).** Kerjakan per tahap di `docs/ROADMAP.md`. Selalu perbarui
   `docs/HANDOFF.md` (lagi ngerjain apa, rencana berikutnya, file yang disentuh, masalah yang belum beres)
   **setiap selesai satu bagian, dan segera saat mendekati batas usage/konteks**, supaya agen lain bisa lanjut persis dari situ.
   Di awal sesi: baca `docs/HANDOFF.md` dulu.
3. **Jangan commit rahasia.** Kunci Supabase cuma di `.env` (sudah di `.gitignore`). Contoh di `.env.example`.
4. Setiap selesai tahap: `npm run build` harus lolos tanpa error TypeScript, dan cek manual pake `npm run dev`.
5. Teks di game pakai **bahasa Indonesia santai** (gue/lu jangan; pakai "kamu"), gaya tulisan tangan.
6. Desain harus ngikutin mockup di `docs/mockup/*.png` dan `docs/ART.md`. Kalau ragu, mockup menang.
   Kalau mau beda dari mockup, catat alasannya di HANDOFF.

## Peta dokumen
- `docs/GDD.md` — desain game lengkap (mekanik, bar, dosen, skill, mode, layar).
- `docs/ROADMAP.md` — tahap kerja + checklist. Kerjakan urut.
- `docs/ART.md` — palet, font, aturan gaya "buku tulis", cara pakai aset.
- `docs/HANDOFF.md` — status terakhir.
- `docs/mockup/` — 17 gambar mockup (01-main = gameplay).
- `tools/art/` — script Python sumber gambar SVG (referensi; path di dalamnya masih path lama).

## Stack
Phaser 4 + TypeScript + Vite. Resolusi dasar 1280×720, `Scale.FIT`. Deploy ke Vercel (static).
Tahap 4 pakai Supabase (Postgres + Edge Function) buat Ujian Harian & peringkat.

## Perintah
- `npm install` — pasang dependensi
- `npm run dev` — server lokal (http://localhost:5173)
- `npm run build` — typecheck + build ke `dist/`
