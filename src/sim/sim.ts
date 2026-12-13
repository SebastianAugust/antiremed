/**
 * Inti simulasi Anti Remed. MURNI TypeScript: tanpa Phaser, tanpa DOM, tanpa Math.random,
 * tanpa Date. Masukan = seed + id dosen + skill yang dibawa + rekaman tombol (per tick).
 * Hasil = status yang sama persis di mesin mana pun, jadi bisa diputar ulang di server.
 *
 * Satu tick = 1/60 detik (lihat angka.ts). Tampilan memanggil `langkah()` sebanyak tick
 * yang lewat, lalu menggambar `status`.
 */
import type { Dosen } from '../config/dosen.ts';
import { SKILL, SKILL_BAWAAN } from '../config/skill.ts';
import { ANGKA, DT, TARGET } from './angka.ts';
import { JUMLAH_KURSI, KOLOM_X, KURSI_PEMAIN, idKursi, semuaKursi } from './denah.ts';
import type { Kursi } from './denah.ts';
import { PengendaliDosen } from './dosen.ts';
import { kursiTetangga } from './harian.ts';
import type { Arah, JenisKejadian, Sifat, SpekHarian } from './harian.ts';
import type { InfoKelas, PeristiwaDosen, StatusDosen } from './dosen.ts';
import { dalamSegitiga, jarak, jarakKeSegitiga, segitigaSorot } from './geometri.ts';
import type { Titik } from './geometri.ts';
import { buatRng } from './rng.ts';
import type { Rng } from './rng.ts';

/** Satu kejadian input, dicatat per tick. */
export type Masukan =
  | { tick: number; jenis: 'tahan' }
  | { tick: number; jenis: 'lepas' }
  | { tick: number; jenis: 'skill'; slot: number };

/** Masukan tanpa tick (tick diisi simulasi = tick sekarang). */
export type MasukanBaru = { jenis: 'tahan' } | { jenis: 'lepas' } | { jenis: 'skill'; slot: number };

export type CaraNyontek = 'lirik' | 'kertas' | 'hp';
export type Hasil = 'lulus' | 'remed' | 'ketahuan';
export type SebabKetahuan = 'lirik' | 'jalan' | 'samping' | 'berhenti' | 'pelan';

export type Peristiwa =
  | PeristiwaDosen
  | { jenis: 'combo'; level: number; sebab: 'waktu' | 'lolos' }
  | { jenis: 'comboPutus' }
  | { jenis: 'sorotLewat' }
  | { jenis: 'kenaSorot' }
  | { jenis: 'blank' }
  | { jenis: 'skill'; slot: number; id: string; ok: boolean }
  | { jenis: 'skillSelesai'; id: string }
  | { jenis: 'perisai' }
  | { jenis: 'keluar'; id: number; sebab: 'selesai' | 'diciduk' }
  | { jenis: 'kejadian'; macam: JenisKejadian; mulai: boolean }
  | { jenis: 'ditutup'; tutup: boolean }
  | { jenis: 'selesai'; hasil: Hasil };

export interface MuridSim extends Kursi {
  hadir: boolean;
  /** Detik ujian saat murid ini selesai & keluar sendiri (bisa > durasi = tidak keluar). */
  selesaiPada: number;
  sebabKeluar: 'selesai' | 'diciduk' | null;
}

export interface SlotSkill {
  id: string;
  /** Detik cooldown tersisa. */
  sisa: number;
  maks: number;
  sekali: boolean;
  habis: boolean;
  dipakai: number;
}

export interface EfekAktif {
  kode: number; // detik nilai ×2
  beku: number; // detik curiga beku
  perisai: boolean; // ketahuan aman sekali
  aman: number; // detik dosen noleh ke pulpen
  toilet: number; // detik di toilet (waktu berhenti)
  alarm: number; // detik sekelas heboh
  sibuk: number; // detik dosen ditanya
  penanya: number; // id murid yang nanya (−1)
  pulpen: Titik | null; // posisi pulpen jatuh
}

