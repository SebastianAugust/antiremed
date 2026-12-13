// Lembar kontak semua pose dosen (buat dicek mata). node tools/uji/lembar-dosen.ts <out.html>
import { svgDosen } from '../../src/gambar/dosen.ts';
const [, , out, dari = '0', sampai = '99'] = (globalThis as unknown as { process: { argv: string[] } }).process.argv;
const pose = (k: string) => k.split('-')[2];
const semua = svgDosen().filter((d) => !d.key.endsWith('besar'));
const nama = [...new Set(semua.map((d) => pose(d.key)))].slice(+dari, +sampai);
const defs = semua.filter((d) => nama.includes(pose(d.key)));
const sel = defs.map((d) => `<figure><img src="data:image/svg+xml;base64,${btoa(d.svg)}"><figcaption>${d.key}</figcaption></figure>`).join('');
const html = `<body style="margin:0;background:#FBF6EA;font:11px sans-serif;display:grid;grid-template-columns:repeat(${nama.length},130px)">${sel}<style>figure{margin:0}img{width:130px}</style></body>`;
// @ts-ignore: node only
(await import('node:fs')).writeFileSync(out, html);
