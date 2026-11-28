const serviceAreas=[
  {route:'tienda',icon:'tool',title:'Equipamiento profesional',description:'Equipos de diagnóstico, herramientas de programación y software automotriz.',action:'Explorar tienda'},
  {route:'calibraciones',icon:'chip',title:'Centro de calibraciones',description:'Archivos originales, calibraciones y solicitudes técnicas con seguimiento.',action:'Ver calibraciones'},
  {route:'academia',icon:'academy',title:'Academia en línea',description:'Capacitación especializada para desarrollar tus conocimientos en electrónica automotriz.',action:'Explorar cursos'},
];
const serviceCard=area=>`<article class="card"><div class="visual photo ${area.route}" role="img" aria-label="${area.title}"></div><div class="card-body"><span class="tag">${icon(area.icon)}</span><h3>${area.title}</h3><p>${area.description}</p><a class="textlink" href="#${area.route}">${area.action}</a></div></article>`;
function home(){
 const equipment=state.items.filter(p=>p.type==='tienda').slice(0,3);
 const courses=state.items.filter(p=>p.type==='academia').slice(0,3);
 return `<section class="hero"><div class="hero-scan-image" aria-hidden="true"></div><div class="hero-scan-ring" aria-hidden="true"></div><button type="button" class="hero-scan-control" style="opacity:0;pointer-events:none" onfocus="this.style.opacity=1" onblur="this.style.opacity=0" aria-pressed="false" aria-label="Activar o desactivar la vista interna ilustrativa"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5M11 7v8M7 11h8"/></svg>Vista interna</button><div class="wrap"><div class="hero-copy"><div class="eyebrow">Electrónica automotriz · Capacitación técnica</div><h1>TECNOLOGÍA QUE <em>IMPULSA</em><br>TU TALLER.</h1><p class="desc">Domina la electrónica automotriz con herramientas profesionales, servicios de calibración y capacitación especializada.</p><div class="row">${btn('Explorar tienda','#tienda')}${btn('Conocer la academia','#academia',true)}</div></div></div><div class="hero-caption">Reprogramación y calibración</div></section>
 <div class="strip"><div class="wrap">${[['shield','Respaldo profesional','Atención especializada'],['chip','Tecnología aplicada','Electrónica automotriz'],['academy','Capacitación en línea','Aprendizaje a tu ritmo']].map(x=>`<div class="strip-item">${icon(x[0])}<div><b>${x[1]}</b><small>${x[2]}</small></div></div>`).join('')}</div></div>
 <section class="section light"><div class="wrap"><div class="heading"><div><div class="eyebrow">Nuestro ecosistema</div><h2>Soluciones para profesionales</h2></div><p class="desc">Encuentra en un solo lugar a todos los recursos de ECU Fuel Academy.</p></div><div class="grid">${serviceAreas.map(serviceCard).join('')}</div></div></section>
 ${equipment.length?section('<div class="heading"><div><div class="eyebrow">Tienda</div><h2>Equipamiento destacado</h2></div>'+btn('Ver catálogo completo','#tienda',true)+'</div><div class="grid">'+equipment.map(catalogCard).join('')+'</div>'):''}
 ${section('<div class="banner technical"><div><div class="eyebrow">Centro de calibraciones</div><h2>Tu próximo trabajo<br>empieza aquí.</h2><p class="muted">Solicita una evaluación técnica y consulta el estado de tu trabajo desde tu cuenta.</p></div>'+btn('Solicitar cotización','#solicitud')+'</div><div class="workflow">'+[['file','Envía tu solicitud','Registra los datos del vehículo y describe el trabajo requerido.'],['chip','Evaluación técnica','Nuestro equipo revisará la solicitud y preparará la cotización.'],['shield','Seguimiento','Consulta los estados y las entregas desde tu cuenta.']].map(x=>'<article class="workflow-item">'+icon(x[0])+'<h3>'+x[1]+'</h3><p>'+x[2]+'</p></article>').join('')+'</div>')}
 ${section('<div class="feature-block"><div class="feature-photo" role="img" aria-label="Formación práctica en electrónica automotriz"></div><div class="feature-content"><div class="eyebrow">ECU Fuel Academy</div><h2>Aprende. Aplica.<br>Especialízate.</h2><p class="desc">Una academia en línea dedicada a la electrónica automotriz. Conoce los cursos disponibles y elige el curso que mejor se adapte a tu experiencia.</p>'+btn('Explorar academia','#academia')+'</div></div>')}
 ${courses.length?section('<div class="heading"><div><div class="eyebrow">Formación</div><h2>Cursos disponibles</h2></div>'+btn('Ver todos los cursos','#academia',true)+'</div><div class="grid">'+courses.map(catalogCard).join('')+'</div>'):''}`;
}
function catalogue(type){
 const area=serviceAreas.find(a=>a.route===type);
 const items=state.items.filter(p=>p.type===type),cats=[...new Set(items.map(p=>p.cat))];
 const h=heading(type==='tienda'?'Tienda automotriz':type==='academia'?'Capacitación en línea':'Servicios técnicos',area.title,area.description);
 return h+section((type==='calibraciones'?'<div class="banner" style="margin-bottom:24px"><div><h3>Solicitud técnica personalizada</h3><p class="muted">Registra los datos del vehículo y describe el trabajo requerido.</p></div>'+btn('Nueva solicitud','#solicitud')+'</div>':'')+`<div class="heading"><div><h2>${type==='academia'?'Cursos disponibles':type==='calibraciones'?'Catálogo de archivos':'Catálogo de productos'}</h2><p class="muted">${items.length} ${items.length===1?'resultado':'resultados'}</p></div></div><div class="filters"><input class="search" id="search" aria-label="Buscar en el catálogo" placeholder="Buscar en el catálogo…" oninput="filterItems('${type}')"><select id="category" aria-label="Filtrar por categoría" onchange="filterItems('${type}')"><option value="">Todas las categorías</option>${cats.map(c=>'<option>'+esc(c)+'</option>').join('')}</select></div><div id="results" class="grid">${items.map(catalogCard).join('')}</div>`);
}
function company(){return heading('Nosotros','Tecnología y respaldo','ECU Fuel Academy')+section('<div class="feature-block"><div class="feature-photo" role="img" aria-label="Electrónica automotriz"></div><div class="feature-content"><div class="eyebrow">Nuestra especialidad</div><h2>Electrónica automotriz profesional</h2><p class="desc">Con cinco años de experiencia en el rubro, ECU Fuel Academy ofrece herramientas de diagnóstico, archivos de calibración, software y capacitación en línea para talleres y profesionales.</p><p class="muted">Nuestro objetivo es brindar seriedad y respaldo en cada operación.</p>'+btn('Contactar al equipo','#contacto')+'</div></div>')}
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
  if(form){const layout=document.createElement('div');layout.className='auth-layout';form.before(layout);layout.innerHTML='<div class="auth-visual"><div><div class="eyebrow">ECU Fuel Academy</div><h2>Tu próximo nivel.</h2><p>Ingresa a tu cuenta para revisar tus compras, cursos y solicitudes.</p></div></div>';layout.append(form)}
 }
 if((route==='cuenta'&&user&&!authBusy)||(route==='admin'&&state.admin&&!authBusy)){
  const tabs=app.querySelector('.tabs');
  if(tabs){const layout=document.createElement('div');layout.className='workspace-layout';tabs.before(layout);const content=document.createElement('div');content.className='workspace-content';while(tabs.nextSibling)content.append(tabs.nextSibling);layout.append(tabs,content);const metrics=route==='cuenta'?[['cart',state.orders.length,'Compras'],['academy',state.enrollments.length,'Cursos'],['file',state.requests.length,'Solicitudes']]:[['tool',adminItems.length,'Productos'],['chip',adminItems.filter(p=>p.active).length,'Publicados'],['academy',adminItems.filter(p=>p.kind==='course').length,'Cursos']];const summary=document.createElement('div');summary.className='workspace-summary';summary.innerHTML=metrics.map(m=>'<div class="metric">'+icon(m[0])+'<strong>'+m[1]+'</strong><span>'+m[2]+'</span></div>').join('');layout.before(summary)}
 }
 app.querySelectorAll('.empty').forEach(el=>{if(!el.querySelector('svg'))el.insertAdjacentHTML('afterbegin',icon(route==='cuenta'||route==='admin'?'shield':route==='carrito'?'cart':'file'))});

};
render();

