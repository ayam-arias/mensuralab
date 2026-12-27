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
