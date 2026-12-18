import { createHash, createHmac } from 'node:crypto';
import { inflateRawSync, crc32 } from 'node:zlib';
import { createClient } from '@supabase/supabase-js';

const hash = value => createHash('sha256').update(value).digest('hex');
const hmac = (key, value) => createHmac('sha256', key).update(value).digest();
const bucket = 'ecu-fuel-academy';
const maxFile = 4 * 1024 * 1024;

async function readRange(object, range, maxBytes) {
 const {R2_ACCOUNT_ID:account, R2_ACCESS_KEY_ID:key, R2_SECRET_ACCESS_KEY:secret} = process.env;
 const host = account+'.r2.cloudflarestorage.com';
 const uri = '/'+bucket+'/'+encodeURIComponent(object);
 const stamp = new Date().toISOString().replace(/[:-]|\.\d{3}/g,'');
 const day = stamp.slice(0,8);
 const scope = day+'/auto/s3/aws4_request';
 const payload = hash('');
 const signed = 'host;range;x-amz-content-sha256;x-amz-date';
 const canonical = ['GET',uri,'','host:'+host+'\nrange:'+range+'\nx-amz-content-sha256:'+payload+'\nx-amz-date:'+stamp+'\n',signed,payload].join('\n');
 const signingKey = hmac(hmac(hmac(hmac('AWS4'+secret,day),'auto'),'s3'),'aws4_request');
 const signature = hmac(signingKey,['AWS4-HMAC-SHA256',stamp,scope,hash(canonical)].join('\n')).toString('hex');
 const response = await fetch('https://'+host+uri,{headers:{Range:range,'x-amz-content-sha256':payload,'x-amz-date':stamp,Authorization:'AWS4-HMAC-SHA256 Credential='+key+'/'+scope+', SignedHeaders='+signed+', Signature='+signature},signal:AbortSignal.timeout(10000)});
 const size=Number(response.headers.get('content-length'));
 if(response.status!==206 || !size || size>maxBytes) {
  await response.body?.cancel();
  throw new Error('Unexpected range response');
 }
 return Buffer.from(await response.arrayBuffer());
}

export async function extractOriginal(row) {
 if(!/^ecu-stock-parte-0[1-5]\.zip$/.test(row.archive_key)||row.size_bytes>maxFile) throw new Error('Unsupported original');
 const tail=await readRange(row.archive_key,'bytes=-65557',65557);
 let end=tail.length-22;
 while(end>=0 && (tail.readUInt32LE(end)!==0x06054b50 || end+22+tail.readUInt16LE(end+20)!==tail.length)) end--;
 if(end<0) throw new Error('ZIP directory missing');
 const size=tail.readUInt32LE(end+12), offset=tail.readUInt32LE(end+16);
 if(!size||size>1024*1024) throw new Error('Invalid ZIP directory');
 const directory=await readRange(row.archive_key,'bytes='+offset+'-'+(offset+size-1),size);
 for(let p=0;p+46<=directory.length;) {
  if(directory.readUInt32LE(p)!==0x02014b50) break;
  const nameLength=directory.readUInt16LE(p+28);
  const name=directory.toString('utf8',p+46,p+46+nameLength);
  if(name===row.entry_path) {
   const compressed=directory.readUInt32LE(p+20), local=directory.readUInt32LE(p+42), method=directory.readUInt16LE(p+10);
   if(compressed>maxFile || directory.readUInt32LE(p+24)!==row.size_bytes || ![0,8].includes(method)) throw new Error('Invalid ZIP entry');
   const header=await readRange(row.archive_key,'bytes='+local+'-'+(local+29),30);
   if(header.readUInt32LE(0)!==0x04034b50) throw new Error('Invalid ZIP header');
   const start=local+30+header.readUInt16LE(26)+header.readUInt16LE(28);
   const bytes=compressed ? await readRange(row.archive_key,'bytes='+start+'-'+(start+compressed-1),compressed) : Buffer.alloc(0);
   const data=method===8 ? inflateRawSync(bytes,{maxOutputLength:maxFile}) : bytes;
   if(data.length!==row.size_bytes || crc32(data).toString(16).padStart(8,'0')!==row.crc32) throw new Error('Original integrity mismatch');
   return data;
  }
  p+=46+nameLength+directory.readUInt16LE(p+30)+directory.readUInt16LE(p+32);
 }
 throw new Error('Original not in archive');
}

export default async function handler(req,res) {
 res.setHeader('Cache-Control','private, no-store');
 if(req.method!=='POST') {res.setHeader('Allow','POST');return res.status(405).end();}
 const authorization=req.headers.authorization;
 if(typeof authorization!=='string' || !authorization.startsWith('Bearer ')) return res.status(401).end();
 const {reference,path}=req.body||{};
 if(typeof reference!=='string'||reference.length>120||typeof path!=='string'||path.length>1024) return res.status(400).end();
 const db=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_PUBLISHABLE_KEY,{global:{headers:{Authorization:authorization}},auth:{persistSession:false,autoRefreshToken:false}});
 const {data,error}=await db.rpc('find_stock_calibration',{p_reference:reference});
 if(error) return res.status(error.code==='42501'?403:502).end();
 const row=data.find(entry=>entry.entry_path===path);
 if(!row) return res.status(404).end();
 if(!process.env.R2_ACCOUNT_ID||!process.env.R2_ACCESS_KEY_ID||!process.env.R2_SECRET_ACCESS_KEY) return res.status(503).end();
 try {
  const bytes=await extractOriginal(row);
  const filename=row.entry_path.split('/').pop().replace(/[^a-zA-Z0-9._ -]/g,'_');
  res.setHeader('Content-Type','application/octet-stream');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Content-Disposition','attachment; filename="'+filename+'"');
  return res.status(200).send(bytes);
 } catch {
  return res.status(502).end();
 }
}