/* Reveal each visible block once, independently of asynchronous page rendering. */
(() => {
  if (!('IntersectionObserver' in window) ||
      !('MutationObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const selector = [
    '.hero-copy > .eyebrow', '.hero-copy > h1', '.hero-copy > p', '.hero-copy > .row > *',
    '.hero-caption', '.strip-item', '.pagehead .eyebrow', '.pagehead h1', '.pagehead .desc',
    '.heading > *', '.card', '.workflow-item', '.banner > *', '.feature-block > *',
    '.filters', '.empty', '.auth-layout > *', '.split > *', '.formbox', '.details',
    '.metric', '.workspace-layout > .tabs', '.admin-toolbar', '.admin-course-head',
    '.admin-module', '.tablebox'
  ].join(',');
  const seen = new Set();
  const tracked = new WeakMap();
  const observing = new Set();
  let route = location.hash || '#inicio';
  let queued = false;

  const reveal = el => {
    if (el.dataset.scrollReveal !== 'pending') return;
    const key = tracked.get(el);
    if (key) seen.add(key);
    observer.unobserve(el);
    observing.delete(el);
    el.dataset.scrollReveal = 'entering';
  };
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) reveal(entry.target);
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.035 });

  const scan = () => {
    queued = false;
    const nextRoute = location.hash || '#inicio';
    if (route !== nextRoute) {
      route = nextRoute;
      seen.clear();
      observer.disconnect();
      observing.clear();
    }
    for (const el of observing) {
      if (!app.contains(el)) {
        observer.unobserve(el);
        observing.delete(el);
      }
    }
    const candidates = Array.from(app.querySelectorAll(selector));
    const candidateSet = new Set(candidates);
    const blocks = candidates.filter(el => {
      for (let p = el.parentElement; p && p !== app; p = p.parentElement) {
        if (candidateSet.has(p)) return false;
      }
      return true;
    });
    const repeats = new Map();
    blocks.forEach((el, index) => {
      const label = el.querySelector('h1,h2,h3,h4')?.textContent ||
        el.getAttribute('aria-label') || el.textContent;
      const signature = el.tagName + ':' + el.className + ':' +
        String(label || '').trim().replace(/\s+/g, ' ').slice(0, 120);
      const occurrence = repeats.get(signature) || 0;
      repeats.set(signature, occurrence + 1);
      const key = route + ':' + signature + ':' + occurrence;

      if (el.dataset.scrollReveal) return;
      tracked.set(el, key);
      if (seen.has(key)) {
        el.dataset.scrollReveal = 'shown';
        return;
      }
      el.style.setProperty('--scroll-direction', index % 2 ? '1' : '-1');
      const siblingIndex = Array.prototype.indexOf.call(el.parentElement.children, el);
      el.style.setProperty('--scroll-delay', Math.min(siblingIndex % 3, 2) * 85 + 'ms');
      const bounds = el.getBoundingClientRect();
      // Existing content above the viewport stays visible after live-data updates.
      if (bounds.bottom < 0) {
        seen.add(key);
        el.dataset.scrollReveal = 'shown';
        return;
      }
      el.dataset.scrollReveal = 'pending';
      observing.add(el);
      observer.observe(el);
    });
  };
  const schedule = () => {
    if (!queued) {
      queued = true;
      queueMicrotask(scan);
    }
  };
  new MutationObserver(schedule).observe(app, { childList: true, subtree: true });
  window.addEventListener('hashchange', schedule);
  app.addEventListener('animationend', event => {
    if (event.animationName === 'ecu-scroll-enter' && event.target.dataset.scrollReveal === 'entering') {
      event.target.dataset.scrollReveal = 'shown';
    }
  });
  app.addEventListener('focusin', event => {
    const el = event.target.closest('[data-scroll-reveal="pending"]');
    if (el) {
      const key = tracked.get(el);
      if (key) seen.add(key);
      observer.unobserve(el);
      observing.delete(el);
      el.dataset.scrollReveal = 'shown';
    }
  });
  scan();
})();

/* Pointer-driven inspection lens, with a touch/keyboard toggle. */
(() => {
  const img = new Image();
  img.src = 'assets/hero-internals.webp';
  const setActive = (hero, active) => { hero.dataset.scanActive = String(active); };
  const move = (hero, x, y) => {
    hero.style.setProperty('--scan-x', x);
    hero.style.setProperty('--scan-y', y);
  };
  const pin = hero => hero.querySelector('.hero-scan-control')?.getAttribute('aria-pressed') === 'true';
  app.addEventListener('pointermove', e => {
    const hero = e.target.closest('.hero');
    if (!hero || e.pointerType === 'touch') return;
    const bounds = hero.getBoundingClientRect();
    const x = e.clientX - bounds.left, y = e.clientY - bounds.top;
    if (x < bounds.width * .43 || e.target.closest('.hero-copy,.hero-scan-control')) {
      if (!pin(hero)) setActive(hero, false);
      return;
    }
    move(hero, x + 'px', y + 'px');
    setActive(hero, true);
  }, {passive:true});
  app.addEventListener('pointerout', e => {
    const hero = e.target.closest('.hero');
    if (hero && !hero.contains(e.relatedTarget) && !pin(hero)) setActive(hero, false);
  });
  app.addEventListener('click', e => {
    const control = e.target.closest('.hero-scan-control');
    const hero = e.target.closest('.hero');
    if (!hero || (!control && e.target.closest('a,button,input,select,textarea'))) return;
    const bounds = hero.getBoundingClientRect();
    const x = e.clientX - bounds.left, y = e.clientY - bounds.top;
    if (!control && (x < bounds.width * .43 || y < bounds.height * .07 || y > bounds.height * .9)) return;
    const enabled = !pin(hero);
    hero.querySelector('.hero-scan-control').setAttribute('aria-pressed', String(enabled));
    if (enabled) move(hero, control ? '76%' : x + 'px', control ? '50%' : y + 'px');
    setActive(hero, enabled);
  });
})();

