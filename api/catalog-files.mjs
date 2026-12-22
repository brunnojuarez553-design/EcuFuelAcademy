import { directUpload } from '../lib/direct-r2-upload.mjs';
import { createHash, createHmac, randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

const maxBytes = 3 * 1024 * 1024;
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const hash = value => createHash('sha256').update(value).digest('hex');
const hmac = (key, value) => createHmac('sha256', key).update(value).digest();

async function object(method, path, body, query='',filename) {
 const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = process.env;
 const host = R2_ACCOUNT_ID + '.r2.cloudflarestorage.com';
 const uri = '/ecu-fuel-academy/' + path;
 const stamp = new Date().toISOString().replace(/[:-]|\.\d{3}/g, '');
 const day = stamp.slice(0, 8);
 const scope = day + '/auto/s3/aws4_request';
 const digest = hash(body ?? '');
 const headers = 'host;x-amz-content-sha256;x-amz-date';
 const canonical = [method, uri, query, 'host:' + host + '\nx-amz-content-sha256:' + digest + '\nx-amz-date:' + stamp + '\n', headers, digest].join('\n');
 const signingKey = hmac(hmac(hmac(hmac('AWS4' + R2_SECRET_ACCESS_KEY, day), 'auto'), 's3'), 'aws4_request');
 const signature = hmac(signingKey, ['AWS4-HMAC-SHA256', stamp, scope, hash(canonical)].join('\n')).toString('hex');
 return fetch('https://' + host + uri + (query?'?'+query:''), {
  method, body, signal: AbortSignal.timeout(30000),
  headers: {
   ...(query==='uploads='?{'Content-Type':'application/octet-stream',...(filename?{'Content-Disposition':'attachment; filename="'+filename.replace(/[^a-zA-Z0-9._ -]/g,'_')+'"'}:{})}:{}),
   'x-amz-content-sha256': digest, 'x-amz-date': stamp,
   Authorization: 'AWS4-HMAC-SHA256 Credential=' + R2_ACCESS_KEY_ID + '/' + scope + ', SignedHeaders=' + headers + ', Signature=' + signature
  }
 });
}

export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 const auth=req.headers.authorization;
 if(req.method!=='POST'||!auth?.startsWith('Bearer '))return res.status(401).end();
 const db=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_PUBLISHABLE_KEY,{global:{headers:{Authorization:auth}},auth:{persistSession:false}});
 const {data:{user}}=await db.auth.getUser(auth.slice(7));
 if(!user)return res.status(401).end();
 const {data:admin}=await db.from('admin_users').select('user_id').eq('user_id',user.id).maybeSingle();
 if(!admin)return res.status(403).end();
 const {pid,key,action,upload,part,first,data,tags}=req.body||{};
 if(typeof pid!=='string'||!uuid.test(pid))return res.status(400).end();
 if(['direct-start','direct-part','direct-finish','direct-abort'].includes(action))return directUpload({
  req,res,scope:'catalog',user:user.id,target:pid,object,
  maxBytes:1073741824,nameLimit:200,pathFor:key=>'catalog/'+pid+'/'+key,
  exists:async()=>!!(await db.from('products').select('id').eq('id',pid).maybeSingle()).data
 });
 if(typeof key!=='string'||!uuid.test(key))return res.status(400).end();
 const path='catalog/'+pid+'/'+key;
 const check=async(...args)=>{const r=await object(...args);if(!r.ok)throw Error();return r};
 try{
 if(action==='start'){
 const xml=await (await check('POST',path,'','uploads=')).text();
 const id=xml.match(/<UploadId>([^<]+)</)?.[1];if(!id)throw Error();
 return res.json({id})
 }
 if(typeof upload!=='string'||!upload||upload.length>1024)return res.status(400).end();
 const q='uploadId='+encodeURIComponent(upload);
 if(action==='finish'){
 if(!Array.isArray(tags)||!tags.length||tags.length>172||tags.some(t=>!/^"[a-f0-9]+"$/i.test(t)))throw Error();
 const xml='<CompleteMultipartUpload>'+tags.map((t,i)=>'<Part><PartNumber>'+(i+1)+'</PartNumber><ETag>'+t+'</ETag></Part>').join('')+'</CompleteMultipartUpload>';
 if(!(await (await check('POST',path,xml,q)).text()).includes('CompleteMultipartUploadResult'))throw Error();
 const head=await check('HEAD',path);
 return res.json({path,bytes:Number(head.headers.get('content-length'))})
 }
 if(action==='abort'){if(Number.isInteger(part))await object('DELETE','catalog-temp/'+key+'-'+part).catch(()=>{});await check('DELETE',path,undefined,q);return res.json({ok:true})}
 if(!Number.isInteger(part)||part<1||part>172||typeof data!=='string')throw Error();
 let buf=Buffer.from(data,'base64');if(!buf.length||buf.length>maxBytes)throw Error();
 const tmp='catalog-temp/'+key+'-'+part;
 if(action==='stage'){await check('PUT',tmp,buf);return res.json({ok:true})}
 if(action!=='part')throw Error();
 if(first)buf=Buffer.concat([Buffer.from(await (await check('GET',tmp)).arrayBuffer()),buf]);
 const r=await check('PUT',path,buf,'partNumber='+part+'&'+q);
 if(first)await object('DELETE',tmp).catch(()=>{});
 return res.json({tag:r.headers.get('etag')})
 }catch{return res.status(502).json({error:'No se pudo transferir el archivo.'})}
}
