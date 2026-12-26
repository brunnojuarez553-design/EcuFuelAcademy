/* Public route banner inspection, independent from the home hero. */
(() => {
 const app=document.getElementById('app'); if(!app)return;
 const assets='assets/banner-inspection/';
 const main={tienda:'tienda-interior.webp',calibraciones:'../calibraciones.webp',academia:'academia-interior.webp',empresa:'empresa-interior-hd.webp',contacto:'contacto-interior-hd.webp'};
 const services=new Set(['stage-1','stage-2','egr-off','mejora-de-consumo','inmo-off','dpf-off','otro-servicio']);
 const update=()=>{
   const banner=app.querySelector('.pagehead');if(!banner||banner.hasAttribute('data-banner-inspection'))return;
   const route=window.ecuRouteHash().slice(1);
   const service=route.startsWith('servicio-calibracion/')?route.slice('servicio-calibracion/'.length):null;
   const file=service&&services.has(service)?'service-'+service+'.webp':main[route];
   if(!file)return;
   if(service)banner.classList.add('cover','calibraciones');
   else banner.classList.add('cover',route);
   banner.dataset.bannerInspection='true';
   banner.dataset.bannerActive='false';
   banner.style.setProperty('--banner-interior','url("'+assets+file+'")');
   const layer=document.createElement('div');layer.className='banner-inspection-image';layer.setAttribute('aria-hidden','true');
   const ring=document.createElement('div');ring.className='banner-inspection-ring';ring.setAttribute('aria-hidden','true');
   banner.prepend(layer,ring);
   let ready=false,pinned=false,lastPointer='';
   const active=value=>{banner.dataset.bannerActive=String(ready&&value)};
   const setPoint=(x,y)=>{banner.style.setProperty('--inspect-x',x);banner.style.setProperty('--inspect-y',y)};
   const track=e=>{const b=banner.getBoundingClientRect();setPoint(Math.max(0,Math.min(b.width,e.clientX-b.left))+'px',Math.max(0,Math.min(b.height,e.clientY-b.top))+'px')};
   const setPinned=(value,e)=>{pinned=value;if(value){if(e)track(e);else setPoint('73%','55%')}active(value)};
   const img=new Image();img.onload=()=>{ready=true};img.onerror=()=>{layer.remove();ring.remove()};img.src=assets+file;
   banner.addEventListener('pointermove',e=>{if(!ready||e.pointerType==='touch'||pinned)return;track(e);active(true)},{passive:true});
   banner.addEventListener('pointerleave',()=>{if(!pinned)active(false)});
   banner.addEventListener('pointerdown',e=>{lastPointer=e.pointerType},{passive:true});
   banner.addEventListener('click',e=>{
     if(!ready)return;
     if(lastPointer==='touch'&&!e.target.closest('a,button,input,select,textarea'))setPinned(!pinned,e);
   });
 };
 new MutationObserver(update).observe(app,{childList:true,subtree:true});
 update();
})();
