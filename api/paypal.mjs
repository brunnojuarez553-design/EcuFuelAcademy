export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');
 const action=req.query?.action;
 if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).end();}
 if(!['status','save','create','finish','webhook'].includes(action))return res.status(400).json({error:'Operación de pago no válida.'});
 const authorization=req.headers?.authorization;
 if(action!=='webhook'&&(typeof authorization!=='string'||!/^Bearer [^\s]+$/i.test(authorization)))return res.status(401).json({error:'Inicia sesión para continuar.'});
 if(action==='webhook'){
  const required=['paypal-auth-algo','paypal-cert-url','paypal-transmission-id','paypal-transmission-sig','paypal-transmission-time'];
  if(required.some(name=>typeof req.headers?.[name]!=='string'||!req.headers[name].trim()))return res.status(400).json({error:'Faltan los encabezados de verificación del webhook.'});
 }
 if(action==='create'&&(req.body?.termsAccepted!==true||req.body?.termsVersion!=='2026-12-22-v2'))return res.status(400).json({error:'Actualiza la página y acepta la versión vigente de los Términos y condiciones antes de pagar.'});
 const key=process.env.ECU_PAYPAL_KEY;
 if(!key)return res.status(503).json({error:'Falta configurar el servidor de pagos.'});
 const headers={'content-type':'application/json','x-efa-key':key,'x-efa-config-source':'vercel'};
 for(const [name,value] of Object.entries(req.headers))if(name==='authorization'||name.startsWith('paypal-'))headers[name]=value;
 try{
 const r=await fetch(process.env.SUPABASE_URL+'/functions/v1/efa-paypal?action='+action,{method:'POST',headers,body:JSON.stringify({payload:req.body||{},config:{mode:process.env.PAYPAL_MODE||'off',client:process.env.PAYPAL_CLIENT_ID||'',secret:process.env.PAYPAL_CLIENT_SECRET||'',merchant:process.env.PAYPAL_MERCHANT_ID||'',webhook:process.env.PAYPAL_WEBHOOK_ID||''}}),redirect:'error'});
 if(r.status===204)return res.status(204).end();
 const data=await r.json();
 if(!r.ok&&!data.error)throw Error();
 return res.status(r.status).json(data);
 }catch{return res.status(502).json({error:'No se pudo contactar al servicio de pagos.'})}
}