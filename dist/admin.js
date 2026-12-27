const adminData={categories:[],courses:[],modules:[],lessons:[],profiles:[],enrollments:[],orders:[],requests:[]};
let adminLoadedFor=null, adminLoading=false, adminLoadError='', courseFocus=null, adminSearch='';
const kinds={physical:'Equipo o herramienta',software:'Software',calibration:'Archivo de calibración',course:'Curso'};
const categoryKinds={equipment:'Equipos',tool:'Herramientas',software:'Software',calibration:'Calibraciones',course:'Cursos'};
adminTab='resumen';
const adminTabs=[['resumen','Resumen'],['rendimiento','Rendimiento'],['catalogo','Productos'],['categorias','Categorías'],['cursos','Academia'],['clientes','Clientes'],['inscripciones','Inscripciones'],['pedidos','Pedidos'],['solicitudes','Solicitudes técnicas'],['stock','Archivos Stock'],['actividad','Actividad']];
function selectAdmin(name,label,options,value='',placeholder='Seleccionar'){
 return '<label class="field">'+esc(label)+'<select name="'+name+'" required><option value="">'+esc(placeholder)+'</option>'+options.map(([v,t])=>'<option value="'+esc(v)+'" '+(String(v)===String(value)?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>';
}
function adminField(name,label,value='',type='text',required=false,attributes=''){
 return '<label class="field">'+esc(label)+'<input name="'+name+'" type="'+type+'" value="'+esc(value??'')+'" '+(required?'required ':'')+attributes+'></label>';
}
function adminArea(name,label,value=''){return '<label class="field">'+esc(label)+'<textarea name="'+name+'" rows="4">'+esc(value??'')+'</textarea></label>'}
function adminCheck(name,label,checked){return '<label class="field admin-check"><input type="checkbox" name="'+name+'" '+(checked?'checked':'')+'> '+esc(label)+'</label>'}
function adminTable(head,rows,emptyText){return rows.length?'<div class="tablebox"><table><thead><tr>'+head.map(t=>'<th>'+esc(t)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':empty(emptyText)}
const adminEdit=(kind,id,label='Editar')=>'<button class="tab" onclick="openAdminEditor(\''+kind+'\',\''+id+'\')">'+label+'</button>';
const adminStatus=(on,yes='Publicado',no='Borrador')=>'<span class="admin-status '+(on?'is-active':'')+'">'+(on?yes:no)+'</span>';
function openAdminDialog(title,body,submit){const m=document.querySelector('#modal');m.innerHTML='<h3>'+esc(title)+'</h3><form style="grid-template-columns:minmax(0,1fr)">'+body+'<div class="admin-error" role="alert"></div><div class="row"><button class="btn">Guardar</button><button type="button" class="btn secondary" onclick="this.closest(\'dialog\').close()">Cancelar</button></div></form>';m.querySelector('form').addEventListener('submit',async e=>{e.preventDefault();const form=e.target,b=form.querySelector('button:not([type=button])');b.disabled=true;form.querySelector('.admin-error').textContent='';try{await submit(Object.fromEntries(new FormData(form)));m.close();await loadAdmin(true);toast('Cambios guardados.')}catch(error){form.querySelector('.admin-error').textContent=error.catalog||errorVe(error)}finally{b.disabled=false}});m.showModal()}
async function adminWrite(table,id,payload){if(!state.admin)throw Error('Se requieren permisos administrativos.');let query=id?db.from(table).update(payload).eq('id',id):db.from(table).insert(payload);const {error}=await query.select('id').single();if(error)throw error}
async function loadAdmin(force=false){
 if(!state.admin||!user||adminLoading||(!force&&adminLoadedFor===user.id))return;
 const owner=user.id;adminLoading=true;adminLoadError='';render();
 try{const jobs=[['categories','categories','*'],['courses','courses','*'],['modules','course_modules','*'],['lessons','lessons','*'],['profiles','profiles','id,full_name,phone,created_at'],['enrollments','enrollments','*'],['orders','orders','*,order_items(name_snapshot,quantity)'],['requests','technical_requests','*'],['servicePrices','calibration_service_prices','slug,title,usd']];
 const records=await Promise.all(jobs.map(async([k,t,s])=>[k,await get(t,s)]));const products=await get('products','*,categories(name)');const downloads=await db.from('delivery_downloads').select('asset',{count:'exact',head:true});
 if(!state.admin||user?.id!==owner)return;
 adminData.downloadCount=downloads.count;records.forEach(([k,v])=>adminData[k]=v);servicePrices=adminData.servicePrices||[];adminItems=products.map(productView);state.items=adminItems.filter(p=>p.active);adminRequests=adminData.requests;adminOrders=adminData.orders;adminLoadedFor=owner;
 }catch(error){adminLoadError='No pudimos cargar la información del panel. '+errorVe(error)}finally{adminLoading=false;if(user?.id===owner)render()}
}
function setAdmin(t,filter=""){adminTab=t;inboxState=filter;inboxPage=0;adminSearch='';courseFocus=null;render();if(adminLoadedFor!==user?.id)loadAdmin()}
function setAdminSearch(value){adminSearch=value.toLowerCase();const table=document.querySelector('#admin-results');if(table)table.innerHTML=adminSection()}
function adminToolbar(title,subtitle,action=''){return '<div class="admin-toolbar"><div><h3>'+esc(title)+'</h3><p class="muted">'+esc(subtitle)+'</p></div>'+action+'</div>'}
const adminNew=(kind,label)=>'<button class="btn" onclick="openAdminEditor(\''+kind+'\',\'\')">'+label+'</button>';
function matchesAdmin(items,fields){return items.filter(x=>fields.some(f=>String(x[f]??'').toLowerCase().includes(adminSearch)))}
function adminOverview(){
 const open=adminRequests.filter(r=>!['delivered','cancelled'].includes(r.status))
   .sort((a,b)=>Date.parse(a.created_at)-Date.parse(b.created_at));
 const count=status=>adminRequests.filter(r=>r.status===status).length;
 const income=new Map();
 for(const o of adminData.orders){
   if(o.status!=='paid'||!o.currency||o.total==null||!Number.isFinite(Number(o.total)))continue;
   income.set(o.currency,(income.get(o.currency)||0)+Math.round(Number(o.total)*100));
 }
 const cards=[
  ['Solicitudes abiertas',open.length,'solicitudes',count('received')+' recibidas sin revisar'],
  ['Entregadas',count('delivered'),'solicitudes','Trabajos finalizados'],
  ['Clientes',adminData.profiles.length,'clientes','Perfiles registrados'],
  ['Productos activos',adminItems.filter(p=>p.active&&p.kind!=='course').length,'catalogo','Sin contar cursos'],
  ['Cursos',adminData.courses.length,'cursos','Academia'],
  ['Inscripciones',adminData.enrollments.filter(e=>e.status==='active').length,'inscripciones','Accesos activos']
 ];
 return `<style>
 .ecu-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
 .ecu-summary button,.ecu-income,.ecu-work{border-radius:14px;padding:20px;border:1px solid #d5dfe7;background:white;color:#142536;text-align:left;overflow-wrap:anywhere;min-width:0}
 .ecu-summary button{cursor:pointer;font:inherit;display:flex;flex-direction:column;gap:7px}
 .ecu-summary button:is(:hover,:focus-visible),.ecu-work button:hover{border-color:#ff7425}
 .ecu-summary strong,.ecu-income strong{font-size:30px;line-height:1.2;font-weight:800;display:block}
 .ecu-summary small,.ecu-work small{color:#52677b;font-size:13px}
 .ecu-summary button:first-child,.ecu-income{background:#122438;color:white}
 .ecu-summary button:first-child strong,.ecu-income strong{color:#ff934f}
 .ecu-summary button:first-child small,.ecu-income small{color:#cbd7e5}
 .ecu-work{grid-column:span 2}
 .ecu-work button{background:white;border:0;border-bottom:1px solid #dee5ec;display:flex;align-items:center;justify-content:space-between;gap:8px;text-align:left;font:inherit;color:inherit;cursor:pointer;padding:12px 0;width:100%;flex-wrap:wrap}
 .ecu-work button small{display:block}
 .ecu-income strong{margin:12px 0}
 .ecu-income .btn{display:block;margin-top:18px}
 @media(max-width:760px){
 .ecu-summary{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
 .ecu-summary button,.ecu-income,.ecu-work{padding:13px;font-size:14px}
 .ecu-income{grid-column:1/-1}
 body[data-page=admin] .tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));max-width:none}
 body[data-page=admin] .tabs .tab{white-space:normal;min-height:44px;padding:7px}
 body[data-page=admin] .tabs .tab:first-child{grid-column:1/-1}
 }
 </style><div class="ecu-summary">${cards.map(([title,total,tab,hint],i)=>`<button onclick="setAdmin('${tab}','${i===0?'open':i===1?'delivered':''}')"><b>${title}</b><strong>${total}</strong><small>${hint}</small></button>`).join('')}
 <div class="ecu-work"><h3>Trabajos abiertos</h3><small>${open.length?'Los cinco más antiguos primero':'No hay trabajos pendientes.'}</small>
 ${open.slice(0,5).map(r=>`<button data-tech-action="manage" data-tech-id="${esc(r.id)}"><span><b>${esc([r.vehicle_make,r.vehicle_model].join(' '))}</b><small>${esc(profileName(r.user_id||''))} · ${new Date(r.created_at).toLocaleDateString('es-VE')}</small></span><span class="tech-badge">${esc(statuses[r.status]||'Pendiente')}</span></button>`).join('')}</div>
 <div class="ecu-income"><b>Ingresos registrados</b>${income.size?[...income].map(([currency,cents])=>'<strong>'+esc(currency)+' '+numberVe(cents/100)+'</strong>').join(''):'<p>Sin pagos registrados</p>'}
 <small>Solo pedidos con estado «Pagado». Las cotizaciones no se incluyen.</small>
 <p>Descargas de entregas por clientes · ${adminData.downloadCount??"—"}</p><small>Desde la activación del registro. Incluye repeticiones.</small><button class="btn" onclick="setAdmin('pedidos')">Ver pedidos</button></div></div>`;
}
async function loadActivity(page=0){
 const box=document.getElementById('activity-feed');
 if(!box||!state.admin)return;
 const token=box.dataset.token=String(Number(box.dataset.token||0)+1);
 box.innerHTML='<p>Cargando actividad…</p>';
 try{
 const {data,error}=await db.from('admin_activity').select('id,created_at,actor,entity,operation,target').order('id',{ascending:false}).range(page*20,page*20+20);
 if(!box.isConnected||!state.admin||box.dataset.token!==token)return;
 if(error)throw error;
 const names={shop_inquiries:'Consulta de tienda',products:'Producto',categories:'Categoría',technical_requests:'Solicitud',courses:'Curso',course_modules:'Módulo',lessons:'Clase',academy_resources:'Material',enrollments:'Inscripción',stock_price_drafts:'Precio stock'};
 const actions={INSERT:'Creación',UPDATE:'Actualización',DELETE:'Eliminación'};
 const date=new Intl.DateTimeFormat('es-VE',{dateStyle:'short',timeStyle:'short',timeZone:'America/Caracas'});
 box.innerHTML=adminTable(['Fecha','Administrador','Acción','Sección','Referencia'],data.slice(0,20).map(r=>[esc(date.format(new Date(r.created_at))),esc(profileName(r.actor)),esc(actions[r.operation]),esc(names[r.entity]||r.entity),'<span style="overflow-wrap:anywhere">'+esc(r.target||'—')+'</span>']),'Todavía no se han registrado cambios.')+
 (page?'<button class="btn" onclick="loadActivity('+(page-1)+')">Anterior</button>':'')+(data.length>20?'<button class="btn" onclick="loadActivity('+(page+1)+')">Siguiente</button>':'');
 }catch{if(box.dataset.token===token)box.textContent='No se pudo cargar el historial. Pulsa Actualizar para intentar de nuevo.'}
}

let adminMetricDays=30,adminMetricCache=null;
const adminMetricDefinitions=[
 ['profiles','profiles','created_at','id',[],'Nuevos perfiles','Registros en la plataforma','clientes'],
 ['orders','orders','created_at','id',[],'Pedidos creados','Todos los estados','pedidos'],
 ['paid','orders','created_at','id',[['eq','status','paid'],['gt','total',0]],'Pedidos con importe pagado','Estado pagado e importe mayor a cero','pedidos'],
 ['free','orders','created_at','id',[['eq','status','paid'],['eq','total',0]],'Pedidos gratuitos','Estado pagado con importe cero','pedidos'],
 ['enrollments','enrollments','granted_at','user_id',[['eq','status','active']],'Inscripciones activas','Accesos concedidos en el período y aún activos','inscripciones'],
 ['requests','technical_requests','created_at','id',[],'Solicitudes técnicas','Todas las solicitudes recibidas','solicitudes'],
 ['downloads','delivery_downloads','downloaded_at','id',[],'Descargas de entregas','Incluye descargas repetidas','']
];
function adminMetricSection(){
 queueMicrotask(()=>loadAdminMetrics());
 return `<style>
 .ecu-metrics{color:#142536}
 .ecu-metric-controls{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin-bottom:18px}
 .ecu-metric-controls label{display:flex;align-items:center;gap:10px;font-weight:700;flex-wrap:wrap}
 .ecu-metric-controls select{background:white;color:#142536;border:1px solid #cbd6df;border-radius:9px;padding:10px 14px;font:inherit;min-height:44px}
 .ecu-metric-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
 .ecu-metric{min-width:0;display:flex;flex-direction:column;gap:7px;text-align:left;align-items:flex-start;border:1px solid #d5dfe7;border-radius:14px;padding:20px;background:#fff;color:#142536;font:inherit;overflow-wrap:anywhere}
 button.ecu-metric{cursor:pointer}.ecu-metric:hover,.ecu-metric:focus-visible{border-color:#e46c20}
 .ecu-metric strong{font-size:clamp(24px,3vw,36px);font-weight:800;line-height:1.15}
 .ecu-metric small,.ecu-metric-note{color:#52677b;font-size:13px;line-height:1.5}
 .ecu-metric:nth-child(3){background:#122438;color:white}
 .ecu-metric:nth-child(3) strong{color:#ff934f}.ecu-metric:nth-child(3) small{color:#d7e4ee}
 .ecu-metric-note{margin-top:16px;max-width:76ch}
 .ecu-metric-error{padding:16px;background:white;border:1px solid #d5dfe7;border-radius:12px;color:#142536}
 @media(max-width:900px){.ecu-metric-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
 @media(max-width:420px){.ecu-metric-grid{grid-template-columns:1fr}.ecu-metric{padding:15px}.ecu-metric-controls label{width:100%;justify-content:space-between}.ecu-metric-controls select{min-width:130px}}
 </style><div class="ecu-metrics"><div class="ecu-metric-controls"><label>Período <select aria-label="Período del informe" onchange="adminMetricDays=Number(this.value);loadAdminMetrics()"><option value="7" ${adminMetricDays===7?'selected':''}>Últimos 7 días</option><option value="30" ${adminMetricDays===30?'selected':''}>Últimos 30 días</option><option value="90" ${adminMetricDays===90?'selected':''}>Últimos 90 días</option><option value="0" ${adminMetricDays===0?'selected':''}>Todo el historial</option></select></label><button class="tab" onclick="loadAdminMetrics(true)">Actualizar datos</button></div>
 <div id="ecu-metric-result" aria-live="polite" aria-busy="true"><p>Cargando indicadores…</p></div>
 <p class="ecu-metric-note">Los indicadores reflejan registros de la plataforma y no el tráfico anónimo. Los pedidos se agrupan por fecha de creación y estado actual; no representan el día de acreditación del pago. Los perfiles pueden incluir administradores. Las inscripciones no equivalen a ventas. No se incluyen cotizaciones como ingresos.</p></div>`;
}
async function loadAdminMetrics(force=false){
 const box=document.getElementById('ecu-metric-result');
 if(!box||!state.admin||!user||adminTab!=='rendimiento')return;
 const owner=user.id,days=adminMetricDays;
 const token=box.dataset.token=String(Number(box.dataset.token||0)+1);
 const valid=()=>box.isConnected&&state.admin&&user?.id===owner&&adminTab==='rendimiento'&&box.dataset.token===token&&adminMetricDays===days;
 const paint=(data,at)=>{
  if(!valid())return;
  box.setAttribute('aria-busy','false');
  box.innerHTML='<div class="ecu-metric-grid">'+adminMetricDefinitions.map(([key,,,,,label,hint,tab])=>{
   const value=data[key],tag=tab?'button':'div';
   return '<'+tag+' class="ecu-metric"'+(tab?' type="button" onclick="setAdmin(\''+tab+'\')"':'')+'><b>'+esc(label)+'</b><strong>'+Number(value).toLocaleString('es-VE')+'</strong><small>'+esc(hint)+'</small></'+tag+'>';
  }).join('')+'</div><p class="ecu-metric-note">Actualizado: '+esc(new Intl.DateTimeFormat('es-VE',{dateStyle:'short',timeStyle:'short',timeZone:'America/Caracas'}).format(new Date(at)))+' (hora de Venezuela).</p>';
 };
 if(!force&&adminMetricCache?.owner===owner&&adminMetricCache.days===days&&Date.now()-adminMetricCache.at<60000){paint(adminMetricCache.data,adminMetricCache.at);return}
 box.setAttribute('aria-busy','true');box.innerHTML='<p>Cargando indicadores…</p>';
 const since=days?new Date(Date.now()-days*86400000).toISOString():null;
 try{
  const entries=await Promise.all(adminMetricDefinitions.map(async([key,table,date,column,filters])=>{
   let query=db.from(table).select(column,{count:'exact',head:true});
   if(since)query=query.gte(date,since);
   for(const [op,field,value] of filters)query=query[op](field,value);
   const {count,error}=await query;
   if(error||!Number.isFinite(count))throw Error('No se pudo consultar '+key);
   return [key,count];
  }));
  if(!valid())return;
  const data=Object.fromEntries(entries),at=Date.now();
  adminMetricCache={owner,days,data,at};paint(data,at);
 }catch{
  if(!valid())return;
  box.setAttribute('aria-busy','false');box.innerHTML='<div class="ecu-metric-error" role="alert">No se pudieron consultar todos los indicadores. <button class="tab" onclick="loadAdminMetrics(true)">Reintentar</button></div>';
 }
}


function academyHealthSection(){
 queueMicrotask(loadAcademyHealth);
 return `<style>
 .ecu-health{margin:0 0 22px;background:#fff;border:1px solid #d5dfe7;border-radius:14px;padding:18px;color:#142536;min-width:0}
 .ecu-health-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:12px}
 .ecu-health-heading h3{margin:0}
 .ecu-health-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
 .ecu-health-card{border-radius:10px;padding:13px;background:#eef3f7;min-width:0}
 .ecu-health-card strong{display:block;font-size:26px;line-height:1.2;color:#142536}
 .ecu-health-card small{display:block;font-size:13px;color:#4c6175;overflow-wrap:anywhere}
 .ecu-health-card:first-child{background:#122438;color:white}.ecu-health-card:first-child strong{color:#ff934f}.ecu-health-card:first-child small{color:#d3e1eb}
 .ecu-health-bar{margin:12px 0 2px;width:100%;height:10px;accent-color:#e87523}
 .ecu-health-note{font-size:13px;color:#4c6175;line-height:1.5;margin:8px 0 12px}
 .ecu-health-alert{color:#943a13;font-weight:700}.ecu-health-ok{color:#1a6746;font-weight:700}
 .ecu-health .tablebox{margin:12px 0}.ecu-health td{white-space:normal}
 @media(max-width:600px){.ecu-health{padding:12px}.ecu-health-grid{grid-template-columns:1fr 1fr}.ecu-health-card:first-child{grid-column:1/-1}.ecu-health-card strong{font-size:23px}}
 </style><section class="ecu-health" aria-label="Control de contenido"><div class="ecu-health-heading"><h3>Control de contenido</h3><button class="tab" type="button" onclick="loadAcademyHealth()">Actualizar archivos</button></div><div id="ecu-academy-health" aria-live="polite" aria-busy="true">Verificando lecciones y archivos…</div></section>`;
}
async function academyHealthRows(table,select){
 const rows=[],size=500;
 for(let from=0;;from+=size){
  const {data,error}=await db.from(table).select(select).order('id',{ascending:true}).range(from,from+size-1);
  if(error||!Array.isArray(data))throw Error('No se pudo consultar '+table);
  rows.push(...data);
  if(data.length<size)return rows;
 }
}
function academyHealthSummarize(courses,modules,lessons,r2,legacy){
 const video=new Set(),material=new Map();
 for(const f of r2){if(!(Number(f.size_bytes)>0))continue;if(f.kind==='video')video.add(f.lesson_id);if(f.kind==='material')material.set(f.lesson_id,(material.get(f.lesson_id)||0)+1)}
 for(const f of legacy){if(f.kind==='video'&&f.video_id)video.add(f.lesson_id);if(f.kind==='material'&&Number(f.size_bytes)>0)material.set(f.lesson_id,(material.get(f.lesson_id)||0)+1)}
 const byModule=new Map();for(const l of lessons){if(!byModule.has(l.module_id))byModule.set(l.module_id,[]);byModule.get(l.module_id).push(l)}
 return courses.map(c=>{
  const courseModules=modules.filter(m=>m.course_id===c.id);
  const all=courseModules.flatMap(m=>(byModule.get(m.id)||[]).map(l=>({...l,moduleTitle:m.title})));
  const ready=all.filter(l=>l.published&&video.has(l.id)).length;
  return {id:c.id,total:all.length,modules:courseModules.length,withVideo:all.filter(l=>video.has(l.id)).length,ready,drafts:all.filter(l=>!l.published).length,materials:all.reduce((n,l)=>n+(material.get(l.id)||0),0),missing:all.filter(l=>!video.has(l.id))};
 });
}
async function loadAcademyHealth(){
 const box=document.getElementById('ecu-academy-health');
 if(!box||!state.admin||!user||adminTab!=='cursos'||courseFocus)return;
 const owner=user.id,token=box.dataset.token=String(Number(box.dataset.token||0)+1);
 const valid=()=>box.isConnected&&state.admin&&user?.id===owner&&adminTab==='cursos'&&!courseFocus&&box.dataset.token===token;
 box.setAttribute('aria-busy','true');box.textContent='Verificando lecciones y archivos…';
 try{
  const [courses,modules,lessons,r2,legacy]=await Promise.all([
   academyHealthRows('courses','id,product_id'),
   academyHealthRows('course_modules','id,course_id,title'),
   academyHealthRows('lessons','id,module_id,title,published'),
   academyHealthRows('efa_lesson_files','id,lesson_id,kind,size_bytes'),
   academyHealthRows('academy_resources','id,lesson_id,kind,size_bytes,video_id')
  ]);
  if(!valid())return;
  const rows=academyHealthSummarize(courses,modules,lessons,r2,legacy).sort((a,b)=>courseName(a.id).localeCompare(courseName(b.id),'es'));
  const sum=key=>rows.reduce((n,r)=>n+r[key],0);
  const total=sum('total'),ready=sum('ready'),missing=total-sum('withVideo'),drafts=sum('drafts');
  const fmt=n=>Number(n).toLocaleString('es-VE');
  const cards=[['Lecciones publicadas con video',ready,'de '+fmt(total)+' lecciones existentes'],['Sin video asociado',missing,'Requieren revisión o carga'],['Lecciones en borrador',drafts,'No visibles para alumnos']];
  const table=adminTable(['Curso','Lecciones con video','Publicadas con video','Materiales','Revisión'],rows.map(r=>[esc(courseName(r.id)),fmt(r.withVideo)+' / '+fmt(r.total),fmt(r.ready)+' / '+fmt(r.total),fmt(r.materials),'<span class="'+(r.total>0&&r.ready===r.total?'ecu-health-ok':'ecu-health-alert')+'">'+(r.total>0&&r.ready===r.total?'Completo':'Revisar')+'</span> <button type="button" class="tab" onclick="focusCourse(\''+esc(r.id)+'\')">Ver contenido</button>']),'No hay cursos registrados.');
  const issues=rows.flatMap(r=>r.missing.map(l=>[esc(courseName(r.id)),esc(l.moduleTitle),esc(l.title),'<button class="tab" type="button" onclick="editMedia(\''+esc(l.id)+'\')">Recursos</button>']));
  box.innerHTML='<div class="ecu-health-grid">'+cards.map(([label,n,hint])=>'<div class="ecu-health-card"><b>'+esc(label)+'</b><strong>'+fmt(n)+'</strong><small>'+esc(hint)+'</small></div>').join('')+'</div><progress class="ecu-health-bar" max="'+Math.max(total,1)+'" value="'+ready+'" aria-label="Lecciones publicadas con video"></progress><p class="ecu-health-note">'+(total?Math.round(ready/total*100)+' % de las lecciones publicadas con video asociado.':'Todavía no hay lecciones.')+' Se comprueba la asociación en la base de datos, no la reproducción ni el estado físico de cada archivo.</p>'+table+(issues.length?'<h4>Lecciones pendientes de video</h4>'+adminTable(['Curso','Módulo','Lección','Acción'],issues,''):'<p class="ecu-health-ok">'+(total?'Todas las lecciones registradas tienen video asociado.':'Sin lecciones para verificar.')+'</p>')+'<p class="ecu-health-note">El total no confirma que todos los archivos del Drive original estén importados.</p>';
  box.setAttribute('aria-busy','false');
 }catch{
  if(valid()){box.setAttribute('aria-busy','false');box.innerHTML='<p role="alert">No se pudo consultar el estado del contenido. <button class="tab" onclick="loadAcademyHealth()">Reintentar</button></p>'}
 }
}

function adminSection(){
 if(adminTab==='rendimiento')return adminMetricSection();
 if(adminTab==='actividad'){queueMicrotask(()=>loadActivity());return '<div id="activity-feed" aria-live="polite"></div>'}
 if(adminTab==='resumen')return adminOverview();
 if(adminTab==='stock')return '<div data-pricing></div>'+stockLookupForm()+intakePanel();
 if(adminTab==='categorias')return adminTable(['Nombre','Tipo','Estado','Acción'],matchesAdmin(adminData.categories,['name','slug','kind']).map(c=>[esc(c.name),esc(categoryKinds[c.kind]),adminStatus(c.active),adminEdit('category',c.id)]),'Todavía no hay categorías.');
 if(adminTab==='clientes')return adminTable(['Nombre','Teléfono','Fecha de registro'],matchesAdmin(adminData.profiles,['full_name','phone','id']).map(p=>[esc(p.full_name||'Sin nombre'),esc(p.phone||'—'),esc(new Date(p.created_at).toLocaleDateString('es-VE'))]),'Todavía no hay clientes registrados.');
 if(adminTab==='inscripciones')return adminTable(['Alumno','Curso','Estado','Acción'],adminData.enrollments.filter(e=>[profileName(e.user_id),courseName(e.course_id),e.status].some(v=>v.toLowerCase().includes(adminSearch))).map(e=>[esc(profileName(e.user_id)),esc(courseName(e.course_id)),adminStatus(e.status==='active','Activa','Acceso retirado'),'<button class="tab" onclick="toggleEnrollment(\''+e.user_id+'\',\''+e.course_id+'\')">'+(e.status==='active'?'Retirar acceso':'Restablecer acceso')+'</button>']),'Todavía no hay inscripciones.');
 if(adminTab==='pedidos')return inquiryPanel(true)+'<h3>Compras</h3>'+adminTable(['Pedido','Cliente','Artículos','Estado','Total'],adminData.orders.map(o=>[esc(o.id.slice(0,8)),esc(profileName(o.user_id)),esc((o.order_items||[]).map(i=>i.name_snapshot+' × '+i.quantity).join(', ')),esc(statuses[o.status]||o.status),esc(o.currency)+' '+numberVe(o.total)]),'Todavía no hay pedidos.');
 if(adminTab==='solicitudes')return inbox();
 if(adminTab==='cursos'){if(courseFocus)return courseStructure();return academyHealthSection()+adminTable(['Curso','Instructor','Módulos','Acción'],adminData.courses.map(c=>[esc(courseName(c.id)),esc(c.instructor||'—'),String(adminData.modules.filter(m=>m.course_id===c.id).length),'<div class="row">'+adminEdit('course',c.id)+adminEdit('product',c.product_id,'Editar precio')+'<button class="tab" onclick="focusCourse(\''+c.id+'\')">Contenido</button></div>']),'Crea un curso con su temario o vincula un producto existente.');}
 return '<h3>Precios base de calibraciones</h3>'+adminTable(['Servicio','Precio USD','Acción'],(adminData.servicePrices||[]).filter(p=>p.title.toLowerCase().includes(adminSearch)).map(p=>[esc(p.title),'USD '+numberVe(p.usd),adminEdit('servicePrice',p.slug,'Editar precio')]),'No hay servicios que coincidan.')+'<h3>Productos y cursos</h3>'+catalogActions()+adminTable(['Producto','Categoría','Precio','Existencias','Estado','Acción'],matchesAdmin(adminItems,['name','slug','cat','kind']).map(p=>[coverThumb(p)+esc(p.name)+'<small class="admin-subtitle">'+esc(kinds[p.kind])+'</small>',esc(p.categories?.name||p.cat),p.price==null?'Precio pendiente':esc(p.currency)+' '+numberVe(p.price),p.stock==null?'—':String(p.stock),adminStatus(p.active),adminEdit('product',p.id)+catalogButtons(p)]),'Todavía no hay productos.');
}
function profileName(id){return adminData.profiles.find(p=>p.id===id)?.full_name||id.slice(0,8)}
function courseName(id){const c=adminData.courses.find(c=>c.id===id);return adminItems.find(p=>p.id===c?.product_id)?.name||'Curso'}
function focusCourse(id){courseFocus=id;render()}
function courseStructure(){const c=adminData.courses.find(x=>x.id===courseFocus);if(!c)return empty('Curso no disponible.');const modules=adminData.modules.filter(m=>m.course_id===c.id).sort((a,b)=>a.position-b.position);return '<div class="admin-course-head"><button class="tab" onclick="focusCourse(null)">Volver a cursos</button><h3>'+esc(courseName(c.id))+'</h3>'+'<button class="tab" onclick="academyReport()">Progreso de alumnos</button><button class="tab" onclick="academyPreview()">Vista previa</button>'+adminNew('module','Nuevo módulo')+'</div>'+ (modules.length?modules.map(m=>'<article class="admin-module"><div class="admin-toolbar"><div><h3>'+esc(m.title)+'</h3><p class="muted">Orden '+m.position+'</p></div><div class="row">'+adminEdit('module',m.id)+'<button class="tab" onclick="openAdminEditor(\'lesson\',\'\',\''+m.id+'\')">Nueva lección</button><button class="tab" onclick="importAcademyVideos(\''+m.id+'\')">Importar videos</button></div></div>'+adminTable(['Lección','Duración','Estado','Acción'],adminData.lessons.filter(l=>l.module_id===m.id).sort((a,b)=>a.position-b.position).map(l=>[esc(l.title),l.duration_seconds==null?'—':Math.floor(l.duration_seconds/60)+' min',adminStatus(l.published),adminEdit('lesson',l.id)+' <button class="tab" onclick="editMedia(\''+l.id+'\')">Recursos</button>']),'Todavía no hay lecciones.')+'</article>').join(''):empty('Todavía no hay módulos.'))}
function admin(){
 const h=heading('Administración','Panel administrativo','Administra el catálogo, la academia, los clientes y las operaciones.');
 if(authBusy)return h+section(empty('Verificando permisos…'));
 if(!state.admin)return h+section(empty('Esta área requiere permisos administrativos.')+btn('Mi cuenta','#cuenta'));
 const titles={rendimiento:['Rendimiento comercial','Indicadores de actividad y operaciones por período.',''],diagramas:['Diagramas','Administra la biblioteca gratuita de diagramas.',''],actividad:['Actividad administrativa','Cambios registrados desde la activación del historial. Hora de Venezuela.','<button class="btn" onclick="loadActivity()">Actualizar</button>'],resumen:['Resumen general','Datos acumulados de los registros cargados.','<button class="btn" onclick="loadAdmin(true)">Actualizar</button>'],stock:['Archivos Stock','Localiza el original por referencia de ECU.',''],catalogo:['Productos','Administra precios, existencias y publicaciones.',adminNew('product','Nuevo producto')],categorias:['Categorías','Organiza el catálogo comercial.',adminNew('category','Nueva categoría')],cursos:['Academia','Administra los cursos y sus contenidos.','<div class="row"><button class="btn" onclick="academyStart()">Crear curso</button>'+adminNew('course','Vincular producto')+'</div>'],clientes:['Clientes','Consulta los perfiles registrados.',''],inscripciones:['Inscripciones','Habilita y revoca accesos a cursos.',adminNew('enrollment','Nueva inscripción')],pedidos:['Pedidos','Responde consultas de la tienda y revisa las compras.',''],solicitudes:['Solicitudes técnicas','Administra las cotizaciones y los estados de las solicitudes.','']};
 const meta=titles[adminTab]||titles.catalogo;
 return h+section(tabs(adminTabs,adminTab,'setAdmin')+(adminLoading?empty('Cargando información…'):adminLoadError?notice(esc(adminLoadError))+'<button class="btn" onclick="loadAdmin(true)">Intentar de nuevo</button>':adminToolbar(...meta)+( ['catalogo','categorias','clientes','inscripciones'].includes(adminTab)?'<div class="filters"><input class="search" aria-label="Buscar registros" placeholder="Buscar registros…" value="'+esc(adminSearch)+'" oninput="setAdminSearch(this.value)"></div>':'')+'<div id="admin-results">'+adminSection()+'</div>'));
}
function openAdminEditor(kind,id,context){
 if(!state.admin)return;
 if(kind==='servicePrice'){const p=(adminData.servicePrices||[]).find(x=>x.slug===id);if(!p)return;openAdminDialog('Precio base · '+p.title,adminField('usd','Precio base USD',p.usd,'number',true,'min="0" step=".01" max="9999999999.99"')+'<p>El importe final de cada calibración continúa sujeto a cotización.</p>',async d=>{const {error}=await db.from('calibration_service_prices').update({usd:Number(d.usd)}).eq('slug',id).select('slug').single();if(error)throw error});return}
 if(kind==='product'){const p=adminItems.find(x=>x.id===id)||{};const categories=adminData.categories.map(c=>[c.id,c.name]);openAdminDialog(id?'Editar producto':'Nuevo producto',adminField('name','Nombre',p.name,'text',true)+adminField('slug','Identificador del enlace',p.slug,'text',true,'pattern="[a-z0-9]+(-[a-z0-9]+)*"')+selectAdmin('kind','Tipo',Object.entries(kinds),p.kind||'physical')+'<label class="field">Categoría<select name="category_id"><option value="">Sin categoría</option>'+categories.map(([v,t])=>'<option value="'+v+'" '+(p.category_id===v?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label><div class="formgrid">'+adminField('price','Precio USD (0 = pendiente de confirmar)',p.price??0,'number',true,'min="0" step=".01"')+adminField('currency','Moneda',p.currency||'USD','text',true,'pattern="[A-Z]{3}" maxlength="3"')+adminField('stock','Cantidad disponible (opcional)',p.stock,'number',false,'min="0" step="1"')+'</div>'+adminField('image_url','Enlace HTTPS de la imagen',p.image_url,'url',false,'pattern="https://.+"')+adminArea('description','Descripción',p.description)+adminCheck('active','Publicado',p.active??true)+coverFields(),async d=>{if(d.price===''||!Number.isFinite(Number(d.price))||Number(d.price)<0)throw catalogErrorMsg('Indica un precio válido, desde USD 0.');await saveCover(d);return adminWrite('products',id,{name:d.name.trim(),slug:d.slug,kind:d.kind,category_id:d.category_id||null,price:Number(d.price),currency:d.currency,stock:d.stock===''?null:Number(d.stock),image_url:d.image_url||null,description:d.description,active:!!d.active})});setupPreview();return}
 if(kind==='category'){const c=adminData.categories.find(x=>x.id===id)||{};openAdminDialog(id?'Editar categoría':'Nueva categoría',adminField('name','Nombre',c.name,'text',true)+adminField('slug','Identificador del enlace',c.slug,'text',true,'pattern="[a-z0-9]+(-[a-z0-9]+)*"')+selectAdmin('kind','Tipo',Object.entries(categoryKinds),c.kind||'equipment')+adminCheck('active','Publicada',c.active),d=>adminWrite('categories',id,{name:d.name.trim(),slug:d.slug,kind:d.kind,active:!!d.active}));return}
 if(kind==='course'){const c=adminData.courses.find(x=>x.id===id)||{};const products=adminItems.filter(p=>p.kind==='course'&&(!adminData.courses.some(x=>x.product_id===p.id)||p.id===c.product_id));if(!products.length){toast('Crea un producto de tipo Curso antes de configurar el contenido.');return}openAdminDialog(id?'Editar curso':'Nuevo curso',selectAdmin('product_id','Producto vinculado',products.map(p=>[p.id,p.name]),c.product_id)+adminField('instructor','Instructor',c.instructor)+adminField('duration_minutes','Duración en minutos',c.duration_minutes,'number',false,'min="0" step="1"')+adminArea('requirements','Requisitos',c.requirements)+adminArea('syllabus','Contenido del curso',c.syllabus),d=>adminWrite('courses',id,{product_id:d.product_id,instructor:d.instructor||null,duration_minutes:d.duration_minutes===''?null:Number(d.duration_minutes),requirements:d.requirements,syllabus:d.syllabus}));return}
 if(kind==='module'){const m=adminData.modules.find(x=>x.id===id)||{},courseId=m.course_id||courseFocus;if(!courseId)return;const next=Math.max(0,...adminData.modules.filter(x=>x.course_id===courseId).map(x=>x.position))+1;openAdminDialog(id?'Editar módulo':'Nuevo módulo',adminField('title','Título',m.title,'text',true)+adminField('position','Orden',m.position??next,'number',true,'min="0" step="1"'),d=>adminWrite('course_modules',id,{course_id:courseId,title:d.title.trim(),position:Number(d.position)}));return}
 if(kind==='lesson'){const l=adminData.lessons.find(x=>x.id===id)||{},moduleId=l.module_id||context;if(!moduleId)return;const next=Math.max(0,...adminData.lessons.filter(x=>x.module_id===moduleId).map(x=>x.position))+1;openAdminDialog(id?'Editar lección':'Nueva lección',adminField('title','Título',l.title,'text',true)+adminArea('description','Descripción',l.description)+adminField('position','Orden',l.position??next,'number',true,'min="0" step="1"')+adminField('duration_seconds','Duración en segundos',l.duration_seconds,'number',false,'min="0" step="1"')+adminCheck('published','Publicada',l.published),d=>adminWrite('lessons',id,{module_id:moduleId,title:d.title.trim(),description:d.description,position:Number(d.position),duration_seconds:d.duration_seconds===''?null:Number(d.duration_seconds),published:!!d.published}));return}
 if(kind==='enrollment'){if(!adminData.profiles.length||!adminData.courses.length){toast('Necesitas al menos un perfil y un curso.');return}openAdminDialog('Nueva inscripción',selectAdmin('user_id','Alumno',adminData.profiles.map(p=>[p.id,p.full_name||p.id.slice(0,8)]))+selectAdmin('course_id','Curso',adminData.courses.map(c=>[c.id,courseName(c.id)])),async d=>{const {error}=await db.from('enrollments').insert({user_id:d.user_id,course_id:d.course_id,status:'active'});if(error)throw error});}
}
async function toggleEnrollment(userId,courseId){const e=adminData.enrollments.find(x=>x.user_id===userId&&x.course_id===courseId);if(!e||!state.admin)return;const {error}=await db.from('enrollments').update({status:e.status==='active'?'revoked':'active'}).eq('user_id',userId).eq('course_id',courseId);if(error){toast(errorVe(error));return}await loadAdmin(true);toast('Inscripción actualizada.')}
let inboxState='', inboxPage=0;
function inbox(){
 return `<style>
 #admin-results .inbox-tools{display:grid;grid-template-columns:minmax(0,1fr) minmax(160px,25%) auto;gap:10px;align-items:end}
 .inbox-tools .field{margin:0}
 #jobs{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr))}
 #jobs article{display:flex;flex-direction:column;gap:10px;overflow-wrap:anywhere;min-width:0}
 #jobs .tech-request-bottom{margin-top:auto;padding-top:12px;border-top:1px solid #dae1e8;flex-wrap:wrap}
 #jobs .tech-request-title{flex-wrap:wrap;gap:6px}
 #jobs h3{margin:0;font-size:21px}
 #jobs small{color:#52677b}
 #jobs .tech-badge{background:#e2ecf6;color:#163854}
 #jobs [data-state=received] .tech-badge{background:#ffead9;color:#883900}
 #jobs [data-state=delivered] .tech-badge{background:#def5e9;color:#135636}
 #job-list{scroll-margin-top:100px} #job-count{margin:18px 0;color:#465970;font-size:14px}
 #job-pages{justify-content:center;margin-top:16px}
 @media(max-width:750px){
 #admin-results .inbox-tools{grid-template-columns:minmax(0,1fr) auto}
 .inbox-tools label:first-child{grid-column:1/-1}
 .inbox-tools .btn,#jobs .btn{padding:12px;font-size:14px;min-height:48px}
 }
 </style><div class="inbox-tools">
 <label class="field">Buscar solicitud<input type="search" placeholder="Cliente, vehículo, ECU o referencia" value="${esc(adminSearch)}" oninput="adminSearch=this.value;updateInbox(0)"></label>
 <label class="field">Estado<select onchange="inboxState=this.value;updateInbox(0)"><option value="">Todos</option><option value="open" ${inboxState==='open'?'selected':''}>Abiertas</option>${['received','reviewing','quoted','accepted','processing','delivered','cancelled'].map(k=>'<option value="'+k+'" '+(inboxState===k?'selected':'')+'>'+statuses[k]+' ('+adminRequests.filter(r=>r.status===k).length+')</option>').join('')}</select></label>
 <button class="btn secondary" onclick="loadAdmin(true)">Actualizar</button></div><div id="job-list">${jobList()}</div>`;
}
function updateInbox(page,scroll=false){
 const list=document.getElementById('job-list');
 if(!list||!state.admin)return;
 inboxPage=page;
 list.innerHTML=jobList();
 if(scroll)list.scrollIntoView({block:'start'});
}
function jobList(){
 const clean=v=>String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const words=clean(adminSearch).trim().split(/\s+/);
 const names=new Map(adminData.profiles.map(p=>[p.id,p.full_name]));
 const client=r=>names.get(r.user_id)||'Cliente '+String(r.user_id||'').slice(0,8);
 const vehicle=r=>[r.vehicle_make,r.vehicle_model,r.vehicle_year].filter(Boolean).join(' ');
 const rows=adminRequests.filter(r=>{
  if(inboxState==='open'?['delivered','cancelled'].includes(r.status):inboxState&&r.status!==inboxState)return false;
  const index=clean(['#'+r.id,client(r),vehicle(r),r.engine,r.ecu,r.calibration_number,r.hardware_number,r.read_tool,r.description,statuses[r.status]].join(' '));
  return words.every(w=>index.includes(w));
 }).sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at));
 const pages=Math.ceil(rows.length/12);
 inboxPage=Math.max(0,Math.min(pages-1,inboxPage));
 const offset=inboxPage*12;
 if(!rows.length)return '<p id="job-count" role="status">'+(adminRequests.length?'Sin coincidencias. Cambia la búsqueda o el estado.':'Todavía no hay solicitudes.')+'</p>';
 return `<p id="job-count" role="status">${offset+1}–${Math.min(offset+12,rows.length)} de ${rows.length} · Más recientes primero</p><div id="jobs">${rows.slice(offset,offset+12).map(r=>`
 <article class="tech-request-card" data-state="${esc(r.status)}">
 <div class="tech-request-title"><small>#${esc(r.id.slice(0,8).toUpperCase())} · ${new Date(r.created_at).toLocaleDateString('es-VE')}</small><span class="tech-badge">${esc(statuses[r.status]||'Pendiente')}</span></div>
 <h3>${esc(vehicle(r))}</h3><b>${esc(client(r))}</b>
 <small>${esc([r.engine,r.ecu].filter(Boolean).join(' · '))}</small>
 <div>${esc(String(r.description||'').split('\n')[0].slice(0,120))}</div>
 <div class="tech-request-bottom"><div><small>Cotización</small><strong>${r.quote_amount==null?'Por definir':esc(r.quote_currency||'USD')+' '+numberVe(r.quote_amount)}</strong></div>
 <button class="btn" data-tech-action="manage" data-tech-id="${esc(r.id)}">Gestionar</button></div></article>`).join('')}</div>`+
 (pages>1?`<div class="row" id="job-pages"><button class="tab" onclick="updateInbox(inboxPage-1,true)" ${inboxPage?'':'disabled'}>Anterior</button>${inboxPage+1} / ${pages}<button class="tab" onclick="updateInbox(inboxPage+1,true)" ${inboxPage+1>=pages?'disabled':''}>Siguiente</button></div>`:'');
}

const adminBaseRender=render;
render=function(){if(!user||(adminLoadedFor&&adminLoadedFor!==user.id)){for(const key of Object.keys(adminData))adminData[key]=[];adminLoadedFor=null;adminTab='resumen';adminSearch="";inboxState="";inboxPage=0;adminLoadError='';adminRequests=[];adminOrders=[];courseFocus=null;}adminBaseRender();if(window.ecuRouteHash()==='#admin'&&state.admin&&user&&adminLoadedFor!==user.id&&!adminLoading&&!adminLoadError)queueMicrotask(()=>loadAdmin());};
render();

function stockLookupForm() {
 return '<form class="filters" data-admin-stock-form><input class="search" name="reference" aria-label="Referencia de ECU" placeholder="Ej. 89663-02661" required minlength="3" maxlength="120"><button class="btn" type="submit">Buscar original</button></form><div data-admin-stock-results aria-live="polite"></div>';
}
app.addEventListener('submit', async event => {
 const form = event.target.closest('[data-admin-stock-form]');
 if (!form || !state.admin) return;
 event.preventDefault();
 const output = form.nextElementSibling;
 const submit = form.querySelector('button');
 const reference = String(new FormData(form).get('reference')||'').trim();
 submit.disabled = true;
 output.textContent = 'Buscando original…';
 try {
  const {data,error} = await db.rpc('find_stock_calibration',{p_reference:reference});
  if (error) throw error;
  if (!output.isConnected || !state.admin) return;
  output.innerHTML = adminTable(['Marca y modelo','Variante','Referencia','Paquete privado','Archivo','Tamaño','Acción'],(data||[]).map(row=>[
   esc(row.brand+' '+row.model),esc(row.variant),esc(row.ecu_reference),esc(row.archive_key),
   esc(row.entry_path),esc(new Intl.NumberFormat('es-VE').format(row.size_bytes)+' bytes'),'<button type="button" class="tab" data-stock-download="'+esc(row.entry_path)+'" data-stock-reference="'+esc(row.ecu_reference)+'">Descargar original</button>'
  ]),'No se encontró un original para esa referencia.');
 } catch {
  if (output.isConnected) output.textContent = 'No pudimos consultar los archivos Stock. Intenta de nuevo.';
 } finally {
  submit.disabled = false;
 }
});

app.addEventListener('click', async event => {
 const button = event.target.closest('[data-stock-download]');
 if (!button || !state.admin) return;
 button.disabled = true;
 const label=button.textContent;
 button.textContent='Preparando…';
 try {
  const {data:{session}} = await db.auth.getSession();
  if (!session) throw new Error('Inicia sesión de nuevo para descargar.');
  const path=button.dataset.stockDownload;
  const response=await fetch('/api/admin-stock-download',{
   method:'POST',
   headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.access_token},
   body:JSON.stringify({reference:button.dataset.stockReference,path})
  });
  if(response.status===503) throw new Error('La conexión con el almacenamiento privado está pendiente.');
  if(!response.ok) throw new Error('No pudimos recuperar el archivo original.');
  const url=URL.createObjectURL(await response.blob());
  const link=document.createElement('a');
  link.href=url;
  link.download=path.split('/').pop();
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
 } catch(error) {
  toast(error.message||'No pudimos recuperar el archivo original.');
 } finally {
  button.textContent=label;
  button.disabled=false;
 }
});

;(()=>{
 const cart=document.getElementById('cartIcon');
 const bell=document.createElement('button'), panel=document.createElement('dialog');
 bell.className='iconbtn';bell.id='ecu-bell';bell.type='button';bell.hidden=true;
 bell.setAttribute('aria-haspopup','dialog');
 bell.innerHTML='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 6-3 6-3 8h18c0-2-3-2-3-8M10 21q2 2 4 0M12 2v1"/></svg><b></b>';
 cart.before(bell);
 panel.id='ecu-notices';panel.setAttribute('aria-labelledby','notice-heading');
 panel.innerHTML=`<style>
 #ecu-bell{position:relative}
 #ecu-bell[hidden],#ecu-bell b:empty,#ecu-notices [hidden]{display:none}
 #ecu-bell b{position:absolute;top:-6px;right:-5px;min-width:19px;border-radius:20px;padding:2px 4px;background:#ff812f;color:#101a27;font:800 12px/15px sans-serif}
 #ecu-notices{width:min(440px,94vw);max-height:80dvh;padding:0;color:#132437;background:#f3f6f9;border:0}
 #ecu-notices .nt-top{position:sticky;top:0;background:#122235;color:white;padding:16px;display:flex;align-items:center;justify-content:space-between}
 #ecu-notices h2{font-size:29px;margin:0;color:white}
 #ecu-notices button{cursor:pointer}
 #ecu-notices .nt-row{display:block;width:100%;text-align:left;background:white;border:0;border-left:4px solid transparent;border-bottom:1px solid #dae1ec;padding:16px;color:#26394b;font:inherit}
 #ecu-notices .nt-row.unread{border-left-color:#ff7425;background:#fff7ef}
 #ecu-notices .nt-row:hover{background:#edf2f7}
 #ecu-notices small{display:block;color:#506278;margin-top:5px}
 #ecu-notices .nt-action{min-height:46px;background:transparent;border:none;color:#983d09;font-weight:700;padding:10px 18px}
 #ecu-notices p{padding:0 18px;color:#34475c}
 @media(max-width:1220px){header:has(#ecu-bell:not([hidden])) .nav{gap:6px}header:has(#ecu-bell:not([hidden])) .actions .account-label{display:none}}
 @media(min-width:901px) and (max-width:970px){header:has(#ecu-bell:not([hidden])) .brand-artword{width:114px}}
 @media(max-width:600px){
 header:has(#ecu-bell:not([hidden])) .nav{padding-inline:10px}
 header:has(#ecu-bell:not([hidden])) .brand-artword{width:clamp(75px,calc(100vw - 255px),120px)}
 header:has(#ecu-bell:not([hidden])) .actions{gap:4px}
 header:has(#ecu-bell:not([hidden])) .actions :is(.iconbtn,.btn){width:41px;height:44px;padding:7px;min-width:0}
 }
 @media(max-width:354px){header:has(#ecu-bell:not([hidden])) .brand-emblem{display:none}}
 </style><div class="nt-top"><h2 id="notice-heading">Notificaciones</h2><button class="iconbtn" aria-label="Cerrar" type="button">×</button></div><button class="nt-action" hidden>Marcar todas como leídas</button><div class="nt-items"></div><p role="status"></p><button class="nt-action" hidden>Ver más</button>`;
 document.body.append(panel);
 const [close,all,more]=panel.querySelectorAll('button'),items=panel.querySelector('.nt-items'),info=panel.querySelector('p');
 const labels={chat_admin:'Nuevo mensaje del cliente',chat_client:'Mensaje de ECU Fuel Academy',received:'Nueva solicitud técnica',quoted:'Cotización disponible',delivered:'Archivo listo para descargar'};
 let owner=null,version=0,limit=12;
 function badge(n){bell.lastChild.textContent=n>99?'99+':n||'';bell.setAttribute('aria-label','Notificaciones, '+n+' sin leer');all.hidden=!n}
 async function refresh(){
  const id=owner,seq=++version,open=panel.open;
  if(!id||id!==user?.id)return;
  const query=db.from('ecu_notifications').select('id,ticket,kind,created_at,is_read',{count:'exact'}).eq('recipient',id);
  const {data,count,error}=await (open?query.order('created_at',{ascending:false}).order('id').limit(limit):query.eq('is_read',false).limit(1));
  if(seq!==version||id!==user?.id)return;
  if(error){info.textContent='No pudimos cargar los avisos. Vuelve a intentarlo.';return}
  if(!open){badge(count);return}
  if(!panel.open)return;
  const unread=await db.from('ecu_notifications').select('id',{count:'exact',head:true}).eq('recipient',id).eq('is_read',false);
  if(seq!==version||id!==user?.id||!panel.open)return;
  if(!unread.error)badge(unread.count);
  info.textContent=data.length?'':'No tienes notificaciones por ahora.';
  more.hidden=count<=data.length;
  items.innerHTML=data.map(n=>`<button class="nt-row ${n.is_read?'':'unread'}" data-id="${n.id}" data-ticket="${n.ticket}" data-kind="${n.kind}"><strong>${labels[n.kind]}</strong><small>${n.is_read?'':'Sin leer · '}#${n.ticket.slice(0,8).toUpperCase()} · ${new Date(n.created_at).toLocaleString('es-VE',{dateStyle:'short',timeStyle:'short'})}</small></button>`).join('');
 }
 function sync(){
  const id=user?.id||null;
  if(owner===id)return;
  if(document.querySelector("#modal[open] .ticket-chat"))document.querySelector("#modal").close();owner=id;version++;panel.close();items.replaceChildren();badge(0);bell.hidden=!id;
  if(id)refresh();
 }
 const previous=render;
 render=function(...args){previous(...args);sync()};
 sync();
 bell.onclick=()=>{limit=12;info.textContent='Cargando avisos…';items.replaceChildren();more.hidden=true;panel.showModal();refresh()};
 close.onclick=()=>panel.close();
 panel.onclose=()=>refresh();
 more.onclick=()=>{limit+=12;refresh()};
 async function mark(key){
  const uid=owner;
  if(!uid||uid!==user?.id)return false;
  let q=db.from('ecu_notifications').update({is_read:true}).eq('recipient',uid).eq('is_read',false);
  const {error}=await (key?q.eq('id',key):q);
  if(uid!==owner||uid!==user?.id)return false;
  if(error){info.textContent='No se pudo guardar la lectura.';return false}
  return true;
 }
 all.onclick=async()=>{if(await mark())refresh()};
 items.onclick=async e=>{
  const row=e.target.closest('[data-ticket]');if(!row||row.dataset.techAction)return;
  const {ticket,id,kind}=row.dataset,uid=owner,manage=kind==='received'||kind==='chat_admin';
  const {data,error}=await db.from('technical_requests').select('*').eq('id',ticket).single();
  if(!panel.open||uid!==owner||uid!==user?.id)return;
  if(error||!data||(manage&&!state.admin)){info.textContent='Esta solicitud ya no está disponible.';return}
  if(!await mark(id)||!panel.open)return;
  panel.close();
  if(manage){adminRequests=[data,...adminRequests.filter(r=>r.id!==ticket)];editRequest(ticket)}
  else{
   state.requests=[data,...state.requests.filter(r=>r.id!==ticket)];
   row.dataset.techAction='view';row.dataset.techId=ticket;
   row.click();delete row.dataset.techAction;
  }
 };
 setInterval(()=>{if(owner&&!document.hidden&&!panel.open)refresh()},60000);
 window.addEventListener('focus',()=>{sync();if(!panel.open)refresh()});
})();

async function academyFile(action,id,extra={}){
 const {data:{session}}=await db.auth.getSession();
 if(!session)throw Error('Ingresa de nuevo a tu cuenta.');
 const response=await fetch('/api/academy',{method:'POST',headers:{Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'},body:JSON.stringify({action,id,...extra})});
 if(!response.ok){const error=Error(response.status===503?'El servicio de archivos no está disponible temporalmente.':'No pudimos procesar el recurso (HTTP '+response.status+').');error.status=response.status;throw error}
 return response;
}

async function academyRetryPart(fn,wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))){
 for(let attempt=0;;attempt++){
  try{return await fn()}catch(error){
   const transient=error instanceof TypeError||error.status===408||error.status===429||(error.status>=500&&error.status<=599);
   if(!transient||attempt>=3)throw error;
   await wait(800*2**attempt);
  }
 }
}

// Control messages travel through our API; the file bytes go only to private R2.
async function directR2Transfer(send,file,report){
 const {session,key,partBytes}=await send('direct-start',{name:file.name,size:file.size});
 if(!session||!key||!Number.isInteger(partBytes)||partBytes<5242880)throw Error('No se pudo iniciar la carga directa.');
 const tags=[];
 try{
  for(let i=0;i<file.size;i+=partBytes){
   const part=tags.length+1;
   const tag=await academyRetryPart(async()=>{
    const {url}=await send('direct-part',{session,part});
    const destination=new URL(url);
    if(destination.protocol!=='https:'||!destination.hostname.endsWith('.r2.cloudflarestorage.com')||destination.username||destination.password)throw Error('Destino de almacenamiento inválido.');
    const response=await fetch(destination.href,{method:'PUT',body:file.slice(i,i+partBytes),credentials:'omit',redirect:'error'});
    if(!response.ok){const error=Error('No se pudo transferir el fragmento directamente a R2.');error.status=response.status;throw error}
    const etag=response.headers.get('ETag');
    if(!etag)throw Error('R2 no confirmó el fragmento. Verifica la configuración CORS de almacenamiento.');
    return etag;
   });
   tags.push(tag);
   report(Math.min(99,Math.floor(100*Math.min(file.size,i+partBytes)/file.size)));
  }
  const result=await academyRetryPart(()=>send('direct-finish',{session,tags}));
  if(result.bytes!==file.size||result.key!==key)throw Error('El almacenamiento no confirmó el tamaño del archivo.');
  report(100);return result;
 }catch(e){await send('direct-abort',{session}).catch(()=>{});throw e}
}
async function uploadLesson(id,file,kind,report){
 if(!file?.size||file.size>5368709120||file.name.length>160)throw Error('Usa archivos de hasta 5 GB y nombres de hasta 160 caracteres.');
 if(kind==='video'&&(!/\.mp4$/i.test(file.name)||await file.slice(4,8).text()!=='ftyp'))throw Error('Selecciona un video MP4 válido.');
 const send=async(action,extra={})=>(await academyFile(action,id,{kind,...extra})).json();
 return directR2Transfer(send,file,report);
}
async function mountLessonPlayer(slot,file,id,editing){
 const owner=user?.id;
 const link=async()=>(await (await academyFile('link',file.id)).json()).url;
 const progress=editing?null:(await db.from('lesson_progress').select('seconds_watched').eq('user_id',owner).eq('lesson_id',id).maybeSingle()).data;
 const url=await link();
 if(!slot.isConnected||user?.id!==owner)return;
 slot.innerHTML='<div style="background:#07121f;border-radius:14px;overflow:hidden;position:relative;border-bottom:3px solid #ff7926"><video aria-label="Video de la clase" controls playsinline preload="metadata" controlslist="nodownload" style="display:block;width:100%;aspect-ratio:16/9;object-fit:contain;accent-color:#ff7926"></video><span style="position:absolute;right:4%;top:7%;color:#fff9;font:12px sans-serif;text-shadow:0 1px 4px #000;pointer-events:none;max-width:94%;overflow:hidden"></span></div><div class="row" style="margin:12px 0"><label>Velocidad <select style="width:auto;padding:6px">'+[0.75,1,1.25,1.5,2].map(v=>'<option '+(v===1?'selected':'')+' value="'+v+'">'+v+'×</option>').join('')+'</select></label><small role="status"></small></div>';
 const v=slot.querySelector('video'),note=slot.querySelector('small'),speed=slot.querySelector('select'),mark=slot.querySelector('span');
 mark.textContent=user.email||'ECU Fuel Academy';
 speed.onchange=()=>v.playbackRate=Number(speed.value);
 let position=progress?.seconds_watched||0,last=0,expires=Date.now()+1100000,refreshing=false;
 function save(){
 if(editing||owner!==user?.id||!v.currentTime||!slot.isConnected)return;
 last=Date.now();
 db.from('lesson_progress').upsert({user_id:owner,lesson_id:id,seconds_watched:Math.floor(v.currentTime),updated_at:new Date().toISOString()}).then(({error})=>{if(error)note.textContent='No se pudo guardar el avance.'});
 }
 async function renew(){
 if(refreshing||!slot.isConnected||user?.id!==owner)return;
 refreshing=true;
 const playing=!v.paused||!!v.error;
 position=v.currentTime||position;
 try{const next=await link();if(!slot.isConnected||user?.id!==owner)return;
 expires=Date.now()+1100000;v.src=next;if(playing)await v.play()}
 catch{v.pause();note.textContent='Vuelve a abrir la clase para verificar tu acceso.'}
 finally{refreshing=false}
 }
 v.onloadedmetadata=()=>{if(position>0&&position<v.duration-2)v.currentTime=position;v.playbackRate=Number(speed.value)};
 v.ontimeupdate=()=>{mark.style.top=(7+Math.floor(v.currentTime/30)%3*21)+'%';if(!v.paused&&Date.now()-last>15000)save();if(Date.now()>expires&&!v.paused)renew()};
 v.onpause=save;
 v.onerror=()=>{if(Date.now()>expires&&!refreshing)renew();else note.textContent='No se pudo reproducir el video. Verifica la conexión y el formato MP4.'};
 const observer=new MutationObserver(()=>{if(!v.isConnected){observer.disconnect();v.pause();v.removeAttribute('src');v.load()}});
 observer.observe(document.body,{childList:true,subtree:true});
 v.closest('dialog')?.addEventListener('close',()=>v.pause(),{once:true});
 v.src=url;
}
async function lessonMedia(container,id,editing=false){
 const {data,error}=await db.from('academy_resources').select('id,label,kind,size_bytes,video_id').eq('lesson_id',id).order('created_at');
 if(!container.isConnected)return;
 if(error){container.textContent='No se pudieron cargar los recursos.';return}
 const media=await db.from('efa_lesson_files').select('*').eq('lesson_id',id).order('created_at');
 if(!container.isConnected)return;
 if(media.error){container.textContent='No pudimos verificar los materiales de la clase.';return}
 const clip=media.data.find(x=>x.kind==='video');
 data.push(...media.data.filter(x=>x.kind==='material').map(x=>({...x,r2:true})));
 const video=data.find(r=>r.kind==='video'),files=data.filter(r=>r.kind==='material');
 container.innerHTML='<div data-player></div>'+(files.length?'<h4>Material complementario</h4>':'');
 for(const f of files){
  const button=document.createElement('button');button.className='tab';button.type='button';
  button.style.cssText='display:block;max-width:100%;white-space:normal;overflow-wrap:anywhere;margin-bottom:8px;text-align:left;min-height:44px';
  button.textContent='Descargar · '+f.label+' ('+Math.ceil(f.size_bytes/1024)+' KB)';
  button.onclick=async()=>{
   button.disabled=true;
   try{
    if(f.r2){const {url}=await (await academyFile('link',f.id)).json();const a=document.createElement('a');a.href=url;a.rel='noreferrer';a.download=f.label;a.click();return}
    const res=await academyFile('download',f.id);
    const a=document.createElement('a');a.href=URL.createObjectURL(await res.blob());a.download=f.label;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
   }catch(e){toast(e.message)}finally{button.disabled=false}
  };
  container.append(button);
 }
 if(editing){
  const editor=document.createElement('div');

  editor.innerHTML='<form><label class="field">Video MP4 · H.264 y AAC · hasta 5 GB<input type="file" accept="video/mp4,.mp4" name="file" required></label><button class="btn">'+(clip?'Reemplazar video':'Subir video')+'</button></form><hr><form><label class="field">Material complementario<input type="file" multiple name="file" required></label><button class="btn">Subir materiales</button></form><progress max="100" value="0" style="width:100%;accent-color:#ff7926"></progress><p role="status" style="overflow-wrap:anywhere"></p>';
  container.append(editor);
  const msg=editor.querySelector('p'),bar=editor.querySelector('progress');
  editor.onsubmit=async e=>{
   e.preventDefault();
   const kind=e.target===editor.querySelector('form')?'video':'material',chosen=[...e.target.elements.file.files];
   if(kind==='video'&&clip&&!confirm('¿Reemplazar el video de esta clase?'))return;
   const controls=editor.querySelectorAll('input,button');
   controls.forEach(c=>c.disabled=true);
   let done=0;
   try{
    for(const file of chosen){
     const show=n=>{bar.value=n;msg.textContent=file.name+' · '+n+' % · '+(done+1)+' de '+chosen.length};
     show(0);await uploadLesson(id,file,kind,show);done++;
    }
    toast('Carga completada.');await lessonMedia(container,id,true);
   }catch(err){msg.textContent=err.message+' Archivos guardados en este lote: '+done+'.';controls.forEach(c=>c.disabled=false)}
  };
 }
 if(clip){
  const target=container.querySelector('[data-player]');
  try{await mountLessonPlayer(target,clip,id,editing)}catch{target.textContent='No se pudo abrir el video. Verifica tu acceso.'}
  return;
 }
 if(!video)return;
 const slot=container.querySelector('[data-player]');
 slot.textContent='Cargando video…';
 try{
  const {url}=await (await academyFile('player',video.id)).json();
  const frame=document.createElement('iframe');frame.title='Video de la lección';frame.src=url;frame.allowFullscreen=true;
  frame.style.cssText='width:100%;aspect-ratio:16/9;border:0;border-radius:12px;background:#101c2a';
  slot.replaceChildren(frame);
 }catch(err){slot.textContent=err.message}
}
function editMedia(id){
 if(!state.admin)return;
 const m=document.querySelector('#modal');
 m.innerHTML='<button class="tab" style="float:right" onclick="this.closest(\'dialog\').close()">Cerrar</button><h3>Recursos de la lección</h3><div data-media-editor>Cargando…</div>';
 m.showModal();lessonMedia(m.querySelector('[data-media-editor]'),id,true);
}

;(()=>{
 const before=render;
 render=function(...args){
 before(...args);
 const host=app.querySelector('[data-pricing]');
 if(host&&state.admin&&user)pricing(host,user.id)
 };
 async function pricing(host,id){
 host.textContent='Consultando precios…';
 const table='stock_price_drafts',rows=window.ecuStockRows;
 const r=await db.from(table).select('reference_key,usd').limit(1000);
 if(!host.isConnected)return;
 if(r.error){host.textContent='No se pudieron consultar los precios.';return}
 const audit=await db.rpc('efa_stock_status');
 if(!host.isConnected)return;
 const info=new Map((audit.data||[]).map(x=>[JSON.stringify(x.ref),x]));
 const status=a=>{const x=info.get(JSON.stringify(a));return !x?'Sin verificar':x.linked?'Producto vinculado':x.ready?'Archivo único':x.files>1?'Revisar '+x.files+' archivos':'Revisar formato'};
 const prices=new Map(r.data.map(a=>[a.reference_key,a.usd]));
 const options=list=>[...new Set(list)].sort().map(v=>'<option>'+esc(v)+'</option>').join('');
 host.innerHTML=`<form class="formbox"><h3>Precios por lote</h3><p>Borradores privados. Guarda el precio y desmarca «Solo referencias sin precio» para preparar el lote. Verifica cada archivo antes de publicar.</p>
 <div class="formgrid"><label class="field">Marca<select name="brand"><option value="">Todas</option>${options(rows.map(a=>a[0]))}</select></label>
 <label class="field">Modelo<select name="model"></select></label>
 <label class="field">Motor o referencia<input name="term" type="search"></label>
 <label class="field">Precio unitario en USD<input name="usd" type="number" min="0.01" max="99999999.99" step="0.01" required></label></div>
 <label><input type="checkbox" name="empty" checked> Solo referencias sin precio</label>
 <label class="field">Archivo<select name="review"><option value="">Todos</option><option value="ready">Únicos sin vincular</option><option value="check">Requieren revisión</option><option value="done">Vinculados</option></select></label>
 <strong></strong><div class="draft-preview"></div><button class="btn">Revisar lote</button><output role="status"></output></form>`;
 const f=host.querySelector('form'),{brand,model,term,usd,empty}=f.elements,b=f.querySelector('button'),out=f.querySelector('output');
 const prepare=document.createElement('button');
 prepare.type='button';prepare.className='tab';f.append(prepare);
 let batch=[];
 const eligible=()=>batch.filter(a=>status(a)==='Archivo único'&&Number(prices.get(JSON.stringify(a)))>0);
 prepare.onclick=async()=>{
 const items=eligible().map(a=>({ref:JSON.stringify(a),price:prices.get(JSON.stringify(a))}));
 if(!items.length||!confirm('¿Crear '+items.length+' productos inactivos con los precios ya guardados? Confirma que revisaste la compatibilidad. Los cambios posteriores de precio se harán en Productos.'))return;
 prepare.disabled=true;
 const result=await db.rpc('efa_stock_prepare',{batch:items});
 alert(result.error?'No se pudo confirmar el lote. Revisa los productos antes de reintentar.':result.data+' productos preparados sin publicar.');
 if(host.isConnected&&user?.id===id)await pricing(host,id);
 };
 function filter(e){
 const group=rows.filter(a=>!brand.value||a[0]===brand.value);
 if(!e||e.target===brand)model.innerHTML='<option value="">Todos</option>'+options(group.map(a=>a[1]));
 batch=group.filter(a=>({ready:status(a)==="Archivo único",check:/^(Revisar|Sin)/.test(status(a)),done:status(a)==="Producto vinculado","":true})[f.elements.review.value]&&(!model.value||a[1]===model.value)&&a.join(' ').toLowerCase().includes(term.value.trim().toLowerCase())&&(!empty.checked||!prices.has(JSON.stringify(a))));
 f.querySelector('strong').textContent=batch.length+' de '+rows.length+' referencias seleccionadas';
 f.querySelector('.draft-preview').innerHTML=batch.map(a=>'<div>'+esc(a[0]+' · '+a[2]+' · '+a[3]+' · '+status(a))+' — '+(prices.has(JSON.stringify(a))?'USD '+prices.get(JSON.stringify(a)):'Sin precio')+'</div>').join('');
 prepare.disabled=!eligible().length;prepare.textContent='Preparar productos inactivos ('+eligible().length+')';b.disabled=!batch.length||batch.some(a=>status(a)==='Producto vinculado');out.textContent=b.disabled&&batch.length?'Filtra por archivos únicos sin vincular. Los vinculados se editan en Productos.':''
 }
 filter();f.oninput=filter;
 f.onsubmit=async e=>{
 e.preventDefault();if(!batch.length||b.disabled||user?.id!==id)return;
 const price=usd.valueAsNumber,count=batch.filter(a=>prices.has(JSON.stringify(a))).length;
 if(!confirm('¿Guardar USD '+price.toFixed(2)+' por referencia en '+batch.length+' registros? Se reemplazarán '+count+' precios anteriores.'))return;
 const data=batch.map(a=>({reference_key:JSON.stringify(a),usd:price}));
 for(const el of f.elements)el.disabled=true;
 try{
 const saved=await db.from(table).upsert(data);if(saved.error)throw saved.error;
 data.forEach(a=>prices.set(a.reference_key,a.usd));usd.value='';filter();out.textContent=data.length+' precios guardados en borrador.'
 }catch{out.textContent='No se pudo confirmar el lote. Actualiza los datos antes de reintentar.'}
 finally{for(const el of f.elements)el.disabled=false;b.disabled=!batch.length}
 }
 }
})();

function catalogErrorMsg(catalog){return Object.assign(Error(catalog),{catalog})}
function coverThumb(p){return /^https:\/\//.test(p.image_url)?'<img width="64" height="44" style="object-fit:contain;display:block" src="'+esc(p.image_url)+'" alt="">':''}
function catalogActions(){return `<div class="row" style="margin:14px 0"><button class="tab" onclick="catalogBatch()">Importar productos</button><button class="tab" onclick="draftPrices()">Precios por lote</button><button class="tab" onclick="efaReview(this)">Revisar entregas</button></div><div role="status" data-efa-review></div>`}
function catalogButtons(p){return `<button class="tab" onclick="catalogAssets('${p.id}')">Archivos</button>`}
function coverFields(){return `<label class="field">Subir portada pública<input type="file" name="cover" accept="image/jpeg,image/png,image/webp"></label><small>JPG, PNG o WebP hasta 3 MB. La foto seleccionada reemplaza el enlace al guardar.</small><details open><summary>Vista previa</summary><article id="sample" style="padding:16px;overflow-wrap:anywhere;background:#edf2f7;color:#122437;border-radius:12px"></article></details>`}
function setupPreview(){
 const f=document.querySelector('#modal form');let src;
 function show(){
 const d=new FormData(f),file=d.get('cover');if(src)URL.revokeObjectURL(src);
 src=file?.size?URL.createObjectURL(file):null;
 const url=src||d.get('image_url');
 f.querySelector('#sample').innerHTML=(src||/^https:\/\//.test(url)?'<img referrerpolicy="no-referrer" style="width:100%;height:160px;object-fit:contain" src="'+esc(url)+'" alt="Portada">':'')+'<h4>'+esc(d.get('name')||'Nombre del producto')+'</h4><p>'+esc(d.get('description'))+'</p><b>'+esc(d.get('price')?d.get('currency')+' '+d.get('price'):'Precio pendiente')+'</b>'
 }
 f.oninput=show;show();f.closest('dialog').addEventListener('close',()=>{if(src)URL.revokeObjectURL(src)},{once:true})
}
async function saveCover(d){
 const file=d.cover;if(!file?.size)return;
 if(file.size>3145728||!['image/jpeg','image/webp','image/png'].includes(file.type))throw catalogErrorMsg('Selecciona una imagen válida de hasta 3 MB.');
 const key=crypto.randomUUID()+'.'+file.type.split('/')[1],bucket=db.storage.from('catalog-covers');
 const r=await bucket.upload(key,file);if(r.error)throw r.error;
 d.image_url=bucket.getPublicUrl(key).data.publicUrl
}
function draftPrices(){
 const rows=matchesAdmin(adminItems,['name','slug','cat','kind']).filter(p=>(!p.active||p.price==null||Number(p.price)===0)&&p.currency==='USD');
 if(!rows.length)return toast('No hay borradores ni productos sin precio en USD para esta búsqueda.');
 openAdminDialog('Precios por lote',adminField('amount','Precio unitario en USD','','number',true,'min=".01" step=".01"')+'<p>Selecciona borradores o productos publicados sin precio.</p>'+adminCheck('all','Seleccionar todos',false)+rows.map(p=>adminCheck(p.id,p.name+' · '+(p.price==null?'Pendiente':'USD '+p.price),false)).join(''),async d=>{
 const ids=rows.filter(p=>d[p.id]).map(p=>p.id);
 if(!ids.length)throw catalogErrorMsg('Selecciona al menos un producto.');
 if(!confirm('¿Asignar USD '+d.amount+' a cada uno de los '+ids.length+' productos seleccionados?'))throw catalogErrorMsg('Los precios siguen sin cambios.');
 const r=await db.rpc('catalog_prices',{ids,amount:Number(d.amount)});if(r.error)throw r.error
 });
 document.querySelector('#modal [name=all]').onchange=e=>e.target.form.querySelectorAll('[type=checkbox]').forEach(el=>el.checked=e.target.checked)
}
function catalogBatch(){
 openAdminDialog('Importar productos',`<p>Selecciona un archivo CSV o pega filas de Excel. Usa punto y coma o tabulaciones. Deja el precio vacío solo para software. El software sin precio se ofrece por WhatsApp.</p><label><input type="checkbox" name="publish" checked> Publicar al importar</label><p></p>
 <label class="field">Tipo${'<select name="kind"><option value="software">Software</option><option value="physical">Equipo o herramienta</option></select>'}</label>
 <label class="field">Categoría<select name="category"><option value="">Sin categoría</option>${adminData.categories.map(c=>'<option value="'+c.id+'">'+esc(c.name)+'</option>').join('')}</select></label>
 <input type="file" accept=".csv,.tsv,.txt" style="width:100%;min-width:0;max-width:100%" id="csvSource"><label class="field">Nombre; Precio USD; Descripción<textarea name="rows" required rows="6" placeholder="Guía técnica;25;Documentación de taller"></textarea></label><output id="batchSummary"></output>`,async d=>{
 const seen=new Set(adminItems.map(p=>p.slug));
 const items=d.rows.split(/\r?\n/).filter(l=>l.trim()).map((l,i)=>{
 const [name,price='',description='',...rest]=l.split(l.includes('\t')?'\t':';').map(v=>v.trim());
 const slug=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 if(rest.length||!slug||seen.has(slug)||(!price&&d.kind!=='software')||(price&&(!/^\d+([.,]\d{1,2})?$/.test(price)||Number(price.replace(',','.'))<=0)))throw catalogErrorMsg('Fila '+(i+1)+'. Verifica el nombre, el precio y posibles duplicados.');
 seen.add(slug);return {slug,name,kind:d.kind,category_id:d.category||null,price:price?Number(price.replace(',','.')):null,description,currency:'USD',active:!!d.publish}
 });
 if(!items.length||items.length>200)throw catalogErrorMsg('Ingresa entre 1 y 200 productos.');
 if(!confirm('¿Crear '+items.length+ (d.publish?' productos publicados? ':' borradores? ')+items.filter(x=>x.price==null).length+' quedarán sin precio.'))throw catalogErrorMsg('Importación cancelada.');
 const r=await db.from('products').insert(items);if(r.error)throw r.error
 });
 const input=document.querySelector('#csvSource');
 input.onchange=async()=>{if(input.files[0])input.form.elements.rows.value=await input.files[0].text()}
}
async function catalogAssets(pid){
 if(!state.admin)return;
 const m=document.querySelector('#modal'),p=adminItems.find(x=>x.id===pid);
 m.innerHTML=`<h3>Archivos privados</h3><p>${esc(p.name)}</p><div id="assetList">Consultando archivos…</div><label class="field">Agregar archivos de hasta 1 GB cada uno<input type="file" multiple></label><progress style="width:100%" value="0" max="100"></progress><p role="status"></p><div class="row"><button class="btn">Subir archivos</button><button class="tab" onclick="this.closest('dialog').close()">Cerrar</button></div>`;
 m.showModal();
 const list=m.querySelector('#assetList'),info=m.querySelector('[role=status]'),input=m.querySelector('input'),bar=m.querySelector('progress'),btn=m.querySelector('.btn');
 async function refresh(args={}){
 const r=await db.rpc('catalog_files',{pid,...args});if(r.error)throw r.error;
 list.innerHTML=r.data.map(a=>`<div style="overflow-wrap:anywhere;margin-bottom:12px"><b>${esc(a.title)}</b> · ${(a.size_bytes/1048576).toFixed(2)} MB <button class="tab" data-detach="${a.asset}">Desvincular</button></div>`).join('')||'<p>Sin archivos asociados.</p>'
 }
 list.onclick=async e=>{
 if(btn.disabled||!e.target.dataset.detach||!confirm('¿Desvincular este archivo? Se conservará la copia privada.'))return;
 try{await refresh({detach:e.target.dataset.detach})}catch{info.textContent='No se pudo desvincular el archivo.'}
 };
 try{await refresh()}catch{list.textContent='No se pudieron consultar los archivos.'}
 m.oncancel=e=>{if(btn.disabled)e.preventDefault()};m.addEventListener('close',()=>m.oncancel=null,{once:true});
 btn.onclick=async()=>{
 const files=[...input.files];if(!files.length)return info.textContent='Selecciona uno o más archivos.';
 btn.disabled=input.disabled=btn.nextElementSibling.disabled=true;
 let n=0;
 try{
 for(const file of files){
 if(!file.size||file.size>1073741824||file.name.length>200)throw catalogErrorMsg('Revisa el tamaño o nombre del archivo.');
 async function call(action,args={}){
 const token=(await db.auth.getSession()).data.session?.access_token;
 if(!token)throw Error('Ingresa de nuevo a tu cuenta.');
 const r=await fetch('/api/catalog-files',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({pid,action,...args})});
 if(!r.ok){const e=Error('No se pudo procesar el archivo (HTTP '+r.status+').');e.status=r.status;throw e}return r.json()
 }
 info.textContent='Subiendo '+file.name+' · '+(n+1)+' de '+files.length;
 bar.value=0;
 const result=await directR2Transfer(call,file,percent=>bar.value=percent);
 await refresh({path:result.path,bytes:result.bytes,filename:file.name});n++
 }
 info.textContent='Archivos vinculados correctamente · '+n
 }catch(err){info.textContent=(err.catalog||err.message||'La carga se interrumpió.')+' Archivos vinculados en este lote · '+n}
 finally{input.value='';btn.disabled=input.disabled=btn.nextElementSibling.disabled=false}
 }
}

function academyStart(){
 if(!state.admin)return;
 openAdminDialog('Crear curso',adminField('name','Nombre del curso','','text',true)+adminField('teacher','Instructor')+adminField('usd','Precio en USD','','number',true,'min="0.01" step="0.01"')+adminArea('summary','Descripción','')+`
 <label class="field">Temario por módulos<textarea required name="outline" rows="7" placeholder="# Diagnóstico inicial&#10;Uso del escáner&#10;Lectura de códigos&#10;# Práctica&#10;Caso de taller"></textarea></label>
 <p>Inicia cada módulo con # y escribe una clase por línea.</p><div data-outline></div>
 <p>Al guardar, la ficha del curso se publicará en la Academia. Las clases quedarán en borrador para que puedas agregar el contenido antes de habilitarlas.</p>`,async d=>{
 const outline=read(d.outline);
 const slug=d.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 if(!slug||!outline||outline.some(m=>!m.lessons.length)||outline.length>50)throw catalogErrorMsg('Revisa el nombre y el temario. Incluye al menos una clase por módulo y hasta 50 módulos.');
 const r=await db.rpc('academy_start',{title_in:d.name.trim(),slug_in:slug,teacher:d.teacher.trim(),summary_in:d.summary,usd:Number(d.usd),outline});
 if(r.error)throw r.error;
 courseFocus=r.data
 });
 function read(value){
 const groups=[];
 for(const line of value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean)){
 if(line.startsWith('#')){
 const title=line.replace(/^#+/,'').trim();if(!title)return null;
 groups.push({title,lessons:[]})
 }else if(groups.length)groups.at(-1).lessons.push(line);else return null
 }
 return groups.length?groups:null
 }
 const f=document.querySelector('#modal form');
 f.elements.outline.oninput=e=>{
 const groups=read(e.target.value);
 f.querySelector('[data-outline]').textContent=groups?'Módulos · '+groups.length+'   |   Clases · '+groups.reduce((n,m)=>n+m.lessons.length,0):'Empieza con # y el nombre del módulo.'
 }
}
function academyDialog(title){
 const m=document.querySelector('#modal');
 m.innerHTML=`<button class="tab" style="float:right" onclick="this.closest('dialog').close()">Cerrar</button><h3>${title}</h3><p style="overflow-wrap:anywhere">${esc(courseName(courseFocus))}</p><div data-body style="overflow-wrap:anywhere"></div>`;
 m.showModal();return m.querySelector('[data-body]')
}
async function academyReport(){
 if(!state.admin)return;
 const body=academyDialog('Progreso de alumnos');body.textContent='Consultando inscripciones…';
 const r=await db.rpc('academy_report',{cid:courseFocus});
 if(!body.isConnected)return;
 if(r.error||!r.data.length){body.textContent=r.error?'No se pudo consultar el progreso.':'Este curso aún no tiene alumnos activos.';return}
 body.innerHTML='<p>Se cuentan las clases publicadas que cada alumno marcó como estudiadas.</p>'+r.data.map(x=>{
 const pct=x.total?Math.round(x.finished*100/x.total):0;
 return `<article style="padding:16px 0;border-top:1px solid #ccd6df"><b>${esc(profileName(x.student))}</b><p>${x.total?x.finished+' de '+x.total+' clases · '+pct+' %':'Sin clases publicadas'}</p><progress style="width:100%;accent-color:#eb641c" max="100" value="${pct}"></progress><small>${x.last_change?'Último avance · '+new Date(x.last_change).toLocaleDateString('es-VE'):'Sin avance registrado'}</small></article>`
 }).join('')
}
function academyPreview(){
 if(!state.admin)return;
 const body=academyDialog('Vista previa del curso');
 const modules=adminData.modules.filter(m=>m.course_id===courseFocus).sort((a,b)=>a.position-b.position);
 const lessons=modules.flatMap(m=>adminData.lessons.filter(l=>l.module_id===m.id).sort((a,b)=>a.position-b.position).map(l=>({...l,group:m.title})));
 if(!lessons.length){body.textContent='Agrega una lección para ver su contenido.';return}
 body.innerHTML=`<label class="field">Lección<select style="width:100%;min-width:0">${lessons.map(l=>'<option>'+esc(l.group+' · '+l.title)+'</option>').join('')}</select></label><div data-preview></div>`;
 const select=body.querySelector('select'),view=body.querySelector('[data-preview]');
 select.onchange=()=>{
 const l=lessons[select.selectedIndex];
 view.innerHTML=adminStatus(l.published,'Publicada','Borrador')+'<h3>'+esc(l.title)+'</h3><p style="white-space:pre-wrap">'+esc(l.description||'Sin descripción')+'</p><div data-media></div>';
 lessonMedia(view.querySelector('[data-media]'),l.id)
 };select.onchange()
}

function intakePanel(){
 return `<details class="card" style="margin-top:24px;padding:20px;min-width:0" ontoggle="if(this.open)loadIntake(this)">
 <summary style="cursor:pointer"><strong>Referencias de Drive · Pendientes de validación</strong></summary>
 <p>Los códigos provienen de nombres de carpetas. Verifica el archivo, la ECU y el servicio antes de publicar. Una coincidencia en stock no confirma que los archivos sean idénticos.</p>
 <div data-intake>Consultando referencias…</div></details>`;
}
async function loadIntake(panel){
 const box=panel.querySelector('[data-intake]');
 if(!state.admin||box.dataset.loaded)return;
 try{
 const {data,error}=await db.from('calibration_intake').select('reference,brand,model,source,existing').order('reference');
 if(error)throw error;
 if(!panel.isConnected||!state.admin)return;
 box.innerHTML='<div style="display:flex;flex-wrap:wrap;gap:12px"><label class="field">Marca<select><option value="">Todas</option></select></label><label class="field">Modelo<select></select></label><label class="field">Referencia<input type="search" placeholder="Ej. FAJ32"></label></div><p aria-live="polite"></p><div style="overflow:auto"></div>';
 const [brand,model]=box.querySelectorAll('select'),search=box.querySelector('input');
 const options=(rows,key)=>[...new Set(rows.map(r=>r[key]||'Por identificar'))].sort().map(v=>'<option>'+esc(v)+'</option>').join('');
 brand.innerHTML+=options(data,'brand');
 function show(reset){
  let rows=data.filter(r=>!brand.value||(r.brand||'Por identificar')===brand.value);
  if(reset)model.innerHTML='<option value="">Todos</option>'+options(rows,'model');
  rows=rows.filter(r=>(!model.value||(r.model||'Por identificar')===model.value)&&r.reference.replace('-','').includes(search.value.trim().toUpperCase().replace('-','')));
  box.querySelector('p').textContent=rows.length+' de '+data.length+' referencias';
  box.lastElementChild.innerHTML=adminTable(['Código','Marca','Modelo sugerido','En stock','Fuente'],rows.map(r=>[esc(r.reference),esc(r.brand||'—'),esc(r.model||'Por identificar'),esc(r.existing?(r.existing!==r.model?'Revisar · ':'')+r.existing:'Sin coincidencia'),r.source?.startsWith('https://')?'<a target="_blank" rel="noopener noreferrer" href="'+esc(r.source)+'">Consultar</a>':r.existing?'Catálogo interno':'Pendiente']),'Sin coincidencias.');
 }
 brand.onchange=()=>show(true);model.onchange=search.oninput=()=>show(false);show(true);box.dataset.loaded='1';
 }catch{box.textContent='No se pudo cargar la lista. Cierra y abre esta sección para reintentar.'}
}

window.efaReview=async function(button){
 const box=button.parentElement.nextElementSibling;
 if(!state.admin||!user)return;
 const owner=user.id;
 button.disabled=true;box.textContent='Revisando el catálogo…';
 try{
 const {data,error}=await db.rpc('efa_catalog_check');
 if(error||!data?.length)throw Error();
 if(!box.isConnected||user?.id!==owner||!state.admin)return;
 const index=new Map(data.map(r=>[r.pid,r]));
 const rows=matchesAdmin(adminItems,['name','slug','cat','kind']).filter(p=>p.kind!=='physical').map(p=>{
 const r=index.get(p.id),issues=[];
 if(!p.active)issues.push('Sin publicar');
 if(!(p.price>0)||p.currency!=='USD')issues.push('Falta precio en USD');
 if(!r)issues.push('Actualiza el catálogo');
 else if(p.kind==='course'){if(!r.classes)issues.push('Sin clases publicadas')}
 else if(!r.files)issues.push('Sin archivo apto vinculado');
 return [esc(p.name),issues.join(' · ')||'Datos básicos completos',adminEdit('product',p.id)];
 });
 box.innerHTML='<h3>Control de entregas digitales</h3><p>Revisa los datos del catálogo. Antes de vender, prueba la descarga o la reproducción y confirma el cobro.</p>'+adminTable(['Producto','Revisión','Acción'],rows,'No hay productos digitales en esta búsqueda.');
 }catch{box.textContent='No pudimos revisar las entregas. Inténtalo de nuevo.'}
 finally{button.disabled=false}
};


function academyImportKey(name){
 return name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,' ');
}
function academyImportTitle(name){return name.replace(/\.mp4$/i,'').trim()}
function academyLocalDuration(file){
 return new Promise(resolve=>{
  const video=document.createElement('video'),url=URL.createObjectURL(file);
  let timer; const finish=duration=>{clearTimeout(timer);video.onloadedmetadata=video.onerror=null;video.removeAttribute('src');video.load();URL.revokeObjectURL(url);resolve(duration)};
  video.preload='metadata';video.onloadedmetadata=()=>finish(Number.isFinite(video.duration)&&video.duration>0?Math.round(video.duration):null);
  video.onerror=()=>finish(null);timer=setTimeout(()=>finish(null),8000);video.src=url;
 });
}
function importAcademyVideos(moduleId){
 if(!state.admin||!adminData.modules.some(m=>m.id===moduleId&&m.course_id===courseFocus))return;
 const owner=user?.id,m=document.querySelector('#modal'),module=adminData.modules.find(x=>x.id===moduleId);
 m.innerHTML='<h3>Importar videos al módulo</h3><p class="muted">'+esc(module.title)+'</p><p>Selecciona los MP4 del módulo. Se crearán las lecciones en orden alfanumérico, como borradores. Los videos ya cargados no se reemplazarán.</p><form style="grid-template-columns:minmax(0,1fr)"><label class="field">Videos MP4<input name="files" type="file" accept="video/mp4,.mp4" multiple required></label><p data-batch-summary></p><ol data-batch-list style="max-height:220px;overflow:auto;overflow-wrap:anywhere;padding-left:24px"></ol><progress max="100" value="0" style="width:100%;accent-color:#ff7926"></progress><p role="status" style="overflow-wrap:anywhere" aria-live="polite"></p><div class="row"><button class="btn" type="submit">Iniciar importación</button><button class="tab" type="button" data-batch-stop hidden>Detener después del video actual</button><button class="tab" type="button" data-batch-close>Cerrar</button></div></form>';
 const form=m.querySelector('form'),input=form.elements.files,summary=form.querySelector('[data-batch-summary]'),list=form.querySelector('[data-batch-list]'),status=form.querySelector('[role=status]'),bar=form.querySelector('progress'),start=form.querySelector('[type=submit]'),stop=form.querySelector('[data-batch-stop]'),close=form.querySelector('[data-batch-close]');
 let running=false,stopping=false,changed=false;
 const selected=()=>[...input.files].sort((a,b)=>a.name.localeCompare(b.name,'es',{numeric:true,sensitivity:'base'}));
 function line(text){const li=document.createElement('li');li.textContent=text;list.append(li);return li}
 input.onchange=()=>{const files=selected();list.replaceChildren();summary.textContent=files.length+' video(s) · '+(files.reduce((n,f)=>n+f.size,0)/1048576).toFixed(1)+' MB';files.forEach(f=>line(f.name));status.textContent='';bar.value=0};
 const guard=e=>{if(running)e.preventDefault()};
 m.addEventListener('cancel',guard);m.addEventListener('close',()=>{m.removeEventListener('cancel',guard);if(changed)loadAdmin(true)},{once:true});
 close.onclick=()=>{if(!running)m.close()};
 stop.onclick=()=>{stopping=true;stop.disabled=true;stop.textContent='Deteniendo al finalizar el video…'};
 form.onsubmit=async e=>{
  e.preventDefault();if(running||!state.admin||user?.id!==owner)return;
  const files=selected();
  if(!files.length)return;
  if(files.some(f=>!f.size||f.size>5368709120||f.name.length>160||!/\.mp4$/i.test(f.name))){status.textContent='Solo videos MP4 de hasta 5 GB y nombres de hasta 160 caracteres.';return}
  if(new Set(files.map(f=>academyImportKey(f.name))).size!==files.length){status.textContent='Hay nombres duplicados. Selecciona archivos con nombres únicos.';return}
  running=true;stopping=false;start.disabled=input.disabled=close.disabled=true;stop.hidden=false;stop.disabled=false;stop.textContent='Detener después del video actual';list.replaceChildren();
  let done=0,skipped=0,failed=0,processed=0;
  try{
   const {data:lessons,error}=await db.from('lessons').select('id,title,position,published').eq('module_id',moduleId).order('position');
   if(error)throw error;
   const existing=[];
   for(let i=0;i<lessons.length;i+=100){
    const {data:media,error:mediaError}=await db.from('efa_lesson_files').select('id,lesson_id,label').eq('kind','video').in('lesson_id',lessons.slice(i,i+100).map(l=>l.id));
    if(mediaError)throw mediaError;existing.push(...media);
   }
   let pos=Math.max(0,...lessons.map(l=>l.position));
   for(const file of files){
    if(stopping||!state.admin||user?.id!==owner)break;
    const item=line(file.name+' · En espera'),index=processed+1;
    try{
     if(existing.some(f=>academyImportKey(f.label)===academyImportKey(file.name))){skipped++;item.textContent=file.name+' · Ya cargado';continue}
     if(await file.slice(4,8).text()!=='ftyp')throw Error('El archivo no tiene un formato MP4 reconocido.');
     const title=academyImportTitle(file.name);
     let lesson=lessons.find(l=>academyImportKey(l.title)===academyImportKey(title));
     if(lesson&&(lesson.published||existing.some(f=>f.lesson_id===lesson.id)))throw Error('Existe una lección con ese título. Revisa el contenido antes de reemplazarlo.');
     if(!lesson){
      const duration=await academyLocalDuration(file);
      const {data,error}=await db.from('lessons').insert({module_id:moduleId,title,position:++pos,description:'',duration_seconds:duration,published:false}).select('id,title,position,published').single();
      if(error)throw error;lesson=data;lessons.push(lesson);changed=true;
     }
     await uploadLesson(lesson.id,file,'video',percent=>{item.textContent=file.name+' · '+percent+' %';bar.value=(processed+percent/100)*100/files.length;status.textContent='Video '+index+' de '+files.length+' · '+percent+' %'});
     existing.push({lesson_id:lesson.id,label:file.name});done++;changed=true;item.textContent=file.name+' · Cargado';
    }catch(err){failed++;item.textContent=file.name+' · Error: '+(err.message||'No se pudo completar la carga.')+' (puedes reintentar el lote).'}
    finally{processed++;bar.value=processed*100/files.length}
   }
   status.textContent=(stopping?'Importación detenida. ':'Importación terminada. ')+done+' cargados, '+skipped+' ya existentes, '+failed+' con error, '+(files.length-processed)+' pendientes.';
  }catch(err){status.textContent='No se pudo preparar la importación: '+(err.message||'revisa la conexión.')}
  finally{running=false;start.disabled=input.disabled=close.disabled=false;stop.hidden=true}
 };
 m.showModal();
}
