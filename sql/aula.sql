-- Aula GeoIAN: cuentas y avance de MensuraLab y ObraLab. No toca las tablas de Topoblox.
create table if not exists public.lab_usuarios(
  id uuid primary key default gen_random_uuid(),
  nombre text not null, correo text not null unique, clave_hash text not null,
  asignatura text not null, institucion text not null,
  consentimiento timestamptz not null default now(),
  fallos int not null default 0, bloqueado_hasta timestamptz,
  creado timestamptz not null default now());
create table if not exists public.lab_sesiones(
  token_hash text primary key,
  usuario uuid not null references public.lab_usuarios(id) on delete cascade,
  vence timestamptz not null default now() + interval '30 days');
create table if not exists public.lab_avance(
  usuario uuid not null references public.lab_usuarios(id) on delete cascade,
  laboratorio text not null, item text not null,
  mejor int not null default 0, intentos int not null default 0,
  actualizado timestamptz not null default now(),
  primary key(usuario,laboratorio,item));
alter table public.lab_usuarios enable row level security;
alter table public.lab_sesiones enable row level security;
alter table public.lab_avance enable row level security;
revoke all on public.lab_usuarios, public.lab_sesiones, public.lab_avance from anon, authenticated;

create or replace function public.lab_sesion_nueva(p_id uuid) returns json
language plpgsql security definer set search_path='' as $$
declare t text := encode(extensions.gen_random_bytes(32),'hex'); u public.lab_usuarios;
begin
  delete from public.lab_sesiones where vence < now();
  insert into public.lab_sesiones(token_hash,usuario) values (encode(extensions.digest(t,'sha256'),'hex'), p_id);
  select * into u from public.lab_usuarios where id=p_id;
  return json_build_object('ok',true,'token',t,'nombre',u.nombre,'asignatura',u.asignatura,'institucion',u.institucion);
end $$;

create or replace function public.lab_quien(p_token text) returns uuid
language sql security definer set search_path='' as $$
  select usuario from public.lab_sesiones where token_hash=encode(extensions.digest(p_token,'sha256'),'hex') and vence>now() $$;

create or replace function public.lab_registrar(p_nombre text,p_correo text,p_clave text,p_asignatura text,p_institucion text,p_acepta boolean) returns json
language plpgsql security definer set search_path='' as $$
declare v_id uuid; c text := lower(trim(p_correo));
begin
  if p_acepta is not true then return json_build_object('ok',false,'error','Debe aceptar el aviso de datos.'); end if;
  if length(trim(coalesce(p_nombre,''))) not between 3 and 80 then return json_build_object('ok',false,'error','Escriba su nombre.'); end if;
  if length(c)>120 or c !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then return json_build_object('ok',false,'error','Correo no válido.'); end if;
  if length(coalesce(p_clave,'')) not between 8 and 72 then return json_build_object('ok',false,'error','La clave debe tener entre 8 y 72 caracteres.'); end if;
  if length(trim(coalesce(p_asignatura,''))) not between 2 and 100 then return json_build_object('ok',false,'error','Escriba la asignatura.'); end if;
  if (select count(*) from public.lab_usuarios where creado > now() - interval '1 hour') >= 300 then
    return json_build_object('ok',false,'error','Demasiados registros. Intente más tarde.'); end if;
  insert into public.lab_usuarios(nombre,correo,clave_hash,asignatura,institucion)
  values (trim(p_nombre), c, extensions.crypt(p_clave, extensions.gen_salt('bf',10)), trim(p_asignatura), left(coalesce(p_institucion,''),40))
  on conflict (correo) do nothing returning id into v_id;
  if v_id is null then return json_build_object('ok',false,'error','Ese correo ya tiene cuenta.'); end if;
  return public.lab_sesion_nueva(v_id);
end $$;

