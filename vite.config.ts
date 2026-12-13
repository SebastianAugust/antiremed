import { defineConfig } from 'vite';

// Alamat game buat preview link (og:image butuh URL lengkap). Bisa diganti lewat .env / env Vercel.
process.env.VITE_URL_GAME ??= 'https://antiremed.vercel.app';

export default defineConfig({
  base: './',
  server: { port: 5173, open: true },
  build: { target: 'es2022', chunkSizeWarningLimit: 2000 },
});
