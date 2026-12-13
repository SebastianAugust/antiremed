import Phaser from 'phaser';
import { cariDosen } from '../config/dosen';
import { KOMENTAR_KETAHUAN, SEBAB_ABAIKAN_TANDA, SEBAB_KETAHUAN, TIPS_DOSEN } from '../config/teksAkhir';
import { FONT, WARNA, hex } from '../config/tema';
import { suara } from '../suara/Suara';
import { kotakTangan } from '../tampil/coret';
import { pasang } from '../gambar/aset';
import { latarBuku, lingkaranKanvas, pindah, teks, tombolLonjong } from '../tampil/ui';
import { goyangLayar, tajamkan } from '../tampil/layar';
import { Miring } from '../tampil/miring';
import { pengaturan } from '../simpan';
import { dataUlang, formatDetik } from './akhir';
import type { DataAkhir } from './akhir';

/**
 * Layar ketahuan (mockup 08): close-up kelas — dosen nyamperin & angkat kertas "Ini apa?!",
 * temen kaget, stempel KETAHUAN! jatuh + layar goyang. Kanan: kartu nilai E, sebab, komentar, tips.
 */
export class KetahuanScene extends Phaser.Scene {
  private data_!: DataAkhir;

  constructor() {
    super('Ketahuan');
  }

  init(d: DataAkhir) {
    this.data_ = d;
  }

  create() {
    const d = this.data_;
    const dosen = cariDosen(d.dosen);
    latarBuku(this);
    this.adegan(d);

    // ---- kartu kanan (miring di tekstur)
    const k = new Miring(this, 884, 104, 364, 472, 1);
    k.kartu();
    const judul = d.ujian.mode === 'harian' ? `Ujian Harian · ${dosen.nama}` : `${dosen.ujian} · ${dosen.nama}`;
    k.teks(30, 20, judul, 16, WARNA.sub, FONT.badan, false);
    k.teks(28, 46, 'Ketahuan!', 48);
    lingkaranKanvas(k.ctx, 294, 72, 36, 38, 4);
    k.teks(294, 72, 'E', 44, WARNA.merah, FONT.marker, false, 0, 0.5, 0.5);
    const st = d.statistik;
    const baris = (y: number, label: string, nilai: string) => {
      const a = k.teks(28, y, `• ${label}`, 17, WARNA.tinta, FONT.badan, false);
      if (nilai) k.teks(28 + a.w + 2, y, nilai, 17, WARNA.tinta, FONT.badan, true);
    };
    baris(128, 'ketahuan di detik', formatDetik(st.waktuKetahuan));
    baris(158, 'nilai sebelum disita:', String(Math.round(st.nilaiSebelumDisita)));
    const sebab = st.abaikanTanda ? SEBAB_ABAIKAN_TANDA : SEBAB_KETAHUAN[st.sebabKetahuan ?? 'pelan'];
    k.teks(28, 188, `• ${sebab}`, 17, WARNA.tinta, FONT.badan, false, 320);
    k.teks(28, 236, 'komentar dosen:', 16, WARNA.sub, FONT.badan, false);
    k.teks(28, 258, KOMENTAR_KETAHUAN[d.dosen], 28, WARNA.merah, FONT.judul, true, 300);
    k.ctx.fillStyle = 'rgba(255,224,102,0.9)';
    k.ctx.fillRect(22, 336, 318, 72);
    k.teks(36, 346, `tips: ${TIPS_DOSEN[d.dosen]}`, 15, WARNA.tinta, FONT.badan, false, 292);
    k.jadi();

    const ulang = () => pindah(this, 'Muat', dataUlang(d));
    const menu = () => pindah(this, 'Menu');
    const pu = k.titik(88, 442);
    const pm = k.titik(246, 442);
    tombolLonjong(this, pu.x, pu.y, 136, 46, 'coba lagi (R)', 'stabilo', ulang);
    tombolLonjong(this, pm.x, pm.y, 112, 46, 'ke menu', 'garis', menu);
    this.input.keyboard!.on('keydown-ESC', menu);
    this.input.keyboard!.on('keydown-R', ulang);
    this.input.keyboard!.on('keydown-M', menu);
  }

