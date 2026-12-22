import {createHash,createHmac,randomUUID} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
const max=100*1024*1024, uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const hash=v=>createHash('sha256').update(v).digest('hex'), hmac=(k,v)=>createHmac('sha256',k).update(v).digest();
function signed(method,id,expires=600,now=new Date()){
 const {R2_ACCOUNT_ID:account,R2_ACCESS_KEY_ID:access,R2_SECRET_ACCESS_KEY:secret}=process.env;
 if(!account||!access||!secret||!uuid.test(id))throw Error('Storage unavailable');
 const host=account+'.r2.cloudflarestorage.com',uri='/ecu-fuel-academy/diagrams/'+id+'.pdf';
 const stamp=now.toISOString().replace(/[:-]|\.\d{3}/g,''),day=stamp.slice(0,8),scope=day+'/auto/s3/aws4_request';
 const headers=method==='PUT'?'content-type;host':'host',canonicalHeaders=(method==='PUT'?'content-type:application/pdf\n':'')+'host:'+host+'\n';
 const query='X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential='+encodeURIComponent(access+'/'+scope)+'&X-Amz-Date='+stamp+'&X-Amz-Expires='+expires+'&X-Amz-SignedHeaders='+encodeURIComponent(headers);
 const canonical=[method,uri,query,canonicalHeaders,headers,'UNSIGNED-PAYLOAD'].join('\n');
 const key=hmac(hmac(hmac(hmac('AWS4'+secret,day),'auto'),'s3'),'aws4_request');
 return 'https://'+host+uri+'?'+query+'&X-Amz-Signature='+hmac(key,['AWS4-HMAC-SHA256',stamp,scope,hash(canonical)].join('\n')).toString('hex');
}
const clean=(v,n)=>typeof v==='string'&&v.trim().length>0&&v.trim().length<=n?v.trim():null;
function validatedRow(body){
 const {brand,model,model_year,title,bytes,source_path}=body||{};
 const row={brand:clean(brand,80),model:clean(model,120),model_year:model_year==null?null:Number(model_year),title:clean(title,240),bytes:Number(bytes),source_path:clean(source_path,1000)};
 if(!row.brand||!row.model||!row.title||!row.source_path||!Number.isSafeInteger(row.bytes)||row.bytes<5||row.bytes>max||(row.model_year!==null&&(!Number.isInteger(row.model_year)||row.model_year<1900||row.model_year>2100)))return null;
 return row;
}
async function verifiedPDF(id,row){
 if(typeof id!=='string'||!uuid.test(id))return false;
 try{
 const head=await fetch(signed('HEAD',id),{method:'HEAD',signal:AbortSignal.timeout(10000)});
 if(!head.ok||Number(head.headers.get('content-length'))!==row.bytes||head.headers.get('content-type')!=='application/pdf')return false;
 const probe=await fetch(signed('GET',id),{headers:{Range:'bytes=0-4'},signal:AbortSignal.timeout(10000)});
 if(probe.status!==206||Number(probe.headers.get('content-length'))!==5){await probe.body?.cancel();return false;}
 return Buffer.from(await probe.arrayBuffer()).toString()==='%PDF-';
 }catch{return false}
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');res.setHeader('Referrer-Policy','no-referrer');
 if(req.method!=='POST')return res.status(405).end();
 const auth=req.headers.authorization;if(typeof auth!=='string'||!auth.startsWith('Bearer '))return res.status(401).end();
 const db=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_PUBLISHABLE_KEY,{global:{headers:{Authorization:auth}},auth:{persistSession:false,autoRefreshToken:false}});
 try{
  const {data:{user}}=await db.auth.getUser(auth.slice(7));if(!user)return res.status(401).end();
  const {action,id,brand,model,model_year,title,bytes,source_path}=req.body||{};
  if(action==='link'){
   if(typeof id!=='string'||!uuid.test(id))return res.status(400).end();
   const {data,error}=await db.from('diagram_files').select('id,bytes').eq('id',id).maybeSingle();
   if(error||!data)return res.status(403).end();
   return res.json({url:signed('GET',id,1800),bytes:data.bytes});
  }
  const {data:staff}=await db.from('admin_users').select('user_id').eq('user_id',user.id).maybeSingle();
  if(!staff)return res.status(403).end();
  if(action==='batch-start'||action==='batch-finish'){
   const input=req.body.rows;
   if(!Array.isArray(input)||input.length<1||input.length>20)return res.status(400).end();
   const rows=input.map(validatedRow);if(rows.some(x=>!x))return res.status(400).end();
   if(action==='batch-start'){
    const {data:existing,error}=await db.from('diagram_files').select('source_path').in('source_path',rows.map(x=>x.source_path));
    if(error)return res.status(502).end();
    const known=new Set(existing.map(x=>x.source_path));
    return res.json({results:rows.map(row=>{if(known.has(row.source_path))return {exists:true};known.add(row.source_path);const id=randomUUID();return {id,url:signed('PUT',id,900)}})});
   }
   const results=await Promise.all(rows.map(async(row,i)=>await verifiedPDF(input[i].id,row)?{...row,id:input[i].id}:null));
   const verified=results.filter(Boolean);
   if(!verified.length)return res.json({results:results.map(()=>({error:'PDF no verificado'}))});
   const {data:inserted,error}=await db.from('diagram_files').upsert(verified,{onConflict:'source_path',ignoreDuplicates:true}).select('id');
   if(error)return res.status(502).end();
   const saved=new Set(inserted.map(x=>x.id));
   return res.json({results:results.map(row=>!row?{error:'PDF no verificado'}:saved.has(row.id)?{id:row.id}:{exists:true})});
  }
  const row=validatedRow(req.body);if(!row)return res.status(400).end();
  if(action==='start'){
   const {data:existing,error}=await db.from('diagram_files').select('id').eq('source_path',row.source_path).maybeSingle();
   if(error)return res.status(502).end();if(existing)return res.json({exists:true});
   const key=randomUUID();return res.json({id:key,url:signed('PUT',key,900)});
  }
  if(action!=='finish'||typeof id!=='string'||!uuid.test(id))return res.status(400).end();
  if(!await verifiedPDF(id,row))return res.status(409).end();
  const save=await db.from('diagram_files').insert({...row,id}).select('id').single();
  if(save.error)return res.status(save.error.code==='23505'?409:502).end();
  return res.json({id});
 }catch{return res.status(502).end()}
}
