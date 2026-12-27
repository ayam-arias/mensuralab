/* Visita técnica, muro de contención y curvas viales. Compartido por MensuraLab y ObraLab. */
(function(){
'use strict';
var G=window.GX,f=G.f,n=G.n;
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function num(s){return parseFloat(String(s).replace(',','.'))}
function filas(id,k){return G.el(id).value.split(/\n/).map(function(l){return l.split(';').map(function(x){return x.trim()})}).filter(function(r){return r.length===k&&r.slice(1).every(function(x){return isFinite(num(x))})})}
function rej(cab,cuerpo){return '<table class="gx-t gx-r"><tr>'+cab.map(function(c){return '<th>'+c+'</th>'}).join('')+'</tr>'+cuerpo.map(function(r){return '<tr>'+r.map(function(c){return '<td>'+c+'</td>'}).join('')+'</tr>'}).join('')+'</table>'}
function est(ok,txt){return '<b class="'+(ok?'gx-si':'gx-no')+'">'+(ok?'Cumple':txt)+'</b>'}
function km(x){var s=x<0?'-':'',a=Math.abs(x),k=Math.floor(a/1000),r=(a-1000*k).toFixed(2);if(+r>=1000){k++;r='0.00'}return s+k+'+'+('000000'+r).slice(-6).replace('.',',')}
function poli(p,c,w){return '<polyline fill="none" stroke="'+c+'" stroke-width="'+(w||2)+'" points="'+p.map(function(q){return q[0].toFixed(1)+','+q[1].toFixed(1)}).join(' ')+'"/>'}
function lienzo(h,x){return '<svg viewBox="0 0 600 '+h+'" style="width:100%;height:auto;margin-top:12px;background:#fff;border:1px solid #e3e6ee;border-radius:10px" font-family="Arial,sans-serif" font-size="13" fill="#17211d">'+x+'</svg>'}
function txt(x,y,s,a){return '<text x="'+x+'" y="'+y+'" text-anchor="'+(a||'start')+'">'+s+'</text>'}

var c=G.el('gx-vis');
if(c){
 c.innerHTML=G.tarjeta('Visita técnica: ¿el terreno coincide con los planos?','Una fila por punto: nombre; cota según plano (m); cota medida en terreno (m). La tolerancia la fijan las especificaciones de la obra.',
  '<div class="gx-g">'+G.campo('viT','Tolerancia de cota (± mm)','20')+'</div><textarea id="viP" rows="5">Esquina NE; 100,000; 100,012\nEsquina SE; 99,850; 99,905\nEje calzada; 99,600; 99,588\nSello de fundación; 98,400; 98,355</textarea><div id="viO"></div>')+
 G.tarjeta('Lista de verificación en terreno','Marque lo que revisó en la visita.',['Planos en su última revisión y en terreno','Puntos de referencia (PR) identificados y verificados','Deslindes y ejes replanteados','Interferencias visibles: cámaras, postes, redes, árboles','Accesos, drenaje y escurrimiento de aguas','Registro fotográfico con fecha y ubicación'].map(function(t){return '<label class="gx-chk"><input type="checkbox"> '+t+'</label>'}).join('')+'<div id="viC"></div>');
 var vis=function(){var tol=n('viT'),F=filas('viP',3),mal=0;
  var b=F.map(function(r){var d=Math.round((num(r[2])-num(r[1]))*1000),ok=Math.abs(d)<=tol;if(!ok)mal++;return [esc(r[0]),(d>0?'+':'')+d+' mm',est(ok,d>0?'Sobre plano':'Bajo plano')]});
  G.el('viO').innerHTML=(F.length&&tol>=0)?rej(['Punto','Diferencia','Estado'],b)+'<p><b>'+mal+' de '+F.length+' puntos fuera de tolerancia.</b></p>':'<p class="sub">Revise los datos.</p>';
  var k=c.querySelectorAll('input[type=checkbox]');G.el('viC').innerHTML='<p><b>'+c.querySelectorAll('input[type=checkbox]:checked').length+' de '+k.length+' verificados.</b></p>'};
 G.vivo(c,vis);c.addEventListener('change',vis);
}
c=G.el('gx-muro');
if(c){
 c.innerHTML=G.tarjeta('Muro de contención: eje, verticalidad y cota','Una fila por sección: distancia sobre el eje (m); desviación del pie (mm); desviación del coronamiento (mm); cota medida del coronamiento (m). Desviaciones positivas hacia el lado exterior (contrario al relleno).',
  '<div class="gx-g">'+G.campo('muH','Altura del muro (m)','3,00')+G.campo('muZ','Cota de proyecto (m)','103,000')+G.campo('muE','Tolerancia de eje (± mm)','15')+G.campo('muV','Tolerancia de desplome (± mm)','10')+G.campo('muC','Tolerancia de cota (± mm)','10')+'</div><textarea id="muP" rows="5">0; 4; 9; 103,004\n5; 8; 26; 102,998\n10; 22; 24; 102,978\n15; 3; -2; 103,006</textarea><div id="muO"></div>');
 G.vivo(c,function(){var H=n('muH'),Z=n('muZ'),te=n('muE'),tv=n('muV'),tc=n('muC'),F=filas('muP',4);
  if(!(F.length&&H>0&&isFinite(Z)&&te>=0&&tv>=0&&tc>=0)){G.el('muO').innerHTML='<p class="sub">Revise los datos.</p>';return}
  var b=F.map(function(r){var pie=num(r[1]),top=num(r[2]),dz=Math.round((num(r[3])-Z)*1000),des=top-pie,eje=Math.abs(pie)<=te,ver=Math.abs(des)<=tv,cot=Math.abs(dz)<=tc;
   return [esc(r[0]),f(pie,0)+' mm<br>'+est(eje,'Fuera de eje'),f(des,0)+' mm ('+f(des/(H*1000)*100,2)+' %)<br>'+est(ver,'Desaplomado'),(dz>0?'+':'')+dz+' mm<br>'+est(cot,dz<0?'No llega a cota':'Sobre cota')]});
  var mx=Math.max.apply(null,[1].concat(F.map(function(r){return Math.abs(num(r[2])-num(r[1]))}))),peor=F.filter(function(r){return Math.abs(num(r[2])-num(r[1]))===mx})[0]||F[0],d=(num(peor[2])-num(peor[1]))/mx*60;
  G.el('muO').innerHTML=rej(['Dist. (m)','Eje (pie)','Desplome','Cota'],b)+lienzo(230,
   '<path d="M250 200 L300 200 L'+(300-d)+' 40 L'+(270-d)+' 40 Z" fill="#c9ced8" stroke="#555"/><line x1="300" y1="25" x2="300" y2="210" stroke="#c1121f" stroke-dasharray="5 4"/><line x1="120" y1="200" x2="480" y2="200" stroke="#555"/>'+txt(312,30,'Plomada')+txt(230,120,'Relleno','end')+txt(330,120,'Exterior')+txt(300,224,'Sección más desaplomada (distancia '+esc(peor[0])+' m). Dibujo exagerado.','middle'));
 });
}
c=G.el('gx-curv');
if(c){
 c.innerHTML=G.tarjeta('Curva horizontal circular: replanteo por deflexiones','Desde el principio de curva (PC), con la visual hacia el vértice (PI).',
  '<div class="gx-g">'+G.campo('chR','Radio (m)','120')+G.campo('chD','Ángulo de deflexión Δ (°)','40')+G.campo('chK','Kilometraje del PI (m)','1250')+G.campo('chP','Estacas cada (m)','10')+'</div><div id="chO"></div>')+
 G.tarjeta('Curva vertical parabólica: cotas de rasante','Pendientes positivas suben en el sentido del kilometraje.',
  '<div class="gx-g">'+G.campo('cvA','Pendiente de entrada (%)','4')+G.campo('cvB','Pendiente de salida (%)','-3')+G.campo('cvL','Longitud de la curva (m)','140')+G.campo('cvK','Kilometraje del PIV (m)','800')+G.campo('cvZ','Cota del PIV (m)','152,000')+G.campo('cvP','Estacas cada (m)','20')+'</div><div id="cvO"></div>')+
 G.tarjeta('Peralte y cotas de borde','Equilibrio de la curva: peralte + fricción transversal = V² / (127 R), con V en km/h. Tome la fricción y el peralte máximo del Manual de Carreteras vigente.',
  '<div class="gx-g">'+G.campo('peV','Velocidad (km/h)','50')+G.campo('peR','Radio (m)','120')+G.campo('peF','Fricción transversal f','0,10')+G.campo('peW','Ancho de calzada (m)','7,0')+G.campo('peZ','Cota del eje (m)','152,000')+'</div><div id="peO"></div>');
 var ch=function(){var R=n('chR'),D=n('chD'),K=n('chK'),P=n('chP');
  if(!(R>0&&D>0&&D<180&&isFinite(K)&&P>0)){G.el('chO').innerHTML='<p class="sub">Revise los datos.</p>';return}
  var a=D*Math.PI/180,T=R*Math.tan(a/2),L=R*a,pc=K-T,pt=pc+L;
  if(L/P>300){G.el('chO').innerHTML='<p class="sub">Aumente la separación de estacas.</p>';return}
  var E=[],x=Math.floor(pc/P+1e-9)*P+P;for(;x<pt-1e-6;x+=P)E.push(x);E.push(pt);
  var dms=function(g){var s=Math.round(g*3600);return Math.floor(s/3600)+'° '+('0'+Math.floor(s%3600/60)).slice(-2)+"' "+('0'+s%60).slice(-2)+'"'};
  var b=E.map(function(k){var l=k-pc,d=l/(2*R);return [km(k),f(l,2),dms(d*180/Math.PI),f(2*R*Math.sin(d),3)]});
  var pts=[];for(var i=0;i<=60;i++){var t=a*i/60;pts.push([R*Math.sin(t),R*(1-Math.cos(t))])}
  var pi=[T,0],pf=pts[60],all=pts.concat([[0,0],pi]),xs=all.map(function(p){return p[0]}),ys=all.map(function(p){return p[1]});
  var x0=Math.min.apply(null,xs),y0=Math.min.apply(null,ys),s=Math.min(500/(Math.max.apply(null,xs)-x0||1),180/(Math.max.apply(null,ys)-y0||1));
  var M=function(p){return [50+(p[0]-x0)*s,30+(p[1]-y0)*s]},A=M([0,0]),I=M(pi),B=M(pf);
  G.el('chO').innerHTML=G.tabla([['Tangente T',f(T,3)+' m'],['Desarrollo L',f(L,3)+' m'],['Externa E',f(R*(1/Math.cos(a/2)-1),3)+' m'],['Flecha M',f(R*(1-Math.cos(a/2)),3)+' m'],['Cuerda PC a PT',f(2*R*Math.sin(a/2),3)+' m'],['PC',km(pc)],['PT',km(pt)]])+
   lienzo(240,poli([A,I,B],'#9aa3b8',1.5)+poli(pts.map(M),'#c1121f',3)+txt(A[0],A[1]-8,'PC')+txt(I[0],I[1]-8,'PI','middle')+txt(B[0]+6,B[1]+14,'PT'))+
   rej(['Km','Arco (m)','Deflexión','Cuerda desde PC (m)'],b)};
 var cv=function(){var g1=n('cvA'),g2=n('cvB'),L=n('cvL'),K=n('cvK'),Z=n('cvZ'),P=n('cvP');
  if(!(isFinite(g1)&&isFinite(g2)&&L>0&&isFinite(K)&&isFinite(Z)&&P>0&&L/P<=300)){G.el('cvO').innerHTML='<p class="sub">Revise los datos.</p>';return}
  var p0=K-L/2,z0=Z-g1*L/200,y=function(x){return z0+g1*x/100+(g2-g1)*x*x/(200*L)};
  var E=[p0],k=Math.floor(p0/P+1e-9)*P+P;for(;k<p0+L-1e-6;k+=P)E.push(k);E.push(p0+L);
  var info=[['PCV',km(p0)+' · cota '+f(z0,3)],['PTV',km(p0+L)+' · cota '+f(y(L),3)]];
  if(g1!==g2){var xm=-g1*L/(g2-g1);if(xm>0&&xm<L)info.push([g1>g2?'Punto más alto':'Punto más bajo',km(p0+xm)+' · cota '+f(y(xm),3)])}
  var pts=[];for(var i=0;i<=60;i++)pts.push([L*i/60,y(L*i/60)]);
  var zs=pts.map(function(p){return p[1]}).concat([Z]),lo=Math.min.apply(null,zs),hi=Math.max.apply(null,zs);
  var M=function(p){return [40+p[0]/L*520,170-(p[1]-lo)/((hi-lo)||1)*130]},V=M([L/2,Z]);
  G.el('cvO').innerHTML=G.tabla(info)+lienzo(200,poli([M(pts[0]),V,M(pts[60])],'#9aa3b8',1.5)+poli(pts.map(M),'#c1121f',3)+txt(V[0],V[1]+(g1>g2?-8:18),'PIV','middle')+txt(300,192,'Perfil con escala vertical exagerada','middle'))+
   rej(['Km','Cota rasante (m)'],E.map(function(k){return [km(k),f(y(k-p0),3)]}))};
 var pe=function(){var V=n('peV'),R=n('peR'),fr=n('peF'),W=n('peW'),Z=n('peZ');
  if(!(V>0&&R>0&&fr>=0&&W>0&&isFinite(Z))){G.el('peO').innerHTML='<p class="sub">Revise los datos.</p>';return}
  var tot=V*V/(127*R),e=Math.max(0,tot-fr),dz=W/2*e;
  G.el('peO').innerHTML=G.tabla([['V² / (127 R)',f(tot,3)],['Peralte necesario',f(e*100,2)+' %'],['Borde exterior',f(Z+dz,3)+' m'],['Borde interior',f(Z-dz,3)+' m']])+'<p class="sub">Peralte girando en torno al eje. Si el valor supera el máximo normativo, aumente el radio o baje la velocidad. Si resulta 0 %, rige el bombeo del proyecto.</p>'};
 G.vivo(c,function(){ch();cv();pe()});
}
})();
