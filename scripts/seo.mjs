import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const pages=[
  {
    "route": "inicio",
    "path": "/",
    "name": "ECU Fuel Academy",
    "title": "ECU Fuel Academy | Cursos, diagramas y calibración automotriz",
    "description": "Capacitación técnica en línea, biblioteca de diagramas eléctricos, software automotriz y servicios de calibración."
  },
  {
    "route": "tienda",
    "path": "/tienda",
    "name": "Tienda",
    "title": "Equipamiento y software automotriz | ECU Fuel Academy",
    "description": "Explora herramientas, software de diagnóstico y recursos técnicos para electrónica automotriz."
  },
  {
    "route": "calibraciones",
    "path": "/calibraciones",
    "name": "Calibraciones",
    "title": "Servicios de calibración ECU | ECU Fuel Academy",
    "description": "Consulta soluciones de calibración para vehículos, compara potencia Stage 1 o solicita una solución personalizada."
  },
  {
    "route": "diagramas",
    "path": "/diagramas",
    "name": "Diagramas",
    "title": "Diagramas eléctricos automotrices | ECU Fuel Academy",
    "description": "Consulta diagramas eléctricos organizados por marca, modelo y año. Acceso gratuito con registro en ECU Fuel Academy."
  },
  {
    "route": "academia",
    "path": "/academia",
    "name": "Academia",
    "title": "Cursos de electrónica automotriz | ECU Fuel Academy",
    "description": "Formación en línea sobre calibración, diagnóstico, programación, transmisiones y osciloscopio automotriz."
  },
  {
    "route": "empresa",
    "path": "/nosotros",
    "name": "Nosotros",
    "title": "Sobre ECU Fuel Academy | ECU Fuel Academy",
    "description": "Conoce ECU Fuel Academy, plataforma de formación, tecnología y recursos para profesionales de electrónica automotriz."
  },
  {
    "route": "contacto",
    "path": "/contacto",
    "name": "Contacto",
    "title": "Contacto y soporte | ECU Fuel Academy",
    "description": "Comunícate con el equipo de ECU Fuel Academy para consultas sobre cursos, productos y servicios."
  },
  {
    "route": "curso/curso-dps-chevrolet",
    "path": "/academia/curso-dps-chevrolet",
    "slug": "curso-dps-chevrolet",
    "name": "DPS para Chevrolet",
    "title": "DPS para Chevrolet | Curso online | ECU Fuel Academy",
    "description": "Formación en línea sobre el software DPS aplicado a vehículos Chevrolet.",
    "modules": 1,
    "lessons": 5
  },
  {
    "route": "curso/curso-forscan",
    "path": "/academia/curso-forscan",
    "slug": "curso-forscan",
    "name": "FORScan",
    "title": "FORScan | Curso online | ECU Fuel Academy",
    "description": "Capacitación sobre el uso de FORScan en diagnóstico y electrónica automotriz.",
    "modules": 1,
    "lessons": 16
  },
  {
    "route": "curso/curso-hp-tuners-principiantes",
    "path": "/academia/curso-hp-tuners-principiantes",
    "slug": "curso-hp-tuners-principiantes",
    "name": "HP Tuners para principiantes",
    "title": "HP Tuners para principiantes | Curso online | ECU Fuel Academy",
    "description": "Introducción a HP Tuners y a las herramientas de calibración automotriz.",
    "modules": 1,
    "lessons": 4
  },
  {
    "route": "curso/curso-master-ford",
    "path": "/academia/curso-master-ford",
    "slug": "curso-master-ford",
    "name": "Master Ford",
    "title": "Master Ford | Curso online | ECU Fuel Academy",
    "description": "Formación técnica enfocada en vehículos Ford.",
    "modules": 1,
    "lessons": 12
  },
  {
    "route": "curso/curso-osciloscopio",
    "path": "/academia/curso-osciloscopio",
    "slug": "curso-osciloscopio",
    "name": "Osciloscopio automotriz",
    "title": "Osciloscopio automotriz | Curso online | ECU Fuel Academy",
    "description": "Capacitación sobre el osciloscopio aplicado al diagnóstico y análisis de señales eléctricas automotrices.",
    "modules": 2,
    "lessons": 39
  },
  {
    "route": "curso/curso-transmisiones-4l60e-6l80e",
    "path": "/academia/curso-transmisiones-4l60e-6l80e",
    "slug": "curso-transmisiones-4l60e-6l80e",
    "name": "Transmisiones 4L60E y 6L80E",
    "title": "Transmisiones 4L60E y 6L80E | Curso online | ECU Fuel Academy",
    "description": "Formación técnica sobre transmisiones automáticas 4L60E y 6L80E.",
    "modules": 1,
    "lessons": 2
  },
  {
    "route": "curso/curso-winols",
    "path": "/academia/curso-winols",
    "slug": "curso-winols",
    "name": "WinOLS",
    "title": "WinOLS | Curso online | ECU Fuel Academy",
    "description": "Formación en WinOLS, fundamentos de ECU, definición de mapas, registro de datos y ejercicios prácticos, en español e inglés.",
    "modules": 16,
    "lessons": 95
  }
];
const origin='https://ecufuelacademy.com';
const home=origin+'/';
const output=new URL('../dist/',import.meta.url);
const template=readFileSync(new URL('index.html',output),'utf8')
 .replaceAll('assets/logo-transparent.png','assets/logo-transparent-v2.webp')
 .replaceAll('https://ecu-fuel-academy.vercel.app/',home)
 .replace(/(href|src)="(assets\/|[\w-]+\.(?:css|js)(?:\?|"))/g,'$1="/$2')
 .replaceAll('url(assets/','url(/assets/')
 .replace(/(src="\/(?:app|design|live|admin|legal|paypal|banner-inspection)\.js)(?:\?[^"]*)?"/g,'$1?v=20261227catalog"')
 .replace(/(href="\/(?:design|banner-inspection)\.css)(?:\?[^"]*)?"/g,'$1?v=20261227catalog"')
 .replace('type="image/png" href="/assets/logo-transparent-v2.webp"','type="image/webp" href="/assets/logo-transparent-v2.webp"')
 .replace('</head>','<script src="/seo-route.js?v=1"></script></head>')
 .replace("includes(location.hash)","includes(window.ecuRouteHash())");
