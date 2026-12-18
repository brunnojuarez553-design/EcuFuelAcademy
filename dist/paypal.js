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
 <p>Solo para software con precio en USD. La entrega se coordina con el equipo. Las pruebas no generan pedidos reales.</p>
 <p>En PayPal Developer, crea una aplicación y registra este webhook para CHECKOUT.ORDER.APPROVED, PAYMENT.CAPTURE.COMPLETED, PAYMENT.CAPTURE.REFUNDED y PAYMENT.CAPTURE.REVERSED.</p>
 <code style="overflow-wrap:anywhere">https://ecufuelacademy.com/api/paypal?action=webhook</code>
 <form hidden autocomplete="off"><label class="field">Entorno<select name="mode"><option value="sandbox">Pruebas (Sandbox)</option><option value="live">Producción</option></select></label>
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
 try{const j=await call(action,data);status.textContent=labels[j.mode];f.hidden=false;msg.textContent=action==='save'?'Configuración actualizada.':'';f.reset();f.elements.mode.onchange()}
 catch(e){msg.textContent=e.message;if(action==='status')status.textContent='Configuración pendiente'}
 }
 f.onsubmit=e=>{e.preventDefault();const data=Object.fromEntries(new FormData(f));f.elements.secret.value='';run('save',data)};
 f.querySelector('[type=button]').onclick=()=>{if(confirm('¿Desconectar PayPal y borrar las credenciales guardadas?'))run('save',{mode:'off'})};
 await run('status');
}
async function mount(){
 const root=document.querySelector('.ecu-summary');
 if(root&&state.admin&&['ecufuelacademy@gmail.com','australwebstudio@gmail.com'].includes(user?.email?.toLowerCase())&&!root.parentElement.querySelector('[data-pp=config]'))setup(root);
 const panel=document.querySelector('.shop-summary');
 if(!panel||panel.dataset.pp||!panel.querySelector('[data-shop-action=ask]'))return;
 panel.dataset.pp='cart';
 const ids=[...state.cart],items=ids.map(id=>state.items.find(p=>p.id===id));
 if(!items.length||items.some(p=>p?.kind!=='software'||Number(p.price)<=0||!Number.isFinite(Number(p.price))||p.currency!=='USD'))return;
 const total=items.reduce((n,p)=>n+Math.round(Number(p.price)*100),0)/100;
 const j=await call('status').catch(()=>null);
 if(!j||j.mode==='off')return;
 const btn=document.createElement('button');btn.className='btn';btn.style.cssText='background:#ffc439;color:#102952;margin-bottom:12px;width:100%';
 btn.textContent=j.mode==='sandbox'?'Probar PayPal · Sin cobro':'Pagar con PayPal';
 panel.querySelector('[data-shop-action=ask]').before(btn);
 panel.querySelector('.shop-summary-note').textContent='Confirma el importe en PayPal. Coordinaremos la entrega del software contigo.';
 btn.onclick=async()=>{btn.disabled=true;try{const order=await call('create',{ids,total});location.assign(order.url)}catch(e){toast(e.message);btn.disabled=false}};
}
new MutationObserver(mount).observe(document.getElementById('app'),{childList:true,subtree:true});mount();
const params=new URLSearchParams(location.search);
if(['cancel','ok'].includes(params.get('pp'))){
 const remote=params.get('token'),ok=params.get('pp')==='ok';
 history.replaceState(null,'','/#carrito');
 if(!ok){render();toast('Pago cancelado. Conservamos tu carrito.');return}
 call('finish',{remote}).then(j=>{
 if(j.mode==='live'){state.cart=state.cart.filter(id=>!j.ids.includes(id));localStorage.setItem('ecu-fuel-cart-v1',JSON.stringify(state.cart));update();location.hash='cuenta'}
 render();toast(j.mode==='sandbox'?'Prueba completada sin cobro.':'Pago confirmado. Consulta Mis compras.');
 }).catch(e=>{render();toast(e.message)});
}
})();