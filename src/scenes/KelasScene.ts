import Phaser from 'phaser';
import { cariDosen } from '../config/dosen';
import type { Dosen } from '../config/dosen';
import { suara } from '../suara/Suara';
import { DT, Simulasi } from '../sim';
import type { KonfigSim, Peristiwa } from '../sim';
import { konfigHarian } from '../sim/harian';
import type { SpekHarian } from '../sim/harian';
import { pengaturan } from '../simpan';
import { TampilanKelas } from '../tampil/Kelas';
import { TampilanSorot } from '../tampil/Sorot';
import { SpriteDosen } from '../tampil/DosenSprite';
import { Hud } from '../tampil/Hud';
import { Efek } from '../tampil/Efek';
import { AnimasiNyontek } from '../tampil/Nyontek';
import { TampilanSkill } from '../tampil/Skill';
import { TampilanHarian } from '../tampil/Harian';
import { PanelJeda } from '../tampil/Jeda';
import { KontrolHp, modeHp } from '../tampil/KontrolHp';
import { Tutorial } from '../tampil/Tutorial';
import { LAPIS } from '../tampil/peta';
import { tautan } from '../tampil/ui';
import { ubah } from '../simpan';
import { catatHasil, rangkum } from './akhir';
import { seedBaru } from './alur';
import type { DataUjian } from './alur';

/** Pak R versi latihan (tutorial): lebih lambat, tanda lebih lama. */
function dosenLatihan(): Dosen {
  const r = cariDosen('r');
  return { ...r, ujian: 'Kuis Latihan', lirik: { jeda: [9, 12], tanda: 2.4, lama: 2.2 } };
}

/** Getar HP (kalau didukung & diizinkan di pengaturan). */
export function getar(ms: number | number[]) {
  if (!pengaturan().getar) return;
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* abaikan */
  }
}

/**
 * Kelas: Phaser cuma menggambar. Semua aturan main ada di src/sim/ (deterministik).
 * Scene ini menyuapi simulasi dengan tombol (tahan/lepas/skill) dan memajukannya per tick 1/60 dtk.
 *
 * Mode: kampanye, harian (kursi/tetangga/kejadian dari tanggal), tutorial (Pak R latihan + petunjuk).
 * Jeda: Esc / tombol || / jendela kehilangan fokus → kelas ditutup kertas, lanjut = hitung mundur 3-2-1.
 * URL debug: ?langsung=1&dosen=r|dwi|helen|anit|akmal&seed=123&mode=harian|tutorial&hp=1&nojeda=1
 */
export class KelasScene extends Phaser.Scene {
  private sim!: Simulasi;
  private kelas!: TampilanKelas;
  private sorot!: TampilanSorot;
  private dosen!: SpriteDosen;
  private hud!: Hud;
  private skillTampil!: TampilanSkill;
  private langkahTerakhir = -1;
  private ujian!: DataUjian;
  private efek!: Efek;
  private nyontek!: AnimasiNyontek;
  private harian: TampilanHarian | null = null;
  private tutorial: Tutorial | null = null;
  private kontrol: KontrolHp | null = null;
  private jeda!: PanelJeda;
  private sisaWaktu = 0;
  private ditahan = false;
  private selesaiDitampilkan = false;
  /** Pencapaian "Selagi Main HP": nyontek nonstop selama satu periode Bu Helen main HP. */
  private hpPeriode: 'tidak' | 'jalan' | 'putus' = 'tidak';
  private nyontekSelamaHp = false;

  constructor() {
    super('Kelas');
  }

  init(data: DataUjian) {
    this.ujian = data;
  }