export interface Statistik {
  detikNyontek: number;
  waktuKetahuan: number;
  nilaiSebelumDisita: number;
  sebabKetahuan: SebabKetahuan | null;
  /** Ketahuan tidak lama setelah dosen kasih tanda. */
  abaikanTanda: boolean;
  diciduk: number;
  /** Level combo tertinggi (0..5). */
  comboMaks: number;
}

export interface StatusSim {
  tick: number;
  /** Detik sejak mulai (termasuk saat waktu berhenti). Buat animasi. */
  waktu: number;
  /** Detik jam ujian (berhenti saat izin toilet). */
  waktuUjian: number;
  sisa: number;
  nilai: number;
  curiga: number;
  curigaMaks: number;
  panik: number;
  tahan: boolean;
  nyontek: boolean;
  blank: number;
  combo: number;
  pengali: number;
  kena: boolean;
  /** Sumber contekan (lirik temen) 0..1, turun kalau tetangga keluar. */
  sumber: number;
  sebabPanik: string[];
  lajuPanik: number;
  dosen: StatusDosen;
  murid: MuridSim[];
  skill: SlotSkill[];
  efek: EfekAktif;
  statistik: Statistik;
  /** Ujian Harian: kejadian yang sedang berlangsung (null = tidak ada). */
  kejadian: { jenis: JenisKejadian; sisa: number } | null;
  /** Ujian Harian: temen pelit lagi nutupin kertasnya. */
  ditutup: boolean;
  selesai: Hasil | null;
}

export interface KonfigSim {
  seed: number;
  dosen: Dosen;
  /** Id skill yang dibawa, urut slot Q W E A S D (maks 6). */
  skill?: string[];
  durasi?: number;
  /** Mode latihan (tutorial): curiga tidak bisa sampai 100 (tidak bisa ketahuan). */
  latihan?: boolean;
  /** Ujian Harian: kursi, tetangga, kejadian. Dosen harus sudah disesuaikan (dosenHarian). */
  harian?: SpekHarian;
}

export function caraNyontek(nilai: number): CaraNyontek {
  return nilai < 40 ? 'lirik' : nilai < 70 ? 'kertas' : 'hp';
}

export function hurufNilai(nilai: number): 'A' | 'B' | 'C' | 'E' {
  return nilai >= TARGET.A ? 'A' : nilai >= TARGET.B ? 'B' : nilai >= TARGET.C ? 'C' : 'E';
}

const klem = (v: number, a = 0, b = 100) => (v < a ? a : v > b ? b : v);

/** Kursi sumber contekan pemain: temen sebelah + 2 kursi tepat di depan. */
function kursiSumber(p: { kolom: number; baris: number }, idTemen: number): number[] {
  const out = [idTemen];
  if (p.baris > 0) out.push(idKursi(p.kolom, p.baris - 1, 0), idKursi(p.kolom, p.baris - 1, 1));
  return out;
}

export class Simulasi {
  readonly status: StatusSim;
  readonly rng: Rng;
  readonly konfig: KonfigSim;
  private readonly pengendali: PengendaliDosen;
  private readonly antrean: Masukan[] = [];
  /** Semua masukan yang sudah dipakai, urut (buat dikirim ke server). */
  readonly rekaman: Masukan[] = [];
  private readonly durasi: number;
  readonly idPemain: number;
  readonly idTemen: number;
  private readonly sumberKursi: number[];
  /** Ujian Harian: sifat tetangga per id kursi. */
  private readonly sifat = new Map<number, Sifat>();
  private readonly tetangga: Partial<Record<Arah, number>> = {};

  private detikCombo = 0;
  private nyontekSejakLirik = 0;
  private kenaSelamaLirik = false;
  private jedaSorotLewat = 0;
  private dekatSebelumnya = false;
  private waktuTanda = -99;

