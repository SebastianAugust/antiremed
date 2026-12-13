# Gaya visual: "buku tulis"

Semua digambar seperti coretan **pulpen biru di kertas buku bergaris**, dengan aksen tinta merah (koreksi dosen) dan stabilo kuning.

## Palet (`src/config/tema.ts`)
| Nama | Hex | Pakai untuk |
|---|---|---|
| tinta | #1F3A93 | garis, teks utama |
| merah | #D7263D | koreksi, curiga, bahaya |
| stabilo | #FFE066 (gelap #E8B800) | sorot dosen, sorotan, tombol utama |
| kertas | #FBF7EA | latar |
| garis buku | #BFD7F0 | garis horizontal tiap 32px |
| margin | #E58C8C | garis margin merah vertikal di x=64 |
| kulit | #F6D5B8 | |
| kayu | #E9C893 / #D4B07A | meja |
| sub | #4A5A8C | teks sekunder |
| panik | #E0702A | bar panik |
| hijau | #2E8B57 | hal baik |

## Font
- **Caveat** (600/700): judul, angka besar, label tulisan tangan
- **Kalam** (400/700): teks isi
- **Permanent Marker**: logo, stempel (KETAHUAN!, nilai)
Dipasang via `@fontsource/*` (self-host, jangan pakai Google Fonts CDN).

## Aturan gaya
- Garis sedikit goyang (wobble), sudut kotak tidak simetris (`border-radius: 14px 9px 13px 10px`), elemen agak miring (−1°..1°).
- Tidak ada emoji. Ikon digambar sebagai coretan.
- Tombol: bentuk lonjong tulisan tangan, tombol utama isi stabilo.
- Logo: ikon "Nilai A" (kertas ujian + A dilingkari merah, latar kuning) — `public/assets/ikon.svg` — + wordmark "Anti **Remed**" (Remed merah) dengan Permanent Marker.

## Aset
- `public/assets/kelas-mockup.svg` — kelas statis dari mockup (tahap 0 saja).
- `public/assets/dosen/{r,dwi,helen,anit,akmal}.svg` — tampak depan berdiri.
- `tools/art/` — sumber Python: `pena.py` (helper garis goyang, elips, arsir), `dosen_fig.py` (5 dosen, hijab, ekspresi), `gen_kelas.py` (kelas, murid, pemain). Bisa diadaptasi untuk membuat sprite terpisah/varian pose (duduk, jalan 2 frame, noleh, main HP).

## Tajam di semua layar (HD) — `src/tampil/layar.ts`
Semua posisi & ukuran di kode tetap **koordinat logika 1280×720**. `layar.ts` yang memetakannya ke piksel layar asli.
- **RES** = lebar game di layar dalam piksel fisik (sudah kena devicePixelRatio) / 1280, dijepit 1..3. Kanvas = 1280·RES × 720·RES,
  jadi 1 piksel kanvas = 1 piksel layar. Scale Manager dipakai mode `NONE` (bukan `FIT`): ukuran CSS & posisi tengah dihitung sendiri
  dalam piksel fisik bulat, karena `FIT` bisa jatuh di setengah piksel di scaling 125/150%.
- **Kamera**: `PluginLayar` men-zoom kamera utama tiap scene. Kamera tambahan / jendela khusus wajib lewat `aturKamera()`
  (koordinat logika), jangan `setViewport`/`setZoom` langsung.
- **Teks**: `scene.add.text` otomatis jadi `TeksHd` (resolusi RES). Jangan `new Phaser.GameObjects.Text` kecuali buat mengukur.
- **SVG** (`gambar/aset.ts`): diraster di RES × skala tampil. Kalau sebuah tekstur di-`setScale(n)`, daftarkan n di `skalaTampil()`.
  Ikon skill punya dua tekstur: `ikon-x` (slot) dan `ikon-x-besar` (kartu & tirai toilet).
- **Kertas miring** (`Miring`): digambar di RES, hurufnya langsung `fillText`. Perintah ke `m.ctx` dicatat supaya bisa diulang saat RES
  berubah, jadi jangan simpan konteks aslinya atau menggambar kanvas lain yang isinya bakal berubah.
- **Tekstur kanvas baru**: pakai `pasangTekstur(textures, key, kanvas, w, h, r)`; buat sprite-nya ukuran tetap w×h logika.
- `tajamkan(img)`: gambar yang tampil 1:1 dan tidak diputar posisinya dibulatkan ke piksel (tanpa ini tetap agak lembut).
- **Layar goyang**: `goyangLayar()`, bukan `cameras.main.shake()` (Phaser mengalikannya dengan zoom). **Pointer**: pakai `p.worldX/worldY`.
- **Resize / pindah monitor**: kanvas & kamera langsung ikut; teks, kertas, dan SVG (kalau beda > 8%) digambar ulang 0,25 dtk setelah diam.
- **Memori**: sisi tekstur maks 4096 (atau batas WebGL), jatah total 24 juta piksel di HP / 64 juta di desktop (RES raster diturunkan
  kalau lewat). Salinan kanvas SVG di RAM dilepas setelah masuk GPU; konteks WebGL hilang → diraster ulang.
  Terukur: 45 MB di HP 844×390 DPR 3, 35 MB di 1080p, ±155 MB di 4K (RES 3).
- Debug: `?res=1` = tampilan lama yang buram, `?res=3` = paling tajam. Perbandingan: `docs/cek-hd/`.

## Teks tidak boleh terpotong
**Penyebab**: Phaser membuat kanvas teks selebar `measureText().width`, yaitu lebar *maju* huruf, bukan lebar *tinta*.
Huruf Caveat/Kalam menjorok keluar dari angka itu (ekor kanan "0", "t", "i", "{"; ekor kiri "j"; bawah "g"), jadi terpotong
di tepi kanvas teks. Sama di semua RES. `gayaTeks()` dulu menambal sisi kanan saja, `gaya()` di HUD & papan tulis tidak.

**Perbaikan**: `TeksHd.updateText()` (`tampil/layar.ts`) menggambar kanvas dengan ruang tinta `0,35 × ukuran huruf + tebal
garis` di keempat sisi, lalu frame-nya digeser balik (trim negatif). `width`, `height`, origin, dan hit area tetap ukuran logika,
jadi tidak ada yang pindah. Latar teks (`backgroundColor`) digambar sendiri supaya tetap seukuran kotak teks.
Jangan menambal dengan `padding` atau menggeser koordinat per teks.

**Teks yang panjangnya berubah** (nama pemain, judul ujian, deskripsi): ukur dulu, jangan mengandalkan koordinat tetap.
Contoh: nama skill di `Hud.ts` mengecil kalau lewat kartu, judul di `HasilScene.ts` naik baris (`Miring.ukur`),
progres di `PencapaianScene.ts` mengikuti tinggi deskripsi. Elemen HTML (kotak ketik) selalu di atas kanvas:
sembunyikan kalau ada lapisan di atasnya.
