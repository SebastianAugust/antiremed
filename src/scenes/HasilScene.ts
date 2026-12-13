import Phaser from 'phaser';
import { DOSEN, cariDosen } from '../config/dosen';
import { URL_GAME, komentarHasil } from '../config/teksAkhir';
import { FONT, WARNA, hex } from '../config/tema';
import { ambilPapan, kirimSkor } from '../online/papan';
import { hurufNilai } from '../sim';
import { buatHarian, tanggalWIB } from '../sim/harian';
import { namaPemain, simpanan } from '../simpan';
import { suara } from '../suara/Suara';
import { Miring } from '../tampil/miring';
import { lingkaranKanvas, pindah, teks, tombolLonjong } from '../tampil/ui';
import { bintangDari, dataUlang, namaPencapaian, streakAktif } from './akhir';
import type { DataAkhir } from './akhir';

/**
 * Layar hasil (mockup 05): kertas nilai dilingkari + bintang + statistik + komentar dosen,
 * sticky note teks share ("salin hasil"), kartu peringkat hari ini.
 * Kertas & sticky note dimiringkan DI TEKSTUR (tampil/miring.ts), bukan rotasi runtime.
 */
export class HasilScene extends Phaser.Scene {
  private data_!: DataAkhir;

  constructor() {
    super('Hasil');
  }

  init(d: DataAkhir) {
    this.data_ = d;
  }

