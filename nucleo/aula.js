/* Aula GeoIAN: cuentas, plan de estudio por fases, evaluaciones aleatorias y laboratorios de errores y suelos. */
(function(){
'use strict';
var G=window.GX,f=G.f,C=window.GX_CFG||{lab:'mensuralab',inst:''};
var API='https://ailalgbdhenbyfppxzmu.supabase.co/rest/v1/rpc/',KEY='sb_publishable_Cna0F19c_RiGF19V9LA_sg_yBQTWzEj';
var LS='geoian.aula.'+C.lab;
function leer(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
function poner(k,v){try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var yo=leer('geoian.aula.sesion'),avance=yo?{}:(leer(LS)||{});
function esc(t){return String(t).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function rpc(fn,args){return fetch(API+fn,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(args)}).then(function(r){if(!r.ok)throw 0;return r.json()}).catch(function(){return {ok:false,error:'Sin conexión con el servidor. Puede seguir practicando.'}})}
function az(a,b,d){var p=Math.pow(10,d||0);return Math.round((a+Math.random()*(b-a))*p)/p}
function mez(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function P(q,a,u,d,tol,como){return {q:q,a:a,u:u,d:d,tol:tol,como:como}}

/* ---------- Banco de preguntas: cada llamada crea datos nuevos ---------- */
var BANCO={
 escala:[function(){var mm=az(12,180),E=[100,250,500,1000,5000][az(0,4)];return P('En un plano a escala 1:'+E+' una línea mide '+mm+' mm. ¿Cuánto mide en terreno?',mm*E/1000,'m',2,0.01,'D = '+mm+' mm × '+E+' / 1000')},
  function(){var h=az(12,90,1),d=az(10,60);return P('Un terreno sube '+f(h,1)+' m en '+d*10+' m horizontales. ¿Cuál es la pendiente?',h/(d*10)*100,'%',2,0.02,'p = desnivel / distancia horizontal × 100')}],
 errores:[function(){var b=az(50,200),o=[0,1,2,3,4].map(function(){return az(b,b+0.03,3)}),m=o.reduce(function(s,x){return s+x})/5;return P('Cinco medidas de una distancia (m): '+o.map(function(x){return f(x,3)}).join(' · ')+'. ¿Cuál es el valor más probable?',m,'m',3,0.001,'Promedio aritmético')},
  function(){var b=az(20,80),o=[0,1,2,3].map(function(){return b+az(0,12)/1000}),m=o.reduce(function(s,x){return s+x})/4,s=Math.sqrt(o.reduce(function(t,x){return t+(x-m)*(x-m)},0)/3);return P('Medidas (m): '+o.map(function(x){return f(x,3)}).join(' · ')+'. Calcule la desviación estándar de la muestra, en milímetros.',s*1000,'mm',1,0.2,'s = √(Σv² / (n − 1))')},
  function(){var s=az(3,9),n=[4,9,16,25][az(0,3)];return P('La desviación estándar de una observación es '+s+' mm. ¿Cuál es la del promedio de '+n+' observaciones?',s/Math.sqrt(n),'mm',2,0.05,'s del promedio = s / √n')}],
 nivelacion:[function(){var c=az(100,600,3),a=az(0.6,2.8,3),b=az(0.4,3.2,3);return P('Cota del punto A: '+f(c,3)+' m. Lectura atrás '+f(a,3)+' m, lectura adelante '+f(b,3)+' m. ¿Cota de B?',c+a-b,'m',3,0.001,'Cota B = Cota A + atrás − adelante')},
  function(){var c=az(10,90,3),a=az(1,2,3),p=c+az(-0.5,0.5,3);return P('Cota de referencia '+f(c,3)+' m y lectura atrás '+f(a,3)+' m. ¿Qué lectura debe dar la mira para dejar un punto en la cota '+f(p,3)+' m?',c+a-p,'m',3,0.001,'Lectura = altura instrumental − cota de proyecto')}],
 distancias:[function(){var d=az(30,400,3),z=az(70,110,2);return P('Distancia inclinada '+f(d,3)+' m y ángulo cenital '+f(z,2)+'° (decimales). ¿Distancia horizontal?',d*Math.sin(z*Math.PI/180),'m',3,0.005,'Dh = Di · sen z')},
  function(){var n1=az(1000,900000),dE=az(20,300),dN=az(20,300),a=(Math.atan2(dE,dN)*180/Math.PI);return P('De A a B: ΔE = '+dE+' m y ΔN = '+dN+' m. ¿Azimut de A a B?',a,'°',3,0.01,'Az = arctan(ΔE / ΔN), en el primer cuadrante')}],
 poligonal:[function(){var n=az(4,7),e=az(-60,60),t=(n-2)*180*3600,m=t+e;var g=Math.floor(m/3600),mi=Math.floor((m%3600)/60),s=m%60;return P('Poligonal de '+n+' vértices: los ángulos interiores suman '+g+'° '+mi+"' "+s+'". ¿Error de cierre angular en segundos (con signo)?',e,'"',0,0.5,'Error = suma medida − (n − 2) · 180°')}],
 dron:[function(){var h=az(60,120),s=13.2,fl=8.8,px=5472;return P('Sensor de 13,2 mm de ancho, focal 8,8 mm, imagen de 5.472 px y altura de vuelo '+h+' m. ¿GSD en cm/px?',h*s/(fl*px)*100,'cm/px',2,0.02,'GSD = H · ancho sensor / (focal · píxeles)')},
  function(){var w=az(80,220),sl=[60,70,75,80][az(0,3)];return P('La huella transversal de una foto es '+w+' m y el traslape lateral '+sl+' %. ¿Separación entre líneas de vuelo?',w*(1-sl/100),'m',1,0.1,'Separación = huella · (1 − traslape)')}],
 curvas:[function(){var R=az(8,50)*10,D=az(20,70);return P('Curva circular de radio '+R+' m y deflexión '+D+'°. ¿Tangente?',R*Math.tan(D*Math.PI/360),'m',3,0.005,'T = R · tan(Δ / 2)')},
  function(){var R=az(8,50)*10,D=az(20,70);return P('Radio '+R+' m y deflexión '+D+'°. ¿Desarrollo de la curva?',Math.PI*R*D/180,'m',3,0.005,'L = π · R · Δ / 180')},
  function(){var p=az(2,7,1),a=[3,3.5,4][az(0,2)];return P('Calzada con peralte '+f(p,1)+' % y '+f(a,1)+' m desde el eje al borde. ¿Desnivel del borde respecto del eje, en cm?',p*a,'cm',1,0.1,'Δh = peralte · distancia al eje')}],
 muro:[function(){var h=az(2,4.5,2),d=az(5,40);return P('En un muro de '+f(h,2)+' m de alto, el coronamiento está '+d+' mm fuera de la vertical. ¿Desplome en mm por metro?',d/h,'mm/m',2,0.05,'Desplome = desplazamiento / altura')},
  function(){var p=az(100,300,3),m=p+az(-30,30)/1000;return P('Cota de proyecto '+f(p,3)+' m y cota medida '+f(m,3)+' m. ¿Diferencia (medida − proyecto) en mm?',(m-p)*1000,'mm',0,0.5,'Diferencia = cota medida − cota de proyecto')}],
 escuadra:[function(){var a=az(2,8,1),b=az(2,8,1);return P('Para trazar una esquina a 90° con lados de '+f(a,1)+' m y '+f(b,1)+' m, ¿cuánto debe medir la diagonal?',Math.hypot(a,b),'m',3,0.002,'d = √(a² + b²)')}],
 cubicacion:[function(){var a=az(1,2,2),b=az(1,2,2),h=az(0.3,0.8,2),n=az(4,14);return P(n+' zapatas de '+f(a,2)+' × '+f(b,2)+' × '+f(h,2)+' m. ¿Volumen neto de hormigón?',a*b*h*n,'m³',2,0.02,'V = largo · ancho · alto · cantidad')},
  function(){var v=az(5,40,1),p=az(3,8);return P('Volumen neto '+f(v,1)+' m³ y pérdida de '+p+' %. ¿Cuánto hormigón se pide?',v*(1+p/100),'m³',2,0.02,'V pedido = V neto · (1 + pérdida)')}],
 enfierradura:[function(){var d=[8,10,12,16,22][az(0,4)],l=az(4,12,1),n=az(10,80);return P(n+' barras de '+d+' mm de diámetro y '+f(l,1)+' m. Peso total con acero de 7.850 kg/m³.',Math.PI*Math.pow(d/1000,2)/4*7850*l*n,'kg',1,1,'Peso = π·d²/4 · 7.850 · largo · cantidad')}],
 programacion:[function(){var a=az(2,8),b=az(3,12),c=az(3,12),d=az(2,8);return P('Actividad A ('+a+' días); luego B ('+b+' días) y C ('+c+' días) en paralelo; D ('+d+' días) comienza cuando terminan B y C. ¿Duración total?',a+Math.max(b,c)+d,'días',0,0,'Ruta crítica: A + la mayor entre B y C + D')}],
 humedad:[function(){var t=az(20,60,1),s=az(120,400,1),w=az(5,30,1),h=s*(1+w/100);return P('Tara '+f(t,1)+' g; tara más suelo húmedo '+f(t+h,1)+' g; tara más suelo seco '+f(t+s,1)+' g. ¿Humedad?',w,'%',1,0.15,'w = (Mh − Ms) / Ms · 100, sin la tara')},
  function(){var r=az(1.7,2.2,3),w=az(6,18,1);return P('Densidad húmeda '+f(r,3)+' g/cm³ y humedad '+f(w,1)+' %. ¿Densidad seca?',r/(1+w/100),'g/cm³',3,0.003,'ρd = ρh / (1 + w)')},
  function(){var m=az(1.85,2.15,3),g=az(90,101,1);return P('D.M.C.S. '+f(m,3)+' g/cm³ y densidad seca en terreno '+f(m*g/100,3)+' g/cm³. ¿Grado de compactación?',Math.round(m*g/100*1000)/1000/m*100,'%',1,0.15,'GC = ρd terreno / D.M.C.S. · 100')}],
 granulometria:[function(){var t=az(500,1500),r=az(50,400);return P('Muestra seca de '+t+' g; material retenido acumulado hasta el tamiz N° 4: '+r+' g. ¿Porcentaje que pasa?',(t-r)/t*100,'%',1,0.15,'% que pasa = (total − retenido acumulado) / total · 100')},
  function(){var a=az(0.08,0.3,2),b=a*az(2,4,1),c=b*az(2,5,1);return P('D10 = '+f(a,2)+' mm, D30 = '+f(b,2)+' mm, D60 = '+f(c,2)+' mm. ¿Coeficiente de uniformidad Cu?',c/a,'',2,0.05,'Cu = D60 / D10')},
  function(){var a=az(0.1,0.3,2),b=Math.round(a*az(2,4,1)*100)/100,c=Math.round(b*az(2,5,1)*100)/100;return P('D10 = '+f(a,2)+' mm, D30 = '+f(b,2)+' mm, D60 = '+f(c,2)+' mm. ¿Coeficiente de curvatura Cc?',b*b/(a*c),'',2,0.05,'Cc = D30² / (D10 · D60)')}],
 atterberg:[function(){var ll=az(25,65),lp=az(12,24);return P('Límite líquido '+ll+' y límite plástico '+lp+'. ¿Índice de plasticidad?',ll-lp,'',0,0,'IP = LL − LP')},
  function(){var ll=az(25,70);return P('Para LL = '+ll+', ¿qué IP marca la línea A de la carta de plasticidad?',0.73*(ll-20),'',1,0.15,'Línea A: IP = 0,73 (LL − 20)')}]
};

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
var FRASE='Válido para canje por décimas u otra compensación académica con el profesor Ian Arias Carrasco.';
function nombres(){var o={};PLAN.fases.forEach(function(x){x[1].forEach(function(u){o[u[0]]=u[1]})});return o}
function fecha(t){return new Date(t).toLocaleDateString('es-CL',{day:'numeric',month:'long',year:'numeric',timeZone:'America/Santiago'})}
function lienzo(c){
 var W=1754,H=1240,cv=document.createElement('canvas');cv.width=W;cv.height=H;var x=cv.getContext('2d');
 var ac=getComputedStyle(document.documentElement).getPropertyValue('--gx-ac').trim()||'#f2a900',NV='#1B2A4A';
 x.fillStyle='#fff';x.fillRect(0,0,W,H);x.strokeStyle=NV;x.lineWidth=14;x.strokeRect(36,36,W-72,H-72);x.strokeStyle=ac;x.lineWidth=4;x.strokeRect(62,62,W-124,H-124);x.textAlign='center';
 var t=function(txt,y,px,peso,col,cx,max){x.fillStyle=col||NV;x.font=(peso||'400')+' '+px+'px Arial, Helvetica, sans-serif';max=max||W-220;
  while(px>14&&x.measureText(txt).width>max){px--;x.font=(peso||'400')+' '+px+'px Arial, Helvetica, sans-serif'}x.fillText(txt,cx||W/2,y)};
 t('GeoIAN · '+LABN,150,34,'700');
 t('LOGRO ACADÉMICO',255,84,'700');
 x.fillStyle=ac;x.fillRect(W/2-170,282,340,8);
 t('Se otorga a',350,32);
 t(c.nombre,432,66,'700');
 t('por completar el plan de estudio de '+LABN.split(' · ')[0]+' y aprobar todas sus evaluaciones.',498,32);
 t('Asignatura: '+c.asignatura+(c.institucion?' · '+c.institucion:''),548,30,'700');
 var N=nombres(),ks=Object.keys(N).filter(function(k){return c.detalle[k]!==undefined}),mit=Math.ceil(ks.length/2);
 ks.forEach(function(k,i){t('✓ '+N[k]+': '+c.detalle[k]+' %',625+(i%mit)*44,28,'400','#222',i<mit?W*0.31:W*0.69,W*0.34)});
 t('¡Cada evaluación aprobada es un paso más en tu formación! Sigue practicando.',928,30,'700');
 x.fillStyle='#f3f4f6';x.fillRect(150,960,W-300,76);t(FRASE,1009,32,'700',NV,0,W-340);
 t('Emitido el '+fecha(c.emitido)+' · Código de verificación: '+c.codigo,1086,28);
 t('Verificar en '+location.origin+location.pathname+'?cert='+c.codigo,1128,22,'400','#444');
 t('Reconocimiento de práctica formativa creado por el docente. No es un certificado oficial de la institución.',1166,20,'400','#555');
 return cv;
}
/* PDF de una página A4 horizontal con la imagen del certificado, sin bibliotecas externas. */
function pdf(cv){
 var jpg=atob(cv.toDataURL('image/jpeg',0.92).split(',')[1]),cont='q 842 0 0 595 0 0 cm /I Do Q';
 var obj=['<</Type/Catalog/Pages 2 0 R>>','<</Type/Pages/Kids[3 0 R]/Count 1>>','<</Type/Page/Parent 2 0 R/MediaBox[0 0 842 595]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>',
  '<</Type/XObject/Subtype/Image/Width '+cv.width+'/Height '+cv.height+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+jpg.length+'>>stream\n'+jpg+'\nendstream',
  '<</Length '+cont.length+'>>stream\n'+cont+'\nendstream'];
 var o='%PDF-1.4\n',pos=[];obj.forEach(function(b,i){pos.push(o.length);o+=(i+1)+' 0 obj\n'+b+'\nendobj\n'});
 var xr=o.length;o+='xref\n0 6\n0000000000 65535 f \n'+pos.map(function(p){return ('000000000'+p).slice(-10)+' 00000 n \n'}).join('')+'trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n'+xr+'\n%%EOF';
 var u=new Uint8Array(o.length);for(var i=0;i<o.length;i++)u[i]=o.charCodeAt(i)&255;return new Blob([u],{type:'application/pdf'});
}
function certificar(b){
 var m=G.el('au-cm');b.disabled=true;m.textContent='Generando certificado…';
 rpc('lab_certificar',{p_token:yo.token,p_lab:C.lab}).then(function(r){b.disabled=false;if(!r.ok){m.textContent=r.error;return}
  var a=document.createElement('a');a.href=URL.createObjectURL(pdf(lienzo(r)));a.download='logro-'+C.lab+'-'+r.codigo+'.pdf';document.body.appendChild(a);a.click();a.remove();
  m.textContent='Certificado descargado. Código: '+r.codigo});
}
function logro(listo,todo){
 var completo=listo===todo;
 return '<div class="card"><h2>🏅 Tu logro académico</h2><p class="sub">'+(completo?'¡Completaste el plan! Descarga tu certificado y preséntalo a tu profesor.':'Aprueba las '+todo+' evaluaciones y descarga un certificado válido para canje por décimas u otra compensación académica con el profesor Ian Arias Carrasco. '+(listo?'Te faltan '+(todo-listo)+'. ¡Sigue así!':'¡Empieza hoy!'))+'</p>'+
  (completo&&yo?'<button class="btn am" id="au-cert">Descargar certificado (PDF)</button>':completo?'<p class="sub">Para descargarlo necesitas una cuenta: créala arriba y rinde las evaluaciones con la sesión iniciada.</p>':'')+'<p class="au-msg" id="au-cm" role="status"></p></div>';
}
var VER=(location.search.match(/[?&]cert=([0-9A-Fa-f]{12})/)||[])[1];
function verificador(){return '<div class="card"><h2>Verificar un certificado</h2><label for="au-cod">Código de 12 caracteres</label><input id="au-cod" autocomplete="off" value="'+esc(VER||'')+'"><button class="btn" id="au-ver">Verificar</button><div id="au-vr" role="status"></div></div>'}
function verificar(){
 var o=G.el('au-vr');o.textContent='Consultando…';
 rpc('lab_verificar',{p_codigo:G.el('au-cod').value}).then(function(r){
  if(!r.ok){o.innerHTML='<p class="au-sol mal">'+esc(r.error)+'</p>';return}
  o.innerHTML='<p class="au-sol ok">Certificado auténtico.</p>'+G.tabla([['Nombre',esc(r.nombre)],['Asignatura',esc(r.asignatura)],['Institución',esc(r.institucion)],['Laboratorio',r.laboratorio==='obralab'?'ObraLab':'MensuraLab'],['Evaluaciones aprobadas',Object.keys(r.detalle).length],['Emitido',fecha(r.emitido)]])});
}

/* ---------- Pantalla del plan ---------- */
var caja=G.el('gx-plan'),aviso='',modo='crear';
function campo(id,rot,tipo,ac,val){return '<label for="'+id+'">'+rot+'</label><input id="'+id+'" type="'+tipo+'" autocomplete="'+ac+'" value="'+esc(val||'')+'">'}
function cuenta(){
 if(yo)return '<div class="card"><h2>Hola, '+esc(yo.nombre)+'</h2><p class="sub">Su avance se guarda en su cuenta.</p>'+campo('au-asig','Asignatura que cursa','text','off',yo.asignatura)+
  '<div class="au-bot"><button class="btn" id="au-cambiar">Guardar asignatura</button><button class="btn" id="au-salir">Cerrar sesión</button><button class="btn" id="au-borrar">Borrar mi cuenta</button></div><p class="au-msg" role="status">'+esc(aviso)+'</p></div>';
 var crear=modo==='crear';
 return '<div class="card"><h2>'+(crear?'Cree su cuenta':'Ingrese a su cuenta')+'</h2><p class="sub">Con cuenta, su avance queda guardado y lo ve desde cualquier equipo. Sin cuenta puede practicar y el avance queda solo en este navegador.</p><form id="au-form" novalidate>'+
  (crear?campo('au-nom','Nombre y apellido','text','name'):'')+campo('au-cor',crear?'Correo (idealmente institucional)':'Correo','email','email')+campo('au-cla','Clave (8 caracteres o más)','password',crear?'new-password':'current-password')+
  (crear?campo('au-asig','Asignatura que cursa','text','off')+'<label class="au-ok"><input type="checkbox" id="au-acepta"> <span>Acepto que se guarden mi nombre, correo, asignatura, institución y puntajes, para registrar mi avance de estudio y emitir mi certificado, que cualquiera que tenga su código puede verificar. Puedo borrar mi cuenta cuando quiera. Los datos se alojan en Supabase y los administra el autor de la aplicación. No use una clave que ocupe en otro sitio.</span></label>':'')+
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
function cargar(){if(!yo){pinta();return}rpc('lab_mi_avance',{p_token:yo.token,p_lab:C.lab}).then(function(r){if(r.ok)avance=r.avance;else if(r.error==='Sesión vencida.'){yo=null;poner('geoian.aula.sesion',null);avance=leer(LS)||{};aviso=r.error;modo='entrar'}pinta()})}
function entrar(r){if(!r.ok){aviso=r.error;var m=caja.querySelector('.au-msg');m.textContent=aviso;return}
 yo={token:r.token,nombre:r.nombre,asignatura:r.asignatura};poner('geoian.aula.sesion',yo);aviso='';avance={};cargar()}
function salir(){yo=null;poner('geoian.aula.sesion',null);avance=leer(LS)||{};modo='entrar';pinta()}

function evaluar(k){
 var nombre='',gens=BANCO[k];PLAN.fases.forEach(function(x){x[1].forEach(function(u){if(u[0]===k)nombre=u[1]})});
 var qs=[],orden=mez(gens);for(var i=0;i<5;i++)qs.push(orden[i%orden.length]());
 var d=G.el('au-ev');
 d.innerHTML='<div class="card"><h2>Evaluación: '+nombre+'</h2><p class="sub">Use coma o punto decimal. Los datos cambian en cada intento.</p>'+qs.map(function(q,i){return '<div class="au-q"><label for="au-r'+i+'">'+(i+1)+'. '+q.q+(q.u?' ('+q.u+')':'')+'</label><input id="au-r'+i+'" inputmode="text" autocomplete="off"><p class="au-sol" id="au-s'+i+'"></p></div>'}).join('')+'<button class="btn am" id="au-fin">Revisar respuestas</button><p class="au-msg" id="au-res" role="status"></p></div>';
 d.scrollIntoView({block:'start'});
 G.el('au-fin').onclick=function(){
  var ok=0;qs.forEach(function(q,i){var t=G.el('au-r'+i).value.trim().replace('−','-').replace(',','.'),v=Number(t),bien=t!==''&&isFinite(v)&&Math.abs(v-q.a)<=q.tol+1e-9;if(bien)ok++;
   var s=G.el('au-s'+i);s.className='au-sol '+(bien?'ok':'mal');s.textContent=(bien?'Correcto. ':'Respuesta: '+f(q.a,q.d)+' '+q.u+'. ')+q.como});
  var p=ok*20;avance[k]=Math.max(avance[k]||0,p);this.disabled=true;
  var res=G.el('au-res');res.textContent=ok+' de 5 correctas ('+p+' %). '+(p>=80?'Aprobada.':'Repase y vuelva a intentarlo.');
  var otra=document.createElement('button');otra.className='btn';otra.textContent='Nuevo intento';otra.onclick=function(){evaluar(k)};
  var volver=document.createElement('button');volver.className='btn';volver.textContent='Ver mi plan';volver.onclick=function(){pinta();window.scrollTo(0,0)};
  res.after(otra,volver);
  if(yo)rpc('lab_guardar',{p_token:yo.token,p_lab:C.lab,p_item:k,p_puntaje:p}).then(function(r){res.textContent+=r.ok?' Guardado en su cuenta.':' No se pudo guardar: '+r.error});
  else poner(LS,avance);
 };
}
if(caja){
 caja.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
  if(b.dataset.ir)ir(b.dataset.ir);
  else if(b.dataset.ev)evaluar(b.dataset.ev);
  else if(b.id==='au-modo'){modo=modo==='crear'?'entrar':'crear';aviso='';pinta()}
  else if(b.id==='au-cert')certificar(b);
  else if(b.id==='au-ver')verificar();
  else if(b.id==='au-salir'){rpc('lab_asignatura',{p_token:'',p_asignatura:''});salir()}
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
