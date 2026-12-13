/**
 * Edge Function `anti-remed` (Deno, Supabase). SUMBER — yang di-deploy adalah hasil bundel satu file:
 *   npm run supabase:bundel   →   supabase/functions/anti-remed/index.ts
 * (Bundel berisi simulasi dari src/sim, jadi server memutar ulang ujian persis seperti di game.)
 *
 * Rahasia yang dipakai (otomatis ada di Supabase, tidak perlu diisi manual):
 *   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 * Kalau proyek kamu cuma punya kunci baru "sb_secret_...", tambahkan secret KUNCI_RAHASIA berisi kunci itu.
 */
import { buatLayanan } from './logika.ts';
import { dbRest } from './db-rest.ts';

declare const Deno: {
  env: { get(k: string): string | undefined };
  serve(f: (r: Request) => Response | Promise<Response>): unknown;
};

function kunciServer(): string {
  const k = Deno.env.get('KUNCI_RAHASIA') ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (k) return k;
  // format baru: SUPABASE_SECRET_KEYS = {"default":"sb_secret_..."}
  try {
    const semua = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}') as Record<string, string>;
    return Object.values(semua)[0] ?? '';
  } catch {
    return '';
  }
}

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const layani = buatLayanan(dbRest(Deno.env.get('SUPABASE_URL') ?? '', kunciServer()));

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return new Response(JSON.stringify({ pesan: 'pakai POST' }), { status: 405, headers: { ...CORS, 'Content-Type': 'application/json' } });
  const isi = await req.json().catch(() => null);
  const j = await layani(isi);
  return new Response(JSON.stringify(j.isi), { status: j.status, headers: { ...CORS, 'Content-Type': 'application/json' } });
});
