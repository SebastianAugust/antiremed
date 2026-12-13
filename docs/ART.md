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
