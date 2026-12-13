import Phaser from 'phaser';
import { FONT, WARNA, hex } from '../config/tema';
import { rapikanKelas } from '../config/nama';
import { adaServer, pulihkan, sinkronAkun } from '../online/papan';
import { hapusSemua, labelTuts, pengaturan, rapikanNama, simpanSekarang, simpanan, ubah } from '../simpan';
import { suara } from '../suara/Suara';
import { putusPutus } from '../tampil/coret';
import { Miring } from '../tampil/miring';
import { judulHalaman, kotakKetik, latarBuku, penggeser, pindah, saklar, tautan, teks, tombolKotak, tombolLonjong } from '../tampil/ui';
import { tutorialBaru } from './BootScene';

/**
 * Pengaturan (mockup 16), "ditulis di halaman belakang buku": suara, tampilan, kontrol (ganti tuts),
 * akun (nama panggilan, kode pemulihan, kode kelas), lainnya (ulang tutorial, kredit, hapus progres).
 * Dibuka dari menu, atau dari menu jeda (data.dariJeda) → kembali melanjutkan jeda.
 */
export class PengaturanScene extends Phaser.Scene {
  private dariJeda = false;
  private tunggu: { teks: Phaser.GameObjects.Text; f: (t: string) => void } | null = null;

  constructor() {
    super('Pengaturan');
  }

  init(d: { dariJeda?: boolean }) {
    this.dariJeda = !!d?.dariJeda;
    this.tunggu = null;
  }

