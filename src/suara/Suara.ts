/**
 * Suara (GDD §10, mockup 17) — semua disintesis Web Audio, tanpa file aset.
 * - Tanda dosen (wajib jelas): HP ditaruh (Pak R), kursi digeser + batuk (Bu Dwi), notif HP + hak sepatu (Bu Helen),
 *   langkah berhenti (Bu Anit), map ditutup (Pak Akmal).
 * - Efek: kertas kresek, pulpen nulis, "tring" naik nada per combo, stempel DUK!, bel kampus, klik pulpen.
 * - Musik 3 lapis ikut curiga: tenang (0–40) → + detak jam (40–80) → + biola cepat (80+). Menu: gitar santai.
 *   Ketahuan: musik mati.
 * Volume musik/efek dari Pengaturan. `?bisu=1` = matikan semua suara.
 */
import { pengaturan } from '../simpan';

type Gelombang = OscillatorType;
type JenisMusik = 'menu' | 'kelas';

const BPM_KELAS = 96;
const BPM_MENU = 84;

/** Nada (Hz) dari nomor MIDI. */
const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

class MesinSuara {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private efekG: GainNode | null = null;
  private musikG: GainNode | null = null;
  private lapis: GainNode[] = [];
  private dengung: { src: AudioBufferSourceNode; g: GainNode } | null = null;
  private bisingCache: AudioBuffer | null = null;
  readonly bisu = typeof location !== 'undefined' && new URLSearchParams(location.search).get('bisu') === '1';

  private musikJenis: JenisMusik | null = null;
  private jadwal: number | null = null;
  private ketukBerikut = 0;
  private ketukKe = 0;
  private target = [1, 0, 0];
  private dijeda = false;

