import { createHash, createHmac, randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

const maxBytes = 3 * 1024 * 1024;
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const hash = value => createHash('sha256').update(value).digest('hex');
const hmac = (key, value) => createHmac('sha256', key).update(value).digest();

async function object(method, path, body) {
 const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = process.env;
 const host = R2_ACCOUNT_ID + '.r2.cloudflarestorage.com';
 const uri = '/ecu-fuel-academy/' + path;
 const stamp = new Date().toISOString().replace(/[:-]|\.\d{3}/g, '');
 const day = stamp.slice(0, 8);
 const scope = day + '/auto/s3/aws4_request';
 const digest = hash(body ?? '');
 const headers = 'host;x-amz-content-sha256;x-amz-date';
 const canonical = [method, uri, '', 'host:' + host + '\nx-amz-content-sha256:' + digest + '\nx-amz-date:' + stamp + '\n', headers, digest].join('\n');
 const signingKey = hmac(hmac(hmac(hmac('AWS4' + R2_SECRET_ACCESS_KEY, day), 'auto'), 's3'), 'aws4_request');
 const signature = hmac(signingKey, ['AWS4-HMAC-SHA256', stamp, scope, hash(canonical)].join('\n')).toString('hex');
 return fetch('https://' + host + uri, {
  method, body, signal: AbortSignal.timeout(12000),
  headers: {
   'x-amz-content-sha256': digest, 'x-amz-date': stamp,
   Authorization: 'AWS4-HMAC-SHA256 Credential=' + R2_ACCESS_KEY_ID + '/' + scope + ', SignedHeaders=' + headers + ', Signature=' + signature
  }
 });
}

export default async function handler(req, res) {
 res.setHeader('Cache-Control', 'private, no-store');
 if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).end(); }
 const authorization = req.headers.authorization;
 if (typeof authorization !== 'string' || !authorization.startsWith('Bearer ')) return res.status(401).end();
 const { action, requestId, assetId: downloadId, purpose, name, data } = req.body || {};
 if (typeof requestId !== 'string' || !uuid.test(requestId)) return res.status(400).end();

 const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY, {
  global: { headers: { Authorization: authorization } },
  auth: { persistSession: false, autoRefreshToken: false }
 });
 const { data: request, error } = await db.from('technical_requests').select('id,status').eq('id', requestId).maybeSingle();
 if (error || !request) return res.status(403).end();
 if (!process.env.R2_ACCOUNT_ID || !process.env.R2_ACCESS_KEY_ID || !process.env.R2_SECRET_ACCESS_KEY) return res.status(503).end();

 try {
  if (action === 'download' && typeof downloadId === 'string' && uuid.test(downloadId)) {
   const { data: rows, error: lookupError } = await db.rpc('list_request_files', { p_request: requestId });
   if (lookupError) return res.status(403).end();
   const file = rows.find(row => row.id === downloadId);
   if (!file) return res.status(404).end();
   const upstream = await object('GET', 'requests/' + requestId + '/' + downloadId);
   const length = Number(upstream.headers.get('content-length'));
   if (!upstream.ok || length !== Number(file.size_bytes) || length > maxBytes) {
    await upstream.body?.cancel();
    return res.status(upstream.status === 404 ? 404 : 502).end();
   }
   res.setHeader('Content-Type', 'application/octet-stream');
   res.setHeader('X-Content-Type-Options', 'nosniff');
   res.setHeader('Content-Disposition', 'attachment; filename="' + file.label.replace(/[^a-zA-Z0-9._ -]/g, '_') + '"');
   const payload=Buffer.from(await upstream.arrayBuffer());
   if(file.purpose==='delivery'){
    try{await db.rpc('log_delivery_download',{ticket:requestId,file_id:downloadId})}catch{}
   }
   return res.status(200).send(payload);
  }

  if (action !== 'upload' || !['input', 'delivery', 'chat'].includes(purpose) ||
      typeof name !== 'string' || !name.trim() || name.length > 180 ||
      typeof data !== 'string' || data.length > maxBytes * 4 / 3 + 4 ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) return res.status(400).end();
  const bytes = Buffer.from(data, 'base64');
  if (!bytes.length || bytes.length > maxBytes) return res.status(413).end();

  const assetId = randomUUID();
  const params = { p_request: requestId, p_asset: assetId, p_purpose: purpose, p_label: name.trim(), p_size: bytes.length };
  const { error: authError } = await db.rpc('check_request_file_upload', params);
  if (authError) return res.status(403).end();
  const path = 'requests/' + requestId + '/' + assetId;
  const upstream = await object('PUT', path, bytes);
  await upstream.body?.cancel();
  if (!upstream.ok) return res.status(502).end();
  const { error: writeError } = await db.rpc('register_request_file', params);
  if (writeError) {
   if (writeError.code === '42501') {
    const cleanup = await object('DELETE', path);
    await cleanup.body?.cancel();
   }
   return res.status(409).end();
  }
  return res.status(201).json({ id: assetId });
 } catch {
  return res.status(502).end();
 }
}