  create() {
    latarBuku(this);
    judulHalaman(this, 'Pengaturan', 'ditulis di halaman belakang buku');
    const p = pengaturan();
    const simpan = () => {
      simpanSekarang();
      suara.aturVolume();
    };

    // ---------------- Suara
    let k = this.kartu(98, 98, 388, 200, 'Suara', -0.5);
    const tm = teks(this, 465, 158, '', 18, WARNA.tinta, FONT.judul, false).setOrigin(1, 0);
    teks(this, 120, 156, 'musik', 19, WARNA.tinta, FONT.badan, false);
    penggeser(this, 262, 170, 148, p.musik, (v) => {
      p.musik = v;
      simpan();
    }, tm);
    const te = teks(this, 465, 193, '', 18, WARNA.tinta, FONT.judul, false).setOrigin(1, 0);
    teks(this, 120, 191, 'efek', 19, WARNA.tinta, FONT.badan, false);
    penggeser(this, 262, 205, 148, p.efek, (v) => {
      p.efek = v;
      simpan();
      suara.klik();
    }, te);
    teks(this, 120, 228, 'getar HP', 19, WARNA.tinta, FONT.badan, false);
    teks(this, 120, 254, 'pas dosen kasih tanda dan pas ketahuan', 13, WARNA.sub, FONT.badan, false);
    saklar(this, 438, 249, p.getar, (v) => {
      p.getar = v;
      simpan();
      if (v) navigator.vibrate?.(60);
    });
    void k;

    // ---------------- Tampilan
    k = this.kartu(98, 318, 388, 250, 'Tampilan', 0.4);
    teks(this, 120, 380, 'ukuran teks', 19, WARNA.tinta, FONT.badan, false);
    const nrm = tombolKotak(this, 364, 392, 68, 32, 'normal', !p.teksBesar, () => aturTeks(false), 15);
    const bsr = tombolKotak(this, 436, 392, 60, 32, 'besar', p.teksBesar, () => aturTeks(true), 15);
    const aturTeks = (b: boolean) => {
      p.teksBesar = b;
      simpan();
      nrm.gambar(!b);
      bsr.gambar(b);
    };
    teks(this, 120, 420, 'kurangi gerakan', 19, WARNA.tinta, FONT.badan, false);
    teks(this, 120, 446, 'animasi goyang dan stempel jadi lebih kalem', 13, WARNA.sub, FONT.badan, false);
    saklar(this, 438, 442, p.kurangiGerak, (v) => {
      p.kurangiGerak = v;
      simpan();
    });
    teks(this, 120, 478, 'tanda dosen juga pake ikon', 19, WARNA.tinta, FONT.badan, false);
    teks(this, 120, 504, 'buat yang main tanpa suara: batuk, ting,\nlangkah muncul sebagai ikon', 13, WARNA.sub, FONT.badan, false);
    saklar(this, 438, 510, p.ikonTanda, (v) => {
      p.ikonTanda = v;
      simpan();
    });

    // ---------------- Kontrol
    this.kartu(515, 98, 390, 244, 'Kontrol', 0.5);
    teks(this, 537, 156, 'nyontek', 19, WARNA.tinta, FONT.badan, false);
    this.tuts(856, 168, () => p.tuts.nyontek, (t) => (p.tuts.nyontek = t), 54);
    teks(this, 537, 192, 'skill', 19, WARNA.tinta, FONT.badan, false);
    for (let i = 0; i < 6; i++) this.tuts(612 + i * 50, 204, () => p.tuts.skill[i], (t) => (p.tuts.skill[i] = t), 44);
    teks(this, 537, 228, 'jeda', 19, WARNA.tinta, FONT.badan, false);
    this.tuts(860, 240, () => p.tuts.jeda, (t) => (p.tuts.jeda = t), 46);
    teks(this, 537, 268, 'cara nyontek', 19, WARNA.tinta, FONT.badan, false);
    const th = tombolKotak(this, 784, 281, 64, 32, 'tahan', p.cara === 'tahan', () => aturCara('tahan'), 15);
    const kt = tombolKotak(this, 852, 281, 62, 32, 'ketuk', p.cara === 'ketuk', () => aturCara('ketuk'), 15);
    const aturCara = (c: 'tahan' | 'ketuk') => {
      p.cara = c;
      simpan();
      th.gambar(c === 'tahan');
      kt.gambar(c === 'ketuk');
    };
    teks(this, 537, 306, 'klik tombolnya buat ganti tuts', 14, WARNA.sub, FONT.badan, false);

    // ---------------- Akun
    this.kartu(515, 362, 390, 196, 'Akun', -0.4);
    const a = simpanan().akun;
    teks(this, 537, 416, 'nama panggilan', 15, WARNA.sub, FONT.badan, false);
    const infoAkun = teks(this, 537, 562, '', 13, WARNA.merah, FONT.badan, false);
    const nama = kotakKetik(this, 537, 436, 340, 40, a.nama, {
      huruf: 24,
      saatEnter: () => nama.blur(),
    });
    nama.addEventListener('change', () => {
      const n = rapikanNama(nama.value);
      if (!n) {
        infoAkun.setText('nama itu nggak bisa dipakai');
        nama.value = simpanan().akun.nama;
        return;
      }
      nama.value = n;
      ubah((s) => {
        s.akun.nama = n;
      });
      infoAkun.setText('nama disimpan');
      void sinkronAkun().then((e) => e && infoAkun.setText(`gagal sinkron: ${e}`));
    });
    teks(this, 537, 486, 'kode pemulihan', 15, WARNA.sub, FONT.badan, false);
    const kodePulih = teks(this, 882, 482, a.kode.split('').join(' '), 18, WARNA.tinta, FONT.badan, true).setOrigin(1, 0);
    teks(this, 537, 516, 'kode kelas', 15, WARNA.sub, FONT.badan, false);
    const kelas = kotakKetik(this, 760, 508, 122, 32, a.kelas, { huruf: 18, maks: 10, kapital: true, placeholder: 'mis. TI-B', saatEnter: () => kelas.blur() });
    kelas.style.textAlign = 'right';
    kelas.addEventListener('change', () => {
      const v = rapikanKelas(kelas.value);
      kelas.value = v;
      ubah((s) => {
        s.akun.kelas = v;
      });
      infoAkun.setText(v ? `kelas ${v} disimpan` : 'kode kelas dikosongkan');
      void sinkronAkun();
    });
    tautan(this, 690, 586, 'pindah HP? pakai kode pemulihan', () => {
      if (!adaServer) {
        infoAkun.setText('peringkat online belum nyala, kode pemulihan belum bisa dipakai');
        return;
      }
      infoAkun.setText('ketik kode 6 huruf dari HP lama, lalu Enter');
      const k3 = kotakKetik(this, 537, 600, 160, 34, '', {
        huruf: 20, maks: 6, kapital: true, placeholder: 'K7Q2MX',
        saatEnter: (isi) => {
          if (!isi.trim()) return;
          void pulihkan(isi).then((pesan) => {
            infoAkun.setText(pesan);
            nama.value = simpanan().akun.nama;
            kelas.value = simpanan().akun.kelas;
            kodePulih.setText(simpanan().akun.kode.split('').join(' '));
            k3.remove();
          });
        },
      });
      k3.focus();
    }, 14, WARNA.sub);
    if (a.kodeTemen) teks(this, 882, 416, `kode temen: ${a.kodeTemen}`, 13, WARNA.sub, FONT.badan, false).setOrigin(1, 0);

    // ---------------- Lainnya
    this.kartu(932, 98, 314, 318, 'Lainnya', 0.8);
    teks(this, 954, 158, 'bahasa', 19, WARNA.tinta, FONT.badan, false);
    tombolKotak(this, 1100, 172, 86, 32, 'Indonesia', true, () => undefined, 15);
    const en = tombolKotak(this, 1190, 172, 72, 32, 'English', false, () => info.setText('English nyusul ya :)'), 15);
    en.c.setAlpha(0.5);
    tombolLonjong(this, 1028, 224, 148, 42, 'ulang tutorial', 'garis', () => {
      ubah((s) => {
        s.tutorial = false;
      });
      this.scene.stop('Kelas');
      pindah(this, 'Muat', tutorialBaru());
    });
    tombolLonjong(this, 1000, 280, 92, 42, 'kredit', 'garis', () => this.kredit());
    const g = this.add.graphics().lineStyle(2, hex(WARNA.sub), 0.8);
    putusPutus(g, [{ x: 954, y: 322 }, { x: 1222, y: 322 }], 8, 6, false);
    const info = teks(this, 954, 420, 'harus ketik "REMED" dulu buat konfirmasi', 13, WARNA.sub, FONT.badan, false);
    const hapus = tombolLonjong(this, 1050, 356, 196, 42, 'hapus semua progres', 'merah', () => {
      hapus.setVisible(false);
      (hapus.getData('zona') as Phaser.GameObjects.Zone).disableInteractive();
      info.setText('ketik REMED lalu Enter (Esc = batal)');
      const k2 = kotakKetik(this, 960, 340, 180, 36, '', {
        huruf: 22, maks: 5, kapital: true, placeholder: 'REMED',
        saatEnter: (v) => {
          if (v.trim().toUpperCase() === 'REMED') {
            hapusSemua();
            suara.aturVolume();
            this.scene.stop('Kelas');
            pindah(this, 'Boot');
          } else info.setText('bukan "REMED". Progres aman.');
        },
      });
      k2.focus();
    });

    // ---------------- kembali
    const balik = () => this.kembali();
    tautan(this, 100, 662, '← kembali', balik);
    this.input.keyboard!.on('keydown', (e: KeyboardEvent) => {
      if (this.tunggu) {
        e.preventDefault();
        const kode = kodeTuts(e);
        if (kode) {
          this.tunggu.f(kode);
          simpanSekarang();
          this.tunggu.teks.setText(labelTuts(kode));
        }
        this.tunggu.teks.setColor(WARNA.tinta);
        this.tunggu = null;
        return;
      }
      if (e.key === 'Escape') balik();
    });
    if (this.dariJeda) teks(this, 230, 662, '(ujian masih dijeda)', 15, WARNA.sub, FONT.badan, false).setOrigin(0, 0.5);
  }

