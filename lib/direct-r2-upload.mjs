import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';

export const PART_BYTES = 16 * 1024 * 1024;
const tokenTTL = 12 * 60 * 60 * 1000;
const hash = v => createHash('sha256').update(v).digest('hex');
const hmac = (k,v) => createHmac('sha256',k).update(v).digest();
const encode = v => encodeURIComponent(String(v)).replace(/[!'()*]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase());
const queryString = entries => Object.entries(entries).map(([k,v])=>[encode(k),encode(v)]).sort(([a],[b])=>a<b?-1:a>b?1:0).map(p=>p.join('=')).join('&');
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const validTag = t => typeof t==='string' && /^"[a-f0-9]{32}"$/i.test(t);
const secret = () => {
 const value=process.env.R2_SECRET_ACCESS_KEY;
 if(!value)throw Error('R2 configuration missing');
 return value;
};
const sessionMac = body => hmac(secret(),'ecu-fuel-direct-upload-v1:'+body);
function seal(data){
 const body=Buffer.from(JSON.stringify(data)).toString('base64url');
 return body+'.'+sessionMac(body).toString('base64url');
}
function unseal(token,scope,user,target){
 if(typeof token!=='string'||token.length>4096)return null;
 const [body,sig,...rest]=token.split('.');
 if(!body||!sig||rest.length)return null;
 const mac=Buffer.from(sig,'base64url'),expected=sessionMac(body);
 if(mac.length!==expected.length||!timingSafeEqual(mac,expected))return null;
 try{
  const s=JSON.parse(Buffer.from(body,'base64url'));
  if(s.scope!==scope||s.user!==user||s.target!==target||s.expires<=Date.now())return null;
  return s;
 }catch{return null}
}
export function presignPart(path,upload,part,now=new Date()){
 const {R2_ACCOUNT_ID:account,R2_ACCESS_KEY_ID:access}=process.env;
 if(!account||!access)throw Error('R2 configuration missing');
 const host=account+'.r2.cloudflarestorage.com';
 const uri='/ecu-fuel-academy/'+path.split('/').map(encode).join('/');
 const stamp=now.toISOString().replace(/[:-]|\.\d{3}/g,''),day=stamp.slice(0,8),scope=day+'/auto/s3/aws4_request';
 const query=queryString({'X-Amz-Algorithm':'AWS4-HMAC-SHA256','X-Amz-Credential':access+'/'+scope,'X-Amz-Date':stamp,'X-Amz-Expires':600,'X-Amz-SignedHeaders':'host',partNumber:part,uploadId:upload});
 const canonical=['PUT',uri,query,'host:'+host+'\n','host','UNSIGNED-PAYLOAD'].join('\n');
 const key=hmac(hmac(hmac(hmac('AWS4'+secret(),day),'auto'),'s3'),'aws4_request');
 const signature=hmac(key,['AWS4-HMAC-SHA256',stamp,scope,hash(canonical)].join('\n')).toString('hex');
 return 'https://'+host+uri+'?'+query+'&X-Amz-Signature='+signature;
}
const field=(xml,name)=>xml.match(new RegExp('<'+name+'>([^<]+)</'+name+'>'))?.[1];
const unescapeXML=s=>s.replace(/&(?:amp|lt|gt|quot|apos);/g,x=>({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'"}[x]));
export function verifyPartList(xml,tags,size){
 if(field(xml,'IsTruncated')==='true')return false;
 const parts=[...xml.matchAll(/<Part>([\s\S]*?)<\/Part>/g)].map(x=>x[1]);
 return parts.length===tags.length && parts.every((p,i)=>{
  const tag=field(p,'ETag'),bytes=Math.min(PART_BYTES,size-i*PART_BYTES);
  return Number(field(p,'PartNumber'))===i+1 && !!tag && unescapeXML(tag)===tags[i] && Number(field(p,'Size'))===bytes;
 });
}

// Only authenticated staff may create or use a session. The signed session binds
// the server-generated object key to the staff member, target, upload ID and size.
// No file payloads are sent to this handler.
export async function directUpload({req,res,scope,user,target,object,exists,pathFor,save,maxBytes,nameLimit}){
 const {action,session,part,tags,name,size,kind}=req.body||{};
 if(!uuid.test(target)||!uuid.test(user))return res.status(400).end();
 if(Object.hasOwn(req.body,'data'))return res.status(400).end();
 const check=async(...args)=>{const r=await object(...args);if(!r.ok)throw Error('R2 request failed');return r};
 try{
  if(action==='direct-start'){
   if(typeof name!=='string'||!name.trim()||name.length>nameLimit||!Number.isSafeInteger(size)||size<1||size>maxBytes|| (scope==='academy'&&!['video','material'].includes(kind)))return res.status(400).end();
   if(!await exists())return res.status(404).end();
   const key=randomUUID(),path=pathFor(key,kind);
   const xml=await (await check('POST',path,'','uploads=',kind==='material'||scope==='catalog'?name:null)).text();
   const upload=field(xml,'UploadId');if(!upload)throw Error('Missing upload ID');
   const s={scope,user,target,key,path,upload:unescapeXML(upload),name:name.trim(),size,kind:kind||null,expires:Date.now()+tokenTTL};
   return res.json({session:seal(s),key,partBytes:PART_BYTES});
  }
  const s=unseal(session,scope,user,target);
  if(!s)return res.status(403).end();
  const count=Math.ceil(s.size/PART_BYTES),q='uploadId='+encode(s.upload);
  if(action==='direct-part'){
   if(!Number.isInteger(part)||part<1||part>count)return res.status(400).end();
   return res.json({url:presignPart(s.path,s.upload,part)});
  }
  if(action==='direct-abort'){
   const r=await object('DELETE',s.path,undefined,q);
   if(!r.ok&&r.status!==404)throw Error('Abort failed');
   return res.json({ok:true});
  }
  if(action!=='direct-finish'||!Array.isArray(tags)||tags.length!==count||!tags.every(validTag))return res.status(400).end();
  // A lost completion response can be retried safely for the same unique key.
  let head=await object('HEAD',s.path);
  if(head.status===404){
   const parts=await (await check('GET',s.path,undefined,q)).text();
   if(!verifyPartList(parts,tags,s.size))return res.status(409).json({error:'Los fragmentos no coinciden con el tamaño esperado.'});
   const xml='<CompleteMultipartUpload>'+tags.map((t,i)=>'<Part><PartNumber>'+(i+1)+'</PartNumber><ETag>'+t+'</ETag></Part>').join('')+'</CompleteMultipartUpload>';
   const result=await (await check('POST',s.path,xml,q)).text();
   if(!result.includes('CompleteMultipartUploadResult'))throw Error('Completion failed');
   head=await check('HEAD',s.path);
  }
  if(!head.ok||Number(head.headers.get('content-length'))!==s.size)return res.status(409).json({error:'El tamaño del archivo no coincide.'});
  if(save&&!await save(s))return res.status(409).json({error:'No se pudo vincular el archivo.'});
  return res.json({path:s.path,bytes:s.size,key:s.key});
 }catch{return res.status(502).json({error:'No se pudo completar la transferencia directa.'})}
}