/* Storefront: uses only published products from the existing Supabase catalog. */
(() => {
  const previousCatalogue = catalogue, previousDetail = detail;
  const filters = {kind:'', category:'', q:'', sort:'name', available:false};
  const cartKey = 'ecu-fuel-cart-v1';
  try { const saved=JSON.parse(localStorage.getItem(cartKey)||'[]'); if(Array.isArray(saved))state.cart=saved.filter(x=>typeof x==='string').slice(0,200); } catch {}
  const persist = () => { try {localStorage.setItem(cartKey,JSON.stringify(state.cart))} catch {} };
  const price = (p,n=1) => esc(p.currency||'USD')+' '+numberVe(Number(p.price)*n);
  const count = id => state.cart.filter(x=>x===id).length;
  const available = p => p.kind!=='physical'||p.stock==null||Number(p.stock)>0;
  const canAdd = p => available(p) && (p.kind==='physical'?(p.stock==null?count(p.id)<99:count(p.id)<Number(p.stock)):count(p.id)===0);
  const status = p => p.kind!=='physical'?'Producto digital':p.stock==null?'Consultar disponibilidad':Number(p.stock)>0?'Disponible':'Agotado';
  const picture = p => typeof p.image_url==='string' && /^https:\/\/[^\s]+$/i.test(p.image_url)?'<img src="'+esc(p.image_url)+'" alt="'+esc(p.name)+'" loading="lazy">':icon(p.icon);
  const action = (label, name, id, extra='') => '<button type="button" class="'+(name==='add'?'btn':'btn secondary')+'" data-shop-action="'+name+'" data-shop-id="'+esc(id)+'" '+extra+'>'+label+'</button>';
  const products = () => state.items.filter(p=>p.type==='tienda');
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  function card(p){
    return '<article class="card shop-product"><button class="shop-product-media" data-shop-action="detail" data-shop-id="'+esc(p.id)+'" aria-label="Ver '+esc(p.name)+'">'+picture(p)+'<span class="shop-stock '+(available(p)?'':'sold')+'">'+esc(status(p))+'</span></button><div class="card-body"><span class="tag">'+esc(p.cat)+'</span><h3>'+esc(p.name)+'</h3><p class="shop-desc">'+esc(p.desc)+'</p><div class="shop-card-end"><p class="price">'+price(p)+'</p><div class="shop-product-actions">'+action('Ver detalles','detail',p.id)+action(icon('cart'),'add',p.id,(!canAdd(p)?'disabled ':'')+'aria-label="Agregar '+esc(p.name)+' al carrito"')+'</div></div></div></article>';
  }
  function filtered(){
    const list=products().filter(p=>(!filters.kind||p.kind===filters.kind)&&(!filters.category||p.cat===filters.category)&&(!filters.available||available(p))&&norm(p.name+' '+p.desc+' '+p.cat).includes(norm(filters.q)));
    if(filters.sort==='name')list.sort((a,b)=>a.name.localeCompare(b.name,'es'));
    else list.sort((a,b)=>String(a.currency).localeCompare(String(b.currency))+(a.currency===b.currency?(filters.sort==='low'?a.price-b.price:b.price-a.price):0));
    return list;
  }
  const emptyStore = () => '<div class="shop-empty">'+icon('tool')+'<h3>'+ (products().length?'No encontramos productos con esos filtros':'Estamos preparando el catálogo')+'</h3><p>'+ (products().length?'Intenta con otra búsqueda o cambia los filtros.':'Los equipos y el software estarán disponibles cuando se publiquen. Mientras tanto, consulta con nuestro equipo.')+'</p>'+ (products().length?'<button class="btn secondary" data-shop-action="reset">Restablecer filtros</button>':'<a class="btn" href="'+whats+'" target="_blank" rel="noopener">Consultar por WhatsApp</a>')+'</div>';
  const kindCard=(kind,title,desc,ico)=>'<button type="button" class="shop-kind '+(filters.kind===kind?'selected':'')+'" data-shop-action="kind" data-shop-id="'+kind+'" aria-pressed="'+(filters.kind===kind)+'"><span class="shop-kind-icon">'+icon(ico)+'</span><span><b>'+title+'</b><small>'+desc+'</small></span><span class="shop-arrow" aria-hidden="true">›</span></button>';
  catalogue = function(type) {
    if(type!=='tienda')return previousCatalogue(type);
    const cats=[...new Set(products().filter(p=>!filters.kind||p.kind===filters.kind).map(p=>p.cat))].sort();
    if(filters.category&&!cats.includes(filters.category))filters.category='';
    return heading('Tienda profesional','Equipamiento y software','Encuentra herramientas de diagnóstico, programación y software para tu taller.')+
      '<section class="section shop-section"><div class="wrap"><div class="shop-intro"><div><div class="eyebrow">Catálogo profesional</div><h2>Encuentra lo que necesitas</h2><p>Soluciones para electrónica y diagnóstico automotriz.</p></div><a class="btn secondary" href="#carrito">'+icon('cart')+' Ver carrito</a></div><div class="shop-kinds">'+kindCard('','Todo el catálogo','Explora todas las soluciones','chip')+kindCard('physical','Equipos y herramientas','Diagnóstico y programación','tool')+kindCard('software','Software automotriz','Soluciones digitales','code')+'</div><div class="shop-filter-panel"><label class="shop-search"><span>Buscar producto</span><input type="search" id="shop-query" placeholder="Nombre, categoría o descripción…" value="'+esc(filters.q)+'"></label><label>Categoría<select id="shop-category"><option value="">Todas las categorías</option>'+cats.map(c=>'<option '+(c===filters.category?'selected':'')+'>'+esc(c)+'</option>').join('')+'</select></label><label>Ordenar por<select id="shop-sort"><option value="name" '+(filters.sort==='name'?'selected':'')+'>Nombre de la A a la Z</option><option value="low" '+(filters.sort==='low'?'selected':'')+'>Menor precio</option><option value="high" '+(filters.sort==='high'?'selected':'')+'>Mayor precio</option></select></label><label class="shop-check"><input id="shop-available" type="checkbox" '+(filters.available?'checked':'')+'> Disponibles</label></div><div class="shop-result-bar"><span id="shop-count" aria-live="polite"></span><button class="shop-reset" data-shop-action="reset">Restablecer filtros</button></div><div class="grid shop-grid" id="shop-results"></div><div class="shop-support"><div>'+icon('shield')+'<strong>Respaldo profesional</strong><p>Consulta las condiciones de garantía con nuestro equipo.</p></div><div>'+icon('tool')+'<strong>Asesoramiento técnico</strong><p>Te ayudamos a elegir el equipo correcto.</p></div><div>'+icon('mail')+'<strong>Compra asistida</strong><p>Confirma disponibilidad y entrega por WhatsApp.</p></div></div></div></section>';
  };
  function updateResults(){
    const output=document.querySelector('#shop-results'), counter=document.querySelector('#shop-count');if(!output)return;
    const rows=filtered();counter.textContent=rows.length+' '+(rows.length===1?'producto':'productos')+' encontrados';output.innerHTML=rows.length?rows.map(card).join(''):emptyStore();
  }
  const shopRender=render;render=function(){shopRender();updateResults();};
  detail=function(id){
    const p=state.items.find(x=>x.id===id);if(!p)return;
    if(p.type!=='tienda')return previousDetail(id);
    const m=document.querySelector('#modal');m.classList.add('shop-modal');
    m.innerHTML='<button class="iconbtn close" aria-label="Cerrar" onclick="this.closest(\'dialog\').close()">✕</button><div class="shop-detail"><div class="shop-detail-media">'+picture(p)+'</div><div><div class="tag">'+esc(p.cat)+'</div><h2>'+esc(p.name)+'</h2><span class="shop-detail-status">'+esc(status(p))+'</span><p class="shop-detail-desc">'+esc(p.desc||'Consulta los detalles técnicos con nuestro equipo.')+'</p><p class="price">'+price(p)+'</p><div class="row">'+action('Agregar al carrito','add',p.id,!canAdd(p)?'disabled':'')+'<a class="btn secondary" href="'+whats+'?text='+encodeURIComponent('Hola, quisiera consultar por '+p.name)+'" target="_blank" rel="noopener">Consultar por WhatsApp</a></div><p class="muted">Confirma compatibilidad, disponibilidad y condiciones antes de comprar.</p></div></div>';m.showModal();
  };
  document.querySelector('#modal').addEventListener('close',()=>document.querySelector('#modal').classList.remove('shop-modal'));
  add=function(id){
    const p=state.items.find(x=>x.id===id);if(!p||!canAdd(p)){toast('No hay más unidades disponibles para este artículo.');return}
    state.cart.push(id);persist();update();const m=document.querySelector('#modal');if(m.open)m.close();updateResults();toast('Producto agregado al carrito.');
  };
  const grouped=()=>[...new Set(state.cart)].map(id=>({id,p:state.items.find(x=>x.id===id),qty:count(id)}));
  const totals=rows=>{const t={};rows.forEach(({p,qty})=>{if(p)t[p.currency||'USD']=(t[p.currency||'USD']||0)+Number(p.price)*qty});return Object.entries(t)};
  const valid=rows=>rows.length&&rows.every(({p,qty})=>p&&available(p)&&(p.kind==='physical'?(p.stock==null||qty<=Number(p.stock)):qty===1));
  function quoteLink(rows){
    const message=['Hola, quisiera consultar la compra de estos artículos de ECU Fuel Academy:',...rows.map(({p,qty})=>qty+' × '+p.name+' — '+String(p.currency||'USD')+' '+numberVe(Number(p.price)*qty)),'Total estimado: '+totals(rows).map(([c,n])=>c+' '+numberVe(n)).join(' / '),'¿Podrían confirmar disponibilidad, envío y forma de pago?'].join('\n');return whats+'?text='+encodeURIComponent(message);
  }
  cart=function(){
    const rows=grouped();
    return heading('Tienda','Mi carrito','Revisa tus artículos y coordina el pedido con nuestro equipo.')+section(rows.length?'<div class="shop-cart"><div class="shop-cart-list">'+rows.map(({id,p,qty})=>'<article class="shop-cart-item"><div class="shop-thumb">'+(p?picture(p):icon('tool'))+'</div><div class="shop-cart-name"><span class="tag">'+esc(p?.cat||'No disponible')+'</span><h3>'+esc(p?.name||'Producto no disponible')+'</h3><small>'+esc(p?status(p):'Quita este producto para continuar')+'</small></div><div class="shop-quantity"><button data-shop-action="minus" data-shop-id="'+esc(id)+'" aria-label="Reducir cantidad">−</button><b>'+qty+'</b><button data-shop-action="add" data-shop-id="'+esc(id)+'" aria-label="Aumentar cantidad" '+(!p||!canAdd(p)?'disabled':'')+'>+</button></div><div class="shop-cart-price">'+(p?price(p,qty):'—')+'<button data-shop-action="remove" data-shop-id="'+esc(id)+'">Quitar</button></div></article>').join('')+'</div><aside class="shop-summary"><div class="eyebrow">Resumen</div><h2>Tu selección</h2><p>'+state.cart.length+' artículos</p>'+totals(rows).map(([c,n])=>'<div class="shop-total"><span>Total '+esc(c)+'</span><strong>'+esc(c)+' '+numberVe(n)+'</strong></div>').join('')+(valid(rows)?'<a class="btn" href="'+esc(quoteLink(rows))+'" target="_blank" rel="noopener">Consultar el pedido por WhatsApp</a>':'<p class="shop-cart-warning">Revisa los productos no disponibles antes de continuar.</p>')+'<p class="shop-summary-note">Los importes son referenciales. No se realiza ningún cobro ni se registra un pedido hasta confirmar las condiciones con el equipo.</p>'+btn('Seguir explorando','#tienda',true)+'</aside></div>':'<div class="shop-empty">'+icon('cart')+'<h3>Tu carrito está vacío</h3><p>Agrega los productos que te interesan desde el catálogo.</p>'+btn('Explorar tienda','#tienda')+'</div>');
  };
  removeCart=function(i){state.cart.splice(i,1);persist();render()};
  document.addEventListener('input',e=>{if(e.target.id==='shop-query'){filters.q=e.target.value;updateResults()}});
  document.addEventListener('change',e=>{const key={'shop-category':'category','shop-sort':'sort','shop-available':'available'}[e.target.id];if(key){filters[key]=key==='available'?e.target.checked:e.target.value;updateResults()}});
  document.addEventListener('click',e=>{const b=e.target.closest('[data-shop-action]');if(!b)return;const name=b.dataset.shopAction,id=b.dataset.shopId;
    if(name==='detail')detail(id);else if(name==='add'){add(id);if(location.hash==='#carrito')render()}else if(name==='minus'){const i=state.cart.indexOf(id);if(i>=0)removeCart(i)}else if(name==='remove'){state.cart=state.cart.filter(x=>x!==id);persist();render()}else if(name==='kind'){filters.kind=id;filters.category='';render()}else if(name==='reset'){Object.assign(filters,{kind:'',category:'',q:'',sort:'name',available:false});render()}
  });
  render();
})();