create or replace function public.lab_entrar(p_correo text,p_clave text) returns json
language plpgsql security definer set search_path='' as $$
declare u public.lab_usuarios;
begin
  select * into u from public.lab_usuarios where correo=lower(trim(p_correo)) for update;
  if u.id is null then return json_build_object('ok',false,'error','Correo o clave incorrectos.'); end if;
  if u.bloqueado_hasta > now() then return json_build_object('ok',false,'error','Cuenta bloqueada por 15 minutos.'); end if;
  if extensions.crypt(p_clave,u.clave_hash) <> u.clave_hash then
    update public.lab_usuarios set fallos = case when fallos>=4 then 0 else fallos+1 end,
      bloqueado_hasta = case when fallos>=4 then now()+interval '15 minutes' else null end where id=u.id;
    return json_build_object('ok',false,'error','Correo o clave incorrectos.'); end if;
  update public.lab_usuarios set fallos=0, bloqueado_hasta=null where id=u.id;
  return public.lab_sesion_nueva(u.id);
end $$;

create or replace function public.lab_guardar(p_token text,p_lab text,p_item text,p_puntaje int) returns json
language plpgsql security definer set search_path='' as $$
declare v uuid := public.lab_quien(p_token);
begin
  if v is null then return json_build_object('ok',false,'error','Sesión vencida.'); end if;
  if p_lab not in ('mensuralab','obralab') or p_item !~ '^[a-z0-9-]{1,30}$' then return json_build_object('ok',false,'error','Dato no válido.'); end if;
  if (select count(*) from public.lab_avance where usuario=v) >= 200 then return json_build_object('ok',false,'error','Límite alcanzado.'); end if;
  insert into public.lab_avance as a(usuario,laboratorio,item,mejor,intentos)
  values (v,p_lab,p_item,greatest(0,least(100,p_puntaje)),1)
  on conflict (usuario,laboratorio,item) do update set mejor=greatest(a.mejor,excluded.mejor), intentos=a.intentos+1, actualizado=now();
  return json_build_object('ok',true);
end $$;

create or replace function public.lab_mi_avance(p_token text,p_lab text) returns json
language plpgsql security definer set search_path='' as $$
declare v uuid := public.lab_quien(p_token);
begin
  if v is null then return json_build_object('ok',false,'error','Sesión vencida.'); end if;
  return json_build_object('ok',true,'avance',coalesce((select json_object_agg(item,mejor) from public.lab_avance where usuario=v and laboratorio=p_lab),'{}'::json));
end $$;

create or replace function public.lab_asignatura(p_token text,p_asignatura text) returns json
language plpgsql security definer set search_path='' as $$
declare v uuid := public.lab_quien(p_token);
begin
  if v is null or length(trim(coalesce(p_asignatura,''))) not between 2 and 100 then return json_build_object('ok',false,'error','No se pudo cambiar.'); end if;
  update public.lab_usuarios set asignatura=trim(p_asignatura) where id=v;
  return json_build_object('ok',true);
end $$;

create or replace function public.lab_borrar_cuenta(p_token text) returns json
language plpgsql security definer set search_path='' as $$
declare v uuid := public.lab_quien(p_token);
begin
  if v is null then return json_build_object('ok',false,'error','Sesión vencida.'); end if;
  delete from public.lab_usuarios where id=v;
  return json_build_object('ok',true);
end $$;

revoke execute on function public.lab_sesion_nueva(uuid), public.lab_quien(text) from public, anon, authenticated;
revoke execute on function public.lab_registrar(text,text,text,text,text,boolean), public.lab_entrar(text,text), public.lab_guardar(text,text,text,int), public.lab_mi_avance(text,text), public.lab_asignatura(text,text), public.lab_borrar_cuenta(text) from public;
grant execute on function public.lab_registrar(text,text,text,text,text,boolean), public.lab_entrar(text,text), public.lab_guardar(text,text,text,int), public.lab_mi_avance(text,text), public.lab_asignatura(text,text), public.lab_borrar_cuenta(text) to anon;

