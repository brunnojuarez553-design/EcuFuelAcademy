import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {directUpload, PART_BYTES, presignPart} from '../lib/direct-r2-upload.mjs';

Object.assign(process.env,{R2_ACCOUNT_ID:'example',R2_ACCESS_KEY_ID:'test-access',R2_SECRET_ACCESS_KEY:'test-secret'});
const user='11111111-1111-1111-1111-111111111111',target='22222222-2222-2222-2222-222222222222';
const tag=b=>'"'+createHash('md5').update(b).digest('hex')+'"';
function fixture(scope){
 let path,upload='id/+&123',complete=false,parts=[],saved=[],requests=[];
 const object=async(method,p,body,q)=>{
  requests.push([method,p,body,q]);assert.equal(p,path??p);
  if(q==='uploads='){path=p;return new Response('<UploadId>id/+&amp;123</UploadId>')}
  if(method==='HEAD')return new Response(null,{status:complete?200:404,headers:complete?{'content-length':String(parts.reduce((n,p)=>n+p.bytes,0))}:{}});
  if(method==='GET')return new Response('<ListPartsResult><IsTruncated>false</IsTruncated>'+parts.map((p,i)=>'<Part><PartNumber>'+(i+1)+'</PartNumber><ETag>'+p.tag+'</ETag><Size>'+p.bytes+'</Size></Part>').join('')+'</ListPartsResult>');
  if(method==='POST'){complete=true;return new Response('<CompleteMultipartUploadResult/>')}
  if(method==='DELETE')return new Response(null,{status:204});
  throw Error('Unexpected call');
 };
 const call=async(body,extra={})=>{
  let status=200,result;
  const res={status(n){status=n;return this},json(x){result=x;return this},end(){return this}};
  await directUpload({req:{body},res,scope,user,target,object,exists:async()=>true,pathFor:key=>scope+'/'+target+'/'+key,maxBytes:5368709120,nameLimit:200,save:async s=>{if(!saved.some(x=>x.key===s.key))saved.push(s);return true},...extra});
  if(status!==200){const e=Error('HTTP '+status);e.status=status;throw e}
  return result;
 };
 const storageFetch=async(url,options)=>{
  const u=new URL(url);assert.equal(u.hostname,'example.r2.cloudflarestorage.com');
  assert.equal(decodeURIComponent(u.pathname),'/ecu-fuel-academy/'+path);
  assert.equal(u.searchParams.get('uploadId'),upload);assert.equal(u.searchParams.get('X-Amz-Expires'),'600');
  assert.equal(options.method,'PUT');assert.equal(options.credentials,'omit');
  const bytes=Buffer.from(await options.body.arrayBuffer()),etag=tag(bytes);
  parts[Number(u.searchParams.get('partNumber'))-1]={tag:etag,bytes:bytes.length};
  return new Response(null,{headers:{ETag:etag}});
 };
 return {call,storageFetch,requests,saved,parts};
}
const source=readFileSync(new URL('../dist/admin.js',import.meta.url),'utf8');
const code=source.slice(source.indexOf('async function academyRetryPart('),source.indexOf('async function uploadLesson('));
for(const [scope,name,kind] of [['academy','class.mp4','video'],['catalog','diagramas.zip',null]]){
 test(scope+' sends file bytes directly to R2, verifies length, links once and retries transient upload',async()=>{
  const f=fixture(scope),metadata=[],progress=[];let failed=false;
  const browser=vm.createContext({URL,Error,TypeError,Math,Number,Promise,setTimeout:fn=>{fn()},fetch:async(...args)=>{if(!failed){failed=true;throw new TypeError('network')}return f.storageFetch(...args)}});
  vm.runInContext(code,browser);
  const blob=new Blob([Buffer.alloc(PART_BYTES+88,1)],{type:'application/octet-stream'});Object.defineProperty(blob,'name',{value:name});
  const result=await browser.directR2Transfer((action,args)=>{metadata.push({action,...args});return f.call({action,kind,...args})},blob,p=>progress.push(p));
  assert.equal(result.bytes,blob.size);assert.equal(f.parts.length,2);assert.equal(f.saved.length,1);assert.equal(progress.at(-1),100);
  assert.ok(metadata.every(x=>!('data' in x)&&JSON.stringify(x).length<4096));
  const finish=metadata.find(x=>x.action==='direct-finish');
  assert.equal((await f.call(finish)).key,result.key);assert.equal(f.saved.length,1);
 });
}
test('rejects crossed user, resource, scope, forged token, oversized part count and embedded data',async()=>{
 const f=fixture('academy');
 const start=await f.call({action:'direct-start',name:'class.mp4',size:PART_BYTES+1,kind:'video'});
 const payload={action:'direct-part',session:start.session,part:1};
 for(const extra of [{user:target},{target:user},{scope:'catalog'}])await assert.rejects(f.call(payload,extra),{status:403});
 await assert.rejects(f.call({...payload,session:start.session+'bogus'}),{status:403});
 await assert.rejects(f.call({...payload,part:3}),{status:400});
 await assert.rejects(f.call({...payload,data:'YQ=='}),{status:400});
 await assert.rejects(f.call({action:'direct-start',name:'huge.zip',size:5368709121,kind:'material'}),{status:400});
 await assert.rejects(f.call({action:'direct-start',name:'missing.zip',size:1,kind:'material'},{exists:async()=>false}),{status:404});
});
test('rejects tampered part length before completion and association', async()=>{
 const f=fixture('catalog');
 const start=await f.call({action:'direct-start',name:'file.zip',size:2});
 const part=await f.call({action:'direct-part',session:start.session,part:1});
 const upload=await f.storageFetch(part.url,{method:'PUT',credentials:'omit',body:new Blob(['one'])});
 await assert.rejects(f.call({action:'direct-finish',session:start.session,tags:[upload.headers.get('etag')]}),{status:409});
 assert.equal(f.saved.length,0);
 assert.ok(!f.requests.some(x=>x[0]==='POST'&&x[3]!=='uploads='));
});
test('presigned URL encodes S3 query correctly and has no secret',()=>{
 const url=new URL(presignPart('catalog/'+target+'/'+user,'id/+&123',1,new Date('2026-12-22T14:00:00Z')));
 assert.equal(url.searchParams.get('uploadId'),'id/+&123');
 assert.equal(url.searchParams.get('X-Amz-Date'),'20261222T140000Z');
 assert.equal(url.searchParams.get('X-Amz-SignedHeaders'),'host');
 assert.match(url.searchParams.get('X-Amz-Signature'),/^[0-9a-f]{64}$/);
 assert.ok(!url.href.includes('test-secret'));
});
