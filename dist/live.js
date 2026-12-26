let invitationAccessToken=(()=>{
 const fragment=new URLSearchParams(location.hash.slice(1));
 return fragment.get('type')==='invite' && fragment.has('refresh_token')
  ? fragment.get('access_token') : null;
})();
let settingInvitePassword=false;
const db=window.supabase.createClient(ECU_CONFIG.url,ECU_CONFIG.key);
let servicePrices=[];
let authMode='login',authBusy=true,authError='',user=null,recovery=false,adminItems=[],catalogError='';
const get=async(table,select='*')=>{const {data,error}=await db.from(table).select(select);if(error)throw error;return data||[]};
function productView(p){return {...p,cat:p.categories?.name||({physical:'Equipos y herramientas',software:'Software',calibration:'Calibraciones',course:'Cursos'}[p.kind]),type:p.kind==='course'?'academia':p.kind==='calibration'?'calibraciones':'tienda',icon:p.kind==='course'?'academy':p.kind==='software'?'code':p.kind==='calibration'?'file':'tool',desc:p.description};}
async function refreshCatalog(){try{const [rows,prices]=await Promise.all([get('products','*,categories(name)'),get('calibration_service_prices','slug,title,usd').catch(()=>null)]);if(prices)servicePrices=prices;state.items=rows.filter(x=>x.active).map(productView);catalogError='';if(state.admin)adminItems=rows.map(productView)}catch(e){catalogError='No pudimos cargar el catálogo. Intenta nuevamente.'}render()}
async function syncUser(session){const current=session?.user?.id;user=session?.user||null;state.profile=null;state.admin=false;state.orders=[];state.requests=[];state.enrollments=[];adminItems=[];if(!user){authBusy=false;await refreshCatalog();return}authBusy=true;render();try{
const [p,a,o,r,en]=await Promise.all([db.from('profiles').select('*').eq('id',current).maybeSingle(),db.from('admin_users').select('user_id').eq('user_id',current).maybeSingle(),db.from('orders').select('*,order_items(name_snapshot,quantity)').eq('user_id',current).order('created_at',{ascending:false}),db.from('technical_requests').select('*').eq('user_id',current).order('created_at',{ascending:false}),db.from('enrollments').select('*,courses(products(name))').eq('user_id',current)]);
if(user?.id!==current)return;
for(const x of [p,a,o,r,en])if(x.error)throw x.error;
if(!p.data){const result=await db.from('profiles').insert({id:current,full_name:String(user.user_metadata?.full_name||'')});if(result.error&&result.error.code!=='23505')throw result.error;}
state.profile={...p.data,name:p.data?.full_name||user.user_metadata?.full_name||user.email,email:user.email};state.admin=!!a.data;
state.orders=(o.data||[]).map(x=>({...x,items:x.order_items.map(i=>i.name_snapshot+' × '+i.quantity)}));state.requests=r.data||[];state.enrollments=en.data||[];
}catch(e){authError='No pudimos cargar todos los datos de tu cuenta.'}finally{if(user?.id===current){authBusy=false;await refreshCatalog()}}}
function changeAuth(mode){authMode=mode;authError='';render()}
function authForm(){const signup=authMode==='signup',reset=authMode==='reset';return '<form class="formbox" onsubmit="authenticate(event)"><h3>'+(signup?'Crear cuenta':reset?'Recuperar contraseña':'Iniciar sesión')+'</h3>'+(authError?notice(esc(authError)):'')+(signup?field('Nombre completo','name'):'')+field('Correo electrónico','email','email')+(reset?'':'<label class="field">Contraseña<input type="password" name="password" autocomplete="'+(signup?'new-password':'current-password')+'" minlength="8" required></label>')+'<button class="btn">'+(signup?'Registrarme':reset?'Enviar enlace':'Ingresar')+'</button><div class="row" style="margin-top:18px"><button type="button" class="tab" onclick="changeAuth(\''+(signup?'login':'signup')+'\')">'+(signup?'Ya tengo cuenta':'Crear cuenta')+'</button>'+(reset?'<button type="button" class="tab" onclick="changeAuth(\'login\')">Volver</button>':'<button type="button" class="tab" onclick="changeAuth(\'reset\')">Olvidé mi contraseña</button>')+'</div></form>'}
async function authenticate(e){e.preventDefault();const form=e.target,button=form.querySelector('button');button.disabled=true;const d=Object.fromEntries(new FormData(form));try{let result;if(authMode==='signup')result=await db.auth.signUp({email:d.email,password:d.password,options:{data:{full_name:d.name},emailRedirectTo:location.origin}});else if(authMode==='reset')result=await db.auth.resetPasswordForEmail(d.email,{redirectTo:location.origin});else result=await db.auth.signInWithPassword({email:d.email,password:d.password});if(result.error)throw result.error;if(authMode==='signup'&&!result.data.session){authMode='login';authError='Revisa tu correo para confirmar la cuenta.';render()}else if(authMode==='reset'){authError='Si la cuenta existe, recibirás un enlace de recuperación.';render()}else if(result.data.session){await syncUser(result.data.session);location.hash='cuenta'}}catch(err){authError=errorVe(err);render()}finally{button.disabled=false}}
async function updatePassword(e){e.preventDefault();const {error}=await db.auth.updateUser({password:new FormData(e.target).get('password')});if(error){toast(errorVe(error));return}if(settingInvitePassword){
 settingInvitePassword=false;
 recovery=false;
 authMode='login';
 const {error:signOutError}=await db.auth.signOut({scope:'local'});
 toast(signOutError?'Contraseña guardada.':'Contraseña guardada. Inicia sesión para continuar.');
 render();
 return;
}recovery=false;authMode='login';toast('Contraseña actualizada.');render()}
async function logout(){const {error}=await db.auth.signOut();if(error){toast('No pudimos cerrar la sesión.');return}state.cart=[];location.hash='cuenta'}
function account(){const h=heading('Área privada','Mi cuenta','Gestiona tus compras, formación y servicios técnicos.');if(recovery)return h+section('<form class="formbox" onsubmit="updatePassword(event)"><h3>'+(settingInvitePassword?'Crea tu contraseña para iniciar sesión':'Establece una nueva contraseña')+'</h3><label class="field">Contraseña<input name="password" type="password" minlength="8" required></label><button class="btn">Guardar</button></form>');if(authBusy)return h+section(empty('Cargando cuenta…'));if(!user)return h+section(authForm());let content=accountTab==='compras'?ordersTable():accountTab==='solicitudes'?requestsTable():accountTab==='cursos'?(state.enrollments.length?state.enrollments.map(x=>'<div class="details"><b>'+esc(x.courses?.products?.name||'Curso inscrito')+'</b><p>'+esc(x.status==='active'?'Inscripción activa':'Acceso retirado')+'</p></div>').join(''):empty('Todavía no tienes cursos inscritos.')):empty('Las descargas autorizadas estarán disponibles al conectar R2.');return h+section('<div class="heading"><div><h2>Hola, '+esc(state.profile?.name||user.email)+'</h2><p class="muted">'+esc(user.email)+'</p></div><div class="row">'+(state.admin?btn('Administración','#admin'):'')+'<button class="tab" onclick="logout()">Cerrar sesión</button></div></div>'+tabs([['compras','Mis compras'],['descargas','Descargas'],['cursos','Mis cursos'],['solicitudes','Solicitudes']],accountTab,'setAccount')+content)}
function detail(id){const p=state.items.find(x=>x.id===id);if(!p)return;const m=document.querySelector('#modal');m.innerHTML='<button class="iconbtn close" aria-label="Cerrar" onclick="this.closest(\'dialog\').close()">✕</button><div class="tag">'+esc(p.cat)+'</div><h2>'+esc(p.name)+'</h2><p class="muted">'+esc(p.desc)+'</p><p class="price">'+esc(p.currency)+' '+numberVe(p.price)+'</p><div class="row"><button class="btn" onclick="add(\''+p.id+'\')">Agregar al carrito</button><a class="btn secondary" href="'+whats+'" target="_blank" rel="noopener">Consultar por WhatsApp</a></div>';m.showModal()}
function add(id){state.cart.push(id);update();document.querySelector('#modal').close();toast('Producto agregado al carrito.')}
function checkout(){toast('El proceso de pago está pendiente de configuración. Puedes consultar por WhatsApp.')}
function requestPage(){const h=heading('Calibraciones','Solicitud técnica','Registra una solicitud para evaluación del equipo.');if(!user)return h+section(empty('Inicia sesión para enviar tu solicitud y hacerle seguimiento.')+btn('Mi cuenta','#cuenta'));return h+section('<form class="formbox" onsubmit="sendRequest(event)"><div class="formgrid">'+field('Marca','marca')+field('Modelo','modelo')+field('Año','anio','number',false)+field('Motor','motor','text',false)+field('Identificación de ECU','ecu','text',false)+field('Número de calibración','calibration_number')+field('Número de hardware','hardware_number')+field('Herramienta de lectura','read_tool')+'</div>'+textarea('Descripción del trabajo','detalle')+notice('Después de registrar la solicitud, abre su detalle en Mi cuenta para adjuntar el archivo original.')+'<button class="btn">Enviar solicitud</button></form>')}
async function sendRequest(e){e.preventDefault();const d=Object.fromEntries(new FormData(e.target));const b=e.target.querySelector('button');for(const key of ['calibration_number','hardware_number','read_tool']){d[key]=String(d[key]||'').trim();if(!d[key]||d[key].length>120){toast('Completa los tres datos de identificación y lectura de la ECU.');return}}b.disabled=true;const {error}=await db.from('technical_requests').insert({user_id:user.id,vehicle_make:d.marca,vehicle_model:d.modelo,vehicle_year:d.anio?Number(d.anio):null,engine:d.motor||null,ecu:d.ecu||null,calibration_number:d.calibration_number,hardware_number:d.hardware_number,read_tool:d.read_tool,description:d.detalle});if(error){toast(errorVe(error));b.disabled=false;return}const {data}=await db.auth.getSession();await syncUser(data.session);accountTab='solicitudes';location.hash='cuenta';toast('Solicitud registrada.')}
const statuses={received:'Recibida',reviewing:'En revisión',quoted:'Cotizada',accepted:'Aceptada',processing:'En proceso',delivered:'Entregada',cancelled:'Cancelada',pending:'Pendiente',paid:'Pagado',completed:'Completado',shipped:'Enviado',refunded:'Reembolsado'};
function requestsTable(admin=false){
 const records=[...(admin?adminRequests:state.requests)].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
 if(!records.length)return empty('No hay solicitudes registradas.');
 return '<div class="tablebox"><table><thead><tr><th>Solicitud</th><th>Vehículo</th><th>Estado</th><th>Cotización</th><th>Acción</th></tr></thead><tbody>'+
 records.map(r=>'<tr><td>'+esc(r.id.slice(0,8))+'</td><td>'+esc(r.vehicle_make+' '+r.vehicle_model)+'</td><td>'+esc(statuses[r.status]||r.status)+'</td><td>'+requestQuote(r)+'</td><td><button class="tab" onclick="'+(admin?'editRequest':'viewRequest')+'(\''+r.id+'\')">'+(admin?'Gestionar':'Ver solicitud')+'</button></td></tr>').join('')+'</tbody></table></div>';
}
function requestQuote(r){
 return r.quote_amount==null?'Pendiente':esc(r.quote_currency||'USD')+' '+new Intl.NumberFormat('es-VE',{minimumFractionDigits:2,maximumFractionDigits:2}).format(r.quote_amount);
}
function requestDetails(r){
 const data=[['Vehículo', [r.vehicle_make,r.vehicle_model,r.vehicle_year].filter(Boolean).join(' ')],['Motor',r.engine],['ECU',r.ecu],['Número de calibración',r.calibration_number],['Número de hardware',r.hardware_number],['Herramienta de lectura',r.read_tool],['Estado',statuses[r.status]||r.status]];
 return '<dl>'+data.map(([label,value])=>'<dt>'+label+'</dt><dd>'+esc(value||'Sin indicar')+'</dd>').join('')+'</dl><h4>Descripción del trabajo</h4><p class="muted">'+esc(r.description)+'</p>';
}
function viewRequest(id){
 const r=state.requests.find(x=>x.id===id);
 if(!r)return;
 const m=document.querySelector('#modal');
 m.innerHTML='<h3>Solicitud '+esc(id.slice(0,8))+'</h3>'+requestDetails(r)+'<p>Cotización: '+requestQuote(r)+'</p><div data-request-history aria-live="polite"></div><button class="btn secondary" onclick="this.closest(\'dialog\').close()">Cerrar</button>';
 m.showModal();
 loadRequestHistory(id,m.querySelector('[data-request-history]'));
 setupRequestFiles(m,id,false);
}
async function loadRequestHistory(id,container){
 container.textContent='Cargando historial…';
 const {data,error}=await db.from('request_events').select('status,message,created_at').eq('request_id',id).order('created_at',{ascending:false}).limit(50);
 if(!container.isConnected)return;
 if(error){container.textContent='No pudimos cargar el historial.';return}
 container.innerHTML='<h4>Historial reciente</h4>'+(data.length?'<ul>'+data.map(event=>'<li><strong>'+esc(statuses[event.status]||event.status)+'</strong> · '+esc(new Date(event.created_at).toLocaleString('es-VE',{timeZone:'America/Caracas'}))+(event.message?' · '+esc(event.message):'')+'</li>').join('')+'</ul>':'<p class="muted">Todavía no hay movimientos registrados.</p>');
}
function setupRequestFiles(dialog,id,admin){
 const request=(admin?adminRequests:state.requests).find(row=>row.id===id);
 mountTicketChat(dialog,request,admin);
 const canUpload=admin?!['cancelled','delivered'].includes(request.status):['received','reviewing','quoted'].includes(request.status);
 const area=document.createElement('section');
 area.innerHTML='<h4>Archivos de la solicitud</h4><div data-request-files aria-live="polite"></div>';
 dialog.querySelector('[data-request-history]').before(area);
 const list=area.querySelector('[data-request-files]');
 const refresh=async()=>{
  list.textContent='Cargando archivos…';
  const {data,error}=await db.rpc('list_request_files',{p_request:id});
  if(error){list.textContent='No pudimos consultar los archivos.';return}
  for(let i=data.length-1;i>=0;i--)if(data[i].purpose==='chat')data.splice(i,1);
  list.innerHTML=data.length?'<ul>'+data.map(file=>'<li><button type="button" class="tab" data-request-download="'+esc(file.id)+'">'+esc(file.label)+'</button> · '+(file.purpose==='input'?'Original':'Entrega')+'</li>').join('')+'</ul>':'<p class="muted">Todavía no hay archivos adjuntos.</p>';
 };
 list.addEventListener('click',async event=>{
  const button=event.target.closest('[data-request-download]');
  if(!button)return;
  button.disabled=true;
  try {
   const response=await requestFileAction({action:'download',requestId:id,assetId:button.dataset.requestDownload});
   const url=URL.createObjectURL(await response.blob());
   const link=document.createElement('a');
   link.href=url;link.download=button.textContent;link.click();
   setTimeout(()=>URL.revokeObjectURL(url),1000);
  } catch(error){toast(error.message)}
  finally{button.disabled=false}
 });
 if(canUpload){
  const form=document.createElement('form');
  form.innerHTML='<label class="field">'+(admin?'Archivo terminado':'Archivo original')+'<input name="attachment" type="file" required></label><p class="muted">Máximo 3 MB por archivo.</p><button class="tab">Adjuntar archivo</button><p data-upload-status role="status"></p>';
  area.append(form);
  form.addEventListener('submit',async event=>{
   event.preventDefault();
   const file=form.elements.attachment.files[0],button=form.querySelector('button'),status=form.querySelector('[data-upload-status]');
   if(!file?.size||file.size>3*1024*1024||file.name.length>180){status.textContent='Elige un archivo de hasta 3 MB con un nombre de hasta 180 caracteres.';return}
   const saveButton=admin?dialog.querySelector('form[onsubmit] button'):null;
   button.disabled=true;if(saveButton)saveButton.disabled=true;status.textContent='Subiendo archivo…';
   try {
    const data=await new Promise((resolve,reject)=>{
     const reader=new FileReader();
     reader.onload=()=>resolve(String(reader.result).split(',')[1]);
     reader.onerror=()=>reject(new Error('No pudimos leer el archivo seleccionado.'));
     reader.readAsDataURL(file);
    });
    await requestFileAction({action:'upload',requestId:id,purpose:admin?'delivery':'input',name:file.name,data});
    form.reset();
    status.textContent=admin?'Archivo adjunto. Guarda el estado Entregada para compartirlo con el cliente.':'Archivo adjunto.';
    await refresh();
   }catch(error){status.textContent=error.message}
   finally{button.disabled=false;if(saveButton)saveButton.disabled=false}
  });
 }
 refresh();
}
async function requestFileAction(payload){
 const {data:{session}}=await db.auth.getSession();
 if(!session)throw new Error('Inicia sesión de nuevo.');
 const response=await fetch('/api/request-files',{
  method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.access_token},
  body:JSON.stringify(payload)
 });
 if(!response.ok){
  const messages={403:'Esta acción ya no está disponible para la solicitud.',404:'El archivo no está disponible.',409:'Cambió el estado de la solicitud. Vuelve a abrirla.',413:'El archivo supera el límite de 3 MB.',503:'El almacenamiento privado aún no está disponible.'};
  throw new Error(messages[response.status]||'No pudimos completar la operación con el archivo. Intenta de nuevo.');
 }
 return response;
}
let adminRequests=[],adminOrders=[];
async function loadAdmin(){if(!state.admin)return;try{const [r,o]=await Promise.all([get('technical_requests'),get('orders','*,order_items(name_snapshot,quantity)')]);adminRequests=r;adminOrders=o;render()}catch(e){toast('No se pudieron cargar los registros.')}} 
function setAdmin(t){adminTab=t;render();if(t==='solicitudes'||t==='pedidos')loadAdmin()}
function admin(){const h=heading('Administración','Panel administrativo','Gestiona productos y solicitudes de ECU Fuel Academy.');if(authBusy)return h+section(empty('Verificando permisos…'));if(!state.admin)return h+section(empty('Esta área requiere permisos administrativos.')+btn('Mi cuenta','#cuenta'));return h+section(tabs([['catalogo','Catálogo'],['pedidos','Pedidos'],['solicitudes','Solicitudes técnicas'],['cursos','Cursos']],adminTab,'setAdmin')+(adminTab==='solicitudes'?requestsTable(true):adminTab==='pedidos'?(adminOrders.length?'<div class="tablebox"><table><thead><tr><th>Pedido</th><th>Estado</th><th>Total</th></tr></thead><tbody>'+adminOrders.map(o=>'<tr><td>'+esc(o.id.slice(0,8))+'</td><td>'+esc(statuses[o.status]||o.status)+'</td><td>'+esc(o.currency)+' '+numberVe(o.total)+'</td></tr>').join('')+'</tbody></table></div>':empty('No hay pedidos registrados.')):'<div class="row" style="margin-bottom:20px"><button class="btn" onclick="editProductLive()">Nuevo producto</button></div><div class="tablebox"><table><thead><tr><th>Nombre</th><th>Tipo</th><th>Precio</th><th>Estado</th><th></th></tr></thead><tbody>'+adminItems.filter(p=>adminTab!=='cursos'||p.kind==='course').map(p=>'<tr><td>'+esc(p.name)+'</td><td>'+esc(p.kind)+'</td><td>'+esc(p.currency)+' '+numberVe(p.price)+'</td><td>'+(p.active?'Publicado':'Borrador')+'</td><td><button class="tab" onclick="editProductLive(\''+p.id+'\')">Editar</button></td></tr>').join('')+'</tbody></table></div>'))}
function editProductLive(id){const p=adminItems.find(x=>x.id===id)||{},m=document.querySelector('#modal');m.innerHTML='<h3>'+(id?'Editar producto':'Nuevo producto')+'</h3><form onsubmit="saveProductLive(event,\''+(id||'')+'\')"><label class="field">Nombre<input name="name" required value="'+esc(p.name||'')+'"></label><label class="field">Identificador del enlace<input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" value="'+esc(p.slug||'')+'"></label><label class="field">Tipo<select name="kind">'+['physical','software','calibration','course'].map(k=>'<option value="'+k+'" '+(k===(p.kind||'physical')?'selected':'')+'>'+({physical:'Equipo/herramienta',software:'Software',calibration:'Calibración',course:'Curso'}[k])+'</option>').join('')+'</select></label><label class="field">Precio USD<input name="price" type="number" min="0" step=".01" required value="'+(p.price??'')+'"></label><label class="field">Descripción<textarea name="description" rows="3">'+esc(p.description||'')+'</textarea></label><label class="field"><input type="checkbox" name="active" style="width:auto;display:inline" '+(p.active?'checked':'')+'> Publicado</label><div class="row"><button class="btn">Guardar</button><button type="button" class="btn secondary" onclick="this.closest(\'dialog\').close()">Cancelar</button></div></form>';m.showModal()}
async function saveProductLive(e,id){e.preventDefault();const d=Object.fromEntries(new FormData(e.target));const payload={name:d.name,slug:d.slug,kind:d.kind,price:Number(d.price),description:d.description,active:!!d.active};const q=id?db.from('products').update(payload).eq('id',id).select('id').single():db.from('products').insert(payload).select('id').single();const {error}=await q;if(error){toast(errorVe(error));return}document.querySelector('#modal').close();await refreshCatalog();toast('Producto guardado en Supabase.')}
function editRequest(id){const r=adminRequests.find(x=>x.id===id),m=document.querySelector('#modal');if(!state.admin||!r)return;m.innerHTML='<h3>Gestionar solicitud</h3>'+requestDetails(r)+'<div data-request-history aria-live="polite"></div><form onsubmit="saveRequest(event,\''+id+'\')"><label class="field">Estado<select name="status">'+['received','reviewing','quoted','accepted','processing','delivered','cancelled'].map(s=>'<option value="'+s+'" '+(s===r.status?'selected':'')+'>'+statuses[s]+'</option>').join('')+'</select></label><label class="field">Cotización USD<input name="quote" type="number" min="0" step=".01" value="'+(r.quote_amount??'')+'"></label><div class="row"><button class="btn">Guardar</button><button type="button" class="btn secondary" onclick="this.closest(\'dialog\').close()">Cancelar</button></div></form>';m.showModal();loadRequestHistory(id,m.querySelector('[data-request-history]'));setupRequestFiles(m,id,true)}
async function saveRequest(e,id){e.preventDefault();const d=Object.fromEntries(new FormData(e.target));const {error}=await db.from('technical_requests').update({status:d.status,quote_amount:d.quote?Number(d.quote):null,updated_at:new Date().toISOString()}).eq('id',id).select('id').single();if(error){toast(errorVe(error));return}document.querySelector('#modal').close();await loadAdmin(true);toast('Solicitud actualizada.')}
const originalRender=render;render=function(){originalRender();if(catalogError&&['inicio','tienda','calibraciones','academia'].includes(window.ecuRouteHash().slice(1)||'inicio'))app.insertAdjacentHTML('afterbegin',notice(esc(catalogError)));const results=document.querySelector('#results');if(results&&!results.children.length)results.innerHTML=empty('Próximamente se publicarán nuevos productos y cursos.');};
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0);if(window.ecuRouteHash()==='#admin'&&state.admin)loadAdmin()});
db.auth.onAuthStateChange((event,session)=>{
 if(invitationAccessToken && session?.access_token===invitationAccessToken){
  invitationAccessToken=null;
  settingInvitePassword=true;
  recovery=true;
  location.hash='cuenta';
 }
 if(event==='INITIAL_SESSION')invitationAccessToken=null;
 if(event==='PASSWORD_RECOVERY'){recovery=true;location.hash='cuenta'}
 setTimeout(()=>syncUser(session),0);
});
// Initial rendering is performed by design.js after the final home template is defined.

