/* Aula GeoIAN: cuentas, plan de estudio por fases, evaluaciones aleatorias y laboratorios de errores y suelos. */
(function(){
'use strict';
var G=window.GX,f=G.f,C=window.GX_CFG||{lab:'mensuralab',inst:''};
var API='https://ailalgbdhenbyfppxzmu.supabase.co/rest/v1/rpc/',KEY='sb_publishable_Cna0F19c_RiGF19V9LA_sg_yBQTWzEj';
function leer(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
function poner(k,v){try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var yo=leer('geoian.aula.sesion'),avance={};
function esc(t){return String(t).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function rpc(fn,args){return fetch(API+fn,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(args)}).then(function(r){if(!r.ok)throw 0;return r.json()}).catch(function(){return {ok:false,error:'Sin conexión con el servidor. Puede seguir practicando en los simuladores.'}})}
function az(a,b,d){var p=Math.pow(10,d||0);return Math.round((a+Math.random()*(b-a))*p)/p}

/* ---------- Planes de estudio ---------- */
var PLAN={
 mensuralab:{titulo:'Plan de estudio de Topografía y Geodesia',fases:[
  ['Fundamentos de la medición',[['errores','Teoría de errores','err'],['escala','Escalas y pendientes','uni']]],
  ['Medición en terreno',[['nivelacion','Nivelación','mira'],['distancias','Distancias y azimut','repl'],['poligonal','Cierre de poligonal','poli']]],
  ['Posicionamiento y dron',[['dron','Planificación de vuelo','vuelo']]],
  ['Obra vial y control',[['curvas','Curvas y peralte','curv'],['muro','Control de muros','muro']]]]},
 obralab:{titulo:'Plan de estudio de Construcción',fases:[
  ['Fundamentos de obra',[['nivelacion','Cotas con nivel','niv'],['escuadra','Trazado y escuadra','tra'],['cubicacion','Cubicación','cub']]],
  ['Materiales y suelos',[['humedad','Humedad y densidad','hum'],['granulometria','Granulometría','gran'],['atterberg','Límites de Atterberg',null]]],
  ['Ejecución',[['enfierradura','Enfierradura','fie'],['programacion','Programación','pro']]],
  ['Control geométrico',[['muro','Control de muros','muro'],['curvas','Curvas y peralte','curv'],['dron','Planificación de vuelo','dron']]]]}
}[C.lab];
function ir(t){var b=document.querySelector('#nav button[data-t="'+t+'"]');if(b){b.click();window.scrollTo(0,0)}}

/* ---------- Certificado de logro académico (PDF) y verificación ---------- */
var LABN=C.lab==='obralab'?'ObraLab · Construcción':'MensuraLab · Topografía y Geodesia';
var PORTAFOLIO='https://ayam-arias.github.io/';
function nombres(){var o={};PLAN.fases.forEach(function(x){x[1].forEach(function(u){o[u[0]]=u[1]})});return o}
function fecha(t){return new Date(t).toLocaleDateString('es-CL',{day:'numeric',month:'long',year:'numeric',timeZone:'America/Santiago'})}
function logoGeo(){return new Promise(function(ok){var i=new Image();i.onload=function(){ok(i)};i.onerror=function(){ok(null)};i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(C.logo||'')})}
/* Dibuja el certificado con la línea gráfica GeoIAN y devuelve el lienzo y las zonas con enlace. */
function lienzo(r,logo){
 var W=1754,H=1240,cv=document.createElement('canvas');cv.width=W;cv.height=H;var x=cv.getContext('2d'),links=[];
 var FONDO='#0F1726',PANEL='#16213A',NV='#1B2A4A',NA='#E8772A',CI='#21A9D8',BL='#FFFFFF',GR='#B8C4DA';
 var caja=function(px,py,w,h,rad,col){x.fillStyle=col;x.beginPath();x.moveTo(px+rad,py);x.arcTo(px+w,py,px+w,py+h,rad);x.arcTo(px+w,py+h,px,py+h,rad);x.arcTo(px,py+h,px,py,rad);x.arcTo(px,py,px+w,py,rad);x.closePath();x.fill()};
 var t=function(txt,px,py,tam,peso,col,max,al){x.textAlign=al||'center';x.fillStyle=col||BL;var fu=function(){x.font=(peso||'400')+' '+tam+'px Arial, Helvetica, sans-serif'};fu();while(tam>12&&x.measureText(txt).width>(max||W-200)){tam--;fu()}x.fillText(txt,px,py)};
 var curvas=function(cx,cy,col){x.strokeStyle=col;x.lineWidth=2.5;for(var n=1;n<=9;n++){x.beginPath();for(var a=0;a<=361;a+=3){var g=a*Math.PI/180,rr=n*38*(1+0.13*Math.sin(3*g+n*0.5)+0.07*Math.cos(5*g));var X=cx+rr*Math.cos(g),Y=cy+rr*Math.sin(g);a?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke()}};
 x.fillStyle=FONDO;x.fillRect(0,0,W,H);
 curvas(W-90,70,'rgba(33,169,216,.20)');curvas(60,H-60,'rgba(232,119,42,.16)');
 x.strokeStyle=CI;x.lineWidth=4;x.strokeRect(28,28,W-56,H-56);x.fillStyle=NA;x.fillRect(28,28,W-56,12);
 if(logo)x.drawImage(logo,78,70,348,130);else t('GeoIAN',80,160,80,'700',BL,400,'left');
 t('LOGRO ACADÉMICO',W-80,118,30,'700',CI,500,'right');t(LABN,W-80,160,30,'400',GR,700,'right');
 t('¡MISIÓN COMPLETADA!',W/2,290,104,'700',BL);x.fillStyle=NA;x.fillRect(W/2-190,316,380,9);
 t(r.nombre,W/2,412,76,'700',CI);
 t(r.correo+'  ·  Asignatura: '+r.asignatura,W/2,463,30,'400',GR);
 var N=nombres(),ks=Object.keys(N).filter(function(k){return r.detalle[k]!==undefined});
 t('completó el plan de estudio y aprobó sus '+ks.length+' evaluaciones',W/2,522,34,'400',BL);
 var cols=4,anc=384,alt=58,sep=16,filas=Math.ceil(ks.length/cols);
 ks.forEach(function(k,i){var fila=Math.floor(i/cols),enFila=fila===filas-1?ks.length-fila*cols:cols,x0=(W-(enFila*anc+(enFila-1)*sep))/2,px=x0+(i%cols)*(anc+sep),py=552+fila*(alt+sep);
  caja(px,py,anc,alt,12,PANEL);t('✓',px+18,py+39,30,'700',CI,30,'left');t(N[k],px+54,py+38,24,'400',BL,240,'left');t(r.detalle[k]+' %',px+anc-18,py+38,26,'700',NA,80,'right')});
 var yb=552+3*(alt+sep)+14;
 caja(W/2-430,yb,860,104,52,NA);t('VALE POR DÉCIMAS*',W/2,yb+72,58,'700',NV,800);
 t('¡Ya terminaste! Contacta al docente Ian Arias Carrasco y envíale este certificado (PDF):',W/2,yb+156,30,'700',BL);
 var c=r.contacto||{},msg='Hola, profesor. Completé '+LABN.split(' · ')[0]+' ('+r.asignatura+'). Código de mi certificado: '+r.codigo+'.';
 var bts=[];
 if(c.whatsapp)bts.push(['WhatsApp','Escribir mensaje','https://wa.me/'+c.whatsapp+'?text='+encodeURIComponent(msg)]);
 if(c.correo)bts.push(['Correo',c.correo,'mailto:'+c.correo+'?subject='+encodeURIComponent('Certificado '+r.codigo+' · '+r.nombre)+'&body='+encodeURIComponent(msg+' Adjunto el PDF.')]);
 if(c.linkedin)bts.push(['LinkedIn','in/ian-arias',c.linkedin]);
 if(c.github)bts.push(['GitHub','ayam-arias',c.github]);
 var bw=384,bx=(W-(bts.length*bw+(bts.length-1)*sep))/2,by=yb+182;
 bts.forEach(function(b,i){var px=bx+i*(bw+sep);caja(px,by,bw,92,16,CI);t(b[0],px+bw/2,by+38,30,'700',NV,bw-30);t(b[1],px+bw/2,by+72,22,'400',NV,bw-30);links.push([px,by,bw,92,b[2]])});
 t('* Las décimas no son automáticas: según la asignatura, el ramo y el año que curses, contacta al profesor para acordar cómo canjearlas y en qué evaluación o proyecto.',W/2,by+126,20,'400',GR);
 t('Incentivo de GeoIAN a la práctica formativa. No es un certificado oficial de ninguna institución.',W/2,by+151,20,'400',GR);
 var url=location.origin+location.pathname+'?cert='+r.codigo;
 t('Emitido el '+fecha(r.emitido)+'  ·  Código '+r.codigo+'  ·  Verificar: '+url,W/2,by+184,22,'400',BL);links.push([200,by+162,W-400,30,url]);
 t('GeoIAN · Ian Arias · Análisis Geoespacial  ·  ayam-arias.github.io',W/2,H-44,22,'700',CI);links.push([W/2-360,H-68,720,32,PORTAFOLIO]);
 return {cv:cv,links:links};
}
/* PDF de una página A4 horizontal con la imagen del certificado y enlaces activos, sin bibliotecas externas. */
function pdf(d){
 var cv=d.cv,jpg=atob(cv.toDataURL('image/jpeg',0.93).split(',')[1]),cont='q 842 0 0 595 0 0 cm /I Do Q',kx=842/cv.width,ky=595/cv.height;
 var an=d.links.map(function(l){var u=encodeURI(decodeURI(l[4])).replace(/%25/g,'%').replace(/[\\()]/g,'\\$&');if(/^(mailto:|https:\/\/wa\.me)/.test(l[4]))u=l[4].replace(/[\\()]/g,'\\$&');
  return '<</Type/Annot/Subtype/Link/Rect['+[l[0]*kx,595-(l[1]+l[3])*ky,(l[0]+l[2])*kx,595-l[1]*ky].map(function(n){return n.toFixed(2)}).join(' ')+']/Border[0 0 0]/A<</S/URI/URI('+u+')>>>>'});
 var obj=['<</Type/Catalog/Pages 2 0 R>>','<</Type/Pages/Kids[3 0 R]/Count 1>>','<</Type/Page/Parent 2 0 R/MediaBox[0 0 842 595]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R/Annots['+an.map(function(_,i){return (6+i)+' 0 R'}).join(' ')+']>>',
  '<</Type/XObject/Subtype/Image/Width '+cv.width+'/Height '+cv.height+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+jpg.length+'>>stream\n'+jpg+'\nendstream',
  '<</Length '+cont.length+'>>stream\n'+cont+'\nendstream'].concat(an);
 var o='%PDF-1.4\n',pos=[];obj.forEach(function(b,i){pos.push(o.length);o+=(i+1)+' 0 obj\n'+b+'\nendobj\n'});
 var xr=o.length,n=obj.length+1;o+='xref\n0 '+n+'\n0000000000 65535 f \n'+pos.map(function(p){return ('000000000'+p).slice(-10)+' 00000 n \n'}).join('')+'trailer\n<</Size '+n+'/Root 1 0 R>>\nstartxref\n'+xr+'\n%%EOF';
 var u=new Uint8Array(o.length);for(var i=0;i<o.length;i++)u[i]=o.charCodeAt(i)&255;return new Blob([u],{type:'application/pdf'});
}
function certificar(b){
 var m=G.el('au-cm');b.disabled=true;m.textContent='Generando certificado…';
 Promise.all([rpc('lab_certificar',{p_token:yo.token,p_lab:C.lab}),logoGeo()]).then(function(v){var r=v[0];b.disabled=false;if(!r.ok){m.textContent=r.error;return}
  var a=document.createElement('a');a.href=URL.createObjectURL(pdf(lienzo(r,v[1])));a.download='logro-'+C.lab+'-'+r.codigo+'.pdf';a.className='btn';a.textContent='Abrir o guardar el PDF';
  m.textContent='¡Listo! Certificado '+r.codigo+'. Envíalo al docente. ';m.appendChild(a);a.click()});
}
function logro(listo,todo){
 var completo=listo===todo;
 return '<div class="card"><h2>🏅 Tu logro académico</h2><p class="sub">'+(completo?'¡Misión completada! Descarga tu certificado y envíaselo al docente.':'Aprueba las '+todo+' evaluaciones y descarga tu certificado GeoIAN, que vale por décimas*. '+(listo?'Te faltan '+(todo-listo)+'. ¡Sigue así!':'¡Empieza hoy!'))+'</p>'+
  (completo&&yo?'<button class="btn am" id="au-cert">Descargar certificado (PDF)</button>':'')+'<p class="au-msg" id="au-cm" role="status"></p><p class="sub">* Según tu asignatura, ramo y año, acuerda con el profesor Ian Arias Carrasco cómo canjearlas y en qué evaluación o proyecto.</p></div>';
}
var VER=(location.search.match(/[?&]cert=([0-9A-Fa-f]{12})/)||[])[1];
function verificador(){return '<div class="card"><h2>Verificar un certificado</h2><label for="au-cod">Código de 12 caracteres</label><input id="au-cod" autocomplete="off" value="'+esc(VER||'')+'"><button class="btn" id="au-ver">Verificar</button><div id="au-vr" role="status"></div></div>'}
function verificar(){
 var o=G.el('au-vr');o.textContent='Consultando…';
 rpc('lab_verificar',{p_codigo:G.el('au-cod').value}).then(function(r){
  if(!r.ok){o.innerHTML='<p class="au-sol mal">'+esc(r.error)+'</p>';return}
  o.innerHTML='<p class="au-sol ok">Certificado auténtico.</p>'+G.tabla([['Nombre',esc(r.nombre)],['Asignatura',esc(r.asignatura)],['Laboratorio',r.laboratorio==='obralab'?'ObraLab':'MensuraLab'],['Evaluaciones aprobadas',Object.keys(r.detalle).length],['Emitido',fecha(r.emitido)]])});
}

/* ---------- Pantalla del plan ---------- */
var caja=G.el('gx-plan'),aviso='',modo='crear';
function campo(id,rot,tipo,ac,val){return '<label for="'+id+'">'+rot+'</label><input id="'+id+'" type="'+tipo+'" autocomplete="'+ac+'" value="'+esc(val||'')+'">'}
function cuenta(){
 if(yo)return '<div class="card"><h2>Hola, '+esc(yo.nombre)+'</h2><p class="sub">Su avance se guarda en su cuenta.</p>'+campo('au-asig','Asignatura que cursa','text','off',yo.asignatura)+
  '<div class="au-bot"><button class="btn" id="au-cambiar">Guardar asignatura</button><button class="btn" id="au-salir">Cerrar sesión</button><button class="btn" id="au-borrar">Borrar mi cuenta</button></div><p class="au-msg" role="status">'+esc(aviso)+'</p></div>';
 var crear=modo==='crear';
 return '<div class="card"><h2>'+(crear?'Cree su cuenta':'Ingrese a su cuenta')+'</h2><p class="sub">Para rendir evaluaciones y obtener el certificado necesita una cuenta. Los simuladores se pueden usar sin cuenta.</p><form id="au-form" novalidate>'+
  (crear?campo('au-nom','Nombre y apellido','text','name'):'')+campo('au-cor',crear?'Correo (idealmente institucional)':'Correo','email','email')+campo('au-cla','Clave (8 caracteres o más)','password',crear?'new-password':'current-password')+
  (crear?campo('au-asig','Asignatura que cursa','text','off')+'<label class="au-ok"><input type="checkbox" id="au-acepta"> <span>Acepto que se guarden mi nombre, correo, asignatura, institución y puntajes, para registrar mi avance de estudio y emitir mi certificado, que muestra mi nombre, correo y asignatura y que cualquiera que tenga su código puede verificar. Puedo borrar mi cuenta cuando quiera. Los datos se alojan en Supabase y los administra el autor de la aplicación. No use una clave que ocupe en otro sitio.</span></label>':'')+
  '<div class="au-bot"><button class="btn am" type="submit">'+(crear?'Crear cuenta':'Ingresar')+'</button><button class="btn" type="button" id="au-modo">'+(crear?'Ya tengo cuenta':'Crear cuenta nueva')+'</button></div></form><p class="au-msg" role="status">'+esc(aviso)+'</p></div>';
}
function aprobado(k){return (avance[k]||0)>=80}
function plan(){
 var todo=0,listo=0;
 var h=PLAN.fases.map(function(fs,i){var ok=fs[1].filter(function(u){return aprobado(u[0])}).length;todo+=fs[1].length;listo+=ok;
  return '<div class="card"><h2>Fase '+(i+1)+'. '+fs[0]+'</h2><p class="sub">'+ok+' de '+fs[1].length+' evaluaciones aprobadas'+(ok===fs[1].length?' · Fase completada':'')+'</p>'+
   fs[1].map(function(u){var p=avance[u[0]];return '<div class="au-u'+(aprobado(u[0])?' ok':'')+'"><div><b>'+u[1]+'</b><span>'+(p===undefined?'Sin evaluar':'Mejor resultado: '+p+' %')+'</span></div><div class="au-bot">'+(u[2]?'<button class="btn" data-ir="'+u[2]+'">Practicar</button>':'')+'<button class="btn am" data-ev="'+u[0]+'">Evaluar</button></div></div>'}).join('')+'</div>'}).join('');
 var pct=Math.round(listo/todo*100);
 return '<div class="card"><h2>'+PLAN.titulo+'</h2><p class="sub">Cada evaluación trae 5 preguntas con datos al azar. Se aprueba con 4 correctas (80 %). Es práctica formativa, no una calificación oficial.</p><div class="au-barra"><i style="width:'+pct+'%"></i></div><p><b>'+pct+' %</b> del plan completado</p></div><div id="au-ev"></div>'+h+logro(listo,todo)+verificador();
}
function pinta(){if(caja){caja.innerHTML=cuenta()+plan()}}
function cargar(){if(!yo){pinta();return}rpc('lab_mi_avance',{p_token:yo.token,p_lab:C.lab}).then(function(r){if(r.ok)avance=r.avance;else if(r.error==='Sesión vencida.'){yo=null;poner('geoian.aula.sesion',null);avance={};aviso=r.error;modo='entrar'}pinta()})}
function entrar(r){if(!r.ok){aviso=r.error;var m=caja.querySelector('.au-msg');m.textContent=aviso;return}
 yo={token:r.token,nombre:r.nombre,asignatura:r.asignatura};poner('geoian.aula.sesion',yo);aviso='';avance={};cargar()}
function salir(){yo=null;poner('geoian.aula.sesion',null);avance={};modo='entrar';pinta()}

function evaluar(k){
 var nombre=nombres()[k],d=G.el('au-ev');
 var aviso1=function(txt){d.innerHTML='<div class="card"><h2>Evaluación: '+nombre+'</h2><p class="au-msg" role="status">'+esc(txt)+'</p></div>';d.scrollIntoView({block:'start'})};
 if(!yo){aviso1('Crea tu cuenta o ingresa (arriba) para rendir evaluaciones.');return}
 aviso1('Preparando preguntas…');
 rpc('lab_iniciar',{p_token:yo.token,p_lab:C.lab,p_item:k}).then(function(r){
  if(!r.ok){aviso1(r.error);return}
  d.innerHTML='<div class="card"><h2>Evaluación: '+nombre+'</h2><p class="sub">Use coma o punto decimal, sin separador de miles. Las preguntas y la corrección vienen del servidor.</p>'+r.preguntas.map(function(q,i){return '<div class="au-q"><label for="au-r'+i+'">'+(i+1)+'. '+esc(q.q)+(q.u?' ('+esc(q.u)+')':'')+'</label><input id="au-r'+i+'" inputmode="text" autocomplete="off"><p class="au-sol" id="au-s'+i+'"></p></div>'}).join('')+'<button class="btn am" id="au-fin">Revisar respuestas</button><p class="au-msg" id="au-res" role="status"></p></div>';
  d.scrollIntoView({block:'start'});
  var btn=G.el('au-fin');
  btn.onclick=function(){
   btn.disabled=true;var res=G.el('au-res');res.textContent='Corrigiendo…';
   rpc('lab_responder',{p_token:yo.token,p_intento:r.intento,p_respuestas:r.preguntas.map(function(_,i){return G.el('au-r'+i).value.slice(0,40)})}).then(function(c){
    if(!c.ok){res.textContent=c.error;btn.disabled=false}else{
     c.detalle.forEach(function(q,i){var s=G.el('au-s'+i);s.className='au-sol '+(q.ok?'ok':'mal');s.textContent=(q.ok?'Correcto. ':'Respuesta: '+f(q.a,q.d)+' '+q.u+'. ')+q.como});
     avance[k]=Math.max(avance[k]||0,c.puntaje);res.textContent=c.correctas+' de 5 correctas ('+c.puntaje+' %). '+(c.puntaje>=80?'¡Aprobada!':'Repase y vuelva a intentarlo.')+' Guardado en tu cuenta.';
    }
    var otra=document.createElement('button');otra.className='btn';otra.textContent='Nuevo intento';otra.onclick=function(){evaluar(k)};
    var volver=document.createElement('button');volver.className='btn';volver.textContent='Ver mi plan';volver.onclick=function(){pinta();window.scrollTo(0,0)};
    res.parentNode.querySelectorAll('.au-post').forEach(function(x){x.remove()});otra.className+=' au-post';volver.className+=' au-post';res.after(otra,volver);
   });
  };
 });
}
if(caja){
 caja.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
  if(b.dataset.ir)ir(b.dataset.ir);
  else if(b.dataset.ev)evaluar(b.dataset.ev);
  else if(b.id==='au-modo'){modo=modo==='crear'?'entrar':'crear';aviso='';pinta()}
  else if(b.id==='au-cert')certificar(b);
  else if(b.id==='au-ver')verificar();
  else if(b.id==='au-salir')salir();
  else if(b.id==='au-cambiar'){var a=G.el('au-asig').value;rpc('lab_asignatura',{p_token:yo.token,p_asignatura:a}).then(function(r){aviso=r.ok?'Asignatura guardada.':r.error;if(r.ok){yo.asignatura=a;poner('geoian.aula.sesion',yo)}pinta()})}
  else if(b.id==='au-borrar'){if(confirm('Se borrarán su cuenta y todo su avance. No se puede deshacer.'))rpc('lab_borrar_cuenta',{p_token:yo.token}).then(function(r){aviso=r.ok?'Cuenta borrada.':r.error;if(r.ok)salir();else pinta()})}
 });
 caja.addEventListener('submit',function(e){e.preventDefault();var v=function(i){var x=G.el(i);return x?x.value:''};aviso='';caja.querySelector('.au-msg').textContent='Conectando…';
  if(modo==='crear')rpc('lab_registrar',{p_nombre:v('au-nom'),p_correo:v('au-cor'),p_clave:v('au-cla'),p_asignatura:v('au-asig'),p_institucion:C.inst,p_acepta:G.el('au-acepta').checked}).then(entrar);
  else rpc('lab_entrar',{p_correo:v('au-cor'),p_clave:v('au-cla')}).then(entrar)});
 cargar();
 if(VER)setTimeout(function(){ir('plan');var x=G.el('au-ver');if(x){x.scrollIntoView();x.click()}},600);
 document.querySelectorAll('#nav button[data-t="plan"]').forEach(function(b){b.addEventListener('click',function(){if(!G.el('au-fin'))pinta()})});
}

/* ---------- Fotografías reales, dominio público (USGS) ---------- */
var S3='https://d9-wret.s3.us-west-2.amazonaws.com/assets/palladium/production/s3fs-public/styles/full_width/public/';
var FOTOS={
 estacion:['thumbnails/image/DSCN9848.JPG?itok=g_23UWmt','Estación total en terreno','EROS Center, USGS','total-station'],
 tamizadora:['media/images/NM%20SedLab%20RO-TAP%20Shed.jpg?itok=ddCeaL1Z','Tamizadora mecánica con su columna de tamices','Sediment Laboratory, USGS','nmwsc-sediment-lab-ro-tap-dry-sieve-shaker-machine-shed-sieve-stack-ready-run'],
 tamices:['thumbnails/image/P1010003plus06.jpg?itok=7bBOfRLn','Juego de tamices','Rex Sanders, USGS','sediment-sieves'],
 balanza:['thumbnails/image/IMG_4951.jpg?itok=9khwNRJL','Pesaje de muestras antes del secado','Florence Bascom Geoscience Center, USGS','weighing-sediment-samples-great-dismal-swamp-2018'],
 horno:['media/images/IMG_0198.JPG?itok=plFfh7lV','Horno de secado de laboratorio','Nadine Lepore, USGS','usgs-kentucky-sediment-laboratorys-oven-full-filtration-crucibles-be-dried']
};
function foto(k){var x=FOTOS[k];return '<figure class="au-foto"><img loading="lazy" src="'+S3+x[0]+'" alt="'+x[1]+'" onerror="this.closest(\'figure\').hidden=true"><figcaption>'+x[1]+'. Fotografía: '+x[2]+', <a href="https://www.usgs.gov/media/images/'+x[3]+'" target="_blank" rel="noopener">dominio público</a>.</figcaption></figure>'}

/* ---------- Laboratorio: teoría de errores ---------- */
var c=G.el('gx-err');
if(c){
 var real,obs;
 c.innerHTML=G.tarjeta('Mida la misma distancia muchas veces','La estación virtual agrega errores aleatorios. Observe cómo cambian el promedio y la precisión, y qué pasa con una equivocación.',foto('estacion')+
  '<div class="au-bot"><button class="btn am" id="er-1">Medir una vez</button><button class="btn" id="er-10">Medir 10 veces</button><button class="btn" id="er-g">Meter una equivocación</button><button class="btn" id="er-n">Nueva distancia</button></div><div id="er-o"></div>');
 var nueva=function(){real=az(40,180,3);obs=[];ver()};
 var gauss=function(){return Math.sqrt(-2*Math.log(Math.random()||1e-9))*Math.cos(2*Math.PI*Math.random())};
 var ver=function(){var n=obs.length;if(!n){G.el('er-o').innerHTML='<p class="sub">Aún no hay mediciones.</p>';return}
  var m=obs.reduce(function(a,b){return a+b},0)/n,s=n>1?Math.sqrt(obs.reduce(function(a,x){return a+(x-m)*(x-m)},0)/(n-1)):0;
  var W=600,ext=Math.max(0.012,Math.max.apply(null,obs.map(function(x){return Math.abs(x-m)}))*1.1),X=function(x){return W/2+(x-m)/ext*(W/2-12)};
  var sv='<svg viewBox="0 0 '+W+' 70" class="au-svg" role="img" aria-label="Dispersión de las mediciones"><line x1="0" y1="50" x2="'+W+'" y2="50" stroke="#999"/><line x1="'+W/2+'" y1="8" x2="'+W/2+'" y2="58" stroke="var(--gx-ac)" stroke-width="2"/>'+obs.map(function(x,i){return '<circle cx="'+X(x)+'" cy="'+(20+(i*7)%27)+'" r="5" fill="'+(s&&Math.abs(x-m)>2.5*s?'#c1121f':'#35618e')+'" opacity=".75"/>'}).join('')+'</svg>';
  G.el('er-o').innerHTML=sv+G.tabla([['Observaciones',n],['Última lectura',f(obs[n-1],3)+' m'],['Promedio (valor más probable)',f(m,4)+' m'],['Desviación estándar',n>1?f(s*1000,1)+' mm':'—'],['Desviación del promedio',n>1?f(s/Math.sqrt(n)*1000,1)+' mm':'—']])+'<p class="sub">En rojo, las lecturas a más de 2,5 desviaciones del promedio: revíselas antes de aceptarlas. El instrumento virtual tiene una desviación de 3 mm.</p>';
 };
 c.addEventListener('click',function(e){var id=e.target.id,k=id==='er-10'?10:id==='er-1'?1:0;for(var i=0;i<k;i++)obs.push(Math.round((real+gauss()*0.003)*1000)/1000);if(id==='er-g'){obs.push(Math.round((real+0.05)*1000)/1000)}if(id==='er-n'){nueva();return}if(k||id==='er-g')ver()});
 nueva();
}

/* ---------- Laboratorio: humedad y densidad ---------- */
c=G.el('gx-hum');
if(c){
 var M;
 c.innerHTML=G.tarjeta('Ensayo de humedad y grado de compactación','Haga el ensayo en orden: pese la muestra húmeda, séquela y calcule. Cada muestra es distinta.',foto('balanza')+
  '<div class="au-bot"><button class="btn am" id="hu-1">1. Pesar muestra húmeda</button><button class="btn" id="hu-2" disabled>2. Secar en horno</button><button class="btn" id="hu-n">Muestra nueva</button></div><div id="hu-l"></div>'+foto('horno')+
  '<div class="gx-g"><div><label for="hu-w">3. Su humedad (%)</label><input id="hu-w" inputmode="decimal"></div><div><label for="hu-d">4. Densidad seca (g/cm³)</label><input id="hu-d" inputmode="decimal"></div><div><label for="hu-g">5. Grado de compactación (%)</label><input id="hu-g" inputmode="decimal"></div></div><button class="btn am" id="hu-r">Revisar mi cálculo</button><div id="hu-o" role="status"></div>');
 var nm=function(){var t=az(30,60,1),s=az(150,350,1),w=az(6,16,1),dm=az(1.9,2.12,3),gc=az(91,100,1);M={t:t,h:t+s*(1+w/100),s:t+s,dm:dm,rh:dm*gc/100*(1+w/100),paso:0};G.el('hu-l').innerHTML='';G.el('hu-o').innerHTML='';['hu-w','hu-d','hu-g'].forEach(function(i){G.el(i).value=''});G.el('hu-2').disabled=true};
 var lect=function(){var F=[['Tara',f(M.t,1)+' g'],['Tara + suelo húmedo',f(M.h,1)+' g']];if(M.paso>1)F.push(['Tara + suelo seco',f(M.s,1)+' g']);F.push(['Densidad húmeda medida en terreno',f(M.rh,3)+' g/cm³'],['D.M.C.S. (Proctor de laboratorio)',f(M.dm,3)+' g/cm³']);G.el('hu-l').innerHTML=G.tabla(F)};
 c.addEventListener('click',function(e){var id=e.target.id;
  if(id==='hu-n')nm();
  if(id==='hu-1'){M.paso=1;lect();G.el('hu-2').disabled=false}
  if(id==='hu-2'){e.target.disabled=true;G.el('hu-o').innerHTML='<p class="sub">Secando…</p>';setTimeout(function(){M.paso=2;lect();G.el('hu-o').innerHTML='<p class="sub">Masa constante alcanzada. Calcule.</p>'},900)}
  if(id==='hu-r'){if(M.paso<2){G.el('hu-o').innerHTML='<p class="au-sol mal">Primero pese y seque la muestra.</p>';return}
   var h=Math.round(M.h*10)/10,s=Math.round(M.s*10)/10,t=Math.round(M.t*10)/10,w=(h-s)/(s-t)*100,d=M.rh/(1+w/100),g=d/M.dm*100;
   G.el('hu-o').innerHTML=[['hu-w',w,0.2,1,'Humedad','(húmedo − seco) / (seco − tara)'],['hu-d',d,0.005,3,'Densidad seca','ρh / (1 + w)'],['hu-g',g,0.3,1,'Grado de compactación','ρd / D.M.C.S']].map(function(r){var x=G.n(r[0]),ok=Math.abs(x-r[1])<=r[2];return '<p class="au-sol '+(ok?'ok':'mal')+'">'+r[4]+': '+(ok?'correcto.':'revise. Resultado: '+f(r[1],r[3])+'.')+' Fórmula: '+r[5]+'.</p>'}).join('')+'<p class="sub">El porcentaje mínimo de compactación exigido lo fijan las especificaciones de cada obra.</p>'}
 });
 nm();
}

/* ---------- Laboratorio: granulometría ---------- */
c=G.el('gx-gran');
if(c){
 var T=[['3/4"',19],['3/8"',9.5],['N° 4',4.75],['N° 10',2],['N° 20',0.85],['N° 40',0.425],['N° 60',0.25],['N° 100',0.15],['N° 200',0.075]],R,tot,listo=false;
 c.innerHTML=G.tarjeta('Análisis granulométrico por tamizado','Tamice la muestra, observe la curva y calcule. Cada muestra es distinta.',foto('tamizadora')+
  '<div class="au-bot"><button class="btn am" id="gr-t">Tamizar muestra</button><button class="btn" id="gr-n">Muestra nueva</button></div><div id="gr-o"></div>'+foto('tamices'));
 var muestra=function(){var centro=az(-0.6,0.7,2),ancho=az(0.55,0.9,2);var pasa=T.map(function(t){return 100/(1+Math.exp(-(Math.log10(t[1])-centro)/ancho*4))});pasa[0]=Math.max(pasa[0],97);
  tot=az(800,1600);var ant=100;R=pasa.map(function(p){var r=Math.max(0,(ant-p)/100*tot);ant=Math.min(ant,p);return Math.round(r)});R.push(tot-R.reduce(function(a,b){return a+b},0));listo=false;G.el('gr-o').innerHTML='<p class="sub">Muestra seca lista: '+f(tot,0)+' g.</p>'};
 var ver=function(){var ac=0,P=[],filas=T.map(function(t,i){ac+=R[i];var p=(tot-ac)/tot*100;P.push([t[1],p]);return '<tr><td>'+t[0]+'</td><td>'+f(t[1],3)+'</td><td>'+R[i]+'</td><td>'+(i===2?'<b>?</b>':f(p,1))+'</td></tr>'}).join('');
  var D=function(x){for(var i=0;i<P.length-1;i++){var a=P[i],b=P[i+1];if(a[1]>=x&&b[1]<=x&&a[1]!==b[1])return Math.pow(10,Math.log10(b[0])+(x-b[1])/(a[1]-b[1])*(Math.log10(a[0])-Math.log10(b[0])))}return NaN};
  var X=function(d){return 45+(Math.log10(d)-Math.log10(0.075))/(Math.log10(19)-Math.log10(0.075))*540},Y=function(p){return 10+(100-p)*2};
  var sv='<svg viewBox="0 0 600 240" class="au-svg" role="img" aria-label="Curva granulométrica">'+[0,20,40,60,80,100].map(function(p){return '<line x1="45" x2="585" y1="'+Y(p)+'" y2="'+Y(p)+'" stroke="#ddd"/><text x="38" y="'+(Y(p)+4)+'" font-size="12" text-anchor="end">'+p+'</text>'}).join('')+[0.075,0.425,2,4.75,19].map(function(d){return '<line y1="10" y2="210" x1="'+X(d)+'" x2="'+X(d)+'" stroke="#ddd"/><text y="228" x="'+X(d)+'" font-size="12" text-anchor="middle">'+f(d,d<1?3:d===4.75?2:0)+'</text>'}).join('')+'<polyline fill="none" stroke="var(--gx-ac)" stroke-width="3" points="'+P.map(function(q){return X(q[0])+','+Y(q[1])}).join(' ')+'"/></svg>';
  var d1=D(10),d3=D(30),d6=D(60),cu=d6/d1,cc=d3*d3/(d1*d6);
  G.el('gr-o').innerHTML='<table class="gx-t"><tr><td><b>Tamiz</b></td><td><b>mm</b></td><td><b>Retenido (g)</b></td><td><b>Pasa (%)</b></td></tr>'+filas+'<tr><td>Fondo</td><td>—</td><td>'+R[9]+'</td><td>—</td></tr></table><p class="sub">Curva: porcentaje que pasa contra abertura (mm, escala logarítmica). Masa total: '+f(tot,0)+' g.</p>'+sv+
   '<label for="gr-p">¿Qué porcentaje pasa el tamiz N° 4?</label><input id="gr-p" inputmode="decimal"><button class="btn am" id="gr-r">Revisar</button><div id="gr-s" role="status"></div>';
  G.el('gr-r').onclick=function(){var p4=P[2][1],x=G.n('gr-p'),ok=Math.abs(x-p4)<=0.2,fino=P[8][1],grava=100-p4;
   G.el('gr-s').innerHTML='<p class="au-sol '+(ok?'ok':'mal')+'">'+(ok?'Correcto.':'Revise: es '+f(p4,1)+' %. Reste a la masa total el retenido acumulado y divida por el total.')+'</p>'+G.tabla([['Grava (retenida en N° 4)',f(grava,1)+' %'],['Arena (entre N° 4 y N° 200)',f(p4-fino,1)+' %'],['Finos (pasa N° 200)',f(fino,1)+' %'],['D10 / D30 / D60',isFinite(d1)?f(d1,3)+' / '+f(d3,3)+' / '+f(d6,3)+' mm':'D10 bajo el tamiz N° 200: se requiere hidrómetro'],['Cu y Cc',isFinite(cu)?f(cu,1)+' y '+f(cc,2):'No determinables solo con tamices']])};
 };
 c.addEventListener('click',function(e){if(e.target.id==='gr-t'){listo=true;ver()}if(e.target.id==='gr-n')muestra()});
 muestra();
}
})();