  constructor(konfig: KonfigSim) {
    this.konfig = konfig;
    this.rng = buatRng(konfig.seed);
    this.durasi = konfig.durasi ?? ANGKA.durasi;
    this.pengendali = new PengendaliDosen(konfig.dosen, this.rng);
    const R = this.rng;
    const kp = konfig.harian?.kursi ?? KURSI_PEMAIN;
    this.idPemain = idKursi(kp.kolom, kp.baris, kp.sisi);
    this.idTemen = idKursi(kp.kolom, kp.baris, 1 - kp.sisi);
    this.sumberKursi = kursiSumber(kp, this.idTemen);
    if (konfig.harian) {
      const ids = kursiTetangga(kp);
      for (const a of ['depan', 'kiri', 'kanan', 'belakang'] as const) {
        const id = ids[a];
        const sf = konfig.harian.tetangga[a];
        if (id !== null && sf) {
          this.sifat.set(id, sf);
          this.tetangga[a] = id;
        }
      }
    }
    const murid: MuridSim[] = semuaKursi(kp).map((k) => {
      let selesaiPada = Infinity;
      if (!k.pemain) {
        const [a, b] = k.id === this.idTemen ? ANGKA.temenSelesai : ANGKA.muridSelesai;
        selesaiPada = R.range(a, b) * this.durasi;
      }
      return { ...k, hadir: true, selesaiPada, sebabKeluar: null };
    });
    const bawa = (konfig.skill ?? SKILL_BAWAAN).slice(0, 6);
    const skill: SlotSkill[] = bawa.map((id) => {
      const sk = SKILL.find((k) => k.id === id);
      const sekali = !sk || sk.cooldown === 'sekali';
      return { id, sisa: 0, maks: sk && sk.cooldown !== 'sekali' ? sk.cooldown : 0, sekali, habis: false, dipakai: 0 };
    });
    this.status = {
      tick: 0, waktu: 0, waktuUjian: 0, sisa: this.durasi,
      nilai: 0, curiga: 0, curigaMaks: 0, panik: konfig.dosen.panikAwal,
      tahan: false, nyontek: false, blank: 0, combo: 0, pengali: 1, kena: false, sumber: 1,
      sebabPanik: [], lajuPanik: 0,
      dosen: this.pengendali.s,
      murid,
      skill,
      efek: { kode: 0, beku: 0, perisai: false, aman: 0, toilet: 0, alarm: 0, sibuk: 0, penanya: -1, pulpen: null },
      statistik: { detikNyontek: 0, waktuKetahuan: 0, nilaiSebelumDisita: 0, sebabKetahuan: null, abaikanTanda: false, diciduk: 0, comboMaks: 0 },
      kejadian: null,
      ditutup: false,
      selesai: null,
    };
  }

  get pemain(): MuridSim {
    return this.status.murid[this.idPemain];
  }

  /** Sifat tetangga (Ujian Harian) yang masih hadir, di arah tertentu. */
  private sifatDi(a: Arah): Sifat | null {
    const id = this.tetangga[a];
    if (id === undefined || !this.status.murid[id].hadir) return null;
    return this.sifat.get(id) ?? null;
  }

  private adaSifat(sf: Sifat, ids: readonly number[]): boolean {
    return ids.some((id) => this.status.murid[id].hadir && this.sifat.get(id) === sf);
  }

  /** Masukkan input buat tick SEKARANG (tick berikutnya yang akan diproses). */
  masukan(m: MasukanBaru & { tick?: number }) {
    const tick = m.tick ?? this.status.tick;
    this.antrean.push({ ...m, tick } as Masukan);
  }

