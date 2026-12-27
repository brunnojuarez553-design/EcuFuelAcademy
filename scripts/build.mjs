import { readFileSync, writeFileSync } from 'node:fs';
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY are required.');
if (!key.startsWith('sb_publishable_')) throw new Error('Use only a Supabase publishable key.');
const parsed = new URL(url);
if (parsed.protocol !== 'https:') throw new Error('Supabase URL must use HTTPS.');
// Activate only after reviewing the GA4 stream privacy configuration.
const gaMeasurementId=(process.env.GA4_MEASUREMENT_ID||'').trim();
if(gaMeasurementId&&!/^G-[A-Z0-9]{4,20}$/.test(gaMeasurementId))throw new Error('GA4_MEASUREMENT_ID must be a valid G- measurement identifier.');
const ga4=process.env.GA4_PRIVACY_READY==='true'&&gaMeasurementId?gaMeasurementId:null;
writeFileSync(new URL('../dist/config.js', import.meta.url), 'window.ECU_CONFIG='+JSON.stringify({url,key,gaMeasurementId:ga4})+';\n');


await import('./seo.mjs');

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
   const hook=await result.json();
   if(hook.url!=='https://ecufuelacademy.com/api/paypal?action=webhook')return console.warn('[PayPal readiness] Webhook destination does not match ECU Fuel Academy.');
   const required=['CHECKOUT.ORDER.APPROVED','PAYMENT.CAPTURE.COMPLETED','PAYMENT.CAPTURE.REFUNDED','PAYMENT.CAPTURE.REVERSED'];
   const events=Array.isArray(hook.event_types)?hook.event_types.map(e=>e.name):[];
   const missing=required.filter(name=>!events.includes(name)&&!events.includes('*'));
   if(missing.length)return console.warn('[PayPal readiness] Missing webhook events: '+missing.join(', '));
   console.log('[PayPal readiness] Live webhook URL and all four required events verified. Merchant ID present; recipient is validated when creating an order. No transaction created.');
  }catch{console.warn('[PayPal readiness] Unable to contact PayPal; deployment continues with runtime payment safeguards.')}
 }
 await checkPayPalReadiness();
