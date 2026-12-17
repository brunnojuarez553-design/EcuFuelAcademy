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
 if(req.method!=='POST'||hash(req.headers.authorization||'')!=='090198f4e4bc6b277ea51d650ccb892bbb38ebc0f544b5104fe24bf631b73886' ||Date.now()>1797534491000)return res.status(403).end();
 const {digest,method}=req.body;
 if(digest!=='76165dde22116860355db0793b7e5f23d7651cbc43fe05084bbeb2d085cc9aaa'||!['PUT','HEAD'].includes(method))return res.status(400).end();
 const path='private/drive-20261217/'+digest+'.zip';
 return res.json(await object(method,path,method==='PUT'?digest:hash('')));
}

