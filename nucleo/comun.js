/* Núcleo compartido por MensuraLab y ObraLab. Todo cambio aquí llega a las seis versiones. */
(function(){
'use strict';
var G=window.GX={};
G.el=function(id){return document.getElementById(id)};
G.n=function(id){var v=parseFloat(String(G.el(id).value).trim().replace(',','.'));return isNaN(v)?NaN:v};
G.f=function(x,d){return isFinite(x)?x.toLocaleString('es-CL',{minimumFractionDigits:d,maximumFractionDigits:d}):'—'};
G.campo=function(id,rotulo,val){return '<div><label for="'+id+'">'+rotulo+'</label><input type="text" inputmode="decimal" id="'+id+'" value="'+val+'"></div>'};
G.tabla=function(filas){return '<table class="gx-t">'+filas.map(function(r){return '<tr><td>'+r[0]+'</td><td><b>'+r[1]+'</b></td></tr>'}).join('')+'</table>'};
G.tarjeta=function(titulo,sub,cuerpo){return '<div class="card"><h2>'+titulo+'</h2><p class="sub">'+sub+'</p>'+cuerpo+'</div>'};
G.vivo=function(caja,fn){caja.addEventListener('input',fn);fn()};
})();