  create() {
    const d = this.data_;
    const u = d.ujian;
    const dosen = cariDosen(d.dosen);
    const huruf = hurufNilai(d.nilai);
    const lulus = d.hasil === 'lulus';
    const nBintang = bintangDari(d);
    const harian = u.mode === 'harian' && u.tanggal ? buatHarian(u.tanggal) : null;
    const tutorial = u.mode === 'tutorial';
    this.cameras.main.setBackgroundColor('#E8E0C8');
    suara.musik('menu');

    // ---- kertas nilai (miring −1°)
    const K = new Miring(this, 104, 40, 612, 640, -1);
    K.latar(WARNA.kertas, '#D8CFB8', 1.2, 2, 0.08);
    K.garisBuku(38, 44, 56);
    const judulUjian = harian ? `Ujian Harian #${harian.nomor}${u.resmi ? '' : ' (latihan)'}` : dosen.ujian;
    const n1 = K.teks(78, 46, 'Nama:', 18, WARNA.sub, FONT.badan, false);
    const n2 = K.teks(78 + n1.w + 4, 38, namaPemain(), 26);
    // nama panjang / judul harian bisa menabrak lingkaran nilai → judulnya naik jadi baris sendiri
    const xJudul = 78 + n1.w + n2.w + 10;
    if (xJudul + K.ukur(`·  ${judulUjian}`, 18, FONT.badan, false) <= 412) K.teks(xJudul, 46, `·  ${judulUjian}`, 18, WARNA.sub, FONT.badan, false);
    else K.teks(78, 14, judulUjian, 18, WARNA.sub, FONT.badan, false);
    lingkaranKanvas(K.ctx, 488, 100, 66, 66, 4.5);
    K.teks(488, 82, lulus ? huruf : 'E', 70, WARNA.merah, FONT.marker, false, 0, 0.5, 0.5);
    K.teks(488, 136, String(d.nilai), 26, WARNA.merah, FONT.judul, true, 0, 0.5, 0.5);
    K.teks(80, 96, tutorial ? (lulus ? 'Tutorial lulus!' : 'Belum lulus...') : lulus ? 'Lulus!' : 'Remed...', tutorial ? 62 : 76);

    const st = d.statistik;
    const baris = (y: number, label: string, nilai: string, warnaNilai: string = WARNA.tinta, ekor = '') => {
      const a = K.teks(80, y, `• ${label}`, 21, WARNA.tinta, FONT.judul, false);
      const b = K.teks(80 + a.w + 4, y, nilai, 21, warnaNilai, FONT.judul, true);
      if (ekor) K.teks(80 + a.w + b.w + 8, y, ekor, 21, WARNA.tinta, FONT.judul, false);
    };
    baris(266, 'nyontek total:', `${Math.round(st.detikNyontek)} detik`);
    baris(304, 'curiga paling tinggi:', `${d.curigaMaks}%`, d.curigaMaks >= 80 ? WARNA.merah : WARNA.tinta, d.curigaMaks >= 85 ? '(hampir!)' : '');
    baris(342, 'skill favorit:', d.dipakai[0]?.[0] ?? '-');
    const daftar = d.dipakai.map((x) => x[1]).join(', ');
    baris(380, 'skill dipakai:', daftar || 'nggak ada', WARNA.tinta, daftar ? '' : '(murni nekat)');
    let yk = 430;
    if (st.diciduk > 0) {
      baris(418, 'temen yang diciduk:', `${st.diciduk} orang`, WARNA.merah);
      yk = 464;
    }
    const [kutipan, celetuk] = tutorial
      ? (lulus ? ['"Nah, gitu caranya. Sekarang yang beneran."', '(siap)'] : ['"Coba lagi, santai aja."', '(oke)'])
      : komentarHasil(d.dosen, lulus ? huruf : 'E');
    K.teks(86, yk, 'komentar dosen:', 17, WARNA.sub, FONT.badan, false);
    const k = K.teks(90, yk + 24, kutipan, 34, WARNA.merah, FONT.judul, true, 500);
    if (k.w < 430 && k.h < 60) K.teks(90 + k.w + 6, yk + 30, celetuk, 26, WARNA.tinta, FONT.judul, true);
    else K.teks(90, yk + 24 + k.h, celetuk, 24, WARNA.tinta, FONT.judul, true);
    K.jadi();

    // bintang (animasi, tidak diputar)
    for (let i = 0; i < 3; i++) {
      const isi = i < nBintang;
      const p = K.titik(100 + i * 70, 220);
      const b = teks(this, p.x, p.y, isi ? '★' : '☆', 50, isi ? WARNA.merah : '#C9B9A8', FONT.badan, false).setOrigin(0.5).setScale(0);
      this.tweens.add({ targets: b, scale: 1, delay: 300 + i * 220, duration: 260, ease: 'Back.out' });
    }

    // ---- tombol
    const ulang = () => pindah(this, 'Muat', dataUlang(d));
    const menu = () => pindah(this, 'Menu');
    const levelBerikut = u.mode === 'kampanye' && lulus ? DOSEN.find((x) => x.level === dosen.level + 1) : undefined;
    const lanjut = () => (levelBerikut ? pindah(this, 'PilihSkill', { mode: 'kampanye', dosen: levelBerikut.id }) : menu());
    const pu = K.titik(138, 590);
    const pm = K.titik(290, 588);
    if (tutorial) {
      tombolLonjong(this, pu.x, pu.y, 130, 46, 'ulang', 'garis', ulang);
      tombolLonjong(this, pm.x + 30, pm.y, 210, 48, lulus ? 'ke Level 1 →' : 'ke menu →', 'tinta', menu);
    } else {
      tombolLonjong(this, pu.x, pu.y, harian ? 120 : 96, 46, harian ? 'latihan' : 'ulang', 'garis', ulang);
      tombolLonjong(this, pm.x + 6, pm.y, 160, 48, 'ke menu →', 'tinta', menu);
      if (levelBerikut) {
        const pl = K.titik(470, 586);
        tombolLonjong(this, pl.x, pl.y, 170, 48, 'level berikut →', 'stabilo', lanjut);
      }
    }
    const kb = this.input.keyboard!;
    kb.on('keydown-R', ulang);
    kb.on('keydown-M', menu);
    kb.on('keydown-ESC', menu);
    kb.on('keydown-ENTER', levelBerikut ? lanjut : menu);

    // pengumuman kecil: level baru kebuka / pencapaian baru
    const kabar: string[] = [];
    if (d.levelBaru && levelBerikut) kabar.push(`Level ${levelBerikut.level} kebuka: ${levelBerikut.nama}!`);
    for (const id of d.pencapaianBaru ?? []) kabar.push(`stiker baru: ${namaPencapaian(id)}`);
    const tampilKabar = kabar.slice(0, 3);
    tampilKabar.forEach((t, i) => {
      const x = teks(this, 798, 666 - (tampilKabar.length - 1 - i) * 24, t, 19, WARNA.hijau, FONT.judul, true).setDepth(10);
      x.setStroke('#FFFFFF', 4).setAlpha(0);
      this.tweens.add({ targets: x, alpha: 1, delay: 900 + i * 300, duration: 300 });
    });

    // ---- sticky note: teks share (miring +1,5°)
    const bintang = '★'.repeat(nBintang) + '☆'.repeat(3 - nBintang);
    const nSkill = d.dipakai.reduce((n, x) => n + x[2], 0);
    const share = [
      harian ? `Anti Remed #${harian.nomor}` : `Anti Remed · ${dosen.ujian}`,
      `${bintang} · nilai ${d.nilai}${lulus ? '' : ' (remed)'}`,
      `curiga maks ${d.curigaMaks}% · ${nSkill} skill`,
      URL_GAME,
    ];
    const S = new Miring(this, 790, 66, 380, 300, 1.5);
    S.latar('#FFF4B8', null, 0, 2, 0.07);
    S.selotip(125, -12, 120, 28, 'rgba(255,255,255,0.7)');
    S.teks(30, 36, 'pamerin ke temen:', 17, WARNA.sub, FONT.badan, false);
    share.forEach((b, i) => S.teks(30, 70 + i * 36, b, 27, WARNA.tinta, FONT.judul, false));
    S.jadi();
    const pi = S.titik(178, 256);
    const info = teks(this, pi.x, pi.y, '', 18, WARNA.hijau, FONT.judul, true).setOrigin(0, 0.5);
    const ps = S.titik(96, 254);
    tombolLonjong(this, ps.x, ps.y, 132, 44, 'salin hasil', 'garis', () => {
      const teksShare = share.join('\n');
      const ok = () => info.setText('tersalin!');
      if (navigator.share && matchMedia('(pointer: coarse)').matches) {
        navigator.share({ text: teksShare }).then(ok, () => undefined);
      } else navigator.clipboard?.writeText(teksShare).then(ok, () => info.setText('gagal nyalin :('));
    });

    // ---- kartu peringkat hari ini
    void this.kartuPeringkat(d);

    if (lulus) suara.lulus();
    else suara.remed();
  }