  /** Maju satu tick. Mengembalikan peristiwa yang terjadi di tick ini. */
  langkah(): Peristiwa[] {
    const s = this.status;
    const ev: Peristiwa[] = [];
    if (s.selesai) return ev;
    const dt = DT;
    const e = s.efek;

    // 1. input
    while (this.antrean.length && this.antrean[0].tick <= s.tick) {
      const m = this.antrean.shift()!;
      this.rekaman.push({ ...m, tick: s.tick } as Masukan);
      if (m.jenis === 'tahan') s.tahan = true;
      else if (m.jenis === 'lepas') s.tahan = false;
      else this.pakaiSkill(m.slot, ev);
    }

    // 2. cooldown & efek berjalan
    for (const sk of s.skill) if (sk.sisa > 0) sk.sisa = Math.max(0, sk.sisa - dt);
    const turun = (k: 'kode' | 'beku' | 'aman' | 'alarm' | 'sibuk', id: string) => {
      if (e[k] > 0) {
        e[k] = Math.max(0, e[k] - dt);
        if (e[k] === 0) ev.push({ jenis: 'skillSelesai', id });
      }
    };
    turun('kode', 'kode');
    turun('beku', 'buang');
    turun('aman', 'pulpen');
    turun('alarm', 'alarm');
    turun('sibuk', 'nanya');
    if (e.sibuk === 0) e.penanya = -1;
    if (e.aman === 0) e.pulpen = null;

    // 3. izin toilet: waktu ujian & dosen berhenti, kamu baca contekan sendiri
    if (e.toilet > 0) {
      e.toilet = Math.max(0, e.toilet - dt);
      s.nyontek = false;
      s.kena = false;
      s.nilai = klem(s.nilai + (ANGKA.toiletNilai / ANGKA.toiletLama) * dt);
      s.panik = klem(s.panik - ANGKA.panikTurunLepas * dt);
      if (e.toilet === 0) ev.push({ jenis: 'skillSelesai', id: 'toilet' });
      this.majuWaktu(false, ev);
      return ev;
    }

    // 4. murid selesai & keluar
    for (const m of s.murid) {
      if (m.hadir && !m.pemain && s.waktuUjian >= m.selesaiPada) {
        m.hadir = false;
        m.sebabKeluar = 'selesai';
        ev.push({ jenis: 'keluar', id: m.id, sebab: 'selesai' });
      }
    }

    // 4b. Ujian Harian: kejadian & temen pelit
    const H = this.konfig.harian;
    if (H) {
      const kj = H.kejadian;
      if (!s.kejadian && s.waktuUjian >= kj.pada && s.waktuUjian < kj.pada + kj.lama) {
        s.kejadian = { jenis: kj.jenis, sisa: kj.lama };
        ev.push({ jenis: 'kejadian', macam: kj.jenis, mulai: true });
        if (kj.jenis === 'hpBunyi') {
          // dosen noleh ke HP yang bunyi (kursi paling jauh dari kamu)
          const jauh = s.murid.filter((m) => !m.pemain).reduce((a, b) => (jarak(b, this.pemain) > jarak(a, this.pemain) ? b : a));
          this.pengendali.sela_('noleh', kj.lama, jauh);
        }
      } else if (s.kejadian) {
        s.kejadian.sisa -= dt;
        if (s.kejadian.sisa <= 0) {
          ev.push({ jenis: 'kejadian', macam: s.kejadian.jenis, mulai: false });
          s.kejadian = null;
        }
      }
      const pelit = this.adaSifat('pelit', this.sumberKursi);
      const tutup = pelit && s.waktuUjian % ANGKA.pelitSiklus < ANGKA.pelitTutup;
      if (tutup !== s.ditutup) {
        s.ditutup = tutup;
        ev.push({ jenis: 'ditutup', tutup });
      }
    }
    const gelap = s.kejadian?.jenis === 'matiLampu';

    // 5. dosen
    const evDosen: PeristiwaDosen[] = [];
    const info: InfoKelas = { murid: s.murid, pemain: this.pemain };
    this.pengendali.langkah(dt, s.waktu, info, evDosen);
    for (const d of evDosen) {
      if (d.jenis === 'ciduk') {
        const m = s.murid[d.id];
        m.hadir = false;
        m.sebabKeluar = 'diciduk';
        s.panik = klem(s.panik + ANGKA.panikTemenDiciduk);
        s.statistik.diciduk += 1;
        ev.push({ jenis: 'keluar', id: d.id, sebab: 'diciduk' });
      }
      if (d.jenis === 'tanda' || d.jenis === 'berhenti') this.waktuTanda = s.waktu;
    }
    ev.push(...evDosen);

    // 6. sorot vs pemain
    const p = this.pemain;
    const sorot = s.dosen.sorot;
    let kena = false;
    let dekat = false;
    if (sorot.aktif) {
      const tri = segitigaSorot(sorot);
      kena = dalamSegitiga(p, tri);
      dekat = !kena && jarakKeSegitiga(p, tri) < ANGKA.sorotLewatJarak;
    }
    if (e.aman > 0 || e.alarm > 0 || gelap) kena = false; // dosen lagi noleh ke pulpen / ke pintu / lampu mati
    s.kena = kena;

    // 7. nyontek?
    if (s.blank > 0) s.blank = Math.max(0, s.blank - dt);
    s.nyontek = s.tahan && s.blank <= 0;
    if (s.nyontek) s.statistik.detikNyontek += dt;

    // 8. combo
    if (s.nyontek && kena) {
      if (s.combo > 0) ev.push({ jenis: 'comboPutus' });
      if (!this.kenaSelamaLirik) ev.push({ jenis: 'kenaSorot' });
      s.combo = 0;
      this.detikCombo = 0;
      this.kenaSelamaLirik = true;
    } else if (s.nyontek) {
      this.detikCombo += dt;
      this.nyontekSejakLirik += dt;
      if (this.detikCombo >= ANGKA.comboTiapDetik) {
        this.detikCombo = 0;
        this.naikCombo(ev, 'waktu');
      }
    }
    const lolosLirik = evDosen.some((x) => x.jenis === 'selesaiLirik');
    const nyerempetBaru = dekat && !this.dekatSebelumnya;
    if (lolosLirik || (nyerempetBaru && !s.nyontek)) {
      if (!this.kenaSelamaLirik && this.nyontekSejakLirik >= ANGKA.lolosMinNyontek) this.naikCombo(ev, 'lolos');
      this.nyontekSejakLirik = 0;
      this.kenaSelamaLirik = false;
    }
    if (!sorot.aktif) this.kenaSelamaLirik = false;
    this.dekatSebelumnya = dekat;
    s.pengali = ANGKA.pengaliCombo[s.combo];

    // 9. nilai (sumber contekan cuma ngaruh ke cara "lirik temen")
    const hadirSumber = this.sumberKursi.reduce((n, id) => n + (s.murid[id].hadir ? 1 : 0), 0);
    s.sumber = ANGKA.sumberMin + (1 - ANGKA.sumberMin) * (hadirSumber / this.sumberKursi.length);
    if (H) {
      // kursi depan: kertas temen jelas; belakang: buram. Sifat tetangga.
      s.sumber *= ANGKA.barisSumber[H.kursi.baris] ?? 1;
      if (this.adaSifat('pinter', this.sumberKursi)) s.sumber *= ANGKA.pinterSumber;
      if (this.adaSifat('ngantuk', this.sumberKursi)) s.sumber *= ANGKA.ngantukSumber;
      if (s.ditutup) s.sumber *= ANGKA.pelitSumber;
      if (gelap) s.sumber *= ANGKA.gelapSumber;
    }
    if (s.nyontek) {
      const lambat = 1 - (s.panik / 100) * ANGKA.panikPerlambat;
      const sumber = caraNyontek(s.nilai) === 'lirik' || gelap ? s.sumber : 1;
      const kode = e.kode > 0 ? 2 : 1;
      const alarm = e.alarm > 0 ? ANGKA.alarmPengali : 1;
      s.nilai = klem(s.nilai + ANGKA.nilaiDasar * s.pengali * lambat * sumber * kode * alarm * dt);
    }

    // 10. curiga
    if (e.beku <= 0) {
      // Ujian Harian: temen tinggi di depan nutupin kamu dari dosen yang ada di depan; tukang ngadu bikin curiga naik
      const tinggi = kena && this.sifatDi('depan') === 'tinggi' && s.dosen.y < this.pemain.y ? ANGKA.tinggiSorot : 1;
      const ngadu = H && [this.tetangga.depan, this.tetangga.kiri, this.tetangga.kanan, this.tetangga.belakang]
        .some((id) => id !== undefined && s.murid[id].hadir && this.sifat.get(id) === 'ngadu') ? ANGKA.ngaduLuar : 1;
      // dosen berdiri/jalan dekat kamu: kedengeran/kelihatan gerak-gerik walau sorotnya tidak kena
      const md = s.dosen.mode;
      const bisaDekat = md === 'jalan' || md === 'berhenti' || md === 'nyiduk' || md === 'mauJalan';
      const jd = Math.hypot(s.dosen.x - this.pemain.x, s.dosen.y - this.pemain.y);
      const dekat = bisaDekat && !gelap && e.alarm <= 0 ? ANGKA.curigaDekat * Math.max(0, 1 - jd / ANGKA.curigaDekatJarak) : 0;
      if (s.nyontek) s.curiga += (kena ? ANGKA.curigaSorot * tinggi : e.alarm > 0 || gelap ? 0 : ANGKA.curigaLuar * ngadu + dekat) * dt;
      else s.curiga -= ANGKA.curigaTurun * dt;
      s.curiga = klem(s.curiga, 0, this.konfig.latihan ? ANGKA.curigaMaksLatihan : 100);
    }
    if (s.curiga > s.curigaMaks) s.curigaMaks = s.curiga;

    // 11. panik
    this.jedaSorotLewat = Math.max(0, this.jedaSorotLewat - dt);
    const sebab: string[] = [];
    let laju = 0;
    const hadir = s.murid.reduce((n, m) => n + (m.hadir ? 1 : 0), 0);
    const sepi = 1 - hadir / JUMLAH_KURSI;
    if (sepi > 0) {
      laju += sepi * ANGKA.panikSepiMaks;
      sebab.push(`kelas sepi (${hadir}/${JUMLAH_KURSI})`);
    }
    const dDosen = jarak(s.dosen, p);
    if (dDosen < ANGKA.panikDekatJarak) {
      const k = (ANGKA.panikDekatJarak - dDosen) / ANGKA.panikDekatJarak;
      laju += k * k * ANGKA.panikDekatMaks;
      sebab.unshift(dDosen < ANGKA.panikSebelahJarak ? 'dosen di sebelah' : 'dosen deket');
    }
    if (dekat && this.jedaSorotLewat <= 0) {
      s.panik += ANGKA.panikSorotLewat;
      this.jedaSorotLewat = ANGKA.sorotLewatJeda;
      ev.push({ jenis: 'sorotLewat' });
    }
    if (s.sisa <= 60) {
      laju += ANGKA.panikMenitTerakhir;
      sebab.push('waktu mepet');
    }
    if (s.curiga > 70) {
      laju += ANGKA.panikCurigaTinggi;
      sebab.push('curiga tinggi');
    }
    if (!s.nyontek) {
      laju -= ANGKA.panikTurunLepas;
      const santai = (s.dosen.mode === 'duduk' && s.dosen.fase === 'santai' && s.dosen.id !== 'akmal') || s.dosen.mode === 'mainHp' || s.dosen.mode === 'sibuk';
      if (santai && dDosen > 90) laju -= ANGKA.panikTurunAman;
    }
    s.panik = klem(s.panik + laju * dt);
    s.lajuPanik = laju;
    s.sebabPanik = sebab;
    if (s.panik >= 100 && s.blank <= 0) {
      s.blank = ANGKA.blankLama;
      s.panik = ANGKA.panikSetelahBlank;
      s.nyontek = false;
      ev.push({ jenis: 'blank' });
    }

    // 12. ketahuan?
    if (s.curiga >= 100) {
      if (e.perisai) {
        e.perisai = false;
        s.curiga = ANGKA.curigaSetelahPerisai;
        ev.push({ jenis: 'perisai' });
      } else {
        const st = s.statistik;
        st.waktuKetahuan = s.waktuUjian;
        st.nilaiSebelumDisita = s.nilai;
        st.abaikanTanda = s.waktu - this.waktuTanda < ANGKA.jendelaTanda;
        const d = s.dosen;
        st.sebabKetahuan = !kena ? 'pelan'
          : d.mode === 'duduk' ? 'lirik'
          : d.mode === 'berhenti' ? (d.target === this.idPemain ? 'samping' : 'berhenti')
          : 'jalan';
        s.selesai = 'ketahuan';
        ev.push({ jenis: 'selesai', hasil: 'ketahuan' });
      }
    }
    this.majuWaktu(true, ev);
    return ev;
  }