function mountTicketChat(dialog,request,admin){
 const id=request.id,uid=user.id,ref=id.slice(0,8).toUpperCase();
 const box=document.createElement('section');
 box.className='ticket-chat';
 box.innerHTML=`<style>
 .ticket-chat{margin:18px 0;padding:14px;background:#0c1724;border:1px solid #314459;border-radius:14px;color:#f6f9ff;overflow-wrap:anywhere}
 .ticket-chat .chat-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
 .ticket-chat .chat-wa{display:inline-flex;align-items:center;justify-content:center;gap:7px;background:#14734c;color:white;font-weight:700;padding:10px 13px;border-radius:10px;min-height:44px;font-size:14px}
 .ticket-chat .chat-log{max-height:min(38dvh,320px);overflow:auto;overscroll-behavior:contain;margin:14px 0;display:block}
 .ticket-chat article{background:#22364a;border-radius:12px 12px 12px 2px;padding:10px 13px;max-width:90%;width:fit-content;margin:8px 0;font-size:15px;white-space:pre-wrap}
 .ticket-chat article.mine{background:#264967;margin-left:auto;border-radius:12px 12px 2px 12px}
 .ticket-chat small{display:block;color:#c1d1e1;font-size:12px}
 .ticket-chat article small{color:#ffb782;margin-bottom:4px}
 .ticket-chat textarea{width:100%;display:block;box-sizing:border-box;padding:12px;border-radius:9px;font:inherit;font-size:16px;background:white;color:#132536;resize:vertical}
 .ticket-chat .chat-controls{display:flex;gap:8px;align-items:center;justify-content:space-between;margin:10px 0;flex-wrap:wrap}
 .ticket-chat button{min-height:44px;white-space:normal;overflow-wrap:anywhere}
 .ticket-chat .chat-link{background:transparent;color:white;text-decoration:underline;border:0;text-align:left;cursor:pointer;max-width:100%}
 .ticket-chat output{display:block;font-size:14px;color:#ffc99d}
 @media(max-width:480px){dialog#modal:has(.ticket-chat){padding:16px;overflow-wrap:anywhere} .ticket-chat .chat-wa{width:100%}.ticket-chat .chat-controls button{flex:1;padding:9px;font-size:14px}}
 </style><div class="chat-head"><b>Chat privado</b></div>
 <div class="chat-log" role="log" aria-label="Conversación de la solicitud">Cargando mensajes…</div>
 <form><textarea rows="2" aria-label="Mensaje" placeholder="Escribe un mensaje…" maxlength="2000"></textarea>
 <div class="chat-controls"><input type="file" hidden><button type="button" class="tab">Adjuntar</button><button class="btn" type="submit">Enviar</button></div>
 <small>Hasta 3 MB por archivo · 10 adjuntos por conversación</small></form><output role="status"></output>`;
 const history=dialog.querySelector('[data-request-history]');
 history.before(box);
 const log=box.querySelector('.chat-log'),form=box.querySelector('form'),field=form.querySelector('textarea'),file=form.querySelector('input'),attach=form.querySelector('.tab'),out=box.querySelector('output');
 const active=()=>user?.id===uid&&dialog.open&&box.isConnected;
 const wa=dialog.querySelector('a[href*="wa.me"]')||document.createElement('a');
 function contact(base){
  wa.href=base+'?text='+encodeURIComponent('Hola, '+(admin?'te escribimos de ECU Fuel Academy por':'quisiera consultar sobre')+' la solicitud #'+ref+'.');
  wa.target='_blank';wa.rel='noopener noreferrer';wa.className='chat-wa';
  wa.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 21l1.4-5A9.4 9.4 0 1 1 8 19.6Z"/><path fill="currentColor" stroke="none" d="M8 6.8c.7-.4 1.4-.3 1.7.4l1 2.2c.2.5-.5 1.2-1 1.7.8 1.6 1.9 2.6 3.6 3.2l1.1-1.3c.3-.3.6-.3 1-.1l2.1 1c.8.4.1 2.2-.8 2.7-3.5 2-11.9-5.7-8.7-9.8Z"/></svg>WhatsApp';
  box.querySelector('.chat-head').append(wa);
 }
 if(!admin)contact(whats);
 else {
  contact('https://wa.me/');
  db.from('profiles').select('phone').eq('id',request.user_id).maybeSingle().then(({data})=>{
   const phone=String(data?.phone||'').replace(/[ ()-]/g,'');
   if(active()&&/^\+[1-9]\d{7,14}$/.test(phone))contact('https://wa.me/'+phone.slice(1));
  });
 }
 let limit=40,seq=0,last='',timer;
 async function load(){
  const run=++seq,started=new Date().toISOString();
  const {data,error}=await db.from('request_messages').select('id,sender,staff,body,asset,created_at').eq('ticket',id).order('created_at',{ascending:false}).order('id').limit(limit+1);
  if(!active()||run!==seq)return;
  if(error){if(!last)log.textContent='No pudimos cargar los mensajes. Reintentando…';return}
  const key=limit+':'+data.map(x=>x.id).join(',');
  if(key===last)return;
  const bottom=!last||log.scrollHeight-log.scrollTop-log.clientHeight<45,old=log.scrollHeight-log.scrollTop;
  last=key;
  log.innerHTML=(data.length>limit?'<button class="chat-link" data-older>Ver anteriores</button>':'')+(data.length?data.slice(0,limit).reverse().map(m=>`<article class="${m.sender===uid?'mine':''}"><small>${m.sender===uid?'Tú':m.staff?'ECU Fuel Academy':'Cliente'} · ${new Date(m.created_at).toLocaleString('es-VE',{dateStyle:'short',timeStyle:'short'})}</small>${m.asset?'<button class="chat-link" data-asset="'+m.asset+'">'+esc(m.body)+'</button>':esc(m.body)}</article>`).join(''):'<small>Aquí puedes conversar sobre esta solicitud.</small>');
  log.scrollTop=bottom&&limit===40?log.scrollHeight:log.scrollHeight-old;
  if(data.length&&!document.hidden)await db.from('ecu_notifications').update({is_read:true}).eq('recipient',uid).eq('ticket',id).eq('kind',admin?'chat_admin':'chat_client').eq('is_read',false).lte('created_at',started);
 }
 log.onclick=async e=>{
  if(e.target.hasAttribute('data-older')){limit+=40;return load()}
  const assetId=e.target.dataset.asset;if(!assetId)return;
  try{
   const res=await requestFileAction({action:'download',requestId:id,assetId});
   const a=document.createElement('a');a.href=URL.createObjectURL(await res.blob());a.download=e.target.textContent;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  }catch{out.textContent='No pudimos descargar el archivo.'}
 };
 form.hidden=request.status==='cancelled';
 attach.onclick=()=>{if(file.files.length){file.value='';attach.textContent='Adjuntar';out.textContent=''}else file.click()};
 file.onchange=()=>{out.textContent=file.files[0]?.name||'';attach.textContent=file.files.length?'Quitar':'Adjuntar'};
 form.onsubmit=async e=>{
  e.preventDefault();if(field.disabled||!active())return;
  const body=field.value.trim(),f=file.files[0];
  if(!body&&!f){field.focus();return}
  if(f&&(!f.size||f.size>3145728||f.name.length>180)){out.textContent='Elige un archivo de hasta 3 MB y un nombre de hasta 180 caracteres.';return}
  for(const c of form.elements)c.disabled=true;
  out.textContent='Enviando…';
  try{
   if(f){
    const data=await new Promise((ok,fail)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=fail;r.readAsDataURL(f)});
    await requestFileAction({action:'upload',requestId:id,purpose:'chat',name:f.name,data});
    file.value='';attach.textContent='Adjuntar';
   }
   if(body&&user?.id===uid){
    const {error}=await db.from('request_messages').insert({ticket:id,body});
    if(error)throw error;
    field.value='';
   }
   out.textContent='';log.scrollTop=log.scrollHeight;
  }catch{out.textContent=f&&!file.files.length?'Archivo enviado. Reintenta el mensaje.':'No se pudo enviar. Revisa la conexión o el límite de archivos.'}
  finally{for(const c of form.elements)c.disabled=false;load()}
 };
 load();
 timer=setInterval(()=>{if(!active()){clearInterval(timer);box.remove();return}if(!document.hidden)load()},6000);
 dialog.addEventListener('close',()=>clearInterval(timer),{once:true});
}
