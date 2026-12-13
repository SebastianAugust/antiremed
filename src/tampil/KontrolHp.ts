/**
 * Kontrol HP landscape (mockup 10). Layar dibagi 3 kamera supaya kelas tetap di tengah & tidak ketutup jempol:
 * - kiri  (0..PANEL_KIRI): tombol jeda + 6 skill 2 kolom (objeknya ditaruh jauh di x = DUNIA_KIRI)
 * - tengah: kamera utama, kelas di-zoom
 * - kanan: HUD (bar nilai/curiga/panik) + tombol TAHAN bulat di tempat panel skill desktop
 */
import Phaser from 'phaser';
import { SKILL } from '../config/skill';
import { FONT, WARNA, hex } from '../config/tema';
import type { StatusSim } from '../sim';
import { kotakPutus, kotakTangan } from './coret';
import { aturKamera } from './layar';
import { gayaTeks } from './ui';

export const PANEL_KIRI = 226;
const PANEL_KANAN = 380;
const DUNIA_KIRI = -3000;
/** Wilayah kelas di dunia (sama dengan layout desktop). */
const KELAS = { x: 84, y: 20, w: 820, h: 682 };

/** Mode HP: perangkat sentuh tanpa mouse, atau paksa ?hp=1 (?hp=0 = matikan). */
export function modeHp(): boolean {
  const q = new URLSearchParams(location.search).get('hp');
  if (q === '1') return true;
  if (q === '0') return false;
  return typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches;
}

interface TombolSkill {
  bg: Phaser.GameObjects.Graphics;
  tutup: Phaser.GameObjects.Graphics;
  hitung: Phaser.GameObjects.Text;
  w: Phaser.GameObjects.Container;
  kunci: string;
}

export class KontrolHp {
  private readonly s: Phaser.Scene;
  private readonly tombol: TombolSkill[] = [];
  private readonly tahanG: Phaser.GameObjects.Graphics;
  private readonly tahanW: Phaser.GameObjects.Container;
  private pointerTahan = -1;
  readonly kamKiri: Phaser.Cameras.Scene2D.Camera;
  readonly kamKanan: Phaser.Cameras.Scene2D.Camera;

