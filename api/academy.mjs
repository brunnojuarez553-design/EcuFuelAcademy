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
   ...(query==='uploads='?{'Content-Type':path.endsWith('.mp4')?'video/mp4':'application/octet-stream',...(filename?{'Content-Disposition':'attachment; filename="'+filename.replace(/[^a-zA-Z0-9._ -]/g,'_')+'"'}:{})}:{}),
   'x-amz-content-sha256': digest, 'x-amz-date': stamp,
   Authorization: 'AWS4-HMAC-SHA256 Credential=' + R2_ACCESS_KEY_ID + '/' + scope + ', SignedHeaders=' + headers + ', Signature=' + signature
  }
 });
}


function streamLink(path){
 const {R2_ACCOUNT_ID,R2_ACCESS_KEY_ID,R2_SECRET_ACCESS_KEY}=process.env;
 const host=R2_ACCOUNT_ID+'.r2.cloudflarestorage.com',uri='/ecu-fuel-academy/'+path;
 const stamp=new Date().toISOString().replace(/[:-]|\.\d{3}/g,''),day=stamp.slice(0,8),scope=day+'/auto/s3/aws4_request';
 const query='X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential='+encodeURIComponent(R2_ACCESS_KEY_ID+'/'+scope)+'&X-Amz-Date='+stamp+'&X-Amz-Expires=1200&X-Amz-SignedHeaders=host';
 const canonical=['GET',uri,query,'host:'+host+'\n','host','UNSIGNED-PAYLOAD'].join('\n');
 const key=hmac(hmac(hmac(hmac('AWS4'+R2_SECRET_ACCESS_KEY,day),'auto'),'s3'),'aws4_request');
 const signature=hmac(key,['AWS4-HMAC-SHA256',stamp,scope,hash(canonical)].join('\n')).toString('hex');
 return 'https://'+host+uri+'?'+query+'&X-Amz-Signature='+signature;
}
function mediaPath(id,key,kind){return 'academy-media/'+id+'/'+key+(kind==='video'?'.mp4':'.bin')}
async function media(req,res,db,auth){
 const {id:pid,key,action,upload,part,first,data,tags,kind,name,size}=req.body;
 if(action==='link'){
  const {data:file}=await db.from('efa_lesson_files').select('*').eq('id',pid).maybeSingle();
  if(!file)return res.status(403).end();
  return res.json({url:streamLink(mediaPath(file.lesson_id,file.id,file.kind))});
 }
 const {data:{user}}=await db.auth.getUser(auth.slice(7));
 if(!user)return res.status(401).end();
 const {data:staff}=await db.from('admin_users').select('user_id').eq('user_id',user.id).maybeSingle();
 if(!staff)return res.status(403).end();
 if(action.startsWith('direct-'))return directUpload({
  req,res,scope:'academy',user:user.id,target:pid,object,
  maxBytes:5368709120,nameLimit:160,pathFor:(key,kind)=>mediaPath(pid,key,kind),
  exists:async()=>!!(await db.from('lessons').select('id').eq('id',pid).maybeSingle()).data,
  save:async s=>{
   const table=db.from('efa_lesson_files');
   const existing=await table.select('id,size_bytes').eq('id',s.key).maybeSingle();
   if(existing.data)return Number(existing.data.size_bytes)===s.size;
   const record={id:s.key,lesson_id:pid,label:s.name,size_bytes:s.size,kind:s.kind};
   const prev=s.kind==='video'?(await table.select('id').eq('lesson_id',pid).eq('kind','video').maybeSingle()).data:null;
   const saved=await (prev?table.update(record).eq('id',prev.id):table.insert(record)).select('id').single();
   return !saved.error;
  }
 });
 if(typeof key!=='string'||!uuid.test(key)||!['video','material'].includes(kind)||typeof name!=='string'||!name.trim()||name.length>160||!Number.isSafeInteger(size)||size<1||size>5368709120)return res.status(400).end();
 const path=mediaPath(pid,key,kind);
 const check=async(...args)=>{const r=await object(...args);if(!r.ok)throw Error();return r};
 try{
 if(action==='start'){
 const {data:lesson}=await db.from('lessons').select('id').eq('id',pid).maybeSingle();
 if(!lesson)return res.status(404).end();
 const xml=await (await check('POST',path,'','uploads=',kind==='material'?name:null)).text();
 const id=xml.match(/<UploadId>([^<]+)</)?.[1];if(!id)throw Error();
 return res.json({id})
 }
 if(typeof upload!=='string'||!upload||upload.length>1024)return res.status(400).end();
 const q='uploadId='+encodeURIComponent(upload);
 if(action==='finish'){
 if(!Array.isArray(tags)||!tags.length||tags.length>854||tags.some(t=>!/^"[a-f0-9]+"$/i.test(t)))throw Error();
 const xml='<CompleteMultipartUpload>'+tags.map((t,i)=>'<Part><PartNumber>'+(i+1)+'</PartNumber><ETag>'+t+'</ETag></Part>').join('')+'</CompleteMultipartUpload>';
 if(!(await (await check('POST',path,xml,q)).text()).includes('CompleteMultipartUploadResult'))throw Error();
 const head=await check('HEAD',path);
 if(Number(head.headers.get('content-length'))!==size)throw Error();
 const record={id:key,lesson_id:pid,label:name.trim(),size_bytes:size,kind};
 const table=db.from('efa_lesson_files');
 const prev=kind==='video'?(await table.select('id').eq('lesson_id',pid).eq('kind','video').maybeSingle()).data:null;
 const saved=await (prev?table.update(record).eq('id',prev.id):table.insert(record)).select('id').single();
 if(saved.error)return res.status(409).end();
 return res.json({bytes:size})
 }
 if(action==='abort'){if(Number.isInteger(part))await object('DELETE','academy-temp/'+key+'-'+part).catch(()=>{});await check('DELETE',path,undefined,q);return res.json({ok:true})}
 if(!Number.isInteger(part)||part<1||part>854||typeof data!=='string')throw Error();
 let buf=Buffer.from(data,'base64');if(!buf.length||buf.length>maxBytes)throw Error();
 const tmp='academy-temp/'+key+'-'+part;
 if(action==='stage'){await check('PUT',tmp,buf);return res.json({ok:true})}
 if(action!=='part')throw Error();
 if(first)buf=Buffer.concat([Buffer.from(await (await check('GET',tmp)).arrayBuffer()),buf]);
 const r=await check('PUT',path,buf,'partNumber='+part+'&'+q);
 if(first)await object('DELETE',tmp).catch(()=>{});
 return res.json({tag:r.headers.get('etag')})
 }catch{return res.status(502).json({error:'No se pudo transferir el archivo.'})}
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
  if(['link','start','stage','part','finish','abort','direct-start','direct-part','direct-finish','direct-abort'].includes(action))return await media(req,res,db,auth);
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
