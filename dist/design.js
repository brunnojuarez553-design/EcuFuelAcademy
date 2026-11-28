const serviceAreas=[
  {route:'tienda',icon:'tool',title:'Equipamiento profesional',description:'Equipos de diagnóstico, herramientas de programación y software automotriz.',action:'Explorar tienda'},
  {route:'calibraciones',icon:'chip',title:'Centro de calibraciones',description:'Archivos originales, calibraciones y solicitudes técnicas con seguimiento.',action:'Ver calibraciones'},
  {route:'academia',icon:'academy',title:'Academia online',description:'Formación especializada para desarrollar tus conocimientos en electrónica automotriz.',action:'Explorar cursos'},
];
const serviceCard=area=>`<article class="card"><div class="visual photo ${area.route}" role="img" aria-label="${area.title}"></div><div class="card-body"><span class="tag">${icon(area.icon)}</span><h3>${area.title}</h3><p>${area.description}</p><a class="textlink" href="#${area.route}">${area.action}</a></div></article>`;
function home(){
 const equipment=state.items.filter(p=>p.type==='tienda').slice(0,3);
 const courses=state.items.filter(p=>p.type==='academia').slice(0,3);
 return `<section class="hero"><div class="wrap"><div class="hero-copy"><div class="eyebrow">Electrónica automotriz · Formación técnica</div><h1>TECNOLOGÍA QUE <em>IMPULSA</em><br>TU TALLER.</h1><p class="desc">Domina la electrónica automotriz con herramientas profesionales, servicios de calibración y formación especializada.</p><div class="row">${btn('Explorar tienda','#tienda')}${btn('Conocer la academia','#academia',true)}</div></div></div><div class="hero-caption">Remap &amp; tuning</div></section>
 <div class="strip"><div class="wrap">${[['shield','Respaldo profesional','Atención especializada'],['chip','Tecnología aplicada','Electrónica automotriz'],['academy','Formación online','Aprendizaje a tu ritmo']].map(x=>`<div class="strip-item">${icon(x[0])}<div><b>${x[1]}</b><small>${x[2]}</small></div></div>`).join('')}</div></div>
 <section class="section light"><div class="wrap"><div class="heading"><div><div class="eyebrow">Nuestro ecosistema</div><h2>Soluciones para profesionales</h2></div><p class="desc">Accede desde un mismo lugar a todos los recursos de ECU Fuel Academy.</p></div><div class="grid">${serviceAreas.map(serviceCard).join('')}</div></div></section>
 ${equipment.length?section('<div class="heading"><div><div class="eyebrow">Tienda</div><h2>Equipamiento destacado</h2></div>'+btn('Ver catálogo completo','#tienda',true)+'</div><div class="grid">'+equipment.map(catalogCard).join('')+'</div>'):''}
 ${section('<div class="banner technical"><div><div class="eyebrow">Centro de calibraciones</div><h2>Tu próximo trabajo<br>empieza aquí.</h2><p class="muted">Solicita una evaluación técnica y consulta el estado de tu trabajo desde tu cuenta.</p></div>'+btn('Solicitar presupuesto','#solicitud')+'</div><div class="workflow">'+[['file','Envía tu solicitud','Registra los datos del vehículo y describe el trabajo requerido.'],['chip','Evaluación técnica','Nuestro equipo revisará la solicitud y preparará el presupuesto.'],['shield','Seguimiento','Consulta los estados y las entregas desde tu cuenta.']].map(x=>'<article class="workflow-item">'+icon(x[0])+'<h3>'+x[1]+'</h3><p>'+x[2]+'</p></article>').join('')+'</div>')}
 ${section('<div class="feature-block"><div class="feature-photo" role="img" aria-label="Formación práctica en electrónica automotriz"></div><div class="feature-content"><div class="eyebrow">ECU Fuel Academy</div><h2>Aprende. Aplica.<br>Especialízate.</h2><p class="desc">Una academia online dedicada a la electrónica automotriz. Explora la oferta formativa y elige el curso que mejor se adapte a tu experiencia.</p>'+btn('Explorar academia','#academia')+'</div></div>')}
 ${courses.length?section('<div class="heading"><div><div class="eyebrow">Formación</div><h2>Cursos disponibles</h2></div>'+btn('Ver todos los cursos','#academia',true)+'</div><div class="grid">'+courses.map(catalogCard).join('')+'</div>'):''}`;
}
function catalogue(type){
 const area=serviceAreas.find(a=>a.route===type);
 const items=state.items.filter(p=>p.type===type),cats=[...new Set(items.map(p=>p.cat))];
 const h=heading(type==='tienda'?'Tienda automotriz':type==='academia'?'Formación online':'Servicios técnicos',area.title,area.description);
 return h+section((type==='calibraciones'?'<div class="banner" style="margin-bottom:24px"><div><h3>Solicitud técnica personalizada</h3><p class="muted">Registra los datos del vehículo y describe el trabajo requerido.</p></div>'+btn('Nueva solicitud','#solicitud')+'</div>':'')+`<div class="heading"><div><h2>${type==='academia'?'Cursos disponibles':type==='calibraciones'?'Catálogo de archivos':'Catálogo de productos'}</h2><p class="muted">${items.length} ${items.length===1?'resultado':'resultados'}</p></div></div><div class="filters"><input class="search" id="search" aria-label="Buscar en el catálogo" placeholder="Buscar en el catálogo…" oninput="filterItems('${type}')"><select id="category" aria-label="Filtrar por categoría" onchange="filterItems('${type}')"><option value="">Todas las categorías</option>${cats.map(c=>'<option>'+esc(c)+'</option>').join('')}</select></div><div id="results" class="grid">${items.map(catalogCard).join('')}</div>`);
}
function company(){return heading('Nosotros','Tecnología y respaldo','ECU Fuel Academy')+section('<div class="feature-block"><div class="feature-photo" role="img" aria-label="Electrónica automotriz"></div><div class="feature-content"><div class="eyebrow">Nuestra especialidad</div><h2>Electrónica automotriz profesional</h2><p class="desc">Con cinco años de experiencia en el rubro, ECU Fuel Academy ofrece herramientas de diagnóstico, archivos de calibración, software y formación online para talleres y profesionales.</p><p class="muted">Nuestro objetivo es brindar seriedad y respaldo en cada operación.</p>'+btn('Contactar al equipo','#contacto')+'</div></div>')}
const lastRender=render;
render=function(){
 lastRender();
 const route=location.hash.slice(1)||'inicio';
 document.body.dataset.page=route;
 const header=app.querySelector('.pagehead');
 if(header&&['tienda','calibraciones','academia'].includes(route))header.classList.add('cover',route);
 const menuButton=document.querySelector('.mobile');menuButton?.setAttribute('aria-expanded','false');
 document.querySelectorAll('.links a').forEach(a=>a.getAttribute('href')==='#'+route?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 const result=app.querySelector('#results');if(result&&!result.querySelector('.card'))result.innerHTML='<div class="empty">'+icon(route==='academia'?'academy':'file')+'<strong>Próximamente</strong><p>El equipo está preparando el catálogo. Vuelve a visitarnos para conocer las novedades.</p></div>';
 if(route==='cuenta'&&!user&&!authBusy&&!recovery){
  const form=app.querySelector('.formbox');
  if(form){const layout=document.createElement('div');layout.className='auth-layout';form.before(layout);layout.innerHTML='<div class="auth-visual"><div><div class="eyebrow">ECU Fuel Academy</div><h2>Tu próximo nivel.</h2><p>Accede a tus compras, cursos y solicitudes desde tu espacio personal.</p></div></div>';layout.append(form)}
 }
 if((route==='cuenta'&&user&&!authBusy)||(route==='admin'&&state.admin&&!authBusy)){
  const tabs=app.querySelector('.tabs');
  if(tabs){const layout=document.createElement('div');layout.className='workspace-layout';tabs.before(layout);const content=document.createElement('div');content.className='workspace-content';while(tabs.nextSibling)content.append(tabs.nextSibling);layout.append(tabs,content);const metrics=route==='cuenta'?[['cart',state.orders.length,'Compras'],['academy',state.enrollments.length,'Cursos'],['file',state.requests.length,'Solicitudes']]:[['tool',adminItems.length,'Productos'],['chip',adminItems.filter(p=>p.active).length,'Publicados'],['academy',adminItems.filter(p=>p.kind==='course').length,'Cursos']];const summary=document.createElement('div');summary.className='workspace-summary';summary.innerHTML=metrics.map(m=>'<div class="metric">'+icon(m[0])+'<strong>'+m[1]+'</strong><span>'+m[2]+'</span></div>').join('');layout.before(summary)}
 }
 app.querySelectorAll('.empty').forEach(el=>{if(!el.querySelector('svg'))el.insertAdjacentHTML('afterbegin',icon(route==='cuenta'||route==='admin'?'shield':route==='carrito'?'cart':'file'))});
 app.querySelectorAll('.section .card').forEach((el,i)=>{el.classList.add('reveal');el.style.animationDelay=Math.min(i*70,210)+'ms'});
};
render();