  create() {
    const u = this.ujian;
    let dosen = cariDosen(u.dosen);
    let spek: SpekHarian | undefined;
    const konfig: KonfigSim = { seed: u.seed, dosen, skill: u.skill };
    let judul: [string, string] | undefined;
    if (u.mode === 'harian' && u.tanggal) {
      Object.assign(konfig, konfigHarian(u.tanggal, u.skill));
      spek = konfig.harian!;
      dosen = konfig.dosen;
      judul = [`Ujian Harian #${spek.nomor}`, `${dosen.nama} · ${u.resmi === false ? 'latihan' : dosen.tandaSingkat}`];
    } else if (u.mode === 'tutorial') {
      dosen = dosenLatihan();
      Object.assign(konfig, { dosen, latihan: true });
      judul = ['Kuis Latihan', 'Pak R (latihan) · HP turun = mau ngelirik'];
    }
    this.sim = new Simulasi(konfig);
    this.sisaWaktu = 0;
    this.ditahan = false;
    this.selesaiDitampilkan = false;
    this.hpPeriode = 'tidak';
    this.nyontekSelamaHp = false;
    this.harian = null;
    this.tutorial = null;
    this.kontrol = null;

    // hook debug buat tes/screenshot otomatis (cuma di npm run dev)
    if (import.meta.env.DEV) (window as unknown as { antiremed: unknown }).antiremed = { sim: this.sim, scene: this };

    const hp = modeHp();
    this.add.graphics().setDepth(LAPIS.ruang).lineStyle(2, 0xe58c8c).lineBetween(64, 0, 64, 720);
    this.kelas = new TampilanKelas(this, dosen, konfig.seed, this.sim.status.murid, this.sim.idTemen);
    this.sorot = new TampilanSorot(this);
    this.dosen = new SpriteDosen(this, dosen);
    this.hud = new Hud(this, dosen, konfig.seed, u.skill, judul);
    this.efek = new Efek(this, this.kelas.pemainPos);
    this.nyontek = new AnimasiNyontek(this, this.kelas, this.efek);
    this.skillTampil = new TampilanSkill(this, this.kelas, this.efek, this.hud);
    if (spek) this.harian = new TampilanHarian(this, this.kelas, spek);
    this.kelas.aturHadir(this.sim.status.murid);
    this.langkahTerakhir = -1;

    this.jeda = new PanelJeda(this, {
      lanjut: () => this.lanjut(),
      ulang: () => this.scene.start('Muat', { ...u, seed: u.mode === 'harian' ? u.seed : seedBaru(), resmi: u.mode === 'harian' ? false : u.resmi }),
      pengaturan: () => {
        this.scene.launch('Pengaturan', { dariJeda: true });
        this.scene.pause();
      },
      menu: () => this.keMenu(),
    });

    const cara = pengaturan().cara;
    if (hp) {
      this.hud.sembunyikanSkill();
      this.kontrol = new KontrolHp(this, u.skill, {
        tahan: (v) => (cara === 'ketuk' ? v && this.atur(!this.ditahan) : this.atur(v)),
        skill: (slot) => this.pakaiSkill(slot),
        jeda: () => this.bukaJeda(),
        ketuk: cara === 'ketuk',
      });
    }
    if (u.mode === 'tutorial') {
      this.tutorial = new Tutorial(this, this.kelas.pemainPos, hp);
      const t = tautan(this, hp ? -3000 + 30 : 930, hp ? 560 : 694, 'lewati tutorial →', () => {
        ubah((s) => {
          s.tutorial = true;
        });
        this.keMenu();
      }, 18);
      t.setDepth(LAPIS.hud + 10);
    }
    this.gambar(0, []);

    // ---- input
    const kb = this.input.keyboard!;
    const tuts = pengaturan().tuts;
    const kode = (t: string) => (Phaser.Input.Keyboard.KeyCodes as Record<string, number>)[t === 'ESC' ? 'ESC' : t] ?? Phaser.Input.Keyboard.KeyCodes.SPACE;
    const spasi = kb.addKey(kode(tuts.nyontek));
    if (cara === 'ketuk') spasi.on('down', () => this.atur(!this.ditahan));
    else {
      spasi.on('down', () => this.atur(true));
      spasi.on('up', () => this.atur(false));
    }
    if (!hp) {
      // desktop: klik/tahan mouse di mana saja juga nyontek
      this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
        if (this.jeda.terbuka || p.worldY > 700) return;
        if (cara === 'ketuk') this.atur(!this.ditahan);
        else this.atur(true);
      });
      this.input.on('pointerup', () => cara === 'tahan' && this.atur(false));
    }
    this.input.on('gameout', () => cara === 'tahan' && this.atur(false));
    const jedaTuts = () => {
      if (this.jeda.terbuka) this.lanjut();
      else this.bukaJeda();
    };
    kb.on('keydown-ESC', jedaTuts);
    if (tuts.jeda !== 'ESC') kb.on(`keydown-${tuts.jeda}`, jedaTuts);
    tuts.skill.forEach((huruf, slot) => kb.on(`keydown-${huruf}`, () => this.pakaiSkill(slot)));

    // jendela kehilangan fokus / tab disembunyikan / HP diputar tegak → jeda otomatis
    const q = new URLSearchParams(location.search);
    const autoJeda = q.get('nojeda') !== '1';
    const hilangFokus = () => {
      this.atur(false);
      if (autoJeda) this.bukaJeda();
    };
    const visibilitas = () => document.hidden && hilangFokus();
    const putar = () => {
      if (hp && window.innerHeight > window.innerWidth) hilangFokus();
    };
    this.game.events.on(Phaser.Core.Events.BLUR, hilangFokus);
    document.addEventListener('visibilitychange', visibilitas);
    window.addEventListener('resize', putar);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.game.events.off(Phaser.Core.Events.BLUR, hilangFokus);
      document.removeEventListener('visibilitychange', visibilitas);
      window.removeEventListener('resize', putar);
      suara.musik(null);
      suara.mulaiDengung(null);
    });
    this.events.on(Phaser.Scenes.Events.RESUME, () => {
      // balik dari Pengaturan (dibuka dari jeda): panel jeda masih terbuka
      suara.aturVolume();
    });
    suara.musik('kelas');
  }

  private pakaiSkill(slot: number) {
    if (this.sim.status.selesai || this.jeda.terbuka) return;
    suara.bangun();
    this.sim.masukan({ jenis: 'skill', slot });
  }

  /** Kirim perubahan tombol ke simulasi (cuma saat berubah, supaya rekaman ringkas). */
  private atur(tahan: boolean) {
    if (tahan) suara.bangun();
    if (tahan && this.jeda.terbuka) return;
    if (tahan === this.ditahan || this.sim.status.selesai) return;
    this.ditahan = tahan;
    this.kontrol?.gambarTahan(tahan);
    this.sim.masukan({ jenis: tahan ? 'tahan' : 'lepas' });
  }

  private bukaJeda() {
    if (this.sim.status.selesai || this.selesaiDitampilkan) return;
    if (this.jeda.terbuka && !this.jeda.mundur) return;
    this.atur(false);
    this.jeda.mundur = false;
    this.jeda.terbuka = false;
    this.jeda.buka(this.sim.status.sisa);
    suara.jeda(true);
  }

  private lanjut() {
    if (!this.jeda.terbuka) return;
    this.jeda.lanjut(() => {
      this.sisaWaktu = 0;
      suara.jeda(false);
    });
  }

  private keMenu() {
    this.scene.stop('Pengaturan');
    this.scene.start('Menu');
  }

  update(_t: number, dtMs: number) {
    const s = this.sim.status;
    if (s.selesai) {
      if (!this.selesaiDitampilkan) this.akhir();
      return;
    }
    if (this.jeda.terbuka) return;
    // Langkah tetap: berapa pun fps-nya, simulasi maju per 1/60 dtk. Tutorial bisa slow-motion.
    // Pakai waktu nyata (rawDelta): delta Phaser dihaluskan/dipotong saat fps turun, padahal ujian harus 90 dtk beneran.
    const skala = this.tutorial?.skala ?? 1;
    const nyata = this.game.loop.rawDelta || dtMs;
    this.sisaWaktu += (Math.min(nyata, 250) / 1000) * skala;
    const peristiwa: Peristiwa[] = [];
    while (this.sisaWaktu >= DT && !s.selesai) {
      peristiwa.push(...this.sim.langkah());
      this.sisaWaktu -= DT;
      this.catatHp();
    }
    this.gambar((dtMs / 1000) * skala, peristiwa);
    this.tutorial?.perbarui(s, peristiwa, dtMs / 1000);
  }

  private catatHp() {
    const s = this.sim.status;
    const mainHp = s.dosen.mode === 'mainHp';
    if (mainHp) {
      if (this.hpPeriode === 'tidak') this.hpPeriode = 'jalan';
      if (!s.nyontek) this.hpPeriode = 'putus';
    } else if (this.hpPeriode !== 'tidak') {
      if (this.hpPeriode === 'jalan') this.nyontekSelamaHp = true;
      this.hpPeriode = 'tidak';
    }
  }

  private gambar(dt: number, peristiwa: Peristiwa[]) {
    const s = this.sim.status;
    this.kelas.aturJam(s.waktu);
    for (const e of peristiwa) if (e.jenis === 'keluar') this.kelas.keluar(s.murid[e.id], e.sebab);
    this.dosen.perbarui(s, s.waktu, dt);
    this.sorot.perbarui(s, dt, this.dosen.belakang);
    this.bunyi(peristiwa);
    this.hud.perbarui(s);
    this.kontrol?.perbarui(s);
    this.nyontek.perbarui(s, s.waktu);
    this.efek.perbarui(s, peristiwa, dt);
    this.skillTampil.perbarui(s, peristiwa, s.waktu);
    this.harian?.perbarui(s, peristiwa, s.waktu);
    for (const e of peristiwa) if (e.jenis === 'skill' && !e.ok) this.kontrol?.tolak(e.slot);
  }

  /** Suara dari peristiwa sim + langkah kaki dosen. */
  private bunyi(peristiwa: Peristiwa[]) {
    const s = this.sim.status;
    const pelan = this.harian?.berisik ? 0.35 : 1;
    for (const e of peristiwa) {
      switch (e.jenis) {
        case 'tanda':
          suara.tanda(s.dosen.id, e.macam, pelan);
          getar(60);
          break;
        case 'berhenti': if (s.dosen.id === 'anit') suara.langkahBerhenti(); break;
        case 'mainHp': suara.notifHp(); break;
        case 'ciduk': suara.ciduk(); break;
        case 'combo': suara.combo(e.level); break;
        case 'comboPutus': suara.comboPutus(); break;
        case 'sorotLewat': suara.sorotLewat(); break;
        case 'blank': suara.blank(); break;
        case 'skill':
          if (!e.ok) suara.tolak();
          else if (e.id === 'alarm') suara.kring();
          else suara.skill(e.id);
          break;
        default: break;
      }
    }
    // mulai nyontek = kertas kresek, berhenti = pulpen nulis
    if (s.nyontek !== this.nyontekSebelum) {
      if (s.nyontek) suara.kertas();
      else if (this.nyontekSebelum) suara.nulis();
      this.nyontekSebelum = s.nyontek;
    }
    suara.tegang(s.curiga);
    // langkah: tiap ganti frame kaki. Di belakang kamu = bunyi hak "tak... tuk..."
    if (s.dosen.mode === 'jalan') {
      const n = Math.floor(s.dosen.tempuh / 6);
      if (n !== this.langkahTerakhir) {
        if (this.langkahTerakhir >= 0 && pelan === 1) {
          if (this.dosen.belakang) {
            suara.hak(n % 2 === 0);
            if (pengaturan().ikonTanda && n % 2 === 0) this.efek.ikonSuara('tak... tuk...', this.dosen.kepala.x, 640);
          } else suara.langkah();
        }
        this.langkahTerakhir = n;
      }
    }
  }

  private nyontekSebelum = false;

  /** Ujian selesai → catat progres → layar ketahuan (mockup 08) atau hasil (mockup 05). */
  private akhir() {
    this.selesaiDitampilkan = true;
    this.gambar(0, []);
    const data = rangkum(this.sim.status, this.ujian);
    catatHasil(data, this.sim.status, { nyontekSelamaHp: this.nyontekSelamaHp });
    if (this.ujian.mode === 'harian' && this.ujian.resmi) data.rekaman = [...this.sim.rekaman];
    const ketahuan = data.hasil === 'ketahuan';
    suara.musik(null);
    if (ketahuan) {
      if (!pengaturan().kurangiGerak) this.cameras.main.flash(250, 255, 255, 255);
      getar([200, 80, 400]);
    } else suara.bel();
    this.time.delayedCall(ketahuan ? 700 : 1100, () => this.scene.start(ketahuan ? 'Ketahuan' : 'Hasil', data));
  }
}
