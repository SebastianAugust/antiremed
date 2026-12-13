# Setup Supabase (peringkat online Ujian Harian)

Tanpa langkah ini game **tetap jalan**: Ujian Harian bisa dimainkan, papan peringkat pakai mode lokal
(cuma skor di HP itu sendiri). Ikuti langkah di bawah kalau mau papan online beneran. Waktu: ±15 menit.

Yang disiapkan di repo:
- `supabase/migrations/20261211000000_anti_remed.sql` → SQL buat bikin tabel (tinggal tempel).
- `supabase/functions/anti-remed/index.ts` → kode server, **satu file**, tinggal tempel.
  (Sumber aslinya di `supabase/sumber/`; file di `functions/` adalah hasil `npm run supabase:bundel`.)

---

## 1. Bikin proyek

1. Buka <https://supabase.com> → **Start your project** → masuk pakai GitHub.
2. Klik **New project**.
   - **Name**: `anti-remed`
   - **Database Password**: klik *Generate a password*, simpan di pengelola password. (Game tidak butuh password ini.)
   - **Region**: *Southeast Asia (Singapore)* (paling dekat ke Indonesia).
   - Plan **Free** sudah cukup.
3. Klik **Create new project**, tunggu ±2 menit sampai statusnya hijau.

## 2. Bikin tabel (SQL)

1. Menu kiri → **SQL Editor** → **New query**.
2. Buka file `supabase/migrations/20261211000000_anti_remed.sql` di VS Code, **Ctrl+A, Ctrl+C**.
3. Tempel di SQL Editor → klik **Run** (atau Ctrl+Enter).
4. Harus muncul *Success. No rows returned*.
5. Cek: menu kiri → **Table Editor** → ada tabel `pemain` dan `skor`.
   Kalau Supabase nanya soal RLS: biarkan **RLS enabled**. Memang sengaja dikunci, semua akses lewat server.

## 3. Pasang server (Edge Function)

1. Menu kiri → **Edge Functions** → **Deploy a new function** → pilih **Via Editor**.
2. Nama fungsi: **`anti-remed`** (persis, pakai strip; game memanggil nama ini).
3. Hapus semua contoh kode di editor.
4. Buka `supabase/functions/anti-remed/index.ts` di VS Code, **Ctrl+A, Ctrl+C**, tempel di editor Supabase.
5. Klik **Deploy function**. Tunggu sampai muncul tanda berhasil.
6. **Penting:** buka fungsi `anti-remed` → tab **Details** (atau **Settings**) →
   matikan **Enforce JWT verification** / **Verify JWT** → **Save**.
   (Game tidak pakai login, jadi tidak ada JWT. Keamanannya diurus di dalam fungsi: token per pemain + putar ulang rekaman.)

Server otomatis dapat alamat proyek & kunci rahasia dari Supabase. Tidak perlu isi apa-apa lagi.
Kalau nanti log fungsi berisi `PostgREST 401` (lihat langkah 6), baca bagian **Masalah umum**.

## 4. Ambil URL & kunci publik

1. Menu kiri bawah → **Project Settings** (ikon gerigi) → **API Keys** (di versi lama: **API**).
   Bisa juga lewat tombol **Connect** di atas.
2. Salin dua hal:
   - **Project URL**: bentuknya `https://abcdefghijkl.supabase.co`
   - **Publishable key** (`sb_publishable_...`). Kalau yang ada cuma versi lama, pakai **anon public** (`eyJ...`).
3. **JANGAN** salin *secret* / *service_role* key ke game. Itu kunci rahasia, cuma untuk server.

## 5. Isi `.env` (di komputer)

Di folder proyek ada `.env.example`. Salin jadi `.env` (kalau belum ada), lalu isi:

```
VITE_SUPABASE_URL=https://abcdefghijkl.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_xxxxxxxxxxxxxxxx
VITE_URL_GAME=https://antiremed.vercel.app
```

`.env` sudah ada di `.gitignore` jadi tidak ikut ke-commit. Kunci publik ini memang aman dilihat orang
(tabelnya dikunci RLS), tapi tetap jangan di-commit biar rapi.

## 6. Coba

1. `npm run dev` → buka <http://localhost:5173>.
2. Menu → **Ujian Harian** → kerjain sampai selesai.
3. Di layar hasil, kartu "peringkat hari ini" harus menampilkan nama kamu **tanpa** tulisan *mode offline*.
4. Di Supabase → **Table Editor** → `skor` → ada 1 baris baru.
5. Kalau gagal: Supabase → **Edge Functions** → `anti-remed` → **Logs**. Pesan error ada di situ.

## 7. Di Vercel

Isi dua variabel yang sama di Vercel (lihat `docs/DEPLOY.md`): **Settings → Environment Variables** →
`VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` → lalu **Redeploy**. Variabel `VITE_` dibaca saat build,
jadi wajib redeploy setelah mengubahnya.

---

## Kalau logika game diubah (WAJIB dibaca)

Server memutar ulang ujian pakai kode simulasi yang sama dengan game (`src/sim/`, `src/config/dosen.ts`, `src/config/skill.ts`).
Kalau salah satu file itu diubah (misal balancing), **server juga harus diperbarui**, kalau tidak skor di server beda dengan di HP:

1. `npm run supabase:bundel`
2. Supabase → Edge Functions → `anti-remed` → **Code** → tempel ulang isi `supabase/functions/anti-remed/index.ts` → **Deploy**.
3. Sebaiknya deploy server dan game (Vercel) berdekatan, idealnya dekat jam 00.00 WIB (ganti hari).

## Skor yang ditahan

Skor janggal (klik super cepat kayak makro, atau nilai ≥90 dengan curiga <10%) tetap disimpan tapi **tidak tampil** di papan.
Cek lewat SQL Editor:

```sql
select s.id, s.tanggal, p.nama, s.nilai, s.curiga_maks, s.alasan
from skor s join pemain p on p.id = s.pemain_id
where s.ditahan order by s.dibuat desc;

-- loloskan kalau ternyata wajar:
update skor set ditahan = false where id = 123;
```

## Masalah umum

| Gejala | Penyebab & solusi |
|---|---|
| Hasil masih bilang *mode offline* | `.env` belum diisi / dev server belum di-restart. Matikan `npm run dev`, nyalakan lagi. |
| *server peringkat lagi nggak bisa dihubungi* | Nama fungsi bukan `anti-remed`, atau **Verify JWT** masih nyala (langkah 3.6). |
| Log: `PostgREST 401` / `Invalid API key` | Proyek baru yang cuma punya kunci `sb_secret_...`. Buka **Project Settings → API Keys**, salin **secret key**, lalu **Edge Functions → Secrets → Add new secret**: nama `KUNCI_RAHASIA`, isi kunci itu. Deploy ulang fungsi. |
| Log: `relation "public.pemain" does not exist` | Langkah 2 (SQL) belum dijalankan / gagal. |
| Skor di papan beda dengan di HP | Server belum diperbarui setelah logika game diubah (lihat bagian di atas). |

## Alternatif: lewat terminal (opsional)

Tanpa instal global, pakai `npx`:

```
npx supabase init        # sekali saja; jawab N kalau ditanya soal VS Code/IntelliJ
npx supabase login
npx supabase link --project-ref abcdefghijkl
npx supabase db push
npx supabase functions deploy anti-remed --no-verify-jwt
```

(`project-ref` = bagian depan URL proyek. `db push` membaca folder `supabase/migrations/`.)