  private kembali() {
    simpanSekarang();
    if (this.dariJeda) {
      this.scene.stop();
      this.scene.resume('Kelas');
    } else pindah(this, 'Menu');
  }

  private kartu(x: number, y: number, w: number, h: number, judul: string, miring: number) {
    const m = new Miring(this, x, y, w, h, miring);
    m.kartu();
    m.teks(22, 14, judul, 30);
    m.jadi();
    return m;
  }

  /** Chip tuts yang bisa diklik lalu tekan tuts baru. */
  private tuts(x: number, y: number, baca: () => string, tulis: (t: string) => void, w: number) {
    const t = tombolKotak(this, x, y, w, 30, labelTuts(baca()), false, () => {
      if (this.tunggu) this.tunggu.teks.setColor(WARNA.tinta);
      t.teks.setText('?').setColor(WARNA.merah);
      this.tunggu = { teks: t.teks, f: tulis };
    }, 13);
    return t;
  }

  private kredit() {
    // kotak ketik itu elemen HTML di atas kanvas: sembunyikan, kalau tidak menutupi catatan kredit
    const ketik = [...document.querySelectorAll('input')];
    for (const el of ketik) el.style.visibility = 'hidden';
    const k = new Miring(this, 300, 150, 680, 380, -0.6);
    k.latar('#FFF4B8', null, 0, 2, 0.12);
    k.teks(30, 24, 'Kredit', 40);
    k.teks(30, 86, [
      'Anti Remed — simulator nyontek di kelas.',
      'Dari prototipe UAS Grafika Komputer "Lirik Dikit".',
      '',
      'Mesin: Phaser 4 + TypeScript + Vite.',
      'Font: Caveat, Kalam, Permanent Marker (SIL Open Font License).',
      'Gambar: digambar pakai kode (SVG), gaya buku tulis.',
      'Suara & musik: disintesis langsung pakai Web Audio.',
      '',
      'Ini cuma game. Di dunia nyata, belajar aja ya :)',
    ].join('\n'), 18, WARNA.tinta, FONT.badan, false, 620);
    const img = k.jadi(100);
    const z = this.add.zone(640, 360, 1280, 720).setInteractive().setDepth(101);
    const t = teks(this, 940, 500, 'klik buat nutup', 14, WARNA.sub, FONT.badan, false).setOrigin(1, 0).setDepth(101);
    z.once('pointerdown', () => {
      for (const el of ketik) el.style.visibility = '';
      img.destroy();
      z.destroy();
      t.destroy();
    });
  }
}

/** Nama tuts dari event keyboard, dalam format nama Phaser KeyCodes. */
function kodeTuts(e: KeyboardEvent): string | null {
  if (e.key === ' ') return 'SPACE';
  if (e.key === 'Escape') return 'ESC';
  if (e.key === 'Enter') return 'ENTER';
  if (e.key === 'Shift') return 'SHIFT';
  if (e.key === 'Control') return 'CTRL';
  if (e.key === 'Tab') return 'TAB';
  if (/^[a-z0-9]$/i.test(e.key)) {
    const k = e.key.toUpperCase();
    return /^[0-9]$/.test(k) ? ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'][Number(k)] : k;
  }
  if (e.key.startsWith('Arrow')) return e.key.slice(5).toUpperCase();
  return null;
}