  /** Close-up kelas di panel kiri + animasi. */
  private adegan(d: DataAkhir) {
    const dosen = cariDosen(d.dosen);
    const X0 = 98;
    const Y0 = 100;
    const W = 760;
    const H = 540;
    const g = this.add.graphics();
    // dinding & lantai
    g.fillStyle(0xeaf0fa).fillRoundedRect(X0, Y0, W, 300, { tl: 14, tr: 9, bl: 0, br: 0 });
    g.fillStyle(0xf6eedc).fillRoundedRect(X0, Y0 + 300, W, H - 300, { tl: 0, tr: 0, br: 13, bl: 10 });
    g.lineStyle(1.2, hex('#C9C2B0'), 0.8);
    for (let i = -6; i <= 6; i++) {
      // garis lantai perspektif, dipotong di tepi panel
      const xa = 478 + i * 34;
      let xb = 478 + i * 120;
      let yb = Y0 + H;
      const tepi = xb < X0 ? X0 : xb > X0 + W ? X0 + W : null;
      if (tepi !== null) {
        yb = Y0 + 300 + ((tepi - xa) / (xb - xa)) * (H - 300);
        xb = tepi;
      }
      g.lineBetween(xa, Y0 + 300, xb, yb);
    }
    g.lineStyle(2.2, hex(WARNA.tinta)).lineBetween(X0, Y0 + 300, X0 + W, Y0 + 300);
    // papan
    kotakTangan(g, 136, 126, 294, 94, 0xffffff, hex(WARNA.tinta), 2.2);
    teks(this, 154, 144, dosen.papan[0], 17, WARNA.merah, FONT.judul, true);
    teks(this, 154, 172, dosen.papan[1] ?? '', 15, WARNA.tinta, FONT.judul, true);
    teks(this, 154, 192, dosen.papan[2] ?? '', 15, WARNA.tinta, FONT.judul, true);
    // temen kiri-kanan (kaget)
    tajamkan(this.add.image(218, 432, 'kt-kiri').setOrigin(0.5, 1).setScale(0.8));
    tajamkan(this.add.image(738, 432, 'kt-kanan').setOrigin(0.5, 1).setScale(0.8));
    const ooh = teks(this, 170, 290, 'ooh...', 24).setAlpha(0);
    const waduh = teks(this, 772, 290, 'waduh', 24).setAlpha(0);
    // kamu + meja
    const kamu = tajamkan(this.add.image(398, 486, 'kt-pemain').setOrigin(0.5, 1).setScale(1.2));
    this.tweens.add({ targets: kamu, x: 400, duration: 60, yoyo: true, repeat: -1 });
    const m = this.add.graphics();
    m.fillStyle(hex(WARNA.kayu)).lineStyle(2.4, hex(WARNA.tinta));
    m.fillRect(268, 466, 278, 14).strokeRect(268, 466, 278, 14);
    m.fillStyle(hex(WARNA.kayuGelap)).fillRect(274, 480, 268, 138).strokeRect(274, 480, 268, 138);
    m.fillStyle(0xffffff).fillRect(306, 456, 54, 13).strokeRect(306, 456, 54, 13);
    // dosen nyamperin dari kanan, angkat kertas
    const dsn = pasang(this, `d-${d.dosen}-angkat-besar`, 690, 600).setScale(0.74).setAlpha(0);
    const balon = this.add.container(770, 196).setAlpha(0);
    const bg = this.add.graphics();
    bg.fillStyle(0xffffff).lineStyle(2.4, hex(WARNA.tinta));
    bg.fillEllipse(0, 0, 136, 64).strokeEllipse(0, 0, 136, 64);
    bg.fillTriangle(-58, 14, -72, 40, -40, 24).lineBetween(-58, 16, -72, 40).lineBetween(-72, 40, -42, 26);
    balon.add([bg, teks(this, 0, 0, 'Ini apa?!', 30, WARNA.merah).setOrigin(0.5)]);
    // stempel
    // stempel: dimiringkan di tekstur (bukan setAngle), animasinya cuma skala & alpha
    const cm = new Miring(this, 345 - 205, 545 - 52, 410, 104, -10);
    cm.ctx.fillStyle = 'rgba(255,255,255,0.8)';
    cm.ctx.fillRect(0, 0, 410, 104);
    cm.ctx.strokeStyle = WARNA.merah;
    cm.ctx.lineWidth = 7;
    cm.ctx.strokeRect(0, 0, 410, 104);
    cm.ctx.lineWidth = 2.5;
    cm.ctx.strokeRect(10, 10, 390, 84);
    cm.teks(205, 54, 'KETAHUAN!', 62, WARNA.merah, FONT.marker, false, 0, 0.5, 0.5);
    const cap = cm.jadi().setOrigin(0.5).setPosition(345, 545).setAlpha(0).setScale(2.2);
    // bingkai panel di atas semuanya (nutup tepi)
    const f = this.add.graphics();
    f.fillStyle(hex(WARNA.kertas)).fillRect(X0 + W + 2, Y0 - 4, 24, H + 8);
    kotakTangan(f, X0, Y0, W, H, undefined, hex(WARNA.tinta), 2.6);

    this.tweens.chain({
      tweens: [
        { targets: dsn, x: 632, alpha: 1, duration: 450, ease: 'Quad.out' },
        { targets: balon, alpha: 1, duration: 150 },
        { targets: [ooh, waduh], alpha: 1, duration: 200 },
        {
          targets: cap, alpha: 1, scale: 1, duration: 260, ease: 'Quad.in', delay: 250,
          onComplete: () => {
            if (!pengaturan().kurangiGerak) goyangLayar(this, 280, 0.012);
            suara.ketahuan();
          },
        },
      ],
    });
  }
}
