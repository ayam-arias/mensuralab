/* Módulos de construcción de ObraLab: cubicación, enfierradura, trazado y programación. */
(function(){
'use strict';
var G=window.GX,f=G.f,n=G.n;
var c=G.el('gx-cub');
if(c){
 c.innerHTML=G.tarjeta('Cubicación de hormigón','Volumen geométrico del elemento, más la pérdida que usted defina.',
  '<label for="kxT">Elemento</label><select id="kxT"><option value="p">Prisma: zapata, losa, muro, viga</option><option value="c">Pilar o pilote circular</option></select><div class="gx-g">'+
  G.campo('kxA','Largo o diámetro (m)','1,20')+G.campo('kxB','Ancho (m, solo prisma)','1,20')+G.campo('kxH','Alto o espesor (m)','0,40')+G.campo('kxN','Cantidad','8')+G.campo('kxP','Pérdida (%)','5')+'</div><div id="cOut"></div>')+
 G.tarjeta('Volumen desde una grilla de cotas (dron, GNSS o nivel)','Escriba las cotas del terreno al centro de cada celda, una fila por línea. Sirve para el modelo de un vuelo con dron.',
  '<div class="gx-g">'+G.campo('vC','Cota de proyecto (m)','100,00')+G.campo('vA','Área de cada celda (m²)','25')+'</div><textarea id="vZ" rows="4">100,40 100,55 100,20\n100,10 99,90 99,70\n99,80 99,65 99,50</textarea><div id="vOut"></div>');
 G.vivo(c,function(){
  var a=n('kxA'),b=n('kxB'),h=n('kxH'),q=n('kxN'),p=n('kxP');
  var u=G.el('kxT').value==='c'?Math.PI*a*a/4*h:a*b*h;
  G.el('cOut').innerHTML=(u>0&&q>0&&p>=0)?G.tabla([['Volumen por elemento',f(u,3)+' m³'],['Volumen neto total',f(u*q,3)+' m³'],['Con pérdida',f(u*q*(1+p/100),2)+' m³']]):'<p class="sub">Ingrese valores positivos.</p>';
  var z0=n('vC'),A=n('vA'),cor=0,rel=0,k=0;
  G.el('vZ').value.trim().split(/\s+/).forEach(function(s){var z=parseFloat(s.replace(',','.'));if(isFinite(z)){k++;var d=z-z0;if(d>0)cor+=d*A;else rel+=-d*A}});
  G.el('vOut').innerHTML=(k&&A>0&&isFinite(z0))?G.tabla([['Celdas',k],['Corte',f(cor,1)+' m³'],['Relleno',f(rel,1)+' m³'],['Balance (corte − relleno)',f(cor-rel,1)+' m³']])+'<p class="sub">Volúmenes geométricos, sin esponjamiento ni compactación.</p>':'<p class="sub">Revise las cotas y el área.</p>';
 });
}
c=G.el('gx-fie');
if(c){
 c.innerHTML=G.tarjeta('Peso de la enfierradura','Peso teórico con acero de 7.850 kg/m³. No incluye despuntes ni traslapos: súmelos al largo.',
  '<div class="gx-g">'+G.campo('fD','Diámetro de la barra (mm)','12')+G.campo('fL','Largo de cada barra (m)','6')+G.campo('fN','Cantidad de barras','40')+'</div><div id="fOut"></div>');
 G.vivo(c,function(){var d=n('fD'),l=n('fL'),q=n('fN'),kg=Math.PI*Math.pow(d/1000,2)/4*7850;
  G.el('fOut').innerHTML=(d>0&&l>0&&q>0)?G.tabla([['Peso por metro',f(kg,3)+' kg/m'],['Largo total',f(l*q,2)+' m'],['Peso total',f(kg*l*q,1)+' kg']]):'<p class="sub">Ingrese valores positivos.</p>'});
}
c=G.el('gx-tra');
if(c){
 c.innerHTML=G.tarjeta('Trazado y control de escuadra','Método 3-4-5: mida dos lados desde la esquina y la diagonal que los une.',
  '<div class="gx-g">'+G.campo('tA','Lado A (m)','3')+G.campo('tB','Lado B (m)','4')+G.campo('tD','Diagonal medida (m)','5,02')+'</div><div id="tOut"></div>');
 G.vivo(c,function(){var a=n('tA'),b=n('tB'),d=n('tD');
  if(!(a>0&&b>0&&d>0&&d<a+b&&d>Math.abs(a-b))){G.el('tOut').innerHTML='<p class="sub">Esas medidas no forman un triángulo.</p>';return}
  var t=Math.hypot(a,b),ang=Math.acos((a*a+b*b-d*d)/(2*a*b))*180/Math.PI,dif=(d-t)*1000;
  G.el('tOut').innerHTML=G.tabla([['Diagonal teórica',f(t,3)+' m'],['Diferencia',f(dif,0)+' mm'],['Ángulo de la esquina',f(ang,2)+'°'],['Qué hacer',Math.abs(dif)<0.5?'A escuadra':dif>0?'Cerrar el ángulo (diagonal larga)':'Abrir el ángulo (diagonal corta)']])+'<p class="sub">La tolerancia admisible la fijan las especificaciones de cada obra.</p>'});
}
c=G.el('gx-pro');
if(c){
 c.innerHTML=G.tarjeta('Programación de obra: ruta crítica','Una actividad por línea: nombre; duración en días; predecesoras separadas por coma. Las predecesoras van antes en la lista.',
  '<textarea id="pT" rows="7">Trazado; 2;\nExcavación; 4; Trazado\nEnfierradura; 3; Trazado\nHormigonado; 2; Excavación, Enfierradura\nMoldaje sobrecimiento; 3; Hormigonado\nInstalaciones; 4; Excavación</textarea><div id="pOut"></div>');
 G.vivo(c,function(){
  var T=[],M={},err='';
  G.el('pT').value.split(/\n/).forEach(function(s){if(!s.trim()||err)return;var p=s.split(';'),nom=(p[0]||'').trim(),d=parseFloat(String(p[1]).replace(',','.'));
   var pre=(p[2]||'').split(',').map(function(x){return x.trim()}).filter(Boolean);
   if(!nom||!(d>=0)||M[nom]){err='Revise la línea: '+s;return}
   for(var i=0;i<pre.length;i++)if(!M[pre[i]]){err='"'+pre[i]+'" debe aparecer antes que "'+nom+'".';return}
   var t={n:nom,d:d,p:pre,s:[]};t.es=Math.max.apply(null,[0].concat(pre.map(function(x){return M[x].ef})));t.ef=t.es+d;
   pre.forEach(function(x){M[x].s.push(t)});M[nom]=t;T.push(t)});
  var o=G.el('pOut');if(err||!T.length){o.textContent=err||'Ingrese actividades.';return}
  var fin=Math.max.apply(null,T.map(function(t){return t.ef}));
  for(var i=T.length-1;i>=0;i--){var t=T[i];t.lf=t.s.length?Math.min.apply(null,t.s.map(function(x){return x.ls})):fin;t.ls=t.lf-t.d}
  var esc=function(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')};
  o.innerHTML='<p><b>Plazo total: '+f(fin,0)+' días</b> · las actividades en color son críticas (holgura cero).</p>'+T.map(function(t){var h=t.ls-t.es,cr=Math.abs(h)<1e-9;
   return '<div class="gx-gantt"><span>'+esc(t.n)+'<small>holgura '+f(h,0)+' d</small></span><i><b class="'+(cr?'cr':'')+'" style="margin-left:'+(100*t.es/(fin||1))+'%;width:'+(100*t.d/(fin||1))+'%"></b></i></div>'}).join('');
 });
}
})();
