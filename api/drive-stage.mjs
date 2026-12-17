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
 const digest = body;
 const headers = 'host;x-amz-content-sha256;x-amz-date';
 const canonical = [method, uri, '', 'host:' + host + '\nx-amz-content-sha256:' + digest + '\nx-amz-date:' + stamp + '\n', headers, digest].join('\n');
 const signingKey = hmac(hmac(hmac(hmac('AWS4' + R2_SECRET_ACCESS_KEY, day), 'auto'), 's3'), 'aws4_request');
 const signature = hmac(signingKey, ['AWS4-HMAC-SHA256', stamp, scope, hash(canonical)].join('\n')).toString('hex');
 return {url:'https://'+host+uri,
  
  headers: {
   'x-amz-content-sha256': digest, 'x-amz-date': stamp,
   Authorization: 'AWS4-HMAC-SHA256 Credential=' + R2_ACCESS_KEY_ID + '/' + scope + ', SignedHeaders=' + headers + ', Signature=' + signature
  }
 };
}

export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST'||hash(req.headers.authorization||'')!=='ddce9e68c9b26528395b8c4a4d5833c2fd0a23e92873037290618519e8faa6fb' ||Date.now()>1797537884000)return res.status(403).end();
 const {digest,method,ext}=req.body;
 if(!/^[a-f0-9]{64}$/.test(digest)||!['PUT','HEAD'].includes(method))return res.status(400).end();
 const path='private/drive-20261217/'+digest+(ext==='mp4'?'.mp4':'.zip');
 return res.json(await object(method,path,method==='PUT'?digest:hash('')));
}
