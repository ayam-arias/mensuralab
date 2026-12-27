/* Módulo de fotogrametría con dron. Se alimenta del curso de Aerocursos CG del mismo autor. */
(function(){
'use strict';
var G=window.GX,c=G.el('gx-dron');if(!c)return;
var f=G.f,n=G.n;
c.innerHTML=
G.tarjeta('Plan de vuelo fotogramétrico','Vuelo nadiral sobre terreno plano. Valores de ejemplo: reemplácelos por los de su cámara.',
 '<div class="gx-g">'+G.campo('dSw','Ancho del sensor (mm)','13,2')+G.campo('dF','Distancia focal (mm)','8,8')+
 G.campo('dW','Imagen: ancho (px)','5472')+G.campo('dH','Imagen: alto (px)','3648')+
 G.campo('dA','Altura sobre el terreno (m)','100')+G.campo('dV','Velocidad (m/s)','5')+
 G.campo('dPf','Traslape longitudinal (%)','80')+G.campo('dPl','Traslape lateral (%)','70')+
 G.campo('dL','Largo del área (m)','400')+G.campo('dAn','Ancho del área (m)','250')+'</div><div id="dOut"></div>')+
G.tarjeta('Control de calidad con puntos de chequeo','Una fila por punto: diferencia Este, Norte y Altura en metros (modelo menos terreno), separadas por espacio.',
 '<textarea id="dChk" rows="6">0,021 -0,014 0,035\n-0,018 0,022 -0,041\n0,012 0,009 0,028\n-0,025 -0,017 0,019</textarea><div id="dRmse"></div>')+
'<div class="card"><h2>Curso completo</h2><p class="sub">Teoría, simulador de vuelo en 3D y procesamiento: curso de fotogrametría aérea con drones hecho por el autor para Aerocursos CG.</p><a class="btn" href="https://ayam-arias.github.io/fotogrametria-aerocursos/" target="_blank" rel="noopener">Abrir el curso ↗</a></div>';
function plan(){
 var sw=n('dSw'),F=n('dF'),W=n('dW'),H=n('dH'),A=n('dA'),v=n('dV'),pf=n('dPf')/100,pl=n('dPl')/100,L=n('dL'),An=n('dAn');
 if(!(sw>0&&F>0&&W>0&&H>0&&A>0&&v>0&&L>0&&An>0&&pf>=0&&pf<1&&pl>=0&&pl<1)){G.el('dOut').innerHTML='<p class="sub">Revise los datos: deben ser positivos y los traslapes menores que 100 %.</p>';return}
 var gsd=A*sw/(F*W),hw=gsd*W,hh=gsd*H,B=hh*(1-pf),S=hw*(1-pl);
 var lin=Math.ceil(An/S-1e-9)+1,fot=Math.ceil(L/B-1e-9)+1,t=(lin*L+(lin-1)*S)/v;
 G.el('dOut').innerHTML=G.tabla([['GSD',f(gsd*100,2)+' cm/px'],['Huella en terreno',f(hw,1)+' × '+f(hh,1)+' m'],['Base entre fotos',f(B,1)+' m'],['Separación entre líneas',f(S,1)+' m'],['Líneas de vuelo',lin],['Fotos (aprox.)',f(lin*fot,0)],['Intervalo de disparo',f(B/v,1)+' s'],['Tiempo en líneas (sin despegue ni giros)',f(t/60,1)+' min']]);
}
function rmse(){
 var P=G.el('dChk').value.trim().split(/\n+/).map(function(s){return s.trim().split(/[\s;]+/).map(function(x){return parseFloat(x.replace(',','.'))})}).filter(function(r){return r.length===3&&r.every(isFinite)});
 if(!P.length){G.el('dRmse').innerHTML='<p class="sub">Ingrese al menos un punto con tres valores.</p>';return}
 var s=[0,0,0];P.forEach(function(r){for(var i=0;i<3;i++)s[i]+=r[i]*r[i]});
 var r=s.map(function(x){return Math.sqrt(x/P.length)});
 G.el('dRmse').innerHTML=G.tabla([['Puntos',P.length],['RMSE Este',f(r[0],3)+' m'],['RMSE Norte',f(r[1],3)+' m'],['RMSE horizontal',f(Math.hypot(r[0],r[1]),3)+' m'],['RMSE vertical',f(r[2],3)+' m']]);
}
['dSw','dF','dW','dH','dA','dV','dPf','dPl','dL','dAn'].forEach(function(i){G.el(i).addEventListener('input',plan)});
G.el('dChk').addEventListener('input',rmse);plan();rmse();
})();
