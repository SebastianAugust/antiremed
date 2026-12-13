/**
 * Perilaku 5 dosen (GDD §5). Semua deterministik (RNG ber-seed dari simulasi).
 *
 * Pola umum: duduk (santai → tanda → ngelirik) → tanda mau jalan → jalan/berhenti → balik duduk.
 * Kekhasan:
 * - Pak R    : duduk terus, santai = main HP. Tanda: HP ditaruh.
 * - Bu Dwi   : kebanyakan duduk; sesekali turun lorong tengah kiri, naik lorong tengah kanan; nengok lebar.
 * - Bu Helen : keliling tetap, lama berdiri di belakang; KADANG berhenti main HP (sorot mati = celah aman).
 * - Bu Anit  : keliling terus dengan rute acak lewat lorong, berhenti di samping murid & ngeliat; bisa nyiduk.
 * - Pak Akmal: duduk sambil menyapu pandang pelan; lalu keliling semua lorong, tiap berhenti ngeliat 2 meja; sering nyiduk.
 * Skill pemain bisa "menyela" dosen (noleh ke pulpen, sibuk ditanya, ke pintu).
 */
import type { Dosen } from '../config/dosen.ts';
import { MEJA_DOSEN } from '../config/dosen.ts';
import { ANGKA } from './angka.ts';
import { BARIS_Y, KURSI_DY } from './denah.ts';
import type { Sorot, Titik } from './geometri.ts';
import type { Rng } from './rng.ts';

export type ModeDosen =
  | 'duduk' | 'mauJalan' | 'jalan' | 'berhenti' | 'mainHp' | 'nyiduk'
  // disela skill pemain:
  | 'noleh' | 'sibuk' | 'kePintu';
export type FaseLirik = 'santai' | 'tanda' | 'lirik';

export interface StatusDosen {
  id: Dosen['id'];
  x: number;
  y: number;
  /** Arah hadap badan (radian, denah). π/2 = menghadap belakang kelas (ke kamera). */
  hadap: number;
  mode: ModeDosen;
  fase: FaseLirik;
  /** Detik tersisa di mode/fase sekarang. */
  sisa: number;
  /** Detik sejak masuk mode/fase sekarang. */
  lewat: number;
  /** Arah sapuan lirikan berikutnya: 1 kiri→kanan, −1 kanan→kiri. */
  arahSapu: number;
  /** Jarak tempuh total, buat animasi langkah. */
  tempuh: number;
  /** Id kursi murid yang lagi diliatin/diciduk (−1 = tidak ada). */
  target: number;
  sorot: Sorot;
}

export type PeristiwaDosen =
  | { jenis: 'tanda'; macam: 'lirik' | 'jalan' }
  | { jenis: 'mulaiLirik' }
  | { jenis: 'selesaiLirik' }
  | { jenis: 'mulaiJalan' }
  | { jenis: 'berhenti'; samping: number }
  | { jenis: 'mainHp' }
  | { jenis: 'duduk' }
  | { jenis: 'ciduk'; id: number }
  | { jenis: 'selaSelesai' };

/** Info kelas yang dibutuhkan dosen dari simulasi (supaya file ini tidak bergantung ke sim.ts). */
export interface InfoKelas {
  /** Kursi yang masih ada orangnya: id, posisi, pemain? */
  murid: readonly { id: number; x: number; y: number; hadir: boolean; pemain: boolean }[];
  pemain: Titik;
}

/** Lorong (x) dan koridor depan/belakang (y) di denah. */
export const LORONG_X = [11, 84, 156, 229] as const;
export const KORIDOR_DEPAN = 50;
export const KORIDOR_BELAKANG = 186;
const BARIS_KURSI = BARIS_Y.map((y) => y + KURSI_DY);

interface Sela {
  mode: 'noleh' | 'sibuk' | 'kePintu';
  sisa: number;
  arah: number;
}

export class PengendaliDosen {
  readonly s: StatusDosen;
  private readonly d: Dosen;
  private readonly rng: Rng;
  private waktuDuduk = 0;
  /** Titik-titik jalan yang sedang ditempuh (Anit: rute acak; lainnya: rute config). */
  private jalur: { x: number; y: number; jeda: number }[] = [];
  private iJalur = 0;
  private sela: Sela | null = null;
  /** Keadaan sebelum disela, dipulihkan setelah sela selesai. */
  private simpanan: { mode: ModeDosen; sisa: number; lewat: number } | null = null;