/* Technical request center — existing request records, no public file uploads. */
(() => {
 const previousCatalogue= catalogue;
 const steps=['received','reviewing','quoted','accepted','processing','delivered'];
 const label=s=>statuses[s]||'Pendiente';
 const date=s=>{if(!s)return '—';const d=new Date(s);return Number.isNaN(d.getTime())?'—':d.toLocaleDateString('es-VE',{day:'2-digit',month:'short',year:'numeric'})};
 const ref=r=>String(r.id).slice(0,8).toUpperCase();
 const vehicle=r=>[r.vehicle_make,r.vehicle_model,r.vehicle_year].filter(Boolean).join(' ');
 const quote=r=>r.quote_amount==null?'Por definir':esc(r.quote_currency||'USD')+' '+numberVe(r.quote_amount);
 const progress=r=>r.status==='cancelled'?'<div class="tech-cancel">Solicitud cancelada</div>':'<div class="tech-progress">'+steps.map((s,i)=>'<div class="tech-step '+(i<=steps.indexOf(r.status)?'done':'')+'"><span>'+ (i<steps.indexOf(r.status)?'✓':i+1)+'</span><small>'+label(s)+'</small></div>').join('')+'</div>';
 const textField=(title,name,attrs='')=>'<label class="field">'+title+'<input name="'+name+'" '+attrs+'></label>';
 const card=(iconName,title,desc)=>'<article class="tech-info-card">'+icon(iconName)+'<h3>'+title+'</h3><p>'+desc+'</p></article>';
 catalogue=function(type){
  if(type!=='calibraciones')return previousCatalogue(type);
  const items=state.items.filter(p=>p.type==='calibraciones'),cats=[...new Set(items.map(p=>p.cat))];
  return heading('Centro de calibraciones','Servicios de calibración','Solicita una evaluación técnica, consulta el catálogo y sigue el estado de tu trabajo.')+
  section('<div class="tech-overview"><div><div class="eyebrow">Servicio personalizado</div><h2>Un proceso claro, de principio a fin.</h2><p>Envía los datos de tu vehículo y describe el servicio que necesitas. Nuestro equipo revisará cada solicitud y te enviará una cotización.</p><div class="row">'+btn('Nueva solicitud','#solicitud')+'<button type="button" class="btn secondary" data-tech-action="my">Mis solicitudes</button></div></div><div class="tech-overview-image"></div></div><div class="tech-info-grid">'+card('file','01 · Solicita','Completa los datos del vehículo y tu consulta.')+card('shield','02 · Evalúa','Recibe una respuesta y cotización del equipo.')+card('chip','03 · Sigue el trabajo','Consulta el estado desde tu área privada.')+'</div><div class="heading"><div><div class="eyebrow">Catálogo técnico</div><h2>Archivos y servicios publicados</h2><p class="muted">'+items.length+' resultados</p></div></div><div class="filters"><input class="search" id="search" aria-label="Buscar archivos y servicios" placeholder="Buscar archivos y servicios…" oninput="filterItems(\'calibraciones\')"><select id="category" aria-label="Filtrar por categoría" onchange="filterItems(\'calibraciones\')"><option value="">Todas las categorías</option>'+cats.map(c=>'<option>'+esc(c)+'</option>').join('')+'</select></div><div id="results" class="grid">'+items.map(catalogCard).join('')+'</div>');
 };
 requestPage=function(){
  const h=heading('Centro de calibraciones','Nueva solicitud técnica','Completa los datos para que nuestro equipo pueda evaluar tu consulta.');
  if(authBusy)return h+section(empty('Cargando sesión…'));
  if(!user)return h+section('<div class="tech-login"><div class="tech-login-icon">'+icon('shield')+'</div><h2>Ingresa a tu cuenta</h2><p>Inicia sesión o regístrate para enviar solicitudes, recibir cotizaciones y consultar el estado de cada trabajo.</p><div class="row">'+btn('Iniciar sesión','#cuenta')+btn('Volver a calibraciones','#calibraciones',true)+'</div></div>');
  return h+section('<div class="tech-form-layout"><form class="formbox tech-form" onsubmit="sendRequest(event)"><div class="tech-form-heading"><span>01</span><div><h2>Datos del vehículo</h2><p>Identifica el vehículo para la evaluación.</p></div></div><div class="formgrid">'+textField('Marca *','marca','required maxlength="100" placeholder="Ej. marca del vehículo"')+textField('Modelo *','modelo','required maxlength="100"')+textField('Año','anio','type="number" min="1900" max="2100" step="1"')+textField('Motor','motor','maxlength="100"')+textField('Identificación de ECU','ecu','maxlength="120"')+'</div><div class="tech-form-heading"><span>02</span><div><h2>Consulta técnica</h2><p>Describe lo que necesitas para que podamos evaluarlo.</p></div></div><label class="field">Descripción del trabajo *<textarea name="detalle" rows="6" minlength="10" maxlength="3000" required placeholder="Describe tu consulta, síntomas o servicio solicitado…"></textarea></label><div class="tech-file-placeholder">'+icon('file')+'<div><b>Archivos de la solicitud</b><p>La carga privada de archivos estará disponible cuando se habilite el almacenamiento. Por ahora, coordina la entrega con nuestro equipo.</p></div></div><p class="tech-form-error" role="alert" hidden></p><div class="row"><button class="btn" type="submit">Enviar solicitud</button>'+btn('Cancelar','#calibraciones',true)+'</div></form><aside class="tech-aside"><div class="eyebrow">Tu solicitud</div><h2>Qué sucede después</h2>'+['Recibimos tus datos.','Evaluamos el trabajo.','Te comunicamos la cotización.','Actualizamos el estado de tu solicitud.'].map((s,i)=>'<div class="tech-aside-step"><b>0'+(i+1)+'</b><span>'+s+'</span></div>').join('')+'<p>Al enviar no se realiza ningún cobro. El servicio queda sujeto a evaluación y confirmación.</p></aside></div>');
 };
 sendRequest=async function(e){
  e.preventDefault();const form=e.target;if(!user||form.dataset.sending==='true')return;
  const d=Object.fromEntries(new FormData(form)),b=form.querySelector('button[type=submit]'),errorText=form.querySelector('.tech-form-error');
  const val=k=>String(d[k]||'').trim();const year=val('anio')?Number(val('anio')):null;
  const fail=msg=>{errorText.hidden=false;errorText.textContent=msg};
  if(!val('marca')||!val('modelo')||val('detalle').length<10||(year!==null&&(!Number.isInteger(year)||year<1900||year>2100))){fail('Revisa los datos obligatorios y el año del vehículo.');return}
  form.dataset.sending='true';b.disabled=true;b.textContent='Enviando…';errorText.hidden=true;
  try{
   const {data,error}=await db.from('technical_requests').insert({user_id:user.id,vehicle_make:val('marca'),vehicle_model:val('modelo'),vehicle_year:year,engine:val('motor')||null,ecu:val('ecu')||null,description:val('detalle')}).select('*').single();
   if(error)throw error;
   state.requests=[data,...state.requests.filter(r=>r.id!==data.id)];accountTab='solicitudes';location.hash='cuenta';toast('Solicitud registrada correctamente.');
  }catch(err){fail('No pudimos registrar la solicitud. Revisa tu conexión e inténtalo de nuevo.');form.dataset.sending='false';b.disabled=false;b.textContent='Enviar solicitud'}
 };
 requestsTable=function(isAdmin=false){
  const rows=[...(isAdmin?adminRequests:state.requests)].sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
  if(isAdmin)return '<div class="tech-admin-head"><h3>Solicitudes técnicas</h3><input type="search" id="tech-admin-search" placeholder="Buscar referencia, vehículo o estado" aria-label="Buscar solicitudes"></div><div class="tablebox"><table><thead><tr><th>Referencia</th><th>Vehículo</th><th>Estado</th><th>Cotización</th><th>Fecha</th><th>Acción</th></tr></thead><tbody>'+rows.map(r=>'<tr data-tech-record><td>#'+esc(ref(r))+'</td><td>'+esc(vehicle(r))+'</td><td><span class="tech-badge">'+esc(label(r.status))+'</span></td><td>'+quote(r)+'</td><td>'+esc(date(r.created_at))+'</td><td><button class="tab" data-tech-action="manage" data-tech-id="'+esc(r.id)+'">Gestionar</button></td></tr>').join('')+'</tbody></table>'+(!rows.length?empty('Todavía no hay solicitudes técnicas.'):'')+'</div>';
  return '<div class="tech-account-head"><div><h3>Mis solicitudes</h3><p class="muted">Consulta las novedades de cada trabajo.</p></div>'+btn('Nueva solicitud','#solicitud')+'</div>'+(rows.length?'<div class="tech-request-list">'+rows.map(r=>'<article class="tech-request-card"><div class="tech-request-title"><div><small>Solicitud #'+esc(ref(r))+' · '+esc(date(r.created_at))+'</small><h3>'+esc(vehicle(r))+'</h3></div><span class="tech-badge">'+esc(label(r.status))+'</span></div>'+progress(r)+'<div class="tech-request-bottom"><div><small>Cotización</small><strong>'+quote(r)+'</strong></div><button class="btn secondary" data-tech-action="view" data-tech-id="'+esc(r.id)+'">Ver detalle</button></div></article>').join('')+'</div>':empty('Todavía no tienes solicitudes técnicas.'));
 };
 function showRequest(r){
  const m=document.querySelector('#modal');
  m.innerHTML='<button class="iconbtn close" aria-label="Cerrar" onclick="this.closest(\'dialog\').close()">✕</button><div class="eyebrow">Solicitud #'+esc(ref(r))+'</div><h2>'+esc(vehicle(r))+'</h2><span class="tech-badge">'+esc(label(r.status))+'</span><p class="muted">Motor: '+esc(r.engine||'No informado')+' · ECU: '+esc(r.ecu||'No informada')+'</p><h3>Descripción</h3><p class="tech-modal-description">'+esc(r.description)+'</p><h3>Cotización: '+quote(r)+'</h3><p class="muted">Actualizada: '+esc(date(r.updated_at))+'</p><a class="btn" href="'+whats+'?text='+encodeURIComponent('Hola, quisiera consultar sobre mi solicitud #'+ref(r))+'" target="_blank" rel="noopener">Consultar por WhatsApp</a>';m.showModal();
 }
 editRequest=function(id){
  if(!state.admin)return;const r=adminRequests.find(x=>x.id===id);if(!r)return;
  const m=document.querySelector('#modal');
  m.innerHTML='<button class="iconbtn close" aria-label="Cerrar" onclick="this.closest(\'dialog\').close()">✕</button><div class="eyebrow">Solicitud #'+esc(ref(r))+'</div><h2>'+esc(vehicle(r))+'</h2><p class="muted">Motor: '+esc(r.engine||'—')+' · ECU: '+esc(r.ecu||'—')+'</p><p class="tech-modal-description">'+esc(r.description)+'</p><form onsubmit="saveRequest(event,\''+esc(r.id)+'\')"><label class="field">Estado<select name="status">'+[...steps,'cancelled'].map(s=>'<option value="'+s+'" '+(s===r.status?'selected':'')+'>'+label(s)+'</option>').join('')+'</select></label><div class="formgrid"><label class="field">Cotización<input name="quote" type="number" min="0" step=".01" value="'+esc(r.quote_amount??'')+'"></label><label class="field">Moneda<input name="currency" pattern="[A-Z]{3}" maxlength="3" value="'+esc(r.quote_currency||'USD')+'" required></label></div><button class="btn" type="submit">Guardar cambios</button></form>';m.showModal();
 };
 saveRequest=async function(e,id){
  e.preventDefault();if(!state.admin||!adminRequests.some(r=>r.id===id))return;const form=e.target,b=form.querySelector('button[type=submit]');if(b.disabled)return;const d=Object.fromEntries(new FormData(form));if(![...steps,'cancelled'].includes(d.status))return;
  const amount=d.quote===''?null:Number(d.quote);if(amount!==null&&(!Number.isFinite(amount)||amount<0))return;if(d.status==='quoted'&&amount===null){toast('Ingresa la cotización antes de marcar como cotizada.');return}
  b.disabled=true;
  try{const {error}=await db.from('technical_requests').update({status:d.status,quote_amount:amount,quote_currency:d.currency,updated_at:new Date().toISOString()}).eq('id',id).select('id').single();if(error)throw error;document.querySelector('#modal').close();await loadAdmin(true);toast('Solicitud actualizada.')}catch(err){b.disabled=false;toast('No pudimos actualizar la solicitud.')}
 };
 document.addEventListener('click',e=>{const el=e.target.closest('[data-tech-action]');if(!el)return;const action=el.dataset.techAction,id=el.dataset.techId;if(action==='my'){accountTab='solicitudes';location.hash='cuenta'}else if(action==='view'){const r=state.requests.find(x=>x.id===id);if(r)showRequest(r)}else if(action==='manage')editRequest(id)});
 document.addEventListener('input',e=>{if(e.target.id==='tech-admin-search'){const q=e.target.value.toLowerCase();document.querySelectorAll('[data-tech-record]').forEach(r=>r.hidden=!r.textContent.toLowerCase().includes(q))}});
 render();
})();

