import Phaser from 'phaser';
import { FONT, WARNA, hex } from '../config/tema';
import { adaServer, ambilPapan, tambahTemen } from '../online/papan';
import type { JenisPapan } from '../online/papan';
import { buatHarian, tanggalCantik, tanggalWIB } from '../sim/harian';
import { simpanan } from '../simpan';
import { Miring } from '../tampil/miring';
import { judulHalaman, kotakKetik, latarBuku, pindah, tautan, teks, tombolKotak } from '../tampil/ui';

/**
 * Peringkat (mockup 13): papan harian semua orang / satu kelas / temen + penjelasan.
 * Tanpa Supabase: papan lokal (cuma skor di perangkat ini), dengan keterangan jelas.
 */
export class PeringkatScene extends Phaser.Scene {
  private isi: Phaser.GameObjects.GameObject[] = [];
  private jenis: JenisPapan = 'semua';
  private tab: ReturnType<typeof tombolKotak>[] = [];

  constructor() {
    super('Peringkat');
  }

  create() {
    latarBuku(this);
    const tgl = tanggalWIB(Date.now());
    const spek = buatHarian(tgl);
    judulHalaman(this, 'Peringkat', `Ujian Harian #${spek.nomor} · ${tanggalCantik(tgl)}`);
    const m = new Miring(this, 98, 98, 400, 470, -1);
    m.kartu();
    m.jadi();
    const a = simpanan().akun;
    const jenis: [JenisPapan, string, number][] = [['semua', 'semua', 72], ['kelas', a.kelas ? `kelas ${a.kelas}` : 'kelas', 104], ['temen', 'temen', 72]];
    let x = 120;
    this.tab = jenis.map(([j, label, w]) => {
      const t = tombolKotak(this, x + w / 2, 136, w, 34, label, j === this.jenis, () => this.pilih(j, tgl), 15);
      x += w + 10;
      return t;
    });
    void this.muat(tgl);

    // penjelasan (mockup 13 kanan)
    const poin: [string, string][] = [
      ['Tanpa login', 'Cukup nama panggilan. Disimpan di browser, plus kode pemulihan 6 huruf buat pindah HP (Pengaturan → Akun).'],
      ['Papan kelas', 'Isi kode kelas (misal TI-B) di Pengaturan, bagiin ke temen, nanti ada papan khusus kalian.'],
      ['Anti curang', 'Yang dikirim ke server rekaman input, bukan skor. Server mainin ulang pake kursi dan dosen hari itu, terus ngitung skornya sendiri.'],
      ['Batas kiriman', '1 percobaan resmi per hari. Sisanya latihan. Skor yang nggak masuk akal ditahan dulu.'],
      ['Nama aman', 'Nama panggilan disaring dari kata kasar.'],
    ];
    let y = 100;
    for (const [j, k] of poin) {
      this.add.graphics().fillStyle(hex(WARNA.merah)).fillCircle(540, y + 12, 5);
      teks(this, 556, y, j, 19, WARNA.tinta, FONT.badan, true);
      const t = teks(this, 556, y + 26, k, 15, WARNA.tinta, FONT.badan, false, 680);
      y += 26 + t.height + 16;
    }
    // temen
    const yT = 470;
    teks(this, 540, yT, 'Tambah temen', 19, WARNA.tinta, FONT.badan, true);
    const infoT = teks(this, 760, yT + 44, '', 15, WARNA.hijau, FONT.badan, false);
    if (adaServer) {
      teks(this, 540, yT + 70, a.kodeTemen ? `kode temen kamu: ${a.kodeTemen} (kasih ke temen kamu)` : 'kode temen kamu muncul setelah kirim skor harian pertama.', 15, WARNA.sub, FONT.badan, false);
      const el = kotakKetik(this, 540, yT + 30, 200, 36, '', {
        huruf: 22, maks: 5, kapital: true, placeholder: 'kode temen',
        saatEnter: (v) => {
          infoT.setText(tambahTemen(v));
          el.value = '';
          if (this.jenis === 'temen') void this.muat(tgl);
        },
      });
    } else {
      teks(this, 540, yT + 30, 'Peringkat online belum nyala (server belum diatur), jadi papan masih mode lokal.', 15, WARNA.sub, FONT.badan, false, 680);
    }

    tautan(this, 100, 662, '← kembali', () => pindah(this, 'Menu'));
    this.input.keyboard!.on('keydown-ESC', () => pindah(this, 'Menu'));
  }

  private pilih(j: JenisPapan, tgl: string) {
    this.jenis = j;
    this.tab.forEach((t, i) => t.gambar(['semua', 'kelas', 'temen'][i] === j));
    void this.muat(tgl);
  }

  private async muat(tgl: string) {
    for (const o of this.isi) o.destroy();
    this.isi = [teks(this, 124, 180, 'ngambil papan...', 18, WARNA.sub, FONT.badan, false)];
    const j = this.jenis;
    const p = await ambilPapan(tgl, j);
    if (!this.scene.isActive() || j !== this.jenis) return;
    for (const o of this.isi) o.destroy();
    this.isi = [];
    const atas = p.baris.slice(0, 10);
    atas.forEach((b, i) => {
      const w = b.kamu ? WARNA.merah : WARNA.tinta;
      this.isi.push(teks(this, 124, 176 + i * 32, `${b.peringkat}. ${b.nama}`, 23, w, FONT.judul, !!b.kamu));
      this.isi.push(teks(this, 470, 176 + i * 32, String(b.nilai), 23, w, FONT.judul, !!b.kamu).setOrigin(1, 0));
    });
    const saya = p.baris.find((b) => b.kamu);
    if (saya && saya.peringkat > 10) {
      const g = this.add.graphics().lineStyle(2, hex(WARNA.sub));
      for (let xx = 124; xx < 470; xx += 14) g.lineBetween(xx, 502, xx + 8, 502);
      this.isi.push(g);
      this.isi.push(teks(this, 124, 508, `${saya.peringkat}. kamu`, 23, WARNA.merah, FONT.judul, true));
      this.isi.push(teks(this, 470, 508, String(saya.nilai), 23, WARNA.merah, FONT.judul, true).setOrigin(1, 0));
    }
    if (!atas.length) this.isi.push(teks(this, 124, 182, p.pesan ?? 'belum ada skor', 18, WARNA.sub, FONT.badan, false, 340));
    const bawah = p.online ? `${p.jumlah.toLocaleString('id-ID')} orang ikut hari ini` : atas.length ? p.pesan ?? '' : '';
    this.isi.push(teks(this, 124, 540, bawah, 14, WARNA.sub, FONT.badan, false, 350));
  }
}
