// @ts-nocheck
// src/config/nama.ts
/**
* Nama panggilan, kode kelas, kode pemulihan: aturan yang SAMA di klien & server (Edge Function).
* Murni: tanpa DOM/localStorage.
*/
/** Huruf kode (tanpa I, O, 0, 1 biar tidak ketuker). */
const HURUF_KODE = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const KASAR = [
	"anjing",
	"anjg",
	"anjir",
	"bangsat",
	"bngst",
	"babi",
	"kontol",
	"kntl",
	"memek",
	"mmk",
	"ngentot",
	"ngntt",
	"entot",
	"jancok",
	"jancuk",
	"cok",
	"tolol",
	"goblok",
	"gblk",
	"bego",
	"idiot",
	"tai",
	"taik",
	"asu",
	"pepek",
	"pantek",
	"lonte",
	"perek",
	"bajingan",
	"keparat",
	"setan",
	"fuck",
	"shit",
	"bitch",
	"dick",
	"pussy",
	"nigga",
	"nigger",
	"sex",
	"porn",
	"bokep",
	"jembut",
	"titit",
	"peler"
];
/** Rapikan nama: huruf kecil/angka/garis bawah/titik, 3–16 karakter. null = tidak boleh. */
function rapikanNama(nama) {
	const n = nama.trim().toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_.]/g, "").slice(0, 16);
	if (n.length < 3) return null;
	const polos = n.replace(/4/g, "a").replace(/1/g, "i").replace(/0/g, "o").replace(/3/g, "e").replace(/[_.0-9]/g, "");
	if (KASAR.some((k) => k.length <= 3 ? polos === k || n.split(/[_.]/).includes(k) : polos.includes(k))) return null;
	return n;
}
/** Kode kelas: huruf besar/angka/strip, maks 10 (mis. TI-B). '' = tidak ikut kelas. */
function rapikanKelas(kelas) {
	return kelas.trim().toUpperCase().replace(/\s+/g, "-").replace(/[^A-Z0-9-]/g, "").slice(0, 10);
}
// src/config/skill.ts
const SKILL = [
	{
		id: "pulpen",
		tombol: "Q",
		nama: "Jatuhin pulpen",
		label: "pulpen",
		ket: "dosen noleh",
		efek: "Dosen noleh ke arah pulpen, 4 detik aman.",
		cooldown: 20,
		buka: 1
	},
	{
		id: "polos",
		tombol: "W",
		nama: "Muka polos",
		label: "muka polos",
		ket: "curiga −40",
		efek: "Curiga −40.",
		cooldown: 25,
		buka: 1
	},
	{
		id: "toilet",
		tombol: "E",
		nama: "Izin toilet",
		label: "toilet",
		ket: "waktu berhenti",
		efek: "Waktu berhenti, buka contekan sendiri.",
		cooldown: "sekali",
		buka: 2
	},
	{
		id: "kode",
		tombol: "A",
		nama: "Kode temen",
		label: "kode",
		ket: "nilai ×2",
		efek: "Nilai ×2 selama 5 detik.",
		cooldown: 30,
		buka: 2
	},
	{
		id: "nanya",
		tombol: "S",
		nama: "Suruh temen nanya",
		label: "nanya",
		ket: "dosen sibuk 6 dtk",
		efek: "Dosen sibuk 6 detik.",
		cooldown: 35,
		buka: 3
	},
	{
		id: "chat",
		tombol: "D",
		nama: "Chat grup",
		label: "chat grup",
		ket: "bocoran",
		efek: "3 jawaban bocoran masuk, curiga +15.",
		cooldown: 45,
		buka: 4
	},
	{
		id: "buang",
		tombol: "Z",
		nama: "Buang barang bukti",
		label: "buang bukti",
		ket: "curiga beku",
		efek: "Curiga beku 5 detik; ketahuan pun aman sekali.",
		cooldown: 40,
		buka: 3
	},
	{
		id: "napas",
		tombol: "X",
		nama: "Tarik napas",
		label: "tarik napas",
		ket: "panik −40",
		efek: "Panik −40.",
		cooldown: 30,
		buka: 4
	},
	{
		id: "alarm",
		tombol: "C",
		nama: "Alarm HP palsu",
		label: "alarm HP",
		ket: "dosen ke pintu",
		efek: "Sekelas heboh, dosen ke pintu 3 detik.",
		cooldown: "sekali",
		buka: 5
	}
];
/** Bawaan sementara sampai layar pilih skill ada (Tahap 2): sama dengan mockup 01. */
const SKILL_BAWAAN = [
	"pulpen",
	"polos",
	"toilet",
	"kode",
	"nanya",
	"chat"
];
// src/config/dosen.ts
const MEJA_DOSEN = {
	x: 120,
	y: 44
};
const MEJA = MEJA_DOSEN;
const DOSEN = [
	{
		id: "r",
		nama: "Pak R",
		level: 1,
		ujian: "Kuis Kewirausahaan",
		papan: [
			"Business Model Canvas",
			"9 blok bisnis",
			"value proposition, customer",
			"segment, channels, revenue..."
		],
		panikAwal: 0,
		nyiduk: false,
		tanda: "HP diturunin + kacamata didorong naik, 1,5 detik kemudian ngelirik",
		tandaSingkat: "HP turun = mau ngelirik",
		balon: {
			lirik: "*HP ditaruh*",
			jalan: ""
		},
		kecepatan: 22,
		nengok: .3,
		lirik: {
			jeda: [8, 12],
			tanda: 1.5,
			lama: 2
		},
		rute: []
	},
	{
		id: "dwi",
		nama: "Bu Dwi",
		level: 2,
		ujian: "UTS Kalkulus",
		papan: [
			"Bab 4 · Persamaan Kuadrat",
			"ax² + bx + c = 0",
			"x = (−b ± √(b² − 4ac)) / 2a",
			"contoh: x² − 5x + 6 = 0 → x = 2 atau 3"
		],
		panikAwal: 5,
		nyiduk: false,
		tanda: "kursi digeser + batuk kecil = mau jalan",
		tandaSingkat: "batuk = mau jalan",
		balon: {
			lirik: "hmm...",
			jalan: "uhuk... uhuk!"
		},
		kecepatan: 20,
		nengok: .65,
		lirik: {
			jeda: [6, 10],
			tanda: 1.2,
			lama: 2
		},
		rute: [
			{
				...MEJA,
				jeda: 16
			},
			{
				x: 84,
				y: 50,
				jeda: 0
			},
			{
				x: 84,
				y: 184,
				jeda: .8
			},
			{
				x: 156,
				y: 184,
				jeda: .8
			},
			{
				x: 156,
				y: 50,
				jeda: 0
			},
			{
				...MEJA,
				jeda: 0
			}
		]
	},
	{
		id: "helen",
		nama: "Bu Helen",
		level: 3,
		ujian: "UTS Struktur Data",
		papan: [
			"Stack & Queue",
			"Stack: push, pop (LIFO)",
			"Queue: enqueue, dequeue (FIFO)",
			"contoh: undo = stack, antrian = queue"
		],
		panikAwal: 5,
		nyiduk: false,
		tanda: "layar HP nyala = diam di tempat (celah aman); hak sepatu = jalan di belakang",
		tandaSingkat: "HP nyala = aman",
		balon: {
			lirik: "*notif HP*",
			jalan: "*tok tok tok*"
		},
		kecepatan: 26,
		nengok: .4,
		lirik: {
			jeda: [7, 11],
			tanda: 1.2,
			lama: 2
		},
		rute: [
			{
				...MEJA,
				jeda: 3
			},
			{
				x: 11,
				y: 50,
				jeda: 0
			},
			{
				x: 229,
				y: 50,
				jeda: 0
			},
			{
				x: 229,
				y: 117,
				jeda: 3
			},
			{
				x: 229,
				y: 186,
				jeda: 0
			},
			{
				x: 120,
				y: 186,
				jeda: 6
			},
			{
				x: 11,
				y: 186,
				jeda: 0
			},
			{
				x: 11,
				y: 52,
				jeda: 0
			},
			{
				...MEJA,
				jeda: 0
			}
		]
	},
	{
		id: "anit",
		nama: "Bu Anit",
		level: 4,
		ujian: "UAS Aljabar Linear",
		papan: [
			"Matriks & Determinan",
			"det [a b; c d] = ad − bc",
			"A · A⁻¹ = I",
			"contoh: det [2 1; 3 4] = 8 − 3 = 5"
		],
		panikAwal: 10,
		nyiduk: true,
		tanda: "bunyi langkah berhenti = sedang berdiri di sebelah murid",
		tandaSingkat: "langkah berhenti = awas",
		balon: {
			lirik: "...",
			jalan: "*tak tuk tak tuk*"
		},
		kecepatan: 30,
		nengok: .35,
		lirik: {
			jeda: [5, 8],
			tanda: 1,
			lama: 2
		},
		rute: [
			{
				...MEJA,
				jeda: 1.5
			},
			{
				x: 156,
				y: 50,
				jeda: 0
			},
			{
				x: 156,
				y: 100,
				jeda: 2.5
			},
			{
				x: 156,
				y: 134,
				jeda: 3
			},
			{
				x: 156,
				y: 186,
				jeda: 0
			},
			{
				x: 48,
				y: 186,
				jeda: 2.5
			},
			{
				x: 11,
				y: 186,
				jeda: 0
			},
			{
				x: 11,
				y: 117,
				jeda: 0
			},
			{
				x: 84,
				y: 117,
				jeda: 2.5
			},
			{
				x: 84,
				y: 50,
				jeda: 0
			},
			{
				...MEJA,
				jeda: 0
			}
		]
	},
	{
		id: "akmal",
		nama: "Pak Akmal",
		level: 5,
		ujian: "UAS Pemrograman",
		papan: [
			"Perulangan for",
			"for (int i = 0; i < n; i++) {",
			"    total += a[i];",
			"}"
		],
		panikAwal: 30,
		nyiduk: true,
		tanda: "map ditutup = berdiri; tiap berhenti ngeliat 2 meja sekaligus",
		tandaSingkat: "map ditutup = berdiri",
		balon: {
			lirik: "*senyum*",
			jalan: "*map ditutup*"
		},
		kecepatan: 18,
		nengok: .5,
		lirik: {
			jeda: [4, 7],
			tanda: .9,
			lama: 2.5
		},
		rute: [
			{
				...MEJA,
				jeda: 8
			},
			{
				x: 11,
				y: 50,
				jeda: 0
			},
			{
				x: 11,
				y: 117,
				jeda: 1.5
			},
			{
				x: 11,
				y: 186,
				jeda: 1.5
			},
			{
				x: 84,
				y: 186,
				jeda: 0
			},
			{
				x: 84,
				y: 151,
				jeda: 1.5
			},
			{
				x: 84,
				y: 83,
				jeda: 1.5
			},
			{
				x: 84,
				y: 50,
				jeda: 0
			},
			{
				x: 156,
				y: 50,
				jeda: 0
			},
			{
				x: 156,
				y: 117,
				jeda: 1.5
			},
			{
				x: 156,
				y: 186,
				jeda: 1.5
			},
			{
				x: 229,
				y: 186,
				jeda: 0
			},
			{
				x: 229,
				y: 117,
				jeda: 1.5
			},
			{
				x: 229,
				y: 50,
				jeda: 0
			},
			{
				...MEJA,
				jeda: 0
			}
		]
	}
];
// src/sim/denah.ts
/** Pusat x tiap kolom meja. Lebar meja 52 → lorong di x = 11, 84, 156, 229. */
const KOLOM_X = [
	48,
	120,
	192
];
/** Pusat y meja tiap baris, dan y kursi (posisi murid) tepat di belakangnya. */
const BARIS_Y = [
	66,
	100,
	134,
	168
];
const JUMLAH_KURSI = KOLOM_X.length * BARIS_Y.length * 2;
/** Kursi pemain: kolom tengah, baris ke-3, sisi kiri. Temen sebelahnya = sisi kanan. */
const KURSI_PEMAIN = {
	kolom: 1,
	baris: 2,
	sisi: 0
};
function idKursi(kolom, baris, sisi) {
	return (baris * KOLOM_X.length + kolom) * 2 + sisi;
}
function semuaKursi(kp = KURSI_PEMAIN) {
	const out = [];
	for (let baris = 0; baris < BARIS_Y.length; baris++) for (let kolom = 0; kolom < KOLOM_X.length; kolom++) for (let sisi = 0; sisi < 2; sisi++) out.push({
		id: idKursi(kolom, baris, sisi),
		kolom,
		baris,
		sisi,
		x: KOLOM_X[kolom] + (sisi ? 13 : -13),
		y: BARIS_Y[baris] + 14,
		pemain: kolom === kp.kolom && baris === kp.baris && sisi === kp.sisi
	});
	return out;
}
idKursi(KURSI_PEMAIN.kolom, KURSI_PEMAIN.baris, KURSI_PEMAIN.sisi);
idKursi(KURSI_PEMAIN.kolom, KURSI_PEMAIN.baris, 1 - KURSI_PEMAIN.sisi);
// src/sim/rng.ts
function buatRng(seed) {
	let s = seed >>> 0;
	const next = () => {
		s = s + 0x6d2b79f5 >>> 0;
		let t = s;
		t = Math.imul(t ^ t >>> 15, t | 1);
		t ^= t + Math.imul(t ^ t >>> 7, t | 61);
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
	return {
		next,
		range: (a, b) => a + (b - a) * next(),
		int: (a, b) => a + Math.floor(next() * (b - a + 1)),
		pick: (arr) => arr[Math.floor(next() * arr.length)],
		keadaan: () => s
	};
}
/** Hash string -> seed 32-bit (FNV-1a). Buat seed dari teks, mis. tanggal. */
function seedDariTeks(teks) {
	let h = 0x811c9dc5;
	for (let i = 0; i < teks.length; i++) {
		h ^= teks.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return h >>> 0;
}
// src/sim/harian.ts
/** Ujian Harian #1. */
const HARI_PERTAMA = "2026-12-01";
const pad = (n) => String(n).padStart(2, "0");
/** Tanggal WIB (UTC+7) dari waktu epoch ms, format YYYY-MM-DD. */
function tanggalWIB(ms) {
	const d = new Date(ms + 252e5);
	return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}
function hariKe(tgl) {
	const [y, m, d] = tgl.split("-").map(Number);
	return Math.floor(Date.UTC(y, m - 1, d) / 864e5);
}
function nomorHarian(tgl) {
	return hariKe(tgl) - hariKe(HARI_PERTAMA) + 1;
}
function buatHarian(tanggal) {
	const seed = seedDariTeks(`antiremed-harian-${tanggal}`);
	const R = buatRng(seed);
	const dosen = R.pick(DOSEN).id;
	const kecepatan = Math.round(R.range(.9, 1.25) * 100) / 100;
	const kursi = {
		kolom: R.int(0, KOLOM_X.length - 1),
		baris: R.int(0, BARIS_Y.length - 1),
		sisi: 0
	};
	const sifat = [
		"pinter",
		"pelit",
		"tinggi",
		"ngadu",
		"ngantuk",
		"biasa"
	];
	const acak = () => R.pick(sifat);
	const tetangga = {
		kanan: acak(),
		kiri: kursi.kolom > 0 ? acak() : null,
		depan: kursi.baris > 0 ? acak() : null,
		belakang: kursi.baris < BARIS_Y.length - 1 ? acak() : null
	};
	for (const a of [
		"kanan",
		"kiri",
		"belakang"
	]) if (tetangga[a] === "tinggi") tetangga[a] = "biasa";
	let adaNgadu = false;
	for (const a of [
		"depan",
		"kanan",
		"kiri",
		"belakang"
	]) if (tetangga[a] === "ngadu") {
		if (adaNgadu) tetangga[a] = "biasa";
		adaNgadu = true;
	}
	const jenis = R.pick([
		"matiLampu",
		"hpBunyi",
		"acBerisik",
		"hujan"
	]);
	const pada = Math.round(R.range(20, 60) * 10) / 10;
	const lama = jenis === "matiLampu" ? 5 : jenis === "hpBunyi" ? 3 : 25;
	return {
		tanggal,
		nomor: nomorHarian(tanggal),
		seed,
		dosen,
		kecepatan,
		kursi,
		tetangga,
		kejadian: {
			jenis,
			pada,
			lama
		}
	};
}
/** Salinan data dosen dengan kecepatan hari itu (jalan lebih cepat, jeda lirik lebih pendek). */
function dosenHarian(spek) {
	const d = DOSEN.find((x) => x.id === spek.dosen) ?? DOSEN[0];
	const k = spek.kecepatan;
	return {
		...d,
		kecepatan: d.kecepatan * k,
		lirik: {
			...d.lirik,
			jeda: [d.lirik.jeda[0] / k, d.lirik.jeda[1] / k]
		},
		rute: d.rute.map((t) => ({
			...t,
			jeda: t.jeda / k
		}))
	};
}
/** Konfigurasi simulasi Ujian Harian. SATU sumber buat klien & Edge Function replay (harus identik). */
function konfigHarian(tanggal, skill) {
	const spek = buatHarian(tanggal);
	return {
		seed: spek.seed,
		dosen: dosenHarian(spek),
		skill: [...skill],
		harian: spek
	};
}
/** Id kursi tetangga per arah (buat sim & tampilan). */
function kursiTetangga(k) {
	return {
		kanan: idKursi(k.kolom, k.baris, 1),
		kiri: k.kolom > 0 ? idKursi(k.kolom - 1, k.baris, 1) : null,
		depan: k.baris > 0 ? idKursi(k.kolom, k.baris - 1, 0) : null,
		belakang: k.baris < BARIS_Y.length - 1 ? idKursi(k.kolom, k.baris + 1, 0) : null
	};
}
const DT = 1 / 60;
/** Target nilai sama di semua level. */
const TARGET = {
	C: 58,
	B: 68,
	A: 78
};
const ANGKA = {
	/** Lama ujian (detik). (draf) */
	durasi: 90,
	/** Kenaikan nilai dasar per detik saat nyontek. (draf) */
	nilaiDasar: 1.15,
	/** Panik penuh memperlambat nilai sebesar ini (0.5 = −50%). */
	panikPerlambat: .5,
	/** Pengali per level combo. Level 0 = tanpa combo. */
	pengaliCombo: [
		1,
		1.2,
		1.5,
		1.8,
		2,
		3
	],
	/** Tiap sekian detik nyontek aman berturut, combo naik satu. (draf) */
	comboTiapDetik: 10,
	/** Minimal detik nyontek sejak lirikan terakhir supaya "lolos lirikan" dihitung. (draf) */
	lolosMinNyontek: 1,
	/** Curiga naik per detik kalau nyontek DI DALAM sorot dosen. (draf) */
	curigaSorot: 70,
	/** Curiga naik per detik kalau nyontek di luar sorot. (draf) */
	curigaLuar: 2,
	/** Curiga turun per detik saat tidak nyontek. (draf) */
	curigaTurun: 6,
	/** Nyontek pas dosen berdiri/jalan DEKAT (walau sorot tidak kena): curiga naik sampai segini per detik
	*  saat dosen persis di sebelah, berkurang linear sampai 0 di `curigaDekatJarak`. Dosen main HP/duduk tidak dihitung. (draf) */
	curigaDekat: 30,
	curigaDekatJarak: 50,
	panikDekatJarak: 60,
	panikDekatMaks: 14,
	panikSebelahJarak: 20,
	panikSorotLewat: 5,
	sorotLewatJarak: 12,
	sorotLewatJeda: 3,
	panikSepiMaks: 4,
	panikMenitTerakhir: .5,
	panikCurigaTinggi: 3,
	panikTurunLepas: 2.5,
	panikTurunAman: 1.5,
	blankLama: .8,
	panikSetelahBlank: 70,
	sorotLirik: {
		setengahSudut: .27,
		jarak: 180,
		sapuan: .65
	},
	sorotJalan: {
		setengahSudut: .36,
		jarak: 64
	},
	sorotBerhenti: {
		setengahSudut: .36,
		jarak: 64,
		sapuan: 1,
		periode: 3
	},
	periodeNengok: 2.2,
	sorotAkmalDuduk: {
		setengahSudut: .22,
		jarak: 180,
		sapuan: .75,
		periode: 7
	},
	sorotAkmalBerhenti: {
		setengahSudut: .5,
		jarak: 58,
		sapuan: 1.25,
		periode: 3.2
	},
	sorotAnitLihat: {
		setengahSudut: .5,
		jarak: 36
	},
	helenPeluangHp: .3,
	helenLamaHp: [2.5, 4],
	anitPeluangCiduk: .18,
	akmalPeluangCiduk: .3,
	lamaNyiduk: 2.2,
	/** Murid biasa selesai & keluar di antara (a..b) × durasi; > 1 = tidak sempat keluar. */
	muridSelesai: [.55, 1.6],
	temenSelesai: [.8, 1.2],
	panikTemenDiciduk: 15,
	/** Sumber contekan minimal kalau semua tetangga sudah pergi (cuma ngaruh ke lirik temen). */
	sumberMin: .4,
	pulpenLama: 4,
	toiletLama: 5,
	toiletNilai: 8,
	kodeLama: 5,
	nanyaLama: 6,
	chatNilai: 7.5,
	bekuLama: 5,
	curigaSetelahPerisai: 60,
	alarmLama: 3,
	alarmPengali: 1.5,
	/** Pintu kelas di denah (kiri belakang). */
	pintu: {
		x: 0,
		y: 178
	},
	/** Pengali sumber contekan per baris kursi: depan jelas, belakang buram. */
	barisSumber: [
		1.15,
		1.05,
		1,
		.85
	],
	pinterSumber: 1.25,
	ngantukSumber: 1.12,
	/** Temen pelit menutup kertas tiap `pelitSiklus` dtk selama `pelitTutup` dtk. */
	pelitSiklus: 7,
	pelitTutup: 2.5,
	pelitSumber: .35,
	/** Temen tinggi di depan: curiga dari sorot dosen yang di depan dikali ini. */
	tinggiSorot: .55,
	/** Tukang ngadu: curiga di luar sorot dikali ini. */
	ngaduLuar: 2.5,
	/** Mati lampu: nyontek tetap bisa tapi gelap. */
	gelapSumber: .45,
	/** Tutorial: curiga mentok di sini (tidak bisa ketahuan). */
	curigaMaksLatihan: 95,
	/** Ketahuan < sekian detik setelah tanda = "padahal udah dikasih tanda". */
	jendelaTanda: 3
};
// src/sim/dosen.ts
/** Lorong (x) dan koridor depan/belakang (y) di denah. */
const LORONG_X = [
	11,
	84,
	156,
	229
];
const BARIS_KURSI = BARIS_Y.map((y) => y + 14);
var PengendaliDosen = class {
	s;
	d;
	rng;
	waktuDuduk = 0;
	/** Titik-titik jalan yang sedang ditempuh (Anit: rute acak; lainnya: rute config). */
	jalur = [];
	iJalur = 0;
	sela = null;
	/** Keadaan sebelum disela, dipulihkan setelah sela selesai. */
	simpanan = null;
	constructor(d, rng) {
		this.d = d;
		this.rng = rng;
		this.s = {
			id: d.id,
			x: MEJA_DOSEN.x,
			y: MEJA_DOSEN.y,
			hadap: Math.PI / 2,
			mode: "duduk",
			fase: "santai",
			sisa: rng.range(d.lirik.jeda[0], d.lirik.jeda[1]),
			lewat: 0,
			arahSapu: rng.next() < .5 ? 1 : -1,
			tempuh: 0,
			target: -1,
			sorot: {
				aktif: false,
				x: MEJA_DOSEN.x,
				y: MEJA_DOSEN.y,
				arah: Math.PI / 2,
				setengahSudut: 0,
				jarak: 0
			}
		};
	}
	get lamaDuduk() {
		return this.d.rute.length || this.d.id === "anit" ? this.d.rute[0]?.jeda ?? 1.5 : 1e400;
	}
	/** Skill pemain menyela dosen. */
	sela_(mode, lama, kearah) {
		const s = this.s;
		if (!this.sela) this.simpanan = {
			mode: s.mode,
			sisa: s.sisa,
			lewat: s.lewat
		};
		const arah = kearah ? Math.atan2(kearah.y - s.y, kearah.x - s.x) : s.hadap;
		this.sela = {
			mode,
			sisa: lama,
			arah
		};
		s.mode = mode;
		s.lewat = 0;
		s.sisa = lama;
	}
	langkah(dt, waktu, kelas, keluar) {
		const s = this.s;
		s.lewat += dt;
		if (this.sela) {
			this.sela.sisa -= dt;
			s.sisa = this.sela.sisa;
			if (this.sela.sisa <= 0) {
				const p = this.simpanan;
				s.mode = p.mode;
				s.sisa = p.sisa;
				s.lewat = p.lewat;
				this.sela = null;
				this.simpanan = null;
				keluar.push({ jenis: "selaSelesai" });
			}
			this.aturSorot(waktu, kelas);
			return;
		}
		s.sisa -= dt;
		switch (s.mode) {
			case "duduk":
				this.waktuDuduk += dt;
				if (this.d.id !== "akmal" && s.sisa <= 0) this.gantiFaseLirik(keluar);
				if (s.fase === "santai" && this.waktuDuduk >= this.lamaDuduk) {
					s.mode = "mauJalan";
					s.sisa = this.d.lirik.tanda;
					s.lewat = 0;
					keluar.push({
						jenis: "tanda",
						macam: "jalan"
					});
				}
				break;
			case "mauJalan":
				if (s.sisa <= 0) {
					this.mulaiJalur();
					s.mode = "jalan";
					s.lewat = 0;
					keluar.push({ jenis: "mulaiJalan" });
				}
				break;
			case "jalan":
				this.majuJalan(dt, kelas, keluar);
				break;
			case "berhenti":
				if (s.sisa <= 0) this.lanjutJalan(kelas, keluar);
				break;
			case "mainHp":
				if (s.sisa <= 0) {
					s.mode = "jalan";
					s.lewat = 0;
					keluar.push({ jenis: "mulaiJalan" });
				}
				break;
			case "nyiduk": if (s.sisa <= 0) {
				s.target = -1;
				this.lanjutJalan(kelas, keluar);
			}
		}
		this.aturSorot(waktu, kelas);
	}
	mulaiJalur() {
		if (this.d.id === "anit") this.jalur = this.jalurKe({
			x: 156,
			y: 50,
			jeda: 0
		});
		else this.jalur = this.d.rute.slice(1);
		this.iJalur = 0;
	}
	/** Jalur lewat lorong/koridor dari posisi sekarang ke titik t (tidak menembus meja). */
	jalurKe(t) {
		const s = this.s;
		const out = [];
		const diLorong = (x) => LORONG_X.some((l) => Math.abs(l - x) < .5);
		if (diLorong(s.x) && Math.abs(s.x - t.x) < .5) return [t];
		const c = Math.abs(s.y - 50) + Math.abs(t.y - 50) <= Math.abs(s.y - 186) + Math.abs(t.y - 186) ? 50 : 186;
		out.push({
			x: s.x,
			y: c,
			jeda: 0
		}, {
			x: t.x,
			y: c,
			jeda: 0
		}, t);
		return out;
	}
	/** Bu Anit: titik berhenti acak di samping murid. */
	titikAcakAnit() {
		const r = this.rng;
		let x;
		let y;
		do {
			x = LORONG_X[r.int(0, LORONG_X.length - 1)];
			y = BARIS_KURSI[r.int(0, BARIS_KURSI.length - 1)];
		} while (Math.abs(x - this.s.x) < .5 && Math.abs(y - this.s.y) < .5);
		return {
			x,
			y,
			jeda: r.range(2, 3.2)
		};
	}
	majuJalan(dt, kelas, keluar) {
		const s = this.s;
		const t = this.jalur[this.iJalur];
		const dx = t.x - s.x;
		const dy = t.y - s.y;
		const L = Math.hypot(dx, dy);
		const maju = this.d.kecepatan * dt;
		if (L > 1e-6) s.hadap = Math.atan2(dy, dx);
		if (L > maju) {
			s.x += dx / L * maju;
			s.y += dy / L * maju;
			s.tempuh += maju;
			return;
		}
		s.x = t.x;
		s.y = t.y;
		s.tempuh += L;
		if (this.iJalur >= this.jalur.length - 1 && this.d.id !== "anit" && Math.abs(t.x - MEJA_DOSEN.x) < .5 && Math.abs(t.y - MEJA_DOSEN.y) < .5) {
			s.mode = "duduk";
			s.hadap = Math.PI / 2;
			s.fase = "santai";
			s.sisa = this.rng.range(this.d.lirik.jeda[0], this.d.lirik.jeda[1]);
			s.lewat = 0;
			this.waktuDuduk = 0;
			keluar.push({ jenis: "duduk" });
			return;
		}
		if (t.jeda > 0) {
			s.mode = "berhenti";
			s.sisa = t.jeda;
			s.lewat = 0;
			s.target = this.cariSamping(kelas);
			keluar.push({
				jenis: "berhenti",
				samping: s.target
			});
			return;
		}
		if (this.d.id === "helen" && this.rng.next() < ANGKA.helenPeluangHp) {
			s.mode = "mainHp";
			s.sisa = this.rng.range(ANGKA.helenLamaHp[0], ANGKA.helenLamaHp[1]);
			s.lewat = 0;
			keluar.push({ jenis: "mainHp" });
		}
		this.titikBerikut(kelas);
	}
	titikBerikut(_kelas) {
		this.iJalur += 1;
		if (this.iJalur < this.jalur.length) return;
		if (this.d.id === "anit") this.jalur = this.jalurKe(this.titikAcakAnit());
		else this.jalur = this.d.rute.slice(1);
		this.iJalur = 0;
	}
	/** Setelah berhenti/nyiduk: mungkin nyiduk dulu, lalu lanjut jalan. */
	lanjutJalan(kelas, keluar) {
		const s = this.s;
		const peluang = this.d.id === "anit" ? ANGKA.anitPeluangCiduk : this.d.id === "akmal" ? ANGKA.akmalPeluangCiduk : 0;
		if (s.mode === "berhenti" && peluang > 0 && this.d.nyiduk) {
			const calon = this.sampingSemua(kelas).filter((m) => !m.pemain);
			if (calon.length && this.rng.next() < peluang) {
				const korban = calon[this.rng.int(0, calon.length - 1)];
				s.mode = "nyiduk";
				s.target = korban.id;
				s.sisa = ANGKA.lamaNyiduk;
				s.lewat = 0;
				keluar.push({
					jenis: "ciduk",
					id: korban.id
				});
				return;
			}
		}
		s.target = -1;
		s.mode = "jalan";
		s.lewat = 0;
		keluar.push({ jenis: "mulaiJalan" });
		this.titikBerikut(kelas);
	}
	/** Murid yang duduk tepat di samping posisi dosen (kiri/kanan lorong, baris yang sama). */
	sampingSemua(kelas) {
		const s = this.s;
		return kelas.murid.filter((m) => m.hadir && Math.abs(Math.abs(m.x - s.x) - 23.5) < 2 && Math.abs(m.y - s.y) < 12);
	}
	cariSamping(kelas) {
		const c = this.sampingSemua(kelas);
		if (!c.length) return -1;
		return c[this.rng.int(0, c.length - 1)].id;
	}
	gantiFaseLirik(keluar) {
		const s = this.s;
		const L = this.d.lirik;
		s.lewat = 0;
		if (s.fase === "santai") {
			s.fase = "tanda";
			s.sisa = L.tanda;
			keluar.push({
				jenis: "tanda",
				macam: "lirik"
			});
		} else if (s.fase === "tanda") {
			s.fase = "lirik";
			s.sisa = L.lama;
			keluar.push({ jenis: "mulaiLirik" });
		} else {
			s.fase = "santai";
			s.sisa = this.rng.range(L.jeda[0], L.jeda[1]);
			s.arahSapu = this.rng.next() < .5 ? 1 : -1;
			keluar.push({ jenis: "selesaiLirik" });
		}
	}
	aturSorot(waktu, kelas) {
		const s = this.s;
		const o = s.sorot;
		o.x = s.x;
		o.y = s.y;
		o.aktif = false;
		switch (s.mode) {
			case "duduk":
				o.arah = Math.PI / 2;
				if (this.d.id === "akmal") {
					const A = ANGKA.sorotAkmalDuduk;
					o.aktif = true;
					o.arah = Math.PI / 2 + A.sapuan * Math.sin(2 * Math.PI * this.waktuDuduk / A.periode);
					o.setengahSudut = A.setengahSudut;
					o.jarak = A.jarak;
				} else if (s.fase === "lirik") {
					const A = ANGKA.sorotLirik;
					const u = Math.min(1, s.lewat / this.d.lirik.lama);
					o.aktif = true;
					o.arah = Math.PI / 2 + s.arahSapu * A.sapuan * Math.cos(Math.PI * u);
					o.setengahSudut = A.setengahSudut;
					o.jarak = A.jarak;
				}
				break;
			case "jalan": {
				const A = ANGKA.sorotJalan;
				o.aktif = true;
				o.arah = s.hadap + this.d.nengok * Math.sin(2 * Math.PI * waktu / ANGKA.periodeNengok);
				o.setengahSudut = A.setengahSudut;
				o.jarak = A.jarak;
				break;
			}
			case "berhenti": {
				o.aktif = true;
				const t = s.target >= 0 ? kelas.murid[s.target] : null;
				if (this.d.id === "anit" && t) {
					const A = ANGKA.sorotAnitLihat;
					o.arah = Math.atan2(t.y - 6 - s.y, t.x - s.x);
					o.setengahSudut = A.setengahSudut;
					o.jarak = A.jarak;
				} else {
					const A = this.d.id === "akmal" ? ANGKA.sorotAkmalBerhenti : ANGKA.sorotBerhenti;
					o.arah = s.hadap + A.sapuan * Math.sin(2 * Math.PI * s.lewat / A.periode);
					o.setengahSudut = A.setengahSudut;
					o.jarak = A.jarak;
				}
				break;
			}
			case "nyiduk": {
				const t = kelas.murid[s.target];
				if (t) o.arah = Math.atan2(t.y - s.y, t.x - s.x);
				break;
			}
			case "noleh": {
				const A = ANGKA.sorotJalan;
				o.aktif = true;
				o.arah = this.sela.arah;
				o.setengahSudut = A.setengahSudut;
				o.jarak = A.jarak;
				break;
			}
			case "sibuk":
			case "kePintu":
				o.arah = this.sela.arah;
				break;
			default: o.arah = s.hadap;
		}
	}
};
// src/sim/geometri.ts
/** Tiga titik segitiga sorot: [puncak, ujung kiri, ujung kanan]. */
function segitigaSorot(s) {
	const a1 = s.arah - s.setengahSudut;
	const a2 = s.arah + s.setengahSudut;
	const r = s.jarak / Math.cos(s.setengahSudut);
	return [
		{
			x: s.x,
			y: s.y
		},
		{
			x: s.x + Math.cos(a1) * r,
			y: s.y + Math.sin(a1) * r
		},
		{
			x: s.x + Math.cos(a2) * r,
			y: s.y + Math.sin(a2) * r
		}
	];
}
function silang(o, a, b) {
	return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}
function dalamSegitiga(p, [a, b, c]) {
	const d1 = silang(a, b, p);
	const d2 = silang(b, c, p);
	const d3 = silang(c, a, p);
	return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
}
function jarakKeRuas(p, a, b) {
	const dx = b.x - a.x;
	const dy = b.y - a.y;
	const L2 = dx * dx + dy * dy;
	let t = L2 ? ((p.x - a.x) * dx + (p.y - a.y) * dy) / L2 : 0;
	t = Math.max(0, Math.min(1, t));
	return Math.hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t));
}
/** Jarak titik ke segitiga (0 kalau di dalam). */
function jarakKeSegitiga(p, tri) {
	if (dalamSegitiga(p, tri)) return 0;
	const [a, b, c] = tri;
	return Math.min(jarakKeRuas(p, a, b), jarakKeRuas(p, b, c), jarakKeRuas(p, c, a));
}
function jarak(a, b) {
	return Math.hypot(a.x - b.x, a.y - b.y);
}
// src/sim/sim.ts
function caraNyontek(nilai) {
	return nilai < 40 ? "lirik" : nilai < 70 ? "kertas" : "hp";
}
const klem = (v, a = 0, b = 100) => v < a ? a : v > b ? b : v;
/** Kursi sumber contekan pemain: temen sebelah + 2 kursi tepat di depan. */
function kursiSumber(p, idTemen) {
	const out = [idTemen];
	if (p.baris > 0) out.push(idKursi(p.kolom, p.baris - 1, 0), idKursi(p.kolom, p.baris - 1, 1));
	return out;
}
var Simulasi = class {
	status;
	rng;
	konfig;
	pengendali;
	antrean = [];
	/** Semua masukan yang sudah dipakai, urut (buat dikirim ke server). */
	rekaman = [];
	durasi;
	idPemain;
	idTemen;
	sumberKursi;
	/** Ujian Harian: sifat tetangga per id kursi. */
	sifat = /* @__PURE__ */ new Map();
	tetangga = {};
	detikCombo = 0;
	nyontekSejakLirik = 0;
	kenaSelamaLirik = false;
	jedaSorotLewat = 0;
	dekatSebelumnya = false;
	waktuTanda = -99;
	constructor(konfig) {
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
			for (const a of [
				"depan",
				"kiri",
				"kanan",
				"belakang"
			]) {
				const id = ids[a];
				const sf = konfig.harian.tetangga[a];
				if (id !== null && sf) {
					this.sifat.set(id, sf);
					this.tetangga[a] = id;
				}
			}
		}
		const murid = semuaKursi(kp).map((k) => {
			let selesaiPada = 1e400;
			if (!k.pemain) {
				const [a, b] = k.id === this.idTemen ? ANGKA.temenSelesai : ANGKA.muridSelesai;
				selesaiPada = R.range(a, b) * this.durasi;
			}
			return {
				...k,
				hadir: true,
				selesaiPada,
				sebabKeluar: null
			};
		});
		const skill = (konfig.skill ?? SKILL_BAWAAN).slice(0, 6).map((id) => {
			const sk = SKILL.find((k) => k.id === id);
			const sekali = !sk || sk.cooldown === "sekali";
			return {
				id,
				sisa: 0,
				maks: sk && sk.cooldown !== "sekali" ? sk.cooldown : 0,
				sekali,
				habis: false,
				dipakai: 0
			};
		});
		this.status = {
			tick: 0,
			waktu: 0,
			waktuUjian: 0,
			sisa: this.durasi,
			nilai: 0,
			curiga: 0,
			curigaMaks: 0,
			panik: konfig.dosen.panikAwal,
			tahan: false,
			nyontek: false,
			blank: 0,
			combo: 0,
			pengali: 1,
			kena: false,
			sumber: 1,
			sebabPanik: [],
			lajuPanik: 0,
			dosen: this.pengendali.s,
			murid,
			skill,
			efek: {
				kode: 0,
				beku: 0,
				perisai: false,
				aman: 0,
				toilet: 0,
				alarm: 0,
				sibuk: 0,
				penanya: -1,
				pulpen: null
			},
			statistik: {
				detikNyontek: 0,
				waktuKetahuan: 0,
				nilaiSebelumDisita: 0,
				sebabKetahuan: null,
				abaikanTanda: false,
				diciduk: 0,
				comboMaks: 0
			},
			kejadian: null,
			ditutup: false,
			selesai: null
		};
	}
	get pemain() {
		return this.status.murid[this.idPemain];
	}
	/** Sifat tetangga (Ujian Harian) yang masih hadir, di arah tertentu. */
	sifatDi(a) {
		const id = this.tetangga[a];
		if (id === void 0 || !this.status.murid[id].hadir) return null;
		return this.sifat.get(id) ?? null;
	}
	adaSifat(sf, ids) {
		return ids.some((id) => this.status.murid[id].hadir && this.sifat.get(id) === sf);
	}
	/** Masukkan input buat tick SEKARANG (tick berikutnya yang akan diproses). */
	masukan(m) {
		const tick = m.tick ?? this.status.tick;
		this.antrean.push({
			...m,
			tick
		});
	}
	/** Maju satu tick. Mengembalikan peristiwa yang terjadi di tick ini. */
	langkah() {
		const s = this.status;
		const ev = [];
		if (s.selesai) return ev;
		const dt = DT;
		const e = s.efek;
		while (this.antrean.length && this.antrean[0].tick <= s.tick) {
			const m = this.antrean.shift();
			this.rekaman.push({
				...m,
				tick: s.tick
			});
			if (m.jenis === "tahan") s.tahan = true;
			else if (m.jenis === "lepas") s.tahan = false;
			else this.pakaiSkill(m.slot, ev);
		}
		for (const sk of s.skill) if (sk.sisa > 0) sk.sisa = Math.max(0, sk.sisa - dt);
		const turun = (k, id) => {
			if (e[k] > 0) {
				e[k] = Math.max(0, e[k] - dt);
				if (e[k] === 0) ev.push({
					jenis: "skillSelesai",
					id
				});
			}
		};
		turun("kode", "kode");
		turun("beku", "buang");
		turun("aman", "pulpen");
		turun("alarm", "alarm");
		turun("sibuk", "nanya");
		if (e.sibuk === 0) e.penanya = -1;
		if (e.aman === 0) e.pulpen = null;
		if (e.toilet > 0) {
			e.toilet = Math.max(0, e.toilet - dt);
			s.nyontek = false;
			s.kena = false;
			s.nilai = klem(s.nilai + ANGKA.toiletNilai / ANGKA.toiletLama * dt);
			s.panik = klem(s.panik - ANGKA.panikTurunLepas * dt);
			if (e.toilet === 0) ev.push({
				jenis: "skillSelesai",
				id: "toilet"
			});
			this.majuWaktu(false, ev);
			return ev;
		}
		for (const m of s.murid) if (m.hadir && !m.pemain && s.waktuUjian >= m.selesaiPada) {
			m.hadir = false;
			m.sebabKeluar = "selesai";
			ev.push({
				jenis: "keluar",
				id: m.id,
				sebab: "selesai"
			});
		}
		const H = this.konfig.harian;
		if (H) {
			const kj = H.kejadian;
			if (!s.kejadian && s.waktuUjian >= kj.pada && s.waktuUjian < kj.pada + kj.lama) {
				s.kejadian = {
					jenis: kj.jenis,
					sisa: kj.lama
				};
				ev.push({
					jenis: "kejadian",
					macam: kj.jenis,
					mulai: true
				});
				if (kj.jenis === "hpBunyi") {
					const jauh = s.murid.filter((m) => !m.pemain).reduce((a, b) => jarak(b, this.pemain) > jarak(a, this.pemain) ? b : a);
					this.pengendali.sela_("noleh", kj.lama, jauh);
				}
			} else if (s.kejadian) {
				s.kejadian.sisa -= dt;
				if (s.kejadian.sisa <= 0) {
					ev.push({
						jenis: "kejadian",
						macam: s.kejadian.jenis,
						mulai: false
					});
					s.kejadian = null;
				}
			}
			const tutup = this.adaSifat("pelit", this.sumberKursi) && s.waktuUjian % ANGKA.pelitSiklus < ANGKA.pelitTutup;
			if (tutup !== s.ditutup) {
				s.ditutup = tutup;
				ev.push({
					jenis: "ditutup",
					tutup
				});
			}
		}
		const gelap = s.kejadian?.jenis === "matiLampu";
		const evDosen = [];
		const info = {
			murid: s.murid,
			pemain: this.pemain
		};
		this.pengendali.langkah(dt, s.waktu, info, evDosen);
		for (const d of evDosen) {
			if (d.jenis === "ciduk") {
				const m = s.murid[d.id];
				m.hadir = false;
				m.sebabKeluar = "diciduk";
				s.panik = klem(s.panik + ANGKA.panikTemenDiciduk);
				s.statistik.diciduk += 1;
				ev.push({
					jenis: "keluar",
					id: d.id,
					sebab: "diciduk"
				});
			}
			if (d.jenis === "tanda" || d.jenis === "berhenti") this.waktuTanda = s.waktu;
		}
		ev.push(...evDosen);
		const p = this.pemain;
		const sorot = s.dosen.sorot;
		let kena = false;
		let dekat = false;
		if (sorot.aktif) {
			const tri = segitigaSorot(sorot);
			kena = dalamSegitiga(p, tri);
			dekat = !kena && jarakKeSegitiga(p, tri) < ANGKA.sorotLewatJarak;
		}
		if (e.aman > 0 || e.alarm > 0 || gelap) kena = false;
		s.kena = kena;
		if (s.blank > 0) s.blank = Math.max(0, s.blank - dt);
		s.nyontek = s.tahan && s.blank <= 0;
		if (s.nyontek) s.statistik.detikNyontek += dt;
		if (s.nyontek && kena) {
			if (s.combo > 0) ev.push({ jenis: "comboPutus" });
			if (!this.kenaSelamaLirik) ev.push({ jenis: "kenaSorot" });
			s.combo = 0;
			this.detikCombo = 0;
			this.kenaSelamaLirik = true;
		} else if (s.nyontek) {
			this.detikCombo += dt;
			this.nyontekSejakLirik += dt;
			if (this.detikCombo >= ANGKA.comboTiapDetik) {
				this.detikCombo = 0;
				this.naikCombo(ev, "waktu");
			}
		}
		const lolosLirik = evDosen.some((x) => x.jenis === "selesaiLirik");
		const nyerempetBaru = dekat && !this.dekatSebelumnya;
		if (lolosLirik || nyerempetBaru && !s.nyontek) {
			if (!this.kenaSelamaLirik && this.nyontekSejakLirik >= ANGKA.lolosMinNyontek) this.naikCombo(ev, "lolos");
			this.nyontekSejakLirik = 0;
			this.kenaSelamaLirik = false;
		}
		if (!sorot.aktif) this.kenaSelamaLirik = false;
		this.dekatSebelumnya = dekat;
		s.pengali = ANGKA.pengaliCombo[s.combo];
		const hadirSumber = this.sumberKursi.reduce((n, id) => n + (s.murid[id].hadir ? 1 : 0), 0);
		s.sumber = ANGKA.sumberMin + (1 - ANGKA.sumberMin) * (hadirSumber / this.sumberKursi.length);
		if (H) {
			s.sumber *= ANGKA.barisSumber[H.kursi.baris] ?? 1;
			if (this.adaSifat("pinter", this.sumberKursi)) s.sumber *= ANGKA.pinterSumber;
			if (this.adaSifat("ngantuk", this.sumberKursi)) s.sumber *= ANGKA.ngantukSumber;
			if (s.ditutup) s.sumber *= ANGKA.pelitSumber;
			if (gelap) s.sumber *= ANGKA.gelapSumber;
		}
		if (s.nyontek) {
			const lambat = 1 - s.panik / 100 * ANGKA.panikPerlambat;
			const sumber = caraNyontek(s.nilai) === "lirik" || gelap ? s.sumber : 1;
			const kode = e.kode > 0 ? 2 : 1;
			const alarm = e.alarm > 0 ? ANGKA.alarmPengali : 1;
			s.nilai = klem(s.nilai + ANGKA.nilaiDasar * s.pengali * lambat * sumber * kode * alarm * dt);
		}
		if (e.beku <= 0) {
			const tinggi = kena && this.sifatDi("depan") === "tinggi" && s.dosen.y < this.pemain.y ? ANGKA.tinggiSorot : 1;
			const ngadu = H && [
				this.tetangga.depan,
				this.tetangga.kiri,
				this.tetangga.kanan,
				this.tetangga.belakang
			].some((id) => id !== void 0 && s.murid[id].hadir && this.sifat.get(id) === "ngadu") ? ANGKA.ngaduLuar : 1;
			const md = s.dosen.mode;
			const bisaDekat = md === "jalan" || md === "berhenti" || md === "nyiduk" || md === "mauJalan";
			const jd = Math.hypot(s.dosen.x - this.pemain.x, s.dosen.y - this.pemain.y);
			const dekat = bisaDekat && !gelap && e.alarm <= 0 ? ANGKA.curigaDekat * Math.max(0, 1 - jd / ANGKA.curigaDekatJarak) : 0;
			if (s.nyontek) s.curiga += (kena ? ANGKA.curigaSorot * tinggi : e.alarm > 0 || gelap ? 0 : ANGKA.curigaLuar * ngadu + dekat) * dt;
			else s.curiga -= ANGKA.curigaTurun * dt;
			s.curiga = klem(s.curiga, 0, this.konfig.latihan ? ANGKA.curigaMaksLatihan : 100);
		}
		if (s.curiga > s.curigaMaks) s.curigaMaks = s.curiga;
		this.jedaSorotLewat = Math.max(0, this.jedaSorotLewat - dt);
		const sebab = [];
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
			sebab.unshift(dDosen < ANGKA.panikSebelahJarak ? "dosen di sebelah" : "dosen deket");
		}
		if (dekat && this.jedaSorotLewat <= 0) {
			s.panik += ANGKA.panikSorotLewat;
			this.jedaSorotLewat = ANGKA.sorotLewatJeda;
			ev.push({ jenis: "sorotLewat" });
		}
		if (s.sisa <= 60) {
			laju += ANGKA.panikMenitTerakhir;
			sebab.push("waktu mepet");
		}
		if (s.curiga > 70) {
			laju += ANGKA.panikCurigaTinggi;
			sebab.push("curiga tinggi");
		}
		if (!s.nyontek) {
			laju -= ANGKA.panikTurunLepas;
			if ((s.dosen.mode === "duduk" && s.dosen.fase === "santai" && s.dosen.id !== "akmal" || s.dosen.mode === "mainHp" || s.dosen.mode === "sibuk") && dDosen > 90) laju -= ANGKA.panikTurunAman;
		}
		s.panik = klem(s.panik + laju * dt);
		s.lajuPanik = laju;
		s.sebabPanik = sebab;
		if (s.panik >= 100 && s.blank <= 0) {
			s.blank = ANGKA.blankLama;
			s.panik = ANGKA.panikSetelahBlank;
			s.nyontek = false;
			ev.push({ jenis: "blank" });
		}
		if (s.curiga >= 100) {
			if (e.perisai) {
				e.perisai = false;
				s.curiga = ANGKA.curigaSetelahPerisai;
				ev.push({ jenis: "perisai" });
			} else {
				const st = s.statistik;
				st.waktuKetahuan = s.waktuUjian;
				st.nilaiSebelumDisita = s.nilai;
				st.abaikanTanda = s.waktu - this.waktuTanda < ANGKA.jendelaTanda;
				const d = s.dosen;
				st.sebabKetahuan = !kena ? "pelan" : d.mode === "duduk" ? "lirik" : d.mode === "berhenti" ? d.target === this.idPemain ? "samping" : "berhenti" : "jalan";
				s.selesai = "ketahuan";
				ev.push({
					jenis: "selesai",
					hasil: "ketahuan"
				});
			}
		}
		this.majuWaktu(true, ev);
		return ev;
	}
	majuWaktu(jamUjianJalan, ev) {
		const s = this.status;
		s.tick += 1;
		s.waktu = s.tick * DT;
		if (jamUjianJalan) s.waktuUjian += DT;
		s.sisa = Math.max(0, this.durasi - s.waktuUjian);
		if (!s.selesai && s.sisa <= 0) {
			s.selesai = s.nilai >= TARGET.C ? "lulus" : "remed";
			ev.push({
				jenis: "selesai",
				hasil: s.selesai
			});
		}
	}
	pakaiSkill(slot, ev) {
		const s = this.status;
		const e = s.efek;
		const sk = s.skill[slot];
		const bisa = !!sk && !sk.habis && sk.sisa <= 0 && e.toilet <= 0;
		if (!sk) return;
		ev.push({
			jenis: "skill",
			slot,
			id: sk.id,
			ok: bisa
		});
		if (!bisa) return;
		const p = this.pemain;
		switch (sk.id) {
			case "pulpen":
				e.pulpen = {
					x: p.x < KOLOM_X[1] ? 229 : 11,
					y: p.y
				};
				e.aman = ANGKA.pulpenLama;
				this.pengendali.sela_("noleh", ANGKA.pulpenLama, e.pulpen);
				break;
			case "polos":
				s.curiga = klem(s.curiga - 40);
				break;
			case "toilet":
				e.toilet = ANGKA.toiletLama;
				break;
			case "kode":
				e.kode = ANGKA.kodeLama;
				break;
			case "nanya": {
				const calon = s.murid.filter((m) => m.hadir && !m.pemain && m.baris <= 1);
				const t = calon.length ? calon[this.rng.int(0, calon.length - 1)] : null;
				e.penanya = t ? t.id : -1;
				e.sibuk = ANGKA.nanyaLama;
				this.pengendali.sela_("sibuk", ANGKA.nanyaLama, t);
				break;
			}
			case "chat":
				s.nilai = klem(s.nilai + ANGKA.chatNilai);
				s.curiga = klem(s.curiga + 15);
				break;
			case "buang":
				e.beku = ANGKA.bekuLama;
				e.perisai = true;
				break;
			case "napas":
				s.panik = klem(s.panik - 40);
				break;
			case "alarm":
				e.alarm = ANGKA.alarmLama;
				this.pengendali.sela_("kePintu", ANGKA.alarmLama, ANGKA.pintu);
		}
		sk.dipakai += 1;
		if (sk.sekali) sk.habis = true;
		else sk.sisa = sk.maks;
	}
	naikCombo(ev, sebab) {
		const s = this.status;
		if (s.combo >= ANGKA.pengaliCombo.length - 1) return;
		s.combo += 1;
		if (s.combo > s.statistik.comboMaks) s.statistik.comboMaks = s.combo;
		ev.push({
			jenis: "combo",
			level: s.combo,
			sebab
		});
	}
};
/** Putar ulang satu ujian dari rekaman input (dipakai tes & nanti Edge Function). */
function putarUlang(konfig, rekaman, maksTick = 36e3) {
	const sim = new Simulasi(konfig);
	const urut = [...rekaman].sort((a, b) => a.tick - b.tick);
	let i = 0;
	while (!sim.status.selesai && sim.status.tick < maksTick) {
		while (i < urut.length && urut[i].tick <= sim.status.tick) sim.masukan(urut[i++]);
		sim.langkah();
	}
	return sim.status;
}
// src/sim/periksa.ts
/**
* Pemeriksa kiriman Ujian Harian (GDD §8, anti curang). MURNI: dipakai Edge Function & tes.
*
* Klien TIDAK mengirim skor. Klien mengirim tanggal + skill yang dibawa + rekaman input (tick tekan/lepas/skill).
* Di sini rekaman itu dicek bentuknya, lalu simulasinya diputar ulang dengan kelas hari itu → skor dihitung server.
*/
/** Batas aman (ujian 90 dtk; toilet menghentikan jam, jadi beri ruang). */
const BATAS = {
	/** Maksimal input per kiriman. */
	input: 4e3,
	/** Tick terakhir yang masuk akal (10 menit). */
	tick: 36e3,
	/** Kiriman telat setelah ganti hari masih diterima (menit). */
	telatMenit: 15,
	/** Input tahan/lepas lebih dari ini per detik rata-rata = kemungkinan bot/makro. */
	inputPerDetik: 12
};
const ID_SKILL = new Set(SKILL.map((s) => s.id));
const gagal = (pesan) => ({
	ok: false,
	pesan
});
/** Tanggal yang boleh dikirim sekarang: hari ini (WIB), atau kemarin kalau baru lewat tengah malam. */
function tanggalBoleh(sekarangMs) {
	const t = [tanggalWIB(sekarangMs)];
	const tadi = tanggalWIB(sekarangMs - BATAS.telatMenit * 6e4);
	if (tadi !== t[0]) t.push(tadi);
	return t;
}
function periksaKiriman(k, sekarangMs) {
	if (typeof k.tanggal !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(k.tanggal)) return gagal("tanggal tidak valid");
	const tanggal = k.tanggal;
	if (tanggal < "2026-12-01") return gagal("Ujian Harian belum dimulai di tanggal itu");
	if (!tanggalBoleh(sekarangMs).includes(tanggal)) return gagal("ujian harian tanggal itu sudah tutup");
	if (!Array.isArray(k.skill) || k.skill.length > 6) return gagal("daftar skill tidak valid");
	const skill = k.skill;
	if (!skill.every((s) => typeof s === "string" && ID_SKILL.has(s))) return gagal("ada skill yang tidak dikenal");
	if (new Set(skill).size !== skill.length) return gagal("skill dobel");
	if (!Array.isArray(k.rekaman) || k.rekaman.length > BATAS.input) return gagal("rekaman tidak valid");
	const rekaman = [];
	let tickLalu = 0;
	for (const m of k.rekaman) {
		if (!m || typeof m !== "object") return gagal("rekaman rusak");
		const { tick, jenis, slot } = m;
		if (typeof tick !== "number" || !Number.isInteger(tick) || tick < 0 || tick > BATAS.tick || tick < tickLalu) return gagal("rekaman rusak (tick)");
		tickLalu = tick;
		if (jenis === "tahan" || jenis === "lepas") rekaman.push({
			tick,
			jenis
		});
		else if (jenis === "skill") {
			if (typeof slot !== "number" || !Number.isInteger(slot) || slot < 0 || slot >= skill.length) return gagal("rekaman rusak (slot skill)");
			rekaman.push({
				tick,
				jenis,
				slot
			});
		} else return gagal("rekaman rusak (jenis)");
	}
	const st = putarUlang(konfigHarian(tanggal, skill), rekaman, BATAS.tick);
	if (!st.selesai) return gagal("rekaman tidak sampai ujian selesai");
	const nilai = Math.round(st.nilai);
	const curigaMaks = Math.round(st.curigaMaks);
	let alasan = null;
	if (rekaman.filter((m) => m.jenis !== "skill").length / Math.max(1, st.tick / 60) > BATAS.inputPerDetik) alasan = "tombol terlalu cepat (makro?)";
	else if (nilai >= 90 && curigaMaks < 10) alasan = "nilai tinggi tanpa curiga sama sekali";
	return {
		ok: true,
		tanggal,
		skill,
		rekaman,
		nilai,
		curigaMaks,
		hasil: st.selesai,
		skillDipakai: st.skill.filter((s) => s.dipakai > 0).length,
		detikNyontek: Math.round(st.statistik.detikNyontek),
		ditahan: alasan !== null,
		alasan
	};
}
// supabase/sumber/logika.ts
/**
* Logika Edge Function `anti-remed` (tanpa Deno, tanpa fetch) → bisa dites di Node: `npm run uji:sim`.
* Database disuntik lewat antarmuka `Db` (asli: db-rest.ts → PostgREST Supabase; tes: memori).
*
* Aksi (POST JSON { aksi, ... }):
*   daftar    { nama, kode?, kelas? }                → { id, token, kode, kodeTemen, nama, kelas }
*   pulihkan  { kode }                               → sama seperti daftar (token baru)
*   ubah      { id, token, nama?, kelas? }           → { nama, kelas }
*   kirim     { id, token, tanggal, skill, rekaman } → { nilai, curigaMaks, hasil, peringkat, jumlah, ditahan, pesan? }
*   papan     { tanggal, jenis, id?, kelas?, temen? } → { baris: [{ peringkat, nama, nilai, kamu? }], jumlah }
*/
const ok = (isi) => ({
	status: 200,
	isi
});
const salah = (status, pesan) => ({
	status,
	isi: { pesan }
});
async function sha256(teks) {
	const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(teks));
	return Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");
}
function acak(n) {
	const buf = new Uint32Array(n);
	crypto.getRandomValues(buf);
	return Array.from(buf, (v) => HURUF_KODE[v % 32]).join("");
}
function token() {
	const b = /* @__PURE__ */ new Uint8Array(24);
	crypto.getRandomValues(b);
	return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
}
const teks = (v, maks = 200) => typeof v === "string" ? v.slice(0, maks) : "";
const garam = (kode) => `antiremed-pulih:${kode}`;
/** Buat penangan aksi. `sekarang` disuntik biar bisa dites. */
function buatLayanan(db, sekarang = Date.now) {
	async function cekToken(id, tkn) {
		if (typeof id !== "string" || typeof tkn !== "string" || !/^[0-9a-f-]{36}$/i.test(id)) return null;
		const p = await db.pemainDariId(id);
		return p && p.hash_token === await sha256(tkn) ? p : null;
	}
	async function akunBaru(p, tkn, kode) {
		return {
			id: p.id,
			token: tkn,
			kode,
			kodeTemen: p.kode_temen,
			nama: p.nama,
			kelas: p.kelas
		};
	}
	async function daftar(b) {
		const nama = rapikanNama(teks(b.nama, 40)) ?? `anak_baru${Math.floor(Math.random() * 900 + 100)}`;
		const kelas = rapikanKelas(teks(b.kelas, 20));
		const usul = teks(b.kode, 6).toUpperCase();
		for (let coba = 0; coba < 5; coba++) {
			const kode = coba === 0 && new RegExp(`^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$`).test(usul) ? usul : acak(6);
			const tkn = token();
			const p = await db.tambahPemain({
				nama,
				kelas,
				kode_temen: acak(5),
				hash_token: await sha256(tkn),
				hash_pulih: await sha256(garam(kode))
			});
			if (p !== "bentrok") return ok(await akunBaru(p, tkn, kode));
		}
		return salah(503, "server lagi sibuk, coba lagi");
	}
	async function pulihkan(b) {
		const kode = teks(b.kode, 6).toUpperCase();
		if (!/^[A-Z0-9]{6}$/.test(kode)) return salah(400, "kode pemulihan harus 6 huruf/angka");
		const p = await db.pemainDariPulih(await sha256(garam(kode)));
		if (!p) return salah(404, "kode pemulihan nggak ketemu");
		const tkn = token();
		await db.ubahPemain(p.id, { hash_token: await sha256(tkn) });
		return ok(await akunBaru(p, tkn, kode));
	}
	async function ubah(b) {
		const p = await cekToken(b.id, b.token);
		if (!p) return salah(401, "akun tidak dikenal, coba pulihkan pakai kode");
		const data = {};
		if (typeof b.nama === "string") {
			const n = rapikanNama(b.nama);
			if (!n) return salah(400, "nama itu nggak boleh");
			data.nama = n;
		}
		if (typeof b.kelas === "string") data.kelas = rapikanKelas(b.kelas);
		if (Object.keys(data).length) await db.ubahPemain(p.id, data);
		return ok({
			nama: data.nama ?? p.nama,
			kelas: data.kelas ?? p.kelas
		});
	}
	async function kirim(b) {
		const p = await cekToken(b.id, b.token);
		if (!p) return salah(401, "akun tidak dikenal, coba pulihkan pakai kode");
		const h = periksaKiriman({
			tanggal: b.tanggal,
			skill: b.skill,
			rekaman: b.rekaman
		}, sekarang());
		if (!h.ok) return salah(400, h.pesan);
		const hasil = await db.tambahSkor({
			pemain_id: p.id,
			tanggal: h.tanggal,
			nilai: h.nilai,
			curiga_maks: h.curigaMaks,
			hasil: h.hasil,
			skill: h.skill,
			skill_dipakai: h.skillDipakai,
			detik_nyontek: h.detikNyontek,
			rekaman: h.rekaman,
			ditahan: h.ditahan,
			alasan: h.alasan
		});
		const s = hasil === "sudah" ? await db.skorPemain(p.id, h.tanggal) : null;
		const nilai = s?.nilai ?? h.nilai;
		const curiga = s?.curiga_maks ?? h.curigaMaks;
		const ditahan = s?.ditahan ?? h.ditahan;
		const atas = await db.lebihBaik(h.tanggal, nilai, curiga, {});
		const { jumlah } = await db.papan(h.tanggal, {}, 0);
		return ok({
			nilai,
			curigaMaks: curiga,
			hasil: s?.hasil ?? h.hasil,
			peringkat: ditahan ? null : atas + 1,
			jumlah,
			ditahan,
			pesan: hasil === "sudah" ? "percobaan resmi hari ini sudah tercatat, yang ini dihitung latihan" : void 0
		});
	}
	async function papan(b) {
		const tanggal = teks(b.tanggal, 10);
		if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) return salah(400, "tanggal tidak valid");
		const jenis = b.jenis === "kelas" || b.jenis === "temen" ? b.jenis : "semua";
		const id = typeof b.id === "string" && /^[0-9a-f-]{36}$/i.test(b.id) ? b.id : null;
		let saring = {};
		if (jenis === "kelas") {
			const kelas = rapikanKelas(teks(b.kelas, 20));
			if (!kelas) return ok({
				baris: [],
				jumlah: 0
			});
			saring = { kelas };
		} else if (jenis === "temen") {
			const kode = Array.isArray(b.temen) ? b.temen.filter((k) => typeof k === "string" && /^[A-Z0-9]{5}$/.test(k)).slice(0, 50) : [];
			const ids = kode.length ? await db.idDariKodeTemen(kode) : [];
			if (id) ids.push(id);
			if (!ids.length) return ok({
				baris: [],
				jumlah: 0
			});
			saring = { ids };
		}
		const r = await db.papan(tanggal, saring, 10);
		const baris = [];
		let lalu = null;
		r.baris.forEach((x, i) => {
			const peringkat = lalu && lalu.nilai === x.nilai && lalu.curiga_maks === x.curiga_maks ? baris[i - 1].peringkat : i + 1;
			baris.push({
				peringkat,
				nama: x.nama,
				nilai: x.nilai,
				...x.pemain_id === id ? { kamu: true } : {}
			});
			lalu = x;
		});
		if (id && !r.baris.some((x) => x.pemain_id === id)) {
			const s = await db.skorPemain(id, tanggal);
			const p = s && !s.ditahan ? await db.pemainDariId(id) : null;
			if (s && p) baris.push({
				peringkat: await db.lebihBaik(tanggal, s.nilai, s.curiga_maks, saring) + 1,
				nama: p.nama,
				nilai: s.nilai,
				kamu: true
			});
		}
		return ok({
			baris,
			jumlah: r.jumlah
		});
	}
	const aksi = {
		daftar,
		pulihkan,
		ubah,
		kirim,
		papan
	};
	return async function layani(isi) {
		if (!isi || typeof isi !== "object") return salah(400, "isi permintaan harus JSON");
		const b = isi;
		const f = typeof b.aksi === "string" ? aksi[b.aksi] : void 0;
		if (!f) return salah(400, "aksi tidak dikenal");
		try {
			return await f(b);
		} catch (e) {
			console.error(e);
			return salah(500, "server error");
		}
	};
}
// supabase/sumber/db-rest.ts
function dbRest(urlProyek, kunci) {
	const dasar = `${urlProyek.replace(/\/$/, "")}/rest/v1`;
	const kepala = {
		apikey: kunci,
		"Content-Type": "application/json",
		...kunci.startsWith("eyJ") ? { Authorization: `Bearer ${kunci}` } : {}
	};
	async function minta(jalur, init = {}) {
		return await fetch(`${dasar}/${jalur}`, {
			method: init.method ?? "GET",
			headers: {
				...kepala,
				...init.prefer ? { Prefer: init.prefer } : {}
			},
			body: init.body === void 0 ? void 0 : JSON.stringify(init.body)
		});
	}
	async function json(r) {
		if (!r.ok) throw new Error(`PostgREST ${r.status}: ${await r.text()}`);
		return await r.json();
	}
	/** Jumlah baris dari header Content-Range ("0-9/123" atau "*\/0"). */
	const jumlahDari = (r) => Number(r.headers.get("content-range")?.split("/")[1] ?? 0) || 0;
	const e = encodeURIComponent;
	const daftarIn = (xs) => `(${xs.map((x) => `"${x.replace(/"/g, "")}"`).join(",")})`;
	/** Filter papan. Kelas lewat embed inner join ke tabel pemain. */
	function filter(tanggal, s) {
		let q = `tanggal=eq.${e(tanggal)}&ditahan=is.false`;
		let pilih = "pemain_id,nilai,curiga_maks,pemain(nama)";
		if (s.kelas) {
			pilih = "pemain_id,nilai,curiga_maks,pemain!inner(nama,kelas)";
			q += `&pemain.kelas=eq.${e(s.kelas)}`;
		}
		if (s.ids) q += `&pemain_id=in.${e(daftarIn(s.ids))}`;
		return {
			pilih,
			q
		};
	}
	return {
		async tambahPemain(p) {
			const r = await minta("pemain", {
				method: "POST",
				body: p,
				prefer: "return=representation"
			});
			if (r.status === 409) return "bentrok";
			const [baris] = await json(r);
			return baris;
		},
		async pemainDariId(id) {
			return (await json(await minta(`pemain?id=eq.${e(id)}&select=*`)))[0] ?? null;
		},
		async pemainDariPulih(hash) {
			return (await json(await minta(`pemain?hash_pulih=eq.${e(hash)}&select=*`)))[0] ?? null;
		},
		async idDariKodeTemen(kode) {
			return (await json(await minta(`pemain?kode_temen=in.${e(daftarIn(kode))}&select=id`))).map((x) => x.id);
		},
		async ubahPemain(id, data) {
			await json(await minta(`pemain?id=eq.${e(id)}`, {
				method: "PATCH",
				body: data,
				prefer: "return=representation"
			}));
		},
		async tambahSkor(s) {
			const r = await minta("skor", {
				method: "POST",
				body: s,
				prefer: "return=minimal"
			});
			if (r.status === 409) return "sudah";
			if (!r.ok) throw new Error(`PostgREST ${r.status}: ${await r.text()}`);
			return "ok";
		},
		async skorPemain(id, tanggal) {
			return (await json(await minta(`skor?pemain_id=eq.${e(id)}&tanggal=eq.${e(tanggal)}&select=*`)))[0] ?? null;
		},
		async papan(tanggal, saring, batas) {
			const { pilih, q } = filter(tanggal, saring);
			const r = await minta(`skor?select=${e(pilih)}&${q}&order=nilai.desc,curiga_maks.asc,dibuat.asc&limit=${Math.max(1, batas)}`, { prefer: "count=exact" });
			const baris = await json(r);
			return {
				baris: batas > 0 ? baris.map((x) => ({
					pemain_id: x.pemain_id,
					nama: x.pemain?.nama ?? "?",
					nilai: x.nilai,
					curiga_maks: x.curiga_maks
				})) : [],
				jumlah: jumlahDari(r)
			};
		},
		async lebihBaik(tanggal, nilai, curiga, saring) {
			const { pilih, q } = filter(tanggal, saring);
			const atau = `or=(nilai.gt.${nilai},and(nilai.eq.${nilai},curiga_maks.lt.${curiga}))`;
			const r = await minta(`skor?select=${e(pilih)}&${q}&${atau}&limit=1`, { prefer: "count=exact" });
			await json(r);
			return jumlahDari(r);
		}
	};
}
// supabase/sumber/anti-remed.ts
/**
* Edge Function `anti-remed` (Deno, Supabase). SUMBER — yang di-deploy adalah hasil bundel satu file:
*   npm run supabase:bundel   →   supabase/functions/anti-remed/index.ts
* (Bundel berisi simulasi dari src/sim, jadi server memutar ulang ujian persis seperti di game.)
*
* Rahasia yang dipakai (otomatis ada di Supabase, tidak perlu diisi manual):
*   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
* Kalau proyek kamu cuma punya kunci baru "sb_secret_...", tambahkan secret KUNCI_RAHASIA berisi kunci itu.
*/
function kunciServer() {
	const k = Deno.env.get("KUNCI_RAHASIA") ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
	if (k) return k;
	try {
		const semua = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
		return Object.values(semua)[0] ?? "";
	} catch {
		return "";
	}
}
const CORS = {
	"Access-Control-Allow-Origin": "*",
	"Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
	"Access-Control-Allow-Methods": "POST, OPTIONS"
};
const layani = buatLayanan(dbRest(Deno.env.get("SUPABASE_URL") ?? "", kunciServer()));
Deno.serve(async (req) => {
	if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
	if (req.method !== "POST") return new Response(JSON.stringify({ pesan: "pakai POST" }), {
		status: 405,
		headers: {
			...CORS,
			"Content-Type": "application/json"
		}
	});
	const isi = await req.json().catch(() => null);
	const j = await layani(isi);
	return new Response(JSON.stringify(j.isi), {
		status: j.status,
		headers: {
			...CORS,
			"Content-Type": "application/json"
		}
	});
});
