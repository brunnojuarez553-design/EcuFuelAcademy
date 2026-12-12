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

export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');
 if(req.method!=='POST')return res.status(405).end();
 const auth=req.headers.authorization;
 if(!auth?.startsWith('Bearer '))return res.status(401).end();
 const db=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_PUBLISHABLE_KEY,{
  global:{headers:{Authorization:auth}},auth:{persistSession:false,autoRefreshToken:false}
 });
 const {action,id,name,data}=req.body||{};
 if(typeof id!=='string'||!uuid.test(id))return res.status(400).end();
 try{
  if(action==='upload'){
   const {data:{user}}=await db.auth.getUser(auth.slice(7));if(!user)return res.status(401).end();const {data:staff}=await db.from('admin_users').select('user_id').eq('user_id',user.id).limit(1);
   if(!staff?.length)return res.status(403).end();
   const {data:lesson}=await db.from('lessons').select('id').eq('id',id).maybeSingle();
   if(!lesson||typeof name!=='string'||!name.trim()||name.length>160||typeof data!=='string'||data.length>maxBytes*4/3||!/^[A-Za-z0-9+/]+={0,2}$/.test(data))return res.status(400).end();
   const bytes=Buffer.from(data,'base64'),resource=randomUUID();
   if(!bytes.length||bytes.length>maxBytes)return res.status(413).end();
   const path='academy/'+id+'/'+resource;
   const saved=await object('PUT',path,bytes);
   await saved.body?.cancel();
   if(!saved.ok)return res.status(502).end();
   const {error}=await db.from('academy_resources').insert({id:resource,lesson_id:id,kind:'material',label:name.trim(),size_bytes:bytes.length});
   if(error){await object('DELETE',path);return res.status(409).end()}
   return res.status(201).json({id:resource});
  }
  const {data:r}=await db.from('academy_resources').select('*').eq('id',id).maybeSingle();
  if(!r)return res.status(404).end();
  if(action==='player'&&r.kind==='video'){
   const {BUNNY_LIBRARY_ID:library,BUNNY_TOKEN_KEY:key}=process.env;
   if(!key||!/^\d+$/.test(library))return res.status(503).end();
   const expires=Math.floor(Date.now()/1000)+600;
   const token=hash(key+r.video_id+expires);
   return res.json({url:'https://player.mediadelivery.net/embed/'+library+'/'+r.video_id+'?token='+token+'&expires='+expires+'&autoplay=false'});
  }
  if(action!=='download'||r.kind!=='material')return res.status(400).end();
  const upstream=await object('GET','academy/'+r.lesson_id+'/'+r.id);
  if(!upstream.ok||Number(upstream.headers.get('content-length'))!==r.size_bytes){await upstream.body?.cancel();return res.status(502).end()}
  res.setHeader('Content-Type','application/octet-stream');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Content-Disposition','attachment');
  return res.send(Buffer.from(await upstream.arrayBuffer()));
 }catch{return res.status(502).end()}
}
