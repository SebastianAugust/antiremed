# Deploy ke Vercel

Game ini statis (hasil `npm run build` di folder `dist/`). Pengaturan Vercel sudah ada di `vercel.json`
(framework Vite, perintah build, folder output), jadi tinggal impor repo. Waktu: ±10 menit.

## 0. Sebelum mulai (di komputer)

1. Pastikan lolos:
   ```
   npm run build
   npm run uji:sim
   ```
2. Commit & push ke GitHub (Bas sendiri). `.env` **tidak** ikut (sudah di `.gitignore`), itu memang benar.

## 1. Impor repo

1. Buka <https://vercel.com> → masuk pakai GitHub.
2. **Add New… → Project**.
3. Di daftar repo, cari repo game ini → **Import**.
   Kalau repo tidak muncul: klik **Adjust GitHub App Permissions** → beri akses ke repo itu.
4. Halaman **Configure Project**:
   - **Project Name**: `antiremed` (ini yang menentukan alamat `antiremed.vercel.app`; kalau sudah dipakai orang, pilih nama lain).
   - **Framework Preset**: otomatis **Vite**. Biarkan.
   - **Root Directory**: biarkan `./`.
   - **Build & Output Settings**: biarkan (diambil dari `vercel.json`).

## 2. Environment Variables

Masih di halaman yang sama, buka **Environment Variables**, tambahkan:

| Key | Value |
|---|---|
| `VITE_URL_GAME` | alamat game, misal `https://antiremed.vercel.app` (tanpa `/` di akhir) |
| `VITE_SUPABASE_URL` | dari Supabase (lihat `docs/SETUP-SUPABASE.md` langkah 4). **Boleh dikosongkan** dulu. |
| `VITE_SUPABASE_ANON_KEY` | kunci publik Supabase (`sb_publishable_...` / anon). **Boleh dikosongkan** dulu. |

Kalau dua variabel Supabase kosong, game tetap jalan: Ujian Harian bisa dimainkan, papan peringkat mode lokal.

## 3. Deploy

1. Klik **Deploy**. Tunggu ±1 menit sampai muncul kembang api 🎉.
2. Klik gambar preview / **Visit** → game kebuka.
3. Kalau alamat akhirnya **beda** dari `VITE_URL_GAME` (misal `antiremed-abc.vercel.app`):
   **Settings → Environment Variables** → ubah `VITE_URL_GAME` → **Deployments** → titik tiga di deploy terakhir → **Redeploy**.
   (Alamat ini dipakai di teks share dan gambar preview link.)

Setiap push ke branch utama nanti otomatis ke-deploy ulang. Branch lain dapat alamat "preview" sendiri.

## 4. Cek setelah deploy

- [ ] Buka di laptop: menu muncul, bisa main Kampanye & Ujian Harian.
- [ ] Buka di HP (landscape): tombol TAHAN & skill jalan; kalau HP diputar tegak muncul layar "putar HP".
- [ ] Ada suara setelah klik pertama (browser memblokir suara sebelum ada sentuhan/klik).
- [ ] Tempel link di WhatsApp/Discord → muncul gambar preview (kertas ujian nilai A).
      Kalau belum muncul, tunggu beberapa menit (cache) atau cek di <https://www.opengraph.xyz>.
- [ ] Kalau Supabase sudah diatur: selesai Ujian Harian → kartu peringkat tidak bilang *mode offline*.

## Ganti variabel nanti

Variabel `VITE_...` dibaca saat **build**, jadi setiap kali diubah di Vercel harus **Redeploy**.

## Kalau build gagal di Vercel

Buka deploy yang gagal → **Building** → baca baris merah paling bawah.
- Error TypeScript: jalankan `npm run build` di komputer, perbaiki, push lagi.
- `npm ci` gagal: pastikan `package-lock.json` ikut di-commit.
