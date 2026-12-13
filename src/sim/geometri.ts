/** Geometri 2D murni (tanpa Phaser) buat sorot pandang dosen. */
export interface Titik {
  x: number;
  y: number;
}

/** Sorot pandang dosen = segitiga dari mata ke dua ujung jauh. */
export interface Sorot {
  aktif: boolean;
  x: number; // puncak (posisi dosen)
  y: number;
  arah: number; // radian, 0 = ke kanan, π/2 = ke belakang kelas
  setengahSudut: number;
  jarak: number;
}

/** Tiga titik segitiga sorot: [puncak, ujung kiri, ujung kanan]. */
export function segitigaSorot(s: Sorot): [Titik, Titik, Titik] {
  const a1 = s.arah - s.setengahSudut;
  const a2 = s.arah + s.setengahSudut;
  // jarak diukur sepanjang sumbu tengah, jadi sisi miringnya sedikit lebih panjang
  const r = s.jarak / Math.cos(s.setengahSudut);
  return [
    { x: s.x, y: s.y },
    { x: s.x + Math.cos(a1) * r, y: s.y + Math.sin(a1) * r },
    { x: s.x + Math.cos(a2) * r, y: s.y + Math.sin(a2) * r },
  ];
}

function silang(o: Titik, a: Titik, b: Titik) {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

export function dalamSegitiga(p: Titik, [a, b, c]: [Titik, Titik, Titik]) {
  const d1 = silang(a, b, p);
  const d2 = silang(b, c, p);
  const d3 = silang(c, a, p);
  const adaNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const adaPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(adaNeg && adaPos);
}

function jarakKeRuas(p: Titik, a: Titik, b: Titik) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const L2 = dx * dx + dy * dy;
  let t = L2 ? ((p.x - a.x) * dx + (p.y - a.y) * dy) / L2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t));
}

/** Jarak titik ke segitiga (0 kalau di dalam). */
export function jarakKeSegitiga(p: Titik, tri: [Titik, Titik, Titik]) {
  if (dalamSegitiga(p, tri)) return 0;
  const [a, b, c] = tri;
  return Math.min(jarakKeRuas(p, a, b), jarakKeRuas(p, b, c), jarakKeRuas(p, c, a));
}

export function jarak(a: Titik, b: Titik) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