let html=template;
for(const page of pages.filter(p=>!p.slug))html=html.replaceAll('href="#'+page.route+'"','href="'+page.path+'"');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const links=items=>'<ul>'+items.map(p=>'<li><a href="'+p.path+'">'+esc(p.name)+'</a></li>').join('')+'</ul>';
function fallback(p){
 let extra='';
 if(p.route==='inicio')extra=links(pages.filter(x=>!x.slug&&x.route!=='inicio'));
 if(p.route==='academia')extra=links(pages.filter(x=>x.slug));
 if(p.slug)extra='<p>'+p.lessons+' lecciones · '+p.modules+' '+(p.modules===1?'módulo':'módulos')+'. El acceso al contenido requiere una inscripción confirmada.</p><p><a href="/academia">Ver todos los cursos</a> · <a href="/#cuenta">Mi cuenta</a></p>';
 if(p.route==='diagramas')extra='<p><a href="/#cuenta">Regístrate o inicia sesión para consultar la biblioteca.</a></p>';
 return '<section class="section"><div class="wrap"><h1>'+esc(p.slug?p.name:p.route==='inicio'?'ECU Fuel Academy: electrónica automotriz profesional':p.title.split(' | ')[0])+'</h1><p>'+esc(p.description)+'</p>'+extra+'</div></section>';
}
for(const p of pages){
 const canonical=origin+p.path;
 const schema={'@context':'https://schema.org','@graph':[
 {'@type':'Organization','@id':home+'#organization',name:'ECU Fuel Academy',url:home,logo:home+'assets/logo-transparent-v2.webp'},
 {'@type':'WebSite','@id':home+'#website',name:'ECU Fuel Academy',url:home,inLanguage:'es-VE',publisher:{'@id':home+'#organization'}},
 {'@type':'WebPage','@id':canonical+'#webpage',url:canonical,name:p.title,description:p.description,isPartOf:{'@id':home+'#website'},inLanguage:'es-VE'},
 ...(p.slug?[{'@type':'Course',name:p.name,description:p.description,url:canonical,provider:{'@id':home+'#organization'},inLanguage:p.slug==='curso-winols'?['es','en']:'es'}]:[])
 ]};
 let out=html.replace(/<title>[^<]*<\/title>/,'<title>'+esc(p.title)+'</title>')
 .replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*(")/g,'$1'+esc(p.description)+'$2')
 .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*(")/g,'$1'+esc(p.title)+'$2')
 .replace(/(<meta property="og:url" content=")[^"]*(")/,'$1'+canonical+'$2')
 .replace('</head>','<link rel="canonical" href="'+canonical+'"><script type="application/ld+json">'+JSON.stringify(schema)+'</script></head>')
 .replace('<main id="app"></main>','<main id="app">'+fallback(p)+'</main>');
 if(p.route==='inicio')out=out.replace('</head>','<link rel="preload" as="image" href="/assets/mobile/hero-hd.webp" media="(max-width:767px)" fetchpriority="high"><link rel="preload" as="image" href="/assets/hero-hd.webp" media="(min-width:768px)" fetchpriority="high"></head>');
 if(p.route!=='inicio')out=out.replace(/<div id="ecu-intro"[\s\S]*?<\/script><header>/,'<header>');
 if(['tienda','academia','diagramas'].includes(p.route))out=out.replace('<body>','<body data-page="'+p.route+'">');
 if(['tienda','academia'].includes(p.route))out=out.replace('</head>','<link rel="preload" as="image" href="/assets/mobile/'+p.route+'.webp" media="(max-width:767px)" fetchpriority="high"><link rel="preload" as="image" href="/assets/'+p.route+'.webp" media="(min-width:768px)" fetchpriority="high"></head>');
 if(p.slug)out=out.replace('<head>','<head><base href="/">');
 const filename=p.path==='/'?'index.html':p.path.slice(1)+'.html';
 if(p.slug)mkdirSync(new URL('academia/',output),{recursive:true});
 writeFileSync(new URL(filename,output),out);
}
writeFileSync(new URL('robots.txt',output),'User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+home+'sitemap.xml\n');
writeFileSync(new URL('sitemap.xml',output),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.map(p=>'<url><loc>'+origin+p.path+'</loc></url>').join('')+'</urlset>\n');