/* Academy catalog and enrolled student workspace. Video delivery stays disabled until signed playback is configured. */
(() => {
 const baseCatalogue=catalogue,baseDetail=detail,baseAccount=account;
 const duration=n=>n==null?'Duración por confirmar':Number(n)<60?Number(n)+' min':Math.floor(Number(n)/60)+' h '+(Number(n)%60?Number(n)%60+' min':'');
 const currency=p=>esc(p.currency||'USD')+' '+numberVe(p.price);
 const pic=p=>p&&typeof p.image_url==='string'&&/^https:\/\/[^\s]+$/i.test(p.image_url)?'<img src="'+esc(p.image_url)+'" alt="'+esc(p.name)+'" loading="lazy">':'<div class="academy-card-fallback">'+icon('academy')+'</div>';
 const courses=()=>state.items.filter(p=>p.type==='academia');
 let search='',cat='',courseData=[],metadataLoad=false,metaError=false,room=null,roomSeq=0;
 async function loadMetadata(){
  if(metadataLoad)return;metadataLoad=true;
  try{const {data,error}=await db.from('courses').select('id,product_id,instructor,duration_minutes,requirements,syllabus');if(error)throw error;courseData=data||[];metaError=false;}catch{metaError=true;}finally{metadataLoad=false;if(location.hash==='#academia')render()}
 }
 const metadata=p=>courseData.find(c=>c.product_id===p.id);
 const courseCard=p=>{const c=metadata(p);return '<article class="card academy-course"><div class="academy-course-media">'+pic(p)+'<span class="academy-course-format">EN LÍNEA</span></div><div class="card-body"><span class="tag">'+esc(p.cat||'Formación')+'</span><h3>'+esc(p.name)+'</h3><p class="academy-excerpt">'+esc(p.desc||'Consulta el programa del curso.')+'</p><div class="academy-meta">'+icon('academy')+' '+esc(c?.instructor||'Instructor por confirmar')+'<span>'+esc(duration(c?.duration_minutes))+'</span></div><div class="academy-card-bottom"><strong class="price">'+currency(p)+'</strong><button class="btn" data-academy-action="detail" data-academy-id="'+esc(p.id)+'">Ver programa</button></div></div></article>'};
 const list=()=>courses().filter(p=>(!cat||p.cat===cat)&&String(p.name+' '+p.desc+' '+p.cat).toLowerCase().includes(search.toLowerCase()));
 function refreshResults(){const out=document.querySelector('#academy-results');if(!out)return;const rows=list();document.querySelector('#academy-count').textContent=rows.length+' '+(rows.length===1?'curso':'cursos');out.innerHTML=rows.length?rows.map(courseCard).join(''):'<div class="shop-empty">'+icon('academy')+'<h3>'+(courses().length?'No encontramos cursos con esos filtros':'Pronto estarán disponibles nuestros cursos')+'</h3><p>'+(courses().length?'Intenta con otra búsqueda.':'Estamos preparando los programas de capacitación. Consulta con nuestro equipo para conocer las novedades.')+'</p><a class="btn secondary" href="'+whats+'" target="_blank" rel="noopener">Consultar por los cursos</a></div>'}
 catalogue=function(type){
  if(type!=='academia')return baseCatalogue(type);
  const cats=[...new Set(courses().map(p=>p.cat))];
  return heading('Capacitación especializada','Academia en línea','Desarrolla tus conocimientos en electrónica automotriz desde un entorno de aprendizaje profesional.')+section('<div class="academy-intro"><div><div class="eyebrow">Tu próximo nivel</div><h2>Aprende a tu ritmo.</h2><p>Explora los programas de capacitación, consulta sus requisitos y entra a tu aula virtual cuando tengas una inscripción activa.</p><button class="btn" data-academy-action="my">Ir a mis cursos</button></div><div class="academy-intro-photo"></div></div><div class="academy-benefits">'+[['academy','Capacitación especializada','Programas organizados por módulos y lecciones.'],['shield','Acceso individual','Tu aula estará vinculada a tu cuenta.'],['file','Seguimiento del progreso','Consulta tu avance en cada programa.']].map(([i,t,d])=>'<article>'+icon(i)+'<h3>'+t+'</h3><p>'+d+'</p></article>').join('')+'</div><div class="heading"><div><div class="eyebrow">Catálogo formativo</div><h2>Cursos disponibles</h2><p id="academy-count" class="muted"></p></div></div><div class="shop-filter-panel academy-filters"><label>Buscar curso<input type="search" id="academy-search" placeholder="Nombre o tema del curso…" value="'+esc(search)+'"></label><label>Categoría<select id="academy-cat"><option value="">Todas las categorías</option>'+cats.map(c=>'<option '+(c===cat?'selected':'')+'>'+esc(c)+'</option>').join('')+'</select></label></div><div id="academy-results" class="grid"></div>');
 };
 detail=async function(id){
  const p=state.items.find(x=>x.id===id);if(!p||p.type!=='academia')return baseDetail(id);
  const m=document.querySelector('#modal');m.classList.add('shop-modal');m.innerHTML='<button class="iconbtn close" aria-label="Cerrar" onclick="this.closest(\'dialog\').close()">✕</button><div class="tag">Curso en línea</div><h2>'+esc(p.name)+'</h2><p class="muted">Cargando programa…</p>';m.showModal();
  let c=metadata(p),mods=[],unavailable=false;
  try{if(!c){const r=await db.from('courses').select('id,product_id,instructor,duration_minutes,requirements,syllabus').eq('product_id',p.id).maybeSingle();if(r.error)throw r.error;c=r.data}
   if(c){const r=await db.from('course_modules').select('id,title,position,lessons(id,title,position,duration_seconds,published)').eq('course_id',c.id).order('position');if(r.error)throw r.error;mods=r.data||[]}}
  catch{unavailable=true}
  if(!m.open||m.querySelector('h2')?.textContent!==p.name)return;
  m.innerHTML='<button class="iconbtn close" aria-label="Cerrar" onclick="this.closest(\'dialog\').close()">✕</button><div class="academy-detail-head"><div class="shop-detail-media">'+pic(p)+'</div><div><div class="tag">Curso en línea</div><h2>'+esc(p.name)+'</h2><p class="muted">'+esc(p.desc)+'</p><p>'+esc(c?.instructor||'Instructor por confirmar')+' · '+esc(duration(c?.duration_minutes))+'</p><p class="price">'+currency(p)+'</p><div class="row"><button class="btn" data-academy-action="add" data-academy-id="'+esc(p.id)+'">Agregar al carrito</button><a class="btn secondary" href="'+whats+'?text='+encodeURIComponent('Hola, quisiera información del curso '+p.name)+'" target="_blank" rel="noopener">Consultar</a></div></div></div><div class="academy-detail-program"><h3>Requisitos</h3><p>'+esc(c?.requirements||'Por confirmar con el instructor.')+'</p><h3>Contenido del curso</h3><p>'+esc(c?.syllabus||'El programa detallado se publicará cuando esté disponible.')+'</p>'+ (unavailable?'<p class="muted">No pudimos cargar el contenido del curso completo en este momento.</p>':mods.map((x,i)=>'<details class="details"><summary>Módulo '+(i+1)+' · '+esc(x.title)+'</summary><ul>'+ (x.lessons||[]).filter(l=>l.published).sort((a,b)=>a.position-b.position).map(l=>'<li>'+esc(l.title)+'</li>').join('')+'</ul></details>').join(''))+'</div>';
 };
 const activeEnrollment=id=>state.enrollments.find(e=>e.course_id===id&&e.status==='active');
 async function openRoom(id){
  if(!user||!activeEnrollment(id))return toast('No tienes una inscripción activa en este curso.');
  const owner=user.id,seq=++roomSeq;room={id,owner,loading:true};render();
  try{
   const enrollment=await db.from('enrollments').select('course_id,status,courses(id,product_id,instructor,products(name,image_url))').eq('user_id',owner).eq('course_id',id).eq('status','active').maybeSingle();
   if(enrollment.error||!enrollment.data)throw Error('access');
   const modules=await db.from('course_modules').select('id,title,position,lessons(id,title,description,position,duration_seconds,published)').eq('course_id',id).order('position');
   if(modules.error)throw modules.error;
   const groups=(modules.data||[]).map(m=>({...m,lessons:(m.lessons||[]).filter(l=>l.published).sort((a,b)=>a.position-b.position)}));
   const flat=groups.flatMap(m=>m.lessons),ids=flat.map(l=>l.id);
   const progress=ids.length?await db.from('lesson_progress').select('lesson_id,completed,seconds_watched').eq('user_id',owner).in('lesson_id',ids):{data:[]};
   if(progress.error)throw progress.error;if(seq!==roomSeq||user?.id!==owner)return;
   const completed=new Map((progress.data||[]).map(p=>[p.lesson_id,p]));room={id,owner,course:enrollment.data.courses,groups,flat,completed,selected:(flat.find(l=>!completed.get(l.id)?.completed)||flat[0])?.id};render();
  }catch{if(seq===roomSeq&&user?.id===owner){room={id,owner,error:true};render()}}
 }
 function classroom(){
  if(room.loading)return empty('Cargando aula virtual…');
  if(room.error)return empty('No pudimos abrir el aula. Comprueba tu inscripción y vuelve a intentarlo.');
  const lesson=room.flat.find(x=>x.id===room.selected),done=room.flat.filter(x=>room.completed.get(x.id)?.completed).length,pct=room.flat.length?Math.round(done/room.flat.length*100):0;
  return '<div class="academy-room-head"><div><div class="eyebrow">Aula virtual</div><h2>'+esc(room.course?.products?.name||'Mi curso')+'</h2></div><button class="btn secondary" data-academy-action="back">Volver a mis cursos</button></div><div class="academy-room"><aside class="academy-sidebar"><h3>Contenido del curso</h3><p>'+done+' de '+room.flat.length+' lecciones completadas</p><div class="academy-progress"><span style="width:'+pct+'%"></span></div><b>'+pct+'% completado</b>'+room.groups.map((m,i)=>'<div class="academy-module"><h4>Módulo '+(i+1)+' · '+esc(m.title)+'</h4>'+m.lessons.map(l=>'<button class="academy-lesson '+(l.id===room.selected?'selected':'')+'" data-academy-action="lesson" data-academy-id="'+esc(l.id)+'"><span>'+ (room.completed.get(l.id)?.completed?'✓':'▷')+'</span><span>'+esc(l.title)+'</span></button>').join('')+'</div>').join('')+'</aside><div class="academy-player"><div class="academy-video-placeholder">'+icon('academy')+'<strong>Reproductor privado</strong><p>Los videos estarán disponibles cuando se configure el servicio de reproducción segura.</p></div>'+(lesson?'<div class="academy-lesson-content"><div class="eyebrow">Lección</div><h2>'+esc(lesson.title)+'</h2><p>'+esc(lesson.description||'Contenido de la lección pendiente de publicación.')+'</p><p class="muted">El progreso de video se habilitará junto con el reproductor.</p><div class="row">'+(lesson.description?.trim()?'<button class="btn secondary" data-academy-action="complete" '+(room.completed.get(lesson.id)?.completed?'disabled':'')+'>'+ (room.completed.get(lesson.id)?.completed?'Completada':'Marcar como estudiada')+'</button>':'')+'<button class="btn" data-academy-action="next" '+(room.flat.indexOf(lesson)>=room.flat.length-1?'disabled':'')+'>Siguiente lección</button></div></div>':'<div class="academy-lesson-content"><h3>Todavía no hay lecciones publicadas.</h3></div>')+'</div></div>';
 }
 account=function(){
  if(!user||authBusy||recovery||accountTab!=='cursos')return baseAccount();
  if(room&&(room.owner!==user.id||!activeEnrollment(room.id))){room=null;roomSeq++}
  const content=room?classroom():'<div class="academy-my-head"><div><h3>Mis cursos</h3><p class="muted">Consulta los cursos en los que estás inscrito.</p></div>'+btn('Explorar academia','#academia',true)+'</div>'+(state.enrollments.length?'<div class="academy-my-grid">'+state.enrollments.map(e=>'<article class="academy-my-card">'+icon('academy')+'<div><h3>'+esc(e.courses?.products?.name||'Curso inscrito')+'</h3><p>'+esc(e.status==='active'?'Inscripción activa':'Acceso no disponible')+'</p></div><button class="btn" data-academy-action="open" data-academy-id="'+esc(e.course_id)+'" '+(e.status!=='active'?'disabled':'')+'>Entrar al aula</button></article>').join('')+'</div>':empty('Todavía no tienes cursos inscritos.'));
  return heading('Área privada','Mi cuenta','Gestiona tus compras, formación y servicios técnicos.')+section('<div class="heading"><div><h2>Hola, '+esc(state.profile?.name||user.email)+'</h2><p class="muted">'+esc(user.email)+'</p></div><div class="row">'+(state.admin?btn('Administración','#admin'):'')+'<button class="tab" onclick="logout()">Cerrar sesión</button></div></div>'+tabs([['compras','Mis compras'],['descargas','Descargas'],['cursos','Mis cursos'],['solicitudes','Solicitudes']],accountTab,'setAccount')+content);
 };
 const prevRender=render;render=function(){if(!user&&room){room=null;roomSeq++}prevRender();refreshResults()};
 document.addEventListener('input',e=>{if(e.target.id==='academy-search'){search=e.target.value;refreshResults()}});
 document.addEventListener('change',e=>{if(e.target.id==='academy-cat'){cat=e.target.value;refreshResults()}});
 document.addEventListener('click',async e=>{const b=e.target.closest('[data-academy-action]');if(!b)return;const a=b.dataset.academyAction,id=b.dataset.academyId;
  if(a==='my'){room=null;roomSeq++;accountTab='cursos';location.hash='cuenta';render()}
  else if(a==='detail')detail(id);else if(a==='add')add(id);else if(a==='open')openRoom(id);else if(a==='back'){room=null;roomSeq++;render()}
  else if(room&&!room.loading&&!room.error&&room.owner===user?.id&&activeEnrollment(room.id)){
   if(a==='lesson'&&room.flat.some(l=>l.id===id)){room.selected=id;render()}
   else if(a==='next'){const n=room.flat.findIndex(l=>l.id===room.selected);if(n<room.flat.length-1){room.selected=room.flat[n+1].id;render()}}
   else if(a==='complete'){const l=room.flat.find(x=>x.id===room.selected);if(!l?.description?.trim()||b.disabled)return;const current=room,owner=user.id;b.disabled=true;try{const {error}=await db.from('lesson_progress').upsert({user_id:owner,lesson_id:l.id,completed:true,updated_at:new Date().toISOString()},{onConflict:'user_id,lesson_id'});if(error)throw error;if(room===current&&user?.id===owner){room.completed.set(l.id,{completed:true});render();toast('Lección marcada como estudiada.')}}catch{b.disabled=false;toast('No pudimos guardar el progreso.')}}
  }
 });
 window.addEventListener('hashchange',()=>{if(location.hash==='#academia')loadMetadata();if(location.hash!=='#cuenta'&&room){room=null;roomSeq++}});
 if(location.hash==='#academia')loadMetadata();render();
})();