  private async kartuPeringkat(d: DataAkhir) {
    const u = d.ujian;
    const P = new Miring(this, 792, 394, 376, 262, -0.6);
    P.kartu();
    P.teks(24, 16, 'peringkat hari ini', 32);
    const tgl = u.tanggal ?? tanggalWIB(Date.now());
    const streak = streakAktif(simpanan(), tanggalWIB(Date.now()));
    P.teks(26, 222, streak > 0 ? `streak: ${streak} hari berturut-turut` : u.mode === 'harian' ? 'streak dimulai hari ini!' : 'Ujian Harian belum dikerjain hari ini', 15, WARNA.sub, FONT.badan, false);
    P.jadi();
    const isiBaris = (i: number, nama: string, nilai: number | string, kamu: boolean) => {
      const y = 70 + i * 36;
      const a = P.titik(26, y);
      const b = P.titik(352, y);
      const w = kamu ? WARNA.merah : WARNA.tinta;
      teks(this, a.x, a.y, nama, 22, w, FONT.judul, kamu);
      teks(this, b.x, b.y, String(nilai), 22, w, FONT.judul, kamu).setOrigin(1, 0);
    };
    const garisPutus = (i: number) => {
      const g = this.add.graphics();
      const a = P.titik(26, 64 + i * 36);
      const b = P.titik(352, 64 + i * 36);
      g.lineStyle(2, hex(WARNA.tinta));
      for (let t = 0; t < 1; t += 0.05) g.lineBetween(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.x + (b.x - a.x) * (t + 0.03), a.y + (b.y - a.y) * (t + 0.03));
    };
    const pesan = (t: string, y = 74, u_ = 17) => {
      const p = P.titik(26, y);
      return teks(this, p.x, p.y, t, u_, WARNA.sub, FONT.badan, false, 320);
    };
    if (u.mode !== 'harian') {
      pesan('Peringkat cuma buat Ujian Harian (menu → kartu biru). Semua orang dapet kelas yang sama tiap hari.');
      return;
    }
    let kamu: number | null = null;
    if (u.resmi && d.rekaman) {
      const kirim = pesan('ngirim skor...');
      const r = await kirimSkor(u, d.rekaman);
      if (!this.scene.isActive()) return;
      kirim.destroy();
      kamu = r.peringkat;
      if (r.pesan) pesan(r.pesan, 196, 13);
    }
    const papan = await ambilPapan(tgl, 'semua');
    if (!this.scene.isActive()) return;
    const atas = papan.baris.slice(0, 3);
    atas.forEach((b, i) => isiBaris(i, `${b.peringkat}. ${b.nama}`, b.nilai, !!b.kamu));
    const sayaDiAtas = atas.some((b) => b.kamu);
    const saya = papan.baris.find((b) => b.kamu);
    if (!sayaDiAtas) {
      garisPutus(3);
      const pk = saya?.peringkat ?? kamu;
      isiBaris(3, `${pk ? `${pk}. ` : ''}kamu${u.resmi ? '' : ' (latihan)'}`, d.nilai, true);
    }
    if (papan.online && papan.jumlah) {
      const p = P.titik(26, 200);
      teks(this, p.x, p.y, `${papan.jumlah.toLocaleString('id-ID')} orang ikut hari ini`, 14, WARNA.sub, FONT.badan, false);
    }
  }
}