  constructor(d: Dosen, rng: Rng) {
    this.d = d;
    this.rng = rng;
    this.s = {
      id: d.id, x: MEJA_DOSEN.x, y: MEJA_DOSEN.y, hadap: Math.PI / 2,
      mode: 'duduk', fase: 'santai',
      sisa: rng.range(d.lirik.jeda[0], d.lirik.jeda[1]), lewat: 0,
      arahSapu: rng.next() < 0.5 ? 1 : -1, tempuh: 0, target: -1,
      sorot: { aktif: false, x: MEJA_DOSEN.x, y: MEJA_DOSEN.y, arah: Math.PI / 2, setengahSudut: 0, jarak: 0 },
    };
  }

  private get lamaDuduk() {
    return this.d.rute.length || this.d.id === 'anit' ? (this.d.rute[0]?.jeda ?? 1.5) : Infinity;
  }

  /** Skill pemain menyela dosen. */
  sela_(mode: Sela['mode'], lama: number, kearah: Titik | null) {
    const s = this.s;
    if (!this.sela) this.simpanan = { mode: s.mode, sisa: s.sisa, lewat: s.lewat };
    const arah = kearah ? Math.atan2(kearah.y - s.y, kearah.x - s.x) : s.hadap;
    this.sela = { mode, sisa: lama, arah };
    s.mode = mode;
    s.lewat = 0;
    s.sisa = lama;
  }

  langkah(dt: number, waktu: number, kelas: InfoKelas, keluar: PeristiwaDosen[]) {
    const s = this.s;
    s.lewat += dt;

    if (this.sela) {
      this.sela.sisa -= dt;
      s.sisa = this.sela.sisa;
      if (this.sela.sisa <= 0) {
        const p = this.simpanan!;
        s.mode = p.mode;
        s.sisa = p.sisa;
        s.lewat = p.lewat;
        this.sela = null;
        this.simpanan = null;
        keluar.push({ jenis: 'selaSelesai' });
      }
      this.aturSorot(waktu, kelas);
      return;
    }

    s.sisa -= dt;
    switch (s.mode) {
      case 'duduk': {
        this.waktuDuduk += dt;
        if (this.d.id !== 'akmal' && s.sisa <= 0) this.gantiFaseLirik(keluar);
        if (s.fase === 'santai' && this.waktuDuduk >= this.lamaDuduk) {
          s.mode = 'mauJalan';
          s.sisa = this.d.lirik.tanda;
          s.lewat = 0;
          keluar.push({ jenis: 'tanda', macam: 'jalan' });
        }
        break;
      }
      case 'mauJalan':
        if (s.sisa <= 0) {
          this.mulaiJalur();
          s.mode = 'jalan';
          s.lewat = 0;
          keluar.push({ jenis: 'mulaiJalan' });
        }
        break;
      case 'jalan':
        this.majuJalan(dt, kelas, keluar);
        break;
      case 'berhenti':
        if (s.sisa <= 0) this.lanjutJalan(kelas, keluar);
        break;
      case 'mainHp':
        if (s.sisa <= 0) {
          s.mode = 'jalan';
          s.lewat = 0;
          keluar.push({ jenis: 'mulaiJalan' });
        }
        break;
      case 'nyiduk':
        if (s.sisa <= 0) {
          s.target = -1;
          this.lanjutJalan(kelas, keluar);
        }
        break;
      default:
        break;
    }
    this.aturSorot(waktu, kelas);
  }

  // ------------------------------------------------------------------ jalan
  private mulaiJalur() {
    if (this.d.id === 'anit') {
      this.jalur = this.jalurKe({ x: 156, y: KORIDOR_DEPAN, jeda: 0 });
    } else {
      this.jalur = this.d.rute.slice(1);
    }
    this.iJalur = 0;
  }

  /** Jalur lewat lorong/koridor dari posisi sekarang ke titik t (tidak menembus meja). */
  private jalurKe(t: { x: number; y: number; jeda: number }) {
    const s = this.s;
    const out: { x: number; y: number; jeda: number }[] = [];
    const diLorong = (x: number) => LORONG_X.some((l) => Math.abs(l - x) < 0.5);
    if (diLorong(s.x) && Math.abs(s.x - t.x) < 0.5) return [t];
    // pilih koridor terdekat (depan/belakang) buat pindah lorong
    const c = Math.abs(s.y - KORIDOR_DEPAN) + Math.abs(t.y - KORIDOR_DEPAN) <= Math.abs(s.y - KORIDOR_BELAKANG) + Math.abs(t.y - KORIDOR_BELAKANG)
      ? KORIDOR_DEPAN : KORIDOR_BELAKANG;
    out.push({ x: s.x, y: c, jeda: 0 }, { x: t.x, y: c, jeda: 0 }, t);
    return out;
  }

