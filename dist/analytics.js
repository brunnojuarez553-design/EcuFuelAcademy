/* Optional, consent-gated GA4. No identifiers, form values, purchase references,
   query strings, or arbitrary metadata are passed to the tag by this integration. */
(()=>{
 const id=window.ECU_CONFIG?.gaMeasurementId;
 const enabled=typeof id==='string'&&/^G-[A-Z0-9]{4,20}$/.test(id);
 const consentKey='ecu-cookie-preferences-v1',version='2026-12-27-analytics-v1';
 let consent=false,loaded=false,lastPage='',tag=null;
 const ads={ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
 const origin=location.origin;
 const route=()=>window.ecuRouteHash?.()||location.hash||'#inicio';
 const isAdmin=()=>route()==='#admin'||route().startsWith('#admin/');
 const page=()=>{
  const r=route().slice(1);
  const names={inicio:'/',tienda:'/tienda',calibraciones:'/calibraciones',diagramas:'/diagramas',academia:'/academia',empresa:'/nosotros',nosotros:'/nosotros',contacto:'/contacto',blog:'/blog'};
  if(Object.hasOwn(names,r))return names[r];
  const slug=r.split('/')[1];
  if(!slug||!/^[a-z0-9-]+$/.test(slug))return null;
  if(r.startsWith('curso/'))return window.ecuCoursePath?.(slug)||null;
  if(r.startsWith('producto/'))return window.ecuProductPath?.(slug)||null;
  if(r.startsWith('servicio-calibracion/'))return window.ecuServicePath?.(slug)||null;
  if(r.startsWith('articulo/'))return '/blog';
  return null;
 };
 function allowed(){return enabled&&consent&&!isAdmin()&&!location.search&&!/(?:access_token|refresh_token|error_description)=/i.test(location.hash)}
 function gtag(){window.dataLayer.push(arguments)}
 function setup(){
  if(!allowed())return false;
  window['ga-disable-'+id]=false;
  if(loaded)return true;
  window.dataLayer=window.dataLayer||[];
  window.gtag=gtag;
  gtag('consent','default',{...ads,analytics_storage:'denied'});
  gtag('consent','update',{...ads,analytics_storage:'granted'});
  gtag('js',new Date());
  gtag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:15552000,cookie_update:false,page_location:origin+'/',page_referrer:'',page_title:'ECU Fuel Academy'});
  tag=document.createElement('script');tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);
  tag.referrerPolicy='strict-origin';document.head.append(tag);loaded=true;
  return true;
 }
 function send(name,path){
  if(!setup())return false;
  gtag('event',name,{send_to:id,page_location:origin+path,page_referrer:'',page_title:'ECU Fuel Academy',transport_type:'beacon'});
  return true;
 }
 function view(){
  if(!allowed()){if(enabled)window['ga-disable-'+id]=true;lastPage='';return}
  const p=page();
  if(!p){if(loaded)window['ga-disable-'+id]=true;lastPage='';return}
  if(p===lastPage)return;
  if(send('page_view',p))lastPage=p;
 }
 function clearCookies(){
  for(const pair of document.cookie.split(';')){
   const name=pair.trim().split('=')[0];
   if(!/^_ga(?:_[A-Z0-9]+)?$/i.test(name))continue;
   document.cookie=name+'=; Max-Age=0; path=/; SameSite=Lax';
   document.cookie=name+'=; Max-Age=0; path=/; domain='+location.hostname+'; SameSite=Lax';
  }
 }
 function setConsent(value){
  const was=consent;consent=enabled&&value===true;
  if(!consent){if(enabled)window['ga-disable-'+id]=true;lastPage='';if(was&&loaded){clearCookies();location.reload()}return}
  view();
 }
 const eventRoutes={cart_item_added:'/tienda',registration_submitted:'/academia',calibration_request_submitted:'/calibraciones',checkout_started:'/tienda',payment_return_confirmed:'/tienda'};
 function track(event){
  try{
  if(!Object.hasOwn(eventRoutes,event)||!allowed())return false;
  // Private pages are never logged as page views; explicit success events
  // use a fixed public section and contain no payload from the calling form.
  return send(event,eventRoutes[event]);
  }catch{return false}
 }
 window.ecuAnalytics={enabled,version,setConsent,track};
 if(!enabled)return;
 window['ga-disable-'+id]=true;
 window.addEventListener('hashchange',view);
 window.addEventListener('popstate',view);
 window.addEventListener('storage',e=>{if(e.key!==consentKey&&e.key!==null)return;try{const p=JSON.parse(localStorage.getItem(consentKey)||'null');setConsent(p?.version===version&&p.analytics===true&&p.expires>Date.now())}catch{setConsent(false)}});
})();
