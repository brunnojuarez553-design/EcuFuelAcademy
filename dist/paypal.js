(()=>{
async function call(action,data={}){
 const session=(await db.auth.getSession()).data.session;
 if(!session)throw Error('Ingresa a tu cuenta para continuar.');
 const r=await fetch('/api/paypal?action='+action,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.access_token},body:JSON.stringify(data)});
 const j=await r.json();if(!r.ok)throw Error(j.error||'Operación pendiente.');return j;
}
const labels={off:'Desactivado',sandbox:'Pruebas',live:'Activo'};
async function setup(root){
 const el=document.createElement('details');el.className='ecu-work';el.style.marginBlock='16px';el.dataset.pp='config';
 el.innerHTML=`<summary style="cursor:pointer;font-weight:700">PayPal Business · <span>Verificando conexión…</span></summary>
 <p>Para software, cursos y calibraciones con precio en USD. Los trabajos a medida requieren entrega del técnico. Las pruebas no generan pedidos reales.</p>
 <p>En PayPal Developer, crea una aplicación y registra este webhook para CHECKOUT.ORDER.APPROVED, PAYMENT.CAPTURE.COMPLETED, PAYMENT.CAPTURE.REFUNDED y PAYMENT.CAPTURE.REVERSED.</p>
 <code style="overflow-wrap:anywhere">https://ecufuelacademy.com/api/paypal?action=webhook</code>
 <p><button type="button" class="btn secondary" data-pp-check>Verificar conexión</button></p><form hidden autocomplete="off"><label class="field">Entorno<select name="mode"><option value="sandbox">Pruebas (Sandbox)</option><option value="live">Producción</option></select></label>
 <label class="field">ID de cliente (Client ID)<input name="client" required></label>
 <label class="field">Clave secreta (Secret)<input type="password" autocomplete="new-password" name="secret" required></label>
 <label class="field">ID del comercio (Merchant ID)<input name="merchant" required></label>
 <label class="field">ID del webhook<input name="webhook" required></label>
 <label class="field" hidden>Escribe ACTIVAR para habilitar cobros reales. Requiere habilitación del servidor.<input name="confirm"></label>
 <button class="btn">Validar y guardar</button> <button type="button" class="btn secondary">Desconectar</button></form><p role="status"></p>`;
 root.after(el);
 const f=el.querySelector('form'),status=el.querySelector('span'),msg=el.querySelector('p[role]');
 f.elements.mode.onchange=()=>f.elements.confirm.parentElement.hidden=f.elements.mode.value!=='live';
 async function run(action,data){
 try{const j=await call(action,data);status.textContent=labels[j.mode];f.hidden=Boolean(j.managed);msg.textContent=j.managed?(j.reason||'Credenciales administradas de forma segura desde Vercel. Conexión y webhook verificados.'):(action==='save'?'Configuración actualizada.':'');f.reset();f.elements.mode.onchange()}
 catch(e){msg.textContent=e.message;if(action==='status')status.textContent='Configuración pendiente'}
 }
 el.querySelector('[data-pp-check]').onclick=()=>run('status');
 f.onsubmit=e=>{e.preventDefault();const data=Object.fromEntries(new FormData(f));f.elements.secret.value='';run('save',data)};
 f.querySelector('[type=button]').onclick=()=>{if(confirm('¿Desconectar PayPal y borrar las credenciales guardadas?'))run('save',{mode:'off'})};
 await run('status');
}
async function deliver(box){
 const owner=user?.id;
 box.textContent='Verificando tus compras…';
 const {data,error}=await db.rpc('efa_downloads');
 if(!box.isConnected||owner!==user?.id)return;
 box.textContent=error?'No pudimos verificar tus compras.':data.length?'':'Aún no tienes archivos digitales disponibles.';
 if(error||!data?.length){
  const retry=document.createElement('button');retry.className='btn';retry.textContent=error?'Reintentar':'Actualizar compras';
  retry.onclick=()=>{if(owner===user?.id)deliver(box)};
  box.append(retry);return;
 }
 for(const file of data||[]){
 const row=document.createElement('article');row.className='my-card';
 const title=document.createElement('h3');title.textContent=file.product;
 const btn=document.createElement('button');btn.className='btn';btn.style.cssText='max-width:100%;overflow-wrap:anywhere;white-space:normal';
 row.style.minWidth='0';title.style.overflowWrap='anywhere';
 const info=document.createElement('p');info.style.overflowWrap='anywhere';
 const size=Number(file.bytes);
 info.textContent=file.filename+' · '+new Intl.NumberFormat('es-VE',{maximumFractionDigits:2}).format(size>=1048576?size/1048576:size/1024)+(size>=1048576?' MB':' KB');
 const feedback=document.createElement('small');feedback.setAttribute('role','status');feedback.style.display='block';
 const label='Descargar archivo';btn.textContent=label;btn.setAttribute('aria-label','Descargar '+file.filename);
 btn.onclick=async()=>{
 if(owner!==user?.id)return;feedback.textContent='';btn.disabled=true;btn.textContent='Preparando descarga…';
 try{
 const session=(await db.auth.getSession()).data.session;
 const r=await fetch('/api/purchase-file',{method:'POST',headers:{Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'},body:JSON.stringify({asset:file.file_id})});
 if(r.status===403||r.status===401){feedback.textContent="No pudimos confirmar el acceso. Revisa tu sesión y el estado del pago.";return}
 if(!r.ok)throw Error();
 const blob=await r.blob();if(blob.size!==Number(file.bytes))throw Error();
 if(owner!==user?.id||!box.isConnected)return;
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.filename;document.body.append(a);a.click();a.remove();feedback.textContent="Descarga iniciada. Revisa las descargas de tu navegador.";setTimeout(()=>URL.revokeObjectURL(a.href),60000);
 }catch{feedback.textContent='No se pudo descargar el archivo. Inténtalo de nuevo o contacta a soporte.'}
 finally{btn.disabled=false;btn.textContent=label}
 };
 row.append(title,info,btn,feedback);box.append(row);
 }
}
async function tickets(buttons){
 const owner=user?.id;
 const [cfg,paid]=await Promise.all([call('status').catch(()=>null),db.rpc('efa_settled_tickets')]);
 if(!cfg||cfg.mode==='off'||paid.error||owner!==user?.id)return;
 for(const b of buttons){
 const ticket=b.dataset.techId,r=state.requests.find(x=>x.id===ticket);
 if(!r||!['accepted','processing','delivered'].includes(r.status)||r.quote_currency!=='USD'||!(Number(r.quote_amount)>0)||paid.data.includes(ticket))continue;
 const pay=document.createElement('button');pay.className='btn';pay.textContent=cfg.mode==='sandbox'?'Probar PayPal':'Pagar con PayPal';
 pay.onclick=async()=>{pay.disabled=true;try{const o=await call('create',{ticket,ids:[ticket],total:Number(r.quote_amount)});location.assign(o.url)}catch(e){toast(e.message);pay.disabled=false}};
 b.before(pay);
 }
}
async function mount(){
 const box=document.querySelector('[data-efa-paid]');
 if(box&&!box.dataset.loaded&&user){box.dataset.loaded='1';deliver(box)}
 if(user&&location.hash==='#cuenta'){
 const buttons=[...document.querySelectorAll('.tech-request-card [data-tech-action="view"]:not([data-pp])')];
 buttons.forEach(b=>b.dataset.pp='check');if(buttons.length)tickets(buttons);
 }

 const root=document.querySelector('.ecu-summary');
 if(root&&state.admin&&['ecufuelacademy@gmail.com','australwebstudio@gmail.com'].includes(user?.email?.toLowerCase())&&!root.parentElement.querySelector('[data-pp=config]'))setup(root);
 const panel=document.querySelector('.shop-summary');
 if(!panel||panel.dataset.pp||!panel.querySelector('[data-shop-action=ask]'))return;
 panel.dataset.pp='cart';
 const ids=[...state.cart],items=ids.map(id=>state.items.find(p=>p.id===id));
 if(!items.length||items.some(p=>!['software','course','calibration'].includes(p?.kind)||Number(p.price)<=0||!Number.isFinite(Number(p.price))||p.currency!=='USD'))return;
 const total=items.reduce((n,p)=>n+Math.round(Number(p.price)*100),0)/100;
 const j=await call('status').catch(()=>null);
 if(!j||j.mode==='off')return;
 const btn=document.createElement('button');btn.className='btn';btn.style.cssText='background:#ffc439;color:#102952;margin-bottom:12px;width:100%';
 btn.textContent=j.mode==='sandbox'?'Probar PayPal · Sin cobro':'Pagar con PayPal';
 panel.querySelector('[data-shop-action=ask]').before(btn);
 panel.querySelector('.shop-summary-note').textContent='Confirma el importe en PayPal. Encontrarás tus compras en Descargas o Mis cursos.';
 btn.onclick=async()=>{btn.disabled=true;try{const order=await call('create',{ids,total});location.assign(order.url)}catch(e){toast(e.message);btn.disabled=false}};
}
new MutationObserver(mount).observe(document.getElementById('app'),{childList:true,subtree:true});mount();
const params=new URLSearchParams(location.search);
if(['cancel','ok'].includes(params.get('pp'))){
 const remote=params.get('token'),ok=params.get('pp')==='ok';
 history.replaceState(null,'','/#carrito');
 if(!ok){render();toast('Pago cancelado. Conservamos tu carrito.');return}
 call('finish',{remote}).then(j=>{
 if(j.mode==='live'){state.cart=state.cart.filter(id=>!j.ids.includes(id));localStorage.setItem('ecu-fuel-cart-v1',JSON.stringify(state.cart));update();location.replace('/#cuenta');location.reload()}
 render();toast(j.mode==='sandbox'?'Prueba completada sin cobro.':'Pago confirmado. Consulta Mis compras.');
 }).catch(e=>{render();toast(e.message)});
}
})();