  /** Bu Anit: titik berhenti acak di samping murid. */
  private titikAcakAnit() {
    const r = this.rng;
    let x: number;
    let y: number;
    do {
      x = LORONG_X[r.int(0, LORONG_X.length - 1)];
      y = BARIS_KURSI[r.int(0, BARIS_KURSI.length - 1)];
    } while (Math.abs(x - this.s.x) < 0.5 && Math.abs(y - this.s.y) < 0.5);
    return { x, y, jeda: r.range(2, 3.2) };
  }

  private majuJalan(dt: number, kelas: InfoKelas, keluar: PeristiwaDosen[]) {
    const s = this.s;
    const t = this.jalur[this.iJalur];
    const dx = t.x - s.x;
    const dy = t.y - s.y;
    const L = Math.hypot(dx, dy);
    const maju = this.d.kecepatan * dt;
    if (L > 1e-6) s.hadap = Math.atan2(dy, dx);
    if (L > maju) {
      s.x += (dx / L) * maju;
      s.y += (dy / L) * maju;
      s.tempuh += maju;
      return;
    }
    s.x = t.x;
    s.y = t.y;
    s.tempuh += L;
    const terakhir = this.iJalur >= this.jalur.length - 1;
    // balik ke meja → duduk lagi
    if (terakhir && this.d.id !== 'anit' && Math.abs(t.x - MEJA_DOSEN.x) < 0.5 && Math.abs(t.y - MEJA_DOSEN.y) < 0.5) {
      s.mode = 'duduk';
      s.hadap = Math.PI / 2;
      s.fase = 'santai';
      s.sisa = this.rng.range(this.d.lirik.jeda[0], this.d.lirik.jeda[1]);
      s.lewat = 0;
      this.waktuDuduk = 0;
      keluar.push({ jenis: 'duduk' });
      return;
    }
    if (t.jeda > 0) {
      s.mode = 'berhenti';
      s.sisa = t.jeda;
      s.lewat = 0;
      s.target = this.cariSamping(kelas);
      keluar.push({ jenis: 'berhenti', samping: s.target });
      return;
    }
    // Bu Helen kadang berhenti main HP di tengah jalan
    if (this.d.id === 'helen' && this.rng.next() < ANGKA.helenPeluangHp) {
      s.mode = 'mainHp';
      s.sisa = this.rng.range(ANGKA.helenLamaHp[0], ANGKA.helenLamaHp[1]);
      s.lewat = 0;
      keluar.push({ jenis: 'mainHp' });
    }
    this.titikBerikut(kelas);
  }

  private titikBerikut(_kelas: InfoKelas) {
    this.iJalur += 1;
    if (this.iJalur < this.jalur.length) return;
    // jalur habis
    if (this.d.id === 'anit') {
      this.jalur = this.jalurKe(this.titikAcakAnit());
    } else {
      this.jalur = this.d.rute.slice(1);
    }
    this.iJalur = 0;
  }

  /** Setelah berhenti/nyiduk: mungkin nyiduk dulu, lalu lanjut jalan. */
  private lanjutJalan(kelas: InfoKelas, keluar: PeristiwaDosen[]) {
    const s = this.s;
    const peluang = this.d.id === 'anit' ? ANGKA.anitPeluangCiduk : this.d.id === 'akmal' ? ANGKA.akmalPeluangCiduk : 0;
    if (s.mode === 'berhenti' && peluang > 0 && this.d.nyiduk) {
      const calon = this.sampingSemua(kelas).filter((m) => !m.pemain);
      if (calon.length && this.rng.next() < peluang) {
        const korban = calon[this.rng.int(0, calon.length - 1)];
        s.mode = 'nyiduk';
        s.target = korban.id;
        s.sisa = ANGKA.lamaNyiduk;
        s.lewat = 0;
        keluar.push({ jenis: 'ciduk', id: korban.id });
        return;
      }
    }
    s.target = -1;
    s.mode = 'jalan';
    s.lewat = 0;
    keluar.push({ jenis: 'mulaiJalan' });
    this.titikBerikut(kelas);
  }

