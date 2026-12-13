import Phaser from 'phaser';
import { DOSEN } from '../config/dosen';
import { FONT, WARNA } from '../config/tema';
import { ambilPapan } from '../online/papan';
import { buatHarian, chipHarian, detikKeGantiHari, tanggalCantik, tanggalWIB } from '../sim/harian';
import { levelLanjut, levelTerbuka, simpanan } from '../simpan';
import { Miring } from '../tampil/miring';
import { gayaTeks, latarBuku, pindah, tautan, teks, tombolLonjong } from '../tampil/ui';
import { suara } from '../suara/Suara';
import type { DataPilihSkill } from './alur';

/**
 * Menu pilih mode (mockup 04): logo + wordmark, kartu Kampanye (5 ujian + progres),
 * kartu Ujian Harian (biru), tautan KHS & IPK / pencapaian / pengaturan / peringkat.
 * Kartu dimiringkan di tekstur (tampil/miring.ts), bukan diputar.
 */
export class MenuScene extends Phaser.Scene {
  private teksReset?: Phaser.GameObjects.Text;

  constructor() {
    super('Menu');
  }

  create() {
    latarBuku(this);
    suara.musik('menu');
    this.logo();
    this.kampanye();
    void this.harian();

    const y = 672;
    let x = 110;
    for (const [label, ke] of [['KHS & IPK', 'Khs'], ['pencapaian', 'Pencapaian'], ['pengaturan', 'Pengaturan'], ['peringkat', 'Peringkat'], ['tutorial', 'tutorial']] as const) {
      const t = tautan(this, x, y, label, () => {
        if (ke === 'tutorial') pindah(this, 'Muat', { mode: 'tutorial', dosen: 'r', seed: 1, skill: ['pulpen', 'polos'] });
        else pindah(this, ke);
      });
      x += t.width + 26;
    }
    const m = new Miring(this, 1046, 650, 190, 44, -4);
    m.teks(95, 22, 'ini cuma game ya :)', 22, WARNA.merah, FONT.judul, true, 0, 0.5, 0.5);
    m.jadi();

    const kb = this.input.keyboard!;
    kb.on('keydown-ENTER', () => this.mulaiKampanye(levelLanjut()));
    kb.on('keydown-H', () => this.mulaiHarian());
  }

  update() {
    if (this.teksReset) {
      const d = detikKeGantiHari(Date.now());
      const f = (n: number) => String(n).padStart(2, '0');
      const t = `reset dalam ${f(Math.floor(d / 3600))}:${f(Math.floor((d % 3600) / 60))}:${f(d % 60)}`;
      if (this.teksReset.text !== t) this.teksReset.setText(t);
    }
  }

  private logo() {
    this.add.image(158, 76, 'ikon').setDisplaySize(90, 90);
    const a = teks(this, 222, 34, 'Anti', 70, WARNA.tinta, FONT.marker, false);
    const r = teks(this, 222 + a.width + 6, 34, 'Remed', 70, WARNA.merah, FONT.marker, false);
    teks(this, r.x + r.width + 10, 74, 'simulator nyontek (jangan ditiru)', 20, WARNA.sub, FONT.badan, false);
  }

  // ---------------------------------------------------------------- kampanye
  private kampanye() {
    const s = simpanan();
    const m = new Miring(this, 110, 170, 514, 430, -0.9);
    m.kartu();
    m.selotip(204, -14, 112, 30);
    m.teks(32, 30, 'Kampanye', 46);
    m.teks(32, 90, 'Semester I · lulusin 5 ujian satu per satu', 16, WARNA.sub, FONT.badan, false);
    const lanjut = levelLanjut();
    const semuaLulus = DOSEN.every((d) => (s.level[d.id]?.bintang ?? 0) > 0);
    DOSEN.forEach((d, i) => {
      const y = 140 + i * 38.5;
      const h = s.level[d.id];
      const lulus = (h?.bintang ?? 0) > 0;
      const buka = levelTerbuka(d.level);
      const sekarang = !semuaLulus && d.id === lanjut;
      const warna = buka ? WARNA.tinta : '#A7B0CC';
      // kotak centang
      m.ctx.strokeStyle = warna;
      m.ctx.lineWidth = sekarang ? 2.4 : 1.6;
      m.ctx.strokeRect(34, y + 7, 15, 15);
      if (lulus) m.teks(30, y - 2, '✓', 20, WARNA.tinta, FONT.badan, true);
      const nama = m.teks(58, y, d.ujian, 20, warna, sekarang ? FONT.badan : FONT.badan, sekarang, 0);
      if (lulus) m.garis(56, y + 16, 58 + nama.w - 6, y + 15, WARNA.merah, 1.8);
      if (sekarang) m.teks(58 + nama.w + 10, y - 1, '← lanjut di sini', 20, WARNA.tinta, FONT.judul, true);
      if (!buka) m.teks(486, y, 'terkunci', 18, '#A7B0CC', FONT.badan, false, 0, 1, 0);
      else m.teks(486, y - 3, '★'.repeat(h?.bintang ?? 0) + '☆'.repeat(3 - (h?.bintang ?? 0)), 22, lulus ? WARNA.merah : WARNA.tinta, FONT.badan, false, 0, 1, 0);
      if (buka) {
        const p = m.titik(258, y + 14);
        this.add.zone(p.x, p.y, 470, 34).setInteractive({ useHandCursor: true }).on('pointerdown', () => {
          suara.klik();
          this.mulaiKampanye(d.id);
        });
      }
    });
    m.jadi();
    const p = m.titik(140, 362);
    tombolLonjong(this, p.x, p.y, 212, 50, semuaLulus ? 'main lagi →' : 'lanjut main →', 'tinta', () => this.mulaiKampanye(lanjut));
  }

