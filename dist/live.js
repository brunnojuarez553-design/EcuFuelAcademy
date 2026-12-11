let invitationAccessToken=(()=>{
 const fragment=new URLSearchParams(location.hash.slice(1));
 return fragment.get('type')==='invite' && fragment.has('refresh_token')
  ? fragment.get('access_token') : null;
})();
let settingInvitePassword=false;
const db=window.supabase.createClient(ECU_CONFIG.url,ECU_CONFIG.key);
let authMode='login',authBusy=true,authError='',user=null,recovery=false,adminItems=[],catalogError='';
const get=async(table,select='*')=>{const {data,error}=await db.from(table).select(select);if(error)throw error;return data||[]};
function productView(p){return {...p,cat:p.categories?.name||({physical:'Equipos y herramientas',software:'Software',calibration:'Calibraciones',course:'Cursos'}[p.kind]),type:p.kind==='course'?'academia':p.kind==='calibration'?'calibraciones':'tienda',icon:p.kind==='course'?'academy':p.kind==='software'?'code':p.kind==='calibration'?'file':'tool',desc:p.description};}
async function refreshCatalog(){try{const rows=await get('products','*,categories(name)');state.items=rows.filter(x=>x.active).map(productView);catalogError='';if(state.admin)adminItems=rows.map(productView)}catch(e){catalogError='No pudimos cargar el catálogo. Intenta nuevamente.'}render()}
async function syncUser(session){const current=session?.user?.id;user=session?.user||null;state.profile=null;state.admin=false;state.orders=[];state.requests=[];state.enrollments=[];adminItems=[];if(!user){authBusy=false;await refreshCatalog();return}authBusy=true;render();try{
const [p,a,o,r,en]=await Promise.all([db.from('profiles').select('*').eq('id',current).maybeSingle(),db.from('admin_users').select('user_id').eq('user_id',current).maybeSingle(),db.from('orders').select('*,order_items(name_snapshot,quantity)').eq('user_id',current).order('created_at',{ascending:false}),db.from('technical_requests').select('*').eq('user_id',current).order('created_at',{ascending:false}),db.from('enrollments').select('*,courses(products(name))').eq('user_id',current)]);
if(user?.id!==current)return;
for(const x of [p,a,o,r,en])if(x.error)throw x.error;
if(!p.data){const result=await db.from('profiles').insert({id:current,full_name:String(user.user_metadata?.full_name||'')});if(result.error&&result.error.code!=='23505')throw result.error;}
state.profile={name:p.data?.full_name||user.user_metadata?.full_name||user.email,email:user.email};state.admin=!!a.data;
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
function requestPage(){const h=heading('Calibraciones','Solicitud técnica','Registra una solicitud para evaluación del equipo.');if(!user)return h+section(empty('Inicia sesión para enviar tu solicitud y hacerle seguimiento.')+btn('Mi cuenta','#cuenta'));return h+section('<form class="formbox" onsubmit="sendRequest(event)"><div class="formgrid">'+field('Marca','marca')+field('Modelo','modelo')+field('Año','anio','number',false)+field('Motor','motor','text',false)+field('Identificación de ECU','ecu','text',false)+'</div>'+textarea('Descripción del trabajo','detalle')+notice('Después de registrar la solicitud, abre su detalle en Mi cuenta para adjuntar el archivo original.')+'<button class="btn">Enviar solicitud</button></form>')}
async function sendRequest(e){e.preventDefault();const d=Object.fromEntries(new FormData(e.target));const b=e.target.querySelector('button');b.disabled=true;const {error}=await db.from('technical_requests').insert({user_id:user.id,vehicle_make:d.marca,vehicle_model:d.modelo,vehicle_year:d.anio?Number(d.anio):null,engine:d.motor||null,ecu:d.ecu||null,description:d.detalle});if(error){toast(errorVe(error));b.disabled=false;return}const {data}=await db.auth.getSession();await syncUser(data.session);accountTab='solicitudes';location.hash='cuenta';toast('Solicitud registrada.')}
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
 const data=[['Vehículo', [r.vehicle_make,r.vehicle_model,r.vehicle_year].filter(Boolean).join(' ')],['Motor',r.engine],['ECU',r.ecu],['Estado',statuses[r.status]||r.status]];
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
 const canUpload=admin?!['cancelled','delivered'].includes(request.status):['received','reviewing','quoted'].includes(request.status);
 const area=document.createElement('section');
 area.innerHTML='<h4>Archivos de la solicitud</h4><div data-request-files aria-live="polite"></div>';
 dialog.querySelector('[data-request-history]').before(area);
 const list=area.querySelector('[data-request-files]');
 const refresh=async()=>{
  list.textContent='Cargando archivos…';
  const {data,error}=await db.rpc('list_request_files',{p_request:id});
  if(error){list.textContent='No pudimos consultar los archivos.';return}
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
const originalRender=render;render=function(){originalRender();if(catalogError&&['inicio','tienda','calibraciones','academia'].includes(location.hash.slice(1)||'inicio'))app.insertAdjacentHTML('afterbegin',notice(esc(catalogError)));const results=document.querySelector('#results');if(results&&!results.children.length)results.innerHTML=empty('Próximamente se publicarán nuevos productos y cursos.');};
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0);if(location.hash==='#admin'&&state.admin)loadAdmin()});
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