  /** Murid yang duduk tepat di samping posisi dosen (kiri/kanan lorong, baris yang sama). */
  private sampingSemua(kelas: InfoKelas) {
    const s = this.s;
    return kelas.murid.filter((m) => m.hadir && Math.abs(Math.abs(m.x - s.x) - 23.5) < 2 && Math.abs(m.y - s.y) < 12);
  }

  private cariSamping(kelas: InfoKelas) {
    const c = this.sampingSemua(kelas);
    if (!c.length) return -1;
    return c[this.rng.int(0, c.length - 1)].id;
  }

  // ------------------------------------------------------------------ lirik (duduk)
  private gantiFaseLirik(keluar: PeristiwaDosen[]) {
    const s = this.s;
    const L = this.d.lirik;
    s.lewat = 0;
    if (s.fase === 'santai') {
      s.fase = 'tanda';
      s.sisa = L.tanda;
      keluar.push({ jenis: 'tanda', macam: 'lirik' });
    } else if (s.fase === 'tanda') {
      s.fase = 'lirik';
      s.sisa = L.lama;
      keluar.push({ jenis: 'mulaiLirik' });
    } else {
      s.fase = 'santai';
      s.sisa = this.rng.range(L.jeda[0], L.jeda[1]);
      s.arahSapu = this.rng.next() < 0.5 ? 1 : -1;
      keluar.push({ jenis: 'selesaiLirik' });
    }
  }

  // ------------------------------------------------------------------ sorot
  private aturSorot(waktu: number, kelas: InfoKelas) {
    const s = this.s;
    const o = s.sorot;
    o.x = s.x;
    o.y = s.y;
    o.aktif = false;
    switch (s.mode) {
      case 'duduk': {
        o.arah = Math.PI / 2;
        if (this.d.id === 'akmal') {
          // menyapu pelan terus-menerus
          const A = ANGKA.sorotAkmalDuduk;
          o.aktif = true;
          o.arah = Math.PI / 2 + A.sapuan * Math.sin((2 * Math.PI * this.waktuDuduk) / A.periode);
          o.setengahSudut = A.setengahSudut;
          o.jarak = A.jarak;
        } else if (s.fase === 'lirik') {
          const A = ANGKA.sorotLirik;
          const u = Math.min(1, s.lewat / this.d.lirik.lama);
          o.aktif = true;
          o.arah = Math.PI / 2 + s.arahSapu * A.sapuan * Math.cos(Math.PI * u);
          o.setengahSudut = A.setengahSudut;
          o.jarak = A.jarak;
        }
        break;
      }
      case 'jalan': {
        const A = ANGKA.sorotJalan;
        o.aktif = true;
        o.arah = s.hadap + this.d.nengok * Math.sin((2 * Math.PI * waktu) / ANGKA.periodeNengok);
        o.setengahSudut = A.setengahSudut;
        o.jarak = A.jarak;
        break;
      }
      case 'berhenti': {
        o.aktif = true;
        const t = s.target >= 0 ? kelas.murid[s.target] : null;
        if (this.d.id === 'anit' && t) {
          // berdiri di samping murid, ngeliat kertasnya
          const A = ANGKA.sorotAnitLihat;
          o.arah = Math.atan2(t.y - 6 - s.y, t.x - s.x);
          o.setengahSudut = A.setengahSudut;
          o.jarak = A.jarak;
        } else {
          const A = this.d.id === 'akmal' ? ANGKA.sorotAkmalBerhenti : ANGKA.sorotBerhenti;
          o.arah = s.hadap + A.sapuan * Math.sin((2 * Math.PI * s.lewat) / A.periode);
          o.setengahSudut = A.setengahSudut;
          o.jarak = A.jarak;
        }
        break;
      }
      case 'nyiduk': {
        const t = kelas.murid[s.target];
        if (t) o.arah = Math.atan2(t.y - s.y, t.x - s.x);
        break;
      }
      case 'noleh': {
        // noleh ke arah pulpen jatuh: sorot aktif tapi ke arah lain
        const A = ANGKA.sorotJalan;
        o.aktif = true;
        o.arah = this.sela!.arah;
        o.setengahSudut = A.setengahSudut;
        o.jarak = A.jarak;
        break;
      }
      case 'sibuk':
      case 'kePintu':
        o.arah = this.sela!.arah;
        break;
      default:
        o.arah = s.hadap;
    }
  }
}