-- Certificados (27-12-2026)
create table if not exists public.lab_certificados(
  codigo text primary key,
  usuario uuid not null references public.lab_usuarios(id) on delete cascade,
  laboratorio text not null, nombre text not null, asignatura text not null, institucion text not null,
  detalle jsonb not null, emitido timestamptz not null default now(),
  unique(usuario,laboratorio));
alter table public.lab_certificados enable row level security;
revoke all on public.lab_certificados from anon, authenticated;

create or replace function public.lab_certificar(p_token text,p_lab text) returns json
language plpgsql security definer set search_path='' as $$
declare v uuid := public.lab_quien(p_token); req text[]; det jsonb; n int; u public.lab_usuarios; c public.lab_certificados;
begin
  if v is null then return json_build_object('ok',false,'error','Sesión vencida.'); end if;
  req := case p_lab
    when 'mensuralab' then array['errores','escala','nivelacion','distancias','poligonal','dron','curvas','muro']
    when 'obralab' then array['nivelacion','escuadra','cubicacion','humedad','granulometria','atterberg','enfierradura','programacion','muro','curvas','dron'] end;
  if req is null then return json_build_object('ok',false,'error','Dato no válido.'); end if;
  select jsonb_object_agg(item,mejor), count(*) into det, n from public.lab_avance where usuario=v and laboratorio=p_lab and item=any(req) and mejor>=80;
  if n < array_length(req,1) then return json_build_object('ok',false,'error','Aún faltan evaluaciones por aprobar.'); end if;
  select * into u from public.lab_usuarios where id=v;
  insert into public.lab_certificados as x(codigo,usuario,laboratorio,nombre,asignatura,institucion,detalle)
  values (upper(encode(extensions.gen_random_bytes(6),'hex')),v,p_lab,u.nombre,u.asignatura,u.institucion,det)
  on conflict (usuario,laboratorio) do update set asignatura=excluded.asignatura, detalle=excluded.detalle
  returning * into c;
  return json_build_object('ok',true,'codigo',c.codigo,'nombre',c.nombre,'asignatura',c.asignatura,'institucion',c.institucion,'detalle',c.detalle,'emitido',c.emitido);
end $$;

create or replace function public.lab_verificar(p_codigo text) returns json
language plpgsql security definer set search_path='' as $$
declare c public.lab_certificados;
begin
  select * into c from public.lab_certificados where codigo=upper(regexp_replace(coalesce(p_codigo,''),'[^0-9A-Fa-f]','','g'));
  if c.codigo is null then return json_build_object('ok',false,'error','No existe un certificado con ese código.'); end if;
  return json_build_object('ok',true,'codigo',c.codigo,'nombre',c.nombre,'asignatura',c.asignatura,'institucion',c.institucion,'laboratorio',c.laboratorio,'detalle',c.detalle,'emitido',c.emitido);
end $$;
revoke execute on function public.lab_certificar(text,text), public.lab_verificar(text) from public;
grant execute on function public.lab_certificar(text,text), public.lab_verificar(text) to anon;

-- Corrección en el servidor (27-12-2026). Los datos de contacto se cargan aparte en lab_contacto y no van al repositorio.
alter table public.lab_avance add column if not exists servidor boolean not null default false;
create table if not exists public.lab_intentos(
  id uuid primary key default gen_random_uuid(),
  usuario uuid not null references public.lab_usuarios(id) on delete cascade,
  laboratorio text not null, item text not null, preguntas jsonb not null,
  respondido boolean not null default false, creado timestamptz not null default now());
create table if not exists public.lab_contacto(clave text primary key, valor text not null);
alter table public.lab_intentos enable row level security;
alter table public.lab_contacto enable row level security;
revoke all on public.lab_intentos, public.lab_contacto from anon, authenticated;

