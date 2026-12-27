const serviceAreas=[
  {route:'tienda',icon:'tool',title:'Equipamiento profesional',description:'Equipos de diagnóstico, herramientas de programación y software automotriz.',action:'Explorar tienda'},
  {route:'calibraciones',icon:'chip',title:'Centro de calibraciones',description:'Archivos originales, calibraciones y solicitudes técnicas con seguimiento.',action:'Ver calibraciones'},
  {route:'academia',icon:'academy',title:'Academia en línea',description:'Capacitación especializada para desarrollar tus conocimientos en electrónica automotriz.',action:'Explorar cursos'},
];
const serviceCard=area=>`<article class="card"><div class="visual photo ${area.route}" role="img" aria-label="${area.title}"></div><div class="card-body"><span class="tag">${icon(area.icon)}</span><h3>${area.title}</h3><p>${area.description}</p><a class="textlink" href="#${area.route}">${area.action}</a></div></article>`;
function home(){
 const equipment=state.items.filter(p=>p.type==='tienda').slice(0,3);
 const courses=state.items.filter(p=>p.type==='academia').slice(0,3);
 return `<section class="hero"><div class="hero-scan-image" aria-hidden="true"></div><div class="hero-scan-ring" aria-hidden="true"></div><div class="wrap"><div class="hero-copy"><div class="eyebrow">Electrónica automotriz · Capacitación técnica</div><h1>TECNOLOGÍA QUE <em>IMPULSA</em><br>TU TALLER.</h1><p class="desc">Domina la electrónica automotriz con herramientas profesionales, servicios de calibración y capacitación especializada.</p><div class="row">${btn('Explorar tienda','#tienda')}${btn('Conocer la academia','#academia',true)}</div></div></div><div class="hero-caption">Reprogramación y calibración</div></section>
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
 const hashRoute=window.ecuRouteHash().slice(1)||'inicio';
 const route=hashRoute.startsWith('servicio-calibracion/')?'calibraciones':hashRoute.startsWith('curso/')?'academia':hashRoute.startsWith('producto/')?'tienda':hashRoute.startsWith('articulo/')?'blog':hashRoute;
 document.body.dataset.page=route;
 const header=app.querySelector('.pagehead');
 if(header&&['tienda','calibraciones','academia'].includes(route))header.classList.add('cover',route);
 if(hashRoute.startsWith('servicio-calibracion/')){
  document.querySelector('.links a[href="/calibraciones"]')?.classList.add('active');
  const title=header?.querySelector('h1')?.textContent;
  if(title)document.title=window.ecuTitle(hashRoute)||title+' | ECU Fuel Academy';
 }
 const menuButton=document.querySelector('.mobile');menuButton?.setAttribute('aria-expanded','false');
 document.querySelectorAll('.links a').forEach(a=>window.ecuLinkRoute(a)==='#'+route?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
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

/* Replay block entrances when they return to the viewport. */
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
  let route = window.ecuRouteHash() || '#inicio';
  let queued = false;

  const reveal = el => {
    if (el.dataset.scrollReveal !== 'pending') return;
    const key = tracked.get(el);
    if (key) seen.add(key);
    el.dataset.scrollReveal = 'entering';
  };
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const el = entry.target;
      if (!observing.has(el) || !app.contains(el)) return;
      if (entry.isIntersecting) {
        reveal(el);
      } else if (!el.contains(document.activeElement)) {
        seen.delete(tracked.get(el));
        el.dataset.scrollReveal = 'pending';
      }
    });
  });

  const reset = () => {
    seen.clear();
    observer.disconnect();
    observing.clear();
    app.querySelectorAll('[data-scroll-reveal]').forEach(el => delete el.dataset.scrollReveal);
  };

  const scan = () => {
    queued = false;
    const nextRoute = window.ecuRouteHash() || '#inicio';
    if (route !== nextRoute) {
      route = nextRoute;
      reset();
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
      el.style.setProperty('--scroll-direction', index % 2 ? '1' : '-1');
      const siblingIndex = Array.prototype.indexOf.call(el.parentElement.children, el);
      el.style.setProperty('--scroll-delay', Math.min(siblingIndex % 3, 2) * 85 + 'ms');
      el.dataset.scrollReveal = seen.has(key) || el.contains(document.activeElement) ? 'shown' : 'pending';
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
  document.querySelector('#nav')?.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        window.ecuLinkRoute(link) !== (window.ecuRouteHash() || '#inicio')) return;
    event.preventDefault();
    document.querySelector('#nav').classList.remove('open');
    document.querySelector('.mobile')?.setAttribute('aria-expanded','false');
    window.scrollTo({top: 0, behavior: 'instant'});
    reset();
    schedule();
  });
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
      el.dataset.scrollReveal = 'shown';
    }
  });
  scan();
})();

/* Pointer-driven inspection lens, with a touch/keyboard toggle. */
(() => {
  // Download the inspection image only after interaction, never on unrelated pages.
  const desired = new WeakMap(), loaded = new WeakMap();
  const setActive = (hero, active) => {
    desired.set(hero, active);
    if (!active) { hero.dataset.scanActive = 'false'; return; }
    if (loaded.has(hero)) { if (loaded.get(hero) === true) hero.dataset.scanActive = 'true'; return; }
    loaded.set(hero, false);
    const url = '/assets/'+(matchMedia('(max-width:767px)').matches?'mobile/':'')+'hero-internals-hd.webp';
    const img = new Image();
    img.onload = () => {
      loaded.set(hero, true);
      hero.style.setProperty('--hero-interior','url("'+url+'")');
      hero.dataset.scanActive = String(desired.get(hero) === true);
    };
    img.onerror = () => { loaded.delete(hero); hero.dataset.scanActive = 'false'; };
    img.src = url;
  };
  const move = (hero, x, y) => {
    hero.style.setProperty('--scan-x', x);
    hero.style.setProperty('--scan-y', y);
  };
  const pin = hero => hero.dataset.scanPinned === 'true';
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
    const control = false;
    const hero = e.target.closest('.hero');
    if (!hero || (!control && e.target.closest('a,button,input,select,textarea'))) return;
    const bounds = hero.getBoundingClientRect();
    const x = e.clientX - bounds.left, y = e.clientY - bounds.top;
    if (!control && (x < bounds.width * .43 || y < bounds.height * .07 || y > bounds.height * .9)) return;
    const enabled = !pin(hero);
    hero.dataset.scanPinned=String(enabled);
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
  const quoteOnly=p=>p.price==null||p.price===''||!Number.isFinite(Number(p.price));
  const price = (p,n=1) => quoteOnly(p)?'Consultar precio': esc(p.currency||'USD')+' '+numberVe(Number(p.price)*n);
  const count = id => state.cart.filter(x=>x===id).length;
  const courseLocked = p => p.kind==='course' && !selectableDigital(p);
  const available = p => !courseLocked(p)&&(p.kind!=='physical'||p.stock==null||Number(p.stock)>0);
  const canAdd = p => available(p) && (p.kind==='physical'?(p.stock==null?count(p.id)<99:count(p.id)<Number(p.stock)):count(p.id)===0);
  const status = p => courseLocked(p)?'Inscripciones próximamente':p.kind!=='physical'?'Producto digital':p.stock==null?'Consultar disponibilidad':Number(p.stock)>0?'Disponible':'Agotado';
  const picture = (p,preview=true) => typeof p.image_url==='string' && /^https:\/\/[^\s]+$/i.test(p.image_url)?ecuCatalogImage(p,preview):icon(p.icon);
  const action = (label, name, id, extra='') => '<button type="button" class="'+(name==='add'?'btn':'btn secondary')+'" data-shop-action="'+name+'" data-shop-id="'+esc(id)+'" '+extra+'>'+label+'</button>';
  const products = () => state.items.filter(p=>p.type==='tienda');
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  function card(p){
    return '<article class="card shop-product"><button class="shop-product-media" data-shop-action="detail" data-shop-id="'+esc(p.id)+'" aria-label="Ver '+esc(p.name)+'">'+picture(p)+'<span class="shop-stock '+(available(p)?'':'sold')+'">'+esc(status(p))+'</span></button><div class="card-body"><span class="tag">'+esc(p.cat)+'</span><h3>'+esc(p.name)+'</h3><p class="shop-desc">'+esc(p.desc)+'</p><div class="shop-card-end"><p class="price">'+price(p)+'</p><div class="shop-product-actions">'+(paypalDigital(p)?paypalBuyButton(p):action('Consultar','add',p.id,!canAdd(p)?'disabled':''))+(window.ecuProductPath(p.slug)?'<a class="btn secondary" href="'+esc(window.ecuProductPath(p.slug))+'" aria-label="Ver detalles de '+esc(p.name)+'">Ver detalles</a>':action('Ver detalles','detail',p.id))+'</div></div></div></article>';
  }
  function filtered(){
    const list=products().filter(p=>(!filters.kind||p.kind===filters.kind)&&(!filters.category||p.cat===filters.category)&&(!filters.available||available(p))&&norm(p.name+' '+p.desc+' '+p.cat).includes(norm(filters.q)));
    if(filters.sort==='name')list.sort((a,b)=>a.name.localeCompare(b.name,'es'));
    else list.sort((a,b)=>Number(quoteOnly(a))-Number(quoteOnly(b))||String(a.currency).localeCompare(String(b.currency))+(a.currency===b.currency?(filters.sort==='low'?a.price-b.price:b.price-a.price):0));
    return list;
  }
  const emptyStore = () => '<div class="shop-empty">'+icon('tool')+'<h3>'+ (products().length?'No encontramos productos con esos filtros':'Estamos preparando el catálogo')+'</h3><p>'+ (products().length?'Intenta con otra búsqueda o cambia los filtros.':'Los equipos y el software estarán disponibles cuando se publiquen. Mientras tanto, consulta con nuestro equipo.')+'</p>'+ (products().length?'<button class="btn secondary" data-shop-action="reset">Restablecer filtros</button>':'<a class="btn" href="'+whats+'" target="_blank" rel="noopener">Consultar por WhatsApp</a>')+'</div>';
  const kindCard=(kind,title,desc,ico)=>'<button type="button" class="shop-kind '+(filters.kind===kind?'selected':'')+'" data-shop-action="kind" data-shop-id="'+kind+'" aria-pressed="'+(filters.kind===kind)+'"><span class="shop-kind-icon">'+icon(ico)+'</span><span><b>'+title+'</b><small>'+desc+'</small></span><span class="shop-arrow" aria-hidden="true">›</span></button>';
  catalogue = function(type) {
    if(type!=='tienda')return previousCatalogue(type);
    const cats=[...new Set(products().filter(p=>!filters.kind||p.kind===filters.kind).map(p=>p.cat))].sort();
    if(filters.category&&!cats.includes(filters.category))filters.category='';
    return heading('Tienda profesional','Equipamiento y software','Encuentra herramientas de diagnóstico, programación y software para tu taller.')+
      '<section class="section shop-section"><div class="wrap"><div class="shop-kinds">'+kindCard('','Todo el catálogo','Explora todas las soluciones','chip')+kindCard('physical','Equipos y herramientas','Diagnóstico y programación','tool')+kindCard('software','Software automotriz','Soluciones digitales','code')+'</div><div class="shop-filter-panel"><label class="shop-search"><span>Buscar producto</span><input type="search" id="shop-query" placeholder="Nombre, categoría o descripción…" value="'+esc(filters.q)+'"></label><label>Categoría<select id="shop-category"><option value="">Todas las categorías</option>'+cats.map(c=>'<option '+(c===filters.category?'selected':'')+'>'+esc(c)+'</option>').join('')+'</select></label><label>Ordenar por<select id="shop-sort"><option value="name" '+(filters.sort==='name'?'selected':'')+'>Nombre de la A a la Z</option><option value="low" '+(filters.sort==='low'?'selected':'')+'>Menor precio</option><option value="high" '+(filters.sort==='high'?'selected':'')+'>Mayor precio</option></select></label><label class="shop-check"><input id="shop-available" type="checkbox" '+(filters.available?'checked':'')+'> Disponibles</label></div><div class="shop-result-bar"><span id="shop-count" aria-live="polite"></span><button class="shop-reset" data-shop-action="reset">Restablecer filtros</button></div><h2 class="ecu-sr-only">Catálogo de productos</h2><div class="grid shop-grid" id="shop-results"></div><div class="shop-support"><div>'+icon('shield')+'<strong>Respaldo profesional</strong><p>Consulta las condiciones de garantía con nuestro equipo.</p></div><div>'+icon('tool')+'<strong>Asesoramiento técnico</strong><p>Te ayudamos a elegir el equipo correcto.</p></div><div>'+icon('mail')+'<strong>Compra asistida</strong><p>Confirma disponibilidad y entrega por WhatsApp.</p></div></div></div></section>';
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
    m.innerHTML='<button class="iconbtn close" aria-label="Cerrar" onclick="this.closest(\'dialog\').close()">✕</button><div class="shop-detail"><div class="shop-detail-media">'+picture(p,false)+'</div><div><div class="tag">'+esc(p.cat)+'</div><h2>'+esc(p.name)+'</h2><span class="shop-detail-status">'+esc(status(p))+'</span><p class="shop-detail-desc">'+esc(p.desc||'Consulta los detalles técnicos con nuestro equipo.')+'</p><p class="price">'+price(p)+'</p><div class="row">'+(selectableDigital(p)?paypalBuyButton(p):action('Agregar para consultar','add',p.id,!canAdd(p)?'disabled':''))+'<a class="btn secondary" href="'+whats+'?text='+encodeURIComponent('Hola, me interesa comprar '+p.name+'. ¿Me pueden confirmar el precio y la disponibilidad?')+'" target="_blank" rel="noopener">Consultar por WhatsApp</a></div><p class="muted">Confirma compatibilidad, disponibilidad y condiciones antes de comprar.</p></div></div>';m.showModal();
  };
  document.querySelector('#modal').addEventListener('close',()=>document.querySelector('#modal').classList.remove('shop-modal'));
  add=function(id){
    const p=state.items.find(x=>x.id===id);if(p&&courseLocked(p)){toast('Las inscripciones de este curso aún no están habilitadas.');return}if(!p||!canAdd(p)){toast('No hay más unidades disponibles para este artículo.');return}
    state.cart.push(id);persist();window.ecuAnalytics?.track('cart_item_added');update();const m=document.querySelector('#modal');if(m.open)m.close();updateResults();toast('Producto agregado al carrito.');
  };
  const grouped=()=>[...new Set(state.cart)].map(id=>({id,p:state.items.find(x=>x.id===id),qty:count(id)}));
  const pendingPrice=rows=>rows.some(({p})=>!p||quoteOnly(p));
  const totals=rows=>{if(pendingPrice(rows))return [];const t={};rows.forEach(({p,qty})=>{if(p)t[p.currency||'USD']=(t[p.currency||'USD']||0)+Number(p.price)*qty});return Object.entries(t)};
  const valid=rows=>rows.length&&rows.every(({p,qty})=>p&&available(p)&&(p.kind==='physical'?(p.stock==null||qty<=Number(p.stock)):qty===1));
  function quoteLink(rows){
    const message=['Hola, quisiera consultar la compra de estos artículos de ECU Fuel Academy:',...rows.map(({p,qty})=>qty+' × '+p.name+' — '+(quoteOnly(p)?'Precio por confirmar':String(p.currency||'USD')+' '+numberVe(Number(p.price)*qty))),pendingPrice(rows)?'Total por confirmar':'Total estimado: '+totals(rows).map(([c,n])=>c+' '+numberVe(n)).join(' / '),'¿Podrían confirmar disponibilidad, envío y forma de pago?'].join('\n');return whats+'?text='+encodeURIComponent(message);
  }
  cart=function(){
    const rows=grouped(),online=rows.length>0&&rows.every(({p,qty})=>qty===1&&paypalEligible(p));
    return heading('Tienda','Mi carrito',online?'Revisa tus artículos y continúa al pago seguro.':'Revisa tus artículos y coordina el pedido con nuestro equipo.')+section(rows.length?'<div class="shop-cart"><div class="shop-cart-list">'+rows.map(({id,p,qty})=>'<article class="shop-cart-item"><div class="shop-thumb">'+(p?picture(p):icon('tool'))+'</div><div class="shop-cart-name"><span class="tag">'+esc(p?.cat||'No disponible')+'</span><h3>'+esc(p?.name||'Producto no disponible')+'</h3><small>'+esc(p?status(p):'Quita este producto para continuar')+'</small></div><div class="shop-quantity"><button data-shop-action="minus" data-shop-id="'+esc(id)+'" aria-label="Reducir cantidad">−</button><b>'+qty+'</b><button data-shop-action="add" data-shop-id="'+esc(id)+'" aria-label="Aumentar cantidad" '+(!p||!canAdd(p)?'disabled':'')+'>+</button></div><div class="shop-cart-price">'+(p?price(p,qty):'—')+'<button data-shop-action="remove" data-shop-id="'+esc(id)+'">Quitar</button></div></article>').join('')+'</div><aside class="shop-summary"><div class="eyebrow">Resumen</div><h2>Tu selección</h2><p>'+state.cart.length+(state.cart.length===1?' artículo':' artículos')+'</p>'+(pendingPrice(rows)?'<p><strong>Total por confirmar</strong></p>':'')+totals(rows).map(([c,n])=>'<div class="shop-total"><span>Total '+esc(c)+'</span><strong>'+esc(c)+' '+numberVe(n)+'</strong></div>').join('')+(valid(rows)?(user?'<button class="btn" data-shop-action="ask">Solicitar cotización</button><p role="status" id="ask-result">Te responderemos en Mi cuenta · Mis compras.</p>':'<a href="#cuenta" class="btn">'+(online?'Inicia sesión para comprar':'Ingresa para solicitar una cotización')+'</a>')+'<a class="btn secondary" style="margin-top:12px" href="'+esc(quoteLink(rows))+'" target="_blank" rel="noopener">Consultar el pedido por WhatsApp</a>':'<p class="shop-cart-warning">Revisa los productos no disponibles antes de continuar.</p>')+'<p class="shop-summary-note">'+(rows.some(({p})=>p&&p.price!=null&&Number(p.price)===0)?'Los artículos con precio USD 0,00 están pendientes de tarifa definitiva. Puedes solicitar confirmación; no se efectuará ningún cobro ni se concederá acceso automático.':'Los importes son referenciales. No se realiza ningún cobro ni se registra un pedido hasta confirmar las condiciones con el equipo.')+'</p>'+btn('Seguir explorando','#tienda',true)+'</aside></div>':'<div class="shop-empty">'+icon('cart')+'<h3>Tu carrito está vacío</h3><p>Agrega los productos que te interesan desde el catálogo.</p>'+btn('Explorar tienda','#tienda')+'</div>');
  };
  removeCart=function(i){state.cart.splice(i,1);persist();render()};
  document.addEventListener('input',e=>{if(e.target.id==='shop-query'){filters.q=e.target.value;updateResults()}});
  document.addEventListener('change',e=>{const key={'shop-category':'category','shop-sort':'sort','shop-available':'available'}[e.target.id];if(key){filters[key]=key==='available'?e.target.checked:e.target.value;updateResults()}});
  document.addEventListener('click',e=>{const b=e.target.closest('[data-shop-action]');if(!b)return;const name=b.dataset.shopAction,id=b.dataset.shopId;
    if(name==='ask'){
      if(b.disabled||!user)return;
      const rows=grouped(), result=document.getElementById('ask-result');
      if(!result||!valid(rows))return;
      b.disabled=true;result.textContent='Enviando consulta…';
      db.from('shop_inquiries').insert({items:rows.map(({id,qty})=>({id,qty}))}).select('id').single().then(({data,error})=>{
        if(error)throw error;
        b.textContent='Consulta enviada';
        result.innerHTML='Consulta #'+esc(data.id.slice(0,8))+' registrada. <button class="btn secondary" onclick="accountTab=&#39;compras&#39;;location.hash=&#39;cuenta&#39;">Ver mis consultas</button>';
      }).catch(err=>{b.disabled=false;result.textContent=err.message==='Wait 30 seconds'?'Espera 30 segundos antes de enviar otra consulta.':'No se pudo confirmar el envío. Revisa Mis compras y la disponibilidad de los productos.'});
      return
    }
    if(b.disabled)return;
    if(name==='buy'){
      const p=state.items.find(x=>x.id===id);
      if(!selectableDigital(p)){toast('Este artículo aún requiere confirmación de precio.');return}
      if(!count(id)){if(!canAdd(p))return;add(id)}
      const modal=document.querySelector('#modal');if(modal?.open)modal.close();
      if(window.ecuRouteHash()==='#carrito')render();else location.hash='carrito';
      return
    }
    if(name==='detail')detail(id);else if(name==='add'){add(id);if(window.ecuRouteHash()==='#carrito')render()}else if(name==='minus'){const i=state.cart.indexOf(id);if(i>=0)removeCart(i)}else if(name==='remove'){state.cart=state.cart.filter(x=>x!==id);persist();render()}else if(name==='kind'){filters.kind=id;filters.category='';render()}else if(name==='reset'){Object.assign(filters,{kind:'',category:'',q:'',sort:'name',available:false});render()}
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
 catalogue=function(type,renderSections=()=> ''){
  if(type!=='calibraciones')return previousCatalogue(type);
  const items=state.items.filter(p=>p.type==='calibraciones'),cats=[...new Set(items.map(p=>p.cat))];
  return heading('Centro de calibraciones','Servicios de calibración','Solicita una evaluación técnica, consulta el catálogo y sigue el estado de tu trabajo.')+
  section('<div class="tech-overview"><div><div class="eyebrow">Centro de calibraciones</div><h2>Servicio personalizado</h2><p>Envía los datos de tu vehículo y describe el servicio que necesitas. Nuestro equipo revisará cada solicitud y te enviará una cotización.</p><div class="row">'+btn('Solicitar calibración','#solicitud')+'<button type="button" class="btn secondary" data-tech-action="my">Mis solicitudes</button></div></div><div class="tech-overview-image"></div></div><div class="tech-info-grid">'+card('file','01 · Solicita','Completa los datos del vehículo y tu consulta.')+card('shield','02 · Evalúa','Recibe una respuesta y cotización del equipo.')+card('chip','03 · Sigue el trabajo','Consulta el estado desde tu área privada.')+'</div>'+renderSections()+'<div class="heading"><div><div class="eyebrow">Catálogo técnico</div><h2>Archivos y servicios publicados</h2><p class="muted">'+items.length+' resultados</p></div></div><div class="filters"><input class="search" id="search" aria-label="Buscar archivos y servicios" placeholder="Buscar archivos y servicios…" oninput="filterItems(\'calibraciones\')"><select id="category" aria-label="Filtrar por categoría" onchange="filterItems(\'calibraciones\')"><option value="">Todas las categorías</option>'+cats.map(c=>'<option>'+esc(c)+'</option>').join('')+'</select></div><div id="results" class="grid">'+items.map(catalogCard).join('')+'</div>');
 };
 requestPage=function(){
  const h=heading('Centro de calibraciones','Nueva solicitud técnica','Completa los datos para que nuestro equipo pueda evaluar tu consulta.');
  if(authBusy)return h+section(empty('Cargando sesión…'));
  if(!user)return h+section('<div class="tech-login"><div class="tech-login-icon">'+icon('shield')+'</div><h2>Ingresa a tu cuenta</h2><p>Inicia sesión o regístrate para enviar solicitudes, recibir cotizaciones y consultar el estado de cada trabajo.</p><div class="row">'+btn('Iniciar sesión','#cuenta')+btn('Volver a calibraciones','#calibraciones',true)+'</div></div>');
  return h+section('<div class="tech-form-layout"><form class="formbox tech-form" onsubmit="sendRequest(event)"><div class="tech-form-heading"><span>01</span><div><h2>Datos del vehículo</h2><p>Identifica el vehículo para la evaluación.</p></div></div><div class="formgrid">'+textField('Marca *','marca','required maxlength="100" placeholder="Ej. Ford"')+textField('Modelo *','modelo','required maxlength="100"')+textField('Año','anio','type="number" min="1900" max="2100" step="1"')+(matchMedia('(max-width: 850px)').matches?'<label class="field">Motor<textarea name="motor" rows="3" maxlength="100" spellcheck="false"></textarea></label>':textField('Motor','motor','maxlength="100"'))+textField('Identificación de ECU','ecu','maxlength="120"')+'</div><div class="tech-form-heading"><span>02</span><div><h2>Identificación y lectura de la ECU</h2><p>Completa los identificadores de la calibración y de la lectura original.</p></div></div><div class="formgrid">'+textField('Número de calibración *','calibration_number','required maxlength="120" spellcheck="false" autocomplete="off" placeholder="Número de calibración"')+textField('Número de hardware *','hardware_number','required maxlength="120" spellcheck="false" autocomplete="off" placeholder="Número de hardware"')+textField('¿Qué herramienta usaste para leerlo? *','read_tool','required maxlength="120" placeholder="Nombre y modelo de la herramienta"')+'</div><div class="tech-form-heading"><span>03</span><div><h2>Consulta técnica</h2><p>Describe lo que necesitas para que podamos evaluarlo.</p></div></div><label class="field">Descripción del trabajo *<textarea name="detalle" rows="6" minlength="10" maxlength="3000" required placeholder="Describe tu consulta, síntomas o servicio solicitado…"></textarea></label><div class="tech-file-placeholder">'+icon('file')+'<div><b>Archivos de la solicitud</b><p>Adjunta el archivo original de forma privada (opcional, hasta 3 MB).</p><input name="attachment" type="file" aria-label="Archivo original"></div></div><p class="tech-form-error" role="alert" hidden></p><div class="row"><button class="btn" type="submit">Enviar solicitud</button>'+btn('Cancelar','#calibraciones',true)+'</div></form><aside class="tech-aside"><div class="eyebrow">Tu solicitud</div><h2>Qué sucede después</h2>'+['Recibimos tus datos.','Evaluamos el trabajo.','Te comunicamos la cotización.','Actualizamos el estado de tu solicitud.'].map((s,i)=>'<div class="tech-aside-step"><b>0'+(i+1)+'</b><span>'+s+'</span></div>').join('')+'<p>Al enviar no se realiza ningún cobro. El servicio queda sujeto a evaluación y confirmación.</p></aside></div>');
 };
 sendRequest=async function(e){
  e.preventDefault();const form=e.target;if(!user||form.dataset.sending==='true')return;
  const d=Object.fromEntries(new FormData(form)),b=form.querySelector('button[type=submit]'),errorText=form.querySelector('.tech-form-error');
  const file=d.attachment;
  const val=k=>String(d[k]||'').trim();const year=val('anio')?Number(val('anio')):null;
  const fail=msg=>{errorText.hidden=false;errorText.textContent=msg};
  if(!val('marca')||!val('modelo')||val('detalle').length<10||(year!==null&&(!Number.isInteger(year)||year<1900||year>2100))){fail('Revisa los datos obligatorios y el año del vehículo.');return}
  if(['calibration_number','hardware_number','read_tool'].some(k=>!val(k)||val(k).length>120)){fail('Completa el número de calibración, el número de hardware y la herramienta utilizada para la lectura.');return}
  if(file?.name&&(!file.size||file.size>3*1024*1024||file.name.length>180)){fail('Elige un archivo de hasta 3 MB y un nombre de hasta 180 caracteres.');return}
  form.dataset.sending='true';b.disabled=true;b.textContent='Enviando…';errorText.hidden=true;
  try{
   const {data,error}=await db.from('technical_requests').insert({user_id:user.id,garage_id:val('garage_id')||null,vehicle_make:val('marca'),vehicle_model:val('modelo'),vehicle_year:year,engine:val('motor')||null,ecu:val('ecu')||null,calibration_number:val('calibration_number'),hardware_number:val('hardware_number'),read_tool:val('read_tool'),description:[val('calibrationService')&&'Servicio solicitado: '+val('calibrationService'),val('detalle')].filter(Boolean).join('\n\n')}).select('*').single();
   if(error)throw error;
   window.ecuAnalytics?.track('calibration_request_submitted');
   state.requests=[data,...state.requests.filter(r=>r.id!==data.id)];
   let attachError=false;
   if(file?.name){
    try{
     const encoded=await new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>resolve(String(reader.result).split(',')[1]);
      reader.onerror=reject;
      reader.readAsDataURL(file);
     });
     await requestFileAction({action:'upload',requestId:data.id,purpose:'input',name:file.name,data:encoded});
    }catch{attachError=true}
   }
   accountTab='solicitudes';location.hash='cuenta';
   toast(attachError?'Solicitud registrada. Abre su detalle para volver a adjuntar el archivo.':'Solicitud registrada correctamente.');
  }catch(err){fail('No pudimos registrar la solicitud. Revisa tu conexión e inténtalo de nuevo.');form.dataset.sending='false';b.disabled=false;b.textContent='Enviar solicitud'}
 };
 requestsTable=function(isAdmin=false){
  const rows=[...(isAdmin?adminRequests:state.requests)].sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
  if(isAdmin)return '<div class="tech-admin-head"><h3>Solicitudes técnicas</h3><input type="search" id="tech-admin-search" placeholder="Buscar referencia, vehículo o estado" aria-label="Buscar solicitudes"></div><div class="tablebox"><table><thead><tr><th>Referencia</th><th>Vehículo</th><th>Estado</th><th>Cotización</th><th>Fecha</th><th>Acción</th></tr></thead><tbody>'+rows.map(r=>'<tr data-tech-record><td>#'+esc(ref(r))+'</td><td>'+esc(vehicle(r))+'</td><td><span class="tech-badge">'+esc(label(r.status))+'</span></td><td>'+quote(r)+'</td><td>'+esc(date(r.created_at))+'</td><td><button class="tab" data-tech-action="manage" data-tech-id="'+esc(r.id)+'">Gestionar</button></td></tr>').join('')+'</tbody></table>'+(!rows.length?empty('Todavía no hay solicitudes técnicas.'):'')+'</div>';
  return '<div class="tech-account-head"><div><h3>Mis solicitudes</h3><p class="muted">Consulta las novedades de cada trabajo.</p></div>'+btn('Nueva solicitud','#solicitud')+'</div>'+(rows.length?'<div class="tech-request-list">'+rows.map(r=>'<article class="tech-request-card"><div class="tech-request-title"><div><small>Solicitud #'+esc(ref(r))+' · '+esc(date(r.created_at))+'</small><h3>'+esc(vehicle(r))+'</h3></div><span class="tech-badge">'+esc(label(r.status))+'</span></div>'+progress(r)+'<div class="tech-request-bottom"><div><small>Cotización</small><strong>'+quote(r)+'</strong></div><button class="btn secondary" data-tech-action="view" data-tech-id="'+esc(r.id)+'">Ver detalle</button></div></article>').join('')+'</div>':empty('Todavía no tienes solicitudes técnicas.'));
 };
 function estimatePanel(m,r){
  const box=document.createElement('section');
  m.querySelector('[data-request-history]').before(box);
  if(r.status==='accepted'){box.textContent='Cotización aceptada. El equipo coordinará contigo el inicio del trabajo.';return}
  if(r.status!=='quoted'||r.quote_amount==null)return;
  box.innerHTML='<p>Al aceptar, autorizas el trabajo por el monto indicado. No se realizará ningún cobro automático.</p><div class="row" style="flex-wrap:wrap"><button class="btn" type="button" data-choice="yes">Aceptar cotización</button><button class="btn secondary" type="button" data-choice="review">Solicitar revisión</button></div><p role="status"></p>';
  box.onclick=async e=>{
   const button=e.target.closest('[data-choice]');if(!button||button.disabled)return;
   const approve=button.dataset.choice==='yes';
   if(!confirm((approve?'¿Aceptar la cotización de ':'¿Solicitar una revisión de la cotización de ')+r.quote_currency+' '+numberVe(r.quote_amount)+'?'))return;
   box.querySelectorAll('button').forEach(b=>b.disabled=true);
   const out=box.querySelector('[role=status]');out.textContent='Guardando tu respuesta…';
   const owner=user?.id;
   try{
    const res=await db.rpc('respond_estimate',{ticket_id:r.id,expected_amount:r.quote_amount,expected_currency:r.quote_currency,expected_time:r.updated_at,approve});
    if(res.error)throw res.error;
    if(!owner||user?.id!==owner)return;
    r.status=res.data;
    const current=state.requests.find(x=>x.id===r.id);if(current)current.status=res.data;
    const fresh=await db.from('technical_requests').select('*').eq('id',r.id).maybeSingle();
    if(user?.id!==owner)return;
    if(fresh.data&&current)Object.assign(current,fresh.data);
    if(box.isConnected&&m.open){m.close();showRequest(fresh.data||r)}
    if(window.ecuRouteHash()==='#cuenta')render();
    toast(approve?'Cotización aceptada.':'Revisión solicitada. Puedes agregar detalles en el chat.');
   }catch{out.textContent='No pudimos confirmar la respuesta. Actualiza tu cuenta y verifica la cotización vigente.'}
  }
 }
 function requestIdentifiers(r){
  return '<div class="tech-identifiers"><h3>Identificación y lectura de la ECU</h3><dl>'+[['Número de calibración',r.calibration_number],['Número de hardware',r.hardware_number],['Herramienta de lectura',r.read_tool]].map(([label,value])=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(value||'No informado')+'</dd></div>').join('')+'</dl></div>';
 }
 function showRequest(r){
  const m=document.querySelector('#modal');
  m.innerHTML='<button class="iconbtn close" aria-label="Cerrar" onclick="this.closest(\'dialog\').close()">✕</button><div class="eyebrow">Solicitud #'+esc(ref(r))+'</div><h2>'+esc(vehicle(r))+'</h2><span class="tech-badge">'+esc(label(r.status))+'</span><p class="muted">Motor: '+esc(r.engine||'No informado')+' · ECU: '+esc(r.ecu||'No informada')+'</p>'+requestIdentifiers(r)+'<h3>Descripción</h3><p class="tech-modal-description">'+esc(r.description)+'</p><h3>Cotización: '+quote(r)+'</h3><p class="muted">Actualizada: ' +esc(date(r.updated_at))+'</p><div data-request-history aria-live="polite"></div><a class="btn" href="'+whats+'?text='+encodeURIComponent('Hola, quisiera consultar sobre mi solicitud #'+ref(r))+'" target="_blank" rel="noopener">Consultar por WhatsApp</a>';m.showModal();estimatePanel(m,r);loadRequestHistory(r.id,m.querySelector('[data-request-history]'));setupRequestFiles(m,r.id,false);
 }
 editRequest=function(id){
  if(!state.admin)return;const r=adminRequests.find(x=>x.id===id);if(!r)return;
  const m=document.querySelector('#modal');
  m.innerHTML='<button class="iconbtn close" aria-label="Cerrar" onclick="this.closest(\'dialog\').close()">✕</button><div class="eyebrow">Solicitud #'+esc(ref(r))+'</div><h2>'+esc(vehicle(r))+'</h2><p class="muted">Motor: '+esc(r.engine||'—')+' · ECU: '+esc(r.ecu||'—')+'</p>'+requestIdentifiers(r)+'<h3>Descripción</h3><p class="tech-modal-description">'+esc(r.description)+'</p><div data-request-history aria-live="polite"></div><form onsubmit="saveRequest(event,\''+esc(r.id)+'\')"><label class="field">Estado<select name="status">'+[...steps,'cancelled'].filter(s=>s===r.status||(s!=='accepted'&&(s!=='processing'||r.status==='accepted')&&(s!=='delivered'||r.status==='processing'))).map(s=>'<option value="'+s+'" '+(s===r.status?'selected':'')+'>'+label(s)+'</option>').join('')+'</select></label><div class="formgrid"><label class="field">Cotización<input name="quote" type="number" min="0" step=".01" value="'+esc(r.quote_amount??'')+'"></label><label class="field">Moneda<input name="currency" pattern="[A-Z]{3}" maxlength="3" value="'+esc(r.quote_currency||'USD')+'" required></label></div><p class="muted">La aceptación corresponde al cliente. Para cambiar un monto, vuelve a cotizar. Adjunta el archivo final antes de marcar la entrega.</p><p data-save-error role="alert"></p><button class="btn" type="submit">Guardar cambios</button></form>';m.showModal();loadRequestHistory(r.id,m.querySelector('[data-request-history]'));setupRequestFiles(m,r.id,true);
 };
 saveRequest=async function(e,id){
  e.preventDefault();if(!state.admin||!adminRequests.some(r=>r.id===id))return;const form=e.target,b=form.querySelector('button[type=submit]');if(b.disabled)return;const d=Object.fromEntries(new FormData(form));if(![...steps,'cancelled'].includes(d.status))return;
  const amount=d.quote===''?null:Number(d.quote);if(amount!==null&&(!Number.isFinite(amount)||amount<0))return;if(d.status==='quoted'&&amount===null){toast('Ingresa la cotización antes de marcar como cotizada.');return}
  b.disabled=true;
  const original=adminRequests.find(x=>x.id===id);try{const {error}=await db.from('technical_requests').update({status:d.status,quote_amount:amount,quote_currency:d.currency,updated_at:new Date().toISOString()}).eq('id',id).eq('updated_at',original.updated_at).select('id').single();if(error)throw error;document.querySelector('#modal').close();await loadAdmin(true);toast('Solicitud actualizada.')}catch(err){b.disabled=false;form.querySelector('[data-save-error]').textContent=err.message==='Delivery file required'?'Adjunta el archivo de entrega antes de finalizar.':err.message==='New quote required'?'Selecciona Cotizada para solicitar una nueva aprobación.':'Actualiza el panel y verifica el estado vigente antes de guardar.'}
 };
 document.addEventListener('click',e=>{const el=e.target.closest('[data-tech-action]');if(!el)return;const action=el.dataset.techAction,id=el.dataset.techId;if(action==='my'){accountTab='solicitudes';location.hash='cuenta'}else if(action==='view'){const r=state.requests.find(x=>x.id===id);if(r)showRequest(r)}else if(action==='manage')editRequest(id)});
 document.addEventListener('input',e=>{if(e.target.id==='tech-admin-search'){const q=e.target.value.toLowerCase();document.querySelectorAll('[data-tech-record]').forEach(r=>r.hidden=!r.textContent.toLowerCase().includes(q))}});
 render();
})();

/* Academy catalog and enrolled student workspace. Video delivery stays disabled until signed playback is configured. */
(() => {
 const baseCatalogue=catalogue,baseDetail=detail,baseAccount=account;
 const duration=n=>n==null?'Duración por confirmar':Number(n)<60?Number(n)+' min':Math.floor(Number(n)/60)+' h '+(Number(n)%60?Number(n)%60+' min':'');
 const locked=p=>!selectableDigital(p);
 const currency=p=>p.price==null?'Precio por confirmar':esc(p.currency||'USD')+' '+numberVe(p.price);
 const pic=(p,preview=true)=>p&&typeof p.image_url==='string'&&/^https:\/\/[^\s]+$/i.test(p.image_url)?ecuCatalogImage(p,preview):'<div class="academy-card-fallback">'+icon('academy')+'</div>';
 const courses=()=>state.items.filter(p=>p.type==='academia');
 let search='',cat='',courseData=[],metadataLoad=false,metaError=false,room=null,roomSeq=0;
 async function loadMetadata(){
  if(metadataLoad)return;metadataLoad=true;
  try{const {data,error}=await db.from('courses').select('id,product_id,instructor,duration_minutes,requirements,syllabus');if(error)throw error;courseData=data||[];metaError=false;}catch{metaError=true;}finally{metadataLoad=false;if(window.ecuRouteHash()==='#academia')render()}
 }
 const metadata=p=>courseData.find(c=>c.product_id===p.id);
 const courseCard=p=>{const c=metadata(p),isLocked=locked(p),summary=(p.desc||'Consulta el programa del curso.').replace(/^Formación en línea\s*·\s*/i,'').replace(/\s+organizadas? en\s+/i,' · ').replace(/\.$/,'');return '<article class="card academy-course"><div class="academy-course-media">'+pic(p)+'<span class="academy-course-format">EN LÍNEA</span></div><div class="card-body"><h3>'+esc(p.name)+'</h3><p class="academy-excerpt">'+esc(summary)+'</p>'+((c?.instructor||c?.duration_minutes)?'<div class="academy-meta">'+(c?.instructor?icon('academy')+' '+esc(c.instructor):'')+(c?.duration_minutes?'<span>'+esc(duration(c.duration_minutes))+'</span>':'')+'</div>':'')+'<div class="academy-card-bottom">'+(!isLocked?'<strong class="price">'+currency(p)+'</strong>':'')+((window.ecuCoursePath(p.slug))?'<a class="btn secondary" href="'+esc(window.ecuCoursePath(p.slug))+'" aria-label="Ver programa de '+esc(p.name)+'">Ver programa</a>':'<button type="button" class="btn secondary" data-academy-action="detail" data-academy-id="'+esc(p.id)+'" aria-label="Ver programa de '+esc(p.name)+'">Ver programa</button>')+'</div>'+(!isLocked?paypalBuyButton(p):'<button type="button" class="btn secondary academy-locked" disabled aria-disabled="true" title="Inscripciones próximamente">'+icon('shield')+' Inscripción bloqueada</button>')+'</div></article>'};
 const list=()=>courses().filter(p=>(!cat||p.cat===cat)&&String(p.name+' '+p.desc+' '+p.cat).toLowerCase().includes(search.toLowerCase()));
 function refreshResults(){const out=document.querySelector('#academy-results');if(!out)return;const rows=list();document.querySelector('#academy-count').textContent=rows.length+' '+(rows.length===1?'curso':'cursos');out.innerHTML=rows.length?rows.map(courseCard).join(''):'<div class="shop-empty">'+icon('academy')+'<h3>'+(courses().length?'No encontramos cursos con esos filtros':'Pronto estarán disponibles nuestros cursos')+'</h3><p>'+(courses().length?'Intenta con otra búsqueda.':'Estamos preparando los programas de capacitación. Consulta con nuestro equipo para conocer las novedades.')+'</p><a class="btn secondary" href="'+whats+'" target="_blank" rel="noopener">Consultar por los cursos</a></div>'}
 catalogue=function(type,...args){
  if(type!=='academia')return baseCatalogue(type,...args);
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
  m.innerHTML='<button class="iconbtn close" aria-label="Cerrar" onclick="this.closest(\'dialog\').close()">✕</button><div class="academy-detail-head"><div class="shop-detail-media">'+pic(p,false)+'</div><div><div class="tag">Curso en línea</div><h2>'+esc(p.name)+'</h2><p class="muted">'+esc(p.desc)+'</p><p>'+esc(c?.instructor||'Instructor por confirmar')+' · '+esc(duration(c?.duration_minutes))+'</p><p class="price">'+currency(p)+'</p><div class="row">'+(locked(p)?'<button class="btn" type="button" disabled aria-disabled="true">'+icon('shield')+' Inscripción bloqueada</button>':paypalBuyButton(p))+'<a class="btn secondary" href="'+whats+'?text='+encodeURIComponent('Hola, quisiera información del curso '+p.name)+'" target="_blank" rel="noopener">Consultar</a></div></div></div><div class="academy-detail-program">'+(locked(p)?'<p class="muted">Las inscripciones se habilitarán cuando esté disponible el método de pago. Por ahora puedes consultar el programa.</p>':'')+'<h3>Requisitos</h3><p>'+esc(c?.requirements||'Por confirmar con el instructor.')+'</p><h3>Contenido del curso</h3><p>'+esc(c?.syllabus||'El programa detallado se publicará cuando esté disponible.')+'</p>'+ (unavailable?'<p class="muted">No pudimos cargar el contenido del curso completo en este momento.</p>':mods.map((x,i)=>'<details class="details"><summary>Módulo '+(i+1)+' · '+esc(x.title)+'</summary><ul>'+ ((x.lessons||[]).filter(l=>l.published).sort((a,b)=>a.position-b.position).map(l=>'<li>'+esc(l.title)+'</li>').join('')||'<li>Contenido reservado para alumnos inscritos.</li>')+'</ul></details>').join(''))+'</div>';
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
   const groups=(modules.data||[]).map(m=>({...m,lessons:(m.lessons||[]).filter(l=>l.published||state.admin).sort((a,b)=>a.position-b.position)}));
   const flat=groups.flatMap(m=>m.lessons),ids=flat.map(l=>l.id);
   const progress=ids.length?await db.from('lesson_progress').select('lesson_id,completed,seconds_watched').eq('user_id',owner).in('lesson_id',ids):{data:[]};
   if(progress.error)throw progress.error;if(seq!==roomSeq||user?.id!==owner)return;
   const saved=await db.from('academy_bookmarks').select('lesson_id').eq('course_id',id).eq('user_id',owner).maybeSingle();
   if(seq!==roomSeq||user?.id!==owner)return;
   const completed=new Map((progress.data||[]).map(p=>[p.lesson_id,p]));room={id,owner,course:enrollment.data.courses,groups,flat,completed,selected:(flat.find(l=>l.id===saved.data?.lesson_id)||flat.find(l=>!completed.get(l.id)?.completed)||flat[0])?.id};render();
  }catch{if(seq===roomSeq&&user?.id===owner){room={id,owner,error:true};render()}}
 }
 function classroom(){
  if(room.loading)return empty('Cargando aula virtual…');
  if(room.error)return empty('No pudimos abrir el aula. Comprueba tu inscripción y vuelve a intentarlo.');
  const lesson=room.flat.find(x=>x.id===room.selected),done=room.flat.filter(x=>room.completed.get(x.id)?.completed).length,pct=room.flat.length?Math.round(done/room.flat.length*100):0;
  return '<div class="academy-room-head"><div><div class="eyebrow">Aula virtual</div><h2>'+esc(room.course?.products?.name||'Mi curso')+'</h2></div><button class="btn secondary" data-academy-action="back">Volver a mis cursos</button></div><div class="academy-room"><aside class="academy-sidebar"><h3>Contenido del curso</h3><p>'+done+' de '+room.flat.length+' lecciones completadas</p><div class="academy-progress"><span style="width:'+pct+'%"></span></div><b>'+pct+'% completado</b>'+(done===room.flat.length&&done?'<a class="btn" style="display:flex;margin:16px 0;white-space:normal" href="/certificado.html#curso='+esc(room.id)+'" target="_blank" rel="noopener">Ver certificado</a>':'')+room.groups.map((m,i)=>'<div class="academy-module"><h4>Módulo '+(i+1)+' · '+esc(m.title)+'</h4>'+m.lessons.map(l=>'<button class="academy-lesson '+(l.id===room.selected?'selected':'')+'" data-academy-action="lesson" data-academy-id="'+esc(l.id)+'"><span>'+ (room.completed.get(l.id)?.completed?'✓':'▷')+'</span><span>'+esc(l.title)+'</span></button>').join('')+'</div>').join('')+'</aside><div class="academy-player">'+(lesson?'<div class="academy-lesson-content"><div class="eyebrow">'+(lesson.published?'Lección':'Vista previa administrativa · Borrador')+'</div><h2>'+esc(lesson.title)+'</h2><div data-lesson-media>Cargando recursos…</div><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(lesson.description||'')+'</p><div class="row">'+(lesson.published?'<button class="btn secondary" data-academy-action="complete" '+(room.completed.get(lesson.id)?.completed?'disabled':'')+'>'+ (room.completed.get(lesson.id)?.completed?'Completada':'Marcar como estudiada')+'</button>':'')+'<button class="btn" data-academy-action="next" '+(room.flat.indexOf(lesson)>=room.flat.length-1?'disabled':'')+'>Siguiente lección</button></div></div>':'<div class="academy-lesson-content"><h3>Todavía no hay lecciones publicadas.</h3></div>')+'</div></div>';
 }
 accountTab='resumen';
 const myDate=d=>d?new Date(d).toLocaleDateString('es-VE',{day:'numeric',month:'short',year:'numeric'}):'';
 const myVehicle=r=>esc([r.vehicle_make,r.vehicle_model,r.vehicle_year].filter(Boolean).join(' '));
 const goTab=(t,label)=>'<button class="tab" data-private-tab="'+t+'">'+label+'</button>';
 const detailButton=(r,label)=>'<button class="btn" data-tech-action="view" data-tech-id="'+esc(r.id)+'">'+label+'</button>';
 const deliveryRows=()=>state.requests.filter(r=>r.status==='delivered').sort((a,b)=>Date.parse(b.updated_at)-Date.parse(a.updated_at));
 const activeRows=()=>state.requests.filter(r=>!['delivered','cancelled'].includes(r.status)).sort((a,b)=>Date.parse(b.updated_at)-Date.parse(a.updated_at));
 const myCourses=()=>state.enrollments.filter(e=>e.status==='active');
 function clientHome(){
  const active=activeRows(),sent=deliveryRows(),courses=myCourses();
  const stats=[['solicitudes','Solicitudes abiertas',active.length,'tool'],['descargas','Entregas',sent.length,'file'],['cursos','Cursos activos',courses.length,'academy'],['compras','Pedidos',state.orders.length,'cart']];
  const r=active.find(x=>x.status==='quoted')||active[0]||sent[0],course=courses[0];
  return `<div class="my-stats">${stats.map(([tab,label,n,i])=>`<button data-private-tab="${tab}">${icon(i)}<strong>${n}</strong><span>${label}</span></button>`).join('')}</div>
  <div class="my-grid">
  <article class="my-card my-focus"><div class="eyebrow">Centro de calibraciones</div>
  ${r?`<small>#${esc(r.id.slice(0,8).toUpperCase())} · ${esc(statuses[r.status]||'Pendiente')} · ${myDate(r.updated_at||r.created_at)}</small>
  <h2>${myVehicle(r)}</h2><p>${esc(r.engine||'')}${r.ecu?' · ECU '+esc(r.ecu):''}</p>
  ${r.quote_amount!=null?'<b>Cotización · '+esc(r.quote_currency||'USD')+' '+numberVe(r.quote_amount)+'</b>':''}
  <div class="row">${detailButton(r,r.status==='quoted'?'Revisar cotización':r.status==='delivered'?'Ver entrega':'Ver solicitud y chat')}${goTab('solicitudes','Ver todas')}</div>`:
  '<h2>Solicita una calibración</h2><p>Envíanos los datos de tu vehículo. Aquí podrás revisar la cotización y conversar con el técnico.</p><div class="row">'+btn('Nueva solicitud','#solicitud')+'</div>'}</article>
  <article class="my-card"><div class="eyebrow">Academia</div>
  ${course?`<h2>${esc(course.courses?.products?.name||'Mi curso')}</h2><p>Abre el aula para continuar desde tu última lección.</p><div class="row"><button class="btn" data-resume-course="${esc(course.course_id)}">Entrar al aula</button>${goTab('cursos','Mis cursos')}</div>`:
  '<h2>Capacitación en línea</h2><p>Cuando te inscribas, aquí encontrarás tus clases y materiales de apoyo.</p><div class="row">'+btn('Explorar academia','#academia',true)+'</div>'}</article></div>`;
 }
 function purchases(){
  return inquiryPanel(false)+'<h2>Mis compras</h2>'+(state.orders.length?'<div class="my-grid">'+state.orders.map(o=>`<article class="my-card"><small>Pedido #${esc(o.id.slice(0,8).toUpperCase())} · ${myDate(o.created_at)}</small><b>${esc(statuses[o.status]||'Pendiente')}</b><div>${(o.items||[]).map(esc).join('<br>')}</div><strong>Total · ${esc(o.currency||'USD')} ${numberVe(o.total)}</strong></article>`).join('')+'</div>':empty('Todavía no tienes pedidos.')+btn('Explorar tienda','#tienda'));
 }
 function downloads(){
  const sent=deliveryRows();
  return '<h2>Mis descargas</h2><h3>Software y archivos comprados</h3><div class="my-grid" data-efa-paid>Verificando tus compras…</div><h3>Calibraciones a medida</h3><p>Archivos finales de tus calibraciones. Los materiales de estudio están en Mis cursos.</p>'+(sent.length?'<div class="my-grid">'+sent.map(r=>`<article class="my-card"><small>Solicitud #${esc(r.id.slice(0,8).toUpperCase())} · ${myDate(r.updated_at)}</small><h3>${myVehicle(r)}</h3><div data-delivery="${esc(r.id)}"><button class="btn" data-show-files>Ver archivos</button></div><div>${detailButton(r,'Ver solicitud y chat')}</div></article>`).join('')+'</div>':empty('Aún no tienes calibraciones entregadas.')+goTab('solicitudes','Ver solicitudes'));
 }
 async function deliveryAction(button){
  const wrap=button.closest('[data-delivery]'),requestId=wrap.dataset.delivery,owner=user.id;
  if(!deliveryRows().some(r=>r.id===requestId))return;
  button.disabled=true;
  try{
   if(button.dataset.file){
    const res=await requestFileAction({action:'download',requestId,assetId:button.dataset.file});
    const blob=await res.blob();if(owner!==user?.id||!wrap.isConnected)return;
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=button.dataset.label;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
   }else{
    const {data,error}=await db.rpc('list_request_files',{p_request:requestId});if(error)throw error;
    if(owner!==user?.id||!wrap.isConnected)return;
    const files=data.filter(x=>x.purpose==='delivery');
    wrap.innerHTML=files.length?files.map(x=>`<button class="tab" data-file="${esc(x.id)}" data-label="${esc(x.label)}">${icon('file')} Descargar · ${esc(x.label)} (${Math.ceil(x.size_bytes/1024)} KB)</button>`).join(''):'No hay archivos disponibles. Consulta al técnico en el chat.';
   }
  }catch{toast('No pudimos abrir el archivo. Actualiza tu cuenta e intenta de nuevo.')}finally{button.disabled=false}
 }
 async function refreshClient(b){
  const owner=user.id;b.disabled=true;b.textContent='Actualizando…';
  try{
   const [r,o,e]=await Promise.all([db.from('technical_requests').select('*').eq('user_id',owner).order('created_at',{ascending:false}),db.from('orders').select('*,order_items(name_snapshot,quantity)').eq('user_id',owner).order('created_at',{ascending:false}),db.from('enrollments').select('*,courses(products(name))').eq('user_id',owner)]);
   if(user?.id!==owner||!b.isConnected)return;
   if(r.error||o.error||e.error)throw Error();
   state.requests=r.data;state.orders=o.data.map(x=>({...x,items:(x.order_items||[]).map(i=>i.name_snapshot+' × '+i.quantity)}));state.enrollments=e.data;
   render();toast('Cuenta actualizada.');
  }catch{toast('No pudimos actualizar tu cuenta.')}finally{b.disabled=false;b.textContent='Actualizar'}
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('.client-hub button');if(!b||!user)return;
  if(b.dataset.privateTab){room=null;roomSeq++;setAccount(b.dataset.privateTab);app.querySelector('.my-nav')?.scrollIntoView({block:'start'})}
  else if(b.dataset.resumeCourse){accountTab='cursos';openRoom(b.dataset.resumeCourse).then(()=>app.querySelector('.academy-room-head')?.scrollIntoView({block:'start'}))}
  else if(b.closest('[data-delivery]'))deliveryAction(b);
  else if(b.hasAttribute('data-refresh-client'))refreshClient(b);
 });
 account=function(){
  if(!user||authBusy||recovery){if(!user)accountTab='resumen';return baseAccount()}
  if(room&&(accountTab!=='cursos'||room.owner!==user.id||!activeEnrollment(room.id))){room=null;roomSeq++}
  const content=accountTab==='perfil'?profilePanel():accountTab==='garaje'?'<div data-garage aria-live="polite">Cargando vehículos…</div>':accountTab==='resumen'?clientHome():accountTab==='compras'?purchases():accountTab==='descargas'?downloads():accountTab==='solicitudes'?requestsTable():room?classroom():'<div class="academy-my-head"><div><h3>Mis cursos</h3><p class="muted">Consulta los cursos en los que estás inscrito.</p></div>'+btn('Explorar academia','#academia',true)+'</div>'+(state.enrollments.length?'<div class="academy-my-grid">'+state.enrollments.map(e=>'<article class="academy-my-card">'+icon('academy')+'<div><h3>'+esc(e.courses?.products?.name||'Curso inscrito')+'</h3><p>'+esc(e.status==='active'?'Inscripción activa':'Acceso no disponible')+'</p></div><button class="btn" data-academy-action="open" data-academy-id="'+esc(e.course_id)+'" '+(e.status!=='active'?'disabled':'')+'>Entrar al aula</button></article>').join('')+'</div>':empty('Todavía no tienes cursos inscritos.'));
  const nav=[['resumen','Resumen'],['garaje','Mi garaje'],['solicitudes','Solicitudes'],['descargas','Descargas'],['cursos','Mis cursos'],['compras','Mis compras']];
  return section(`<div class="client-hub">
   <div class="my-head"><div><div class="eyebrow">Mi cuenta</div><h1>Hola, ${esc((state.profile?.name!==user.email&&state.profile?.name)||user.email?.split('@')[0])}</h1><small>${esc(user.email)}</small></div>
   <div class="row"><button class="tab ecu-profile-link" data-private-tab="perfil">${profilePhoto(state.profile?.avatar_jpg)}Mi perfil</button>${state.admin?'<a class="tab" href="#admin">Administración</a>':''}<button class="tab" data-refresh-client>Actualizar</button><button class="tab" onclick="logout()">Cerrar sesión</button></div></div>
   <nav class="my-nav" aria-label="Mi cuenta">${nav.map(([key,label])=>`<button data-private-tab="${key}" ${accountTab===key?'aria-current="page"':''}>${label}</button>`).join('')}</nav>
   ${authError?'<p role="alert">'+esc(authError)+'</p>':''}${content}</div>`);
 };
 const prevRender=render;render=function(){if(!user&&room){room=null;roomSeq++}prevRender();refreshResults();
  const dest=app.querySelector('[data-lesson-media]');
  if(dest&&room?.selected&&room.owner===user?.id){
   lessonMedia(dest,room.selected);
   if(room.lastSaved!==room.selected){
    const current=room,lesson_id=room.selected;
    current.lastSaved=lesson_id;
    current.writing=(current.writing||Promise.resolve()).then(async()=>{
     if(user?.id!==current.owner)return;
     const {error}=await db.from('academy_bookmarks').upsert({user_id:current.owner,course_id:current.id,lesson_id},{onConflict:'user_id,course_id'});
     if(error&&current===room){current.lastSaved=null;toast('No se pudo guardar la última lección.')}
    });
   }
  }
 };
 document.addEventListener('input',e=>{if(e.target.id==='academy-search'){search=e.target.value;refreshResults()}});
 document.addEventListener('change',e=>{if(e.target.id==='academy-cat'){cat=e.target.value;refreshResults()}});
 document.addEventListener('click',async e=>{const b=e.target.closest('[data-academy-action]');if(!b)return;const a=b.dataset.academyAction,id=b.dataset.academyId;
  if(a==='my'){room=null;roomSeq++;accountTab='cursos';location.hash='cuenta';render()}
  else if(a==='detail')detail(id);else if(a==='add')add(id);else if(a==='open')openRoom(id);else if(a==='back'){room=null;roomSeq++;render()}
  else if(room&&!room.loading&&!room.error&&room.owner===user?.id&&activeEnrollment(room.id)){
   if(a==='lesson'&&room.flat.some(l=>l.id===id)){room.selected=id;render()}
   else if(a==='next'){const n=room.flat.findIndex(l=>l.id===room.selected);if(n<room.flat.length-1){room.selected=room.flat[n+1].id;render()}}
   else if(a==='complete'){const l=room.flat.find(x=>x.id===room.selected);if(!l||b.disabled)return;const current=room,owner=user.id;b.disabled=true;try{const {error}=await db.from('lesson_progress').upsert({user_id:owner,lesson_id:l.id,completed:true,updated_at:new Date().toISOString()},{onConflict:'user_id,lesson_id'});if(error)throw error;if(room===current&&user?.id===owner){room.completed.set(l.id,{completed:true});render();toast('Lección marcada como estudiada.')}}catch{b.disabled=false;toast('No pudimos guardar el progreso.')}}
  }
 });
 window.addEventListener('hashchange',()=>{if(window.ecuRouteHash()==='#academia')loadMetadata();if(window.ecuRouteHash()!=='#cuenta'&&room){room=null;roomSeq++}});
 if(window.ecuRouteHash()==='#academia')loadMetadata();render();
})();

