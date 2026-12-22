import { extractOriginal } from './admin-stock-download.mjs';
import { createHash, createHmac } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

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
  method, body, signal: AbortSignal.timeout(240000),
  headers: {
   'x-amz-content-sha256': digest, 'x-amz-date': stamp,
   Authorization: 'AWS4-HMAC-SHA256 Credential=' + R2_ACCESS_KEY_ID + '/' + scope + ', SignedHeaders=' + headers + ', Signature=' + signature
  }
 });
}

// The authorization RPC is evaluated on every issuance. The URL grants GET
// only for the verified object and is valid for five minutes.
export function signedDownload(path, now=new Date()){
 const {R2_ACCOUNT_ID:account,R2_ACCESS_KEY_ID:access,R2_SECRET_ACCESS_KEY:secret}=process.env;
 if(!account||!access||!secret)throw Error('Storage unavailable');
 const host=account+'.r2.cloudflarestorage.com',uri='/ecu-fuel-academy/'+path;
 const stamp=now.toISOString().replace(/[:-]|\.\d{3}/g,''),day=stamp.slice(0,8),scope=day+'/auto/s3/aws4_request';
 const query='X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential='+encodeURIComponent(access+'/'+scope)+'&X-Amz-Date='+stamp+'&X-Amz-Expires=300&X-Amz-SignedHeaders=host';
 const canonical=['GET',uri,query,'host:'+host+'\n','host','UNSIGNED-PAYLOAD'].join('\n');
 const signingKey=hmac(hmac(hmac(hmac('AWS4'+secret,day),'auto'),'s3'),'aws4_request');
 const signature=hmac(signingKey,['AWS4-HMAC-SHA256',stamp,scope,hash(canonical)].join('\n')).toString('hex');
 return 'https://'+host+uri+'?'+query+'&X-Amz-Signature='+signature;
}

import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');
 if(req.method!=='POST')return res.status(405).end();
 const auth=req.headers.authorization;
 if(!auth?.startsWith('Bearer '))return res.status(401).end();
 const id=req.body?.asset;
 if(typeof id!=='string'||!uuid.test(id))return res.status(400).end();
 const db=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_PUBLISHABLE_KEY,{global:{headers:{Authorization:auth}},auth:{persistSession:false,autoRefreshToken:false}});
 const {data,error}=await db.rpc('efa_downloads',{asset:id});
 const file=data?.[0];
 if(!error && file?.file_id===id && file.storage_path==='stock-ref/'+id){
  const result=await db.rpc('efa_stock_entry',{asset:id});
  if(result.error||result.data?.length!==1)return res.status(403).end();
  try{
   const bytes=await extractOriginal(result.data[0]);
   if(bytes.length!==Number(file.bytes))return res.status(502).end();
   res.setHeader('Content-Type','application/octet-stream');
   res.setHeader('X-Content-Type-Options','nosniff');
   res.setHeader('Content-Disposition','attachment; filename="'+file.filename.replace(/[^a-zA-Z0-9._ -]/g,'_')+'"');
   return res.status(200).send(bytes);
  }catch{return res.status(502).end()}
 }
 if(error||!file||file.file_id!==id||! /^(software|catalog)\/[\w-]+\/[\w.-]+$/.test(file.storage_path)||file.storage_path.includes('..'))return res.status(403).end();
 if(req.body?.direct===true){
  try{
   const head=await object('HEAD',file.storage_path);
   if(!head.ok||Number(head.headers.get('content-length'))!==Number(file.bytes))return res.status(502).end();
   const filename=file.filename.replace(/[^a-zA-Z0-9._ -]/g,'_');
   const attachment=head.headers.get('content-disposition')==='attachment; filename="'+filename+'"';
   return res.status(200).json({url:signedDownload(file.storage_path),bytes:Number(file.bytes),attachment});
  }catch{return res.status(502).end()}
 }
 // Compatibility for older clients and browsers without direct GET CORS.
 const r=await object('GET',file.storage_path);
 if(!r.ok||Number(r.headers.get('content-length'))!==Number(file.bytes)){await r.body?.cancel();return res.status(502).end()}
 res.setHeader('Content-Type','application/octet-stream');
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Content-Disposition','attachment; filename="'+file.filename.replace(/[^a-zA-Z0-9._ -]/g,'_')+'"');
 res.flushHeaders();
 await pipeline(Readable.fromWeb(r.body),res);
}