create or replace function public.lab_r(a numeric,b numeric,d int default 0) returns numeric
language sql volatile set search_path='' as $$ select round(a+random()::numeric*(b-a),d) $$;
create or replace function public.lab_f(x numeric,d int default 0) returns text
language sql immutable set search_path='' as $$ select replace(round(x,d)::text,'.',',') $$;
create or replace function public.lab_p(q text,a numeric,u text,d int,tol numeric,como text) returns jsonb
language sql immutable set search_path='' as $$ select jsonb_build_object('q',q,'a',round(a,8),'u',u,'d',d,'tol',tol,'como',como) $$;

-- Banco de preguntas: cada llamada genera datos nuevos.
create or replace function public.lab_pregunta(item text,v int) returns jsonb
language plpgsql volatile set search_path='' as $$
declare a numeric; b numeric; c numeric; d numeric; e numeric; m numeric; s numeric; o numeric[]; k int;
  pi_ numeric := pi()::numeric;
begin
  case item
  when 'escala' then
    if v%2=0 then a:=public.lab_r(12,180); e:=(array[100,250,500,1000,5000])[1+floor(random()*5)::int];
      return public.lab_p(format('En un plano a escala 1:%s una línea mide %s mm. ¿Cuántos metros mide en terreno?',e,a),a*e/1000,'m',2,0.01,format('D = %s mm × %s / 1000',a,e));
    end if;
    a:=public.lab_r(12,90,1); b:=public.lab_r(10,60)*10;
    return public.lab_p(format('Un terreno sube %s m en %s m horizontales. ¿Cuál es la pendiente en porcentaje?',public.lab_f(a,1),b),a/b*100,'%',2,0.02,'p = desnivel / distancia horizontal × 100');
  when 'errores' then
    case v%3
    when 0 then b:=public.lab_r(50,200); for k in 1..5 loop o[k]:=public.lab_r(b,b+0.03,3); end loop;
      select avg(x) into m from unnest(o) x;
      return public.lab_p(format('Cinco medidas de una distancia (m): %s. ¿Cuál es el valor más probable?',(select string_agg(public.lab_f(x,3),' · ') from unnest(o) x)),m,'m',3,0.001,'Promedio aritmético');
    when 1 then b:=public.lab_r(20,80); for k in 1..4 loop o[k]:=b+public.lab_r(0,12)/1000; end loop;
      select stddev_samp(x) into s from unnest(o) x;
      return public.lab_p(format('Medidas (m): %s. Calcule la desviación estándar de la muestra, en milímetros.',(select string_agg(public.lab_f(x,3),' · ') from unnest(o) x)),s*1000,'mm',1,0.2,'s = √(Σv² / (n − 1))');
    else a:=public.lab_r(3,9); b:=(array[4,9,16,25])[1+floor(random()*4)::int];
      return public.lab_p(format('La desviación estándar de una observación es %s mm. ¿Cuál es la del promedio de %s observaciones?',a,b),a/sqrt(b),'mm',2,0.05,'s del promedio = s / √n');
    end case;
  when 'nivelacion' then
    if v%2=0 then c:=public.lab_r(100,600,3); a:=public.lab_r(0.6,2.8,3); b:=public.lab_r(0.4,3.2,3);
      return public.lab_p(format('Cota del punto A: %s m. Lectura atrás %s m, lectura adelante %s m. ¿Cota de B?',public.lab_f(c,3),public.lab_f(a,3),public.lab_f(b,3)),c+a-b,'m',3,0.001,'Cota B = Cota A + atrás − adelante');
    end if;
    c:=public.lab_r(10,90,3); a:=public.lab_r(1,2,3); b:=c+public.lab_r(-0.5,0.5,3);
    return public.lab_p(format('Cota de referencia %s m y lectura atrás %s m. ¿Qué lectura debe dar la mira para dejar un punto en la cota %s m?',public.lab_f(c,3),public.lab_f(a,3),public.lab_f(b,3)),c+a-b,'m',3,0.001,'Lectura = altura instrumental − cota de proyecto');
  when 'distancias' then
    if v%2=0 then a:=public.lab_r(30,400,3); b:=public.lab_r(70,110,2);
      return public.lab_p(format('Distancia inclinada %s m y ángulo cenital %s° (decimales). ¿Distancia horizontal?',public.lab_f(a,3),public.lab_f(b,2)),a*sin(radians(b))::numeric,'m',3,0.005,'Dh = Di · sen z');
    end if;
    a:=public.lab_r(20,300); b:=public.lab_r(20,300);
    return public.lab_p(format('De A a B: ΔE = %s m y ΔN = %s m. ¿Azimut de A a B en grados decimales?',a,b),atan2d(a::float8,b::float8)::numeric,'°',3,0.01,'Az = arctan(ΔE / ΔN), en el primer cuadrante');
  when 'poligonal' then
    a:=public.lab_r(4,7); e:=public.lab_r(-60,60); m:=(a-2)*180*3600+e;
    return public.lab_p(format('Poligonal de %s vértices: los ángulos interiores suman %s° %s'' %s". ¿Error de cierre angular en segundos (con signo)?',a,floor(m/3600),floor(mod(m,3600)/60),mod(m,60)),e,'"',0,0.5,'Error = suma medida − (n − 2) · 180°');
  when 'dron' then
    if v%2=0 then a:=public.lab_r(60,120);
      return public.lab_p(format('Sensor de 13,2 mm de ancho, focal 8,8 mm, imagen de 5.472 px y altura de vuelo %s m. ¿GSD en cm/px?',a),a*13.2/(8.8*5472)*100,'cm/px',2,0.02,'GSD = H · ancho sensor / (focal · píxeles)');
    end if;
    a:=public.lab_r(80,220); b:=(array[60,70,75,80])[1+floor(random()*4)::int];
    return public.lab_p(format('La huella transversal de una foto es %s m y el traslape lateral %s %%. ¿Separación entre líneas de vuelo?',a,b),a*(1-b/100),'m',1,0.1,'Separación = huella · (1 − traslape)');
  when 'curvas' then
    a:=public.lab_r(8,50)*10; b:=public.lab_r(20,70);
    case v%3
    when 0 then return public.lab_p(format('Curva circular de radio %s m y deflexión %s°. ¿Tangente?',a,b),a*tan(radians(b/2))::numeric,'m',3,0.005,'T = R · tan(Δ / 2)');
    when 1 then return public.lab_p(format('Curva de radio %s m y deflexión %s°. ¿Desarrollo de la curva?',a,b),pi_*a*b/180,'m',3,0.005,'L = π · R · Δ / 180');
    else c:=public.lab_r(2,7,1); d:=(array[3,3.5,4])[1+floor(random()*3)::int];
      return public.lab_p(format('Calzada con peralte %s %% y %s m desde el eje al borde. ¿Desnivel del borde respecto del eje, en cm?',public.lab_f(c,1),public.lab_f(d,1)),c*d,'cm',1,0.1,'Δh = peralte · distancia al eje');
    end case;
  when 'muro' then
    if v%2=0 then a:=public.lab_r(2,4.5,2); b:=public.lab_r(5,40);
      return public.lab_p(format('En un muro de %s m de alto, el coronamiento está %s mm fuera de la vertical. ¿Desplome en mm por metro?',public.lab_f(a,2),b),b/a,'mm/m',2,0.05,'Desplome = desplazamiento / altura');
    end if;
    a:=public.lab_r(100,300,3); b:=a+public.lab_r(-30,30)/1000;
    return public.lab_p(format('Cota de proyecto %s m y cota medida %s m. ¿Diferencia (medida − proyecto) en mm?',public.lab_f(a,3),public.lab_f(b,3)),(b-a)*1000,'mm',0,0.5,'Diferencia = cota medida − cota de proyecto');
  when 'escuadra' then
    a:=public.lab_r(2,8,1); b:=public.lab_r(2,8,1);
    return public.lab_p(format('Para trazar una esquina a 90° con lados de %s m y %s m, ¿cuánto debe medir la diagonal?',public.lab_f(a,1),public.lab_f(b,1)),sqrt(a*a+b*b),'m',3,0.002,'d = √(a² + b²)');
  when 'cubicacion' then
    if v%2=0 then a:=public.lab_r(1,2,2); b:=public.lab_r(1,2,2); c:=public.lab_r(0.3,0.8,2); d:=public.lab_r(4,14);
      return public.lab_p(format('%s zapatas de %s × %s × %s m. ¿Volumen neto de hormigón?',d,public.lab_f(a,2),public.lab_f(b,2),public.lab_f(c,2)),a*b*c*d,'m³',2,0.02,'V = largo · ancho · alto · cantidad');
    end if;
    a:=public.lab_r(5,40,1); b:=public.lab_r(3,8);
    return public.lab_p(format('Volumen neto %s m³ y pérdida de %s %%. ¿Cuánto hormigón se pide?',public.lab_f(a,1),b),a*(1+b/100),'m³',2,0.02,'V pedido = V neto · (1 + pérdida)');
  when 'enfierradura' then
    a:=(array[8,10,12,16,22])[1+floor(random()*5)::int]; b:=public.lab_r(4,12,1); c:=public.lab_r(10,80);
    return public.lab_p(format('%s barras de %s mm de diámetro y %s m de largo. ¿Peso total con acero de 7.850 kg/m³?',c,a,public.lab_f(b,1)),pi_*(a/1000)*(a/1000)/4*7850*b*c,'kg',1,1,'Peso = π·d²/4 · 7.850 · largo · cantidad');
  when 'programacion' then
    a:=public.lab_r(2,8); b:=public.lab_r(3,12); c:=public.lab_r(3,12); d:=public.lab_r(2,8);
    return public.lab_p(format('Actividad A (%s días); luego B (%s días) y C (%s días) en paralelo; D (%s días) comienza cuando terminan B y C. ¿Duración total?',a,b,c,d),a+greatest(b,c)+d,'días',0,0,'Ruta crítica: A + la mayor entre B y C + D');
  when 'humedad' then
    case v%3
    when 0 then a:=public.lab_r(20,60,1); b:=public.lab_r(120,400,1); c:=public.lab_r(5,30,1); d:=round(b*(1+c/100),1);
      return public.lab_p(format('Tara %s g; tara más suelo húmedo %s g; tara más suelo seco %s g. ¿Humedad?',public.lab_f(a,1),public.lab_f(a+d,1),public.lab_f(a+b,1)),(d-b)/b*100,'%',1,0.15,'w = (Mh − Ms) / Ms · 100, sin la tara');
    when 1 then a:=public.lab_r(1.7,2.2,3); b:=public.lab_r(6,18,1);
      return public.lab_p(format('Densidad húmeda %s g/cm³ y humedad %s %%. ¿Densidad seca?',public.lab_f(a,3),public.lab_f(b,1)),a/(1+b/100),'g/cm³',3,0.003,'ρd = ρh / (1 + w)');
    else a:=public.lab_r(1.85,2.15,3); b:=public.lab_r(90,101,1); c:=round(a*b/100,3);
      return public.lab_p(format('D.M.C.S. %s g/cm³ y densidad seca en terreno %s g/cm³. ¿Grado de compactación?',public.lab_f(a,3),public.lab_f(c,3)),c/a*100,'%',1,0.15,'GC = ρd terreno / D.M.C.S. · 100');
    end case;
  when 'granulometria' then
    case v%3
    when 0 then a:=public.lab_r(500,1500); b:=public.lab_r(50,400);
      return public.lab_p(format('Muestra seca de %s g; material retenido acumulado hasta el tamiz N° 4: %s g. ¿Porcentaje que pasa?',a,b),(a-b)/a*100,'%',1,0.15,'% que pasa = (total − retenido acumulado) / total · 100');
    when 1 then a:=public.lab_r(0.08,0.3,2); b:=round(a*public.lab_r(2,4,1),2); c:=round(b*public.lab_r(2,5,1),2);
      return public.lab_p(format('D10 = %s mm, D30 = %s mm, D60 = %s mm. ¿Coeficiente de uniformidad Cu?',public.lab_f(a,2),public.lab_f(b,2),public.lab_f(c,2)),c/a,'',2,0.05,'Cu = D60 / D10');
    else a:=public.lab_r(0.1,0.3,2); b:=round(a*public.lab_r(2,4,1),2); c:=round(b*public.lab_r(2,5,1),2);
      return public.lab_p(format('D10 = %s mm, D30 = %s mm, D60 = %s mm. ¿Coeficiente de curvatura Cc?',public.lab_f(a,2),public.lab_f(b,2),public.lab_f(c,2)),b*b/(a*c),'',2,0.05,'Cc = D30² / (D10 · D60)');
    end case;
  when 'atterberg' then
    if v%2=0 then a:=public.lab_r(25,65); b:=public.lab_r(12,24);
      return public.lab_p(format('Límite líquido %s y límite plástico %s. ¿Índice de plasticidad?',a,b),a-b,'',0,0,'IP = LL − LP');
    end if;
    a:=public.lab_r(25,70);
    return public.lab_p(format('Para LL = %s, ¿qué IP marca la línea A de la carta de plasticidad?',a),0.73*(a-20),'',1,0.15,'Línea A: IP = 0,73 (LL − 20)');
  end case;
