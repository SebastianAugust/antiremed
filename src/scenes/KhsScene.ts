import Phaser from 'phaser';
import { DOSEN } from '../config/dosen';
import { FONT, WARNA } from '../config/tema';
import { TARGET } from '../sim';
import { ipk, levelTerbuka, namaPemain, simpanan } from '../simpan';
import { Miring } from '../tampil/miring';
import { judulHalaman, latarBuku, lingkaranKanvas, pindah, tautan, tombolLonjong } from '../tampil/ui';
import type { DataPilihSkill } from './alur';

/** KHS & IPK (mockup 14): rapor 5 ujian kampanye, IPK (A=4, B=3, C=2), statistik harian, "ambil remed" buat nilai C. */
export class KhsScene extends Phaser.Scene {
  constructor() {
    super('Khs');
  }

  create() {
    latarBuku(this);
    judulHalaman(this, 'KHS & IPK', 'rapor semua ujian kampanye');
    const s = simpanan();
    const k = new Miring(this, 98, 98, 816, 438, -0.3);
    k.kartu();
    k.teks(22, 22, 'KARTU HASIL STUDI', 21, WARNA.tinta, FONT.badan, true);
    k.teks(22, 54, `Semester I · Nama: ${namaPemain()} · Program Studi: Ilmu Nyontek`, 14, WARNA.sub, FONT.badan, false);
    k.garis(22, 84, 792, 84, WARNA.tinta, 2);
    const kol = [26, 96, 308, 424, 470, 528];
    ['kode', 'mata ujian', 'dosen', 'nilai', 'huruf', 'bintang'].forEach((h, i) => k.teks(kol[i], 98, h, 17, WARNA.tinta, FONT.badan, true));
    k.garis(22, 130, 792, 130, WARNA.tinta, 2);
    const remed: { y: number; id: string }[] = [];
    DOSEN.forEach((d, i) => {
      const y = 146 + i * 52;
      const h = s.level[d.id];
      const buka = levelTerbuka(d.level);
      const lulus = (h?.bintang ?? 0) > 0;
      const w = lulus || buka ? WARNA.tinta : '#A7B0CC';
      k.teks(kol[0], y, `UJ-0${d.level}`, 17, w, FONT.badan, false);
      k.teks(kol[1], y, d.ujian, 17, w, FONT.badan, lulus);
      k.teks(kol[2], y, d.nama, 17, w, FONT.badan, false);
      if (lulus && h) {
        const huruf = h.bintang === 3 ? 'A' : h.bintang === 2 ? 'B' : 'C';
        k.teks(kol[3], y, String(h.nilai), 18, w, FONT.judul, false);
        lingkaranKanvas(k.ctx, kol[4] + 16, y + 13, 16, 15, 2.2);
        k.teks(kol[4] + 16, y + 13, huruf, 17, WARNA.merah, FONT.marker, false, 0, 0.5, 0.5);
        k.teks(kol[5], y - 2, '★'.repeat(h.bintang) + '☆'.repeat(3 - h.bintang), 20, WARNA.merah, FONT.badan, false);
        if (h.bintang === 1) remed.push({ y, id: d.id });
      } else {
        k.teks(kol[3], y, '–', 18, w, FONT.badan, false);
        k.teks(kol[4] + 8, y, '–', 18, w, FONT.badan, false);
        k.teks(kol[5], y, buka ? '☆☆☆' : 'terkunci', buka ? 20 : 16, w, FONT.badan, false);
        if (buka && !lulus) remed.push({ y, id: d.id });
      }
      if (i < DOSEN.length - 1) k.garis(22, y + 38, 792, y + 38, '#C9D3F2', 1, [4, 4]);
    });
    k.teks(26, 402, `Target sama di semua level: C ≥ ${TARGET.C} · B ≥ ${TARGET.B} · A ≥ ${TARGET.A}. Nilai C bisa diulang lewat "ambil remed".`, 14, WARNA.tinta, FONT.badan, false);
    k.jadi();
    for (const r of remed) {
      const lulus = (s.level[r.id as keyof typeof s.level]?.bintang ?? 0) > 0;
      const p = k.titik(680, r.y + 12);
      tombolLonjong(this, p.x, p.y, 120, 38, lulus ? 'ambil remed' : 'kerjain', 'garis', () => {
        const data: DataPilihSkill = { mode: 'kampanye', dosen: r.id as DataPilihSkill['dosen'] };
        pindah(this, 'PilihSkill', data);
      });
    }

    // ---- kartu IPK
    const n = ipk();
    const h = s.hitung;
    const p = new Miring(this, 944, 100, 302, 388, 0.8);
    p.kartu();
    p.teks(26, 20, 'IPK sementara', 15, WARNA.sub, FONT.badan, false);
    p.teks(22, 42, n.jumlah ? n.ipk.toFixed(2).replace('.', ',') : '0,00', 76, WARNA.merah, FONT.marker, false);
    p.teks(26, 130, `dari ${n.jumlah} ujian (A=4, B=3, C=2)`, 15, WARNA.tinta, FONT.badan, false);
    p.garis(26, 166, 278, 166, WARNA.sub, 2, [7, 5]);
    const baris = (y: number, a: string, b: string) => {
      const t = p.teks(26, y, a, 16, WARNA.tinta, FONT.badan, false);
      p.teks(26 + t.w, y, b, 16, WARNA.tinta, FONT.badan, true);
    };
    baris(178, 'bintang: ', `${n.bintang} / 15`);
    baris(206, 'ujian harian: ', `${h.harianMain}× main`);
    baris(234, 'rata-rata harian: ', h.harianMain ? String(Math.round(h.harianJumlahNilai / h.harianMain)) : '–');
    baris(262, 'streak terbaik: ', `${h.streakTerbaik} hari`);
    p.ctx.fillStyle = '#FFE066';
    p.ctx.beginPath();
    p.ctx.roundRect(22, 302, 258, 62, 8);
    p.ctx.fill();
    const cumlaude = n.jumlah >= 5 && n.ipk >= 3.5;
    p.teks(36, 310, cumlaude ? 'Predikat kamu:' : 'IPK ≥ 3,5 dapet predikat', 15, WARNA.tinta, FONT.badan, false);
    p.teks(36, 332, '"Cumlaude Jalur Lirik"', 16, WARNA.tinta, FONT.badan, true);
    p.jadi();

    tautan(this, 100, 662, '← kembali', () => pindah(this, 'Menu'));
    this.input.keyboard!.on('keydown-ESC', () => pindah(this, 'Menu'));
  }
}
