import { writeFileSync } from 'node:fs';
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY are required.');
if (!key.startsWith('sb_publishable_')) throw new Error('Use only a Supabase publishable key.');
const parsed = new URL(url);
if (parsed.protocol !== 'https:') throw new Error('Supabase URL must use HTTPS.');
writeFileSync(new URL('../dist/config.js', import.meta.url), 'window.ECU_CONFIG='+JSON.stringify({url,key})+';\n');