end $$;

create or replace function public.lab_items(p_lab text) returns text[]
language sql immutable set search_path='' as $$ select case p_lab
  when 'mensuralab' then array['errores','escala','nivelacion','distancias','poligonal','dron','curvas','muro']
  when 'obralab' then array['nivelacion','escuadra','cubicacion','humedad','granulometria','atterberg','enfierradura','programacion','muro','curvas','dron'] end $$;

create or replace function public.lab_iniciar(p_token text,p_lab text,p_item text) returns json
language plpgsql security definer set search_path='' as $$
declare v uuid := public.lab_quien(p_token); q jsonb := '[]'; i int; base int := floor(random()*6)::int; nuevo uuid;
begin
  if v is null then return json_build_object('ok',false,'error','Su sesión venció. Ingrese nuevamente.'); end if;
  if public.lab_items(p_lab) is null or p_item is null or not (p_item = any(public.lab_items(p_lab))) then return json_build_object('ok',false,'error','Dato no válido.'); end if;
  delete from public.lab_intentos where usuario=v and creado < now() - interval '1 day';
  if (select count(*) from public.lab_intentos where usuario=v) >= 300 then return json_build_object('ok',false,'error','Demasiados intentos por hoy.'); end if;
  for i in 0..4 loop q := q || jsonb_build_array(public.lab_pregunta(p_item, base+i)); end loop;
  insert into public.lab_intentos(usuario,laboratorio,item,preguntas) values (v,p_lab,p_item,q) returning id into nuevo;
  return json_build_object('ok',true,'intento',nuevo,'preguntas',(select json_agg(json_build_object('q',e.x->>'q','u',e.x->>'u') order by e.n) from jsonb_array_elements(q) with ordinality e(x,n)));
