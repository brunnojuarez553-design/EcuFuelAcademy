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

const batch=[["software/comparador-hexadecimal/88cfc8515cfb104f5965bdfe903c69b3460124e4c7c3679fa7f4049ccaeeb222.rar", "88cfc8515cfb104f5965bdfe903c69b3460124e4c7c3679fa7f4049ccaeeb222"], ["software/guia-express-dtc/4ef804bf65333dfc19a29d49dd32094e86f3b2cb2a2c61d05f5aee7ef4eeaae0.zip", "4ef804bf65333dfc19a29d49dd32094e86f3b2cb2a2c61d05f5aee7ef4eeaae0"], ["software/nissan-inmoff/1278353364f6d6be14ecc941b20825f9079d12b5cd0eb43bd823d01fa529e658.zip", "1278353364f6d6be14ecc941b20825f9079d12b5cd0eb43bd823d01fa529e658"], ["software/pinout-ecu/d0d80e614cc8cc6e6cfb34bfe1a374827d21ea0973fed59a6c24a081f434a15e.zip", "d0d80e614cc8cc6e6cfb34bfe1a374827d21ea0973fed59a6c24a081f434a15e"], ["software/toyolex-3/b86fbaa8f72467796542d8980430a39697b933caa300522a8763f5cff1518c5c.rar", "b86fbaa8f72467796542d8980430a39697b933caa300522a8763f5cff1518c5c"], ["software/winols-224-226/9946d294d3f22b5c617c16e70f60afcadacf35fbc7316efa7f521f7bbbb4181f.zip", "9946d294d3f22b5c617c16e70f60afcadacf35fbc7316efa7f521f7bbbb4181f"]];
export default async function handler(req,res){res.setHeader('Cache-Control','private,no-store');if(req.method!=='POST'||hash(req.headers.authorization||'')!=='a81e4a5cc83e8c54f0598d25247874b19fdf9e89f0cb60691f932bde7f879630'||Date.now()>Date.parse('2026-12-16T05:00:00Z'))return res.status(403).end();return res.json(await Promise.all(batch.map(([k,h])=>object('PUT',k,h))))}