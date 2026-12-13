import Phaser from 'phaser';
import { cariDosen } from '../config/dosen';
import type { Dosen } from '../config/dosen';
import { SKILL, SKILL_BAWAAN } from '../config/skill';
import type { Skill } from '../config/skill';
import { FONT, WARNA, hex } from '../config/tema';
import { labelTuts, levelTertinggi, pengaturan, simpanan, ubah } from '../simpan';
import { kotakPutus, kotakTangan } from '../tampil/coret';
import { latarBuku, pindah, tautan } from '../tampil/ui';
import { suara } from '../suara/Suara';
import { seedBaru } from './alur';
import type { DataPilihSkill, DataUjian, Mode } from './alur';

/**
 * Layar "Jurus darurat" (mockup 06): pilih maks 6 dari 9 skill. Urutan pilih = slot Q W E A S D.
 * Kampanye: skill terbuka sesuai level tertinggi yang sudah dibuka. Ujian Harian: semua skill boleh.
 * Debug: ?semua=1 buka semua.
 */
export class PilihSkillScene extends Phaser.Scene {
  private dipilih: string[] = [];
  private dosen!: Dosen;
  private terbuka = (_: Skill) => true;
  private kartu = new Map<string, { g: Phaser.GameObjects.Graphics; badge: Phaser.GameObjects.Text; badgeBg: Phaser.GameObjects.Graphics; w: Phaser.GameObjects.Container }>();
  private teksSlot!: Phaser.GameObjects.Text;
  private masuk: DataPilihSkill = { mode: 'kampanye', dosen: 'r' };

  constructor() {
    super('PilihSkill');
  }

  init(d: Partial<DataPilihSkill>) {
    const q = new URLSearchParams(location.search);
    this.masuk = { mode: (d?.mode ?? 'kampanye') as Mode, dosen: cariDosen(d?.dosen ?? q.get('dosen') ?? 'r').id, tanggal: d?.tanggal };
    this.kartu.clear();
  }

  create() {
    const q = new URLSearchParams(location.search);
    this.dosen = cariDosen(this.masuk.dosen);
    const semua = q.get('semua') === '1' || this.masuk.mode === 'harian';
    const level = Math.max(levelTertinggi(), this.dosen.level);
    this.terbuka = (k) => semua || k.buka <= level;
    const ada = SKILL.filter((k) => this.terbuka(k)).map((k) => k.id);
    this.dipilih = (simpanan().skill ?? SKILL_BAWAAN).filter((id) => ada.includes(id)).slice(0, 6);
    if (!this.dipilih.length) this.dipilih = ada.slice(0, 6);
    // slot kosong diisi otomatis sampai 6 kalau skill-nya ada
    for (const id of ada) if (this.dipilih.length < 6 && !this.dipilih.includes(id)) this.dipilih.push(id);

    latarBuku(this);
    suara.musik('menu');
    const t = (x: number, y: number, isi: string, u: number, w: string = WARNA.tinta, f: string = FONT.judul, tebal = true) =>
      this.add.text(x, y, isi, { fontFamily: f, fontSize: `${u}px`, fontStyle: tebal ? 'bold' : 'normal', color: w });
    t(96, 26, 'Jurus darurat', 56);
    t(98, 90, '9 skill, bawa 6 ke tiap ujian. Yang garis putus-putus = belum dibawa.', 17, WARNA.sub, FONT.badan, false);
    const judulUjian = this.masuk.mode === 'harian' ? `Ujian Harian · ${this.dosen.nama} (semua skill boleh dibawa)` : `Ujian berikutnya: ${this.dosen.nama} · ${this.dosen.ujian}`;
    t(400, 52, judulUjian, 17, WARNA.merah, FONT.badan); // di samping judul: di atas kartu ketutup lencana tuts

    // kartu "slot dibawa n / 6"
    const g = this.add.graphics();
    kotakTangan(g, 980, 54, 264, 54, 0xffffff, hex(WARNA.tinta));
    t(1000, 70, 'slot dibawa', 16, WARNA.tinta, FONT.badan, false);
    this.teksSlot = t(1112, 58, '', 40).setOrigin(0.5, 0);
    t(1236, 72, 'klik buat tukar', 13, WARNA.tinta, FONT.badan, false).setOrigin(1, 0);

    SKILL.forEach((k, i) => this.buatKartu(k, 96 + (i % 3) * 392, 146 + Math.floor(i / 3) * 164));

    // tombol mulai
    const tg = this.add.graphics();
    tg.fillStyle(hex(WARNA.stabilo)).lineStyle(2.5, hex(WARNA.tinta));
    tg.fillEllipse(1110, 662, 250, 60, 96).strokeEllipse(1110, 662, 250, 60, 96);
    t(1110, 662, 'mulai ujian →', 30).setOrigin(0.5);
    const zona = this.add.zone(1110, 662, 250, 60).setInteractive({ useHandCursor: true });
    zona.on('pointerdown', () => this.mulai());
    this.input.keyboard!.on('keydown-ENTER', () => this.mulai());
    this.input.keyboard!.on('keydown-SPACE', () => this.mulai());
    t(270, 648, `tahan ${labelTuts(pengaturan().tuts.nyontek)} = nyontek. Skill dipakai pas lagi gawat. ENTER = mulai.`, 17, WARNA.tinta, FONT.badan, false);
    tautan(this, 100, 662, '← ke menu', () => pindah(this, 'Menu'));
    this.input.keyboard!.on('keydown-ESC', () => pindah(this, 'Menu'));
    this.segarkan();
  }