  private mulaiKampanye(id: string) {
    const d = DOSEN.find((x) => x.id === id);
    if (!d || !levelTerbuka(d.level)) return;
    const data: DataPilihSkill = { mode: 'kampanye', dosen: d.id };
    pindah(this, 'PilihSkill', data);
  }

  // ---------------------------------------------------------------- harian
  private async harian() {
    const tgl = tanggalWIB(Date.now());
    const spek = buatHarian(tgl);
    const dosen = DOSEN.find((d) => d.id === spek.dosen)!;
    const s = simpanan();
    const hasil = s.harian[tgl];
    const m = new Miring(this, 676, 170, 512, 430, 1.1);
    m.latar(WARNA.tinta, null, 0, 16, 0.1);
    m.teks(32, 26, `Ujian Harian #${spek.nomor}`, 50, '#FFFFFF');
    m.teks(32, 90, `${tanggalCantik(tgl)} · ${dosen.nama} · semua orang dapet soal yang sama`, 15, '#C9D3F2', FONT.badan, false);
    // chip
    const warnaChip = ['#FFF4B8', '#FCE0E8', '#D6F2DE'];
    let cx = 30;
    let cy = 124;
    chipHarian(spek).forEach((c, i) => {
      const t = new Phaser.GameObjects.Text(this, 0, 0, c, gayaTeks(15, WARNA.tinta, FONT.badan, false));
      const w = t.width + 22;
      const tinggi = Math.max(34, t.height + 12);
      t.destroy();
      if (cx + w > 490) {
        cx = 30;
        cy += 46;
      }
      m.ctx.fillStyle = warnaChip[i % 3];
      m.ctx.fillRect(cx, cy, w, tinggi);
      m.ctx.strokeStyle = 'rgba(31,58,147,0.25)';
      m.ctx.lineWidth = 1;
      m.ctx.strokeRect(cx, cy, w, tinggi);
      m.teks(cx + 10, cy + 6, c, 15, WARNA.tinta, FONT.badan, false);
      cx += w + 10;
    });
    const yPapan = cy + 54;
    m.teks(32, yPapan, 'peringkat hari ini', 15, '#C9D3F2', FONT.badan, false);
    const streak = s.hitung.streak;
    m.teks(486, 352, streak > 0 ? `streak: ${streak} hari berturut-turut` : 'streak: belum ada', 14, '#C9D3F2', FONT.badan, false, 0, 1, 0);
    m.jadi();

    // tag merah "baru tiap hari!"
    const tag = new Miring(this, 1012, 146, 156, 38, 5);
    tag.latar(WARNA.merah, null, 0, 6, 0.1);
    tag.teks(78, 19, 'baru tiap hari!', 21, '#FFFFFF', FONT.judul, true, 0, 0.5, 0.5);
    tag.jadi();

    const pReset = m.titik(486, 380);
    this.teksReset = teks(this, pReset.x, pReset.y, '', 14, '#C9D3F2', FONT.badan, false).setOrigin(1, 0);
    const pb = m.titik(116, 380);
    tombolLonjong(this, pb.x, pb.y, 164, 50, hasil?.resmi ? 'latihan →' : 'kerjain →', 'stabilo', () => this.mulaiHarian());
    if (hasil?.resmi) {
      const pk = m.titik(214, 372);
      teks(this, pk.x, pk.y, `udah resmi: nilai ${hasil.nilai}`, 15, WARNA.stabilo, FONT.badan, true);
    }

    // peringkat (async; online di Tahap 4)
    const papan = await ambilPapan(tgl, 'semua');
    if (!this.scene.isActive()) return;
    const baris = papan.baris.slice(0, 3);
    if (!baris.length) {
      const p = m.titik(32, yPapan + 30);
      teks(this, p.x, p.y, papan.pesan ?? 'belum ada yang ngerjain. Jadi yang pertama!', 20, '#FFFFFF', FONT.judul, true, 440);
    }
    baris.forEach((b, i) => {
      const y = yPapan + 28 + i * 33;
      const p1 = m.titik(32, y);
      const p2 = m.titik(486, y);
      const w = b.kamu ? WARNA.stabilo : '#FFFFFF';
      teks(this, p1.x, p1.y, `${b.peringkat}. ${b.nama}`, 23, w, FONT.judul, true);
      teks(this, p2.x, p2.y, String(b.nilai), 23, w, FONT.judul, true).setOrigin(1, 0);
    });
    if (!papan.online && baris.length) {
      const p = m.titik(32, yPapan + 28 + baris.length * 33);
      teks(this, p.x, p.y, papan.pesan ?? '', 13, '#C9D3F2', FONT.badan, false);
    }
  }

  private mulaiHarian() {
    const tgl = tanggalWIB(Date.now());
    const spek = buatHarian(tgl);
    const data: DataPilihSkill = { mode: 'harian', dosen: spek.dosen, tanggal: tgl };
    pindah(this, 'PilihSkill', data);
  }
}
