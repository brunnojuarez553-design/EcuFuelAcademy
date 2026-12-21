import {Buffer} from 'node:buffer';
import {createHash} from 'node:crypto';
import {createCipheriv,createDecipheriv,randomBytes,randomUUID} from 'node:crypto';
Deno.serve(async request=>{
 const secret=request.headers.get('x-efa-key')||'';
 if(request.method!=='POST'||createHash('sha256').update(secret).digest('hex')!=='39b3f6d46364a035c71539a2d59c41f9b2ab4832ac19df01647031ac8191bae5')return new Response(null,{status:403});
 const managed=request.headers.get('x-efa-config-source')==='vercel';
 let envelope;
 try{envelope=await request.json()}catch{return new Response(null,{status:400})}
 const config=managed?envelope?.config:null;
 const managedMode=config?.mode;
 const managedReady=Boolean(['live','sandbox'].includes(managedMode)&&[config?.client,config?.secret,config?.merchant,config?.webhook].every(x=>typeof x==='string'&&x.trim().length>4&&x.length<300));
 const env={SUPABASE_SERVICE_ROLE_KEY:Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),SUPABASE_URL:Deno.env.get('SUPABASE_URL'),SUPABASE_PUBLISHABLE_KEY:Deno.env.get('SUPABASE_ANON_KEY'),ECU_PAYPAL_KEY:secret,PAYPAL_LIVE_ENABLED:managed?(managedMode==='live'&&managedReady?'true':'false'):Deno.env.get('PAYPAL_LIVE_ENABLED')},site='https://ecufuelacademy.com',key=()=>Buffer.from(secret,'hex');
function check(ok){if(!ok)throw Error('invalid')}
function seal(data){
 const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',key(),iv);
 return Buffer.concat([iv,c.update(JSON.stringify(data)),c.final(),c.getAuthTag()]).toString('base64');
}
function open(s){
 const b=Buffer.from(s,'base64'),d=createDecipheriv('aes-256-gcm',key(),b.subarray(0,12));
 d.setAuthTag(b.subarray(-16));return JSON.parse(Buffer.concat([d.update(b.subarray(12,-16)),d.final()]));
}
async function json(url,headers,body){
 const r=await fetch(url,{headers:{'Content-Type':'application/json',...headers},method:body?'POST':'GET',body:body&&JSON.stringify(body),signal:AbortSignal.timeout(12000)});
 check(r.ok);return r.json();
}
const service=env.SUPABASE_SERVICE_ROLE_KEY;
const rpc=(op,p={})=>json(env.SUPABASE_URL+'/rest/v1/rpc/efa_pay_bridge',{apikey:service,Authorization:'Bearer '+service},{op,p});
async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 const action=req.query.action,hook=action==='webhook',b=req.body||{};
 if(req.method!=='POST')return res.status(405).end();
 if(!service||!env.ECU_PAYPAL_KEY)return res.status(503).json({error:'Falta configurar el servidor de pagos.'});
 try{
 const user=hook?null:await json(env.SUPABASE_URL+'/auth/v1/user',{apikey:env.SUPABASE_PUBLISHABLE_KEY,Authorization:req.headers.authorization||''});
 if(!hook)check(user?.id);
 const admin=Boolean(user?.email_confirmed_at&&['ecufuelacademy@gmail.com','australwebstudio@gmail.com'].includes(user.email.toLowerCase()));
 const saved=managed?null:await rpc('config');
 let c=managed?(managedReady?{mode:managedMode,client:config.client.trim(),secret:config.secret.trim(),merchant:config.merchant.trim(),webhook:config.webhook.trim()}:{mode:'off'}):(saved?open(saved):{mode:'off'});
 const status=(mode,reason)=>res.json({mode,...(managed?{managed:true,...(admin&&reason?{reason}:{})}:{})});
 if(managed&&action==='save')return res.status(409).json({error:'PayPal se administra desde las variables de entorno de Vercel.'});
 if(action==='status'&&!managed)return status(c.mode==='live'&&env.PAYPAL_LIVE_ENABLED!=='true'?'off':c.mode);
 if(action==='status'&&c.mode==='off')return status('off',managedMode==='off'?'Cobros desactivados en Vercel.':'Faltan las credenciales de PayPal en Vercel.');
 if(action==='save'){
 check(user.email_confirmed_at&&['ecufuelacademy@gmail.com','australwebstudio@gmail.com'].includes(user.email.toLowerCase()));
 const {mode,client,secret,merchant,webhook}=b;
 check(['off','sandbox','live'].includes(mode));
 if(mode==='off'){await rpc('save',{buyer:user.id,sealed:seal({mode})});return res.json({mode})}
 check([client,secret,merchant,webhook].every(x=>typeof x==='string'&&x.length>4&&x.length<300));
 c={mode,client,secret,merchant,webhook};
 }
 if(c.mode==='off')return res.status(hook?503:409).json({error:'PayPal está desactivado.'});
 const host='https://api-m'+(c.mode==='sandbox'?'.sandbox':'')+'.paypal.com';
 const t=await fetch(host+'/v1/oauth2/token',{method:'POST',headers:{Authorization:'Basic '+Buffer.from(c.client+':'+c.secret).toString('base64'),'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=client_credentials',signal:AbortSignal.timeout(12000)});
 if(action==='status'&&!t.ok)return status('off','PayPal rechazó las credenciales. Revisa el Client ID, Secret y entorno.');
 check(t.ok);const token=(await t.json()).access_token;check(token);
 const pay=(path,body,id)=>json(host+path,{Authorization:'Bearer '+token,...(id?{'PayPal-Request-Id':id,Prefer:'return=representation'}:{})},body);
 if(action==='save'||(managed&&['status','create'].includes(action))){
 const w=await pay('/v1/notifications/webhooks/'+encodeURIComponent(c.webhook));
 check(w.url===site+'/api/paypal?action=webhook'&&['CHECKOUT.ORDER.APPROVED','PAYMENT.CAPTURE.COMPLETED','PAYMENT.CAPTURE.REFUNDED','PAYMENT.CAPTURE.REVERSED'].every(n=>w.event_types.some(e=>e.name===n||e.name==='*')));
 if(action==='status')return status(c.mode);
 if(action==='save'){
 if(c.mode==='live')check(b.confirm==='ACTIVAR'&&env.PAYPAL_LIVE_ENABLED==='true');
 await rpc('save',{buyer:user.id,sealed:seal(c)});return res.json({mode:c.mode});
 }
 }
 const base='/v2/checkout/orders/';
 if(action==='create'){
 check(c.mode==='sandbox'||env.PAYPAL_LIVE_ENABLED==='true');
 check(Array.isArray(b.ids)&&b.ids.length&&b.ids.length<=50&&b.ids.every(i=>typeof i==='string')&&Number.isFinite(b.total)&&b.total>0);
 const id=randomUUID(),v=await rpc('create',{id,buyer:user.id,ticket:b.ticket||null,ids:b.ids,total:b.total,mode:c.mode,merchant:c.merchant});
 const o=await pay(base.slice(0,-1),{intent:'CAPTURE',purchase_units:[{custom_id:id,invoice_id:id,description:'ECU Fuel Academy · Compra digital',amount:{currency_code:'USD',value:Number(v.total).toFixed(2)}}],payment_source:{paypal:{experience_context:{shipping_preference:'NO_SHIPPING',user_action:'PAY_NOW',return_url:site+'/?pp=ok',cancel_url:site+'/?pp=cancel'}}}},id);
 // Validate the recipient and order against the server-side checkout before exposing approval.
 const order=await pay(base+encodeURIComponent(o.id)),unit=order.purchase_units?.[0];
 check(order.id===o.id&&order.purchase_units.length===1&&unit.custom_id===id&&unit.payee?.merchant_id===c.merchant&&unit.amount?.currency_code==='USD'&&unit.amount.value===Number(v.total).toFixed(2));
 const url=new URL(o.links.find(l=>['approve','payer-action'].includes(l.rel)).href);
 check(url.protocol==='https:'&&url.hostname===(c.mode==='sandbox'?'www.sandbox.paypal.com':'www.paypal.com'));
 await rpc('link',{id,remote:o.id});return res.json({url:url.href});
 }
 let remote=b.remote;
 if(hook){
 const h=req.headers;
 const result=await pay('/v1/notifications/verify-webhook-signature',{auth_algo:h['paypal-auth-algo'],cert_url:h['paypal-cert-url'],transmission_id:h['paypal-transmission-id'],transmission_sig:h['paypal-transmission-sig'],transmission_time:h['paypal-transmission-time'],webhook_id:c.webhook,webhook_event:b});
 check(result.verification_status==='SUCCESS');
 if(['PAYMENT.CAPTURE.REFUNDED','PAYMENT.CAPTURE.REVERSED'].includes(b.event_type)){
 const r=b.resource, capture=b.event_type.endsWith('REVERSED')?r.id:r.supplementary_data?.related_ids?.capture_id||r.links?.find(l=>l.rel==='up')?.href.match(/captures\/([A-Z0-9]+)/)?.[1];
 check(capture);await rpc('hold',{capture,reason:b.event_type});return res.status(204).end();
 }
 if(!['CHECKOUT.ORDER.APPROVED','PAYMENT.CAPTURE.COMPLETED'].includes(b.event_type))return res.status(204).end();
 remote=b.event_type==='CHECKOUT.ORDER.APPROVED'?b.resource.id:b.resource.supplementary_data.related_ids.order_id;
 }else check(action==='finish');
 check(/^[A-Z0-9]{10,32}$/.test(remote));
 const v=await rpc('lookup',{remote});check((hook||user.id===v.buyer)&&v.mode===c.mode&&v.merchant===c.merchant);
 if(!v.capture_id){
 let o=await pay(base+remote);
 const valid=a=>a?.currency_code==='USD'&&a.value===Number(v.total).toFixed(2);
 const unit=o.purchase_units[0];
 check(o.id===remote&&o.purchase_units.length===1&&unit.custom_id===v.id&&unit.payee.merchant_id===c.merchant&&valid(unit.amount));
 if(o.status==='APPROVED'){
 check(c.mode==='sandbox'||env.PAYPAL_LIVE_ENABLED==='true');
 await rpc('reserve',{remote});
 o=await pay(base+remote+'/capture',{},'cap-'+remote);
 }
 const cap=o.purchase_units[0].payments?.captures?.[0];
 check(o.id===remote&&o.status==='COMPLETED'&&cap?.status==='COMPLETED'&&cap.id&&valid(cap.amount));
 await rpc('paid',{remote,capture:cap.id});
 }
 return res.json({mode:c.mode,ids:v.items.map(i=>i.id)});
 }catch{if(managed&&action==='status')return res.json({mode:'off',managed:true,reason:'No se pudo validar la conexión o los eventos del webhook de PayPal.'});return res.status(400).json({error:'No se pudo verificar la operación en PayPal. Revisa la configuración o el estado del pedido antes de volver a intentar.'})}
}
 const req={headers:Object.fromEntries(request.headers),method:'POST',query:{action:new URL(request.url).searchParams.get('action')},body:managed?(envelope?.payload||{}):envelope};
 let status=200;
 return handler(req,{setHeader(){},status(s){status=s;return this},json(v){return Response.json(v,{status})},end(){return new Response(null,{status})}});
});