  /** Panggil dari input pengguna pertama (aturan autoplay browser). */
  bangun() {
    if (this.bisu) return;
    if (!this.ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
      this.efekG = this.ctx.createGain();
      this.efekG.connect(this.master);
      this.musikG = this.ctx.createGain();
      this.musikG.connect(this.master);
      this.lapis = [0, 1, 2].map(() => {
        const g = this.ctx!.createGain();
        g.gain.value = 0;
        g.connect(this.musikG!);
        return g;
      });
      this.aturVolume();
      if (this.musikJenis) this.mulaiJadwal();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  /** Terapkan volume dari pengaturan (dipanggil saat pengaturan berubah). */
  aturVolume() {
    if (!this.ctx || !this.efekG || !this.musikG) return;
    const p = pengaturan();
    const t = this.ctx.currentTime;
    this.efekG.gain.setTargetAtTime(p.efek * 0.9, t, 0.03);
    this.musikG.gain.setTargetAtTime(this.dijeda ? 0 : p.musik * 0.55, t, 0.05);
  }

  private get siap() {
    return !!this.ctx && !!this.efekG && this.ctx.state === 'running';
  }

  private nada(frek: number, lama: number, jenis: Gelombang = 'sine', vol = 0.5, mulai = 0, geser = 0, ke: AudioNode | null = null, waktu?: number) {
    const c = this.ctx;
    if (!c || !this.siap) return;
    const t = waktu ?? c.currentTime + mulai;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = jenis;
    o.frequency.setValueAtTime(frek, t);
    if (geser) o.frequency.exponentialRampToValueAtTime(Math.max(30, frek + geser), t + lama);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
    o.connect(g).connect(ke ?? this.efekG!);
    o.start(t);
    o.stop(t + lama + 0.02);
  }

  private bising(): AudioBuffer | null {
    const c = this.ctx;
    if (!c) return null;
    if (this.bisingCache) return this.bisingCache;
    const n = c.sampleRate * 2;
    const buf = c.createBuffer(1, n, c.sampleRate);
    const data = buf.getChannelData(0);
    let x = 1;
    for (let i = 0; i < n; i++) {
      x = (x * 16807) % 2147483647; // acak sederhana (bukan bagian sim)
      data[i] = (x / 2147483647) * 2 - 1;
    }
    this.bisingCache = buf;
    return buf;
  }

  private desis(lama: number, vol = 0.3, mulai = 0, frek = 2500, q = 1, ke: AudioNode | null = null, waktu?: number) {
    const c = this.ctx;
    const b = this.bising();
    if (!c || !b || !this.siap) return;
    const t = waktu ?? c.currentTime + mulai;
    const src = c.createBufferSource();
    src.buffer = b;
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = frek;
    f.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
    src.connect(f).connect(g).connect(ke ?? this.efekG!);
    src.start(t, Math.random() * 1.5, lama + 0.05);
  }

  // ------------------------------------------------------------------ tanda dosen
  /** Tanda dosen mau ngelirik/jalan, beda tiap dosen. vol < 1 = ketutup AC/hujan. */
  tanda(id: string, macam: 'lirik' | 'jalan', vol = 1) {
    const v = vol;
    switch (id) {
      case 'r': // HP ditaruh di meja: "tok" kayu + klik kecil
        this.nada(180, 0.09, 'triangle', 0.5 * v, 0, -60);
        this.desis(0.05, 0.35 * v, 0, 1400, 2);
        this.nada(2200, 0.03, 'square', 0.08 * v, 0.08);
        break;
      case 'dwi': // kursi digeser (krieet) + batuk kecil
        if (macam === 'jalan') {
          this.nada(260, 0.35, 'sawtooth', 0.12 * v, 0, 90);
          this.desis(0.3, 0.12 * v, 0, 900, 4);
        }
        this.batuk(macam === 'jalan' ? 0.35 : 0, v);
        if (macam === 'jalan') this.batuk(0.6, v * 0.8);
        break;
      case 'helen': // notif HP "ting-ting"
        this.nada(1568, 0.12, 'sine', 0.35 * v);
        this.nada(2093, 0.22, 'sine', 0.3 * v, 0.1);
        break;
      case 'anit':
        this.nada(880, 0.08, 'triangle', 0.25 * v);
        this.desis(0.06, 0.3 * v, 0.06, 2600, 2);
        break;
      case 'akmal': // map ditutup: "plak" tebal
        this.desis(0.12, 0.55 * v, 0, 700, 0.7);
        this.nada(120, 0.12, 'sine', 0.45 * v, 0, -40);
        break;
      default:
        this.nada(660, 0.12, 'triangle', 0.4 * v);
        this.nada(880, 0.16, 'triangle', 0.35 * v, 0.1);
    }
  }

  private batuk(mulai: number, v: number) {
    this.desis(0.12, 0.45 * v, mulai, 650, 1.4);
    this.nada(190, 0.1, 'sawtooth', 0.12 * v, mulai, -50);
    this.desis(0.1, 0.35 * v, mulai + 0.16, 600, 1.4);
  }

  /** Bu Anit: bunyi langkah berhenti (2 langkah terakhir lalu sunyi). */
  langkahBerhenti() {
    this.hak(true);
    this.nada(1500, 0.05, 'square', 0.1, 0.18);
    this.desis(0.04, 0.2, 0.18, 3200);
  }
  /** Bu Helen mulai main HP: notif. */
  notifHp() {
    this.nada(1319, 0.1, 'sine', 0.3);
    this.nada(1760, 0.18, 'sine', 0.26, 0.09);
  }
  /** Langkah kaki biasa (dosen di depan). */
  langkah() {
    this.desis(0.05, 0.14, 0, 900);
  }
  /** Bunyi hak sepatu "tak" (dosen di belakang kamu — tidak kelihatan). */
  hak(kanan: boolean) {
    this.nada(kanan ? 1900 : 1700, 0.04, 'square', 0.12);
    this.desis(0.03, 0.22, 0, 3200, 2);
  }

  // ------------------------------------------------------------------ efek game
  kertas() {
    this.desis(0.16, 0.16, 0, 4200, 0.8);
    this.desis(0.1, 0.12, 0.1, 2800, 0.8);
  }
  /** Pulpen nulis cepat (pura-pura nulis saat lepas tombol). */
  nulis() {
    for (let i = 0; i < 3; i++) this.desis(0.05, 0.09, i * 0.06, 5200 - i * 400, 3);
  }
  ciduk() {
    this.nada(220, 0.25, 'sawtooth', 0.22, 0, -80);
    this.nada(165, 0.35, 'sawtooth', 0.2, 0.2, -60);
  }
  /** "tring" naik nada per combo. */
  combo(level: number) {
    const dasar = hz(76 + level * 2);
    this.nada(dasar, 0.18, 'sine', 0.3);
    this.nada(dasar * 1.5, 0.25, 'sine', 0.22, 0.06);
    this.nada(dasar * 2, 0.3, 'triangle', 0.1, 0.12);
  }
  comboPutus() {
    this.nada(300, 0.2, 'triangle', 0.3, 0, -140);
  }
  sorotLewat() {
    this.desis(0.25, 0.1, 0, 600);
  }
  blank() {
    this.nada(120, 0.6, 'sine', 0.4, 0, -40);
    this.nada(2400, 0.8, 'sine', 0.05);
  }
  skill(id = '') {
    if (id === 'pulpen') {
      this.nada(2600, 0.05, 'triangle', 0.25);
      this.nada(2100, 0.05, 'triangle', 0.2, 0.12);
      this.nada(2900, 0.04, 'triangle', 0.15, 0.2);
      return;
    }
    if (id === 'napas') {
      this.desis(0.9, 0.12, 0, 500, 0.5);
      return;
    }
    if (id === 'chat') {
      this.notifHp();
      return;
    }
    this.nada(740, 0.07, 'sine', 0.35);
    this.nada(990, 0.1, 'sine', 0.3, 0.06);
  }
  /** Klik pulpen (tombol menu). */
  klik() {
    this.bangun();
    this.nada(2400, 0.025, 'square', 0.08);
    this.nada(1600, 0.03, 'square', 0.06, 0.035);
  }
  tolak() {
    this.nada(180, 0.12, 'square', 0.16);
  }
  kring() {
    for (let i = 0; i < 8; i++) this.nada(i % 2 ? 1320 : 1480, 0.07, 'square', 0.12, i * 0.09);
  }
  /** Hitung mundur 3-2-1 setelah jeda. */
  detak(n: number) {
    this.nada(n === 1 ? 990 : 660, 0.09, 'triangle', 0.3);
  }
  /** Stempel KETAHUAN! jatuh: DUK! lalu sisa dengung. */
  ketahuan() {
    this.nada(90, 0.35, 'sine', 0.8, 0, -40);
    this.desis(0.18, 0.6, 0, 300, 0.6);
    this.nada(1760, 1.4, 'sine', 0.04, 0.1);
  }
  /** Bel kampus: waktu habis. */
  bel() {
    [784, 659, 523, 392].forEach((f, i) => {
      this.nada(f, 0.7, 'sine', 0.22, i * 0.32);
      this.nada(f * 2.01, 0.4, 'sine', 0.05, i * 0.32);
    });
  }
  lulus() {
    [523, 659, 784, 1046].forEach((f, i) => this.nada(f, 0.18, 'triangle', 0.3, i * 0.11));
  }
  remed() {
    [392, 349, 311, 262].forEach((f, i) => this.nada(f, 0.22, 'triangle', 0.28, i * 0.16));
  }
  lampuMati() {
    this.nada(120, 0.3, 'sawtooth', 0.2, 0, -60);
    this.desis(0.4, 0.1, 0.05, 400);
  }

  /** Bunyi latar terus-menerus (AC / hujan). null = berhenti. */
  mulaiDengung(jenis: 'ac' | 'hujan' | null) {
    const c = this.ctx;
    if (this.dengung) {
      const d = this.dengung;
      d.g.gain.setTargetAtTime(0, c?.currentTime ?? 0, 0.2);
      setTimeout(() => {
        try {
          d.src.stop();
        } catch {
          /* sudah berhenti */
        }
      }, 800);
      this.dengung = null;
    }
    if (!jenis || !c || !this.siap) return;
    const b = this.bising();
    if (!b) return;
    const src = c.createBufferSource();
    src.buffer = b;
    src.loop = true;
    const f = c.createBiquadFilter();
    f.type = jenis === 'ac' ? 'lowpass' : 'bandpass';
    f.frequency.value = jenis === 'ac' ? 380 : 1800;
    f.Q.value = jenis === 'ac' ? 0.7 : 0.4;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.setTargetAtTime(jenis === 'ac' ? 0.5 : 0.22, c.currentTime, 0.4);
    src.connect(f).connect(g).connect(this.efekG!);
    src.start();
    this.dengung = { src, g };
  }

  // ------------------------------------------------------------------ musik
  /** Musik latar. null = berhenti (mis. ketahuan: musik langsung mati). */
  musik(jenis: JenisMusik | null) {
    if (jenis === this.musikJenis) return;
    this.musikJenis = jenis;
    this.ketukKe = 0;
    if (!jenis) {
      if (this.jadwal !== null) clearInterval(this.jadwal);
      this.jadwal = null;
      if (this.ctx) for (const l of this.lapis) l.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      return;
    }
    this.target = [1, 0, 0];
    this.mulaiJadwal();
  }

  /** Lapisan musik ikut curiga (0..100). */
  tegang(curiga: number) {
    this.target = [1, curiga >= 40 ? 1 : 0, curiga >= 80 ? 1 : 0];
  }

  /** Jeda: musik dikecilkan. */
  jeda(v: boolean) {
    this.dijeda = v;
    this.aturVolume();
  }

  private mulaiJadwal() {
    if (!this.ctx || this.jadwal !== null || !this.musikJenis) return;
    this.ketukBerikut = this.ctx.currentTime + 0.1;
    this.jadwal = window.setInterval(() => this.jadwalkan(), 60);
  }

  /** Penjadwal "lookahead": isi not 0,25 dtk ke depan. Satu ketukan = seperdelapan (1/8). */
  private jadwalkan() {
    const c = this.ctx;
    if (!c || !this.musikJenis || c.state !== 'running') return;
    const kelas = this.musikJenis === 'kelas';
    const dur8 = 60 / (kelas ? BPM_KELAS : BPM_MENU) / 2;
    for (let i = 0; i < 3; i++) {
      const v = kelas ? this.target[i] : i === 0 ? 1 : 0;
      this.lapis[i].gain.setTargetAtTime(v, c.currentTime, 0.6);
    }
    if (this.ketukBerikut < c.currentTime) this.ketukBerikut = c.currentTime + 0.05;
    while (this.ketukBerikut < c.currentTime + 0.25) {
      if (kelas) this.ketukKelas(this.ketukKe, this.ketukBerikut, dur8);
      else this.ketukMenu(this.ketukKe, this.ketukBerikut, dur8);
      this.ketukKe++;
      this.ketukBerikut += dur8;
    }
  }

  /** Kelas: lapis 1 = ketukan pensil + piano pelan; 2 = detak jam; 3 = biola cepat. */
  private ketukKelas(k: number, t: number, d: number) {
    const [l1, l2, l3] = this.lapis;
    const bar = Math.floor(k / 8) % 4;
    const pos = k % 8;
    // akor: Am - F - C - G (nada MIDI)
    const akor = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]][bar];
    if (pos % 2 === 0) this.desis(0.03, pos === 0 ? 0.18 : 0.1, 0, 3000, 3, l1, t);
    if (pos === 0 || pos === 3 || pos === 6) {
      const n = akor[[0, 3, 6].indexOf(pos)] + 12;
      this.nada(hz(n), d * 3, 'sine', 0.12, 0, 0, l1, t);
      this.nada(hz(n) * 2, d * 1.5, 'sine', 0.02, 0, 0, l1, t);
    }
    if (pos === 0) this.nada(hz(akor[0] - 12), d * 7, 'triangle', 0.08, 0, 0, l1, t);
    // detak jam dinding: tik-tok tiap ketukan
    if (pos % 2 === 0) this.nada(pos % 4 === 0 ? 2100 : 1700, 0.03, 'square', 0.06, 0, 0, l2, t);
    // biola cepat: 1/16 bolak-balik
    for (let j = 0; j < 2; j++) {
      const n = akor[(pos + j) % 3] + 24;
      this.nada(hz(n), d * 0.45, 'sawtooth', 0.035, 0, 0, l3, t + (j * d) / 2);
    }
  }

  /** Menu: gitar akustik santai (petikan arpeggio). */
  private ketukMenu(k: number, t: number, d: number) {
    const l1 = this.lapis[0];
    const bar = Math.floor(k / 8) % 4;
    const pos = k % 8;
    const akor = [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]][bar];
    const pola = [0, 2, 1, 3, 2, 1, 3, 2];
    const f = hz(akor[pola[pos]]);
    this.nada(f, d * 2.4, 'triangle', pos === 0 ? 0.16 : 0.1, 0, 0, l1, t);
    this.nada(f * 2, d * 0.8, 'sine', 0.03, 0, 0, l1, t);
    if (pos === 0) this.desis(0.04, 0.05, 0, 5000, 2, l1, t);
  }
}

export const suara = new MesinSuara();
