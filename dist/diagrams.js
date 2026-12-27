(()=>{
 const previousAuth=authForm,previousAuthenticate=authenticate;
 const regFields=(p={})=>`<div class="diagram-reg-grid"><label class="field">País<input required maxlength="80" minlength="2" name="country" autocomplete="country-name" value="${esc(p.country||'')}"></label><label class="field">Localidad<input required maxlength="80" minlength="2" name="city" autocomplete="address-level2" value="${esc(p.city||'')}"></label></div><label class="field">Número de teléfono (con código de país)<input type="tel" name="phone" required maxlength="24" autocomplete="tel" placeholder="+58 412 1234567" value="${esc(p.phone||'')}"></label><label class="field">¿Eres dueño de un taller?<select name="workshop_owner" required><option value="">Selecciona una opción</option><option value="yes" ${p.workshop_owner===true?'selected':''}>Sí</option><option value="no" ${p.workshop_owner===false?'selected':''}>No</option></select></label>`;
 const profileFields=d=>({full_name:String(d.name||d.full_name||'').trim(),country:String(d.country||'').trim(),city:String(d.city||'').trim(),phone:String(d.phone||'').replace(/[ ()-]/g,''),workshop_owner:d.workshop_owner==='yes'});
 const valid=(p,d)=>p.full_name.length>=2&&p.full_name.length<=100&&p.country.length>=2&&p.country.length<=80&&p.city.length>=2&&p.city.length<=80&&/^\+[1-9]\d{6,14}$/.test(p.phone)&&['yes','no'].includes(d.workshop_owner);
 const complete=p=>p&&p.full_name?.trim().length>=2&&p.country?.trim().length>=2&&p.city?.trim().length>=2&&/^\+[1-9]\d{6,14}$/.test(p.phone||'')&&typeof p.workshop_owner==='boolean';
 let returnToDiagrams=false;
 authForm=function(){
  let html=previousAuth();
  if(authMode!=='signup')return html;
  return html.replace(/(<label[^>]*>\s*Nombre completo[\s\S]*?<\/label>)/, '$1'+regFields()).replace('<button class="btn">Registrarme','<p class="muted">Tus datos se guardan en tu perfil. Consulta nuestra <a href="#privacidad" target="_blank" rel="noopener">política de privacidad</a>.</p><button class="btn">Registrarme');
 };
 authenticate=async function(e){
  if(authMode!=='signup'){await previousAuthenticate(e);if(user&&returnToDiagrams){returnToDiagrams=false;location.hash='diagramas'}return}
  e.preventDefault();const f=e.target,b=f.querySelector('button'),d=Object.fromEntries(new FormData(f)),p=profileFields(d);
  if(!valid(p,d)){toast('Completa todos los datos y utiliza el prefijo internacional del teléfono.');return}
  b.disabled=true;
  try{
   const result=await db.auth.signUp({email:d.email.trim(),password:d.password,options:{data:p,emailRedirectTo:location.origin}});
   if(result.error)throw result.error;
   window.ecuAnalytics?.track('registration_submitted');
   if(!result.data.session){authMode='login';authError='Revisa tu correo para confirmar la cuenta.';render()}
   else{await syncUser(result.data.session);location.hash=returnToDiagrams?'diagramas':'cuenta'}
  }catch(err){authError=errorVe(err);render()}finally{b.disabled=false}
 };
 // Local, versioned brand thumbnails (car-logos-dataset v2.8.0; trademarks used for identification).
 const brandSlugs={"Acura":"acura","Alfa Romeo":"alfa-romeo","Audi":"audi","BMW":"bmw","Buick":"buick","Cadillac":"cadillac","Chevrolet":"chevrolet","Chrysler":"chrysler","Dodge":"dodge","Fiat":"fiat","Ford":"ford","Genesis":"genesis","GMC":"gmc","Honda":"honda","Hyundai":"hyundai","Jaguar":"jaguar","Jeep":"jeep","Kia":"kia","LandRover":"land-rover","Lincoln":"lincoln","Mazda":"mazda","Mercedes":"mercedes-benz","Mini":"mini","Mitsubishi":"mitsubishi","Porsche":"porsche","Ram":"ram","Scion":"scion","Smart":"smart","Subaru":"subaru","Toyota":"toyota","Volvo":"volvo","Lexus":"lexus","Nissan":"nissan","Volkswagen":"volkswagen","Infiniti":"infiniti","Hummer":"hummer","Suzuki":"suzuki","Saturn":"saturn","Pontiac":"pontiac","Isuzu":"isuzu"};
 const logos=Object.fromEntries(Object.entries(brandSlugs).map(([name,slug])=>[name,'/assets/diagram-brands/'+slug+'.png']));
 const normalizeBrand=name=>name.toLowerCase().replace(/[^a-z0-9]/g,'');
 const getBrandLogo=name=>logos[name]||Object.entries(logos).find(([key])=>normalizeBrand(key)===normalizeBrand(name))?.[1];
 let choice={brand:'',model:'',id:'',query:''},ticket=0,catalogTicket=0,lastOwner=null,catalogCache=new Map();
 const intro=()=>'<div class="diagram-intro"><div class="eyebrow">Biblioteca técnica</div><h1>Diagramas eléctricos</h1><p>Consulta diagramas automotrices por marca, modelo, año y sistema. Acceso gratuito con tu cuenta ECU Fuel Academy.</p></div>';
 window.diagramPage=()=>{
  const locked=!user?'<div class="diagram-locked"><h2>Acceso gratuito para usuarios registrados</h2><p>Crea tu cuenta o inicia sesión para consultar la biblioteca.</p><div class="row"><button class="btn" data-diagram-auth="signup">Crear cuenta gratis</button><button class="btn secondary" data-diagram-auth="login">Iniciar sesión</button></div></div>':authBusy?'<p>Cargando tu cuenta…</p>':!state.admin&&!complete(state.profile)?'<form class="formbox" data-diagram-profile><h3>Completa tu perfil para acceder</h3><label class="field">Nombre completo<input name="full_name" required minlength="2" maxlength="100" value="'+esc(state.profile?.full_name||'')+'"></label>'+regFields(state.profile||{})+'<p class="muted">Correo: '+esc(user.email||'')+'</p><button class="btn">Guardar y acceder</button><output role="status"></output></form>':'<div data-diagram-catalog aria-live="polite">Cargando biblioteca…</div>';
  return section('<div class="diagram-wrap">'+intro()+locked+'</div>');
 };
 async function api(action,data={}){
  const {data:{session}}=await db.auth.getSession();if(!session)throw Error('Inicia sesión');
  const r=await fetch('/api/diagrams',{method:'POST',headers:{Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'},body:JSON.stringify({action,...data})});
  if(!r.ok)throw Error('Operación no disponible ('+r.status+')');return r.json();
 }
 const modelKey=r=>r.model+(r.model_year?' · '+r.model_year:'');
 async function catalogData(key,request){
  const cache=catalogCache,entry=cache.get(key);
  if(entry&&(entry.pending||Date.now()-entry.at<30000))return entry.promise;
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),18000);
  const next={pending:true,at:Date.now()};
  next.promise=(async()=>{try{const r=await request(controller.signal);if(r.error)throw r.error;next.at=Date.now();return r.data||[]}catch(e){if(cache.get(key)===next)cache.delete(key);throw e}finally{next.pending=false;clearTimeout(timer)}})();
  cache.set(key,next);return next.promise;
 }
 async function showCatalog(host){
  if(!host.isConnected||!user)return;
  const seq=++catalogTicket,owner=user.id;
  const active=()=>host.isConnected&&user?.id===owner&&seq===catalogTicket;
  const loading=label=>{if(active())host.innerHTML='<p role="status">'+label+'</p>'};
  try{
   if(!choice.brand){
    loading('Cargando marcas…');
    const brands=await catalogData('brands',signal=>db.rpc('diagram_catalog_brands').abortSignal(signal));
    if(!active())return;
    if(!brands.length){host.innerHTML='<div class="diagram-locked"><h3>No hay diagramas disponibles para tu cuenta</h3><p>Comprueba que tu perfil esté completo o inténtalo de nuevo.</p><button class="btn secondary" data-diagram-retry>Reintentar</button></div>';return}
    host.innerHTML='<h2>Selecciona una marca</h2><div class="diagram-brands">'+brands.map(r=>{const b=r.brand,logo=getBrandLogo(b);return '<button class="diagram-brand" data-diagram-brand="'+esc(b)+'">'+(logo?'<img src="'+esc(logo)+'" alt="" loading="lazy" decoding="async" onerror="this.style.visibility=\'hidden\'">':'<div class="diagram-brand-symbol" aria-hidden="true"></div>')+'<strong>'+esc(b)+'</strong><small>'+r.model_count+' modelos/años · '+r.document_count+' diagramas</small></button>'}).join('')+'</div>';return;
   }
   const brand=choice.brand;
   loading('Cargando modelos de '+esc(brand)+'…');
   const list=await catalogData(JSON.stringify(['models',brand]),signal=>db.rpc('diagram_catalog_models',{p_brand:brand}).abortSignal(signal));
   if(!active())return;
   if(!list.length){host.innerHTML='<button class="tab" data-diagram-brand="">← Todas las marcas</button><p>No hay modelos disponibles.</p>';return}
   const models=list.map(modelKey);
   if(!models.includes(choice.model))choice.model=models[0];
   const selected=list.find(r=>modelKey(r)===choice.model);
   const docs=await catalogData(JSON.stringify(['docs',brand,selected.model,selected.model_year]),signal=>{
    let q=db.from('diagram_files').select('id,brand,model,model_year,title').eq('published',true).eq('brand',brand).eq('model',selected.model);
    q=selected.model_year==null?q.is('model_year',null):q.eq('model_year',selected.model_year);
    return q.order('title').abortSignal(signal);
   });
   if(!active())return;
   if(!docs.length){host.innerHTML='<button class="tab" data-diagram-brand="">← Todas las marcas</button><p>No hay documentos disponibles para este modelo.</p><button class="tab" data-diagram-retry>Reintentar</button>';return}
   if(!docs.some(r=>r.id===choice.id))choice.id=docs[0].id;
   const current=docs.find(r=>r.id===choice.id);
  host.innerHTML='<div class="row" style="margin-bottom:16px"><button class="tab" data-diagram-brand="">← Todas las marcas</button><strong>'+esc(choice.brand)+'</strong></div><div class="diagram-layout"><aside class="diagram-sidebar"><h3>Modelos disponibles</h3><input type="search" data-diagram-search placeholder="Buscar modelo o año" aria-label="Buscar modelo o año" value="'+esc(choice.query)+'"><div class="diagram-model-list">'+models.map(m=>'<button class="diagram-model" data-diagram-model="'+esc(m)+'" aria-current="'+(m===choice.model)+'" '+(!m.toLowerCase().includes(choice.query.toLowerCase())?'hidden':'')+'>'+esc(m)+'</button>').join('')+'</div></aside><article class="diagram-reader"><div class="diagram-reader-head"><h2>'+esc(choice.model)+'</h2><div class="diagram-docs">'+docs.map(d=>'<button class="diagram-doc" data-diagram-id="'+d.id+'" aria-current="'+(d.id===choice.id)+'">'+esc(d.title)+'</button>').join('')+'</div></div><div class="diagram-viewer" data-diagram-viewer><div class="diagram-tools"><span>'+esc(current.title)+'</span><button data-diagram-reload>Recargar PDF</button><button data-diagram-full>⛶ Pantalla completa</button></div><div class="diagram-message" data-diagram-status>Abriendo diagrama…</div><iframe class="diagram-pdf" title="'+esc(current.title)+'" referrerpolicy="no-referrer" allowfullscreen hidden></iframe></div></article></div>';
   openPDF(host,current.id);
  }catch(e){if(active())host.innerHTML='<div class="diagram-locked"><h3>No pudimos cargar la biblioteca</h3><p>Comprueba tu conexión y vuelve a intentarlo.</p><button class="btn secondary" data-diagram-retry>Reintentar</button> <button class="tab" data-diagram-brand="">Todas las marcas</button></div>'}
 }
 async function openPDF(host,id){
  const seq=++ticket,viewer=host.querySelector('[data-diagram-viewer]'),frame=viewer.querySelector('iframe'),status=viewer.querySelector('[data-diagram-status]');
  frame.hidden=true;frame.removeAttribute('src');status.hidden=false;status.textContent='Abriendo diagrama…';
  try{
   const {url}=await api('link',{id});const u=new URL(url);
   if(seq!==ticket||!viewer.isConnected||choice.id!==id||!user)return;
   if(u.protocol!=='https:'||!u.hostname.endsWith('.r2.cloudflarestorage.com'))throw Error();
   frame.src=u.href+'#toolbar=1&navpanes=0&view=FitH';frame.hidden=false;status.hidden=true;
  }catch{if(seq===ticket&&viewer.isConnected)status.textContent='No pudimos abrir el diagrama. Pulsa Recargar PDF.'}
 }
 function loadCatalog(host){showCatalog(host)}
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-diagram-auth],[data-diagram-brand],[data-diagram-model],[data-diagram-id],[data-diagram-full],[data-diagram-reload],[data-diagram-retry]');if(!b)return;
  if(b.hasAttribute('data-diagram-auth')){returnToDiagrams=true;authMode=b.dataset.diagramAuth;authError='';location.hash='cuenta';return}
  const host=app.querySelector('[data-diagram-catalog]');if(!host)return;
  if(b.hasAttribute('data-diagram-retry')){catalogCache.clear();showCatalog(host)}
  else if(b.hasAttribute('data-diagram-brand')){choice={brand:b.dataset.diagramBrand,model:'',id:'',query:''};showCatalog(host)}
  else if(b.hasAttribute('data-diagram-model')){choice.model=b.dataset.diagramModel;choice.id='';showCatalog(host)}
  else if(b.hasAttribute('data-diagram-id')){choice.id=b.dataset.diagramId;showCatalog(host)}
  else if(b.hasAttribute('data-diagram-reload'))openPDF(host,choice.id);
  else if(b.hasAttribute('data-diagram-full')){
   const viewer=b.closest('[data-diagram-viewer]');
   if(document.fullscreenElement){document.exitFullscreen();return}
   if(viewer.classList.contains('diagram-expanded')){viewer.classList.remove('diagram-expanded');b.textContent='⛶ Pantalla completa';return}
   const fallback=()=>{viewer.classList.add('diagram-expanded');b.textContent='Salir de pantalla completa'};
   if(viewer.requestFullscreen)viewer.requestFullscreen().catch(fallback);else fallback();
  }
 });
 document.addEventListener('input',e=>{if(!e.target.matches('[data-diagram-search]'))return;choice.query=e.target.value;app.querySelectorAll('[data-diagram-model]').forEach(b=>b.hidden=!b.dataset.diagramModel.toLowerCase().includes(choice.query.toLowerCase()))});
 document.addEventListener('submit',async e=>{
  const f=e.target;if(!f.matches('[data-diagram-profile]'))return;e.preventDefault();const d=Object.fromEntries(new FormData(f)),p=profileFields(d),o=f.querySelector('output'),b=f.querySelector('button');
  if(!valid(p,d)){o.textContent='Completa todos los datos y revisa el teléfono.';return}
  b.disabled=true;
  try{const {error}=await db.from('profiles').update(p).eq('id',user.id).select('id').single();if(error)throw error;Object.assign(state.profile,p,{name:p.full_name});render()}catch{o.textContent='No se pudo guardar tu perfil.'}finally{b.disabled=false}
 });
 // Admin imports verified PDFs directly into R2, never through the Vercel payload.
 function parseFile(file,defaults){
  const source=file.webkitRelativePath||file.name;
  let parts=source.split('/').filter(Boolean);
  if(parts.length===1&&source.includes('__'))parts=source.split('__');
  if(parts.length>=4){
   const brand=parts[parts.length-4],yearMatch=parts[parts.length-3].match(/\b(19\d{2}|20\d{2}|2100)\b/);
   const year=yearMatch?Number(yearMatch[0]):null;
   let model=parts[parts.length-2].replace(/^\d{4}\s+/,'').trim();
   if(model.toLowerCase().startsWith(brand.toLowerCase()+' '))model=model.slice(brand.length+1);
   const title=parts.at(-1).replace(/\.pdf$/i,'');
   return {brand,model,model_year:year,title,bytes:file.size,source_path:[brand,year||'',model,title+'.pdf'].join('/')};
  }
  const brand=defaults.brand.trim(),model=defaults.model.trim(),year=defaults.year?Number(defaults.year):null,title=file.name.replace(/\.pdf$/i,'');
  return {brand,model,model_year:year,title,bytes:file.size,source_path:[brand,year||'',model,file.name].join('/')};
 }
 function adminPanel(){return '<div class="diagram-admin"><h3>Biblioteca de diagramas</h3><p class="muted">Importa PDFs descomprimidos. La carpeta debe conservar Marca / Año / Modelo / PDF. La carga es directa a R2.</p><form class="formbox diagram-admin-form"><div class="formgrid"><label class="field">Marca (para PDFs sueltos)<input name="brand" maxlength="80"></label><label class="field">Modelo<input name="model" maxlength="120"></label><label class="field">Año<input name="year" type="number" min="1900" max="2100"></label></div><label class="field">Seleccionar PDFs<input name="files" type="file" multiple accept=".pdf,application/pdf"></label><label class="field">O seleccionar carpeta completa<input name="folder" type="file" webkitdirectory multiple></label><button class="btn">Importar diagramas</button><button type="button" class="tab" data-diagram-stop disabled>Detener después del lote actual</button><output class="diagram-load-log" role="status"></output></form><div data-diagram-admin-list>Cargando…</div></div>'}
 async function listAdmin(host){
  const target=host.querySelector('[data-diagram-admin-list]');if(!target)return;
  let r=await db.from('diagram_files').select('*',{count:'exact'}).order('created_at',{ascending:false}).limit(100);
  if(!target.isConnected)return;if(r.error){target.textContent='Error al consultar.';return}
  target.innerHTML='<h3>'+r.count+' diagramas registrados</h3><div class="tablebox diagram-admin-table"><table><thead><tr><th>Marca</th><th>Modelo</th><th>Diagrama</th><th>Estado</th></tr></thead><tbody>'+r.data.map(x=>'<tr><td>'+esc(x.brand)+'</td><td>'+esc(modelKey(x))+'</td><td>'+esc(x.title)+'</td><td><button class="tab" data-diagram-toggle="'+x.id+'" data-next="'+!x.published+'">'+(x.published?'Ocultar':'Publicar')+'</button></td></tr>').join('')+'</tbody></table></div>';
 }
 function mountAdmin(host){
  if(host.dataset.ready)return;host.dataset.ready='true';listAdmin(host);
  host.onclick=async e=>{const b=e.target.closest('[data-diagram-toggle]');if(!b)return;b.disabled=true;const {error}=await db.from('diagram_files').update({published:b.dataset.next==='true'}).eq('id',b.dataset.diagramToggle);if(error)toast('No se pudo cambiar el estado.');else listAdmin(host)};
  host.querySelector('form').onsubmit=async e=>{
   e.preventDefault();const f=e.target,btn=f.querySelector('button'),out=f.querySelector('output'),defaults=Object.fromEntries(new FormData(f));
   const files=[...f.elements.files.files,...f.elements.folder.files].filter(x=>/\.pdf$/i.test(x.name));
   if(!files.length){out.textContent='Selecciona al menos un PDF.';return}
   btn.disabled=true;let ok=0,skip=0,fail=0,stopping=false,failedBatches=0;const issues=[];const stop=f.querySelector('[data-diagram-stop]');stop.disabled=false;stop.onclick=()=>{stopping=true;stop.disabled=true};
   const problem=(file,error)=>{fail++;if(issues.length<60)issues.push(file.name+' — '+error.message)};
   const report=()=>{out.textContent=`${ok+skip+fail} de ${files.length} procesados · ${ok} cargados · ${skip} existentes · ${fail} con error`+(issues.length?'\nÚltimo error: '+issues.at(-1):'')};
   const retry=async(fn)=>{let err;for(let n=0;n<3;n++){try{return await fn()}catch(e){err=e;if(/\(400\)|\(401\)|\(403\)/.test(e.message))break;if(n<2)await new Promise(r=>setTimeout(r,1000*(n+1)))}}throw err};
   async function uploadOne(entry,start){
    if(start.exists){skip++;report();return null}
    const u=new URL(start.url);if(u.protocol!=='https:'||!u.hostname.endsWith('.r2.cloudflarestorage.com'))throw Error('Destino inválido');
    await retry(async()=>{const upload=await fetch(u.href,{method:'PUT',headers:{'Content-Type':'application/pdf'},body:entry.file,credentials:'omit',referrerPolicy:'no-referrer'});if(!upload.ok)throw Error('R2 rechazó la transferencia ('+upload.status+')')});
    return {...entry.row,id:start.id};
   }
   for(let i=0;i<files.length&&!stopping;i+=10){
    const before=ok+skip,entries=[];
    for(const file of files.slice(i,i+10)){
     try{const row=parseFile(file,defaults);if(!row.brand||!row.model||file.size<5||file.size>104857600||await file.slice(0,5).text()!=='%PDF-')throw Error('Datos o formato incorrectos');entries.push({file,row})}catch(error){problem(file,error)}
    }
    if(!entries.length){report();continue}
    try{
     const {results:starts}=await retry(()=>api('batch-start',{rows:entries.map(e=>e.row)}));
     const uploaded=[];
     for(let j=0;j<entries.length;j+=4){
      await Promise.all(entries.slice(j,j+4).map(async(entry,k)=>{
       try{const row=await uploadOne(entry,starts[j+k]);if(row)uploaded.push({row,file:entry.file})}catch(error){problem(entry.file,error)}
      }));
     }
     if(uploaded.length){
      let pending=uploaded;
      try{
       for(let attempt=0;attempt<2&&pending.length;attempt++){
        const {results:finished}=await retry(()=>api('batch-finish',{rows:pending.map(e=>e.row)}));const next=[];
        finished.forEach((r,j)=>{if(r.id)ok++;else if(r.exists)skip++;else if(attempt===0)next.push(pending[j]);else problem(pending[j].file,Error(r.error||'No registrado'))});
        pending=next;if(pending.length)await new Promise(r=>setTimeout(r,1200));
       }
      }catch(error){for(const e of pending)problem(e.file,error)}
     }
    }catch(error){for(const e of entries)problem(e.file,error)}
    report();failedBatches=ok+skip===before?failedBatches+1:0;if(failedBatches>=3)stopping=true;
   }
   out.textContent=`${stopping?'Importación detenida':'Importación finalizada'}. ${ok} cargados, ${skip} existentes, ${fail} con error, ${files.length-ok-skip-fail} pendientes.\n`+issues.join('\n');btn.disabled=false;stop.disabled=true;listAdmin(host)
  };
 }
 const oldSection=adminSection;
 adminSection=function(){
  if(adminTab==='diagramas')return adminPanel();
  if(adminTab==='clientes')return adminTable(['Nombre','País','Localidad','Teléfono','Correo','Dueño de taller','Registro'],matchesAdmin(adminData.profiles,['full_name','phone','country','city','contact_email','id']).map(p=>[esc(p.full_name||'Sin nombre'),esc(p.country||'—'),esc(p.city||'—'),esc(p.phone||'—'),esc(p.contact_email||'—'),p.workshop_owner===true?'Sí':p.workshop_owner===false?'No':'—',esc(new Date(p.created_at).toLocaleDateString('es-VE'))]),'Todavía no hay clientes registrados.');
  return oldSection();
 };
 adminTabs.splice(adminTabs.findIndex(x=>x[0]==='cursos'),0,['diagramas','Diagramas']);
 const prevRender=render;
 render=function(...args){
  if(user?.id!==lastOwner){lastOwner=user?.id;catalogCache=new Map();catalogTicket++;choice={brand:'',model:'',id:'',query:''};ticket++}
  prevRender(...args);
  const catalog=app.querySelector('[data-diagram-catalog]');if(catalog)loadCatalog(catalog);
  const adminHost=app.querySelector('.diagram-admin');if(adminHost&&state.admin)mountAdmin(adminHost);
 };
 render();
})();