end $$;

create or replace function public.lab_responder(p_token text,p_intento uuid,p_respuestas text[]) returns json
language plpgsql security definer set search_path='' as $$
declare v uuid := public.lab_quien(p_token); it public.lab_intentos; e record; t text; bien boolean; n int := 0; det jsonb := '[]'; p int;
begin
  if v is null then return json_build_object('ok',false,'error','Sesión vencida.'); end if;
  update public.lab_intentos set respondido=true where id=p_intento and usuario=v and not respondido and creado > now() - interval '2 hours' returning * into it;
  if it.id is null then return json_build_object('ok',false,'error','Este intento ya fue revisado o venció. Haga uno nuevo.'); end if;
  for e in select x, ord from jsonb_array_elements(it.preguntas) with ordinality as z(x,ord) loop
    t := replace(replace(btrim(coalesce(p_respuestas[e.ord],'')),'−','-'),',','.');
    bien := false;
    if t ~ '^[+-]?([0-9]{1,12}(\.[0-9]{0,30})?|\.[0-9]{1,30})$' then bien := abs(t::numeric - (e.x->>'a')::numeric) <= (e.x->>'tol')::numeric + 0.000000001; end if;
    if bien then n := n+1; end if;
    det := det || jsonb_build_array(jsonb_build_object('ok',bien,'a',(e.x->>'a')::numeric,'d',(e.x->>'d')::int,'u',e.x->>'u','como',e.x->>'como'));
  end loop;
  p := n*20;
  insert into public.lab_avance as a(usuario,laboratorio,item,mejor,intentos,servidor) values (v,it.laboratorio,it.item,p,1,true)
  on conflict (usuario,laboratorio,item) do update set mejor=case when a.servidor then greatest(a.mejor,excluded.mejor) else excluded.mejor end, intentos=a.intentos+1, servidor=true, actualizado=now();
  return json_build_object('ok',true,'correctas',n,'puntaje',p,'detalle',det);
