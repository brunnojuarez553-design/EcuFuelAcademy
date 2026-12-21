import { writeFileSync } from 'node:fs';
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY are required.');
if (!key.startsWith('sb_publishable_')) throw new Error('Use only a Supabase publishable key.');
const parsed = new URL(url);
if (parsed.protocol !== 'https:') throw new Error('Supabase URL must use HTTPS.');
writeFileSync(new URL('../dist/config.js', import.meta.url), 'window.ECU_CONFIG='+JSON.stringify({url,key})+';\n');

 // Server-side readiness check. Never expose secret values, tokens or provider responses.
 async function checkPayPalReadiness(){
  const {PAYPAL_MODE:mode,PAYPAL_CLIENT_ID:client,PAYPAL_CLIENT_SECRET:secret,PAYPAL_MERCHANT_ID:merchant,PAYPAL_WEBHOOK_ID:webhook}=process.env;
  if(mode!=='live')return console.log('[PayPal readiness] Live mode not enabled; no payment check.');
  if(![client,secret,merchant,webhook].every(v=>typeof v==='string'&&v.trim().length>4))return console.warn('[PayPal readiness] Missing production credentials.');
  const host='https://api-m.paypal.com';
  try{
   const response=await fetch(host+'/v1/oauth2/token',{method:'POST',headers:{Authorization:'Basic '+Buffer.from(client.trim()+':'+secret.trim()).toString('base64'),'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=client_credentials',signal:AbortSignal.timeout(10000),redirect:'error'});
   if(!response.ok)return console.warn('[PayPal readiness] OAuth rejected (HTTP '+response.status+').');
   const {access_token:token}=await response.json();
   if(!token)return console.warn('[PayPal readiness] No access token received.');
   console.log('[PayPal readiness] Live OAuth verified.');
   const result=await fetch(host+'/v1/notifications/webhooks/'+encodeURIComponent(webhook.trim()),{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(10000),redirect:'error'});
   if(!result.ok)return console.warn('[PayPal readiness] Webhook lookup failed (HTTP '+result.status+').');
   let hook=await result.json();
   const expected='https://ecufuelacademy.com/api/paypal?action=webhook';
   const required=['CHECKOUT.ORDER.APPROVED','PAYMENT.CAPTURE.COMPLETED','PAYMENT.CAPTURE.REFUNDED','PAYMENT.CAPTURE.REVERSED'];
   const previous=new URL(hook.url);
   if(!['ecufuelacademy.com','www.ecufuelacademy.com','ecu-fuel-academy.vercel.app'].includes(previous.hostname))return console.warn('[PayPal readiness] Webhook points outside the known ECU Fuel domains; no changes made.');
   const initialEvents=Array.isArray(hook.event_types)?hook.event_types.map(e=>e.name).filter(n=>typeof n==='string'):[];
   const missingInitial=required.filter(name=>!initialEvents.includes(name)&&!initialEvents.includes('*'));
   const changes=[];
   if(hook.url!==expected)changes.push({op:'replace',path:'/url',value:expected});
   if(missingInitial.length)changes.push({op:'replace',path:'/event_types',value:[...new Set([...initialEvents,...missingInitial])].map(name=>({name}))});
   if(changes.length){
    const repaired=await fetch(host+'/v1/notifications/webhooks/'+encodeURIComponent(webhook.trim()),{method:'PATCH',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(changes),signal:AbortSignal.timeout(10000),redirect:'error'});
    if(!repaired.ok)return console.warn('[PayPal readiness] ECU Fuel webhook repair rejected (HTTP '+repaired.status+').');
    const reread=await fetch(host+'/v1/notifications/webhooks/'+encodeURIComponent(webhook.trim()),{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(10000),redirect:'error'});
    if(!reread.ok)return console.warn('[PayPal readiness] Webhook repair completed but could not re-read.');
    hook=await reread.json();
    console.log('[PayPal readiness] Corrected ECU Fuel webhook configuration without removing existing event subscriptions.');
   }
   if(hook.url!==expected)return console.warn('[PayPal readiness] Webhook destination does not match ECU Fuel Academy.');
   const events=Array.isArray(hook.event_types)?hook.event_types.map(e=>e.name):[];
   const missing=required.filter(name=>!events.includes(name)&&!events.includes('*'));
   if(missing.length)return console.warn('[PayPal readiness] Missing webhook events: '+missing.join(', '));
   console.log('[PayPal readiness] Live webhook URL and all four required events verified. Merchant ID present; recipient is validated when creating an order. No transaction created.');
  }catch{console.warn('[PayPal readiness] Unable to contact PayPal; deployment continues with runtime payment safeguards.')}
 }
 await checkPayPalReadiness();