/* Original calibration catalog. Only vehicle and reference metadata is public. */
(() => {
  const entries = [["Hino","Hino 300","Hino 300 4.0TD N04CTK","89663-37700"],["Hino","Hino 300","Hino 300 4.0TD N04CTS","89663-37373"],["Hino","Hino 300","Hino 300 4.0TD N04CUV","89663-37892"],["Hino","Hino 300","Hino 300 4.0TD N04CUV","89663-37B31"],["Hino","Hino 300","Hino 300 4.0TD N04CUV","89663-37B34"],["Lexus","ES250","Lexus ES250 2.5 2ARFE","89663-33F41"],["Lexus","ES300","Lexus ES300 1MZFE","89663-33413"],["Lexus","ES330","Lexus ES330 3MZFE","89663-33601"],["Lexus","ES330","Lexus ES330 3MZFE","89663-33602"],["Lexus","ES330","Lexus ES330 3MZFE","89663-33870"],["Lexus","ES350","Lexus ES350 2GRFE","89663-33751"],["Lexus","ES350","Lexus ES350 2GRFE","89663-33C30"],["Lexus","ES350","Lexus ES350 2GRFE","89663-33C71"],["Lexus","GS250","Lexus GS250 2.5 4GRFSE","89663-30E00"],["Lexus","GS300","Lexus GS300 3.0 2JZGE","89663-30352"],["Lexus","GS300","Lexus GS300 3GRFSE","89663-30650"],["Lexus","GS300","Lexus GS300 3GRFSE","89663-30651"],["Lexus","GS300","Lexus GS300 3GRFSE","89663-30652"],["Lexus","GS300","Lexus GS300 3GRFSE","89663-30653"],["Lexus","GS300","Lexus GS300 3GRFSE","89663-30654"],["Lexus","GS300","Lexus GS300 3GRFSE","89663-30661"],["Lexus","GS300","Lexus GS300 3GRFSE","89663-30662"],["Lexus","GS300","Lexus GS300 3GRFSE","89663-30663"],["Lexus","GS300","Lexus GS300 3GRFSE","89663-30664"],["Lexus","GS300","Lexus GS300 3GRFSE","89663-30670"],["Lexus","GS300","Lexus GS300 3GRFSE","89663-30671"],["Lexus","GS300","Lexus GS300 3GRFSE","89663-30684"],["Lexus","GS300","Lexus GS300 3GRFSE","89663-30C50"],["Lexus","GS300","Lexus GS300 3GRFSE","89663-30G01"],["Lexus","GS300","Lexus GS300 3GRFSE","89663-30K81"],["Lexus","GS350","Lexus GS350 2GRFSE","89663-30C02"],["Lexus","GS350","Lexus GS350 2GRFSE","89663-30C10"],["Lexus","GS350","Lexus GS350 2GRFSE","89663-30C12"],["Lexus","GS350","Lexus GS350 2GRFSE","89663-30F51"],["Lexus","GS350","Lexus GS350 2GRFSE","89663-30F61"],["Lexus","GS350","Lexus GS350 2GRFSE","89663-30N40"],["Lexus","GS430","Lexus GS430 3UZFE","89663-30151"],["Lexus","GS430","Lexus GS430 3UZFE","89663-30511"],["Lexus","GS430","Lexus GS430 3UZFE","89663-30584"],["Lexus","GS430","Lexus GS430 3UZFE","89663-30591"],["Lexus","GS450h","Lexus GS450h 2GRFSE","89663-30B02"],["Lexus","GS450h","Lexus GS450h 2GRFSE","89663-30B10"],["Lexus","GS450h","Lexus GS450h 2GRFSE","89663-30B11"],["Lexus","GX460","Lexus GX460 1URFE","89663-60E10"],["Lexus","GX460","Lexus GX460 1URFE","89663-60E70"],["Lexus","GX460","Lexus GX460 1URFE","89663-60E72"],["Lexus","GX460","Lexus GX460 1URFE","89663-60E74"],["Lexus","GX460","Lexus GX460 1URFE","89663-60E80"],["Lexus","GX470","Lexus GX470 2UZFE","89663-60491"],["Lexus","GX470","Lexus GX470 2UZFE","89663-60521"],["Lexus","GX470","Lexus GX470 2UZFE","89663-60710"],["Lexus","GX470","Lexus GX470 2UZFE","89663-60840"],["Lexus","GX470","Lexus GX470 2UZFE","89663-60D00"],["Lexus","IS220D","Lexus IS220D 2ADFHV","89663-53354"],["Lexus","IS220D","Lexus IS220D 2ADFHV","89663-53590"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53222"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53223"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53225"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53232"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53233"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53235"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53242"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53243"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53245"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53461"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53463"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53471"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53473"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53481"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53483"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53510"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53651"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53661"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53671"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53700"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53701"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53791"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53801"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53811"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53840"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53C61"],["Lexus","IS250","Lexus IS250 4GRFSE","89663-53K31"],["Lexus","IS300","Lexus IS300 3.0 2JZGE","89663-53013"],["Lexus","IS300","Lexus IS300 3.0 2JZGE","89663-53022"],["Lexus","IS300","Lexus IS300 3.0 2JZGE","89663-53082"],["Lexus","IS350","Lexus IS350 2GRFSE","89663-53214"],["Lexus","IS350","Lexus IS350 2GRFSE","89663-53432"],["Lexus","IS350","Lexus IS350 2GRFSE","89663-53621"],["Lexus","LS430","Lexus LS430 3UZFE","89663-50011"],["Lexus","LS430","Lexus LS430 3UZFE","89663-50132"],["Lexus","LS430","Lexus LS430 3UZFE","89663-50133"],["Lexus","LS450h","Lexus LS450h 2GRFXE","89663-48D60"],["Lexus","LS460","Lexus LS460 4.6 1URFSE","89663-50361"],["Lexus","LS460","Lexus LS460 4.6 1URFSE","89663-50370"],["Lexus","LS460","Lexus LS460 4.6 1URFSE","89663-50421"],["Lexus","LS460","Lexus LS460 4.6 1URFSE","89663-50551"],["Lexus","LS460","Lexus LS460 4.6 1URFSE","89663-50552"],["Lexus","LS460","Lexus LS460 4.6 1URFSE","89663-50770"],["Lexus","LS600h","Lexus LS600h 2URFSE","89663-50521"],["Lexus","LX450D","Lexus LX450D 1VDFTV","89663-60U80"],["Lexus","LX450D","Lexus LX450D 1VDFTV","89663-60U81"],["Lexus","LX470","Lexus LX470 2UZFE","89663-60201"],["Lexus","LX470","Lexus LX470 2UZFE","89663-60422"],["Lexus","LX470","Lexus LX470 2UZFE","89663-60650"],["Lexus","LX470","Lexus LX470 2UZFE","89663-60651"],["Lexus","LX470","Lexus LX470 2UZFE","89663-60652"],["Lexus","LX470","Lexus LX470 2UZFE","89663-60780"],["Lexus","LX570","Lexus LX570 3URFE","89663-60C21"],["Lexus","LX570","Lexus LX570 3URFE","89663-60C26"],["Lexus","LX570","Lexus LX570 3URFE","89663-60C30"],["Lexus","LX570","Lexus LX570 3URFE","89663-60C31"],["Lexus","LX570","Lexus LX570 3URFE","89663-60C35"],["Lexus","LX570","Lexus LX570 3URFE","89663-60C36"],["Lexus","LX570","Lexus LX570 3URFE","89663-60C41"],["Lexus","LX570","Lexus LX570 3URFE","89663-60C42"],["Lexus","LX570","Lexus LX570 3URFE","89663-60C51"],["Lexus","LX570","Lexus LX570 3URFE","89663-60P50"],["Lexus","LX570","Lexus LX570 3URFE","89663-60P90"],["Lexus","RX270","Lexus RX270 1ARFE","89663-48C10"],["Lexus","RX330","Lexus RX330 3MZFE","89663-48151"],["Lexus","RX330","Lexus RX330 3MZFE","89663-48161"],["Lexus","RX330","Lexus RX330 3MZFE","89663-48171"],["Lexus","RX330","Lexus RX330 3MZFE","89663-48181"],["Lexus","RX330","Lexus RX330 3MZFE","89663-48451"],["Lexus","RX330","Lexus RX330 3MZFE","89663-48461"],["Lexus","RX330","Lexus RX330 3MZFE","89663-48470"],["Lexus","RX330","Lexus RX330 3MZFE","89663-48480"],["Lexus","RX330","Lexus RX330 3MZFE","89663-48710"],["Lexus","RX330","Lexus RX330 3MZFE","89663-48711"],["Lexus","RX330","Lexus RX330 3MZFE","89663-48720"],["Lexus","RX330","Lexus RX330 3MZFE","89663-48721"],["Lexus","RX330","Lexus RX330 3MZFE","89663-48730"],["Lexus","RX330","Lexus RX330 3MZFE","89663-48731"],["Lexus","RX330","Lexus RX330 3MZFE","89663-48740"],["Lexus","RX330","Lexus RX330 3MZFE","89663-48741"],["Lexus","RX350","Lexus RX350 2GRFE","89663-0E142"],["Lexus","RX350","Lexus RX350 2GRFE","89663-48320"],["Lexus","RX350","Lexus RX350 2GRFE","89663-48330"],["Lexus","RX350","Lexus RX350 2GRFE","89663-48601"],["Lexus","RX350","Lexus RX350 2GRFE","89663-48641"],["Lexus","RX350","Lexus RX350 2GRFE","89663-48670"],["Lexus","RX350","Lexus RX350 2GRFE","89663-48672"],["Lexus","RX350","Lexus RX350 2GRFE","89663-48680"],["Lexus","RX350","Lexus RX350 2GRFE","89663-48681"],["Lexus","RX350","Lexus RX350 2GRFE","89663-48B80"],["Lexus","RX350","Lexus RX350 2GRFE","89663-48C80"],["Lexus","RX350","Lexus RX350 2GRFE","89663-48M50"],["Lexus","RX400h","Lexus RX400h 3MZFE","89663-48311"],["Lexus","RX400h","Lexus RX400h 3MZFE","89663-48A01"],["Lexus","RX400h","Lexus RX400h 3MZFE","89983-48431"],["Lexus","RX450h","Lexus RX450h 2GRFXE","89663-48D41"],["Lexus","SC430","Lexus SC430 3UZFE","89663-24091"],["Scion","XD","Scion XD 2ZRFE","89663-52F72"],["Scion","XD","Scion XD 2ZRFE","89663-52F83"],["Scion","tC","Scion tC 2.4 2AZFE","89663-21041"],["Scion","tC","Scion tC 2.4 2AZFE","89663-21051"],["Scion","tC","Scion tC 2.4 2AZFE","89663-21080"],["Scion","tC","Scion tC 2.4 2AZFE","89663-21141"],["Scion","tC","Scion tC 2.4 2AZFE","89663-21151"],["Scion","tC","Scion tC 2.4 2AZFE","89663-YW202"],["Scion","tC","Scion tC 2.4 2AZFE","89663-YW203"],["Scion","tC","Scion tC 2.4 2AZFE","89663-YW204"],["Scion","tC","Scion tC 2.4 2AZFE","89663-YW205"],["Scion","tC","Scion tC 2.4 2AZFE","89663-YW206"],["Scion","xA","Scion xA 1.5 1NZFE","89663-52D02"],["Scion","xA","Scion xA 1.5 1NZFE","89663-52D13"],["Scion","xB","Scion xB 1.5 1NZFE","89663-52E32"],["Scion","xB","Scion xB 1.5 1NZFE","89663-52E43"],["Scion","xB","Scion xB 2.4 2AZFE","89663-YWJ01"],["Scion","xB","Scion xB 2.4 2AZFE","89663-YWJ02"],["Toyota","4Runner","4 Runner 3.4 5VZFE==","89663-35121==="],["Toyota","4Runner","4 Runner 3.4 5VZFE==","89663-35131==="],["Toyota","4Runner","4 Runner 4.7 2UZFE","89663-35231==="],["Toyota","4Runner","4 Runner 4.7 2UZFE","89663-35233==="],["Toyota","4Runner","4 Runner 4.7 2UZFE","89663-35271==="],["Toyota","4Runner","4 Runner 4.7 2UZFE","89663-35650==="],["Toyota","4Runner","4 Runner 4.7 2UZFE","89663-35721"],["Toyota","4Runner","4 Runner 4.7 2UZFE","89663-35731"],["Toyota","4Runner","4Runner 4.0 1GRFE","89663-35292"],["Toyota","4Runner","4Runner 4.0 1GRFE","89663-35302"],["Toyota","4Runner","4Runner 4.0 1GRFE","89663-35303"],["Toyota","4Runner","4Runner 4.0 1GRFE","89663-35430"],["Toyota","4Runner","4Runner 4.0 1GRFE","89663-35702"],["Toyota","4Runner","4Runner 4.0 1GRFE","89663-35B11"],["Toyota","4Runner","4Runner 4.0 1GRFE","89663-35B21"],["Toyota","4Runner","4Runner 4.0 1GRFE","89663-35B51"],["Toyota","4Runner","4Runner 4.0 1GRFE","89663-35B61"],["Toyota","Allion","Allion 1.5 1NZFE","89663-20212"],["Toyota","Allion","Allion 1.6","89663-20290"],["Toyota","Allion","Allion 1.8","89663-20232"],["Toyota","Auris","Auris 1.3 1NRFE","89663-52J01"],["Toyota","Auris","Auris 2.0D 1ADFTV","89663-02443"],["Toyota","Auris","Auris 2.0D 1ADFTV","89663-02445"],["Toyota","Auris","Auris 2.2D 2ADFHV","89663-02435"],["Toyota","Avalon","Avalon 3.5 2GRFE","89663-07071"],["Toyota","Avalon","Avalon 3.5 2GRFE","89663-07072"],["Toyota","Avalon","Avalon 3.5 2GRFE","89663-07073"],["Toyota","Avalon","Avalon 3.5 2GRFE","89663-07074"],["Toyota","Avalon","Avalon 3.5 2GRFE","89663-07083"],["Toyota","Avalon","Avalon 3.5 2GRFE","89663-07102"],["Toyota","Avalon","Avalon 3.5 2GRFE","89663-07151"],["Toyota","Avalon","Avalon 3.5 2GRFE","89663-07171"],["Toyota","Avalon","Avalon 3.5 2GRFE","89663-07190"],["Toyota","Avensis","Avensis 1.6 1ZRFAE","89663-05831"],["Toyota","Avensis","Avensis 1.8","89663-05450"],["Toyota","Avensis","Avensis 1.8","89663-05460"],["Toyota","Avensis","Avensis 1.8","89663-05461"],["Toyota","Avensis","Avensis 1.8","89663-05500"],["Toyota","Avensis","Avensis 1.8","89663-05501"],["Toyota","Avensis","Avensis 1.8","89663-05700"],["Toyota","Avensis","Avensis 1.8","89663-05730"],["Toyota","Avensis","Avensis 1.8 1ZRFAE","89663-05C50"],["Toyota","Avensis","Avensis 2.0 3ZRFAE","89663-05A11"],["Toyota","Avensis","Avensis 2.0D 1ADFTV","89663-05542"],["Toyota","Avensis","Avensis 2.0D 1ADFTV","89663-05550"],["Toyota","Avensis","Avensis 2.0D 1ADFTV","89663-05553"],["Toyota","Avensis","Avensis 2.0D 1ADFTV","89663-05B20"],["Toyota","Avensis","Avensis 2.0D 1ADFTV","89663-05B60"],["Toyota","Avensis","Avensis 2.2D 2ADFHV","89663-05517"],["Toyota","Avensis","Avensis 2.2D 2ADFHV","89663-05765"],["Toyota","Avensis","Avensis 2.2D 2ADFHV","89663-05B30"],["Toyota","Avensis","Avensis 2.2D 2ADFTV","89663-05784"],["Toyota","Avensis","Avensis 2.2D 2ADFTV","89663-05790"],["Toyota","Camry","Camry 2.0 1AZFE","89663-06A31"],["Toyota","Camry","Camry 2.0 1AZFE","89663-06A35"],["Toyota","Camry","Camry 2.0 1AZFE","89663-06A45"],["Toyota","Camry","Camry 2.0 1AZFE","89663-06B40"],["Toyota","Camry","Camry 2.0 1AZFE","89663-06G23"],["Toyota","Camry","Camry 2.4 2AZFE","89663-06431"],["Toyota","Camry","Camry 2.4 2AZFE","89663-06D40"],["Toyota","Camry","Camry 2.4 2AZFE","89663-06D50"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33021"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33041"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33371"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33372"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33391"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33392"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33401"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33442"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33443"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33541"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33542"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33581"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33590"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33591"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33661"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33681"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33691"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33701"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33702"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33710"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33720"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33721"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33821"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33822"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33832"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33A50"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33A51"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33A52"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33A53"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33A60"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33A61"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33A70"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33A71"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33A72"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33A74"],["Toyota","Camry","Camry 2.4 2AZFE","89663-33D30"],["Toyota","Camry","Camry 2.5 2ARFE","89663-06693"],["Toyota","Camry","Camry 2.5 2ARFE","89663-06791"],["Toyota","Camry","Camry 2.5 2ARFE","89663-06805"],["Toyota","Camry","Camry 2.5 2ARFE","89663-06D40"],["Toyota","Camry","Camry 2.5 2ARFE","89663-06D50"],["Toyota","Camry","Camry 2.5 2ARFE","89663-33B50"],["Toyota","Camry","Camry 2.5 2ARFE","89663-33B51"],["Toyota","Camry","Camry 2.5 2ARFE","89663-33B52"],["Toyota","Camry","Camry 2.5 2ARFE","89663-33B60"],["Toyota","Camry","Camry 2.5 2ARFE","89663-33D71"],["Toyota","Camry","Camry 2.5 2ARFE","89663-33G81"],["Toyota","Camry","Camry 3.0 1MZFE","89663-33054"],["Toyota","Camry","Camry 3.0 1MZFE","89663-33432"],["Toyota","Camry","Camry 3.0 1MZFE","89663-33434"],["Toyota","Camry","Camry 3.0 1MZFE","89663-33561"],["Toyota","Camry","Camry 3.0 1MZFE","89663-33890"],["Toyota","Camry","Camry 3.0 1MZFE","89663-33891"],["Toyota","Camry","Camry 3.3 3MZFE","89663-33551"],["Toyota","Camry","Camry 3.3 3MZFE","89663-33880"],["Toyota","Camry","Camry 3.3 3MZFE","89663-33881"],["Toyota","Camry","Camry 3.5 2GRFE","89663-06772"],["Toyota","Camry","Camry 3.5 2GRFE","89663-33340"],["Toyota","Camry","Camry 3.5 2GRFE","89663-33641"],["Toyota","Camry","Camry 3.5 2GRFE","89663-33642"],["Toyota","Camry","Camry 3.5 2GRFE","89663-33C30"],["Toyota","Corolla","Corolla 1.3 1NRFE","89663-02E73"],["Toyota","Corolla","Corolla 1.5 1NZFE","89663-12051"],["Toyota","Corolla","Corolla 1.5 1NZFE","89663-12353"],["Toyota","Corolla","Corolla 1.5 1NZFE","89663-12541"],["Toyota","Corolla","Corolla 1.6 1ZRFE","89663-02241"],["Toyota","Corolla","Corolla 1.6 1ZRFE","89663-02482"],["Toyota","Corolla","Corolla 1.6 1ZRFE","89663-02492"],["Toyota","Corolla","Corolla 1.6 1ZRFE","89663-02502"],["Toyota","Corolla","Corolla 1.6 1ZRFE","89663-02503"],["Toyota","Corolla","Corolla 1.6 1ZRFE","89663-02511"],["Toyota","Corolla","Corolla 1.6 1ZRFE","89663-02G31"],["Toyota","Corolla","Corolla 1.6 1ZRFE","89663-02G32"],["Toyota","Corolla","Corolla 1.6 1ZRFE","89663-02G41"],["Toyota","Corolla","Corolla 1.6 1ZRFE","89663-02G42"],["Toyota","Corolla","Corolla 1.6 1ZRFE","89663-02X72"],["Toyota","Corolla","Corolla 1.6 3ZZFE","89663-02270"],["Toyota","Corolla","Corolla 1.6 3ZZFE","89663-02271"],["Toyota","Corolla","Corolla 1.8 1ZZFE","89663-02023"],["Toyota","Corolla","Corolla 1.8 1ZZFE","89663-02161"],["Toyota","Corolla","Corolla 1.8 1ZZFE","89663-02162"],["Toyota","Corolla","Corolla 1.8 1ZZFE","89663-02172"],["Toyota","Corolla","Corolla 1.8 1ZZFE","89663-02173"],["Toyota","Corolla","Corolla 1.8 1ZZFE","89663-02D81"],["Toyota","Corolla","Corolla 1.8 2ZRFE","89663-02661"],["Toyota","Corolla","Corolla 2.0D 1CDFTV","89663-0F012"],["Toyota","Corolla","Corolla 2.4 2AZFE","89663-02J13"],["Toyota","Corolla","Corolla 2.4 2AZFE","89663-02J22"],["Toyota","Crown","Crown 3.0 3GRFSE","89663-30E70"],["Toyota","Crown","Crown 4.3 3UZFE","89663-30562"],["Toyota","FJ Cruiser","FJ Cruiser 4.0 1GRFE","89663-35550"],["Toyota","FJ Cruiser","FJ Cruiser 4.0 1GRFE","89663-35600"],["Toyota","FJ Cruiser","FJ Cruiser 4.0 1GRFE","89663-35841"],["Toyota","FJ Cruiser","FJ Cruiser 4.0 1GRFE","89663-YWK01"],["Toyota","FJ Cruiser","FJ Cruiser 4.0 1GRFE","89663-YWK02"],["Toyota","FJ Cruiser","FJ Cruiser 4.0 1GRFE","89663-YWK03"],["Toyota","FJ Cruiser","FJ Cruiser 4.0 1GRFE","89663-YWK04"],["Toyota","Fortuner","Fortuner 2.7 2TRFE","89663-0K630"],["Toyota","Fortuner","Fortuner 2.7 2TRFE","89663-0KX30"],["Toyota","HiAce","HiAce 2.5TD 2KDFTV","89663-26263"],["Toyota","HiAce","HiAce 2.5TD 2KDFTV","89663-26410"],["Toyota","HiAce","HiAce 2.7 2TRFE","89663-26170"],["Toyota","HiAce","HiAce 2.7 2TRFE","89663-26450"],["Toyota","HiAce","HiAce 2.7 2TRFE","89663-26800"],["Toyota","HiAce","HiAce 3.0TD 1KDFTV","89663-25186"],["Toyota","HiAce","HiAce 3.0TD 1KDFTV","89663-26605"],["Toyota","HiAce","HiAce 3.0TD 1KDFTV","89663-26626"],["Toyota","HiLUX","HiLUX 2.5TD 2KDFTV","89663-0K351"],["Toyota","HiLUX","HiLUX 2.5TD 2KDFTV","89663-0KM60"],["Toyota","HiLUX","HiLUX 2.5TD 2KDFTV","89663-0KM61"],["Toyota","HiLUX","HiLUX 2.5TD 2KDFTV","89663-0KM63"],["Toyota","HiLUX","HiLUX 2.5TD 2KDFTV","89663-0KR70"],["Toyota","HiLUX","HiLUX 2.5TD 2KDFTV","89663-26331"],["Toyota","HiLUX","HiLUX 2.5TD 2KDFTV","89963-0KA12"],["Toyota","HiLUX","HiLUX 3.0TD 1KDFTV","89663-0K121"],["Toyota","HiLUX","HiLUX 3.0TD 1KDFTV","89663-0K223"],["Toyota","HiLUX","HiLUX 3.0TD 1KDFTV","89663-0K242"],["Toyota","HiLUX","HiLUX 3.0TD 1KDFTV","89663-0K832"],["Toyota","HiLUX","HiLUX 3.0TD 1KDFTV","89663-0K873"],["Toyota","HiLUX","HiLUX 3.0TD 1KDFTV","89663-0KK91"],["Toyota","HiLUX","HiLUX 3.0TD 1KDFTV","89663-0KK93"],["Toyota","HiLUX","HiLUX 3.0TD 1KDFTV","89663-0KR50"],["Toyota","Highlander","Highlander 2.4 2AZFE","89663-48070"],["Toyota","Highlander","Highlander 2.4 2AZFE","89663-48080"],["Toyota","Highlander","Highlander 2.4 2AZFE","89663-48111"],["Toyota","Highlander","Highlander 2.4 2AZFE","89663-48121"],["Toyota","Highlander","Highlander 2.4 2AZFE","89663-48412"],["Toyota","Highlander","Highlander 2.4 2AZFE","89663-48432"],["Toyota","Highlander","Highlander 2.4 2AZFE","89663-48490"],["Toyota","Highlander","Highlander 2.7 1ARFE","89663-48E32"],["Toyota","Highlander","Highlander 3.3 3MZFE","89663-48271"],["Toyota","Highlander","Highlander 3.3 3MZFE","89663-48511"],["Toyota","Highlander","Highlander 3.3 3MZFE","89663-48520"],["Toyota","Highlander","Highlander 3.3 3MZFE","89663-48750"],["Toyota","Highlander","Highlander 3.3 3MZFE","89663-48760"],["Toyota","Highlander","Highlander 3.5 2GRFE","89663-0E050"],["Toyota","Highlander","Highlander 3.5 2GRFE","89663-0E152"],["Toyota","Highlander","Highlander 3.5 2GRFE","89663-0E201"],["Toyota","Highlander","Highlander 3.5 2GRFE","89663-48A80"],["Toyota","Highlander","Highlander 3.5 2GRFE","89663-48A82"],["Toyota","Highlander","Highlander 3.5 2GRFE","89663-48E62"],["Toyota","Highlander","Highlander 3.5 2GRFE","89663-48E72"],["Toyota","Highlander","Highlander 3.5 2GRFE","89663-48G00"],["Toyota","LC100","LC100 4.7 2UZFE","89663-60422"],["Toyota","LC100","LC100 4.7 2UZFE","89663-60621"],["Toyota","LC120","LC120 2.7 2TRFE","89663-60590"],["Toyota","LC120","LC120 3.0TD 1KDFTV","89663-60500"],["Toyota","LC120","LC120 3.0TD 1KDFTV","89663-60502"],["Toyota","LC120","LC120 3.0TD 1KDFTV","89663-60883"],["Toyota","LC120","LC120 3.0TD 1KDFTV","89663-60884"],["Toyota","LC120","LC120 4.0 1GRFE","89663-60551"],["Toyota","LC120","LC120 4.0 1GRFE","89663-60561"],["Toyota","LC120","LC120 4.0 1GRFE","89663-60N80"],["Toyota","LC150","LC150 2.7 2TRFE","89663-60F42"],["Toyota","LC150","LC150 2.7 2TRFE","89663-60F52"],["Toyota","LC150","LC150 2.7 2TRFE","89663-60F91"],["Toyota","LC150","LC150 3.0TD 1KDFTV","89663-60G00"],["Toyota","LC150","LC150 3.0TD 1KDFTV","89663-60G01"],["Toyota","LC150","LC150 3.0TD 1KDFTV","89663-60G02"],["Toyota","LC150","LC150 3.0TD 1KDFTV","89663-60G03"],["Toyota","LC150","LC150 3.0TD 1KDFTV","89663-60G90"],["Toyota","LC150","LC150 3.0TD 1KDFTV","89663-60R00"],["Toyota","LC150","LC150 3.0TD 1KDFTV","89663-60R01"],["Toyota","LC150","LC150 4.0 1GRFE","89663-60E64"],["Toyota","LC150","LC150 4.0 1GRFE","89663-60G62"],["Toyota","LC150","LC150 4.0 1GRFE","89663-60Q61"],["Toyota","LC200","LC200 4.0 1GRFE",""],["Toyota","LC200","LC200 4.0 1GRFE","89663-60B81"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60640"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60641"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60642"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60643"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60884"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60A31"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60A32"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60A33"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60A34"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60A60"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60A61"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60A63"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60A70"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60A71"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60A72"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60A73"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60A80"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60A82"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60A83"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60B02"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60B03"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60B30"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60J01"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60J10"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60J20"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60J21"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60J30"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60J50"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60J80"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60K40"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60K41"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60K60"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60K62"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60K90"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60K91"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60L20"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60L21"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60L50"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60L60"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60N40"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60N41"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60N70"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60N71"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60N72"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60N73"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60N74"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60P10"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60P90"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60U90"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60U91"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60U92"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60V20"],["Toyota","LC200","LC200 4.5TD 1VDFTV","89663-60V60"],["Toyota","LC200","LC200 4.6 1URFE","89663-60M00"],["Toyota","LC200","LC200 4.7 2UZFE","89663-60B91"],["Toyota","LC200","LC200 4.7 2UZFE","89663-60C00"],["Toyota","LC200","LC200 4.7 2UZFE","89663-60C01"],["Toyota","LC200","LC200 4.7 2UZFE","89663-60C02"],["Toyota","LC200","LC200 5.7 3URFE","89663-60C51"],["Toyota","LC200","LC200 5.7 3URFE","89663-60D80"],["Toyota","LC200","LC200 5.7 3URFE","89663-60D82"],["Toyota","LC200","LC200 5.7 3URFE","89663-60M50"],["Toyota","Mark X","Mark X 2.5 4GRFSE","89663-22220"],["Toyota","Mark X","Mark X 2.5 4GRFSE","89663-22240"],["Toyota","Mark X","Mark X 2.5 4GRFSE","89663-22301"],["Toyota","Mark X","Mark X 2.5 4GRFSE","89663-22311"],["Toyota","Mark X","Mark X 3.5 2GRFE","89663-30A10"],["Toyota","Matrix","Matrix 1.8 1ZZFE","89663-01032"],["Toyota","Matrix","Matrix 1.8 1ZZFE","89663-01121"],["Toyota","Matrix","Matrix 1.8 1ZZFE","89663-02182"],["Toyota","Matrix","Matrix 1.8 1ZZFE","89663-02183"],["Toyota","Matrix","Matrix 1.8 1ZZFE","89663-02581"],["Toyota","Matrix","Matrix 2.4 2AZFE","89663-02702"],["Toyota","Matrix","Matrix 2.4 2AZFE","89663-02802"],["Toyota","Matrix","Matrix 2.4 2AZFE","89663-02804"],["Toyota","Matrix","Matrix 2.4 2AZFE","89663-02822"],["Toyota","Matrix","Matrix 2.4 2AZFE","89663-02824"],["Toyota","Matrix","Matrix 2.4 2AZFE","89663-02832"],["Toyota","Matrix","Matrix 2.4 2AZFE","89663-02882"],["Toyota","Matrix","Matrix 2.4 2AZFE","89663-02884"],["Toyota","Matrix","Matrix 2.4 2AZFE","89663-02J92"],["Toyota","Prius","Prius 1.5hyb 1NZFXE","89663-47051"],["Toyota","Prius","Prius 1.5hyb 1NZFXE","89663-47052"],["Toyota","Prius","Prius 1.5hyb 1NZFXE","89663-47054"],["Toyota","Prius","Prius 1.5hyb 1NZFXE","89663-47102"],["Toyota","Prius","Prius 1.5hyb 1NZFXE","89663-47111"],["Toyota","RAV4","RAV4 2.0 1AZFE","89663-42053"],["Toyota","RAV4","RAV4 2.0 1AZFE","89663-42054"],["Toyota","RAV4","RAV4 2.0 1AZFE","89663-42063"],["Toyota","RAV4","RAV4 2.0 1AZFE","89663-42064"],["Toyota","RAV4","RAV4 2.0 1AZFE","89663-42073"],["Toyota","RAV4","RAV4 2.0 1AZFE","89663-42074"],["Toyota","RAV4","RAV4 2.0 1AZFE","89663-42083"],["Toyota","RAV4","RAV4 2.0 1AZFE","89663-42084"],["Toyota","RAV4","RAV4 2.0 1AZFE","89663-42181"],["Toyota","RAV4","RAV4 2.0 1AZFE","89663-42182"],["Toyota","RAV4","RAV4 2.0 1AZFE","89663-42191"],["Toyota","RAV4","RAV4 2.0 1AZFE","89663-42192"],["Toyota","RAV4","RAV4 2.0 1AZFE","89663-42201"],["Toyota","RAV4","RAV4 2.0 1AZFE","89663-42202"],["Toyota","RAV4","RAV4 2.0 1AZFE","89663-42211"],["Toyota","RAV4","RAV4 2.0 1AZFE","89663-42212"],["Toyota","RAV4","RAV4 2.0 1AZFE","89663-42600"],["Toyota","RAV4","RAV4 2.0 1AZFE","89663-42602"],["Toyota","RAV4","RAV4 2.0 1AZFE","89663-42603"],["Toyota","RAV4","RAV4 2.0 1AZFE","89663-42620"],["Toyota","RAV4","RAV4 2.0 1AZFE","89663-42631"],["Toyota","RAV4","RAV4 2.0 1AZFE","89663-42632"],["Toyota","RAV4","RAV4 2.0 3ZRFAE","89663-42F40"],["Toyota","RAV4","RAV4 2.0 3ZRFAE","89663-42M20"],["Toyota","RAV4","RAV4 2.0 3ZRFAE","89663-42M21"],["Toyota","RAV4","RAV4 2.0D 1ADFTV","89663-42N52"],["Toyota","RAV4","RAV4 2.0D 1ADFTV","89663-42N62"],["Toyota","RAV4","RAV4 2.2D 2ADFHV","89663-42243"],["Toyota","RAV4","RAV4 2.2D 2ADFHV","89663-42245"],["Toyota","RAV4","RAV4 2.2D 2ADFHV","89663-42246"],["Toyota","RAV4","RAV4 2.2D 2ADFHV","89663-42E70"],["Toyota","RAV4","RAV4 2.2D 2ADFTV","89663-42474"],["Toyota","RAV4","RAV4 2.2D 2ADFTV","89663-42782"],["Toyota","RAV4","RAV4 2.2D 2ADFTV","89663-42M90"],["Toyota","RAV4","RAV4 2.2D 2ADFTV","89663-42M91"],["Toyota","RAV4","RAV4 2.4 2AZFE","89663-42341"],["Toyota","RAV4","RAV4 2.4 2AZFE","89663-42351"],["Toyota","RAV4","RAV4 2.4 2AZFE","89663-42362"],["Toyota","RAV4","RAV4 2.4 2AZFE","89663-42370"],["Toyota","RAV4","RAV4 2.4 2AZFE","89663-42372"],["Toyota","RAV4","RAV4 2.4 2AZFE","89663-42491"],["Toyota","RAV4","RAV4 2.4 2AZFE","89663-42521"],["Toyota","RAV4","RAV4 2.4 2AZFE","89663-42711"],["Toyota","RAV4","RAV4 2.4 2AZFE","89663-42721"],["Toyota","RAV4","RAV4 2.4 2AZFE","89663-42731"],["Toyota","RAV4","RAV4 2.4 2AZFE","89663-42823"],["Toyota","RAV4","RAV4 2.4 2AZFE","89663-42831"],["Toyota","RAV4","RAV4 2.4 2AZFE","89663-42833"],["Toyota","RAV4","RAV4 2.4 2AZFE","89663-42840"],["Toyota","RAV4","RAV4 2.4 2AZFE","89663-42C72"],["Toyota","RAV4","RAV4 2.5 2ARFE","89663-42F03"],["Toyota","RAV4","RAV4 2.5 2ARFE","89663-42F11"],["Toyota","RAV4","RAV4 2.5 2ARFE","89663-42F13"],["Toyota","RAV4","RAV4 2.5 2ARFE","89663-42L90"],["Toyota","RAV4","RAV4 3.5 2GRFE","89663-42652"],["Toyota","RAV4","RAV4 3.5 2GRFE","89663-42751"],["Toyota","RAV4","RAV4 3.5 2GRFE","89663-42761"],["Toyota","RAV4","RAV4 3.5 2GRFE","89663-42853"],["Toyota","RAV4","RAV4 3.5 2GRFE","89663-42863"],["Toyota","RAV4","RAV4 3.5 2GRFE","89663-42A13"],["Toyota","RAV4","RAV4 3.5 2GRFE","89663-42A33"],["Toyota","Ractis","Ractis 1.3 2SZFE","89663-52D21"],["Toyota","Ractis","Ractis 1.5 1NZFE","89663-52840"],["Toyota","Sequoia","Sequoia 4.7 2UZFE","89663-0C192"],["Toyota","Sequoia","Sequoia 4.7 2UZFE","89663-0C202"],["Toyota","Sequoia","Sequoia 4.7 2UZFE","89663-0C291"],["Toyota","Sequoia","Sequoia 4.7 2UZFE","89663-0C301"],["Toyota","Sequoia","Sequoia 4.7 2UZFE","89663-0C330"],["Toyota","Sequoia","Sequoia 4.7 2UZFE","89663-0C490"],["Toyota","Sequoia","Sequoia 4.7 2UZFE","89663-0CC31"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-0C710"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-0CA11"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-0CA21"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-0CA71"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-0CA81"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-0CA91"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-0CB01"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-0CE20"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-0CG32"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-0CG33"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-0CJ43"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-0CJ54"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-0CJ60"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-0CK14"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-0CK24"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-0CK56"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-0CK66"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-0CM04"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-0CM41"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-YWL01"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-YWL02"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-YWL03"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-YWL04"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-YWL09"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-YWL10"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-YWL11"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-YWL12"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-YWL13"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-YWL14"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-YWL15"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-YWL16"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-YWL17"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-YWL18"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-YWL19"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-YWL20"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-YWL21"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-YWL22"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-YWL23"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-YWL24"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-YWL49"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-YWL50"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-YWL51"],["Toyota","Sequoia","Sequoia 5.7 3URFE","89663-YWL52"],["Toyota","Siena","Siena 3.5 2RGRFE","89663-08180"],["Toyota","Siena","Siena 3.5 2RGRFE","89663-08211"],["Toyota","Siena","Siena 3.5 2RGRFE","89663-08212"],["Toyota","Siena","Siena 3.5 2RGRFE","89663-08222"],["Toyota","Siena","Siena 3.5 2RGRFE","89663-08251"],["Toyota","Siena","Siena 3.5 2RGRFE","89663-08261"],["Toyota","Siena","Siena 3.5 2RGRFE","89663-08331"],["Toyota","Siena","Siena 3.5 2RGRFE","89663-08341"],["Toyota","Siena","Sienna 3.3 3MZFE","89663-08012"],["Toyota","Siena","Sienna 3.3 3MZFE","89663-08022"],["Toyota","Siena","Sienna 3.3 3MZFE","89663-08040"],["Toyota","Siena","Sienna 3.3 3MZFE","89663-08050"],["Toyota","Siena","Sienna 3.3 3MZFE","89663-08060"],["Toyota","Siena","Sienna 3.3 3MZFE","89663-08070"],["Toyota","Siena","Sienna 3.3 3MZFE","89663-08110"],["Toyota","Siena","Sienna 3.3 3MZFE","89663-08120"],["Toyota","Solara","Solara 2.4 2AZFE","89663-06011"],["Toyota","Solara","Solara 2.4 2AZFE","89663-06021"],["Toyota","Solara","Solara 2.4 2AZFE","89663-06022"],["Toyota","Solara","Solara 2.4 2AZFE","89663-06031"],["Toyota","Solara","Solara 2.4 2AZFE","89663-06032"],["Toyota","Solara","Solara 2.4 2AZFE","89663-06041"],["Toyota","Solara","Solara 2.4 2AZFE","89663-06042"],["Toyota","Solara","Solara 2.4 2AZFE","89663-06071"],["Toyota","Solara","Solara 2.4 2AZFE","89663-06081"],["Toyota","Solara","Solara 2.4 2AZFE","89663-06091"],["Toyota","Solara","Solara 2.4 2AZFE","89663-06241"],["Toyota","Solara","Solara 2.4 2AZFE","89663-06252"],["Toyota","Solara","Solara 2.4 2AZFE","89663-06253"],["Toyota","Solara","Solara 2.4 2AZFE","89663-06281"],["Toyota","Solara","Solara 2.4 2AZFE","89663-06412"],["Toyota","Solara","Solara 2.4 2AZFE","89663-06601"],["Toyota","Solara","Solara 2.4 2AZFE","89663-33361"],["Toyota","Solara","Solara 2.4 2AZFE","89663-33381"],["Toyota","Solara","Solara 3.3 3MZFE","89663-06391"],["Toyota","Solara","Solara 3.3 3MZFE","89663-06421"],["Toyota","Tacoma","Tacoma 2.7 2TRFE","89663-04161"],["Toyota","Tacoma","Tacoma 2.7 2TRFE","89663-04252"],["Toyota","Tacoma","Tacoma 2.7 2TRFE","89663-04462"],["Toyota","Tacoma","Tacoma 2.7 2TRFE","89663-04472"],["Toyota","Tacoma","Tacoma 2.7 2TRFE","89663-04481"],["Toyota","Tacoma","Tacoma 2.7 2TRFE","89663-04483"],["Toyota","Tacoma","Tacoma 2.7 2TRFE","89663-04602"],["Toyota","Tacoma","Tacoma 2.7 2TRFE","89663-04612"],["Toyota","Tacoma","Tacoma 2.7 2TRFE","89663-04622"],["Toyota","Tacoma","Tacoma 2.7 2TRFE","89663-04711"],["Toyota","Tacoma","Tacoma 2.7 2TRFE","89663-04721"],["Toyota","Tacoma","Tacoma 2.7 2TRFE","89663-04851"],["Toyota","Tacoma","Tacoma 2.7 2TRFE","89663-04861"],["Toyota","Tacoma","Tacoma 3.4 5VZFE","89663-04031"],["Toyota","Tacoma","Tacoma 3.4 5VZFE","89663-04041"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-04260"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-04262"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-04292"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-04302"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-04331"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-04341"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-04351"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-04391"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-04401"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-04411"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-04551"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-04671"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-04681"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-04801"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-04811"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-04821"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-YWG01"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-YWG02"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-YWG03"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-YWG04"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-YWG05"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-YWG06"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-YWG25"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-YWG27"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-YWG28"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-YWG30"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-YWG31"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-YWG33"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-YWG34"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-YWG36"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-YWG39"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-YWG42"],["Toyota","Tacoma","Tacoma 4.0 1GRFE","89663-YWG43"],["Toyota","ToyoAce","ToyoAce 3.0TD 1KDFTV","89663-25173"],["Toyota","ToyoAce","ToyoAce 3.0TD 1KDFTV","89663-25381"],["Toyota","Tundra","Tundra 4.0 1GRFE","89663-0CD82"],["Toyota","Tundra","Tundra 4.6 1URFE","89663-0C613"],["Toyota","Tundra","Tundra 4.6 1URFE","89663-0CC52"],["Toyota","Tundra","Tundra 4.6 1URFE","89663-0CC62"],["Toyota","Tundra","Tundra 4.7 2UZFE","89663-0C131"],["Toyota","Tundra","Tundra 4.7 2UZFE","89663-0C141"],["Toyota","Tundra","Tundra 4.7 2UZFE","89663-0C271"],["Toyota","Tundra","Tundra 4.7 2UZFE","89663-0C281"],["Toyota","Tundra","Tundra 4.7 2UZFE","89663-0CB61"],["Toyota","Tundra","Tundra 4.7 2UZFE","89663-0CB71"],["Toyota","Tundra","Tundra 4.7 2UZFE","89663-0CB91"],["Toyota","Tundra","Tundra 5.7 3URFBE","89663-0CK06"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0C572"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0C582"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0C592"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0C601"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0C602"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0C821"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0C831"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0C841"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0C851"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0C852"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0C891"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0C892"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CA01"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CA02"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CA31"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CA32"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CA33"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CA41"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CA42"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CA43"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CA51"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CA52"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CA53"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CA61"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CA63"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CD01"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CD11"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CD13"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CD21"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CD22"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CD31"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CD33"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CD61"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CD72"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CJ61"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CJ64"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CJ96"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CK00"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CK06"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CL03"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CL10"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CL13"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CL34"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-0CL44"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF05"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF06"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF07"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF08"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF13"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF14"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF15"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF16"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF17"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF18"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF19"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF20"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF21"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF22"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF23"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF24"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF25"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF26"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF27"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF28"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF29"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF30"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF31"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF32"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF33"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF34"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF35"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF36"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF94"],["Toyota","Tundra","Tundra 5.7 3URFE","89663-YWF95"],["Toyota","Urban Cruiser","Urban Cruiser 1.3 1NRFE","89663-52K80"],["Toyota","Urban Cruiser","Urban Cruiser 1.3 1NRFE","89663-52K81"],["Toyota","Venza","Venza 2.7 1ARFE","89663-0T040"],["Toyota","Venza","Venza 2.7 1ARFE","89663-0T063"],["Toyota","Venza","Venza 2.7 1ARFE","89663-0T070"],["Toyota","Venza","Venza 2.7 1ARFE","89663-0T073"],["Toyota","Venza","Venza 2.7 1ARFE","89663-0T111"],["Toyota","Venza","Venza 2.7 1ARFE","89663-0T121"],["Toyota","Venza","Venza 2.7 1ARFE","89663-0T160"],["Toyota","Venza","Venza 3.5 2GRFE","89663-0T051"],["Toyota","Venza","Venza 3.5 2GRFE","89663-0T101"],["Toyota","Venza","Venza 3.5 2GRFE","89663-0T171"],["Toyota","Venza","Venza 3.5 2GRFE","89663-0T181"],["Toyota","Verso","Verso 2.2D 2ADFHV","89663-0F097"],["Toyota","Verso","Verso 2.2D 2ADFHV","89663-0F098"],["Toyota","Vios","Vios 1.3 2NZFE","89663-52B71"],["Toyota","Vitz","Vitz 1.5 2SZFE","89663-52Q01"],["Toyota","Wish","Wish 1.8 1ZZFE","89663-68120"],["Toyota","Yaris","Yaris 1.3 2SZFE","89663-52823"],["Toyota","Yaris","Yaris 1.5 1NZFE","89663-52D30"],["Toyota","Yaris","Yaris 1.5 1NZFE","89663-52E91"],["Toyota","Yaris","Yaris 1.5 1NZFE","89663-52F01"],["Toyota","Yaris","Yaris 1.5 1NZFE","89663-52F11"]];
  window.ecuStockRows=entries;
  const services = ['Stage 1', 'Stage 2', 'EGR OFF', 'Mejora de consumo', 'Inmo OFF', 'DPF OFF', 'Otro servicio'];
  const vehicleModels = new Map();
  function addVehicleModel(brand,model) {
    if (!vehicleModels.has(brand)) vehicleModels.set(brand,new Set());
    vehicleModels.get(brand).add(model);
  }

  for (const [brand,model] of entries) addVehicleModel(brand,model);
  const solution = { service:'', brand:'', model:'', engine:'' };
  const manual = '__manual__';
  const draftKey = 'ecu-calibration-draft';
  let draft = null;
  try {
    const saved = JSON.parse(sessionStorage.getItem(draftKey));
    if (services.includes(saved?.service) &&
        [saved.brand,saved.model].every(value=>typeof value==='string' && value.length>0 && value.length<=100)) draft=saved;
  } catch {}
  const sortLabels = values => [...values].sort((a,b)=>a.localeCompare(b,'es-VE',{numeric:true}));
  const slug = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const options = (values,selected,prompt,customLabel) =>
    '<option value="">'+prompt+'</option>'+values.map(value=>'<option value="'+esc(value)+'" '+(selected===value?'selected':'')+'>'+esc(value)+'</option>').join('')+
    '<option value="'+manual+'" '+(selected===manual?'selected':'')+'>'+customLabel+'</option>';

  const br = 'https://www.br-performance.com/brp-barcelona/chiptuning/1-vehiculos/';
  // Peak power pairs retain the units used by the linked calibration provider.
  const hinoDiagnostic='https://www.jaltest.com/es/cobertura/17/1/943/camion/hino-japan/';
  const raizeBrochure='https://content.toyota.com.ph/uploads/vehicles/39/001_39_1749531160721_000.pdf#page=2';
  const sonicBrochure='https://autocatalogarchive.com/wp-content/uploads/2016/05/Chevrolet-Sonic-2016.pdf#page=18';
  const cx50Brochure='https://news.mazdausa.com/vehicles-2026-cx-50';
  const tritonBrochure='https://www.mitsubishi-motors.com.ph/content/dam/mitsubishi-motors-ph/images/brochures/26my-brochures/26MY%20Triton%20Flyer.pdf#page=2';
  const orochBrochure='https://cdn.group.renault.com/ren/ar/modelos/oroch-my26/RENAULT_OROCH_Brochure_2026-LOW_Q.pdf.asset.pdf/1776262087132.pdf#page=13';
  const ccBrochure='https://cdn.dealereprocess.org/cdn/brochures/volkswagen/2014-cc.pdf#page=5';
  const stageReferences = [
    ['Lexus','ES260','2.5 A25A-FKS · especificación china',152,null,'kW','https://manuals.plus/m/607ae3f43de57034c56ff891d3b00129383fd04b1659fdf7947d8c17247f122f.pdf#page=19'],
    ['Hino','Serie 500','A05C · serie 500 japonesa desde 2017',null,null,'HP',hinoDiagnostic],
    ['Hino','Serie 500','J08E · serie 500 japonesa desde 2017',null,null,'HP',hinoDiagnostic],
    ['Hino','Ranger','A05C · Ranger japonés desde 2017',null,null,'HP',hinoDiagnostic],
    ['Hino','Ranger','J08E · Ranger japonés desde 2017',null,null,'HP',hinoDiagnostic],
    ['Hino','Serie 700','E13C · serie 700 japonesa desde 2017',null,null,'HP',hinoDiagnostic],
    ['Hino','Profia','E13C · Profia japonés desde 2017',null,null,'HP',hinoDiagnostic],
    ['Hino','Dutro','N04C · Dutro japonés desde 2017',null,null,'HP',hinoDiagnostic],
    ['Lexus','IS200t','2.0 Turbo · especificación europea 2015',245,null,'CV','https://newsroom.lexus.eu/2015-lexus-to-launch-is-200t-with-innovative-20l-turbo-petrol-engine/'],
    ['Lexus','NX200t','2.0 Turbo · Canadá 2015',235,null,'HP','https://media.lexus.ca/content/dam/media-lexus/general/spec-sheets/15_NX_Specs_EN.pdf'],
    ['Scion','iM','1.8 2ZR-FAE · 2016',null,null,'HP','https://www.carnewscafe.com/wp-content/uploads/2015/07/2016-iM-Product-Specifications.pdf'],
    ['Scion','iQ','1.3 gasolina · ficha canadiense 2012',null,null,'HP','https://s3.amazonaws.com/toyota.site.toyota-v5/cuv_manuals/12cuv_iq_e.pdf#page=5'],
    ['Toyota','Avanza','1.3 1NR-VE · mercado filipino',null,null,'HP','https://www.toyota.com.ph/Avanza/1-3-e-mt'],
    ['Toyota','Avanza','1.5 2NR-VE · mercado filipino',null,null,'HP','https://toyota.com.ph/Avanza/1-5-g-cvt'],
    ['Toyota','Raize','1.0 Turbo 1KR-VET · mercado filipino',null,null,'HP',raizeBrochure],
    ['Toyota','Raize','1.2 WA-VE · mercado filipino',null,null,'HP',raizeBrochure],
    ['Toyota','Rush','1.5 gasolina · mercado paraguayo 2023',103,null,'HP','https://intranet.toyotoshi.com.py/wp-content/uploads/2024/07/Catalogo-Rush-2023.pdf'],
    ['Chevrolet','Groove','1.5 gasolina · Ecuador 2026',null,null,'HP','https://www.chevrolet.com.ec/content/dam/chevrolet/south-america/ecuador/espanol/index/shared-assets/ft-chevrolet-groove-2026.pdf'],
    ['Chevrolet','Optra','1.8 gasolina · Design, catálogo venezolano',null,null,'HP','https://fraco.net.ve/wp-content/uploads/2024/12/Catalogo-GM.pdf#page=3'],
    ['Chevrolet','Sonic','1.8 Ecotec · versión estadounidense 2016',138,null,'HP',sonicBrochure],
    ['Chevrolet','Sonic','1.4 Turbo · versión estadounidense 2016',null,null,'HP',sonicBrochure],
    ['Mazda','CX-50','2.5 Skyactiv-G atmosférico · EE. UU. 2026',187,null,'HP',cx50Brochure],
    ['Mazda','CX-50','2.5 Skyactiv-G Turbo · EE. UU. 2026',null,null,'HP',cx50Brochure],
    ['Mazda','CX-50','2.5 híbrido · EE. UU. 2025, potencia combinada',219,null,'HP','https://filecache.mediaroom.com/mr5mr_mazdausa2/224645/download/2025-CX-50%20Spec%20Deck.pdf#page=9'],
    ['Mitsubishi','Montero','IV 3.2 Di-D 4M41 · versión de 160 HP',160,null,'HP','https://www.denso-idownload.com/Files/DST-PC%20V10.01%20DIESEL%20ENGINES.pdf#page=4'],
    ['Mitsubishi','Montero Sport','2.4 diésel 4N15 · ficha de Costa Rica',178,null,'HP','https://www.mitsubishi.cr/wp-content/uploads/2020/03/Mitsubishimontero4x4-4x2-1.pdf'],
    ['Mitsubishi','Triton','2.4 diésel 4N16 Turbo · Filipinas 2026',null,null,'HP',tritonBrochure],
    ['Mitsubishi','Triton','2.4 diésel 4N16 biturbo · Filipinas 2026',null,null,'HP',tritonBrochure],
    ['Renault','Oroch','1.6 SCe · Argentina 2026',null,null,'HP',orochBrochure],
    ['Renault','Oroch','1.3 TCe Turbo · Argentina 2026',null,null,'HP',orochBrochure],
    ['Volkswagen','CC','2.0 TSI · EE. UU. 2014',200,null,'HP',ccBrochure],
    ['Volkswagen','CC','3.6 VR6 · EE. UU. 2014',280,null,'HP',ccBrochure],
    ['Nissan','March','1.6 HR16DE · México 2025',null,null,'HP','https://nissan.gtc-mx.com/hubfs/nissan-2025-march-catalogo_compressed%20%281%29.pdf#page=7'],
    ['Nissan','Urvan','2.5 diésel YD25 · ficha de Chile',null,null,'HP','https://www.nissan-cdn.net/content/dam/Nissan/cl/fichastecnicas/FICHA%20TECNICA%20URVAN.pdf'],
    ['Toyota','GR Corolla','1.6 Turbo G16E-GTS · 2024, 300 HP',300,null,'HP','https://www.toyota.com/content/dam/toyota/brochures/pdf/2024/grcorolla_ebrochure.pdf#page=16'],
    ['Toyota','GR86','2.4 FA-24 · versión estadounidense 2024, 228 HP',228,null,'HP','https://pressroom.toyota.com/2024-gr86-trueno-edition-throwback-spirit-modern-performance/'],
    ['Hino','Hino 300','4.0 TD diésel · 150 HP, Stage 1 aprox.',150,170,'HP','https://theautomotiveclinic.com.au/supported-vehicles/hino/300-series/'],
    ['Hino','Hino 300','4.0 VVT-i diésel · 147 HP, Stage 1 aprox.',147,165,'HP','https://theautomotiveclinic.com.au/supported-vehicles/hino/300-series/'],
    ['Audi','A4','B7 2.0 TDI · versión de 136 CV',136,180,'CV',br+'11-audi/256-a4/271-b7-2004-2008/274-2-0-tdi/'],
    ['Audi','A4','B7 2.0 TDI · versión de 170 CV',170,200,'CV',br+'11-audi/256-a4/271-b7-2004-2008/283-2-0-tdi-dpf/'],
    ['Audi','A4','B8 2.0 TDI · versión de 163 CV',163,205,'CV',br+'11-audi/256-a4/261-b8-2008-2011/4031-2-0-tdi/'],
    ['Audi','A4','B8 Facelift 2.0 TDI · versión de 143 CV',143,185,'CV',br+'11-audi/256-a4/4032-b8-facelift-2012-2015/4354-2-0-tdi/'],
    ['Audi','A4','B8 Facelift 2.0 TDI · versión de 150 CV',150,195,'CV',br+'11-audi/256-a4/4032-b8-facelift-2012-2015/6178-2-0-tdi/'],
    ['Audi','A4','B9 2.0 TDI · versión de 136 CV',136,195,'CV',br+'11-audi/256-a4/7018-b9-07-2015-2018/8826-2-0-tdi/'],
    ['Audi','A4','B9 2.0 TDI · versión de 150 CV',150,195,'CV',br+'11-audi/256-a4/7018-b9-07-2015-2018/7664-2-0-tdi/'],
    ['Audi','A4','B9 2.0 TDI · versión de 190 CV',190,220,'CV',br+'11-audi/256-a4/7018-b9-07-2015-2018/7019-2-0-tdi/'],
    ['BMW','X3','G01 xDrive 20d · versión de 190 CV',190,220,'CV',br+'5-bmw/651-x3/7360-g01-g08-2017-2024/9605-xdrive-20d/'],
    ['BMW','X3','G01 xDrive 20d · versión de 163 CV',163,220,'CV',br+'5-bmw/651-x3/7360-g01-g08-2017-2024/11767-xdrive-20d/'],
    ['Chevrolet','Onix','1.0 Turbo · versión 2019+ de 116 CV',116,130,'CV','https://ecutracer.com/chiptuning/chevrolet/onix/2019/1-0t-116hp/'],
    ['Ford','Focus','IV 1.5 EcoBoost · 2018–2022, 150 HP',150,183,'HP','https://ecufiles.com/chip-tuning/cars/ford/focus/iv-2018-2022/1-5t-ecoboost-150hp/stage-1/'],
    ['Ford','Mustang','VII 2.3 EcoBoost · versión estadounidense de 315 HP',315,330,'HP','https://www.br-performance.be/en-be/chiptuning/1-cars/23-ford/6133-mustang/13079-vii-2023/19445-2-3t-ecoboost-us/'],
    ['Lexus','IS250','XE20 2.5 V6 · 2005–2008, 208 HP',208,220,'HP','https://ecufiles.com/chip-tuning/cars/lexus/is/xe20-2005-2008/250-25-v6/25935/'],
    ['Mazda','CX-5','2.2 Skyactiv-D · 2015–2017, 150 HP',150,210,'HP','https://www.br-performance.be/en-be/chiptuning/1-cars/36-mazda/4716-cx-5/7399-2015-2017/7400-2-2-skyactiv-d/'],
    ['Mercedes-Benz','Clase C','W205 Facelift C200 1.5 M264 · 2018–2021',184,220,'HP','https://ecu-tuningfiles.com/en/vehicle-compatibility/mercedes-benz/c-klasse-w205-2018-2021-facelift'],
    ['Mitsubishi','Pajero','III 3.2 DiD · versión de 165 CV',165,190,'CV',br+'40-mitsubishi/2005-pajero/9534-2000-2005/2007-3-2-did/'],
    ['Mitsubishi','Pajero','IV 3.2 DiD · versión de 170 CV',170,200,'CV',br+'40-mitsubishi/2005-pajero/9535-2006-2014/6393-3-2-did/'],
    ['Peugeot','3008','II 1.6 THP · 2016–2018, 165 HP',165,190,'HP','https://www.br-performance.be/en-be/chiptuning/1-cars/43-peugeot/2246-3008/7448-2016-2020/7451-1-6-thp/'],
    ['Renault','Clio','II 1.5 dCi · 2001–2005, 65 CV',65,85,'CV',br+'45-renault/2453-clio/3620-clio-2-2001-2005/3621-1-5-dci/'],
    ['Renault','Clio','IV 0.9 TCe · 2012–2016, 90 CV',90,110,'CV',br+'45-renault/2453-clio/4839-clio-4-ph1-10-2012-2016/4842-0-9-tce/'],
    ['Renault','Clio','IV Facelift 1.5 dCi · 2016–2019, 90 CV',90,115,'CV',br+'45-renault/2453-clio/8600-clio-4-ph2-2016-2019/8691-1-5-dci/'],
    ['Toyota','Corolla','2.0 D4D · 2003–2007, 116 HP',116,150,'HP','https://www.br-performance.be/en-be/chiptuning/1-cars/53-toyota/2907-corolla/2908-2003-2007/7754-2-0-d4d/'],
    ['Toyota','Land Cruiser','3.0 D4D · versión de 173 CV',173,210,'CV',br+'53-toyota/7962-land-cruiser/7963-j150-j200-2004-2017/7964-3-0-d4d/'],
    ['Toyota','Tacoma','3.5 V6 · versión 2016 de 278 HP',278,300,'HP','https://ecufiles.com/chip-tuning/cars/toyota/tacoma/2016/3-5-v6-278hp/stage-1/'],
    ['Volkswagen','Polo','VI 1.0 TSI · 2017–2021, 95 CV',95,130,'CV',br+'54-volkswagen/3095-polo/9200-a0-ph1-2017-2021/10540-1-0-tsi/'],
    ['Volkswagen','Tiguan','II 2.0 TSI · 2016–2018, 220 HP (NZ)',220,260,'HP','https://www.br-performance.be/en-be/chiptuning/1-cars/54-volkswagen/3145-tiguan/7267-ii-nz-2016-2020/8955-2-0-tsi/'],
    ['Volkswagen','Tiguan','II Facelift R 2.0 TSI · versión de 320 HP (NZ)',320,380,'HP','https://www.br-performance.be/en-be/chiptuning/1-cars/54-volkswagen/3145-tiguan/11159-11-2020/12339-r-2-0-tsi/'],
    ['Toyota','GR Yaris','1.6 Turbo · versión europea de 261 HP',261,300,'HP','https://mcchip-dkr.com/en/news/chiptuning/performance-upgrade-gr-yaris-stage-1'],
    ['Toyota','Hilux','VIII 2.8 D · 2020–2025',204,230,'CV',br+'53-toyota/6865-hilux/11305-viii-facelift-06-2020-2025/12257-2-8d/'],
    ['Toyota','4Runner','4.0 V6 1GR-FE · versión de 245 HP',245,275,'HP','https://jvkpro.lv/en/services/stage1/toyota/4runner/4-0-v6-245hp'],
    ['Toyota','Fortuner','2.8 diésel · versión 2015',177,206,'HP','https://ecufiles.com/chip-tuning/solutions/stage-1/toyota/fortuner/'],
    ['Lexus','IS300','2.0 Turbo 8AR-FTS · versión de 241 BHP',241,265,'BHP','https://ecufile.eu/es/vehicle/lexus-is-300-2-0t-241hp-denso-d76f019xxx/'],
    ['Volkswagen','Golf','VII GTI 2.0 TSI · 2017–2018',230,300,'CV',br+'54-volkswagen/2968-golf/9023-golf-vii-mk2-02-2017-2020/9027-2-0-tsi-gti/'],
    ['Volkswagen','Golf','V GTI Edition 30 2.0 TFSI · 2003–2008',230,290,'CV',br+'54-volkswagen/2968-golf/2971-v-2003-2008/3006-gti-edition-30th-2-0-tfsi/?stage=1993'],
    ['Volkswagen','Amarok','2.0 TDI CR · versión de 180 CV',180,210,'CV','https://www.full-reprog.com/es/stage1/volkswagen/amarok/2-0-tdicr-180ch-180'],
    ['Ford','Ranger','III 3.2 TDCi · 2015–2018',200,230,'CV',br+'23-ford/1198-ranger/8530-iii-facelift-2015-2018/8727-3-2-tdci/'],
    ['Ford','Ranger','III 2.2 TDCi · 2015–2018',160,190,'CV',br+'23-ford/1198-ranger/8530-2016-2020/8532-2-2-tdci/'],
    ['Ford','Ranger','IV 2.0 EcoBlue · versión de 205 CV',205,220,'CV',br+'23-ford/1198-ranger/13071-2023/18319-2-0-ecoblue/'],
    ['BMW','Serie 3','F3x 320d · 2015–2019',190,220,'CV',br+'5-bmw/525-serie-3/7522-f3x-lci-06-2015-2019/7531-320d/'],
    ['Audi','A3','8V 2.0 TDI · versión de 150 CV, 2016–2018',150,195,'CV',br+'11-audi/213-a3/8607-8v-facelift-07-2016-2020/8612-2-0-tdi/'],
    ['Audi','A3','8V 2.0 TDI · versión de 184 CV',184,220,'CV',br+'11-audi/213-a3/8607-8v-mk2-07-2016-2020/8613-2-0-tdi/'],
    ['Renault','Megane','IV 1.5 dCi · 2016–2018',110,135,'CV',br+'45-renault/2547-megane/7584-megane-4-ph1-2015-2021/7832-1-5-dci/'],
    ['Nissan','Navara','D23 2.3 dCi biturbo Euro 6 · 2016–2019',190,210,'CV',br+'41-nissan/2047-np-300-navara/8481-d23-2016-2019/8983-2-3-dci-bi-turbo-euro-6/'],
    ['Peugeot','308','II GTI 1.6 THP · versión de 250 CV, 2015–2017',250,295,'CV',br+'43-peugeot/2263-308/5737-ii-2013-2017/9240-gti-1-6-thp/'],
    ['Chevrolet','Cruze','1.4 Turbo · versión de 140 BHP',140,170,'BHP','https://gp-powerecu.com/en/chiptuning/chevrolet/cruze/1-4-turbo-stage-1'],
    ['Mitsubishi','L200','V 2.4 DiD · versión de 181 HP',181,200,'HP','https://www.br-performance.lu/en-lu/chiptuning/1-cars/40-mitsubishi/1992-l200/8355-2015-2023/8357-2-4-did/'],
    ['Mercedes-Benz','Clase A','W177 A200 · versión de 163 BHP',163,175,'BHP','https://www.cscmotors.com/remapping-stats/Mercedes-Benz/a-class/w177-2018/a200-163hp-3364'],
    ['Mazda','Mazda 3','2.2 SkyActiv-D · 2016–2018',150,190,'BHP','https://www.cscmotors.com/remapping-stats/Mazda/3/2016-2018/3-2-2-skyactiv-d-150hp-3268']
  ];
  const knownStockVariants=new Set();
  for(const [brand,model,variant] of entries){
    const key=JSON.stringify([brand,model,variant]);
    if(knownStockVariants.has(key)||!variant||variant===model||variant===brand+' '+model)continue;
    knownStockVariants.add(key);
    stageReferences.push([brand,model,variant+' · archivo stock',null,null,'HP','#calibraciones']);
  }
  let stageCatalogReady=false;
  let stageCatalogLoading=null;
  function loadStageCatalog(){
    if(stageCatalogReady||stageCatalogLoading)return;
    stageCatalogLoading=fetch('assets/stage1-references.json').then(async response=>{
      if(!response.ok)throw new Error('Stage 1 catalog unavailable');
      const catalog=await response.json();
      for(const [brand,model,variants] of catalog){
        for(const [engine,original,tuned,reference] of variants){
          const url=new URL(reference,'https://ecufiles.com').href;
          stageReferences.push([brand,model,engine,original,tuned,'HP',url]);
        }
      }
      stageCatalogReady=true;
    }).catch(()=>{}).finally(()=>{
      stageCatalogLoading=null;
      refreshEngineFields();
    });
  }
  for (const [brand,model] of stageReferences) addVehicleModel(brand,model);

  // Vehicles in the request selector do not imply file availability or power data.
  const additionalModels = {
    Toyota:['Agya','Alphard','Avanza','Aygo','C-HR','Corolla Cross','Etios','GR86','GR Corolla','GR Yaris','Highlander','Innova','Raize','Rush','Sienna','Supra','Tacoma','Tundra','Urban Cruiser','Venza','Vios','Yaris Cross'],
    Lexus:['CT200h','ES260','ES300h','ES350','GS300','GS350','GX460','GX550','IS200t','IS250','IS350','LC500','LM350h','LS460','LS500','LX450d','LX470','LX570','LX600','NX200t','NX300','NX350','RC350','RX330','RX350','RX450h','RX500h','UX250h'],
    Hino:['Serie 500','Serie 700','Dutro','Ranger','Profia'],
    Scion:['FR-S','iA','iM','iQ','tC','xA','xB','xD'],
    Volkswagen:['Arteon','Bora','Caddy','CC','Crafter','Fox','Gol','Jetta','Nivus','Passat','Polo','Saveiro','Scirocco','T-Cross','T-Roc','Taos','Tiguan','Touareg','Transporter','Vento','Virtus'],
    Ford:['Bronco','Bronco Sport','EcoSport','Edge','Escape','Everest','Expedition','Explorer','F-150','F-250','Fiesta','Focus','Fusion','Kuga','Maverick','Mondeo','Mustang','Territory','Transit'],
    BMW:['Serie 1','Serie 2','Serie 4','Serie 5','Serie 6','Serie 7','Serie 8','X1','X2','X3','X4','X5','X6','X7','Z4','M2','M3','M4','M5'],
    Audi:['A1','A4','A5','A6','A7','A8','Q2','Q3','Q5','Q7','Q8','TT','S3','S4','RS3','RS5','RS6'],
    Renault:['Alaskan','Arkana','Captur','Clio','Duster','Fluence','Kangoo','Koleos','Kwid','Logan','Master','Oroch','Sandero','Scenic','Symbol','Trafic'],
    Nissan:['Almera','Frontier','Kicks','March','Maxima','Murano','Note','NP300','Pathfinder','Patrol','Qashqai','Sentra','Tiida','Urvan','Versa','X-Trail'],
    Peugeot:['206','207','208','301','306','307','408','508','2008','3008','5008','Boxer','Expert','Landtrek','Partner','Rifter'],
    Chevrolet:['Aveo','Blazer','Camaro','Captiva','Colorado','Equinox','Epica','Groove','Malibu','Montana','Onix','Optra','Orlando','S10','Silverado','Sonic','Spark','Suburban','Tahoe','Tracker','Trailblazer','Traverse','Trax'],
    Mitsubishi:['ASX','Eclipse Cross','Galant','Lancer','Montero','Montero Sport','Outlander','Pajero','Pajero Sport','Triton','Xpander'],
    'Mercedes-Benz':['Clase B','Clase C','Clase CLA','Clase CLS','Clase E','Clase G','Clase GLA','Clase GLB','Clase GLC','Clase GLE','Clase GLS','Clase S','Clase V','Clase X','Sprinter','Vito'],
    Mazda:['BT-50','CX-3','CX-30','CX-5','CX-50','CX-60','CX-7','CX-8','CX-9','CX-90','Mazda 2','Mazda 6','MX-5']
  };
  const modelKey = model => slug(model).replaceAll('-','');
  for (const [brand,models] of Object.entries(additionalModels)) {
    const known = new Set([...(vehicleModels.get(brand)||[])].map(modelKey));
    for (const model of models) {
      const key = modelKey(model);
      if (known.has(key)) continue;
      addVehicleModel(brand,model);
      known.add(key);
    }
  }


  const formatPower = new Intl.NumberFormat('es-VE',{maximumFractionDigits:1});
  const powerShape = [.15,.33,.52,.69,.81,.91,.97,1,.98,.93];
  function stageGraph(reference){
    if(!reference)return '<p>Selecciona la versión del motor para ver su comparación de potencia.</p>';
    const [, , , original, tuned, unit, source]=reference;
    const n=value=>formatPower.format(value);
    const increase=tuned-original;
    const percentage=increase/original*100;
    const maxPower=Math.ceil(tuned/40)*40;
    const x=fraction=>54+312*fraction;
    const y=power=>166-137*power/maxPower;
    const points=peak=>powerShape.map((fraction,i)=>x(i/(powerShape.length-1))+','+y(peak*fraction));
    const stock=points(original), stage=points(tuned);
    const sourceName=new URL(source).hostname.replace(/^www\./,'');
    return '<div class="stage-chart" data-stage-chart data-stage-mode="gain" data-stage-stock="'+esc(n(original)+' '+unit)+'" data-stage-tuned="'+esc(n(tuned)+' '+unit)+'" data-stage-gain="'+esc('+'+n(increase)+' '+unit+' · +'+n(percentage)+' %')+'"><div class="stage-metrics"><div><small>Original</small><strong>'+n(original)+' '+unit+'</strong></div>'+
      '<div><small>Con Stage 1</small><strong>'+n(tuned)+' '+unit+'</strong></div>'+
      '<div class="stage-gain"><small>Ganancia de potencia pico</small><strong>+'+n(increase)+' '+unit+' · +'+n(percentage)+' %</strong></div></div>'+
      '<div class="stage-legend" role="group" aria-label="Curvas de potencia">'+
      '<button type="button" class="stage-key-original" data-stage-view="original" aria-pressed="false"><span aria-hidden="true"></span>Original</button>'+
      '<button type="button" class="stage-key-tuned" data-stage-view="tuned" aria-pressed="false"><span aria-hidden="true"></span>Stage 1</button>'+
      '<button type="button" class="stage-key-gain" data-stage-view="gain" aria-pressed="true"><span aria-hidden="true"></span>Ganancia modelada</button></div>'+
      '<svg viewBox="0 0 390 219" role="img" aria-label="'+esc('Potencia pico de '+n(original)+' a '+n(tuned)+' '+unit+'; ganancia de '+n(percentage)+' por ciento.')+'">'+
      '<text x="54" y="15">Potencia ('+unit+')</text>'+
      [0,.25,.5,.75,1].map(step=>'<line class="stage-gridline" x1="54" x2="366" y1="'+y(step*maxPower)+'" y2="'+y(step*maxPower)+'"/>'+
        '<text x="45" y="'+(y(step*maxPower)+4)+'" text-anchor="end">'+n(step*maxPower)+'</text>'+
        '<text x="'+x(step)+'" y="184" text-anchor="middle">'+n(step*100)+' %</text>').join('')+
      '<path class="stage-axis" d="M54 29V166H366"/><text x="210" y="207" text-anchor="middle">Régimen relativo (ilustrativo)</text>'+
      '<polygon class="stage-band" points="'+[...stock,...stage.slice().reverse()].join(' ')+'"/>'+
      '<polyline class="stage-curve stage-original" pathLength="1" points="'+stock.join(' ')+'"/>'+
      '<polyline class="stage-curve" pathLength="1" points="'+stage.join(' ')+'"/></svg>'+
      '<p class="stage-source">Picos de potencia publicados por el preparador. Curvas ilustrativas sobre un régimen relativo. <a href="'+esc(source)+'" target="_blank" rel="noopener noreferrer">Fuente: '+esc(sourceName)+'</a>.</p></div>';
  }
  // Animate when the comparison becomes visible; replay on mode or engine changes.
  let observedStageChart=null;
  function replayStageChart(chart){
    chart.removeAttribute('data-stage-running');
    void chart.offsetWidth;
    chart.setAttribute('data-stage-running','true');
  }
  const stageObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
      stageObserver.unobserve(entry.target);
      if(entry.target.isConnected)replayStageChart(entry.target);
    }
  },{threshold:.12}):null;
  function watchStageChart(){
    const chart=app.querySelector('[data-stage-chart]');
    if(chart===observedStageChart)return;
    if(observedStageChart)stageObserver?.unobserve(observedStageChart);
    observedStageChart=chart;
    if(chart){if(stageObserver)stageObserver.observe(chart);else replayStageChart(chart)}
  }
  app.addEventListener('click',event=>{
    const button=event.target.closest('[data-stage-view]');
    const chart=button?.closest('[data-stage-chart]');
    if(!chart)return;
    const mode=button.dataset.stageView;
    if(!['original','tuned','gain'].includes(mode))return;
    chart.dataset.stageMode=mode;
    chart.querySelectorAll('[data-stage-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    chart.querySelector('svg').setAttribute('aria-label',mode==='original'?'Curva original: '+chart.dataset.stageStock:mode==='tuned'?'Curva Stage 1: '+chart.dataset.stageTuned:'Comparación original '+chart.dataset.stageStock+' y Stage 1 '+chart.dataset.stageTuned+'. Ganancia modelada: '+chart.dataset.stageGain);
    stageObserver?.unobserve(chart);
    replayStageChart(chart);
  });
  new MutationObserver(watchStageChart).observe(app,{childList:true,subtree:true});
  watchStageChart();
  const matchingStageReferences=()=>stageReferences.filter(([brand,model])=>brand===solution.brand && model===solution.model);
  function selectedEngineIndex(references){
    return solution.engine||(references.length===1?'0':'');
  }
  function engineFields(){
    if(!solution.model)return '';
    const references=matchingStageReferences();
    if(!references.length && stageCatalogLoading)return '<p role="status">Cargando motorizaciones…</p>';
    const selected=selectedEngineIndex(references);
    return (references.length?'<label class="field">Motorización<select name="engine" required><option value="">Selecciona el motor</option>'+
      references.map((item,index)=>'<option value="'+index+'" '+(String(index)===selected?'selected':'')+'>'+esc(item[2])+'</option>').join('')+
      '<option value="'+manual+'" '+(selected===manual?'selected':'')+'>Otra motorización</option></select></label>':'')+
      (!references.length||selected===manual?'<label class="field">Motor o código de motor<input name="customEngine" required maxlength="100" placeholder="Ej. 2.8 diésel, 1GD-FTV"></label>':'');
  }
  function stagePanel(){
    if(solution.service!=='Stage 1'||!solution.model)return '';
    const references=matchingStageReferences();
    const motor=references[selectedEngineIndex(references)];
    let comparison;
    if(motor?.[4])comparison=stageGraph(motor);
    else if(motor){
      comparison='<p>'+esc(motor[2])+(motor[3]?' · Potencia original: <strong>'+formatPower.format(motor[3])+' '+esc(motor[5])+'</strong>':'')+
        '</p><p>Esta motorización todavía no tiene una cifra Stage 1 publicada. Puedes solicitar una evaluación. <a class="stage-source" href="'+esc(motor[6])+'" target="_blank" rel="noopener noreferrer">Ver ficha de origen</a>.</p>';
    }else if(stageCatalogLoading)comparison='<p>Buscando referencias Stage 1…</p>';
    else if(references.length&&solution.engine!==manual)comparison='<p>Selecciona la motorización para ver la potencia publicada.</p>';
    else comparison='<p>Referencia Stage 1 pendiente para esta motorización. Puedes solicitar una evaluación a medida.</p>';
    return '<section class="stage-simulator" data-stage-panel aria-live="polite"><h3>Comparador de potencia Stage 1</h3>'+comparison+'</section>';
  }
  function refreshEngineFields(){
    const slot=app.querySelector('[data-engine-slot]');
    if(slot){
      const custom=slot.querySelector('[name="customEngine"]')?.value;
      slot.innerHTML=engineFields();
      if(custom&&slot.querySelector('[name="customEngine"]'))slot.querySelector('[name="customEngine"]').value=custom;
    }
    const panel=app.querySelector('[data-stage-panel]');
    if(panel)panel.outerHTML=stagePanel();
  }

  const serviceRoute='servicio-calibracion/';
  const basePrice=service=>{const entry=servicePrices.find(x=>x.slug===slug(service));return entry?'USD '+numberVe(entry.usd):'Precio por confirmar'};
  function solutionPanel(){
    return '<section id="vehicle-solutions" style="margin-block:0 26px"><div class="heading"><div><h2>Soluciones de calibración</h2><p>Elige el servicio que necesitas.</p></div></div>'+
      '<div class="shop-kinds">'+services.map(service=>'<a class="shop-kind" href="'+esc(window.ecuServicePath(slug(service))||('#'+serviceRoute+slug(service)))+'"><span class="shop-kind-icon">'+icon('chip')+'</span><span><strong>'+esc(service)+'</strong><small>Desde '+basePrice(service)+'</small></span></a>').join('')+'</div></section>';
  }
  function solutionDetail(){
    return '<div data-vehicle-solution-detail><div class="heading"><div><h2>Selecciona tu vehículo</h2><p>Elige una marca y un modelo para consultar las soluciones disponibles.</p></div></div>'+
      '<form class="shop-filter-panel formgrid" data-vehicle-solution-form>'+
        '<label class="field">Marca<select name="brand" required>'+options(sortLabels(vehicleModels.keys()),solution.brand,'Selecciona la marca','Otra marca')+'</select></label>'+
        (solution.brand===manual?'<label class="field">Nombre de la marca<input name="customBrand" required maxlength="100"></label>':'')+
        '<label class="field">Modelo<select name="model" required '+(!solution.brand?'disabled':'')+'>'+options(sortLabels(vehicleModels.get(solution.brand)||[]),solution.model,'Selecciona el modelo','Otro modelo')+'</select></label>'+
        (solution.model===manual?'<label class="field">Nombre del modelo<input name="customModel" required maxlength="100"></label>':'')+
        '<div data-engine-slot>'+engineFields()+'</div>'+
        '<div class="row"><button class="btn" type="submit">Buscar solución</button></div></form><div data-vehicle-solution-results role="status"></div>'+stagePanel()+'</div>';
  }
  window.calibrationServicePage=function(route){
    const service=services.find(item=>slug(item)===route.slice(serviceRoute.length));
    if(!service)return heading('Calibraciones','Servicio no disponible','')+section(btn('Volver a Calibraciones','#calibraciones'));
    if(solution.service!==service)Object.assign(solution,{service,brand:'',model:'',engine:''});
    loadStageCatalog();
    const banner=heading('Soluciones de calibración',service,'Precio base: '+basePrice(service)+' · Consulta la disponibilidad o pide una solución personalizada.')
      .replace('class="pagehead"','class="pagehead" data-service-banner style="--service-banner:url(assets/calibration-services/'+slug(service)+'.webp)"');
    return banner+
      section('<div class="row" style="margin-bottom:24px">'+btn('Volver a Calibraciones','#calibraciones',true)+'</div>'+solutionDetail())+(window.ecuServiceInfo?window.ecuServiceInfo(route):'');
  };
  function refreshSolutionDetail(panel,focusSelector){
    panel.outerHTML=solutionDetail();
    app.querySelector(focusSelector)?.focus({preventScroll:true});
  }
  const previousRequestPage=requestPage;
  requestPage=function(){
    const page=previousRequestPage();
    if(!draft)return page;
    return page.replace('<div class="tech-form-heading"><span>01</span>',
      '<input type="hidden" name="calibrationService" value="'+esc(draft.service)+'"><p class="muted"><strong>Servicio solicitado:</strong> '+esc(draft.service)+'</p><div class="tech-form-heading"><span>01</span>');
  };
  const previousSolutionRender=render;
  render=function(){
    previousSolutionRender();
    if(!draft)return;
    const form=app.querySelector('.tech-form');
    if(form){
      form.elements.marca.value=draft.brand;
      form.elements.modelo.value=draft.model;
      form.elements.motor.value=typeof draft.engine==='string'?draft.engine.slice(0,100):'';
    }else if(user && !authBusy && !recovery && window.ecuRouteHash()==='#cuenta'){
      app.querySelector('.section .wrap')?.insertAdjacentHTML('afterbegin',
        '<p>'+btn('Continuar solicitud de '+esc(draft.service),'#solicitud')+'</p>');
    }
  };

  const previousSolutionSubmit=sendRequest;
  sendRequest=async function(event){
    await previousSolutionSubmit(event);
    if(event.target.dataset.sending==='true' && window.ecuRouteHash()==='#cuenta'){
      draft=null;
      try{sessionStorage.removeItem(draftKey)}catch{}
    }
  };

  app.addEventListener('click',event=>{
    if(event.target.closest('[data-car="request"]')){
      draft=null;try{sessionStorage.removeItem(draftKey)}catch{}
    }
    const requestButton=event.target.closest('[data-vehicle-request]');
    if(!requestButton)return;
    draft=JSON.parse(requestButton.dataset.vehicleRequest);
    try{sessionStorage.setItem(draftKey,JSON.stringify(draft))}catch{}
    location.hash='solicitud';
  });
  app.addEventListener('change',event=>{
    const field=event.target;
    const form=field.closest('[data-vehicle-solution-form]');
    if(!form)return;
    if(field.name==='engine'){
      solution.engine=field.value;
      form.nextElementSibling.textContent='';
      refreshEngineFields();
      form.elements[solution.engine===manual?'customEngine':'engine']?.focus({preventScroll:true});
      return;
    }
    if(!['brand','model'].includes(field.name))return;
    const customBrand=form.elements.customBrand?.value;
    solution[field.name]=field.value;
    solution.engine='';
    if(field.name==='brand')solution.model='';
    const focus=field.name==='brand'?(field.value===manual?'customBrand':'model'):(field.value===manual?'customModel':matchingStageReferences().length?'engine':'customEngine');
    refreshSolutionDetail(form.closest('[data-vehicle-solution-detail]'),'[data-vehicle-solution-form] [name="'+focus+'"]');
    const updated=app.querySelector('[data-vehicle-solution-form]');
    if(field.name==='model' && updated.elements.customBrand)updated.elements.customBrand.value=customBrand||'';
  });
  app.addEventListener('submit',event=>{
    const form=event.target.closest('[data-vehicle-solution-form]');
    if(!form)return;
    event.preventDefault();
    const fields=new FormData(form);
    const brand=String(fields.get(solution.brand===manual?'customBrand':'brand')||'').trim();
    const model=String(fields.get(solution.model===manual?'customModel':'model')||'').trim();
    const result=form.nextElementSibling;
    const engineField=fields.get('engine');
    const engine=String(fields.get('customEngine')||matchingStageReferences()[engineField]?.[2]||'').trim().slice(0,100);
    if(!brand||!model||!engine){result.textContent='Completa la marca, el modelo y la motorización.';return}
    const {service}=solution;
    const productSlug='calibracion-'+[service,brand,model].map(slug).join('-');
    const matches=service==='Otro servicio'?[]:state.items.filter(item=>
      item.kind==='calibration' && item.slug===productSlug && Number(item.price)>0);
    result.innerHTML='<div class="shop-empty"><h3>'+esc(service+' · '+brand+' '+model)+'</h3><p>'+esc(engine)+'</p>'+
      (matches.length?matches.map(item=>'<p>'+esc(item.name)+' · '+esc(item.currency||'USD')+' '+numberVe(Number(item.price))+'</p><button class="btn" type="button" data-shop-action="add" data-shop-id="'+esc(item.id)+'">Agregar al carrito</button>').join(''):
       '<p>Precio base del servicio: '+basePrice(service)+'. El técnico confirmará el importe según tu vehículo.</p>')+
      '<button type="button" class="btn secondary" data-vehicle-request="'+esc(JSON.stringify({service,brand,model,engine}))+'">Solicitar solución a medida</button></div>';
  });
  const previous = catalogue;
  const brands = ['Toyota', 'Lexus', 'Hino', 'Scion'];
  const logos = ["https://upload.wikimedia.org/wikipedia/commons/7/78/Toyota_Logo.svg","https://upload.wikimedia.org/wikipedia/commons/b/b7/Lexus_Logo.svg","https://upload.wikimedia.org/wikipedia/commons/4/47/Hino_Motors_logo.svg","https://upload.wikimedia.org/wikipedia/commons/8/8e/Scion_logo.png"];
  const selection = {brand:'', model:'', query:''};
  const normalize = value => value.toLowerCase().replace(/[^a-z0-9]/g,'');
  const style = document.createElement('style');
  style.textContent = `
    .pagehead.cover.calibraciones[data-service-banner]{background:linear-gradient(90deg,#102034 27%,transparent 76%),var(--service-banner) right center / 65% auto no-repeat,#102034}
    @media(max-width:600px){.pagehead.cover.calibraciones[data-service-banner]{background:linear-gradient(90deg,#102034ec,#1020345c),var(--service-banner) center / cover no-repeat,#102034}}
    .stage-simulator{margin:20px 0;padding:clamp(16px,3vw,28px);border-radius:14px;background:var(--panel);color:var(--white)}
    .stage-simulator .field,.stage-simulator p,.stage-metrics small{color:var(--steel)}
    .stage-simulator svg{display:block;width:100%;max-width:620px;margin:12px auto 0;overflow:visible}
    .stage-simulator svg text{fill:var(--steel);font-size:11px}
    .stage-metrics{display:flex;flex-wrap:wrap;gap:12px 28px;margin-top:14px}
    .stage-metrics small,.stage-metrics strong{display:block}
    .stage-metrics strong{font-size:clamp(16px,2.4vw,23px)}
    .stage-gain strong,.stage-key-gain{color:#66e4a7}
    .stage-legend{display:flex;flex-wrap:wrap;gap:8px;margin:20px 0 12px;font-size:14px}
    .stage-legend button{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:42px;padding:9px 15px;border:1px solid #405267;border-radius:8px;background:#142536;color:#b9c9df;font:inherit;font-weight:650;cursor:pointer;transition:background .18s,border-color .18s,box-shadow .18s;white-space:normal}
    .stage-legend button span{width:19px;height:3px;border-radius:8px;background:currentColor;flex:none}
    .stage-legend .stage-key-tuned{color:#ff954e}
    .stage-legend .stage-key-gain{color:#66e4a7}
    .stage-legend button:hover{background:#22374e}
    .stage-legend button[aria-pressed="true"]{background:#22374e;border-color:currentColor;box-shadow:inset 0 -2px 0 currentColor}
    .stage-legend button:focus-visible{outline:2px solid #f8faff;outline-offset:3px}
    .stage-chart[data-stage-mode="original"] :is(.stage-band,.stage-curve:not(.stage-original)),.stage-chart[data-stage-mode="tuned"] :is(.stage-band,.stage-original){display:none}
    .stage-band{fill:#4ad891;fill-opacity:.42}
    .stage-chart[data-stage-running="true"][data-stage-mode="gain"] .stage-band{animation:stage-point 1.15s ease-out both}
    .stage-chart[data-stage-running="true"] .stage-curve{animation:stage-draw 1s cubic-bezier(.16,.78,.36,1) both}
    .stage-chart[data-stage-running="true"][data-stage-mode="gain"] .stage-curve:not(.stage-original){animation-delay:.12s}
    @media(max-width:480px){.stage-legend{gap:6px}.stage-legend button{flex:1 1 auto;padding:8px 10px;min-height:44px;font-size:12px}.stage-legend button span{width:13px}.stage-simulator svg text{font-size:12px}}
    .stage-simulator .stage-original{stroke:#b9c9df}
    .stage-source a,.stage-simulator a.stage-source{color:#ffd097;text-decoration:underline}
    @media(prefers-reduced-motion:reduce){.stage-simulator .stage-band{animation:none}}
    .stage-gridline{stroke:#35475b}
    .stage-axis{fill:none;stroke:var(--steel)}
    .stage-curve{fill:none;stroke:var(--orange);stroke-width:3;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:0}
    .stage-simulator circle{fill:var(--white)}
    .stage-simulator .stage-target{fill:var(--orange);animation:stage-point 750ms ease-out both}
    @keyframes stage-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
    @keyframes stage-point{0%,70%{opacity:0}to{opacity:1}}
    @media(prefers-reduced-motion:reduce){.stage-chart[data-stage-running="true"] .stage-curve,.stage-chart[data-stage-running="true"][data-stage-mode="gain"] .stage-band,.stage-simulator .stage-target{animation:none!important}}
    #stock-catalog .stock-nav{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-block:14px}
    #stock-catalog .stock-nav button{background:none;border:0;padding:4px 0;color:inherit;text-decoration:underline;cursor:pointer}
    #stock-catalog .stock-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,205px),1fr));gap:16px}
    #stock-catalog .stock-tile{display:flex;flex-direction:column;align-items:flex-start;gap:8px;text-align:left;color:#132233;background:#fff;border:1px solid #ccd6df;border-radius:14px;padding:22px;cursor:pointer;transition:border-color .18s,box-shadow .18s}
    #stock-catalog .stock-tile:hover,#stock-catalog .stock-tile:focus-visible{border-color:#ed762c;box-shadow:0 8px 24px #14253618}
    #stock-catalog .stock-tile img{width:100%;height:76px;object-fit:contain;margin-block:4px 10px}
    #stock-catalog .stock-tile strong{font-size:1.15rem}
    #stock-catalog .stock-tile span{color:#526376}
    #stock-catalog .stock-variant{margin-block:14px}
    #stock-catalog .stock-refs{display:flex;flex-wrap:wrap;gap:8px;padding:0;list-style:none}
    #stock-catalog .stock-refs li{padding:6px 10px;border-radius:6px;background:#eaf0f5;color:#142536}
  `;
  document.head.append(style);
  catalogue = function(type) {
    if (type !== 'calibraciones') return previous(type);
    return previous(type, () => solutionPanel()+'<div id="stock-catalog" style="margin-block:26px 40px"><h2>Archivos originales (Stock)</h2><nav class="stock-nav" aria-label="Ruta del catálogo" data-stock-nav></nav><div class="filters"><input class="search" data-stock-search aria-label="Buscar modelo, motor o referencia ECU" placeholder="Buscar modelo, motor o referencia ECU" value="'+esc(selection.query)+'"></div><p class="muted" data-stock-count aria-live="polite"></p><div data-stock-results></div></div>');
  };
  const label = (n, singular, plural) => n+' '+(n===1?singular:plural);
  const tile = (name, detail, action, logo='') => '<button type="button" class="stock-tile" data-stock-'+action+'="'+esc(name)+'">'+logo+'<strong>'+esc(name)+'</strong><span>'+esc(detail)+'</span></button>';
  function renderStock(panel) {
    const {brand,model,query} = selection;
    const term = normalize(query);
    const matches = entries.filter(([b,m,v,r])=>(!brand||b===brand)&&(!model||m===model)&&normalize([b,m,v,r].join(' ')).includes(term));
    panel.querySelector('[data-stock-nav]').innerHTML = brand ? '<button type="button" data-stock-brand="">Marcas</button><span aria-hidden="true">/</span>'+(model?'<button type="button" data-stock-model="">'+esc(brand)+'</button><span aria-hidden="true">/</span><strong aria-current="page">'+esc(model)+'</strong>':'<strong aria-current="page">'+esc(brand)+'</strong>') : '';
    panel.querySelector('[data-stock-count]').textContent = label(matches.length,'referencia','referencias');
    let content;
    if (!matches.length) {
      content = '<p class="muted">No hay resultados para esta búsqueda.</p>';
    } else if (!brand) {
      content = '<div class="stock-grid">'+brands.map((name,i)=>{
        const models = new Set(matches.filter(row=>row[0]===name).map(row=>row[1]));
        return models.size ? tile(name,label(models.size,'modelo','modelos'),'brand','<img src="'+logos[i]+'" alt="" loading="lazy" decoding="async">') : '';
      }).join('')+'</div>';
    } else if (!model) {
      const models = [...new Set(matches.map(row=>row[1]))].sort((a,b)=>a.localeCompare(b,'es-VE'));
      content = '<h3>Modelos '+esc(brand)+'</h3><div class="stock-grid">'+models.map(name=>tile(name,label(matches.filter(row=>row[1]===name).length,'referencia Stock','referencias Stock'),'model')).join('')+'</div>';
    } else {
      const variants = [...new Set(matches.map(row=>row[2]))];
      content = '<h3>'+esc(brand+' '+model)+'</h3>'+variants.map(variant=>{
        const refs = matches.filter(row=>row[2]===variant).map(row=>'<li>'+esc(row[3]||'Referencia por confirmar')+'</li>').join('');
        return '<article class="card stock-variant"><div class="card-body"><h4>'+esc(variant)+'</h4><p>Archivo original (Stock) · Precio pendiente</p><p>Referencias de ECU</p><ul class="stock-refs">'+refs+'</ul></div></article>';
      }).join('');
    }
    panel.querySelector('[data-stock-results]').innerHTML = content;
  }
  const oldRender = render;
  render = function() {
    oldRender();
    const panel = app.querySelector('#stock-catalog');
    if (panel) renderStock(panel);
  };
  app.addEventListener('input', event=>{
    if (!event.target.matches('[data-stock-search]')) return;
    selection.query = event.target.value;
    renderStock(event.target.closest('#stock-catalog'));
  });
  app.addEventListener('click', event=>{
    const button = event.target.closest('[data-stock-brand],[data-stock-model]');
    if (!button) return;
    const panel = button.closest('#stock-catalog');
    if (button.hasAttribute('data-stock-brand')) {
      selection.brand = button.dataset.stockBrand;
      selection.model = '';
    } else {
      selection.model = button.dataset.stockModel;
    }
    selection.query = '';
    panel.querySelector('[data-stock-search]').value = '';
    renderStock(panel);
    const heading = panel.querySelector('[data-stock-results] h3') || panel.querySelector('h2');
    heading.tabIndex = -1;
    heading.focus({preventScroll:true});
  });
  const panel = app.querySelector('#stock-catalog');
  if (panel) renderStock(panel);
})();