  private buatKartu(k: Skill, x: number, y: number) {
    const W = 366;
    const H = 138;
    const buka = this.terbuka(k);
    const g = this.add.graphics();
    const t = (xx: number, yy: number, isi: string, u: number, w: string = WARNA.tinta, f: string = FONT.judul, tebal = true) =>
      this.add.text(xx, yy, isi, { fontFamily: f, fontSize: `${u}px`, fontStyle: tebal ? 'bold' : 'normal', color: w, wordWrap: { width: W - 110 } });
    const ikon = this.add.image(50, 62, `ikon-${k.id}-besar`).setScale(1.5);
    const nama = t(94, 18, k.nama, 28);
    const efek = t(94, 54, k.efek, 15, WARNA.tinta, FONT.badan, false);
    const cd = k.cooldown === 'sekali' ? '1× / ujian' : `${k.cooldown} dtk`;
    const chip = this.add.graphics();
    chip.lineStyle(1.4, hex(WARNA.tinta)).strokeRoundedRect(94, 100, 116, 26, 12).lineStyle(1.2, hex(WARNA.sub)).strokeRoundedRect(218, 100, 114, 26, 12);
    const c1 = t(152, 113, `cooldown ${cd}`, 13, WARNA.tinta, FONT.badan, false).setOrigin(0.5);
    const c2 = t(275, 113, buka ? `buka di Level ${k.buka}` : `terkunci (Level ${k.buka})`, 13, buka ? WARNA.sub : WARNA.merah, FONT.badan, false).setOrigin(0.5);
    const badgeBg = this.add.graphics();
    const badge = t(-2, -4, '', 20).setOrigin(0.5);
    const w = this.add.container(x, y, [g, ikon, nama, efek, chip, c1, c2, badgeBg, badge]);
    if (!buka) w.setAlpha(0.45);
    this.add.zone(x + W / 2, y + H / 2, W, H).setInteractive({ useHandCursor: buka }).on('pointerdown', () => this.tukar(k));
    this.kartu.set(k.id, { g, badge, badgeBg, w });
  }

  private tukar(k: Skill) {
    if (!this.terbuka(k)) return;
    suara.klik();
    const i = this.dipilih.indexOf(k.id);
    if (i >= 0) this.dipilih.splice(i, 1);
    else if (this.dipilih.length < 6) this.dipilih.push(k.id);
    else {
      // penuh: ganti skill terakhir
      this.dipilih[5] = k.id;
    }
    ubah((sv) => {
      sv.skill = [...this.dipilih];
    });
    this.segarkan();
  }

  private segarkan() {
    this.teksSlot.setText(`${this.dipilih.length} / 6`);
    for (const k of SKILL) {
      const c = this.kartu.get(k.id)!;
      const slot = this.dipilih.indexOf(k.id);
      const g = c.g.clear();
      if (slot >= 0) kotakTangan(g, 0, 0, 366, 138, 0xffffff, hex(WARNA.tinta));
      else {
        g.fillStyle(0xf1f3fa).fillRoundedRect(0, 0, 366, 138, 12);
        g.lineStyle(2, hex(WARNA.sub), 0.8);
        kotakPutus(g, 0, 0, 366, 138, 8, 6);
      }
      c.badgeBg.clear();
      c.badge.setText(slot >= 0 ? labelTuts(pengaturan().tuts.skill[slot] ?? '') : '');
      if (slot >= 0) {
        c.badgeBg.fillStyle(hex(WARNA.stabilo)).lineStyle(2, hex(WARNA.tinta));
        c.badgeBg.fillRoundedRect(-18, -20, 34, 34, 6).strokeRoundedRect(-18, -20, 34, 34, 6);
      }
    }
  }

  private mulai() {
    const q = new URLSearchParams(location.search);
    const data: DataUjian = {
      mode: this.masuk.mode,
      dosen: this.dosen.id,
      seed: q.get('seed') ? Number(q.get('seed')) : seedBaru(),
      skill: [...this.dipilih],
      tanggal: this.masuk.tanggal,
    };
    pindah(this, 'Muat', data);
  }
}