  private majuWaktu(jamUjianJalan: boolean, ev: Peristiwa[]) {
    const s = this.status;
    s.tick += 1;
    s.waktu = s.tick * DT;
    if (jamUjianJalan) s.waktuUjian += DT;
    s.sisa = Math.max(0, this.durasi - s.waktuUjian);
    if (!s.selesai && s.sisa <= 0) {
      s.selesai = s.nilai >= TARGET.C ? 'lulus' : 'remed';
      ev.push({ jenis: 'selesai', hasil: s.selesai });
    }
  }

  private pakaiSkill(slot: number, ev: Peristiwa[]) {
    const s = this.status;
    const e = s.efek;
    const sk = s.skill[slot];
    const bisa = !!sk && !sk.habis && sk.sisa <= 0 && e.toilet <= 0;
    if (!sk) return;
    ev.push({ jenis: 'skill', slot, id: sk.id, ok: bisa });
    if (!bisa) return;
    const p = this.pemain;
    switch (sk.id) {
      case 'pulpen': {
        // pulpen "jatuh" di lorong yang paling jauh dari kamu
        const x = p.x < KOLOM_X[1] ? 229 : 11;
        e.pulpen = { x, y: p.y };
        e.aman = ANGKA.pulpenLama;
        this.pengendali.sela_('noleh', ANGKA.pulpenLama, e.pulpen);
        break;
      }
      case 'polos':
        s.curiga = klem(s.curiga - 40);
        break;
      case 'toilet':
        e.toilet = ANGKA.toiletLama;
        break;
      case 'kode':
        e.kode = ANGKA.kodeLama;
        break;
      case 'nanya': {
        const calon = s.murid.filter((m) => m.hadir && !m.pemain && m.baris <= 1);
        const t = calon.length ? calon[this.rng.int(0, calon.length - 1)] : null;
        e.penanya = t ? t.id : -1;
        e.sibuk = ANGKA.nanyaLama;
        this.pengendali.sela_('sibuk', ANGKA.nanyaLama, t);
        break;
      }
      case 'chat':
        s.nilai = klem(s.nilai + ANGKA.chatNilai);
        s.curiga = klem(s.curiga + 15);
        break;
      case 'buang':
        e.beku = ANGKA.bekuLama;
        e.perisai = true;
        break;
      case 'napas':
        s.panik = klem(s.panik - 40);
        break;
      case 'alarm':
        e.alarm = ANGKA.alarmLama;
        this.pengendali.sela_('kePintu', ANGKA.alarmLama, ANGKA.pintu);
        break;
    }
    sk.dipakai += 1;
    if (sk.sekali) sk.habis = true;
    else sk.sisa = sk.maks;
  }

