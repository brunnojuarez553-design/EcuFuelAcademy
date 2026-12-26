import { readFileSync, writeFileSync } from 'node:fs';
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY are required.');
if (!key.startsWith('sb_publishable_')) throw new Error('Use only a Supabase publishable key.');
const parsed = new URL(url);
if (parsed.protocol !== 'https:') throw new Error('Supabase URL must use HTTPS.');
writeFileSync(new URL('../dist/config.js', import.meta.url), 'window.ECU_CONFIG='+JSON.stringify({url,key})+';\n');


// Public search metadata. Private account routes remain protected by Supabase.
const canonical = 'https://ecufuelacademy.com/';
const seoTitle = 'ECU Fuel Academy | Cursos, diagramas y calibración automotriz';
const seoDescription = 'Capacitación en electrónica automotriz, cursos de WinOLS, FORScan y diagnóstico, diagramas eléctricos por marca y modelo, y servicios de calibración.';
const indexPath = new URL('../dist/index.html', import.meta.url);
let html = readFileSync(indexPath, 'utf8');
html = html.replaceAll('assets/logo-transparent.png', 'assets/logo-transparent-v2.webp')
  .replaceAll('https://ecu-fuel-academy.vercel.app/', canonical)
  .replace(/<title>[^<]*<\/title>/, '<title>'+seoTitle+'</title>')
  .replace(/(<meta name="description" content=")[^"]*(")/, '$1'+seoDescription+'$2')
  .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*(")/g, '$1'+seoTitle+'$2')
  .replace(/(<meta (?:property="og:description"|name="twitter:description") content=")[^"]*(")/g, '$1'+seoDescription+'$2');
const schema = { '@context':'https://schema.org', '@graph':[
  {'@type':'Organization','@id':canonical+'#organization',name:'ECU Fuel Academy',url:canonical,logo:canonical+'assets/logo-transparent.png'},
  {'@type':'WebSite','@id':canonical+'#website',name:'ECU Fuel Academy',url:canonical,inLanguage:'es-VE',publisher:{'@id':canonical+'#organization'}}
]};
if (!html.includes('rel="canonical"')) {
  html = html.replace('</head>', '<link rel="canonical" href="'+canonical+'"><script type="application/ld+json">'+JSON.stringify(schema)+'</script></head>');
}
// Useful HTML before the interactive catalogue loads, also accessible without scripting.
const fallback = '<section class="section"><div class="wrap"><h1>ECU Fuel Academy: electrónica automotriz profesional</h1><p>Cursos de formación en línea, software y herramientas automotrices, calibraciones y una biblioteca de diagramas eléctricos.</p><ul><li><a href="#academia">Academia: cursos de WinOLS, FORScan, HP Tuners, Master Ford, DPS, transmisiones y osciloscopio</a></li><li><a href="#diagramas">Diagramas eléctricos por marca, modelo y año, con registro gratuito</a></li><li><a href="#tienda">Software y recursos técnicos</a></li><li><a href="#calibraciones">Servicios de calibración y solicitudes técnicas personalizadas</a></li></ul></div></section>';
html = html.replace('<main id="app"></main>', '<main id="app">'+fallback+'</main>');
writeFileSync(indexPath, html);
// The current SPA uses hash routes. Only the canonical, crawlable root belongs in this sitemap.
writeFileSync(new URL('../dist/robots.txt',import.meta.url), 'User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+canonical+'sitemap.xml\n');
writeFileSync(new URL('../dist/sitemap.xml',import.meta.url), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'+canonical+'</loc></url></urlset>\n');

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