/* Mi garaje */
(()=>{
 let pending=null;
 const name=v=>[v.nickname,[v.vehicle_make,v.vehicle_model,v.vehicle_year].filter(Boolean).join(' ')].filter(Boolean).join(' · ');
 const api=()=>db.from('customer_vehicles');
 function fill(form,v){
  for(const [field,key] of Object.entries({marca:'vehicle_make',modelo:'vehicle_model',anio:'vehicle_year',motor:'engine',ecu:'ecu'}))form.elements[field].value=v?.[key]??'';
 }
 async function load(root,form){
  const owner=user.id,target=root||form;
  const {data:cars,error}=await api().select('*').eq('owner_id',owner).order('created_at',{ascending:false});
  if(user?.id!==owner||!target.isConnected)return;
  if(error){if(root)root.innerHTML='<p>No pudimos cargar tu garaje. Presiona Actualizar para intentar de nuevo.</p>';return}
  if(form){
   if(!cars.length)return;
   const label=document.createElement('label');label.className='field';label.textContent='Mi garaje';
   const select=document.createElement('select');select.name='garage_id';select.add(new Option('Ingresar datos manualmente',''));
   cars.forEach(v=>select.add(new Option(name(v),v.id)));
   label.append(select);form.querySelector('.formgrid').before(label);
   const original=Object.fromEntries(['marca','modelo','anio','motor','ecu'].map(k=>[k,form.elements[k].value]));
   select.onchange=()=>{
    const car=cars.find(v=>v.id===select.value);
    if(car)fill(form,car);else for(const [k,value] of Object.entries(original))form.elements[k].value=value;
   };
   if(pending?.owner===owner&&cars.some(v=>v.id===pending.id)){
    select.value=pending.id;pending=null;select.onchange();
   }
   return;
  }
  const requests=state.requests;
  const work=r=>`<div class="garage-job"><button class="tab" data-tech-action="view" data-tech-id="${r.id}">#${esc(r.id.slice(0,8))} · ${esc(statuses[r.status]||r.status)} · ${new Date(r.created_at).toLocaleDateString('es-VE')}</button><button class="tab" data-unlink="${r.id}">Desvincular</button></div>`;
  root.innerHTML=`<div class="garage-head"><div><h2>Mi garaje</h2><p>Guarda los datos de tus vehículos para usarlos en tus solicitudes.</p></div><button class="btn" data-car="new">Agregar vehículo</button></div>
   <div class="my-grid">${cars.map(v=>{
    const jobs=requests.filter(r=>r.garage_id===v.id);
    return `<article class="my-card" data-car-id="${v.id}"><div class="eyebrow">${icon('chip')} ${esc(v.nickname||'Vehículo')}</div>
    <h3>${esc([v.vehicle_make,v.vehicle_model,v.vehicle_year].filter(Boolean).join(' '))}</h3>
    <div>Motor · ${esc(v.engine||'Sin indicar')}<br>ECU · ${esc(v.ecu||'Sin indicar')}</div>
    <details><summary>Historial de trabajos (${jobs.length})</summary>
    ${jobs.map(work).join('')||'<p>Aún no hay trabajos vinculados.</p>'}
    ${requests.some(r=>!r.garage_id)?`<form class="garage-link"><label class="field">Vincular una solicitud anterior<select name="ticket" required><option value="">Selecciona la solicitud</option>${requests.filter(r=>!r.garage_id).map(r=>`<option value="${r.id}">#${esc(r.id.slice(0,8))} · ${esc(name(r))}</option>`).join('')}</select></label><button class="tab">Vincular</button></form>`:''}</details>
    <div class="row"><button class="btn" data-car="request">Nueva solicitud</button><button class="tab" data-car="edit">Editar</button><button class="tab" data-car="remove">Eliminar</button></div></article>`
   }).join('')}</div>${!cars.length?empty('Todavía no tienes vehículos guardados.'):''}`;
  async function assign(ticket,vehicle,button){
   button.disabled=true;
   const result=await db.rpc('assign_own_vehicle',{ticket,vehicle});
   if(owner!==user?.id)return;
   if(result.error){button.disabled=false;return toast('No se pudo actualizar el historial.')}
   const r=state.requests.find(r=>r.id===ticket);if(r)r.garage_id=vehicle;
   if(root.isConnected){render();toast(vehicle?'Solicitud vinculada.':'Solicitud desvinculada.')}
  }
  root.onsubmit=e=>{e.preventDefault();assign(e.target.elements.ticket.value,e.target.closest('[data-car-id]').dataset.carId,e.target.querySelector('button'))};
  root.onclick=e=>{
   const b=e.target.closest('button');if(!b||user?.id!==owner)return;
   if(b.dataset.unlink)return assign(b.dataset.unlink,null,b);
   const action=b.dataset.car;if(!action)return;
   const car=cars.find(v=>v.id===b.closest('[data-car-id]')?.dataset.carId);
   if(action==='request'){pending={owner,id:car.id};location.hash='solicitud';return}
   const m=document.querySelector('#modal'),remove=action==='remove';
   m.innerHTML=`<h3>${remove?'Eliminar vehículo':car?'Editar vehículo':'Agregar vehículo'}</h3><form class="garage-editor">${remove?'<p>¿Quieres eliminar '+esc(name(car))+' de tu garaje? Tus solicitudes y archivos se conservarán.</p>':
    adminField('nickname','Alias (opcional)',car?.nickname||'','text',false,'maxlength="60" placeholder="Ej. Camioneta del taller"')+
    '<div class="formgrid">'+adminField('vehicle_make','Marca',car?.vehicle_make||'','text',true,'maxlength="100"')+adminField('vehicle_model','Modelo',car?.vehicle_model||'','text',true,'maxlength="100"')+'</div>'+
    adminField('vehicle_year','Año',car?.vehicle_year||'','number',false,'min="1900" max="2100"')+
    '<label class="field">Motor<textarea name="engine" rows="2" maxlength="100">'+esc(car?.engine||'')+'</textarea></label>'+
    adminField('ecu','Identificación de ECU',car?.ecu||'','text',false,'maxlength="120"')}
    <p role="alert"></p><div class="row"><button class="btn">${remove?'Eliminar vehículo':'Guardar vehículo'}</button><button type="button" class="tab">Cancelar</button></div></form>`;
   const editor=m.querySelector('form');editor.querySelector('.tab').onclick=()=>m.close();
   editor.onsubmit=async ev=>{
    ev.preventDefault();if(user?.id!==owner)return m.close();
    const d=Object.fromEntries(new FormData(editor)),save=editor.querySelector('.btn');
    save.disabled=true;
    const result=await (remove?api().delete().eq('id',car.id):car?api().update(clean(d)).eq('id',car.id):api().insert(clean(d))).select('id').single();
    if(user?.id!==owner)return;
    if(result.error){save.disabled=false;editor.querySelector('p[role]').textContent='No se pudo guardar el cambio. Revisa los datos e intenta de nuevo.';return}
    if(remove)state.requests.forEach(r=>{if(r.garage_id===car.id)r.garage_id=null});
    if(editor.isConnected)m.close();render();toast(remove?'Vehículo eliminado.':'Vehículo guardado.');
   };
   m.showModal()
  };
 }
 function clean(d){return {nickname:d.nickname.trim(),vehicle_make:d.vehicle_make.trim(),vehicle_model:d.vehicle_model.trim(),vehicle_year:Number(d.vehicle_year)||null,engine:d.engine.trim(),ecu:d.ecu.trim()}}
 const previous=render;
 render=function(...args){
  previous(...args);
  const root=app.querySelector('[data-garage]'),form=app.querySelector('.tech-form');
  if(!user||window.ecuRouteHash()!=='#solicitud')pending=null;
  if(!user&&document.querySelector('#modal .garage-editor'))document.querySelector('#modal').close();
  if(user&&!authBusy&&(root||form))load(root,form);
 };
})();

function profilePhoto(src){
 return src?.startsWith('data:image/jpeg;base64,')?'<img alt="" src="'+esc(src)+'">':icon('user')
}
function profilePanel(){
 const a=state.profile||{};
 const field=(key,label,n=80)=>`<label class="field">${label}<input name="${key}" maxlength="${n}" value="${esc(a[key]||'')}" ${key==='full_name'?'required autocomplete="name"':key==='phone'?'type="tel" placeholder="+58 412 1234567"':''}></label>`;
 return `<div class="ecu-settings"><form class="formbox" data-settings="profile"><h3>Mi perfil</h3>
 <div class="row"><span class="ecu-avatar">${profilePhoto(a.avatar_jpg)}</span><button type="button" class="tab" data-clear-photo>Quitar foto</button></div>
 <label class="field">Foto de perfil · JPG, PNG o WebP hasta 5 MB<input type="file" accept="image/jpeg,image/png,image/webp"></label>
 <div class="formgrid">${field('full_name','Nombre y apellido',100)}${field('workshop','Taller o empresa',100)}${field('country','País')}${field('city','Ciudad')}</div>
 ${field('phone','WhatsApp con código de país',24)}
 <h4>Notificaciones por correo</h4>
 <label><input type="checkbox" name="email_quotes" ${a.email_quotes!==false?'checked':''}> Cuando reciba una cotización</label>
 <label><input type="checkbox" name="email_deliveries" ${a.email_deliveries!==false?'checked':''}> Cuando mi archivo esté listo</label>
 <small>Seguirás viendo los avisos en tu cuenta.</small>
 <button class="btn">Guardar cambios</button><output role="status"></output></form>
 <div><form class="formbox" data-settings="password"><h3>Seguridad</h3>
 <label class="field">Nueva contraseña<input required type="password" name="pass" autocomplete="new-password" minlength="8"></label>
 <label class="field">Confirma la contraseña<input required type="password" name="repeat" autocomplete="new-password" minlength="8"></label>
 <button class="btn">Cambiar contraseña</button><output role="status"></output></form>
 <form class="formbox" data-settings="sessions"><h3>Otros dispositivos</h3><small>Tu sesión actual seguirá abierta. Las demás pueden seguir activas hasta que venza su acceso temporal.</small><button class="tab">Cerrar las demás sesiones</button><output role="status"></output></form></div></div>`
}
document.addEventListener('click',e=>{
 if(e.target.closest('[data-clear-photo]')){
 const f=e.target.closest('form');f.querySelector('[type=file]').value='';f.querySelector('.ecu-avatar').innerHTML=profilePhoto(null)
 }
})
document.addEventListener('change',async e=>{
 const input=e.target,f=input.closest('[data-settings="profile"]');if(!f||input.type!=='file'||!input.files.length)return;
 const file=input.files[0],out=f.querySelector('output'),save=f.querySelector('.btn');save.disabled=true;input.disabled=true;
 try{
 if(file.size>5242880||!/^image\/(jpeg|png|webp)$/.test(file.type))throw Error();
 const image=new Image(),url=URL.createObjectURL(file);
 try{image.src=url;await image.decode()}finally{URL.revokeObjectURL(url)}
 const c=document.createElement('canvas');c.width=c.height=192;
 const w=image.naturalWidth,h=image.naturalHeight,s=Math.min(w,h);
 c.getContext('2d').drawImage(image,(w-s)/2,(h-s)/2,s,s,0,0,192,192);
 if(input.files[0]===file)f.querySelector('.ecu-avatar').innerHTML=profilePhoto(c.toDataURL('image/jpeg',.84));out.textContent='';
 }catch{input.value='';out.textContent='Revisa el formato y el tamaño de la foto.'}
 finally{save.disabled=false;input.disabled=false}
})
document.addEventListener('submit',async e=>{
 const f=e.target,k=f.dataset.settings;if(!k)return;e.preventDefault();
 const id=user?.id,b=f.querySelector('button:not([type=button])'),out=f.querySelector('output'),d=new FormData(f);
 if(!id||b.disabled)return;
 b.disabled=true;out.textContent='';
 try{
 if(k==='profile'){
 const fields=Object.fromEntries(['full_name','workshop','country','city','phone'].map(key=>[key,d.get(key).trim()]));
 fields.phone=fields.phone.replace(/[ ()-]/g,'');
 if(!fields.full_name||fields.phone&&!/^\+[1-9]\d{6,14}$/.test(fields.phone)){out.textContent='Revisa tu nombre y el prefijo internacional de WhatsApp (+58, por ejemplo).';return}
 fields.avatar_jpg=f.querySelector('.ecu-avatar img')?.src||null;
 fields.email_quotes=d.has('email_quotes');fields.email_deliveries=d.has('email_deliveries');
 const result=await db.from('profiles').update(fields).eq('id',id).select('id').single();if(result.error)throw result.error;
 if(user?.id===id){Object.assign(state.profile,fields,{name:fields.full_name});render();toast('Perfil actualizado.')}
 }else if(k==='password'){
 if(d.get('pass')!==d.get('repeat')){out.textContent='Las contraseñas deben coincidir.';return}
 const r=await db.auth.updateUser({password:d.get('pass')});if(r.error)throw r.error;f.reset();toast('Contraseña actualizada.')
 }else if(k==='sessions'&&confirm('¿Cerrar las sesiones en los demás dispositivos?')){
 const r=await db.auth.signOut({scope:'others'});if(r.error)throw r.error;out.textContent='Se solicitó el cierre de las demás sesiones.'
 }
 }catch{out.textContent='No se pudo completar el cambio. Vuelve a iniciar sesión e intenta de nuevo.'}finally{b.disabled=false}
})

function inquiryPanel(admin){
 queueMicrotask(()=>loadInquiries(admin));
 return '<section style="margin-bottom:32px"><h3>Consultas de la tienda</h3><div id="shop-inquiries" aria-live="polite">Cargando consultas…</div></section>';
}
async function loadInquiries(admin,page=0){
 const box=document.getElementById('shop-inquiries'),owner=user?.id;
 if(!owner||!box||(admin&&!state.admin))return;
 box.textContent='Cargando consultas…';
 try{
  let q=db.from('shop_inquiries').select('id,user_id,items,status,response,created_at,updated_at');
  if(!admin)q=q.eq('user_id',owner);
  const {data,error}=await q.order('created_at',{ascending:false}).range(page*10,page*10+10);
  if(!box.isConnected||owner!==user?.id)return;
  if(error)throw error;
  box.innerHTML='<div class="my-grid">'+data.slice(0,10).map(r=>`
   <article class="my-card" style="min-width:0;overflow-wrap:anywhere">
   <small>#${esc(r.id.slice(0,8))} · ${new Date(r.created_at).toLocaleString('es-VE',{timeZone:'America/Caracas'})}</small>
   ${admin?'<strong>'+esc(profileName(r.user_id))+'</strong>':''}
   <b>${esc(r.status)}</b>
   <div>${r.items.map(i=>esc(i.qty+' × '+i.name+' · '+(i.price==null?'Por cotizar':i.currency+' '+numberVe(i.price*i.qty)))).join('<br>')}</div>
   ${admin?`<form><label class="field">Estado<select name="stage">${['Recibida','En revisión','Respondida','Cerrada'].map(v=>'<option '+(r.status===v?'selected':'')+'>'+v+'</option>').join('')}</select></label>
   <label class="field">Respuesta visible para el cliente<textarea name="reply" rows="4" maxlength="1500" style="width:100%;min-width:0">${esc(r.response||'')}</textarea></label>
   <button class="btn">Guardar respuesta</button><small role="status"></small></form>`:'<p style="white-space:pre-wrap">'+esc(r.response||'Tu consulta está registrada.')+'</p>'}
   </article>`).join('')+'</div>'+(data.length?'':empty('Todavía no hay consultas.'))+
   (page?'<button class="btn secondary" data-step="-1">Anterior</button>':'')+(data.length>10?'<button class="btn secondary" data-step="1">Siguiente</button>':'')+'<button class="btn secondary" data-step="0">Actualizar</button>';
  box.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>loadInquiries(admin,page+Number(b.dataset.step)));
  box.querySelectorAll('form').forEach((form,i)=>form.onsubmit=async e=>{
   e.preventDefault();
   const r=data[i],status=form.elements.stage.value,response=form.elements.reply.value.trim(),msg=form.querySelector('small'),button=form.querySelector('button');
   if(status==='Respondida'&&!response){msg.textContent='Escribe una respuesta.';return}
   button.disabled=true;
   try{
    const {data:row,error}=await db.from('shop_inquiries').update({status,response}).eq('id',r.id).eq('updated_at',r.updated_at).select('updated_at').single();
    if(error)throw error;
    r.updated_at=row.updated_at;form.parentElement.querySelector('b').textContent=status;msg.textContent='Guardado en la cuenta del cliente.';
   }catch{msg.textContent='No se pudo guardar. Copia tu respuesta y actualiza para revisar cambios.'}
   finally{button.disabled=false}
  });
 }catch{box.textContent='No se pudieron cargar tus consultas. Vuelve a abrir esta sección.'}
}