end $$;

create or replace function public.lab_mi_avance(p_token text,p_lab text) returns json
language plpgsql security definer set search_path='' as $$
declare v uuid := public.lab_quien(p_token);
begin
  if v is null then return json_build_object('ok',false,'error','Sesión vencida.'); end if;
  return json_build_object('ok',true,'avance',coalesce((select json_object_agg(item,mejor) from public.lab_avance where usuario=v and laboratorio=p_lab and servidor),'{}'::json));
end $$;

create or replace function public.lab_certificar(p_token text,p_lab text) returns json
language plpgsql security definer set search_path='' as $$
declare v uuid := public.lab_quien(p_token); req text[] := public.lab_items(p_lab); det jsonb; n int; u public.lab_usuarios; c public.lab_certificados;
begin
  if v is null then return json_build_object('ok',false,'error','Sesión vencida.'); end if;
  if req is null then return json_build_object('ok',false,'error','Dato no válido.'); end if;
  select jsonb_object_agg(item,mejor), count(*) into det, n from public.lab_avance where usuario=v and laboratorio=p_lab and item=any(req) and servidor and mejor>=80;
  if n < array_length(req,1) then return json_build_object('ok',false,'error','Aún faltan evaluaciones por aprobar.'); end if;
  select * into u from public.lab_usuarios where id=v;
  insert into public.lab_certificados as x(codigo,usuario,laboratorio,nombre,asignatura,institucion,detalle)
  values (upper(encode(extensions.gen_random_bytes(6),'hex')),v,p_lab,u.nombre,u.asignatura,u.institucion,det)
  on conflict (usuario,laboratorio) do update set asignatura=excluded.asignatura, detalle=excluded.detalle
  returning * into c;
  return json_build_object('ok',true,'codigo',c.codigo,'nombre',c.nombre,'correo',u.correo,'asignatura',c.asignatura,'detalle',c.detalle,'emitido',c.emitido,
    'contacto',(select json_object_agg(clave,valor) from public.lab_contacto));
end $$;

revoke execute on function public.lab_guardar(text,text,text,int) from public, anon, authenticated;
revoke execute on function public.lab_r(numeric,numeric,int), public.lab_f(numeric,int), public.lab_p(text,numeric,text,int,numeric,text), public.lab_pregunta(text,int), public.lab_items(text) from public, anon, authenticated;
revoke execute on function public.lab_iniciar(text,text,text), public.lab_responder(text,uuid,text[]) from public;
grant execute on function public.lab_iniciar(text,text,text), public.lab_responder(text,uuid,text[]) to anon;