  constructor(s: Phaser.Scene, skill: readonly string[], aksi: { tahan: (v: boolean) => void; skill: (slot: number) => void; jeda: () => void; ketuk: boolean }) {
    this.s = s;
    s.input.addPointer(2);
    const lebarKelas = 1280 - PANEL_KIRI - PANEL_KANAN;
    const zoom = lebarKelas / KELAS.w;
    const tinggi = KELAS.h * zoom;
    const vy = Math.max(0, (720 - tinggi) / 2 - 12);
    const main = s.cameras.main;
    aturKamera(main, { x: PANEL_KIRI, y: vy, w: lebarKelas, h: tinggi, tengahX: KELAS.x + KELAS.w / 2, tengahY: KELAS.y + KELAS.h / 2, zoom });
    this.kamKanan = aturKamera(s.cameras.add(), { x: 1280 - PANEL_KANAN, y: 0, w: PANEL_KANAN, h: 720, tengahX: 905 + PANEL_KANAN / 2, tengahY: 360 });
    this.kamKiri = aturKamera(s.cameras.add(), { x: 0, y: 0, w: PANEL_KIRI, h: 720, tengahX: DUNIA_KIRI + PANEL_KIRI / 2, tengahY: 360 });

    // latar panel kiri: kertas bergaris
    const lt = s.add.graphics();
    lt.fillStyle(hex(WARNA.kertas)).fillRect(DUNIA_KIRI, 0, PANEL_KIRI, 720);
    lt.lineStyle(1, hex(WARNA.garisBuku));
    for (let y = 31; y < 720; y += 32) lt.lineBetween(DUNIA_KIRI, y, DUNIA_KIRI + PANEL_KIRI, y);
    lt.lineStyle(2, hex(WARNA.margin)).lineBetween(DUNIA_KIRI + 40, 0, DUNIA_KIRI + 40, 720);

    // tombol jeda ||
    const jx = DUNIA_KIRI + 60;
    const jg = s.add.graphics();
    kotakTangan(jg, jx, 52, 66, 66, 0xffffff, hex(WARNA.tinta), 2.6);
    jg.fillStyle(hex(WARNA.tinta)).fillRect(jx + 22, 68, 7, 34).fillRect(jx + 37, 68, 7, 34);
    s.add.zone(jx + 33, 85, 80, 80).setInteractive().on('pointerdown', aksi.jeda);

    // 6 skill, 2 kolom
    for (let i = 0; i < 6; i++) {
      const x = DUNIA_KIRI + 26 + (i % 2) * 100;
      const y = 150 + Math.floor(i / 2) * 104;
      this.buatTombol(skill[i], x, y, () => aksi.skill(i));
    }
    s.add.text(DUNIA_KIRI + 30, 470, 'jempol kiri: skill', gayaTeks(15, WARNA.sub, FONT.badan, false));

    // tombol TAHAN (dunia kanan, di tempat panel skill desktop)
    const tx = 1090;
    const ty = 606;
    this.tahanG = s.add.graphics();
    const t1 = s.add.text(0, -10, aksi.ketuk ? 'KETUK' : 'TAHAN', gayaTeks(38, WARNA.tinta, FONT.marker, false)).setOrigin(0.5);
    const t2 = s.add.text(0, 26, 'buat nyontek', gayaTeks(17, WARNA.tinta, FONT.badan, false)).setOrigin(0.5);
    this.tahanW = s.add.container(tx, ty, [this.tahanG, t1, t2]).setDepth(2100);
    this.gambarTahan(false);
    const z = s.add.zone(tx, ty, 220, 220).setInteractive();
    z.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (aksi.ketuk) {
        aksi.tahan(true);
        return;
      }
      this.pointerTahan = p.id;
      aksi.tahan(true);
    });
    s.input.on('pointerup', (p: Phaser.Input.Pointer) => {
      if (p.id === this.pointerTahan) {
        this.pointerTahan = -1;
        aksi.tahan(false);
      }
    });
  }

  /** Objek panel kiri tidak boleh muncul di kamera utama/kanan dan sebaliknya — dipisah lewat posisi dunia. */
  gambarTahan(ditahan: boolean) {
    const g = this.tahanG.clear();
    g.fillStyle(hex(WARNA.tinta), 0.06).fillCircle(0, 0, 104);
    g.fillStyle(ditahan ? hex(WARNA.stabiloGelap) : hex(WARNA.stabilo)).fillCircle(0, 0, 86);
    g.lineStyle(3.2, hex(WARNA.tinta)).strokeCircle(0, 0, 86);
    this.tahanW.setScale(ditahan ? 0.94 : 1);
  }

  private buatTombol(id: string | undefined, x: number, y: number, tekan: () => void) {
    const s = this.s;
    const w = 88;
    const h = 88;
    const bg = s.add.graphics();
    const tutup = s.add.graphics();
    const hitung = s.add.text(w / 2, 30, '', gayaTeks(20, WARNA.tinta)).setOrigin(0.5);
    const sk = id ? SKILL.find((k) => k.id === id) : undefined;
    const isi: Phaser.GameObjects.GameObject[] = [bg];
    if (sk) {
      kotakTangan(bg, 0, 0, w, h, 0xffffff, hex(WARNA.tinta), 2.4);
      isi.push(s.add.image(w / 2, 30, `ikon-${sk.id}`).setScale(0.9));
      isi.push(s.add.text(w / 2, 62, sk.label.split(' ')[0], gayaTeks(19)).setOrigin(0.5));
    } else {
      bg.lineStyle(1.8, hex(WARNA.sub), 0.6);
      kotakPutus(bg, 0, 0, w, h, 7, 5);
    }
    isi.push(tutup, hitung);
    const wadah = s.add.container(x, y, isi);
    this.tombol.push({ bg, tutup, hitung, w: wadah, kunci: '' });
    if (sk) {
      s.add.zone(x + w / 2, y + h / 2, w + 8, h + 8).setInteractive().on('pointerdown', () => {
        s.tweens.add({ targets: wadah, y: y + 3, duration: 70, yoyo: true });
        tekan();
      });
    }
  }

  perbarui(st: StatusSim) {
    const e = st.efek;
    const aktif: Record<string, boolean> = {
      pulpen: e.aman > 0, kode: e.kode > 0, nanya: e.sibuk > 0, buang: e.beku > 0 || e.perisai, alarm: e.alarm > 0, toilet: e.toilet > 0,
    };
    st.skill.forEach((k, i) => {
      const t = this.tombol[i];
      if (!t) return;
      const cd = k.maks ? k.sisa / k.maks : 0;
      const kunci = `${Math.ceil(k.sisa)}|${k.habis}|${!!aktif[k.id]}|${Math.round(cd * 40)}`;
      if (kunci === t.kunci) return;
      t.kunci = kunci;
      const g = t.tutup.clear();
      t.hitung.setText('');
      if (k.habis) {
        g.fillStyle(0xf1f3fa, 0.9).fillRect(1, 1, 86, 86);
        g.lineStyle(2, hex(WARNA.sub), 0.9);
        kotakPutus(g, 0, 0, 88, 88, 7, 5);
        g.lineStyle(2, hex(WARNA.sub)).lineBetween(10, 70, 78, 18);
        return;
      }
      if (aktif[k.id]) g.fillStyle(hex(WARNA.stabilo), 0.45).fillRoundedRect(3, 3, 82, 82, 10);
      if (cd > 0) {
        // jarum jam: sisa cooldown = juring biru transparan
        g.fillStyle(hex(WARNA.tinta), 0.22);
        g.slice(44, 44, 40, -Math.PI / 2, -Math.PI / 2 + cd * Math.PI * 2, false).fillPath();
        g.fillStyle(0xffffff, 0.35).fillRect(2, 2, 84, 84);
        t.hitung.setText(String(Math.ceil(k.sisa)));
      }
    });
  }

  /** Ditolak (cooldown/habis): goyang. */
  tolak(slot: number) {
    const w = this.tombol[slot]?.w;
    if (w) this.s.tweens.add({ targets: w, x: w.x + 4, duration: 50, yoyo: true, repeat: 2 });
  }
}
