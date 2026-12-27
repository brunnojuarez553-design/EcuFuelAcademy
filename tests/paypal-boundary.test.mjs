import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/paypal.mjs';
function response(){return {code:200,headers:{},setHeader(k,v){this.headers[k]=v;return this},status(n){this.code=n;return this},json(body){this.body=body;return this},end(){return this}}}
const auth={authorization:'Bearer synthetic-token'};
const webhookHeaders=Object.fromEntries(['paypal-auth-algo','paypal-cert-url','paypal-transmission-id','paypal-transmission-sig','paypal-transmission-time'].map(k=>[k,'fixture']));
test('payment proxy rejects invalid requests without accessing PayPal or Supabase',async()=>{
 const saved=globalThis.fetch;let calls=0;
 globalThis.fetch=async()=>{calls++;throw Error('Unexpected upstream request')};
 try{
  const cases=[
   [{method:'GET',query:{action:'status'},headers:{}},405],
   [{method:'POST',query:{action:'unknown'},headers:auth},400],
   [{method:'POST',query:{action:'status'},headers:{}},401],
   [{method:'POST',query:{action:'create'},headers:{},body:{termsAccepted:true,termsVersion:'2026-12-22-v2'}},401],
   [{method:'POST',query:{action:'create'},headers:auth,body:{}},400],
   [{method:'POST',query:{action:'create'},headers:auth,body:{termsAccepted:true,termsVersion:'old'}},400],
   [{method:'POST',query:{action:'webhook'},headers:{}},400],
  ];
  for(const [req,expected] of cases){const res=response();await handler(req,res);assert.equal(res.code,expected);assert.equal(res.headers['Cache-Control'],'private, no-store');}
  assert.equal(calls,0);
 }finally{globalThis.fetch=saved}
});
test('validly shaped requests still go to the existing verification service',async()=>{
 const saved=globalThis.fetch;const oldKey=process.env.ECU_PAYPAL_KEY,oldURL=process.env.SUPABASE_URL;
 process.env.ECU_PAYPAL_KEY='synthetic-test-key';process.env.SUPABASE_URL='https://example.invalid';
 const calls=[];globalThis.fetch=async(url,opts)=>{calls.push({url,opts});return new Response(null,{status:204})};
 try{
  const res=response();await handler({method:'POST',query:{action:'webhook'},headers:webhookHeaders,body:{event_type:'fixture'}},res);
  assert.equal(res.code,204);assert.equal(calls[0].opts.headers['paypal-transmission-sig'],'fixture');
  const create=response();await handler({method:'POST',query:{action:'create'},headers:auth,body:{termsAccepted:true,termsVersion:'2026-12-22-v2'}},create);
  assert.equal(create.code,204);assert.equal(calls[1].opts.headers.authorization,auth.authorization);
 }finally{
  globalThis.fetch=saved;
  if(oldKey===undefined)delete process.env.ECU_PAYPAL_KEY;else process.env.ECU_PAYPAL_KEY=oldKey;
  if(oldURL===undefined)delete process.env.SUPABASE_URL;else process.env.SUPABASE_URL=oldURL;
 }
});
