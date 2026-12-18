export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 const {action}=req.query;
 if(req.method!=='POST'||!['status','save','create','finish','webhook'].includes(action))return res.status(405).end();
 const key=process.env.ECU_PAYPAL_KEY;
 if(!key)return res.status(503).json({error:'Falta configurar el servidor de pagos.'});
 const headers={'content-type':'application/json','x-efa-key':key};
 for(const [name,value] of Object.entries(req.headers))if(name==='authorization'||name.startsWith('paypal-'))headers[name]=value;
 try{
 const r=await fetch(process.env.SUPABASE_URL+'/functions/v1/efa-paypal?action='+action,{method:'POST',headers,body:JSON.stringify(req.body||{}),redirect:'error'});
 if(r.status===204)return res.status(204).end();
 const data=await r.json();
 if(!r.ok&&!data.error)throw Error();
 return res.status(r.status).json(data);
 }catch{return res.status(502).json({error:'No se pudo contactar al servicio de pagos.'})}
}