  private naikCombo(ev: Peristiwa[], sebab: 'waktu' | 'lolos') {
    const s = this.status;
    if (s.combo >= ANGKA.pengaliCombo.length - 1) return;
    s.combo += 1;
    if (s.combo > s.statistik.comboMaks) s.statistik.comboMaks = s.combo;
    ev.push({ jenis: 'combo', level: s.combo, sebab });
  }
}

/** Putar ulang satu ujian dari rekaman input (dipakai tes & nanti Edge Function). */
export function putarUlang(konfig: KonfigSim, rekaman: readonly Masukan[], maksTick = 60 * 60 * 10): StatusSim {
  const sim = new Simulasi(konfig);
  const urut = [...rekaman].sort((a, b) => a.tick - b.tick);
  let i = 0;
  while (!sim.status.selesai && sim.status.tick < maksTick) {
    while (i < urut.length && urut[i].tick <= sim.status.tick) sim.masukan(urut[i++]);
    sim.langkah();
  }
  return sim.status;
}

/** Sidik jari status buat membandingkan dua jalannya simulasi. */
export function sidik(s: StatusSim): string {
  const r = (v: number) => v.toFixed(6);
  const hadir = s.murid.map((m) => (m.hadir ? 1 : 0)).join('');
  return [s.tick, r(s.nilai), r(s.curiga), r(s.panik), s.combo, r(s.dosen.x), r(s.dosen.y), hadir, s.skill.map((k) => k.dipakai).join(','), s.selesai].join('|');
}
