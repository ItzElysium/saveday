-- =====================================================================
-- SaveDay v2 · Esquema de base de datos (Supabase / PostgreSQL)
-- Ejecutar en: Supabase → SQL Editor → New query → pegar y Run.
-- Modelo de negocio: el cliente compra un PLAN (cantidad de contactos);
-- cada contacto desbloqueado muestra el WhatsApp y correo de una persona.
-- El pago del servicio se arregla directamente entre ambos (fuera de la app).
-- =====================================================================

create extension if not exists pgcrypto;

do $$ begin
  create type user_role    as enum ('cliente','proveedor','admin');
  create type verif_kind   as enum ('dni','selfie','cul','colegiatura');
  create type verif_status as enum ('pendiente','aprobado','rechazado');
  create type pay_status   as enum ('pendiente','pagado','rechazado','reembolsado');
  create type pay_method   as enum ('yape','plin','tarjeta');
exception when duplicate_object then null; end $$;

-- ---------- Perfiles públicos (nunca datos de contacto aquí) ----------
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  full_name     text not null default '',
  role          user_role not null default 'cliente',
  gender        text check (gender in ('f','m','x')) default 'x',
  birth_year    int,
  district      text,
  bio           text,
  avatar_seed   int not null default (floor(random()*100000))::int,
  is_verified   boolean not null default false,  -- lo calcula el trigger de verificaciones
  oro_aprobado  boolean not null default false,  -- revisión manual para nivel Oro
  last_seen     timestamptz not null default now(),
  created_at    timestamptz not null default now()
);

-- ---------- Datos privados / contacto (BLOQUEADO) ----------
create table if not exists public.provider_private (
  user_id    uuid primary key references public.profiles(id) on delete cascade,
  dni        text check (dni ~ '^\d{8}$'),
  phone      text,
  whatsapp   text,
  email      text,
  updated_at timestamptz not null default now()
);

-- ---------- Verificaciones ----------
create table if not exists public.verifications (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references public.profiles(id) on delete cascade,
  kind               verif_kind not null,
  status             verif_status not null default 'pendiente',
  file_path          text,
  cul_numero         text,
  cul_fecha_emision  date,
  colegiatura        text,
  face_match_score   numeric(4,3),
  liveness_passed    boolean,
  reviewer_id        uuid references public.profiles(id),
  reviewed_at        timestamptz,
  notes              text,
  created_at         timestamptz not null default now(),
  constraint cul_reciente check (kind <> 'cul' or cul_fecha_emision is null or cul_fecha_emision >= (created_at::date - 90))
);
create index if not exists verifications_user_idx on public.verifications(user_id);

-- ---------- Servicios ----------
create table if not exists public.services (
  id             uuid primary key default gen_random_uuid(),
  provider_id    uuid not null references public.profiles(id) on delete cascade,
  category       text not null check (category in ('compania','tutoria','salud','hogar')),
  subcategory    text not null,
  title          text not null check (char_length(title) between 10 and 90),
  description    text not null,
  price          numeric(8,2) not null check (price >= 10),
  unit           text not null check (unit in ('hora','sesión','visita','evento')),
  district       text not null,
  languages      text default 'Español',
  extras         jsonb not null default '[]',      -- [{"name":"Discurso","price":30}]
  limits         text,                              -- "Lo que no hago"
  days           int[] not null default '{}',       -- 0=dom … 6=sáb
  hours          text,                              -- "6 pm – 11 pm"
  video_path     text,
  views          int not null default 0,
  is_active      boolean not null default false,    -- solo admin
  featured_until timestamptz,                       -- pagado
  boosted_until  timestamptz,                       -- pagado
  created_at     timestamptz not null default now()
);
create index if not exists services_search_idx on public.services(category, district) where is_active;

-- ---------- Planes de contactos ----------
create table if not exists public.plans (
  id          text primary key,
  name        text not null,
  audience    text not null check (audience in ('cliente','proveedor')),
  contacts    int not null default 0,     -- créditos de contacto que da
  boost_hours int not null default 0,     -- horas de Boost (proveedor)
  price       numeric(8,2) not null,
  period_days int                           -- null = pago único
);
insert into public.plans (id,name,audience,contacts,boost_hours,price,period_days) values
  ('uno','1 contacto','cliente',1,0,5,null),
  ('basico','Básico','cliente',5,0,19.90,30),
  ('plus','Plus','cliente',15,0,39.90,30),
  ('pro','Pro','cliente',40,0,79.90,30),
  ('boost','Boost 24 h','proveedor',0,24,9.90,null),
  ('destacado','Destacado 7 días','proveedor',0,168,15,null)
on conflict (id) do nothing;

create table if not exists public.credit_wallets (
  user_id   uuid primary key references public.profiles(id) on delete cascade,
  credits   int not null default 1 check (credits >= 0),   -- 1 contacto de bienvenida
  plan_id   text references public.plans(id),
  renews_at timestamptz
);

create table if not exists public.plan_purchases (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references public.profiles(id) on delete cascade,
  plan_id        text not null references public.plans(id),
  service_id     uuid references public.services(id),   -- para Boost/Destacado
  amount         numeric(8,2) not null,
  method         pay_method not null,
  operation_code text,
  status         pay_status not null default 'pendiente',
  paid_at        timestamptz,
  created_at     timestamptz not null default now()
);

-- ---------- Contactos desbloqueados ----------
create table if not exists public.contact_unlocks (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null references public.profiles(id) on delete cascade,
  provider_id uuid not null references public.profiles(id) on delete cascade,
  created_at  timestamptz not null default now(),
  unique (client_id, provider_id)
);

-- ---------- Favoritos ----------
create table if not exists public.favorites (
  user_id    uuid not null references public.profiles(id) on delete cascade,
  service_id uuid not null references public.services(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, service_id)
);

-- ---------- Reseñas al proveedor (las da el cliente) ----------
create table if not exists public.reviews (
  id          uuid primary key default gen_random_uuid(),
  author_id   uuid not null references public.profiles(id) on delete cascade,
  provider_id uuid not null references public.profiles(id) on delete cascade,
  rating      int not null check (rating between 1 and 5),
  tags        text[] not null default '{}',   -- rapido, puntual, amable, igual
  comment     text,
  created_at  timestamptz not null default now(),
  unique (author_id, provider_id)
);

-- ---------- Reputación del cliente (la da el proveedor) ----------
create table if not exists public.client_reviews (
  id          uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.profiles(id) on delete cascade,
  client_id   uuid not null references public.profiles(id) on delete cascade,
  rating      int not null check (rating between 1 and 5),
  tags        text[] not null default '{}',   -- puntual, respetuoso, pago
  comment     text,
  created_at  timestamptz not null default now(),
  unique (provider_id, client_id)
);

-- ---------- Reportes ----------
create table if not exists public.reports (
  id          uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id),
  target_id   uuid not null references public.profiles(id),
  reason      text not null,
  status      text not null default 'pendiente' check (status in ('pendiente','confirmado','descartado')),
  created_at  timestamptz not null default now()
);

-- ---------- Cita segura ----------
create table if not exists public.safety_sessions (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles(id) on delete cascade,
  provider_id   uuid references public.profiles(id),
  trusted_name  text,
  trusted_phone text,
  place         text,
  started_at    timestamptz not null default now(),
  expected_end  timestamptz not null,
  ended_at      timestamptz,
  alert_sent    boolean not null default false
);

-- =====================================================================
-- Funciones
-- =====================================================================
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.has_unlocked(p_provider uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from contact_unlocks where client_id = auth.uid() and provider_id = p_provider);
$$;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''),
          -- El rol lo manda el navegador: solo se acepta cliente o proveedor. 'admin' se da únicamente por SQL.
          case when new.raw_user_meta_data->>'role' = 'proveedor' then 'proveedor'::user_role else 'cliente'::user_role end);
  insert into credit_wallets (user_id) values (new.id);
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.refresh_verified() returns trigger
language plpgsql security definer set search_path = public as $$
declare uid uuid := coalesce(new.user_id, old.user_id); ok boolean;
begin
  select count(distinct kind) filter (where kind in ('dni','selfie','cul') and status='aprobado') = 3
     and (not exists (select 1 from services where provider_id = uid and category = 'salud')
          or bool_or(kind = 'colegiatura' and status = 'aprobado'))
    into ok from verifications where user_id = uid;
  perform set_config('saveday.sys','1',true);
  update profiles set is_verified = coalesce(ok,false) where id = uid;
  perform set_config('saveday.sys','0',true);
  return null;
end $$;
drop trigger if exists verifications_refresh on public.verifications;
create trigger verifications_refresh after insert or update or delete on public.verifications
  for each row execute function public.refresh_verified();

create or replace function public.guard_profile() returns trigger
language plpgsql as $$
begin
  if current_setting('saveday.sys', true) = '1' or auth.uid() is null
     or auth.role() = 'service_role' or public.is_admin() then return new; end if;
  if new.role = 'admin' and old.role <> 'admin' then new.role := old.role; end if;
  new.is_verified := old.is_verified; new.oro_aprobado := old.oro_aprobado;
  new.formacion_verificada := old.formacion_verificada;
  return new;
end $$;
drop trigger if exists profiles_guard on public.profiles;
create trigger profiles_guard before update on public.profiles
  for each row execute function public.guard_profile();

create or replace function public.guard_service() returns trigger
language plpgsql as $$
begin
  if current_setting('saveday.sys', true) = '1' then return new; end if;
  if auth.uid() is not null and not public.is_admin() and coalesce(auth.role(),'') <> 'service_role' then
    if tg_op = 'INSERT' then new.is_active := false; new.featured_until := null; new.boosted_until := null; new.views := 0;
    else new.is_active := old.is_active; new.featured_until := old.featured_until;
         new.boosted_until := old.boosted_until; new.views := old.views; end if;
  end if;
  return new;
end $$;
drop trigger if exists services_guard on public.services;
create trigger services_guard before insert or update on public.services
  for each row execute function public.guard_service();

-- Al confirmar un pago de plan: suma créditos o activa Boost/Destacado
create or replace function public.apply_purchase() returns trigger
language plpgsql security definer set search_path = public as $$
declare p plans%rowtype;
begin
  if new.status = 'pagado' and old.status is distinct from 'pagado' then
    select * into p from plans where id = new.plan_id;
    perform set_config('saveday.sys','1',true);
    if p.contacts > 0 then
      update credit_wallets set credits = credits + p.contacts,
        plan_id = case when p.period_days is not null then p.id else plan_id end,
        renews_at = case when p.period_days is not null then now() + make_interval(days => p.period_days) else renews_at end
      where user_id = new.user_id;
    end if;
    if p.id = 'boost' and new.service_id is not null then
      update services set boosted_until = greatest(coalesce(boosted_until, now()), now()) + make_interval(hours => p.boost_hours)
      where id = new.service_id and provider_id = new.user_id;
    elsif p.id = 'destacado' and new.service_id is not null then
      update services set featured_until = greatest(coalesce(featured_until, now()), now()) + make_interval(hours => p.boost_hours)
      where id = new.service_id and provider_id = new.user_id;
    end if;
    perform set_config('saveday.sys','0',true);
    new.paid_at := coalesce(new.paid_at, now());
  end if;
  return new;
end $$;
drop trigger if exists purchases_apply on public.plan_purchases;
create trigger purchases_apply before update on public.plan_purchases
  for each row execute function public.apply_purchase();

-- Estadísticas públicas (para niveles e insignias)
create or replace view public.provider_stats as
select p.id as provider_id,
  count(r.id)::int as n,
  coalesce(round(avg(r.rating)::numeric, 2), 0) as rating,
  count(*) filter (where 'rapido'  = any(r.tags))::int as rapido,
  count(*) filter (where 'puntual' = any(r.tags))::int as puntual,
  count(*) filter (where 'amable'  = any(r.tags))::int as amable,
  count(*) filter (where 'igual'   = any(r.tags))::int as igual,
  (select count(*) from reports x where x.target_id = p.id and x.status = 'confirmado'
     and x.created_at > now() - interval '90 days')::int as reportes,
  (select max(v.cul_fecha_emision) + 90 from verifications v
     where v.user_id = p.id and v.kind = 'cul' and v.status = 'aprobado') as cul_vence,
  p.oro_aprobado,
  (select count(*) from contact_unlocks u where u.provider_id = p.id
     and u.created_at > date_trunc('month', now()))::int as contactos_mes
from profiles p left join reviews r on r.provider_id = p.id
group by p.id;

create or replace view public.client_stats as
select p.id as client_id,
  count(c.id)::int as n,
  coalesce(round(avg(c.rating)::numeric, 2), 0) as rating,
  count(*) filter (where 'puntual'    = any(c.tags))::int as puntual,
  count(*) filter (where 'respetuoso' = any(c.tags))::int as respetuoso
from profiles p left join client_reviews c on c.client_id = p.id
group by p.id;

-- Desbloquear un contacto usando 1 crédito (única forma de crear un desbloqueo)
create or replace function public.unlock_contact(p_provider uuid) returns text
language plpgsql security definer set search_path = public as $$
declare cs record;
begin
  if auth.uid() is null then return 'login'; end if;
  if exists (select 1 from contact_unlocks where client_id = auth.uid() and provider_id = p_provider) then return 'ok'; end if;
  -- Clientes con mala reputación no pueden contactar servicios de Compañía
  select * into cs from client_stats where client_id = auth.uid();
  if cs.n >= 2 and cs.rating < 3.5 and exists (select 1 from services where provider_id = p_provider and category = 'compania') then
    return 'reputacion';
  end if;
  update credit_wallets set credits = credits - 1 where user_id = auth.uid() and credits > 0;
  if not found then return 'sin_creditos'; end if;
  insert into contact_unlocks (client_id, provider_id) values (auth.uid(), p_provider);
  return 'ok';
end $$;

create or replace function public.add_view(p_service uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform set_config('saveday.sys','1',true);
  update services set views = views + 1 where id = p_service and is_active;
  perform set_config('saveday.sys','0',true);
end $$;

create or replace view public.provider_contact as
select p.id as provider_id,
  case when auth.uid() = p.id or public.is_admin() or public.has_unlocked(p.id)
       then pp.whatsapp else left(coalesce(pp.whatsapp,'9'),1) || '•• ••• •••' end as whatsapp,
  case when auth.uid() = p.id or public.is_admin() or public.has_unlocked(p.id)
       then pp.email else '••••••@••••' end as email,
  (auth.uid() = p.id or public.is_admin() or public.has_unlocked(p.id)) as unlocked
from profiles p left join provider_private pp on pp.user_id = p.id;

-- =====================================================================
-- RLS
-- =====================================================================
alter table public.profiles         enable row level security;
alter table public.provider_private enable row level security;
alter table public.verifications    enable row level security;
alter table public.services         enable row level security;
alter table public.plans            enable row level security;
alter table public.credit_wallets   enable row level security;
alter table public.plan_purchases   enable row level security;
alter table public.contact_unlocks  enable row level security;
alter table public.favorites        enable row level security;
alter table public.reviews          enable row level security;
alter table public.client_reviews   enable row level security;
alter table public.reports          enable row level security;
alter table public.safety_sessions  enable row level security;

create policy "perfiles públicos" on public.profiles for select using (true);
create policy "editar mi perfil"  on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "ver contacto" on public.provider_private for select
  using (auth.uid() = user_id or public.is_admin() or public.has_unlocked(user_id));
create policy "guardar mi contacto" on public.provider_private for insert with check (auth.uid() = user_id);
create policy "editar mi contacto"  on public.provider_private for update using (auth.uid() = user_id);

create policy "ver mis verificaciones" on public.verifications for select using (auth.uid() = user_id or public.is_admin());
create policy "enviar verificación" on public.verifications for insert
  with check (auth.uid() = user_id and status = 'pendiente' and reviewer_id is null);
create policy "admin revisa" on public.verifications for update using (public.is_admin());

create policy "ver servicios" on public.services for select using (is_active or provider_id = auth.uid() or public.is_admin());
create policy "publicar servicio" on public.services for insert with check (provider_id = auth.uid());
create policy "editar mi servicio" on public.services for update using (provider_id = auth.uid() or public.is_admin());
create policy "borrar mi servicio" on public.services for delete using (provider_id = auth.uid() or public.is_admin());

create policy "planes públicos" on public.plans for select using (true);

create policy "ver mi billetera" on public.credit_wallets for select using (user_id = auth.uid() or public.is_admin());

create policy "ver mis compras" on public.plan_purchases for select using (user_id = auth.uid() or public.is_admin());
create policy "comprar plan" on public.plan_purchases for insert
  with check (user_id = auth.uid() and status = 'pendiente' and paid_at is null
              and amount = (select price from plans where id = plan_id));
create policy "admin confirma compra" on public.plan_purchases for update using (public.is_admin());

-- Sin política de INSERT: solo se crea con unlock_contact()
create policy "ver mis desbloqueos" on public.contact_unlocks for select
  using (client_id = auth.uid() or provider_id = auth.uid() or public.is_admin());

create policy "mis favoritos" on public.favorites for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "reseñas públicas" on public.reviews for select using (true);
create policy "reseñar si desbloqueé" on public.reviews for insert
  with check (author_id = auth.uid() and public.has_unlocked(provider_id));

create policy "ver reputación de clientes" on public.client_reviews for select using (auth.uid() is not null);
create policy "calificar a mi cliente" on public.client_reviews for insert
  with check (provider_id = auth.uid() and exists (select 1 from contact_unlocks u
              where u.provider_id = auth.uid() and u.client_id = client_reviews.client_id));

create policy "reportar" on public.reports for insert with check (reporter_id = auth.uid() and status = 'pendiente');
create policy "admin reportes" on public.reports for select using (public.is_admin());
create policy "admin resuelve" on public.reports for update using (public.is_admin());

create policy "mis citas seguras" on public.safety_sessions for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid());

-- =====================================================================
-- Storage: documentos de verificación (privado) y videos de presentación (público)
-- =====================================================================
insert into storage.buckets (id, name, public) values ('verificaciones','verificaciones', false) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('videos','videos', true) on conflict (id) do nothing;

create policy "subir mis documentos" on storage.objects for insert
  with check (bucket_id in ('verificaciones','videos') and (storage.foldername(name))[1] = auth.uid()::text);
create policy "ver documentos" on storage.objects for select
  using (bucket_id = 'videos' or (bucket_id = 'verificaciones'
         and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())));

-- Hacerte admin:
--   update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'TU_CORREO');

-- =====================================================================
-- v3 · Pagos automáticos y verificación automática
-- =====================================================================

-- Compras: canal, monto exacto a pagar (con céntimos únicos) y vencimiento
alter table public.plan_purchases add column if not exists channel text not null default 'manual'
  check (channel in ('manual','yape_codigo','qr'));
alter table public.plan_purchases add column if not exists expected_amount numeric(8,2);
alter table public.plan_purchases add column if not exists expires_at timestamptz;
alter table public.plan_purchases add column if not exists notice_id uuid;
create index if not exists purchases_match_idx on public.plan_purchases(expected_amount) where status = 'pendiente';

-- La política de inserción v2 exige amount = precio; las compras por QR se crean con crear_compra_qr()
-- Avisos de pago leídos del celular de la empresa (app SaveDay Cobros)
create table if not exists public.payment_notices (
  id           uuid primary key default gen_random_uuid(),
  source       text not null,               -- paquete de la app (Yape, banco con Plin)
  payer_name   text,
  amount       numeric(8,2) not null,
  raw_text     text,
  received_at  timestamptz not null default now(),
  purchase_id  uuid references public.plan_purchases(id),
  status       text not null default 'sin_cruce' check (status in ('cruzado','sin_cruce','duplicado'))
);
alter table public.payment_notices enable row level security;
create policy "admin ve avisos" on public.payment_notices for select using (public.is_admin());
-- Sin políticas de escritura: solo el servidor (service_role) inserta, desde la función aviso-pago

-- Crea una compra por QR con un monto único (precio + céntimos libres) válido 20 minutos
create or replace function public.crear_compra_qr(p_plan text, p_service uuid default null, p_method pay_method default 'yape')
returns public.plan_purchases
language plpgsql security definer set search_path = public as $$
declare pr plans%rowtype; cents int; amt numeric(8,2); r plan_purchases%rowtype; tries int := 0;
begin
  if auth.uid() is null then raise exception 'Inicia sesión'; end if;
  select * into pr from plans where id = p_plan;
  if not found then raise exception 'Plan no existe'; end if;
  loop
    tries := tries + 1;
    cents := floor(random() * 99)::int - 49;           -- de -0.49 a +0.49 sobre el precio
    continue when cents = 0;
    amt := pr.price + cents / 100.0;
    exit when not exists (select 1 from plan_purchases where status = 'pendiente'
                          and expected_amount = amt and expires_at > now());
    if tries > 200 then raise exception 'Demasiados pagos pendientes, intenta en unos minutos'; end if;
  end loop;
  insert into plan_purchases (user_id, plan_id, service_id, amount, method, channel, expected_amount, expires_at)
  values (auth.uid(), p_plan, p_service, amt, p_method, 'qr', amt, now() + interval '20 minutes')
  returning * into r;
  return r;
end $$;

-- Registra un aviso de pago y lo cruza con una compra pendiente del mismo monto exacto (solo servidor)
create or replace function public.registrar_aviso(p_source text, p_name text, p_amount numeric, p_raw text)
returns public.payment_notices
language plpgsql security definer set search_path = public as $$
declare n payment_notices%rowtype; pid uuid; cnt int;
begin
  if coalesce(auth.role(),'') <> 'service_role' and not public.is_admin() then
    raise exception 'No autorizado';
  end if;
  -- mismo aviso repetido en 2 minutos = duplicado
  if exists (select 1 from payment_notices where amount = p_amount and coalesce(raw_text,'') = coalesce(p_raw,'')
             and received_at > now() - interval '2 minutes') then
    insert into payment_notices (source, payer_name, amount, raw_text, status)
    values (p_source, p_name, p_amount, p_raw, 'duplicado') returning * into n;
    return n;
  end if;
  select count(*), min(id::text)::uuid into cnt, pid from plan_purchases
   where status = 'pendiente' and channel = 'qr' and expected_amount = p_amount and expires_at > now() - interval '5 minutes';
  insert into payment_notices (source, payer_name, amount, raw_text, purchase_id, status)
  values (p_source, p_name, p_amount, p_raw, case when cnt = 1 then pid end, case when cnt = 1 then 'cruzado' else 'sin_cruce' end)
  returning * into n;
  if cnt = 1 then
    update plan_purchases set status = 'pagado', notice_id = n.id,
      operation_code = left(coalesce(p_name,'') || ' · ' || p_source, 120) where id = pid;
  end if;
  return n;
end $$;
revoke execute on function public.registrar_aviso(text,text,numeric,text) from public, anon, authenticated;

-- Estado de una compra (para que la app sepa cuándo se confirmó)
create or replace function public.estado_compra(p_id uuid) returns text
language sql stable security definer set search_path = public as $$
  select status::text from plan_purchases where id = p_id and user_id = auth.uid();
$$;

-- Verificación automática: lo que decidió el sistema
alter table public.verifications add column if not exists auto_decision text
  check (auto_decision in ('aprobado','revision','rechazado'));
alter table public.verifications add column if not exists ocr_dni text;
alter table public.verifications add column if not exists antispoof_score numeric(4,3);
alter table public.verifications add column if not exists checked_by text;  -- 'deepface', 'navegador', 'humano'

-- =====================================================================
-- v4 · SaveDay: formación del proveedor (color de sus estrellas)
--   independiente = amarillo · egresado = verde · estudiante = azul
-- El proveedor la declara; el equipo la marca como verificada al ver
-- su carné o constancia de estudios (estudiante) o su grado en SUNEDU (egresado).
-- =====================================================================
alter table public.profiles add column if not exists formacion text not null default 'independiente'
  check (formacion in ('independiente','egresado','estudiante'));
alter table public.profiles add column if not exists formacion_detalle text check (char_length(formacion_detalle) <= 120);
alter table public.profiles add column if not exists formacion_verificada boolean not null default false;

-- =====================================================================
-- v5 · SaveDay: 14 categorías (sin Compañía)
-- =====================================================================
alter table public.services drop constraint if exists services_category_check;
update public.services set category = case category when 'tutoria' then 'educacion' when 'compania' then 'hogar' else category end
  where category in ('tutoria','compania');
alter table public.services add constraint services_category_check check (category in
  ('hogar','belleza','cocina','construccion','educacion','eventos','salud','mandados','transporte','automotriz','manualidades','costura','cerrajeria','reciclaje'));
-- La regla de reputación que bloqueaba contactos en Compañía ya no aplica (no existe la categoría).

-- v5.1 · nueva categoría: Lectura de cartas
alter table public.services drop constraint if exists services_category_check;
alter table public.services add constraint services_category_check check (category in
  ('hogar','belleza','cocina','construccion','educacion','eventos','salud','mandados','transporte','automotriz','manualidades','costura','cerrajeria','reciclaje','cartas'));

-- v5.2 · se retira Lectura de cartas
update public.services set is_active = false where category = 'cartas';
delete from public.services where category = 'cartas';
alter table public.services drop constraint if exists services_category_check;
alter table public.services add constraint services_category_check check (category in
  ('hogar','belleza','cocina','construccion','educacion','eventos','salud','mandados','transporte','automotriz','manualidades','costura','cerrajeria','reciclaje'));

-- =====================================================================
-- v6 · Chat con cotización, reservas, solicitudes, trabajos y avisos
-- El chat es gratis; los datos de contacto se ocultan en el servidor
-- (el WhatsApp sigue saliendo solo con el desbloqueo pagado).
-- =====================================================================
create or replace function public.ocultar_contacto(t text) returns text language plpgsql immutable as $$
declare x text := coalesce(t, ''); n text := '(?:cero|uno|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)';
        o constant text := '[dato de contacto oculto]';
begin
  x := regexp_replace(x, '(?:https?://|www\.)\S+|\m(?:wa\.me|t\.me|instagram\.com|facebook\.com|fb\.me|tiktok\.com|m\.me)/?\S*', o, 'gi');
  x := regexp_replace(x, '[[:alnum:]_.+-]+\s*(?:@|\(at\)|\marroba\M)\s*[[:alnum:]_-]+\s*(?:\.|\mpunto\M)\s*[a-z]{2,}(?:\.[a-z]{2,})?', o, 'gi');
  x := regexp_replace(x, '\+?\d(?:[\s.()/-]*\d){6,}', o, 'g');
  x := regexp_replace(x, '\m' || n || '(?:[\s,.-]+' || n || '){5,}\M', o, 'gi');
  x := regexp_replace(x, '\m(?:whats?app|whatsap|wsp|wasap|watsap|guasap|telegram|tlgm|insta(?:gram)?|ig|tik\s?tok|facebook|face|fb|signal|messenger)\M\s*(?:es|:|=|->|al|como)?\s*@?[[:alnum:]_.-]{3,}', o, 'gi');
  x := regexp_replace(x, '@[[:alnum:]_.]{3,}', o, 'g');
  return x;
end $$;

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles(id) on delete cascade,
  provider_id uuid not null references public.profiles(id) on delete cascade,
  service_id uuid references public.services(id) on delete set null,
  need_id uuid,
  urgent boolean not null default false,
  client_read_at timestamptz not null default now(),
  provider_read_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  check (client_id <> provider_id)
);
create unique index if not exists conv_unica on public.conversations (client_id, provider_id, coalesce(need_id, '00000000-0000-0000-0000-000000000000'::uuid));

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid references public.profiles(id) on delete set null,   -- null = mensaje del sistema
  kind text not null default 'text' check (kind in ('text','quote','booking','system')),
  body text,
  data jsonb,
  masked boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists messages_conv on public.messages (conversation_id, created_at);

create table if not exists public.needs (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles(id) on delete cascade,
  category text not null, subcategory text, description text not null,
  photo_path text, audio_path text, budget text, when_txt text, district text,
  urgent boolean not null default false,
  status text not null default 'abierta' check (status in ('abierta','cerrada')),
  created_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references public.conversations(id) on delete set null,
  client_id uuid not null references public.profiles(id) on delete cascade,
  provider_id uuid not null references public.profiles(id) on delete cascade,
  service_id uuid references public.services(id) on delete set null,
  date date not null, slot text not null, hours numeric, description text, total numeric,
  status text not null default 'pendiente' check (status in ('pendiente','confirmada','rechazada','cancelada','hecha')),
  created_at timestamptz not null default now()
);

create table if not exists public.works (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.profiles(id) on delete cascade,
  service_id uuid references public.services(id) on delete cascade,
  category text, title text not null, img_path text,
  created_at timestamptz not null default now()
);
create table if not exists public.work_likes (
  work_id uuid references public.works(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  primary key (work_id, user_id)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  icon text, title text not null, body text, chat_id uuid,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Antes de guardar un mensaje: el remitente es quien está conectado y se tapan los datos de contacto.
create or replace function public.antes_mensaje() returns trigger language plpgsql security definer set search_path = public as $$
declare c public.conversations; limpio text;
begin
  select * into c from conversations where id = new.conversation_id;
  if new.kind <> 'system' then
    if auth.uid() is null or auth.uid() not in (c.client_id, c.provider_id) then raise exception 'No participas en esta conversación'; end if;
    new.sender_id := auth.uid();
    if new.kind = 'quote' and auth.uid() <> c.provider_id then raise exception 'Solo quien ofrece el servicio puede cotizar'; end if;
  end if;
  if new.body is not null then limpio := ocultar_contacto(new.body); new.masked := limpio <> new.body; new.body := limpio; end if;
  if new.kind = 'quote' then
    new.data := jsonb_build_object('amount', (new.data->>'amount')::numeric, 'detail', ocultar_contacto(new.data->>'detail'), 'status', 'pendiente');
  end if;
  return new;
end $$;
drop trigger if exists t_antes_mensaje on public.messages;
create trigger t_antes_mensaje before insert on public.messages for each row execute function public.antes_mensaje();

-- Después: aviso del sistema si se ocultó algo, fecha de la conversación y notificación al otro.
create or replace function public.despues_mensaje() returns trigger language plpgsql security definer set search_path = public as $$
declare c public.conversations; otro uuid; quien text;
begin
  update conversations set updated_at = now() where id = new.conversation_id returning * into c;
  if new.kind = 'system' then return new; end if;
  otro := case when new.sender_id = c.client_id then c.provider_id else c.client_id end;
  select split_part(full_name, ' ', 1) into quien from profiles where id = new.sender_id;
  if new.masked then
    insert into messages (conversation_id, kind, body) values (new.conversation_id, 'system', 'SaveDay ocultó un dato de contacto. Para compartir el WhatsApp se usa 1 contacto del plan.');
  end if;
  insert into notifications (user_id, icon, title, body, chat_id) values (otro,
    case new.kind when 'quote' then 'quote' when 'booking' then 'cal' when 'image' then 'img' else 'chat' end,
    case new.kind when 'quote' then 'Nueva cotización de ' || quien when 'booking' then 'Nueva reserva de ' || quien when 'image' then quien || ' envió una foto' else 'Nuevo mensaje de ' || quien end,
    case new.kind when 'quote' then 'S/ ' || (new.data->>'amount') when 'image' then 'Toca para verla' else left(coalesce(new.body, ''), 60) end, new.conversation_id);
  return new;
end $$;
drop trigger if exists t_despues_mensaje on public.messages;
create trigger t_despues_mensaje after insert on public.messages for each row execute function public.despues_mensaje();

-- Aceptar o rechazar una cotización (solo el cliente de esa conversación).
create or replace function public.responder_cotizacion(p_msg uuid, p_ok boolean) returns void language plpgsql security definer set search_path = public as $$
declare m public.messages; c public.conversations;
begin
  select * into m from messages where id = p_msg and kind = 'quote';
  select * into c from conversations where id = m.conversation_id;
  if c.client_id is distinct from auth.uid() then raise exception 'No autorizado'; end if;
  update messages set data = jsonb_set(data, '{status}', to_jsonb(case when p_ok then 'aceptada' else 'rechazada' end)) where id = p_msg;
  insert into messages (conversation_id, kind, body) values (c.id, 'system', case when p_ok then 'Cotización aceptada. Elige la fecha para reservar.' else 'La cotización no fue aceptada.' end);
end $$;

-- Cambiar el estado de una reserva (cualquiera de las dos partes).
create or replace function public.estado_reserva(p_id uuid, p_status text) returns void language plpgsql security definer set search_path = public as $$
declare b public.bookings;
begin
  select * into b from bookings where id = p_id;
  if auth.uid() not in (b.client_id, b.provider_id) then raise exception 'No autorizado'; end if;
  if p_status = 'confirmada' and auth.uid() <> b.provider_id then raise exception 'Solo quien ofrece el servicio confirma'; end if;
  update bookings set status = p_status where id = p_id;
  if b.conversation_id is not null then
    insert into messages (conversation_id, kind, body) values (b.conversation_id, 'system',
      case p_status when 'confirmada' then 'Reserva confirmada.' when 'rechazada' then 'La reserva no se pudo atender. Elige otra fecha.' else 'Reserva ' || p_status || '.' end);
  end if;
  insert into notifications (user_id, icon, title, body, chat_id)
    values (case when auth.uid() = b.client_id then b.provider_id else b.client_id end, 'cal',
            case p_status when 'confirmada' then 'Reserva confirmada' else 'Reserva ' || p_status end, b.date || ' · ' || b.slot, b.conversation_id);
end $$;

-- Proveedores ven solicitudes abiertas de las categorías donde tienen anuncio.
create or replace view public.open_needs with (security_invoker = true) as
  select n.*, p.full_name, p.gender, p.birth_year, p.avatar_seed from public.needs n join public.profiles p on p.id = n.client_id
  where n.status = 'abierta';

alter table public.conversations enable row level security;
alter table public.messages      enable row level security;
alter table public.needs         enable row level security;
alter table public.bookings      enable row level security;
alter table public.works         enable row level security;
alter table public.work_likes    enable row level security;
alter table public.notifications enable row level security;

create policy "conv: participantes" on public.conversations for select using (auth.uid() in (client_id, provider_id));
create policy "conv: crear"        on public.conversations for insert with check (auth.uid() in (client_id, provider_id));
create policy "conv: leído"        on public.conversations for update using (auth.uid() in (client_id, provider_id));
create policy "msg: participantes" on public.messages for select using (exists (select 1 from public.conversations c where c.id = conversation_id and auth.uid() in (c.client_id, c.provider_id)));
create policy "msg: enviar"        on public.messages for insert with check (kind in ('text','quote','booking') and exists (select 1 from public.conversations c where c.id = conversation_id and auth.uid() in (c.client_id, c.provider_id)));
create policy "needs: mías"        on public.needs for all using (auth.uid() = client_id) with check (auth.uid() = client_id);
create policy "needs: abiertas para proveedores" on public.needs for select using (status = 'abierta' and exists (select 1 from public.services s where s.provider_id = auth.uid() and s.category = needs.category));
create policy "book: participantes" on public.bookings for select using (auth.uid() in (client_id, provider_id));
create policy "book: crear"        on public.bookings for insert with check (auth.uid() = client_id and status = 'pendiente');
create policy "works: públicos"    on public.works for select using (true);
create policy "works: míos"        on public.works for all using (auth.uid() = provider_id) with check (auth.uid() = provider_id);
create policy "likes: públicos"    on public.work_likes for select using (true);
create policy "likes: míos"        on public.work_likes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "notis: mías"        on public.notifications for select using (auth.uid() = user_id);
create policy "notis: leer"        on public.notifications for update using (auth.uid() = user_id);

insert into storage.buckets (id, name, public) values ('trabajos','trabajos', true) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('solicitudes','solicitudes', false) on conflict (id) do nothing;
create policy "trabajos: subir los míos" on storage.objects for insert with check (bucket_id = 'trabajos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "trabajos: ver"            on storage.objects for select using (bucket_id = 'trabajos');
create policy "solicitudes: subir"       on storage.objects for insert with check (bucket_id = 'solicitudes' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "solicitudes: ver las mías" on storage.objects for select using (bucket_id = 'solicitudes' and (storage.foldername(name))[1] = auth.uid()::text);

-- =====================================================================
-- v7 · Fotos en el chat (para cotizar viendo el estado del problema)
-- Ruta en el bucket privado "chat": <conversación>/<remitente>/<archivo>.jpg
-- Solo las dos personas de la conversación pueden subir y ver las fotos.
-- =====================================================================
alter table public.messages drop constraint if exists messages_kind_check;
alter table public.messages add constraint messages_kind_check check (kind in ('text','quote','booking','system','image'));
drop policy if exists "msg: enviar" on public.messages;
create policy "msg: enviar" on public.messages for insert with check (kind in ('text','quote','booking','image') and exists (select 1 from public.conversations c where c.id = conversation_id and auth.uid() in (c.client_id, c.provider_id)));
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('chat','chat', false, 3145728, array['image/jpeg','image/png','image/webp']) on conflict (id) do nothing;
create policy "chat: subir mis fotos" on storage.objects for insert with check (
  bucket_id = 'chat' and (storage.foldername(name))[2] = auth.uid()::text
  and exists (select 1 from public.conversations c where c.id::text = (storage.foldername(name))[1] and auth.uid() in (c.client_id, c.provider_id)));
create policy "chat: ver fotos de mis conversaciones" on storage.objects for select using (
  bucket_id = 'chat' and exists (select 1 from public.conversations c where c.id::text = (storage.foldername(name))[1] and auth.uid() in (c.client_id, c.provider_id)));

-- =====================================================================
-- v9 · Pedir cotizaciones: varias fotos, fecha/turno y elegir una propuesta
-- =====================================================================
alter table public.needs add column if not exists photo_paths text[] not null default '{}';
alter table public.needs add column if not exists need_date date;
alter table public.needs add column if not exists slot text;
alter table public.needs add column if not exists chosen_conversation uuid references public.conversations(id) on delete set null;
alter table public.needs add column if not exists max_quotes int not null default 5;

-- Máximo de cotizaciones por solicitud (5): la sexta conversación por esa solicitud se rechaza
create or replace function public.limite_cotizaciones() returns trigger language plpgsql security definer set search_path = public as $$
declare n public.needs; total int;
begin
  if new.need_id is null then return new; end if;
  -- "for no key update": las cotizaciones simultáneas hacen fila, así el conteo de abajo no se pasa del máximo
  select * into n from needs where id = new.need_id for no key update;
  if n.status <> 'abierta' then raise exception 'Esta solicitud ya está cerrada'; end if;
  select count(*) into total from conversations where need_id = new.need_id;
  if total >= n.max_quotes then raise exception 'Esta solicitud ya recibió el máximo de cotizaciones'; end if;
  return new;
end $$;
drop trigger if exists t_limite_cotizaciones on public.conversations;
create trigger t_limite_cotizaciones before insert on public.conversations for each row execute function public.limite_cotizaciones();

-- Elegir una cotización: la acepta, cierra la solicitud y avisa a los demás
create or replace function public.elegir_cotizacion(p_need uuid, p_msg uuid) returns void language plpgsql security definer set search_path = public as $$
declare n public.needs; m public.messages; c record;
begin
  select * into n from needs where id = p_need;
  if n.client_id is distinct from auth.uid() then raise exception 'No autorizado'; end if;
  select * into m from messages where id = p_msg and kind = 'quote';
  if not exists (select 1 from conversations where id = m.conversation_id and need_id = p_need) then raise exception 'La cotización no es de esta solicitud'; end if;
  update messages set data = jsonb_set(data, '{status}', '"aceptada"') where id = p_msg;
  update needs set status = 'cerrada', chosen_conversation = m.conversation_id where id = p_need;
  for c in select id, provider_id from conversations where need_id = p_need loop
    if c.id = m.conversation_id then
      insert into messages (conversation_id, kind, body) values (c.id, 'system', 'El cliente eligió tu cotización. Coordinen la fecha para reservar.');
    else
      update messages set data = jsonb_set(data, '{status}', '"rechazada"') where conversation_id = c.id and kind = 'quote' and data->>'status' = 'pendiente';
      insert into messages (conversation_id, kind, body) values (c.id, 'system', 'El cliente eligió otra propuesta. ¡Gracias por cotizar!');
    end if;
  end loop;
end $$;

create or replace function public.cerrar_solicitud(p_need uuid) returns void language plpgsql security definer set search_path = public as $$
declare c record;
begin
  update needs set status = 'cerrada' where id = p_need and client_id = auth.uid();
  if not found then raise exception 'No autorizado'; end if;
  for c in select id from conversations where need_id = p_need loop
    insert into messages (conversation_id, kind, body) values (c.id, 'system', 'El cliente cerró esta solicitud.');
  end loop;
end $$;

-- Los proveedores que cotizan pueden ver las fotos de esa solicitud
create policy "solicitudes: ver fotos si cotizo" on storage.objects for select using (
  bucket_id = 'solicitudes' and exists (select 1 from public.needs n where n.status = 'abierta' and (n.photo_path = name or name = any(n.photo_paths))
    and exists (select 1 from public.services s where s.provider_id = auth.uid() and s.category = n.category)));

-- =====================================================================
-- v10 · Pestaña Cotizaciones: el proveedor ve solicitudes de su rubro,
-- cuántas cotizaciones lleva cada una y el estado de las suyas.
-- =====================================================================
alter table public.profiles add column if not exists needs_seen_at timestamptz not null default now();
alter table public.profiles add column if not exists quotes_seen_at timestamptz not null default now();
alter table public.notifications add column if not exists need_id uuid references public.needs(id) on delete cascade;

-- Aviso a los proveedores del rubro cuando llega una solicitud (máx. 50, primero los del mismo distrito)
create or replace function public.avisar_solicitud() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into notifications (user_id, icon, title, body, need_id)
  select distinct on (x.provider_id) x.provider_id, 'quote', 'Nueva solicitud: ' || coalesce(new.subcategory, new.category),
         coalesce(new.district, '') || ' · ' || coalesce(new.when_txt, '') || '. Envía tu cotización', new.id
  from (select s.provider_id, (s.district = new.district) as cerca from services s
        where s.category = new.category and s.is_active and s.provider_id <> new.client_id
        order by (s.district = new.district) desc limit 50) x;
  return new;
end $$;
drop trigger if exists t_avisar_solicitud on public.needs;
create trigger t_avisar_solicitud after insert on public.needs for each row execute function public.avisar_solicitud();

-- Solicitudes para el proveedor conectado (abiertas de su rubro + las que ya cotizó)
create or replace function public.solicitudes_para_mi() returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(r order by (r->>'abierta')::boolean desc, r->>'created_at' desc), '[]'::jsonb) from (
    select jsonb_build_object(
      'id', n.id, 'cat', n.category, 'sub', n.subcategory, 'desc', n.description, 'budget', n.budget, 'when', n.when_txt, 'slot', n.slot,
      'urgent', n.urgent, 'dist', n.district, 'status', n.status, 'created_at', n.created_at, 'abierta', n.status = 'abierta',
      'photos', n.photo_paths, 'max', n.max_quotes,
      'client', jsonb_build_object('name', split_part(p.full_name, ' ', 1) || case when split_part(p.full_name, ' ', 2) <> '' then ' ' || left(split_part(p.full_name, ' ', 2), 1) || '.' else '' end, 'seed', p.avatar_seed, 'g', p.gender, 'birth_year', p.birth_year),
      'quotes', (select count(*) from conversations c where c.need_id = n.id and exists (select 1 from messages m where m.conversation_id = c.id and m.kind = 'quote')),
      'nueva', n.created_at > (select needs_seen_at from profiles where id = auth.uid()),
      'chat', mc.id, 'chosen', n.chosen_conversation,
      'my_quote', (select m.data from messages m where m.conversation_id = mc.id and m.kind = 'quote' order by m.created_at desc limit 1)) r
    from needs n join profiles p on p.id = n.client_id
    left join conversations mc on mc.need_id = n.id and mc.provider_id = auth.uid()
    where n.client_id <> auth.uid()
      and exists (select 1 from services s where s.provider_id = auth.uid() and s.category = n.category)
      and (n.status = 'abierta' or mc.id is not null)
    limit 100) t;
$$;

-- =====================================================================
-- v11 · Comisión del 7% con saldo del proveedor, citas con seguimiento,
-- cancelaciones con motivo, cierre automático y bonos por metas.
-- Ya no se vende el WhatsApp: todo se coordina por el chat protegido.
-- =====================================================================
alter table public.plans add column if not exists saldo numeric(8,2) not null default 0;
insert into public.plans (id,name,audience,contacts,boost_hours,price,period_days,saldo) values
  ('r20','Recarga S/ 20','proveedor',0,0,20,null,20),
  ('r50','Recarga S/ 50','proveedor',0,0,50,null,52),
  ('r100','Recarga S/ 100','proveedor',0,0,100,null,106)
on conflict (id) do update set saldo = excluded.saldo, price = excluded.price;

create table if not exists public.wallets (
  user_id  uuid primary key references public.profiles(id) on delete cascade,
  saldo    numeric(10,2) not null default 0 check (saldo >= 0),
  retenido numeric(10,2) not null default 0 check (retenido >= 0),
  bienvenida boolean not null default false
);
create table if not exists public.wallet_movements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  monto numeric(10,2) not null, tipo text not null check (tipo in ('recarga','retencion','devolucion','cobro','bono','ajuste')),
  txt text, booking_id uuid references public.bookings(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.wallets enable row level security;
alter table public.wallet_movements enable row level security;
create policy "saldo: el mío" on public.wallets for select using (auth.uid() = user_id);
create policy "movimientos: los míos" on public.wallet_movements for select using (auth.uid() = user_id);

create or replace function public.mover_saldo(p_user uuid, p_monto numeric, p_tipo text, p_txt text, p_booking uuid default null) returns void
language plpgsql security definer set search_path = public as $$
begin
  insert into wallets (user_id) values (p_user) on conflict (user_id) do nothing;
  update wallets set saldo = saldo + p_monto where user_id = p_user;
  insert into wallet_movements (user_id, monto, tipo, txt, booking_id) values (p_user, p_monto, p_tipo, p_txt, p_booking);
end $$;
revoke execute on function public.mover_saldo(uuid, numeric, text, text, uuid) from public, anon, authenticated;

-- Recarga pagada -> suma saldo (usa el mismo flujo de pagos: Yape con código, QR o código de operación)
create or replace function public.recarga_pagada() returns trigger language plpgsql security definer set search_path = public as $$
declare p public.plans;
begin
  if new.status = 'pagado' and old.status is distinct from 'pagado' then
    select * into p from plans where id = new.plan_id;
    if p.saldo > 0 then perform mover_saldo(new.user_id, p.saldo, 'recarga', p.name, null); end if;
  end if;
  return new;
end $$;
drop trigger if exists t_recarga_pagada on public.plan_purchases;
create trigger t_recarga_pagada after update on public.plan_purchases for each row execute function public.recarga_pagada();

-- Saldo de bienvenida al publicar el primer anuncio
create or replace function public.saldo_bienvenida() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into wallets (user_id) values (new.provider_id) on conflict (user_id) do nothing;
  if not (select bienvenida from wallets where user_id = new.provider_id) then
    update wallets set bienvenida = true where user_id = new.provider_id;
    perform mover_saldo(new.provider_id, 10, 'bono', 'Saldo de bienvenida', null);
  end if;
  return new;
end $$;
drop trigger if exists t_saldo_bienvenida on public.services;
create trigger t_saldo_bienvenida after insert on public.services for each row execute function public.saldo_bienvenida();

-- Citas: comisión, viaje y cierre
alter table public.bookings drop constraint if exists bookings_status_check;
alter table public.bookings add constraint bookings_status_check check (status in ('pendiente','confirmada','en_camino','llego','terminada','cancelada','rechazada'));
alter table public.bookings add column if not exists district text;
alter table public.bookings add column if not exists fee numeric(10,2);
alter table public.bookings add column if not exists fee_status text check (fee_status in ('retenida','cobrada','devuelta'));
alter table public.bookings add column if not exists cancel_reason text;
alter table public.bookings add column if not exists cancelled_by text check (cancelled_by in ('cliente','proveedor'));
alter table public.bookings add column if not exists cancel_user uuid;
alter table public.bookings add column if not exists finished_at timestamptz;
alter table public.bookings add column if not exists auto_closed boolean not null default false;
alter table public.bookings add column if not exists trip_started_at timestamptz;
alter table public.bookings add column if not exists lat double precision;
alter table public.bookings add column if not exists lng double precision;
alter table public.bookings add column if not exists pos_at timestamptz;
alter table public.bookings add column if not exists client_rated boolean not null default false;
alter table public.bookings add column if not exists provider_rated boolean not null default false;

create or replace function public.aviso_cita(b public.bookings, p_msg text) returns void language plpgsql security definer set search_path = public as $$
begin
  if b.conversation_id is not null then insert into messages (conversation_id, kind, body) values (b.conversation_id, 'system', p_msg); end if;
end $$;

-- El proveedor confirma: se retiene el 7% de su saldo
create or replace function public.confirmar_cita(p_id uuid) returns void language plpgsql security definer set search_path = public as $$
declare b public.bookings; f numeric;
begin
  select * into b from bookings where id = p_id for update;
  if b.provider_id is distinct from auth.uid() then raise exception 'Solo quien ofrece el servicio confirma'; end if;
  if b.status <> 'pendiente' then raise exception 'La cita ya no está pendiente'; end if;
  f := round(b.total * 0.07, 2);
  insert into wallets (user_id) values (b.provider_id) on conflict (user_id) do nothing;
  if (select saldo from wallets where user_id = b.provider_id) < f then
    raise exception 'Necesitas S/ % de saldo para confirmar (7%% de S/ %). Recarga tu saldo.', f, b.total;
  end if;
  perform mover_saldo(b.provider_id, -f, 'retencion', 'Retención 7% · cita del ' || to_char(b.date, 'DD/MM'), b.id);
  update wallets set retenido = retenido + f where user_id = b.provider_id;
  update bookings set status = 'confirmada', fee = f, fee_status = 'retenida' where id = p_id;
  perform aviso_cita(b, 'Cita confirmada.');
  insert into notifications (user_id, icon, title, body, chat_id) values (b.client_id, 'cal', 'Cita confirmada', to_char(b.date, 'DD/MM') || ' · ' || b.slot, b.conversation_id);
end $$;

create or replace function public.viaje_cita(p_id uuid, p_paso text) returns void language plpgsql security definer set search_path = public as $$
declare b public.bookings;
begin
  select * into b from bookings where id = p_id;
  if b.provider_id is distinct from auth.uid() then raise exception 'No autorizado'; end if;
  if p_paso = 'camino' and b.status = 'confirmada' then
    update bookings set status = 'en_camino', trip_started_at = now() where id = p_id;
    perform aviso_cita(b, 'Va en camino. Puedes seguir su llegada en el Panel › Citas.');
    insert into notifications (user_id, icon, title, body, chat_id) values (b.client_id, 'truck', 'Va en camino', 'Síguelo en tiempo real', b.conversation_id);
  elsif p_paso = 'llegue' and b.status in ('confirmada','en_camino') then
    update bookings set status = 'llego', lat = null, lng = null where id = p_id;
    perform aviso_cita(b, 'Llegó al lugar. Cuando terminen, cualquiera de los dos puede marcar "Trabajo terminado".');
    insert into notifications (user_id, icon, title, body, chat_id) values (b.client_id, 'pin', 'Llegó a tu domicilio', '', b.conversation_id);
  end if;
end $$;

-- Ubicación en vivo del proveedor mientras va en camino (el cliente la lee de bookings)
create or replace function public.ubicacion_cita(p_id uuid, p_lat double precision, p_lng double precision) returns void language sql security definer set search_path = public as $$
  update bookings set lat = p_lat, lng = p_lng, pos_at = now() where id = p_id and provider_id = auth.uid() and status = 'en_camino';
$$;

-- Terminar: se cobra la comisión retenida y se revisan las metas del proveedor
create or replace function public.terminar_cita(p_id uuid, p_auto boolean default false) returns void language plpgsql security definer set search_path = public as $$
declare b public.bookings; hechos int; bono numeric;
begin
  select * into b from bookings where id = p_id for update;
  if not p_auto and auth.uid() not in (b.client_id, b.provider_id) then raise exception 'No autorizado'; end if;
  if b.status not in ('confirmada','en_camino','llego') then return; end if;
  update bookings set status = 'terminada', finished_at = now(), auto_closed = p_auto, fee_status = case when fee_status = 'retenida' then 'cobrada' else fee_status end where id = p_id;
  if b.fee_status = 'retenida' then
    update wallets set retenido = greatest(0, retenido - b.fee) where user_id = b.provider_id;
    insert into wallet_movements (user_id, monto, tipo, txt, booking_id) values (b.provider_id, 0, 'cobro', 'Comisión cobrada S/ ' || b.fee || ' · trabajo terminado', b.id);
  end if;
  select count(*) into hechos from bookings where provider_id = b.provider_id and status = 'terminada';
  bono := case hechos when 5 then 5 when 10 then 10 when 20 then 20 when 50 then 40 when 100 then 80 else 0 end;
  if bono > 0 then
    perform mover_saldo(b.provider_id, bono, 'bono', 'Bono por ' || hechos || ' trabajos terminados', b.id);
    insert into notifications (user_id, icon, title, body) values (b.provider_id, 'trophy', '¡Llegaste a ' || hechos || ' trabajos terminados!', 'Te regalamos S/ ' || bono || ' de saldo');
  end if;
  perform aviso_cita(b, case when p_auto then 'La cita se cerró sola como terminada (pasaron 2 días sin que nadie la cerrara).' else 'Trabajo terminado. ¡Califiquen la experiencia!' end);
end $$;

-- Cancelar con motivo: se devuelve la retención y queda registrado quién canceló
create or replace function public.cancelar_cita(p_id uuid, p_motivo text) returns void language plpgsql security definer set search_path = public as $$
declare b public.bookings; quien text;
begin
  select * into b from bookings where id = p_id for update;
  if auth.uid() not in (b.client_id, b.provider_id) then raise exception 'No autorizado'; end if;
  if b.status in ('terminada','cancelada','rechazada') then raise exception 'La cita ya está cerrada'; end if;
  if length(trim(coalesce(p_motivo, ''))) < 3 then raise exception 'Escribe el motivo de la cancelación'; end if;
  quien := case when auth.uid() = b.provider_id then 'proveedor' else 'cliente' end;
  update bookings set status = 'cancelada', cancel_reason = ocultar_contacto(trim(p_motivo)), cancelled_by = quien, cancel_user = auth.uid(),
    fee_status = case when fee_status = 'retenida' then 'devuelta' else fee_status end where id = p_id;
  if b.fee_status = 'retenida' then
    update wallets set retenido = greatest(0, retenido - b.fee) where user_id = b.provider_id;
    perform mover_saldo(b.provider_id, b.fee, 'devolucion', 'Devolución de retención · cita cancelada', b.id);
  end if;
  perform aviso_cita(b, 'Cita cancelada por ' || case quien when 'proveedor' then 'quien ofrece el servicio' else 'el cliente' end || '. Motivo: ' || ocultar_contacto(trim(p_motivo)));
  insert into notifications (user_id, icon, title, body, chat_id) values (case when quien = 'proveedor' then b.client_id else b.provider_id end, 'x', 'Cita cancelada', ocultar_contacto(trim(p_motivo)), b.conversation_id);
end $$;

-- Cierre automático: correr cada hora con pg_cron →  select cron.schedule('cerrar-citas', '7 * * * *', 'select public.cerrar_citas_vencidas()');
create or replace function public.cerrar_citas_vencidas() returns int language plpgsql security definer set search_path = public as $$
declare r record; n int := 0;
begin
  for r in select id from bookings where status in ('confirmada','en_camino','llego') and (date + time '21:00') + interval '48 hours' < now() loop
    perform terminar_cita(r.id, true); n := n + 1;
  end loop;
  return n;
end $$;
revoke execute on function public.cerrar_citas_vencidas() from public, anon, authenticated;

-- Intentos de compartir contacto (se cuentan en el trigger del chat)
alter table public.profiles add column if not exists contact_strikes int not null default 0;

-- Estadísticas de cada persona (para su panel y para el equipo)
create or replace view public.user_stats with (security_invoker = false) as
  select p.id as user_id,
    (select count(*) from bookings b where b.provider_id = p.id and b.status = 'terminada') as hechos,
    (select count(*) from bookings b where b.client_id = p.id and b.status = 'terminada') as contratados,
    (select count(*) from bookings b where b.cancel_user = p.id and b.cancelled_by = 'proveedor') as cancela_prov,
    (select count(*) from bookings b where b.cancel_user = p.id and b.cancelled_by = 'cliente') as cancela_cli,
    (select count(*) from bookings b where b.provider_id = p.id and b.status <> 'pendiente') as citas_prov,
    (select count(*) from bookings b where b.client_id = p.id) as citas_cli
  from profiles p;


-- Detector reforzado: números escritos en letras, separados por símbolos o letras, emojis 1️⃣, dígitos de ancho completo…
create or replace function public.normalizar_digitos(t text) returns text language plpgsql immutable as $$
declare x text := coalesce(t, '');
begin
  x := translate(x, '０１２３４５６７８９⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉①②③④⑤⑥⑦⑧⑨', '0123456789012345678901234567890123456789123456789');
  x := replace(x, E'️', ''); x := replace(x, E'⃣', '');
  -- primero se neutralizan los números permitidos (precios, horas, fechas, medidas) para no confundirlos con un teléfono
  x := regexp_replace(x, 's/\.?\s*\d+([.,]\d{1,2})?', 'S/#', 'gi');
  x := regexp_replace(x, '\m\d+([.,]\d{1,2})?\s*(soles?|lucas|mangos)\M', '#', 'gi');
  x := regexp_replace(x, '\m\d{1,2}(:\d{2})?\s*(am|pm|hrs?|horas?)\M', '#', 'gi');
  x := regexp_replace(x, '\m\d{1,2}:\d{2}\M', '#', 'g');
  x := regexp_replace(x, '\m\d{1,2}/\d{1,2}(/\d{2,4})?\M', '#', 'g');
  x := regexp_replace(x, '\m\d+([.,]\d+)?\s*(m2|mts?|metros?|cm|mm|kg|km|min|minutos|cuartos?|pisos?|años?|personas|dias?|días?|semanas?|meses|veces|unidades|m)\M', '#', 'gi');
  -- después, las palabras-número se vuelven dígitos
  x := regexp_replace(x, '\m(cero|zero|sero)\M', '0', 'gi');   x := regexp_replace(x, '\m(uno|una|un)\M', '1', 'gi');
  x := regexp_replace(x, '\mdos\M', '2', 'gi');                x := regexp_replace(x, '\mtres\M', '3', 'gi');
  x := regexp_replace(x, '\m(cuatro|kuatro)\M', '4', 'gi');    x := regexp_replace(x, '\m(cinco|sinco|zinco)\M', '5', 'gi');
  x := regexp_replace(x, '\m(seis|seys)\M', '6', 'gi');        x := regexp_replace(x, '\m(siete|siet)\M', '7', 'gi');
  x := regexp_replace(x, '\m(ocho|oxo)\M', '8', 'gi');         x := regexp_replace(x, '\m(nueve|nuebe|nueb)\M', '9', 'gi');
  return x;
end $$;

create or replace function public.ocultar_contacto(t text) returns text language plpgsql immutable as $$
declare x text := coalesce(t, ''); n text; o constant text := '[dato de contacto oculto]';
begin
  x := regexp_replace(x, '(?:https?://|www\.)\S+|\m(?:wa\.me|t\.me|instagram\.com|facebook\.com|fb\.me|tiktok\.com|m\.me)/?\S*', o, 'gi');
  x := regexp_replace(x, '[[:alnum:]_.+-]+\s*(?:@|\(at\)|\marroba\M)\s*[[:alnum:]_-]+\s*(?:\.|\mpunto\M)\s*[a-z]{2,}(?:\.[a-z]{2,})?', o, 'gi');
  x := regexp_replace(x, '\m(?:whats?app|whatsap|wsp|wasap|watsap|guasap|telegram|tlgm|insta(?:gram)?|ig|tik\s?tok|facebook|face|fb|signal|messenger|gmail|hotmail|outlook)\M\s*(?:es|:|=|->|al|como)?\s*@?[[:alnum:]_.-]{3,}', o, 'gi');
  x := regexp_replace(x, '@[[:alnum:]_.]{3,}', o, 'g');
  -- 7 o más dígitos (o palabras-número) con 3 caracteres o menos entre ellos
  n := normalizar_digitos(x);
  if n ~ '\d(?:[^\d#]{0,3}\d){6,}' then
    return regexp_replace(n, '\d(?:[^\d#]{0,3}\d){6,}', o, 'g');   -- se devuelve la versión normalizada, con el número tapado
  end if;
  return x;
end $$;

-- Mensajes en partes ("987" / "654" / "321"): se suman los mensajes cortos recientes del mismo remitente
create or replace function public.antes_mensaje() returns trigger language plpgsql security definer set search_path = public as $$
declare c public.conversations; limpio text; d int; total int := 0; r record; ids uuid[] := '{}';
begin
  select * into c from conversations where id = new.conversation_id;
  if new.kind <> 'system' then
    if auth.uid() is null or auth.uid() not in (c.client_id, c.provider_id) then raise exception 'No participas en esta conversación'; end if;
    new.sender_id := auth.uid();
    if new.kind = 'quote' and auth.uid() <> c.provider_id then raise exception 'Solo quien ofrece el servicio puede cotizar'; end if;
  end if;
  if new.body is not null then
    limpio := ocultar_contacto(new.body); new.masked := limpio <> new.body; new.body := limpio;
    if not new.masked and new.kind = 'text' then
      d := length(regexp_replace(normalizar_digitos(new.body), '\D', '', 'g'));
      if d >= 2 and length(regexp_replace(normalizar_digitos(new.body), '[^a-záéíóúñ]', '', 'gi')) <= 4 then
        total := d;
        for r in select id, body from messages where conversation_id = new.conversation_id and sender_id = auth.uid() and kind = 'text' and created_at > now() - interval '15 minutes' order by created_at desc limit 8 loop
          if length(regexp_replace(normalizar_digitos(r.body), '\D', '', 'g')) >= 2 and length(regexp_replace(normalizar_digitos(r.body), '[^a-záéíóúñ]', '', 'gi')) <= 4 then
            total := total + length(regexp_replace(normalizar_digitos(r.body), '\D', '', 'g')); ids := ids || r.id;
          end if;
        end loop;
        if total >= 7 then
          update messages set body = '[dato de contacto oculto]', masked = true where id = any(ids);
          new.body := '[dato de contacto oculto]'; new.masked := true;
        end if;
      end if;
    end if;
    if new.masked then update profiles set contact_strikes = contact_strikes + 1 where id = auth.uid(); end if;
  end if;
  if new.kind = 'quote' then
    new.data := jsonb_build_object('amount', (new.data->>'amount')::numeric, 'detail', ocultar_contacto(new.data->>'detail'), 'status', 'pendiente');
  end if;
  return new;
end $$;

-- Aviso del sistema cuando se oculta algo (texto nuevo, sin hablar de WhatsApp pagado)
create or replace function public.despues_mensaje() returns trigger language plpgsql security definer set search_path = public as $$
declare c public.conversations; otro uuid; quien text; strikes int;
begin
  update conversations set updated_at = now() where id = new.conversation_id returning * into c;
  if new.kind = 'system' then return new; end if;
  otro := case when new.sender_id = c.client_id then c.provider_id else c.client_id end;
  select split_part(full_name, ' ', 1), contact_strikes into quien, strikes from profiles where id = new.sender_id;
  if new.masked then
    insert into messages (conversation_id, kind, body) values (new.conversation_id, 'system',
      case when strikes >= 3 then 'SaveDay ocultó otro dato de contacto. Compartir teléfonos o redes va contra las reglas y puede suspender tu cuenta.'
           else 'SaveDay ocultó un dato de contacto. Coordinen todo por este chat: así la cita queda protegida.' end);
  end if;
  insert into notifications (user_id, icon, title, body, chat_id) values (otro,
    case new.kind when 'quote' then 'quote' when 'booking' then 'cal' when 'image' then 'img' else 'chat' end,
    case new.kind when 'quote' then 'Nueva cotización de ' || quien when 'booking' then 'Nueva cita de ' || quien when 'image' then quien || ' envió una foto' else 'Nuevo mensaje de ' || quien end,
    case new.kind when 'quote' then 'S/ ' || (new.data->>'amount') when 'image' then 'Toca para verla' else left(coalesce(new.body, ''), 60) end, new.conversation_id);
  return new;
end $$;

-- =====================================================================
-- v11.1 · Detector más estricto: palabras-número pegadas a dígitos
-- ("nueve5unodos3421", "nuevero99as4822"), 8+ dígitos sueltos en un mismo
-- mensaje, o 5+ si habla de número/celular/WhatsApp. Los precios, horas y
-- fechas se protegen con dígitos "volados" (⁰¹²…) y se restauran al final.
-- =====================================================================
create or replace function public.normalizar_digitos(t text) returns text language plpgsql immutable as $$
declare x text := coalesce(t, ''); m text; w text; nw text;
  seguros text[] := array[
    's/\.?\s*\d+([.,]\d{1,2})?',
    '\m\d+([.,]\d{1,2})?\s*(soles?|lucas|mangos)\M',
    '\m\d{1,2}(:\d{2})?\s*(am|pm|hrs?|horas?)\M',
    '\m\d{1,2}:\d{2}\M',
    '\m\d{1,2}/\d{1,2}(/\d{2,4})?\M',
    '\m\d+([.,]\d+)?\s*(m2|mts?|metros?|cm|mm|kg|km|min|minutos|cuartos?|pisos?|años?|personas|dias?|días?|semanas?|meses|veces|unidades|m)\M'];
  pat text;
begin
  x := translate(x, '０１２３４５６７８９⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉①②③④⑤⑥⑦⑧⑨', '0123456789012345678901234567890123456789123456789');
  x := replace(x, E'️', ''); x := replace(x, E'⃣', '');
  -- números permitidos: sus dígitos pasan a "volados" para que no cuenten
  foreach pat in array seguros loop
    for m in select r[1] from regexp_matches(x, '(' || pat || ')', 'gi') as r loop
      x := replace(x, m, translate(m, '0123456789', '⁰¹²³⁴⁵⁶⁷⁸⁹'));
    end loop;
  end loop;
  -- palabras pegadas con algún dígito (o con 3+ palabras-número): se convierten las raíces que traen dentro
  for w in select r[1] from regexp_matches(x, '([[:alpha:][:digit:]]+)', 'g') as r loop
    if w ~ '\d' or (select count(*) from regexp_matches(lower(w), '(cero|uno|una|dos|tres|cuatr|cinc|sinco|seis|siet|ocho|nuev|nueb)', 'g')) >= 3 then
      nw := regexp_replace(w, '(cero|sero|zero)', '0', 'gi'); nw := regexp_replace(nw, '(uno|una)', '1', 'gi'); nw := regexp_replace(nw, 'dos', '2', 'gi');
      nw := regexp_replace(nw, 'tres', '3', 'gi'); nw := regexp_replace(nw, '(cuatro|cuatr|kuatro)', '4', 'gi'); nw := regexp_replace(nw, '(cinco|cinc|sinco)', '5', 'gi');
      nw := regexp_replace(nw, '(seis|seys)', '6', 'gi'); nw := regexp_replace(nw, '(siete|siet)', '7', 'gi'); nw := regexp_replace(nw, '(ocho|oxo)', '8', 'gi');
      nw := regexp_replace(nw, '(nueve|nuebe|nuev|nueb)', '9', 'gi');
      if nw <> w then x := replace(x, w, nw); end if;
    end if;
  end loop;
  -- palabras-número sueltas
  x := regexp_replace(x, '\m(cero|zero|sero)\M', '0', 'gi');   x := regexp_replace(x, '\m(uno|una|un)\M', '1', 'gi');
  x := regexp_replace(x, '\mdos\M', '2', 'gi');                x := regexp_replace(x, '\mtres\M', '3', 'gi');
  x := regexp_replace(x, '\m(cuatro|kuatro)\M', '4', 'gi');    x := regexp_replace(x, '\m(cinco|sinco|zinco)\M', '5', 'gi');
  x := regexp_replace(x, '\m(seis|seys)\M', '6', 'gi');        x := regexp_replace(x, '\m(siete|siet)\M', '7', 'gi');
  x := regexp_replace(x, '\m(ocho|oxo)\M', '8', 'gi');         x := regexp_replace(x, '\m(nueve|nuebe|nueb)\M', '9', 'gi');
  return x;
end $$;

create or replace function public.ocultar_contacto(t text) returns text language plpgsql immutable as $$
declare x text := coalesce(t, ''); n text; o constant text := '[dato de contacto oculto]'; total int; pide boolean;
begin
  x := regexp_replace(x, '(?:https?://|www\.)\S+|\m(?:wa\.me|t\.me|instagram\.com|facebook\.com|fb\.me|tiktok\.com|m\.me)/?\S*', o, 'gi');
  x := regexp_replace(x, '[[:alnum:]_.+-]+\s*(?:@|\(at\)|\marroba\M)\s*[[:alnum:]_-]+\s*(?:\.|\mpunto\M)\s*[a-z]{2,}(?:\.[a-z]{2,})?', o, 'gi');
  x := regexp_replace(x, '\m(?:whats?app|whatsap|wsp|wasap|watsap|guasap|telegram|tlgm|insta(?:gram)?|ig|tik\s?tok|facebook|face|fb|signal|messenger|gmail|hotmail|outlook)\M\s*(?:es|:|=|->|al|como)?\s*@?[[:alnum:]_.-]{3,}', o, 'gi');
  x := regexp_replace(x, '@[[:alnum:]_.]{3,}', o, 'g');
  n := normalizar_digitos(x);
  total := length(regexp_replace(n, '\D', '', 'g'));
  pide := n ~* '(n[uú]mero|nro|\mcel|celular|tel[eé]fono|telf|fono|whats|wsp|wasap|ll[aá]ma|escr[ií]b|contacto|marca|agrega)';
  if n ~ '\d(?:\D{0,3}\d){6,}' or n ~ '[[:alpha:][:digit:]]*(?:\d[[:alpha:][:digit:]]*){6,}' or total >= 8 or (pide and total >= 5) then
    n := regexp_replace(n, '[[:alpha:][:digit:]]*(?:\d[[:alpha:][:digit:]]*){6,}', o, 'g');
    n := regexp_replace(n, '\d(?:\D{0,3}\d){6,}', o, 'g');
    if n ~ '\d' and (total >= 8 or (pide and total >= 5)) then n := regexp_replace(n, '\d+', o, 'g'); end if;
    return translate(n, '⁰¹²³⁴⁵⁶⁷⁸⁹', '0123456789');
  end if;
  return x;
end $$;

-- v11.2 · Ubicación aproximada de la solicitud (para avisar a los proveedores más cercanos)
alter table public.needs add column if not exists lat double precision;
alter table public.needs add column if not exists lng double precision;

-- =====================================================================
-- v12 · Las 13 mejoras del modelo de datos
--  1 reseñas ligadas a la cita        8 disponibilidad del proveedor
--  2 reclamos ("no vino")             9 fotos de la solicitud como tabla
--  3 cotizaciones como tabla         10 metas y logros
--  4 historial de cada cita          11 bloqueos
--  5 categorías y subcategorías      12 referidos
--  6 distritos (ubigeo)              13 comprobantes de recargas
--  7 zonas que atiende el proveedor
-- =====================================================================

-- 5 · Categorías y subcategorías (antes eran texto suelto)
create table if not exists public.categorias (
  id text primary key, nombre text not null, icono text, color text,
  comision numeric(4,3),                      -- null = usa la comisión general (7%)
  activa boolean not null default true, orden int not null default 0
);
create table if not exists public.subcategorias (
  id serial primary key, categoria_id text not null references public.categorias(id) on update cascade,
  nombre text not null, activa boolean not null default true, orden int not null default 0,
  unique (categoria_id, nombre)
);
insert into public.categorias (id, nombre, icono, color, orden) values
  ('hogar','Hogar y limpieza','home','#D97706',1),('belleza','Belleza y cuidado personal','spark','#DB2777',2),
  ('cocina','Cocina y gastronomía','chef','#EA580C',3),('construccion','Construcción y reparaciones','hammer','#A16207',4),
  ('educacion','Educación y apoyo académico','cap','#2563EB',5),('eventos','Eventos y personal temporal','glass','#7C3AED',6),
  ('salud','Salud y enfermería','pulse','#059669',7),('mandados','Mandados, compras y trámites','bag','#0891B2',8),
  ('transporte','Transporte y carga','truck','#4F46E5',9),('automotriz','Automotriz','car','#DC2626',10),
  ('manualidades','Manualidades y creatividad','scissors','#C026D3',11),('costura','Confección y costura','shirt','#E11D48',12),
  ('cerrajeria','Cerrajería','key','#475569',13),('reciclaje','Reciclaje y retiro de objetos','trash','#16A34A',14)
on conflict (id) do update set nombre = excluded.nombre, icono = excluded.icono, color = excluded.color, orden = excluded.orden;
insert into public.subcategorias (categoria_id, nombre, orden)
select c, s, o from (values
  ('hogar','Limpieza del hogar',1),('hogar','Lavado de ropa',2),('hogar','Lavado de zapatillas',3),('hogar','Lavado y planchado de prendas',4),('hogar','Gasfitería',5),('hogar','Reparaciones y mantenimiento del hogar',6),('hogar','Cuidado de niños',7),('hogar','Jardinería',8),
  ('belleza','Corte de cabello',1),('belleza','Tintes y retoque de raíces',2),('belleza','Hidratación capilar',3),('belleza','Peinados',4),('belleza','Manicure y pedicure',5),('belleza','Pestañas',6),('belleza','Estilismo a domicilio',7),
  ('cocina','Cocina a domicilio',1),('cocina','Ayudante de cocina',2),('cocina','Preparación de alimentos',3),('cocina','Apoyo en preparación de eventos',4),('cocina','Ayudante de repostería',5),
  ('construccion','Construcción y obras',1),('construccion','Obreros y ayudantes de construcción',2),('construccion','Pintores',3),('construccion','Carpintería',4),('construccion','Electricista',5),('construccion','Técnicos de electrodomésticos',6),('construccion','Técnico de PC',7),
  ('educacion','Profesores a domicilio',1),('educacion','Reforzamiento escolar',2),('educacion','Apoyo en tareas y proyectos escolares',3),('educacion','Clases particulares',4),('educacion','Pre-U',5),('educacion','Inglés',6),('educacion','Quechua',7),('educacion','Música',8),
  ('eventos','Mozos para eventos',1),('eventos','Vendedoras',2),('eventos','Personal de atención al cliente',3),('eventos','Personal de apoyo para campañas',4),('eventos','Ayudantes de cocina para eventos',5),
  ('salud','Enfermería a domicilio',1),('salud','Aplicación de inyectables',2),('salud','Curaciones',3),('salud','Atención y cuidados básicos de enfermería',4),('salud','Psicología',5),('salud','Nutrición',6),
  ('mandados','Compras en mercados',1),('mandados','Compras de supermercado',2),('mandados','Recojo y entrega de documentos',3),('mandados','Trámites documentarios',4),('mandados','Gestiones y diligencias personales',5),('mandados','Recojo de encargos',6),
  ('transporte','Carga y descarga de cajas',1),('transporte','Ayudantes de mudanza',2),('transporte','Traslado de objetos',3),('transporte','Reparto de encargos',4),('transporte','Apoyo en almacenes',5),
  ('automotriz','Lavado de autos',1),('automotriz','Limpieza interior de vehículos',2),('automotriz','Lavado de motos',3),('automotriz','Limpieza y detallado automotriz',4),
  ('manualidades','Trabajos escolares y maquetas',1),('manualidades','Cartas personalizadas',2),('manualidades','Arreglos y detalles',3),('manualidades','Regalos personalizados',4),('manualidades','Manualidades',5),('manualidades','Decoración artesanal',6),
  ('costura','Costura de prendas',1),('costura','Arreglos de ropa',2),('costura','Cambio de cierres',3),('costura','Ajustes y entallados',4),('costura','Confección personalizada',5),
  ('cerrajeria','Apertura de cerraduras con autorización',1),('cerrajeria','Cambio de chapas',2),('cerrajeria','Reparación de cerraduras',3),('cerrajeria','Duplicado y programación de llaves',4),
  ('reciclaje','Chatarreros',1),('reciclaje','Recojo de fierros',2),('reciclaje','Retiro de electrodomésticos antiguos',3),('reciclaje','Recojo de muebles en desuso',4),('reciclaje','Retiro de objetos voluminosos',5)
) v(c, s, o) on conflict (categoria_id, nombre) do nothing;
alter table public.categorias enable row level security;
alter table public.subcategorias enable row level security;
create policy "categorías: públicas" on public.categorias for select using (true);
create policy "subcategorías: públicas" on public.subcategorias for select using (true);
-- El texto de categoría pasa a ser clave foránea (ya no hace falta el check con la lista fija)
alter table public.services drop constraint if exists services_category_check;
alter table public.services drop constraint if exists services_category_fk;
alter table public.services add constraint services_category_fk foreign key (category) references public.categorias(id) on update cascade;
alter table public.services add column if not exists subcategory_id int references public.subcategorias(id);
alter table public.needs add column if not exists subcategory_id int references public.subcategorias(id);
alter table public.needs drop constraint if exists needs_category_fk;
alter table public.needs add constraint needs_category_fk foreign key (category) references public.categorias(id) on update cascade;
create or replace function public.poner_subcategoria() returns trigger language plpgsql as $$
begin
  if new.subcategory is not null then
    select id into new.subcategory_id from subcategorias where categoria_id = new.category and nombre = new.subcategory;
  end if;
  return new;
end $$;
drop trigger if exists t_sub_services on public.services;
create trigger t_sub_services before insert or update of category, subcategory on public.services for each row execute function public.poner_subcategoria();
drop trigger if exists t_sub_needs on public.needs;
create trigger t_sub_needs before insert or update of category, subcategory on public.needs for each row execute function public.poner_subcategoria();

-- 6 · Distritos (ubigeo INEI en Lima y Callao; en regiones se usa la ciudad)
create table if not exists public.distritos (
  nombre text primary key,                    -- como se muestra en la app: 'Lurín', 'Arequipa · Cercado'
  ubigeo text unique, provincia text, departamento text, lat double precision, lng double precision
);
insert into public.distritos (nombre, ubigeo, provincia, departamento, lat, lng) values
  ('Cercado de Lima','150101','Lima','Lima',-12.0464,-77.0428),('Ancón','150102','Lima','Lima',-11.773,-77.176),('Ate','150103','Lima','Lima',-12.026,-76.920),
  ('Barranco','150104','Lima','Lima',-12.1497,-77.0216),('Breña','150105','Lima','Lima',-12.059,-77.051),('Carabayllo','150106','Lima','Lima',-11.850,-77.030),
  ('Chaclacayo','150107','Lima','Lima',-11.975,-76.770),('Chorrillos','150108','Lima','Lima',-12.169,-77.015),('Cieneguilla','150109','Lima','Lima',-12.110,-76.810),
  ('Comas','150110','Lima','Lima',-11.933,-77.050),('El Agustino','150111','Lima','Lima',-12.043,-76.997),('Independencia','150112','Lima','Lima',-11.993,-77.054),
  ('Jesús María','150113','Lima','Lima',-12.078,-77.045),('La Molina','150114','Lima','Lima',-12.079,-76.942),('La Victoria','150115','Lima','Lima',-12.073,-77.016),
  ('Lince','150116','Lima','Lima',-12.085,-77.035),('Los Olivos','150117','Lima','Lima',-11.970,-77.070),('Lurigancho-Chosica','150118','Lima','Lima',-11.937,-76.697),
  ('Lurín','150119','Lima','Lima',-12.274,-76.870),('Magdalena del Mar','150120','Lima','Lima',-12.091,-77.069),('Pueblo Libre','150121','Lima','Lima',-12.074,-77.063),
  ('Miraflores','150122','Lima','Lima',-12.1211,-77.0297),('Pachacámac','150123','Lima','Lima',-12.230,-76.860),('Pucusana','150124','Lima','Lima',-12.481,-76.797),
  ('Puente Piedra','150125','Lima','Lima',-11.866,-77.075),('Punta Hermosa','150126','Lima','Lima',-12.335,-76.823),('Punta Negra','150127','Lima','Lima',-12.366,-76.795),
  ('Rímac','150128','Lima','Lima',-12.029,-77.036),('San Bartolo','150129','Lima','Lima',-12.389,-76.779),('San Borja','150130','Lima','Lima',-12.108,-77.0025),
  ('San Isidro','150131','Lima','Lima',-12.097,-77.0365),('San Juan de Lurigancho','150132','Lima','Lima',-11.980,-77.000),('San Juan de Miraflores','150133','Lima','Lima',-12.157,-76.973),
  ('San Luis','150134','Lima','Lima',-12.075,-76.995),('San Martín de Porres','150135','Lima','Lima',-12.010,-77.085),('San Miguel','150136','Lima','Lima',-12.077,-77.090),
  ('Santa Anita','150137','Lima','Lima',-12.046,-76.966),('Santa María del Mar','150138','Lima','Lima',-12.405,-76.774),('Santa Rosa','150139','Lima','Lima',-11.799,-77.165),
  ('Santiago de Surco','150140','Lima','Lima',-12.1459,-76.9915),('Surquillo','150141','Lima','Lima',-12.112,-77.020),('Villa El Salvador','150142','Lima','Lima',-12.213,-76.937),
  ('Villa María del Triunfo','150143','Lima','Lima',-12.162,-76.938),
  ('Callao','070101','Callao','Callao',-12.056,-77.118),('Bellavista','070102','Callao','Callao',-12.062,-77.106),('Carmen de la Legua','070103','Callao','Callao',-12.040,-77.091),
  ('La Perla','070104','Callao','Callao',-12.068,-77.114),('La Punta','070105','Callao','Callao',-12.072,-77.165),('Ventanilla','070106','Callao','Callao',-11.875,-77.130),('Mi Perú','070107','Callao','Callao',-11.854,-77.123),
  ('Amazonas · Chachapoyas',null,'Chachapoyas','Amazonas',-6.231,-77.869),('Áncash · Huaraz',null,'Huaraz','Áncash',-9.528,-77.528),('Áncash · Chimbote',null,'Santa','Áncash',-9.075,-78.594),
  ('Apurímac · Abancay',null,'Abancay','Apurímac',-13.634,-72.881),('Arequipa · Cercado',null,'Arequipa','Arequipa',-16.3989,-71.535),('Ayacucho · Huamanga',null,'Huamanga','Ayacucho',-13.160,-74.225),
  ('Cajamarca · Cajamarca',null,'Cajamarca','Cajamarca',-7.164,-78.500),('Cusco · Cercado',null,'Cusco','Cusco',-13.532,-71.967),('Cusco · Wanchaq',null,'Cusco','Cusco',-13.526,-71.967),
  ('Huancavelica · Huancavelica',null,'Huancavelica','Huancavelica',-12.787,-74.973),('Huánuco · Huánuco',null,'Huánuco','Huánuco',-9.930,-76.242),('Ica · Ica',null,'Ica','Ica',-14.068,-75.726),
  ('Ica · Chincha',null,'Chincha','Ica',-13.418,-76.132),('Junín · Huancayo',null,'Huancayo','Junín',-12.065,-75.205),('La Libertad · Trujillo',null,'Trujillo','La Libertad',-8.112,-79.029),
  ('Lambayeque · Chiclayo',null,'Chiclayo','Lambayeque',-6.771,-79.841),('Lima provincias · Huacho',null,'Huaura','Lima',-11.107,-77.605),('Lima provincias · Cañete',null,'Cañete','Lima',-13.078,-76.388),
  ('Lima provincias · Huaral',null,'Huaral','Lima',-11.495,-77.208),('Loreto · Iquitos',null,'Maynas','Loreto',-3.749,-73.253),('Madre de Dios · Puerto Maldonado',null,'Tambopata','Madre de Dios',-12.593,-69.189),
  ('Moquegua · Moquegua',null,'Mariscal Nieto','Moquegua',-17.194,-70.935),('Moquegua · Ilo',null,'Ilo','Moquegua',-17.640,-71.338),('Pasco · Cerro de Pasco',null,'Pasco','Pasco',-10.683,-76.256),
  ('Piura · Piura',null,'Piura','Piura',-5.195,-80.632),('Puno · Puno',null,'Puno','Puno',-15.840,-70.022),('Puno · Juliaca',null,'San Román','Puno',-15.500,-70.133),
  ('San Martín · Tarapoto',null,'San Martín','San Martín',-6.487,-76.360),('San Martín · Moyobamba',null,'Moyobamba','San Martín',-6.034,-76.972),('Tacna · Tacna',null,'Tacna','Tacna',-18.006,-70.246),
  ('Tumbes · Tumbes',null,'Tumbes','Tumbes',-3.567,-80.451),('Ucayali · Pucallpa',null,'Coronel Portillo','Ucayali',-8.379,-74.554),('Online',null,null,null,null,null)
on conflict (nombre) do nothing;
alter table public.distritos enable row level security;
create policy "distritos: públicos" on public.distritos for select using (true);
alter table public.services drop constraint if exists services_district_fk;
alter table public.services add constraint services_district_fk foreign key (district) references public.distritos(nombre) on update cascade;
alter table public.needs drop constraint if exists needs_district_fk;
alter table public.needs add constraint needs_district_fk foreign key (district) references public.distritos(nombre) on update cascade;
alter table public.bookings drop constraint if exists bookings_district_fk;
alter table public.bookings add constraint bookings_district_fk foreign key (district) references public.distritos(nombre) on update cascade;
alter table public.profiles drop constraint if exists profiles_district_fk;
alter table public.profiles add constraint profiles_district_fk foreign key (district) references public.distritos(nombre) on update cascade;
create or replace function public.km(a_lat double precision, a_lng double precision, b_lat double precision, b_lng double precision) returns double precision language sql immutable as $$
  select 2 * 6371 * asin(sqrt(power(sin(radians(b_lat - a_lat) / 2), 2) + cos(radians(a_lat)) * cos(radians(b_lat)) * power(sin(radians(b_lng - a_lng) / 2), 2)));
$$;

-- 7 · Zonas que atiende cada proveedor (si no marca ninguna, se usa su distrito y hasta 10 km)
create table if not exists public.zonas_proveedor (
  provider_id uuid references public.profiles(id) on delete cascade,
  distrito text references public.distritos(nombre) on update cascade,
  primary key (provider_id, distrito)
);
alter table public.zonas_proveedor enable row level security;
create policy "zonas: públicas" on public.zonas_proveedor for select using (true);
create policy "zonas: las mías" on public.zonas_proveedor for all using (auth.uid() = provider_id) with check (auth.uid() = provider_id);
create or replace function public.atiende_en(p_provider uuid, p_distrito text) returns boolean language sql stable security definer set search_path = public as $$
  select case when exists (select 1 from zonas_proveedor where provider_id = p_provider)
    then exists (select 1 from zonas_proveedor where provider_id = p_provider and distrito = p_distrito)
    else coalesce((select bool_or(s.district = p_distrito or coalesce(km(a.lat, a.lng, b.lat, b.lng), 999) <= 10)
                   from services s left join distritos a on a.nombre = s.district left join distritos b on b.nombre = p_distrito
                   where s.provider_id = p_provider), true) end;
$$;

-- 8 · Disponibilidad semanal (reemplaza days/hours de services) y franjas ocupadas
create table if not exists public.disponibilidad (
  id serial primary key, provider_id uuid not null references public.profiles(id) on delete cascade,
  dia int not null check (dia between 0 and 6), desde time not null, hasta time not null check (hasta > desde),
  unique (provider_id, dia, desde)
);
alter table public.disponibilidad enable row level security;
create policy "disponibilidad: pública" on public.disponibilidad for select using (true);
create policy "disponibilidad: la mía" on public.disponibilidad for all using (auth.uid() = provider_id) with check (auth.uid() = provider_id);
-- Franjas ya tomadas de un proveedor en una fecha (sin datos del cliente)
create or replace function public.franjas_ocupadas(p_provider uuid, p_fecha date) returns setof text language sql stable security definer set search_path = public as $$
  select slot from bookings where provider_id = p_provider and date = p_fecha and status in ('pendiente','confirmada','en_camino','llego');
$$;
-- Nadie puede tener dos citas activas en la misma franja
create unique index if not exists una_cita_por_franja on public.bookings (provider_id, date, slot) where status in ('pendiente','confirmada','en_camino','llego');

-- 3 · Cotizaciones como tabla (el globo del chat sigue en messages y apunta aquí)
create table if not exists public.cotizaciones (
  id uuid primary key default gen_random_uuid(),
  need_id uuid references public.needs(id) on delete cascade,
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  message_id uuid unique references public.messages(id) on delete cascade,
  provider_id uuid not null references public.profiles(id) on delete cascade,
  client_id uuid not null references public.profiles(id) on delete cascade,
  monto numeric(10,2) not null check (monto > 0), detalle text,
  estado text not null default 'pendiente' check (estado in ('pendiente','aceptada','rechazada')),
  created_at timestamptz not null default now(), respondida_at timestamptz
);
create index if not exists cotizaciones_need on public.cotizaciones (need_id);
alter table public.cotizaciones enable row level security;
create policy "cotizaciones: las partes" on public.cotizaciones for select using (auth.uid() in (provider_id, client_id));
-- Se llena solo cuando alguien envía o responde una cotización en el chat
create or replace function public.sync_cotizacion() returns trigger language plpgsql security definer set search_path = public as $$
declare c public.conversations;
begin
  if new.kind <> 'quote' then return new; end if;
  select * into c from conversations where id = new.conversation_id;
  insert into cotizaciones (need_id, conversation_id, message_id, provider_id, client_id, monto, detalle, estado)
  values (c.need_id, c.id, new.id, c.provider_id, c.client_id, (new.data->>'amount')::numeric, new.data->>'detail', coalesce(new.data->>'status', 'pendiente'))
  on conflict (message_id) do update set estado = excluded.estado, respondida_at = case when excluded.estado <> 'pendiente' then now() end;
  return new;
end $$;
drop trigger if exists t_sync_cotizacion on public.messages;
create trigger t_sync_cotizacion after insert or update of data on public.messages for each row execute function public.sync_cotizacion();
-- Tasa de aceptación de cada proveedor
create or replace view public.tasa_cotizaciones as
  select provider_id, count(*) as enviadas, count(*) filter (where estado = 'aceptada') as aceptadas,
         round(100.0 * count(*) filter (where estado = 'aceptada') / nullif(count(*), 0)) as tasa
  from public.cotizaciones group by provider_id;

-- 4 · Historial de cada cita (quién cambió qué y cuándo; también los puntos del viaje)
create table if not exists public.cita_eventos (
  id bigserial primary key, booking_id uuid not null references public.bookings(id) on delete cascade,
  estado text not null, por uuid references public.profiles(id) on delete set null,
  lat double precision, lng double precision, nota text, created_at timestamptz not null default now()
);
create index if not exists cita_eventos_booking on public.cita_eventos (booking_id, created_at);
alter table public.cita_eventos enable row level security;
create policy "eventos: las partes" on public.cita_eventos for select using (exists (select 1 from public.bookings b where b.id = booking_id and auth.uid() in (b.client_id, b.provider_id)));
create or replace function public.registrar_evento() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into cita_eventos (booking_id, estado, por) values (new.id, new.status, auth.uid());
  elsif new.status is distinct from old.status then
    insert into cita_eventos (booking_id, estado, por, nota) values (new.id, new.status, auth.uid(), new.cancel_reason);
  elsif new.lat is distinct from old.lat and new.lat is not null
        and coalesce((select max(created_at) from cita_eventos where booking_id = new.id and estado = 'posicion'), 'epoch') < now() - interval '1 minute' then
    insert into cita_eventos (booking_id, estado, por, lat, lng) values (new.id, 'posicion', auth.uid(), new.lat, new.lng);
  end if;
  return new;
end $$;
drop trigger if exists t_registrar_evento on public.bookings;
create trigger t_registrar_evento after insert or update on public.bookings for each row execute function public.registrar_evento();

-- 1 · Reseñas ligadas a una cita terminada (una por persona y cita)
alter table public.reviews add column if not exists booking_id uuid references public.bookings(id) on delete set null;
alter table public.client_reviews add column if not exists booking_id uuid references public.bookings(id) on delete set null;
alter table public.reviews drop constraint if exists reviews_author_id_provider_id_key;
alter table public.client_reviews drop constraint if exists client_reviews_provider_id_client_id_key;
create unique index if not exists una_resena_por_cita on public.reviews (author_id, booking_id);
create unique index if not exists una_resena_cliente_por_cita on public.client_reviews (provider_id, booking_id);
create or replace function public.resena_valida() returns trigger language plpgsql security definer set search_path = public as $$
declare b public.bookings;
begin
  select * into b from bookings where id = new.booking_id;
  if b.id is null or b.status <> 'terminada' then raise exception 'Solo se puede calificar una cita terminada'; end if;
  if tg_table_name = 'reviews' then
    if b.client_id <> new.author_id or b.provider_id <> new.provider_id then raise exception 'Esta cita no es tuya'; end if;
  else
    if b.provider_id <> (to_jsonb(new)->>'provider_id')::uuid or b.client_id <> (to_jsonb(new)->>'client_id')::uuid then raise exception 'Esta cita no es tuya'; end if;
  end if;
  return new;
end $$;
drop trigger if exists t_resena_valida on public.reviews;
create trigger t_resena_valida before insert on public.reviews for each row execute function public.resena_valida();
drop trigger if exists t_resena_cliente_valida on public.client_reviews;
create trigger t_resena_cliente_valida before insert on public.client_reviews for each row execute function public.resena_valida();

-- 2 · Reclamos: el cliente avisa "no vino" (o un problema) y se congela el cobro hasta que el equipo resuelva
create table if not exists public.reclamos (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  abierto_por uuid not null references public.profiles(id) on delete cascade,
  motivo text not null check (motivo in ('no_vino','llego_tarde','trabajo_incompleto','cobro_distinto','trato','otro')),
  detalle text, estado text not null default 'abierto' check (estado in ('abierto','a_favor_cliente','a_favor_proveedor')),
  resuelto_por uuid references public.profiles(id), resolucion text,
  created_at timestamptz not null default now(), resuelto_at timestamptz,
  unique (booking_id, abierto_por)
);
alter table public.reclamos enable row level security;
create policy "reclamos: las partes" on public.reclamos for select using (exists (select 1 from public.bookings b where b.id = booking_id and auth.uid() in (b.client_id, b.provider_id)));
create policy "reclamos: equipo" on public.reclamos for select using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role::text = 'admin'));
create or replace function public.abrir_reclamo(p_booking uuid, p_motivo text, p_detalle text) returns uuid language plpgsql security definer set search_path = public as $$
declare b public.bookings; r uuid;
begin
  select * into b from bookings where id = p_booking;
  if auth.uid() not in (b.client_id, b.provider_id) then raise exception 'No autorizado'; end if;
  if b.status in ('cancelada','rechazada') then raise exception 'La cita está cancelada'; end if;
  if b.status = 'terminada' and b.finished_at < now() - interval '72 hours' then raise exception 'Pasó el plazo para reclamar (72 horas)'; end if;
  insert into reclamos (booking_id, abierto_por, motivo, detalle) values (p_booking, auth.uid(), p_motivo, ocultar_contacto(p_detalle)) returning id into r;
  perform aviso_cita(b, 'Se abrió un reclamo sobre esta cita. El equipo de SaveDay lo revisará y la comisión queda congelada hasta resolverlo.');
  return r;
end $$;
-- Resolver (solo equipo; se llama desde el panel de administración con la clave de servicio)
create or replace function public.resolver_reclamo(p_id uuid, p_favor text, p_nota text) returns void language plpgsql security definer set search_path = public as $$
declare r public.reclamos; b public.bookings;
begin
  if coalesce((select role::text from profiles where id = auth.uid()), '') <> 'admin' then raise exception 'Solo el equipo resuelve reclamos'; end if;
  select * into r from reclamos where id = p_id; select * into b from bookings where id = r.booking_id;
  update reclamos set estado = case when p_favor = 'cliente' then 'a_favor_cliente' else 'a_favor_proveedor' end, resuelto_por = auth.uid(), resolucion = p_nota, resuelto_at = now() where id = p_id;
  if p_favor = 'cliente' then   -- no se cobra: se devuelve la comisión (si la hubo) y la cita queda cancelada
    if b.fee_status in ('retenida','cobrada') then
      update wallets set retenido = greatest(0, retenido - case when b.fee_status = 'retenida' then b.fee else 0 end) where user_id = b.provider_id;
      perform mover_saldo(b.provider_id, b.fee, 'devolucion', 'Devolución por reclamo resuelto', b.id);
    end if;
    update bookings set status = 'cancelada', cancelled_by = 'proveedor', cancel_user = b.provider_id, cancel_reason = 'Reclamo: ' || coalesce(p_nota, r.motivo),
      fee_status = case when fee_status in ('retenida','cobrada') then 'devuelta' else fee_status end where id = b.id;
  elsif p_favor = 'proveedor' and b.status <> 'terminada' then
    perform terminar_cita(b.id, true);
  end if;
end $$;
-- El cierre automático no toca citas con reclamo abierto
create or replace function public.cerrar_citas_vencidas() returns int language plpgsql security definer set search_path = public as $$
declare r record; n int := 0;
begin
  for r in select b.id from bookings b where b.status in ('confirmada','en_camino','llego') and (b.date + time '21:00') + interval '48 hours' < now()
           and not exists (select 1 from reclamos x where x.booking_id = b.id and x.estado = 'abierto') loop
    perform terminar_cita(r.id, true); n := n + 1;
  end loop;
  return n;
end $$;

-- 9 · Fotos de la solicitud como tabla (se pueden ocultar si muestran datos de contacto)
create table if not exists public.solicitud_fotos (
  id bigserial primary key, need_id uuid not null references public.needs(id) on delete cascade,
  ruta text not null, orden int not null default 0, oculta boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.solicitud_fotos enable row level security;
create policy "fotos: dueño" on public.solicitud_fotos for all using (exists (select 1 from public.needs n where n.id = need_id and n.client_id = auth.uid()))
  with check (exists (select 1 from public.needs n where n.id = need_id and n.client_id = auth.uid()));
create policy "fotos: proveedores del rubro" on public.solicitud_fotos for select using (not oculta and exists (select 1 from public.needs n join public.services s on s.category = n.category where n.id = need_id and n.status = 'abierta' and s.provider_id = auth.uid()));
-- compatibilidad: las rutas que llegan en needs.photo_paths también se guardan como filas
create or replace function public.copiar_fotos() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into solicitud_fotos (need_id, ruta, orden) select new.id, r, o from unnest(new.photo_paths) with ordinality as t(r, o)
  where not exists (select 1 from solicitud_fotos f where f.need_id = new.id and f.ruta = r);
  return new;
end $$;
drop trigger if exists t_copiar_fotos on public.needs;
create trigger t_copiar_fotos after insert or update of photo_paths on public.needs for each row execute function public.copiar_fotos();

-- 10 · Metas y logros (los bonos ya no están escritos en el código)
create table if not exists public.metas (
  id serial primary key, tipo text not null default 'trabajos_terminados', cantidad int not null, bono numeric(8,2) not null,
  nombre text, activa boolean not null default true, unique (tipo, cantidad)
);
insert into public.metas (cantidad, bono, nombre) values (5,5,'Primeros 5'),(10,10,'10 trabajos'),(20,20,'20 trabajos'),(50,40,'50 trabajos'),(100,80,'100 trabajos')
on conflict (tipo, cantidad) do nothing;
create table if not exists public.logros (
  user_id uuid references public.profiles(id) on delete cascade, meta_id int references public.metas(id) on delete cascade,
  alcanzado_at timestamptz not null default now(), primary key (user_id, meta_id)
);
alter table public.metas enable row level security;
alter table public.logros enable row level security;
create policy "metas: públicas" on public.metas for select using (true);
create policy "logros: los míos" on public.logros for select using (auth.uid() = user_id);

-- 11 · Bloqueos entre personas
create table if not exists public.bloqueos (
  user_id uuid references public.profiles(id) on delete cascade, bloqueado_id uuid references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(), primary key (user_id, bloqueado_id), check (user_id <> bloqueado_id)
);
alter table public.bloqueos enable row level security;
create policy "bloqueos: los míos" on public.bloqueos for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create or replace function public.bloqueados_entre(a uuid, b uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from bloqueos where (user_id = a and bloqueado_id = b) or (user_id = b and bloqueado_id = a));
$$;
create or replace function public.sin_bloqueo_chat() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if bloqueados_entre(new.client_id, new.provider_id) then raise exception 'No puedes escribir a esta persona'; end if;
  return new;
end $$;
drop trigger if exists t_sin_bloqueo_chat on public.conversations;
create trigger t_sin_bloqueo_chat before insert on public.conversations for each row execute function public.sin_bloqueo_chat();

-- 12 · Referidos: quien invita gana saldo cuando el invitado termina su primer trabajo como proveedor
alter table public.profiles add column if not exists ref_code text unique default upper(substr(md5(gen_random_uuid()::text), 1, 6));
create table if not exists public.referidos (
  invita_id uuid references public.profiles(id) on delete cascade, invitado_id uuid primary key references public.profiles(id) on delete cascade,
  bono numeric(8,2) not null default 5, pagado_at timestamptz, created_at timestamptz not null default now(), check (invita_id <> invitado_id)
);
alter table public.referidos enable row level security;
create policy "referidos: los míos" on public.referidos for select using (auth.uid() in (invita_id, invitado_id));
create or replace function public.usar_referido(p_code text) returns void language plpgsql security definer set search_path = public as $$
declare inv uuid;
begin
  select id into inv from profiles where ref_code = upper(trim(p_code));
  if inv is null or inv = auth.uid() then return; end if;
  insert into referidos (invita_id, invitado_id) values (inv, auth.uid()) on conflict (invitado_id) do nothing;
end $$;

-- 13 · Comprobantes de cada recarga (boleta electrónica cuando haya RUC)
create table if not exists public.comprobantes (
  id uuid primary key default gen_random_uuid(),
  plan_purchase_id uuid unique not null references public.plan_purchases(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  tipo text not null default 'boleta' check (tipo in ('boleta','factura')), serie text not null default 'B001', numero bigserial,
  monto numeric(10,2) not null, estado text not null default 'pendiente_emision' check (estado in ('pendiente_emision','emitido','anulado')),
  pdf_path text, created_at timestamptz not null default now()
);
alter table public.comprobantes enable row level security;
create policy "comprobantes: los míos" on public.comprobantes for select using (auth.uid() = user_id);
create or replace function public.recarga_pagada() returns trigger language plpgsql security definer set search_path = public as $$
declare p public.plans;
begin
  if new.status = 'pagado' and old.status is distinct from 'pagado' then
    select * into p from plans where id = new.plan_id;
    if p.saldo > 0 then perform mover_saldo(new.user_id, p.saldo, 'recarga', p.name, null); end if;
    insert into comprobantes (plan_purchase_id, user_id, monto) values (new.id, new.user_id, new.amount) on conflict (plan_purchase_id) do nothing;
  end if;
  return new;
end $$;

-- terminar_cita usa la tabla de metas, registra logros y paga el referido
create or replace function public.terminar_cita(p_id uuid, p_auto boolean default false) returns void language plpgsql security definer set search_path = public as $$
declare b public.bookings; hechos int; m public.metas; rf public.referidos;
begin
  select * into b from bookings where id = p_id for update;
  if not p_auto and auth.uid() not in (b.client_id, b.provider_id) then raise exception 'No autorizado'; end if;
  if b.status not in ('confirmada','en_camino','llego') then return; end if;
  update bookings set status = 'terminada', finished_at = now(), auto_closed = p_auto, fee_status = case when fee_status = 'retenida' then 'cobrada' else fee_status end where id = p_id;
  if b.fee_status = 'retenida' then
    update wallets set retenido = greatest(0, retenido - b.fee) where user_id = b.provider_id;
    insert into wallet_movements (user_id, monto, tipo, txt, booking_id) values (b.provider_id, 0, 'cobro', 'Comisión cobrada S/ ' || b.fee || ' · trabajo terminado', b.id);
  end if;
  select count(*) into hechos from bookings where provider_id = b.provider_id and status = 'terminada';
  for m in select * from metas where activa and tipo = 'trabajos_terminados' and cantidad <= hechos
           and id not in (select meta_id from logros where user_id = b.provider_id) loop
    insert into logros (user_id, meta_id) values (b.provider_id, m.id);
    perform mover_saldo(b.provider_id, m.bono, 'bono', 'Bono por ' || m.cantidad || ' trabajos terminados', b.id);
    insert into notifications (user_id, icon, title, body) values (b.provider_id, 'trophy', '¡Llegaste a ' || m.cantidad || ' trabajos terminados!', 'Te regalamos S/ ' || m.bono || ' de saldo');
  end loop;
  select * into rf from referidos where invitado_id = b.provider_id and pagado_at is null;
  if rf.invitado_id is not null and hechos >= 1 then
    perform mover_saldo(rf.invita_id, rf.bono, 'bono', 'Bono por invitar a alguien que terminó su primer trabajo', b.id);
    update referidos set pagado_at = now() where invitado_id = b.provider_id;
  end if;
  perform aviso_cita(b, case when p_auto then 'La cita se cerró sola como terminada (pasaron 2 días sin que nadie la cerrara).' else 'Trabajo terminado. ¡Califiquen la experiencia!' end);
end $$;

-- Solicitudes para el proveedor: ahora respeta sus zonas y los bloqueos
create or replace function public.solicitudes_para_mi() returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(r order by (r->>'abierta')::boolean desc, r->>'created_at' desc), '[]'::jsonb) from (
    select jsonb_build_object(
      'id', n.id, 'cat', n.category, 'sub', n.subcategory, 'desc', n.description, 'budget', n.budget, 'when', n.when_txt, 'slot', n.slot,
      'urgent', n.urgent, 'dist', n.district, 'status', n.status, 'created_at', n.created_at, 'abierta', n.status = 'abierta',
      'photos', (select coalesce(array_agg(f.ruta order by f.orden), '{}') from solicitud_fotos f where f.need_id = n.id and not f.oculta), 'max', n.max_quotes,
      'client', jsonb_build_object('name', split_part(p.full_name, ' ', 1) || case when split_part(p.full_name, ' ', 2) <> '' then ' ' || left(split_part(p.full_name, ' ', 2), 1) || '.' else '' end, 'seed', p.avatar_seed, 'g', p.gender, 'birth_year', p.birth_year),
      'quotes', (select count(*) from cotizaciones q where q.need_id = n.id),
      'nueva', n.created_at > (select needs_seen_at from profiles where id = auth.uid()),
      'chat', mc.id, 'chosen', n.chosen_conversation,
      'my_quote', (select m.data from messages m where m.conversation_id = mc.id and m.kind = 'quote' order by m.created_at desc limit 1)) r
    from needs n join profiles p on p.id = n.client_id
    left join conversations mc on mc.need_id = n.id and mc.provider_id = auth.uid()
    where n.client_id <> auth.uid()
      and exists (select 1 from services s where s.provider_id = auth.uid() and s.category = n.category)
      and not bloqueados_entre(n.client_id, auth.uid())
      and (mc.id is not null or (n.status = 'abierta' and atiende_en(auth.uid(), n.district)))
    limit 100) t;
$$;
-- Las reseñas ya no dependen de haber desbloqueado el WhatsApp: basta con una cita terminada entre ambos
drop policy if exists "reseñar si desbloqueé" on public.reviews;
drop policy if exists "calificar a mi cliente" on public.client_reviews;
create policy "reseñar mi cita" on public.reviews for insert with check (auth.uid() = author_id and booking_id is not null);
create policy "calificar a mi cliente por la cita" on public.client_reviews for insert with check (auth.uid() = provider_id and booking_id is not null);
-- Relaciones que existían sin clave foránea
alter table public.conversations drop constraint if exists conversations_need_fk;
alter table public.conversations add constraint conversations_need_fk foreign key (need_id) references public.needs(id) on delete set null;
alter table public.notifications drop constraint if exists notifications_chat_fk;
alter table public.notifications add constraint notifications_chat_fk foreign key (chat_id) references public.conversations(id) on delete set null;
alter table public.bookings drop constraint if exists bookings_cancel_user_fk;
alter table public.bookings add constraint bookings_cancel_user_fk foreign key (cancel_user) references public.profiles(id) on delete set null;
alter table public.messages add column if not exists booking_id uuid references public.bookings(id) on delete set null;

-- =====================================================================
-- v13 · Hora exacta, ubicación exacta privada, prioridad por disponibilidad y negociación de precio
-- =====================================================================
alter table public.needs add column if not exists hora int check (hora between 0 and 23);   -- null = cualquier hora
alter table public.needs add column if not exists when_key text;                              -- hoy | manana | semana | fecha | flexible
alter table public.needs add column if not exists budget_amount numeric(10,2) check (budget_amount > 0);
alter table public.needs add column if not exists address text;                               -- solo de paso: el trigger la mueve a solicitud_ubicacion

-- La ubicación exacta vive aparte: la ve el cliente y, cuando elige, la persona elegida.
-- En needs solo queda una ubicación aproximada (~1 km) para calcular distancias.
-- Direcciones: se permiten números de calle e interior; solo se ocultan celulares (9 dígitos que empiezan con 9) y frases de contacto
create or replace function public.ocultar_en_direccion(t text) returns text language sql immutable set search_path = public as $$
  select case when t is null then null
    when t ~* '(cel|whats|wsp|wasap|tel[eé]f|fono|ll[aá]m|insta|@|http|www)' then ocultar_contacto(t)
    else regexp_replace(t, '9([^0-9a-z]{0,2}[0-9]){8}', '[dato de contacto oculto]', 'gi') end;
$$;
create table if not exists public.solicitud_ubicacion (
  need_id uuid primary key references public.needs(id) on delete cascade,
  lat double precision, lng double precision, address text,
  created_at timestamptz not null default now()
);
alter table public.solicitud_ubicacion enable row level security;
drop policy if exists "ubicación: el cliente" on public.solicitud_ubicacion;
drop policy if exists "ubicación: la persona elegida" on public.solicitud_ubicacion;
create policy "ubicación: el cliente" on public.solicitud_ubicacion for select using (exists (select 1 from public.needs n where n.id = need_id and n.client_id = auth.uid()));
create or replace function public.soy_el_elegido(p_need uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from needs n join conversations c on c.id = n.chosen_conversation where n.id = p_need and c.provider_id = auth.uid());
$$;
create policy "ubicación: la persona elegida" on public.solicitud_ubicacion for select using (public.soy_el_elegido(need_id));

-- Antes de guardar: se separa la ubicación exacta (va a solicitud_ubicacion) y en needs queda redondeada (~1 km)
create or replace function public.separar_ubicacion() returns trigger language plpgsql security definer set search_path = public as $$
declare la double precision := new.lat; lo double precision := new.lng; ad text := nullif(trim(ocultar_en_direccion(coalesce(new.address, ''))), '');
begin
  if new.id is null then new.id := gen_random_uuid(); end if;
  new.lat := round(new.lat::numeric, 2)::double precision; new.lng := round(new.lng::numeric, 2)::double precision; new.address := null;
  if la is not null or ad is not null then
    perform set_config('saveday.ubi', json_build_object('id', new.id, 'lat', la, 'lng', lo, 'addr', ad)::text, true);
  end if;
  return new;
end $$;
create or replace function public.guardar_ubicacion() returns trigger language plpgsql security definer set search_path = public as $$
declare j jsonb := nullif(current_setting('saveday.ubi', true), '')::jsonb;
begin
  if j is not null and (j->>'id')::uuid = new.id then
    insert into solicitud_ubicacion (need_id, lat, lng, address) values (new.id, (j->>'lat')::double precision, (j->>'lng')::double precision, j->>'addr')
    on conflict (need_id) do update set lat = excluded.lat, lng = excluded.lng, address = excluded.address;
    perform set_config('saveday.ubi', '', true);
  end if;
  return null;
end $$;
drop trigger if exists t_separar_ubicacion on public.needs;
create trigger t_separar_ubicacion before insert or update of lat, lng, address on public.needs for each row execute function public.separar_ubicacion();
drop trigger if exists t_guardar_ubicacion on public.needs;
create trigger t_guardar_ubicacion after insert or update of lat, lng, address on public.needs for each row execute function public.guardar_ubicacion();

-- La vista de solicitudes abiertas ya no expone columnas de ubicación (solo el distrito)
drop view if exists public.open_needs;
create view public.open_needs with (security_invoker = true) as
  select n.id, n.client_id, n.category, n.subcategory, n.description, n.budget, n.budget_amount, n.when_txt, n.district, n.urgent, n.status, n.created_at, n.hora, n.need_date, n.slot,
         p.full_name, p.gender, p.birth_year, p.avatar_seed
  from public.needs n join public.profiles p on p.id = n.client_id where n.status = 'abierta';

-- ¿El proveedor atiende a esa hora y ese día? (usa disponibilidad; si no la llenó, el horario del anuncio)
create or replace function public.puede_a_la_hora(p_provider uuid, p_hora int, p_fecha date) returns boolean language sql stable security definer set search_path = public as $$
  select case when p_hora is null then true
    when exists (select 1 from disponibilidad where provider_id = p_provider)
      then exists (select 1 from disponibilidad d where d.provider_id = p_provider and (p_fecha is null or d.dia = extract(dow from p_fecha)::int)
                   and make_time(p_hora, 0, 0) >= d.desde and make_time(p_hora, 0, 0) < d.hasta)
    else true end;
$$;

-- Aviso de solicitud nueva: primero quienes pueden a esa hora, luego los conectados (últimos 10 min), con saldo para cotizar y más cerca
create or replace function public.avisar_solicitud() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into notifications (user_id, icon, title, body, need_id)
  select x.provider_id, 'quote', 'Nueva solicitud: ' || coalesce(new.subcategory, new.category),
         coalesce(new.district, '') || ' · ' || coalesce(new.when_txt, '') || case when new.hora is not null then ' a las ' || (case when new.hora = 0 then '12 am' when new.hora < 12 then new.hora || ' am' when new.hora = 12 then '12 m' else (new.hora - 12) || ' pm' end) else '' end || '. Envía tu cotización', new.id
  from (select distinct on (s.provider_id) s.provider_id,
               puede_a_la_hora(s.provider_id, new.hora, new.need_date) as puede,
               (p.last_seen > now() - interval '10 minutes') as conectado,
               coalesce(w.saldo, 0) > 0 as con_saldo,
               coalesce(km(a.lat, a.lng, coalesce(new.lat, b.lat), coalesce(new.lng, b.lng)), 999) as dist_km
        from services s join profiles p on p.id = s.provider_id left join wallets w on w.user_id = s.provider_id
        left join distritos a on a.nombre = s.district left join distritos b on b.nombre = new.district
        where s.category = new.category and s.is_active and s.provider_id <> new.client_id
          and not bloqueados_entre(s.provider_id, new.client_id) and atiende_en(s.provider_id, new.district)
        order by s.provider_id) x
  order by x.puede desc, x.conectado desc, x.con_saldo desc, x.dist_km
  limit 50;
  return new;
end $$;

-- Mensajes nuevos: 'counter' (el cliente propone otro precio) y 'location' (ubicación exacta para la persona elegida)
alter table public.messages drop constraint if exists messages_kind_check;
alter table public.messages add constraint messages_kind_check check (kind in ('text','quote','booking','system','image','counter','location'));
drop policy if exists "msg: enviar" on public.messages;
create policy "msg: enviar" on public.messages for insert with check (kind in ('text','quote','booking','image','counter') and exists (select 1 from public.conversations c where c.id = conversation_id and auth.uid() in (c.client_id, c.provider_id)));
alter table public.cotizaciones drop constraint if exists cotizaciones_estado_check;
alter table public.cotizaciones add constraint cotizaciones_estado_check check (estado in ('pendiente','aceptada','rechazada','reemplazada'));

-- Reglas de la negociación (antes de guardar)
create or replace function public.antes_negociacion() returns trigger language plpgsql security definer set search_path = public as $$
declare c public.conversations; q public.messages; n public.needs;
begin
  if new.kind not in ('quote','counter') then return new; end if;
  select * into c from conversations where id = new.conversation_id;
  select * into q from messages where conversation_id = new.conversation_id and kind = 'quote' order by created_at desc limit 1;
  select * into n from needs where id = c.need_id;
  if n.id is not null and n.status <> 'abierta' and n.chosen_conversation is distinct from c.id then raise exception 'Este pedido ya se cerró'; end if;
  if new.kind = 'counter' then
    if auth.uid() is distinct from c.client_id then raise exception 'Solo el cliente puede proponer otro precio'; end if;
    if q.id is null or q.data->>'status' <> 'pendiente' then raise exception 'No hay una cotización pendiente para negociar'; end if;
    if coalesce((new.data->>'amount')::numeric, 0) <= 0 then raise exception 'Monto inválido'; end if;
    -- En una urgencia se negocia una sola vez y hasta 15 % (config URGENTE.REBAJA_MAX)
    if n.urgent and (q.data->>'prev')::numeric > (q.data->>'amount')::numeric then raise exception 'Ese ya es su último precio'; end if;
    if n.urgent and (new.data->>'amount')::numeric < floor((q.data->>'amount')::numeric * 0.85) then raise exception 'En una urgencia solo puedes bajar un poco el precio'; end if;
    new.data := jsonb_build_object('amount', (new.data->>'amount')::numeric, 'note', ocultar_contacto(coalesce(new.data->>'note', '')), 'status', 'pendiente', 'quote', q.id);
  elsif q.id is not null and q.data->>'status' = 'pendiente' and (q.data->>'amount')::numeric <> (new.data->>'amount')::numeric then
    new.data := new.data || jsonb_build_object('prev', (q.data->>'amount')::numeric);   -- nuevo precio: se guarda el anterior
  end if;
  return new;
end $$;
drop trigger if exists t_antes_negociacion on public.messages;
create trigger t_antes_negociacion before insert on public.messages for each row execute function public.antes_negociacion();
-- (t_antes_mensaje corre antes que t_antes_negociacion por orden alfabético: 'prev' se agrega después de limpiar el data)

-- Después de guardar: la cotización anterior queda reemplazada y las propuestas pendientes, respondidas
create or replace function public.despues_negociacion() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.kind = 'quote' then
    update messages set data = jsonb_set(data, '{status}', '"reemplazada"') where conversation_id = new.conversation_id and kind = 'quote' and id <> new.id and data->>'status' = 'pendiente';
    update messages set data = jsonb_set(data, '{status}', to_jsonb(case when (data->>'amount')::numeric = (new.data->>'amount')::numeric then 'aceptada' else 'respondida' end))
      where conversation_id = new.conversation_id and kind = 'counter' and data->>'status' = 'pendiente';
  elsif new.kind = 'counter' then
    update messages set data = jsonb_set(data, '{status}', '"reemplazada"') where conversation_id = new.conversation_id and kind = 'counter' and id <> new.id and data->>'status' = 'pendiente';
  end if;
  return null;
end $$;
drop trigger if exists t_despues_negociacion on public.messages;
create trigger t_despues_negociacion after insert on public.messages for each row execute function public.despues_negociacion();

-- El proveedor responde la propuesta: si acepta se crea una cotización nueva por ese monto
create or replace function public.responder_contraoferta(p_msg uuid, p_ok boolean) returns void language plpgsql security definer set search_path = public as $$
declare m public.messages; c public.conversations; q public.messages;
begin
  select * into m from messages where id = p_msg and kind = 'counter';
  select * into c from conversations where id = m.conversation_id;
  if c.provider_id is distinct from auth.uid() then raise exception 'No autorizado'; end if;
  if m.data->>'status' <> 'pendiente' then raise exception 'Esta propuesta ya fue respondida'; end if;
  if p_ok then
    select * into q from messages where conversation_id = c.id and kind = 'quote' order by created_at desc limit 1;
    insert into messages (conversation_id, kind, data) values (c.id, 'quote', jsonb_build_object('amount', (m.data->>'amount')::numeric, 'detail', coalesce(q.data->>'detail', 'Precio acordado'), 'acordado', true));
  else
    update messages set data = jsonb_set(data, '{status}', '"rechazada"') where id = p_msg;
    insert into messages (conversation_id, kind, body) values (c.id, 'system', 'No aceptaron la propuesta de S/ ' || (m.data->>'amount') || '. La cotización anterior sigue en pie.');
  end if;
end $$;

-- Responder o elegir solo la cotización vigente (no una reemplazada)
create or replace function public.responder_cotizacion(p_msg uuid, p_ok boolean) returns void language plpgsql security definer set search_path = public as $$
declare m public.messages; c public.conversations;
begin
  select * into m from messages where id = p_msg and kind = 'quote';
  select * into c from conversations where id = m.conversation_id;
  if c.client_id is distinct from auth.uid() then raise exception 'No autorizado'; end if;
  if m.data->>'status' <> 'pendiente' then raise exception 'Esa cotización ya no está vigente'; end if;
  update messages set data = jsonb_set(data, '{status}', to_jsonb(case when p_ok then 'aceptada' else 'rechazada' end)) where id = p_msg;
  insert into messages (conversation_id, kind, body) values (c.id, 'system', case when p_ok then case when c.urgent or exists (select 1 from needs where id = c.need_id and urgent) then 'Cotización aceptada.' else 'Cotización aceptada. Elige la fecha para reservar.' end else 'La cotización no fue aceptada.' end);
end $$;
create or replace function public.elegir_cotizacion(p_need uuid, p_msg uuid) returns void language plpgsql security definer set search_path = public as $$
declare n public.needs; m public.messages; c record; u public.solicitud_ubicacion;
begin
  select * into n from needs where id = p_need;
  if n.client_id is distinct from auth.uid() then raise exception 'No autorizado'; end if;
  select * into m from messages where id = p_msg and kind = 'quote';
  if not exists (select 1 from conversations where id = m.conversation_id and need_id = p_need) then raise exception 'La cotización no es de esta solicitud'; end if;
  if m.data->>'status' <> 'pendiente' then raise exception 'Esa cotización ya no está vigente'; end if;
  update messages set data = jsonb_set(data, '{status}', '"aceptada"') where id = p_msg;
  update messages set data = jsonb_set(data, '{status}', '"reemplazada"') where conversation_id = m.conversation_id and kind = 'counter' and data->>'status' = 'pendiente';
  update needs set status = 'cerrada', chosen_conversation = m.conversation_id where id = p_need;
  for c in select id, provider_id from conversations where need_id = p_need loop
    if c.id = m.conversation_id then
      insert into messages (conversation_id, kind, body) values (c.id, 'system', 'El cliente eligió tu cotización. Coordinen la fecha para reservar.');
      -- Recién ahora se comparte la ubicación exacta, solo con la persona elegida
      select * into u from solicitud_ubicacion where need_id = p_need;
      if u.need_id is not null then
        insert into messages (conversation_id, kind, data) values (c.id, 'location', jsonb_build_object('lat', u.lat, 'lng', u.lng, 'addr', coalesce(u.address, ''), 'dist', n.district));
      end if;
    else
      update messages set data = jsonb_set(data, '{status}', '"rechazada"') where conversation_id = c.id and kind = 'quote' and data->>'status' = 'pendiente';
      update messages set data = jsonb_set(data, '{status}', '"rechazada"') where conversation_id = c.id and kind = 'counter' and data->>'status' = 'pendiente';
      insert into messages (conversation_id, kind, body) values (c.id, 'system', 'El cliente eligió otra propuesta. ¡Gracias por cotizar!');
      update conversations set client_read_at = now() where id = c.id;
    end if;
  end loop;
end $$;

-- Solicitudes para el proveedor: hora, presupuesto, km aproximados y la propuesta del cliente (nunca la ubicación exacta)
create or replace function public.solicitudes_para_mi() returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(r order by (r->>'abierta')::boolean desc, (r->>'puede')::boolean desc, r->>'created_at' desc), '[]'::jsonb) from (
    select jsonb_build_object(
      'id', n.id, 'cat', n.category, 'sub', n.subcategory, 'desc', n.description, 'budget', n.budget, 'budget_amount', n.budget_amount, 'when', n.when_txt, 'slot', n.slot,
      'hora', n.hora, 'date', n.need_date, 'puede', puede_a_la_hora(auth.uid(), n.hora, n.need_date),
      'km', (select round(min(km(a.lat, a.lng, coalesce(n.lat, b.lat), coalesce(n.lng, b.lng)))::numeric, 1) from services s join distritos a on a.nombre = s.district left join distritos b on b.nombre = n.district where s.provider_id = auth.uid()),
      'urgent', n.urgent, 'dist', n.district, 'status', n.status, 'created_at', n.created_at, 'abierta', n.status = 'abierta',
      'photos', (select coalesce(array_agg(f.ruta order by f.orden), '{}') from solicitud_fotos f where f.need_id = n.id and not f.oculta), 'max', n.max_quotes,
      'client', jsonb_build_object('name', split_part(p.full_name, ' ', 1) || case when split_part(p.full_name, ' ', 2) <> '' then ' ' || left(split_part(p.full_name, ' ', 2), 1) || '.' else '' end, 'seed', p.avatar_seed, 'g', p.gender, 'birth_year', p.birth_year),
      'quotes', (select count(*) from cotizaciones q where q.need_id = n.id and q.estado <> 'reemplazada'),
      'nueva', n.created_at > (select needs_seen_at from profiles where id = auth.uid()),
      'chat', mc.id, 'chosen', n.chosen_conversation,
      'my_quote', (select m.data from messages m where m.conversation_id = mc.id and m.kind = 'quote' order by m.created_at desc limit 1),
      'my_counter', (select m.data from messages m where m.conversation_id = mc.id and m.kind = 'counter' and m.created_at > (select max(created_at) from messages x where x.conversation_id = mc.id and x.kind = 'quote') order by m.created_at desc limit 1)) r
    from needs n join profiles p on p.id = n.client_id
    left join conversations mc on mc.need_id = n.id and mc.provider_id = auth.uid()
    where n.client_id <> auth.uid()
      and exists (select 1 from services s where s.provider_id = auth.uid() and s.category = n.category)
      and not bloqueados_entre(n.client_id, auth.uid())
      and (mc.id is not null or (n.status = 'abierta' and atiende_en(auth.uid(), n.district)))
    limit 100) t;
$$;

-- Avisos: también para propuestas de precio, nuevos precios y la ubicación compartida
create or replace function public.despues_mensaje() returns trigger language plpgsql security definer set search_path = public as $$
declare c public.conversations; otro uuid; quien text; strikes int;
begin
  update conversations set updated_at = now() where id = new.conversation_id returning * into c;
  if new.kind = 'system' then return new; end if;
  otro := case when new.sender_id = c.client_id then c.provider_id else c.client_id end;
  select split_part(full_name, ' ', 1), contact_strikes into quien, strikes from profiles where id = new.sender_id;
  if new.masked then
    insert into messages (conversation_id, kind, body) values (new.conversation_id, 'system',
      case when strikes >= 3 then 'SaveDay ocultó otro dato de contacto. Compartir teléfonos o redes va contra las reglas y puede suspender tu cuenta.'
           else 'SaveDay ocultó un dato de contacto. Coordinen todo por este chat: así la cita queda protegida.' end);
  end if;
  insert into notifications (user_id, icon, title, body, chat_id) values (otro,
    case new.kind when 'quote' then 'quote' when 'counter' then 'key' when 'location' then 'pin' when 'booking' then 'cal' when 'image' then 'img' else 'chat' end,
    case new.kind when 'quote' then case when new.data ? 'prev' then quien || ' te dio un nuevo precio' else 'Nueva cotización de ' || quien end
                  when 'counter' then quien || ' propone otro precio' when 'location' then quien || ' te compartió la ubicación del servicio'
                  when 'booking' then 'Nueva cita de ' || quien when 'image' then quien || ' envió una foto' else 'Nuevo mensaje de ' || quien end,
    case when new.kind in ('quote','counter') then 'S/ ' || (new.data->>'amount') when new.kind = 'location' then coalesce(new.data->>'dist', '') when new.kind = 'image' then 'Toca para verla' else left(coalesce(new.body, ''), 60) end, new.conversation_id);
  return new;
end $$;

-- =====================================================================
-- v14 · Cuentas seguras: DNI único y cifrado, dispositivos, suspensión, bonos sin abuso,
--       tickets de soporte, correos transaccionales (cola) y panel de control
-- Requisitos en Supabase: Auth > "Confirm email" activado, SMTP propio (Resend) y plantillas de /correos-auth,
-- Auth > Captcha con Cloudflare Turnstile, y un Database Webhook de correos_salida → función enviar-correo.
-- =====================================================================
create extension if not exists pgcrypto;
create schema if not exists private;                                   -- no se expone por la API
revoke all on schema private from public, anon, authenticated;
create table if not exists private.ajustes (clave text primary key, valor text not null);
insert into private.ajustes values ('pimienta_dni', encode(gen_random_bytes(32), 'hex')) on conflict do nothing;   -- secreto para el hash
insert into private.ajustes values ('llave_dni', encode(gen_random_bytes(32), 'hex')) on conflict do nothing;      -- llave para cifrar

alter table public.profiles add column if not exists dni_ult text;                 -- solo los 3 últimos dígitos, para mostrar
alter table public.profiles add column if not exists suspended boolean not null default false;
alter table public.profiles add column if not exists motivo_suspension text;

-- Identidad: 1 DNI = 1 cuenta. Hash con pimienta secreta (único) + DNI cifrado (para soporte y verificación)
create table if not exists public.identidades (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  dni_hash text not null unique, dni_cifrado bytea not null, dni_ult text not null,
  consentimiento text, created_at timestamptz not null default now()
);
alter table public.identidades enable row level security;                          -- sin políticas: solo funciones del sistema
create or replace function private.hash_dni(p text) returns text language sql stable security definer set search_path = public, private, extensions as $$
  select encode(hmac(trim(p), (select valor from private.ajustes where clave = 'pimienta_dni'), 'sha256'), 'hex');
$$;
create or replace function public.dni_disponible(p_dni text) returns boolean language sql stable security definer set search_path = public, private as $$
  select trim(p_dni) ~ '^\d{8}$' and not exists (select 1 from identidades where dni_hash = private.hash_dni(p_dni));
$$;
create or replace function private.guardar_identidad(p_user uuid, p_dni text, p_cons text) returns void language plpgsql security definer set search_path = public, private, extensions as $$
begin
  if trim(coalesce(p_dni, '')) !~ '^\d{8}$' then raise exception 'El DNI debe tener 8 dígitos'; end if;
  if exists (select 1 from identidades where dni_hash = private.hash_dni(p_dni)) then
    insert into alertas_seguridad (tipo, user_id, detalle) values ('dni_repetido', p_user, 'DNI terminado en ' || right(trim(p_dni), 3));
    raise exception 'DNI ya registrado en otra cuenta';
  end if;
  insert into identidades (user_id, dni_hash, dni_cifrado, dni_ult, consentimiento)
  values (p_user, private.hash_dni(p_dni), pgp_sym_encrypt(trim(p_dni), (select valor from private.ajustes where clave = 'llave_dni')), right(trim(p_dni), 3), p_cons);
  perform set_config('saveday.sys', '1', true);
  update profiles set dni_ult = right(trim(p_dni), 3) where id = p_user;
  perform set_config('saveday.sys', '', true);
end $$;
create table if not exists public.alertas_seguridad (
  id bigserial primary key, tipo text not null, user_id uuid references public.profiles(id) on delete set null, detalle text,
  revisada boolean not null default false, created_at timestamptz not null default now()
);
alter table public.alertas_seguridad enable row level security;
create policy "alertas: equipo" on public.alertas_seguridad for select using (public.is_admin());
-- Al registrarse: el DNI llega en los metadatos, se guarda cifrado y se borra de auth.users
create or replace function public.dni_al_registrarse() returns trigger language plpgsql security definer set search_path = public, private as $$
begin
  if new.raw_user_meta_data ? 'dni' then
    perform private.guardar_identidad(new.id, new.raw_user_meta_data->>'dni', new.raw_user_meta_data->>'consentimiento');
    update auth.users set raw_user_meta_data = raw_user_meta_data - 'dni' where id = new.id;
  end if;
  return null;
end $$;
drop trigger if exists t_zz_dni_registro on auth.users;
create trigger t_zz_dni_registro after insert on auth.users for each row execute function public.dni_al_registrarse();
-- Para cuentas creadas con Google: registran su DNI después
create or replace function public.registrar_dni(p_dni text) returns void language plpgsql security definer set search_path = public, private as $$
begin
  if auth.uid() is null then raise exception 'Inicia sesión'; end if;
  if exists (select 1 from identidades where user_id = auth.uid()) then raise exception 'Ya registraste tu DNI. Para cambiarlo escríbenos a soporte.'; end if;
  perform private.guardar_identidad(auth.uid(), p_dni, '2026-12');
end $$;
-- Los usuarios no pueden tocar su DNI ni su suspensión
create or replace function public.guard_profile() returns trigger language plpgsql as $$
begin
  if current_setting('saveday.sys', true) = '1' or auth.uid() is null
     or auth.role() = 'service_role' or public.is_admin() then return new; end if;
  if new.role = 'admin' and old.role <> 'admin' then new.role := old.role; end if;
  new.is_verified := old.is_verified; new.oro_aprobado := old.oro_aprobado;
  new.formacion_verificada := old.formacion_verificada;
  new.dni_ult := old.dni_ult; new.suspended := old.suspended; new.motivo_suspension := old.motivo_suspension;
  return new;
end $$;

-- Dispositivos: varias cuentas en un mismo equipo = alerta (no bloquea)
create table if not exists public.dispositivos (
  user_id uuid not null references public.profiles(id) on delete cascade, device_id text not null,
  primero timestamptz not null default now(), ultimo timestamptz not null default now(), primary key (user_id, device_id)
);
alter table public.dispositivos enable row level security;
create policy "dispositivos: equipo" on public.dispositivos for select using (public.is_admin());
create or replace function public.registrar_dispositivo(p_device text) returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or length(coalesce(p_device, '')) < 6 then return; end if;
  insert into dispositivos (user_id, device_id) values (auth.uid(), left(p_device, 64))
  on conflict (user_id, device_id) do update set ultimo = now();
end $$;

-- Suspendidos: no pueden publicar, escribir, cotizar ni agendar (políticas restrictivas)
create or replace function public.estoy_activo() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select not suspended from profiles where id = auth.uid()), false);
$$;
drop policy if exists "activos: needs" on public.needs;
create policy "activos: needs" on public.needs as restrictive for insert with check (public.estoy_activo());
drop policy if exists "activos: messages" on public.messages;
create policy "activos: messages" on public.messages as restrictive for insert with check (public.estoy_activo());
drop policy if exists "activos: bookings" on public.bookings;
create policy "activos: bookings" on public.bookings as restrictive for insert with check (public.estoy_activo());
drop policy if exists "activos: services" on public.services;
create policy "activos: services" on public.services as restrictive for insert with check (public.estoy_activo());
create table if not exists public.auditoria (
  id bigserial primary key, por uuid references public.profiles(id) on delete set null, accion text not null,
  usuario uuid references public.profiles(id) on delete set null, motivo text, created_at timestamptz not null default now()
);
alter table public.auditoria enable row level security;
create policy "auditoria: equipo" on public.auditoria for select using (public.is_admin());
create or replace function public.suspender_usuario(p_user uuid, p_on boolean, p_motivo text) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Solo el equipo'; end if;
  if p_user = auth.uid() then raise exception 'No puedes suspenderte a ti mismo'; end if;
  perform set_config('saveday.sys', '1', true);
  update profiles set suspended = p_on, motivo_suspension = case when p_on then p_motivo end where id = p_user;
  update services set is_active = false where provider_id = p_user and p_on;
  perform set_config('saveday.sys', '', true);
  begin execute 'update auth.users set banned_until = $1 where id = $2' using case when p_on then 'infinity'::timestamptz end, p_user; exception when undefined_column then null; end;
  insert into auditoria (por, accion, usuario, motivo) values (auth.uid(), case when p_on then 'suspender' else 'reactivar' end, p_user, p_motivo);
end $$;

-- Bonos sin abuso: el saldo de bienvenida se da UNA vez por DNI y solo con la identidad aprobada
create table if not exists public.bonos_dni (dni_hash text primary key, user_id uuid references public.profiles(id) on delete set null, created_at timestamptz not null default now());
alter table public.bonos_dni enable row level security;
create or replace function public.saldo_bienvenida() returns trigger language plpgsql security definer set search_path = public as $$
declare h text;
begin
  select dni_hash into h from identidades where user_id = new.provider_id;
  if h is null or not coalesce((select is_verified from profiles where id = new.provider_id), false) then return new; end if;
  insert into wallets (user_id) values (new.provider_id) on conflict (user_id) do nothing;
  insert into bonos_dni (dni_hash, user_id) values (h, new.provider_id) on conflict do nothing;
  if found then
    update wallets set bienvenida = true where user_id = new.provider_id;
    perform mover_saldo(new.provider_id, 10, 'bono', 'Saldo de bienvenida', null);
  end if;
  return new;
end $$;
drop trigger if exists t_saldo_bienvenida on public.services;
create trigger t_saldo_bienvenida after insert or update of is_active on public.services for each row when (new.is_active) execute function public.saldo_bienvenida();

-- Trabajos que cuentan para metas y referidos: terminados por las dos partes (no cierre automático), desde S/ 20,
-- sin reclamo abierto, de clientes con DNI registrado, y como máximo 3 por cliente
create or replace function public.trabajos_validos(p_provider uuid) returns int language sql stable security definer set search_path = public as $$
  select coalesce(sum(least(n, 3)), 0)::int from (
    select b.client_id, count(*) n from bookings b
    where b.provider_id = p_provider and b.status = 'terminada' and not coalesce(b.auto_closed, false) and b.total >= 20
      and exists (select 1 from identidades i where i.user_id = b.client_id)
      and not exists (select 1 from reclamos r where r.booking_id = b.id and r.estado = 'abierto')
    group by b.client_id) t;
$$;
create or replace function public.terminar_cita(p_id uuid, p_auto boolean default false) returns void language plpgsql security definer set search_path = public as $$
declare b public.bookings; hechos int; m public.metas; rf public.referidos; mismo_equipo boolean;
begin
  select * into b from bookings where id = p_id for update;
  if not p_auto and auth.uid() not in (b.client_id, b.provider_id) then raise exception 'No autorizado'; end if;
  if b.status not in ('confirmada','en_camino','llego') then return; end if;
  update bookings set status = 'terminada', finished_at = now(), auto_closed = p_auto, fee_status = case when fee_status = 'retenida' then 'cobrada' else fee_status end where id = p_id;
  if b.fee_status = 'retenida' then
    update wallets set retenido = greatest(0, retenido - b.fee) where user_id = b.provider_id;
    insert into wallet_movements (user_id, monto, tipo, txt, booking_id) values (b.provider_id, 0, 'cobro', 'Comisión cobrada S/ ' || b.fee || ' · trabajo terminado', b.id);
  end if;
  hechos := trabajos_validos(b.provider_id);
  for m in select * from metas where activa and tipo = 'trabajos_terminados' and cantidad <= hechos
           and id not in (select meta_id from logros where user_id = b.provider_id) loop
    insert into logros (user_id, meta_id) values (b.provider_id, m.id);
    perform mover_saldo(b.provider_id, m.bono, 'bono', 'Bono por ' || m.cantidad || ' trabajos terminados', b.id);
    insert into notifications (user_id, icon, title, body) values (b.provider_id, 'trophy', '¡Llegaste a ' || m.cantidad || ' trabajos terminados!', 'Te regalamos S/ ' || m.bono || ' de saldo');
  end loop;
  select * into rf from referidos where invitado_id = b.provider_id and pagado_at is null;
  if rf.invitado_id is not null and hechos >= 1 then
    select exists (select 1 from dispositivos a join dispositivos d on d.device_id = a.device_id where a.user_id = rf.invita_id and d.user_id = rf.invitado_id) into mismo_equipo;
    if mismo_equipo or b.client_id = rf.invita_id then
      insert into alertas_seguridad (tipo, user_id, detalle) values ('referido_sospechoso', rf.invita_id, 'Invitó a una cuenta de su mismo equipo o fue su cliente');
    else
      perform mover_saldo(rf.invita_id, rf.bono, 'bono', 'Bono por invitar a alguien que terminó su primer trabajo', b.id);
      update referidos set pagado_at = now() where invitado_id = b.provider_id;
    end if;
  end if;
  perform aviso_cita(b, case when p_auto then 'La cita se cerró sola como terminada (pasaron 2 días sin que nadie la cerrara).' else 'Trabajo terminado. ¡Califiquen la experiencia!' end);
end $$;

-- ---------------- Tickets de soporte ----------------
create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(), numero bigserial unique,
  user_id uuid not null references public.profiles(id) on delete cascade,
  tipo text not null default 'otro' check (tipo in ('cuenta','pago','cita','seguridad','sugerencia','otro')),
  asunto text not null check (length(asunto) between 4 and 120),
  estado text not null default 'abierto' check (estado in ('abierto','en_proceso','resuelto','cerrado')),
  prioridad text not null default 'normal' check (prioridad in ('normal','alta')),
  booking_id uuid references public.bookings(id) on delete set null, asignado_a uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.ticket_mensajes (
  id bigserial primary key, ticket_id uuid not null references public.tickets(id) on delete cascade,
  autor_id uuid references public.profiles(id) on delete set null, es_equipo boolean not null default false,
  cuerpo text not null check (length(cuerpo) between 1 and 2000), created_at timestamptz not null default now()
);
create index if not exists tickets_estado on public.tickets (estado, updated_at desc);
alter table public.tickets enable row level security;
alter table public.ticket_mensajes enable row level security;
create policy "tickets: los míos o el equipo" on public.tickets for select using (user_id = auth.uid() or public.is_admin());
create policy "tickets: crear el mío" on public.tickets for insert with check (user_id = auth.uid());
create policy "ticket_mensajes: ver" on public.ticket_mensajes for select using (exists (select 1 from public.tickets t where t.id = ticket_id and (t.user_id = auth.uid() or public.is_admin())));
create policy "ticket_mensajes: escribir" on public.ticket_mensajes for insert with check (exists (select 1 from public.tickets t where t.id = ticket_id and t.estado <> 'cerrado' and (t.user_id = auth.uid() or public.is_admin())));
create or replace function public.antes_ticket() returns trigger language plpgsql as $$
begin
  new.prioridad := case when new.tipo in ('seguridad','pago') then 'alta' else 'normal' end;
  new.estado := 'abierto'; return new;
end $$;
drop trigger if exists t_antes_ticket on public.tickets;
create trigger t_antes_ticket before insert on public.tickets for each row execute function public.antes_ticket();
create or replace function public.mensaje_ticket() returns trigger language plpgsql security definer set search_path = public as $$
declare t public.tickets;
begin
  new.autor_id := auth.uid(); new.es_equipo := public.is_admin(); new.cuerpo := ocultar_contacto(new.cuerpo);
  select * into t from tickets where id = new.ticket_id;
  update tickets set updated_at = now(), estado = case when new.es_equipo and estado = 'abierto' then 'en_proceso' when not new.es_equipo and estado = 'resuelto' then 'abierto' else estado end where id = t.id;
  if new.es_equipo then
    insert into notifications (user_id, icon, title, body) values (t.user_id, 'chat', 'Respuesta a tu ticket #' || t.numero, left(new.cuerpo, 60));
    perform encolar_correo(t.user_id, 'ticket', jsonb_build_object('numero', t.numero, 'asunto', t.asunto, 'mensaje', new.cuerpo, 'estado', 'en_proceso', 'estadoTxt', 'En proceso'));
  end if;
  return new;
end $$;
drop trigger if exists t_mensaje_ticket on public.ticket_mensajes;
create trigger t_mensaje_ticket before insert on public.ticket_mensajes for each row execute function public.mensaje_ticket();
create or replace function public.estado_ticket(p_id uuid, p_estado text) returns void language plpgsql security definer set search_path = public as $$
declare t public.tickets;
begin
  if not public.is_admin() then raise exception 'Solo el equipo'; end if;
  update tickets set estado = p_estado, updated_at = now(), asignado_a = coalesce(asignado_a, auth.uid()) where id = p_id returning * into t;
  if p_estado = 'resuelto' then perform encolar_correo(t.user_id, 'ticket', jsonb_build_object('numero', t.numero, 'asunto', t.asunto, 'estado', 'resuelto', 'estadoTxt', 'Resuelto')); end if;
end $$;

-- ---------------- Correos transaccionales: cola que vacía la función enviar-correo (Resend) ----------------
create table if not exists public.correos_salida (
  id bigserial primary key, user_id uuid references public.profiles(id) on delete cascade, para text not null,
  tipo text not null, datos jsonb not null default '{}', asunto text, html text,
  estado text not null default 'pendiente' check (estado in ('pendiente','enviado','error')), intentos int not null default 0, error text,
  created_at timestamptz not null default now(), enviado_at timestamptz
);
create index if not exists correos_pendientes on public.correos_salida (estado, created_at) where estado = 'pendiente';
alter table public.correos_salida enable row level security;
create policy "correos: los míos" on public.correos_salida for select using (user_id = auth.uid() or public.is_admin());
create or replace function public.encolar_correo(p_user uuid, p_tipo text, p_datos jsonb) returns void language plpgsql security definer set search_path = public as $$
declare mail text; nombre text;
begin
  select email into mail from auth.users where id = p_user; select split_part(full_name, ' ', 1) into nombre from profiles where id = p_user;
  if mail is null then return; end if;
  insert into correos_salida (user_id, para, tipo, datos) values (p_user, mail, p_tipo, p_datos || jsonb_build_object('nombre', coalesce(nombre, '')));
end $$;
create or replace function public.codigo_cita(p uuid) returns text language sql immutable as $$ select 'SD-' || upper(right(replace(p::text, '-', ''), 6)) $$;
create or replace function public.datos_cita(b public.bookings, para_prov boolean) returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('codigo', codigo_cita(b.id), 'servicio', coalesce(s.subcategory, s.title, 'Servicio'),
    'otro', case when para_prov then pc.full_name else pp.full_name end, 'fecha', to_char(b.date, 'DD/MM/YYYY'), 'franja', b.slot, 'distrito', b.district,
    'monto', b.total, 'comision', b.fee, 'soyProv', para_prov)
  from profiles pc, profiles pp left join services s on s.id = b.service_id where pc.id = b.client_id and pp.id = b.provider_id;
$$;
-- Disparadores de correo: cotización, elección, cita (creada / confirmada / terminada / cancelada) y reclamo resuelto
create or replace function public.correo_cotizacion() returns trigger language plpgsql security definer set search_path = public as $$
declare c public.conversations; n public.needs; quien text;
begin
  if new.kind <> 'quote' then return null; end if;
  select * into c from conversations where id = new.conversation_id; select * into n from needs where id = c.need_id;
  select full_name into quien from profiles where id = c.provider_id;
  perform encolar_correo(c.client_id, 'cotizacion', jsonb_build_object('proveedor', quien, 'servicio', coalesce(n.subcategory, (select subcategory from services where id = c.service_id), 'Servicio'), 'monto', new.data->'amount', 'prev', new.data->'prev', 'detalle', new.data->>'detail', 'cuando', coalesce(n.when_txt, '') || coalesce(' · ' || n.slot, '')));
  return null;
end $$;
drop trigger if exists t_correo_cotizacion on public.messages;
create trigger t_correo_cotizacion after insert on public.messages for each row execute function public.correo_cotizacion();
create or replace function public.correo_eleccion() returns trigger language plpgsql security definer set search_path = public as $$
declare c public.conversations; m public.messages;
begin
  if new.chosen_conversation is null or new.chosen_conversation is not distinct from old.chosen_conversation then return null; end if;
  select * into c from conversations where id = new.chosen_conversation;
  select * into m from messages where conversation_id = c.id and kind = 'quote' order by created_at desc limit 1;
  perform encolar_correo(c.provider_id, 'cotizacion_elegida', jsonb_build_object('cliente', (select split_part(full_name, ' ', 1) from profiles where id = new.client_id), 'servicio', new.subcategory, 'monto', m.data->'amount', 'distrito', new.district));
  return null;
end $$;
drop trigger if exists t_correo_eleccion on public.needs;
create trigger t_correo_eleccion after update of chosen_conversation on public.needs for each row execute function public.correo_eleccion();
create or replace function public.correo_cita() returns trigger language plpgsql security definer set search_path = public as $$
declare est text;
begin
  est := case when tg_op = 'INSERT' then 'solicitada' when new.status = old.status then null
              when new.status = 'confirmada' then 'confirmada' when new.status = 'terminada' then 'terminada' when new.status = 'cancelada' then 'cancelada' end;
  if est is null then return null; end if;
  perform encolar_correo(new.client_id, 'cita', datos_cita(new, false) || jsonb_build_object('estado', est, 'motivo', new.cancel_reason));
  perform encolar_correo(new.provider_id, 'cita', datos_cita(new, true) || jsonb_build_object('estado', est, 'motivo', new.cancel_reason));
  return null;
end $$;
drop trigger if exists t_correo_cita on public.bookings;
create trigger t_correo_cita after insert or update of status on public.bookings for each row execute function public.correo_cita();
create or replace function public.correo_reclamo() returns trigger language plpgsql security definer set search_path = public as $$
declare b public.bookings;
begin
  if new.estado = old.estado or new.estado = 'abierto' then return null; end if;
  select * into b from bookings where id = new.booking_id;
  perform encolar_correo(x, 'reclamo', jsonb_build_object('servicio', (select subcategory from services where id = b.service_id), 'codigo', codigo_cita(b.id),
    'favor', case when new.estado = 'a_favor_cliente' then 'cliente' else 'proveedor' end, 'nota', new.resolucion)) from unnest(array[b.client_id, b.provider_id]) x;
  return null;
end $$;
drop trigger if exists t_correo_reclamo on public.reclamos;
create trigger t_correo_reclamo after update of estado on public.reclamos for each row execute function public.correo_reclamo();

-- ---------------- Panel de control (solo equipo) ----------------
create or replace function public.admin_resumen() returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  if not public.is_admin() then raise exception 'Solo el equipo'; end if;
  select jsonb_build_object(
    'usuarios', (select count(*) from profiles), 'nuevos7', (select count(*) from profiles where created_at > now() - interval '7 days'),
    'sinCorreo', (select count(*) from auth.users where email_confirmed_at is null), 'sinDni', (select count(*) from profiles p where not exists (select 1 from identidades i where i.user_id = p.id)),
    'proveedores', (select count(distinct provider_id) from services), 'verifPend', (select count(distinct user_id) from verifications where status = 'pendiente'),
    'citasHoy', (select count(*) from bookings where date = current_date and status not in ('cancelada','rechazada')),
    'citasActivas', (select count(*) from bookings where status in ('pendiente','confirmada','en_camino','llego')),
    'solicitudes24', (select count(*) from needs where created_at > now() - interval '1 day'),
    'cotizaciones24', (select count(*) from cotizaciones where created_at > now() - interval '1 day'),
    'comisionesMes', (select coalesce(sum(fee), 0) from bookings where status = 'terminada' and fee_status = 'cobrada' and date_trunc('month', finished_at) = date_trunc('month', now())),
    'reclamosAbiertos', (select count(*) from reclamos where estado = 'abierto'),
    'ticketsAbiertos', (select count(*) from tickets where estado in ('abierto','en_proceso')),
    'alertas', (select count(*) from alertas_seguridad where not revisada),
    'correos24', (select count(*) from correos_salida where created_at > now() - interval '1 day')) into r;
  return r;
end $$;
create or replace function public.admin_usuarios(p_q text) returns jsonb language sql stable security definer set search_path = public as $$
  select case when not public.is_admin() then '[]'::jsonb else coalesce(jsonb_agg(x order by x->>'name'), '[]'::jsonb) end from (
    select jsonb_build_object('id', p.id, 'name', p.full_name, 'email', u.email, 'role', p.role, 'emailOk', u.email_confirmed_at is not null,
      'dni', case when p.dni_ult is not null then '•••••' || p.dni_ult end, 'suspended', p.suspended, 'motivo', p.motivo_suspension, 'strikes', p.contact_strikes,
      'cancelaciones', (select count(*) from bookings b where b.cancel_user = p.id),
      'comparteEquipo', (select count(distinct d2.user_id) from dispositivos d1 join dispositivos d2 on d2.device_id = d1.device_id and d2.user_id <> d1.user_id where d1.user_id = p.id),
      'creado', p.created_at) x
    from profiles p join auth.users u on u.id = p.id
    where p_q = '' or p.full_name ilike '%' || p_q || '%' or u.email ilike '%' || p_q || '%'
    limit 200) t;
$$;
create or replace function public.admin_alertas() returns jsonb language sql stable security definer set search_path = public as $$
  select case when not public.is_admin() then '[]'::jsonb else coalesce(jsonb_agg(a), '[]'::jsonb) end from (
    select jsonb_build_object('tipo', 'dispositivo', 'texto', count(*) || ' cuentas en el mismo equipo: ' || string_agg(p.full_name, ', ')) a
      from dispositivos d join profiles p on p.id = d.user_id group by d.device_id having count(*) > 1
    union all select jsonb_build_object('tipo', s.tipo, 'texto', coalesce(p.full_name, 'Alguien') || ': ' || coalesce(s.detalle, ''), 'ts', s.created_at)
      from alertas_seguridad s left join profiles p on p.id = s.user_id where not s.revisada
    union all select jsonb_build_object('tipo', 'contacto', 'texto', full_name || ' intentó compartir datos de contacto ' || contact_strikes || ' veces') from profiles where contact_strikes >= 3
    union all select jsonb_build_object('tipo', 'cancelaciones', 'texto', p.full_name || ' canceló ' || count(*) || ' citas') from bookings b join profiles p on p.id = b.cancel_user group by p.full_name having count(*) >= 3
  ) t;
$$;

-- =====================================================================
-- v15 · Empresas con RUC, hora exacta, recordatorios, preferencias de aviso, respuestas a reseñas,
--       reclamos con tipos, prioridad, evidencia y sanciones, límites contra abuso, métricas y derechos ARCO
-- Programar con pg_cron:  select cron.schedule('recordatorios', '7 * * * *', 'select public.recordatorios()');
-- =====================================================================
alter table public.profiles add column if not exists tipo_cuenta text not null default 'persona' check (tipo_cuenta in ('persona','empresa'));
alter table public.profiles add column if not exists advertencias int not null default 0;
alter table public.profiles add column if not exists eliminada_at timestamptz;
alter table public.needs add column if not exists hora_exacta time;            -- la hora que escribió el cliente (ej. 15:30)
alter table public.needs add column if not exists vencida boolean not null default false;
create or replace function public.guard_profile() returns trigger language plpgsql as $$
begin
  if current_setting('saveday.sys', true) = '1' or auth.uid() is null or auth.role() = 'service_role' or public.is_admin() then return new; end if;
  if new.role = 'admin' and old.role <> 'admin' then new.role := old.role; end if;
  new.is_verified := old.is_verified; new.oro_aprobado := old.oro_aprobado; new.formacion_verificada := old.formacion_verificada;
  new.dni_ult := old.dni_ult; new.suspended := old.suspended; new.motivo_suspension := old.motivo_suspension;
  new.tipo_cuenta := old.tipo_cuenta; new.advertencias := old.advertencias; new.eliminada_at := old.eliminada_at;
  return new;
end $$;

-- ---------------- Empresas ----------------
-- RUC: 11 dígitos, empieza en 10, 15, 17 o 20, dígito verificador módulo 11 (pesos 5,4,3,2,7,6,5,4,3,2)
create or replace function public.ruc_valido(p text) returns boolean language plpgsql immutable as $$
declare w int[] := array[5,4,3,2,7,6,5,4,3,2]; t int := 0; d int;
begin
  if p is null or p !~ '^(10|15|17|20)\d{9}$' then return false; end if;
  for i in 1..10 loop t := t + substr(p, i, 1)::int * w[i]; end loop;
  d := 11 - (t % 11); if d = 10 then d := 0; elsif d = 11 then d := 1; end if;
  return d = substr(p, 11, 1)::int;
end $$;
create table if not exists public.empresas (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  ruc text not null unique check (public.ruc_valido(ruc)), razon_social text not null, representante text not null, actividad text,
  estado text not null default 'sin_documentos' check (estado in ('sin_documentos','pendiente','aprobada','rechazada')),
  ficha_ruc_path text, vigencia_poder_path text, nota text, revisado_por uuid references public.profiles(id), revisado_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.empresas enable row level security;
create policy "empresas: la mía o el equipo" on public.empresas for select using (user_id = auth.uid() or public.is_admin());
create policy "empresas: pública si está aprobada" on public.empresas for select using (estado = 'aprobada');
create policy "empresas: crear la mía" on public.empresas for insert with check (user_id = auth.uid());
create policy "empresas: subir documentos" on public.empresas for update using (user_id = auth.uid() and estado in ('sin_documentos','rechazada'))
  with check (user_id = auth.uid() and estado in ('sin_documentos','pendiente'));
insert into storage.buckets (id, name, public) values ('empresas', 'empresas', false) on conflict (id) do nothing;
create policy "empresas: subir mis documentos" on storage.objects for insert with check (bucket_id = 'empresas' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "empresas: ver documentos" on storage.objects for select using (bucket_id = 'empresas' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
-- Al registrarse como empresa (metadatos tipo=empresa, ruc, razon) se crea su ficha
create or replace function public.empresa_al_registrarse() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.raw_user_meta_data->>'tipo' = 'empresa' then
    if not ruc_valido(new.raw_user_meta_data->>'ruc') then raise exception 'RUC inválido'; end if;
    perform set_config('saveday.sys', '1', true);
    update profiles set tipo_cuenta = 'empresa', role = 'proveedor' where id = new.id;
    perform set_config('saveday.sys', '', true);
    insert into empresas (user_id, ruc, razon_social, representante) values (new.id, new.raw_user_meta_data->>'ruc', coalesce(new.raw_user_meta_data->>'razon', ''), coalesce(new.raw_user_meta_data->>'full_name', ''));
  end if;
  return null;
end $$;
drop trigger if exists t_zz_empresa_registro on auth.users;
create trigger t_zz_empresa_registro after insert on auth.users for each row execute function public.empresa_al_registrarse();
create or replace function public.revisar_empresa(p_user uuid, p_ok boolean, p_nota text) returns void language plpgsql security definer set search_path = public as $$
declare e public.empresas;
begin
  if not public.is_admin() then raise exception 'Solo el equipo'; end if;
  update empresas set estado = case when p_ok then 'aprobada' else 'rechazada' end, nota = p_nota, revisado_por = auth.uid(), revisado_at = now() where user_id = p_user returning * into e;
  insert into notifications (user_id, icon, title, body) values (p_user, case when p_ok then 'verified' else 'shield' end, case when p_ok then 'Tu empresa fue verificada' else 'Revisa los datos de tu empresa' end, coalesce(p_nota, ''));
  perform encolar_correo(p_user, 'empresa', jsonb_build_object('razon', e.razon_social, 'ruc', e.ruc, 'ok', p_ok, 'nota', p_nota));
  insert into auditoria (por, accion, usuario, motivo) values (auth.uid(), case when p_ok then 'aprobar_empresa' else 'rechazar_empresa' end, p_user, p_nota);
end $$;

-- ---------------- Reseñas: respuesta pública del proveedor (una vez) ----------------
alter table public.reviews add column if not exists respuesta text;
alter table public.reviews add column if not exists respuesta_at timestamptz;
create or replace function public.responder_resena(p_review uuid, p_texto text) returns void language plpgsql security definer set search_path = public as $$
begin
  if length(trim(coalesce(p_texto, ''))) < 3 then raise exception 'Escribe tu respuesta'; end if;
  update reviews set respuesta = left(ocultar_contacto(trim(p_texto)), 300), respuesta_at = now() where id = p_review and provider_id = auth.uid() and respuesta is null;
  if not found then raise exception 'No puedes responder esta reseña'; end if;
end $$;

-- ---------------- Preferencias de avisos por correo ----------------
create table if not exists public.preferencias_aviso (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  cotizaciones boolean not null default true, citas boolean not null default true, recordatorios boolean not null default true, novedades boolean not null default false
);
alter table public.preferencias_aviso enable row level security;
create policy "preferencias: las mías" on public.preferencias_aviso for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create or replace function public.encolar_correo(p_user uuid, p_tipo text, p_datos jsonb) returns void language plpgsql security definer set search_path = public as $$
declare mail text; nombre text; pr public.preferencias_aviso; grupo text;
begin
  select email into mail from auth.users where id = p_user; select split_part(full_name, ' ', 1) into nombre from profiles where id = p_user and eliminada_at is null;
  if mail is null or nombre is null then return; end if;
  grupo := case when p_tipo in ('cotizacion','cotizacion_elegida','nuevas_solicitudes') then 'cotizaciones' when p_tipo = 'cita' then 'citas'
                when p_tipo in ('recordatorio_cotizaciones','recordatorio_cita','solicitud_vencida','cita_por_confirmar') then 'recordatorios' end;
  select * into pr from preferencias_aviso where user_id = p_user;
  if pr.user_id is not null and ((grupo = 'cotizaciones' and not pr.cotizaciones) or (grupo = 'citas' and not pr.citas) or (grupo = 'recordatorios' and not pr.recordatorios)) then return; end if;
  insert into correos_salida (user_id, para, tipo, datos) values (p_user, mail, p_tipo, p_datos || jsonb_build_object('nombre', coalesce(nombre, '')));
end $$;

-- ---------------- Reclamos v2 ----------------
alter table public.reclamos drop constraint if exists reclamos_motivo_check;
alter table public.reclamos add constraint reclamos_motivo_check check (motivo in ('no_vino','llego_tarde','trabajo_incompleto','cobro_distinto','dano','pago_fuera','seguridad','cliente_ausente','no_pago','cancelo_tarde','trato','otro'));
alter table public.reclamos drop constraint if exists reclamos_estado_check;
alter table public.reclamos add constraint reclamos_estado_check check (estado in ('abierto','a_favor_cliente','a_favor_proveedor','parcial'));
alter table public.reclamos add column if not exists prioridad text not null default 'normal' check (prioridad in ('urgente','alta','normal'));
alter table public.reclamos add column if not exists vence_at timestamptz;
alter table public.reclamos add column if not exists evidencias text[] not null default '{}';
alter table public.reclamos add column if not exists sancion text check (sancion in ('ninguna','advertencia','suspension'));
alter table public.reclamos add column if not exists sancion_a uuid references public.profiles(id);
alter table public.reclamos add column if not exists monto_ajustado numeric(10,2);
create or replace function public.prioridad_reclamo() returns trigger language plpgsql as $$
begin
  new.prioridad := case when new.motivo = 'seguridad' then 'urgente' when new.motivo in ('dano','no_pago','pago_fuera') then 'alta' else 'normal' end;
  new.vence_at := now() + case new.prioridad when 'urgente' then interval '2 hours' when 'alta' then interval '24 hours' else interval '48 hours' end;
  return new;
end $$;
drop trigger if exists t_prioridad_reclamo on public.reclamos;
create trigger t_prioridad_reclamo before insert on public.reclamos for each row execute function public.prioridad_reclamo();
insert into storage.buckets (id, name, public) values ('reclamos', 'reclamos', false) on conflict (id) do nothing;
create policy "reclamos: subir evidencia" on storage.objects for insert with check (bucket_id = 'reclamos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "reclamos: ver evidencia" on storage.objects for select using (bucket_id = 'reclamos' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
drop function if exists public.abrir_reclamo(uuid, text, text);
drop function if exists public.resolver_reclamo(uuid, text, text);
create or replace function public.abrir_reclamo(p_booking uuid, p_motivo text, p_detalle text, p_fotos text[] default '{}') returns uuid language plpgsql security definer set search_path = public as $$
declare b public.bookings; r uuid;
begin
  select * into b from bookings where id = p_booking;
  if auth.uid() not in (b.client_id, b.provider_id) then raise exception 'No autorizado'; end if;
  if b.status in ('cancelada','rechazada') then raise exception 'La cita está cancelada'; end if;
  if b.status = 'terminada' and b.finished_at < now() - interval '72 hours' then raise exception 'Pasó el plazo para reclamar (72 horas)'; end if;
  insert into reclamos (booking_id, abierto_por, motivo, detalle, evidencias) values (p_booking, auth.uid(), p_motivo, ocultar_contacto(p_detalle), coalesce(p_fotos[1:3], '{}')) returning id into r;
  perform aviso_cita(b, 'Se abrió un reclamo sobre esta cita. El equipo de SaveDay lo revisará y la comisión queda congelada hasta resolverlo.');
  return r;
end $$;
-- Resolver: a favor del cliente, del proveedor o con monto ajustado; opcional advertencia o suspensión
create or replace function public.resolver_reclamo(p_id uuid, p_favor text, p_nota text, p_monto numeric default null, p_sancion text default 'ninguna', p_sancion_a text default 'proveedor') returns void language plpgsql security definer set search_path = public as $$
declare r public.reclamos; b public.bookings; nueva numeric; quien uuid;
begin
  if not public.is_admin() then raise exception 'Solo el equipo resuelve reclamos'; end if;
  if length(trim(coalesce(p_nota, ''))) < 5 then raise exception 'Escribe una nota para las partes'; end if;
  select * into r from reclamos where id = p_id; select * into b from bookings where id = r.booking_id for update;
  if r.estado <> 'abierto' then raise exception 'Este reclamo ya se resolvió'; end if;
  quien := case when p_sancion_a = 'cliente' then b.client_id else b.provider_id end;
  update reclamos set estado = case p_favor when 'cliente' then 'a_favor_cliente' when 'parcial' then 'parcial' else 'a_favor_proveedor' end, resuelto_por = auth.uid(), resolucion = p_nota, resuelto_at = now(),
    monto_ajustado = case when p_favor = 'parcial' then p_monto end, sancion = nullif(p_sancion, 'ninguna'), sancion_a = case when p_sancion <> 'ninguna' then quien end where id = p_id;
  if p_favor = 'cliente' then
    if b.fee_status in ('retenida','cobrada') then
      update wallets set retenido = greatest(0, retenido - case when b.fee_status = 'retenida' then b.fee else 0 end) where user_id = b.provider_id;
      perform mover_saldo(b.provider_id, b.fee, 'devolucion', 'Devolución por reclamo resuelto', b.id);
    end if;
    update bookings set status = 'cancelada', cancelled_by = 'proveedor', cancel_user = b.provider_id, cancel_reason = 'Reclamo: ' || p_nota,
      fee_status = case when fee_status in ('retenida','cobrada') then 'devuelta' else fee_status end where id = b.id;
  elsif p_favor = 'parcial' then
    if p_monto is null or p_monto <= 0 or p_monto >= b.total then raise exception 'El monto ajustado debe ser menor al acordado'; end if;
    nueva := round(p_monto * 0.07, 2);
    if b.fee_status in ('retenida','cobrada') and b.fee > nueva then perform mover_saldo(b.provider_id, b.fee - nueva, 'devolucion', 'Ajuste de comisión por reclamo', b.id);
      if b.fee_status = 'retenida' then update wallets set retenido = greatest(0, retenido - (b.fee - nueva)) where user_id = b.provider_id; end if; end if;
    update bookings set total = p_monto, fee = nueva where id = b.id;
    if b.status <> 'terminada' then perform terminar_cita(b.id, true); end if;
  elsif b.status <> 'terminada' then perform terminar_cita(b.id, true);
  end if;
  if p_sancion = 'advertencia' then
    perform set_config('saveday.sys', '1', true); update profiles set advertencias = advertencias + 1 where id = quien; perform set_config('saveday.sys', '', true);
    insert into notifications (user_id, icon, title, body) values (quien, 'shield', 'Recibiste una advertencia', p_nota);
  elsif p_sancion = 'suspension' then perform suspender_usuario(quien, true, 'Reclamo: ' || p_nota);
  end if;
end $$;

-- ---------------- Límites contra abuso ----------------
create or replace function public.limite_solicitudes() returns trigger language plpgsql as $$
begin
  if (select count(*) from needs where client_id = new.client_id and created_at > now() - interval '1 day') >= 5 then raise exception 'Llegaste al máximo de 5 solicitudes por día'; end if;
  return new;
end $$;
drop trigger if exists t_limite_solicitudes on public.needs;
create trigger t_limite_solicitudes before insert on public.needs for each row execute function public.limite_solicitudes();
create or replace function public.limite_mensajes() returns trigger language plpgsql as $$
begin
  if new.kind = 'system' then return new; end if;
  if (select count(*) from messages where sender_id = auth.uid() and created_at > now() - interval '1 minute') >= 30 then raise exception 'Estás enviando mensajes muy rápido. Espera un momento.'; end if;
  if new.kind = 'quote' and (select count(*) from messages where sender_id = auth.uid() and kind = 'quote' and created_at > now() - interval '1 hour') >= 30 then raise exception 'Enviaste muchas cotizaciones en una hora'; end if;
  return new;
end $$;
drop trigger if exists t_limite_mensajes on public.messages;
create trigger t_limite_mensajes before insert on public.messages for each row execute function public.limite_mensajes();
create or replace function public.limite_tickets() returns trigger language plpgsql as $$
begin
  if (select count(*) from tickets where user_id = new.user_id and created_at > now() - interval '1 day') >= 5 then raise exception 'Ya abriste 5 tickets hoy'; end if;
  return new;
end $$;
drop trigger if exists t_limite_tickets on public.tickets;
create trigger t_limite_tickets before insert on public.tickets for each row execute function public.limite_tickets();

-- Alerta por correo cuando alguien entra desde un equipo nuevo (en Supabase se recomienda además MFA con app autenticadora)
create or replace function public.registrar_dispositivo(p_device text) returns void language plpgsql security definer set search_path = public as $$
declare nuevo boolean; tiene boolean;
begin
  if auth.uid() is null or length(coalesce(p_device, '')) < 6 then return; end if;
  select exists (select 1 from dispositivos where user_id = auth.uid()) into tiene;
  insert into dispositivos (user_id, device_id) values (auth.uid(), left(p_device, 64)) on conflict (user_id, device_id) do update set ultimo = now() returning (xmax = 0) into nuevo;
  if nuevo and tiene then perform encolar_correo(auth.uid(), 'nuevo_ingreso', jsonb_build_object('cuando', to_char(now() at time zone 'America/Lima', 'DD/MM/YYYY HH24:MI'))); end if;
end $$;

-- ---------------- Recordatorios (cron cada hora) ----------------
create table if not exists public.recordatorios_enviados (clave text primary key, enviado_at timestamptz not null default now());
alter table public.recordatorios_enviados enable row level security;
create or replace function private.una_vez(p_clave text, p_cada interval) returns boolean language plpgsql security definer set search_path = public as $$
begin
  insert into recordatorios_enviados (clave) values (p_clave) on conflict (clave) do update set enviado_at = now() where recordatorios_enviados.enviado_at < now() - p_cada;
  return found;
end $$;
create or replace function public.recordatorios() returns int language plpgsql security definer set search_path = public, private as $$
declare n record; b public.bookings; p record; c int := 0; q int;
begin
  -- 1) Solicitudes que vencen a las 72 h sin elección
  for n in select * from needs where status = 'abierta' and created_at < now() - interval '72 hours' loop
    update needs set status = 'cerrada', vencida = true where id = n.id;
    select count(*) into q from cotizaciones where need_id = n.id and estado <> 'reemplazada';
    insert into notifications (user_id, icon, title, body, need_id) values (n.client_id, 'clock', 'Tu solicitud de ' || coalesce(n.subcategory, n.category) || ' venció', 'Puedes volver a publicarla', n.id);
    perform encolar_correo(n.client_id, 'solicitud_vencida', jsonb_build_object('servicio', n.subcategory, 'cotizaciones', q)); c := c + 1;
  end loop;
  -- 2) Cotizaciones por elegir (a partir de 3 h, una vez al día)
  for n in select x.*, (select count(*) from cotizaciones k where k.need_id = x.id and k.estado = 'pendiente') as q from needs x where x.status = 'abierta' and x.created_at < now() - interval '3 hours' loop
    if n.q > 0 and private.una_vez('elige:' || n.id, interval '24 hours') then
      insert into notifications (user_id, icon, title, body, need_id) values (n.client_id, 'quote', 'Tienes ' || n.q || ' cotizaciones por revisar', coalesce(n.subcategory, ''), n.id);
      perform encolar_correo(n.client_id, 'recordatorio_cotizaciones', jsonb_build_object('servicio', n.subcategory, 'cotizaciones', n.q, 'horas', greatest(1, extract(epoch from (n.created_at + interval '72 hours' - now())) / 3600)::int)); c := c + 1;
    end if;
  end loop;
  -- 3) Proveedores con solicitudes que aún pueden cotizar (resumen cada 12 h)
  for p in select s.provider_id, count(distinct x.id) as total from services s join needs x on x.category = s.category and x.status = 'abierta' and x.client_id <> s.provider_id
           where s.is_active and atiende_en(s.provider_id, x.district) and not exists (select 1 from conversations k where k.need_id = x.id and k.provider_id = s.provider_id)
             and (select count(*) from cotizaciones k where k.need_id = x.id) < coalesce(x.max_quotes, 5) group by s.provider_id loop
    if private.una_vez('nuevas:' || p.provider_id, interval '12 hours') then
      insert into notifications (user_id, icon, title, body) values (p.provider_id, 'bell', 'Puedes cotizar ' || p.total || ' solicitudes', 'Las primeras 5 cotizaciones son las que el cliente compara');
      perform encolar_correo(p.provider_id, 'nuevas_solicitudes', jsonb_build_object('total', p.total, 'lista', '[]'::jsonb)); c := c + 1;
    end if;
  end loop;
  -- 4) Cita de mañana y citas sin confirmar después de 2 h
  for b in select * from bookings where status = 'confirmada' and date = (now() at time zone 'America/Lima')::date + 1 loop
    if private.una_vez('cita:' || b.id, interval '2 days') then
      perform encolar_correo(b.client_id, 'recordatorio_cita', datos_cita(b, false)); perform encolar_correo(b.provider_id, 'recordatorio_cita', datos_cita(b, true));
      insert into notifications (user_id, icon, title, body) values (b.client_id, 'cal', 'Mañana tienes una cita', b.slot), (b.provider_id, 'cal', 'Mañana tienes una cita', b.slot); c := c + 1;
    end if;
  end loop;
  for b in select * from bookings where status = 'pendiente' and created_at < now() - interval '2 hours' loop
    if private.una_vez('conf:' || b.id, interval '12 hours') then
      perform encolar_correo(b.provider_id, 'cita_por_confirmar', datos_cita(b, true));
      insert into notifications (user_id, icon, title, body) values (b.provider_id, 'cal', 'Tienes una cita por confirmar', to_char(b.date, 'DD/MM') || ' · ' || b.slot); c := c + 1;
    end if;
  end loop;
  return c;
end $$;
revoke execute on function public.recordatorios() from public, anon, authenticated;

-- ---------------- Derechos ARCO: descargar mis datos y eliminar mi cuenta ----------------
create or replace function public.exportar_mis_datos() returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('generado', now(),
    'cuenta', (select jsonb_build_object('nombre', p.full_name, 'correo', u.email, 'rol', p.role, 'tipo', p.tipo_cuenta, 'distrito', p.district, 'creado', p.created_at, 'dni', '•••••' || p.dni_ult) from profiles p join auth.users u on u.id = p.id where p.id = auth.uid()),
    'empresa', (select to_jsonb(e) - 'ficha_ruc_path' - 'vigencia_poder_path' from empresas e where e.user_id = auth.uid()),
    'anuncios', (select coalesce(jsonb_agg(jsonb_build_object('titulo', title, 'servicio', subcategory, 'precio', price, 'distrito', district)), '[]') from services where provider_id = auth.uid()),
    'solicitudes', (select coalesce(jsonb_agg(jsonb_build_object('servicio', subcategory, 'descripcion', description, 'distrito', district, 'estado', status, 'fecha', created_at)), '[]') from needs where client_id = auth.uid()),
    'citas', (select coalesce(jsonb_agg(jsonb_build_object('fecha', date, 'franja', slot, 'monto', total, 'estado', status)), '[]') from bookings where auth.uid() in (client_id, provider_id)),
    'movimientos_saldo', (select coalesce(jsonb_agg(jsonb_build_object('monto', monto, 'tipo', tipo, 'detalle', txt, 'fecha', created_at)), '[]') from wallet_movements where user_id = auth.uid()),
    'tickets', (select coalesce(jsonb_agg(jsonb_build_object('numero', numero, 'asunto', asunto, 'estado', estado)), '[]') from tickets where user_id = auth.uid()));
$$;
create or replace function public.eliminar_mi_cuenta(p_confirmacion text) returns void language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'Inicia sesión'; end if;
  if upper(trim(coalesce(p_confirmacion, ''))) <> 'ELIMINAR' then raise exception 'Escribe ELIMINAR para confirmar'; end if;
  if exists (select 1 from bookings where u in (client_id, provider_id) and status in ('pendiente','confirmada','en_camino','llego')) then raise exception 'Tienes citas activas. Termínalas o cancélalas antes.'; end if;
  perform encolar_correo(u, 'cuenta_eliminada', '{}');
  perform set_config('saveday.sys', '1', true);
  update profiles set full_name = 'Cuenta eliminada', eliminada_at = now(), suspended = true, district = null where id = u;
  perform set_config('saveday.sys', '', true);
  update services set is_active = false where provider_id = u;
  update needs set status = 'cerrada' where client_id = u and status = 'abierta';
  delete from identidades where user_id = u; delete from dispositivos where user_id = u; delete from solicitud_ubicacion where need_id in (select id from needs where client_id = u);
  update auth.users set email = 'eliminada+' || u || '@saveday.invalid', raw_user_meta_data = '{}' where id = u;
  insert into auditoria (por, accion, usuario, motivo) values (u, 'eliminar_cuenta', u, 'Pedido de la persona (Ley 29733)');
end $$;

-- ---------------- Métricas del panel: cualquier rango, comparado con el anterior ----------------
create or replace function public.admin_metricas(p_desde timestamptz, p_hasta timestamptz) returns jsonb language plpgsql stable security definer set search_path = public as $$
declare d interval := p_hasta - p_desde; r jsonb;
begin
  if not public.is_admin() then raise exception 'Solo el equipo'; end if;
  with per as (select 'actual' k, p_desde a, p_hasta z union all select 'anterior', p_desde - d, p_desde),
  m as (select per.k, jsonb_build_object(
      'solicitudes', (select count(*) from needs where created_at >= per.a and created_at < per.z),
      'cotizaciones', (select count(*) from cotizaciones where created_at >= per.a and created_at < per.z),
      'citas', (select count(*) from bookings where created_at >= per.a and created_at < per.z),
      'terminadas', (select count(*) from bookings where status = 'terminada' and finished_at >= per.a and finished_at < per.z),
      'canceladas', (select count(*) from bookings where status = 'cancelada' and created_at >= per.a and created_at < per.z),
      'gmv', (select coalesce(sum(total), 0) from bookings where status = 'terminada' and finished_at >= per.a and finished_at < per.z),
      'comisiones', (select coalesce(sum(fee), 0) from bookings where fee_status = 'cobrada' and finished_at >= per.a and finished_at < per.z),
      'nuevos', (select count(*) from profiles where created_at >= per.a and created_at < per.z),
      'reclamos', (select count(*) from reclamos where created_at >= per.a and created_at < per.z),
      'tickets', (select count(*) from tickets where created_at >= per.a and created_at < per.z),
      'conversion', (select coalesce(round(100.0 * count(*) filter (where chosen_conversation is not null) / nullif(count(*), 0)), 0) from needs where created_at >= per.a and created_at < per.z)) v from per)
  select jsonb_build_object('actual', (select v from m where k = 'actual'), 'anterior', (select v from m where k = 'anterior'),
    'serie', (select coalesce(jsonb_agg(jsonb_build_object('t', g, 'solicitudes', (select count(*) from needs where created_at >= g and created_at < g + paso), 'citas', (select count(*) from bookings where created_at >= g and created_at < g + paso)) order by g), '[]')
              from (select case when d <= interval '1 day' then interval '1 hour' when d <= interval '62 days' then interval '1 day' else interval '1 month' end paso) s, generate_series(p_desde, p_hasta - interval '1 second', s.paso) g),
    'topCats', (select coalesce(jsonb_agg(jsonb_build_array(category, n)), '[]') from (select category, count(*) n from needs where created_at >= p_desde and created_at < p_hasta group by 1 order by 2 desc limit 5) t),
    'topDist', (select coalesce(jsonb_agg(jsonb_build_array(district, n)), '[]') from (select district, count(*) n from needs where created_at >= p_desde and created_at < p_hasta group by 1 order by 2 desc limit 5) t),
    'reclamosPorTipo', (select coalesce(jsonb_object_agg(motivo, n), '{}') from (select motivo, count(*) n from reclamos where created_at >= p_desde and created_at < p_hasta group by 1) t)) into r;
  return r;
end $$;

-- =====================================================================
-- v16 · Política de cancelación con plazo
--   · Sin confirmar o con 24 h o más de anticipación: sin costo (se devuelve la comisión retenida).
--   · Menos de 24 h: el proveedor pierde la comisión retenida y baja en las búsquedas 7 días;
--     el cliente suma una cancelación tardía (3 en 90 días = 7 días sin poder agendar).
--   · No presentarse (reclamo "no vino" a favor del cliente): el proveedor pierde la comisión y baja 14 días.
-- =====================================================================
alter table public.bookings drop constraint if exists bookings_fee_status_check;
alter table public.bookings add constraint bookings_fee_status_check check (fee_status in ('retenida','cobrada','devuelta','penalidad'));
alter table public.bookings add column if not exists cancel_tardia text check (cancel_tardia in ('tardia','grave'));
alter table public.profiles add column if not exists penalizado_hasta timestamptz;
alter table public.profiles add column if not exists sin_agendar_hasta timestamptz;
-- Inicio de la franja ("3 – 5 pm" → 15:00; "11 am – 1 pm" → 11:00)
create or replace function public.inicio_franja(p_slot text) returns time language plpgsql immutable as $$
declare m text[]; h int; ap text;
begin
  m := regexp_match(coalesce(p_slot, ''), '(\d{1,2})(?::(\d{2}))?\s*(am|pm|m\M)?', 'i');
  if m is null then return time '12:00'; end if;
  h := m[1]::int; ap := lower(coalesce(m[3], (regexp_match(p_slot, '(am|pm)', 'i'))[1], ''));
  if ap = 'pm' and h < 12 then h := h + 12; elsif ap = 'am' and h = 12 then h := 0; end if;
  return make_time(h, coalesce(m[2], '0')::int, 0);
end $$;
drop function if exists public.cancelar_cita(uuid, text);
create or replace function public.cancelar_cita(p_id uuid, p_motivo text) returns jsonb language plpgsql security definer set search_path = public as $$
declare b public.bookings; quien text; horas numeric; nivel text := 'libre'; n int;
begin
  select * into b from bookings where id = p_id for update;
  if auth.uid() not in (b.client_id, b.provider_id) then raise exception 'No autorizado'; end if;
  if b.status in ('terminada','cancelada','rechazada') then raise exception 'La cita ya está cerrada'; end if;
  if length(trim(coalesce(p_motivo, ''))) < 3 then raise exception 'Escribe el motivo de la cancelación'; end if;
  quien := case when auth.uid() = b.provider_id then 'proveedor' else 'cliente' end;
  horas := extract(epoch from ((b.date + inicio_franja(b.slot)) at time zone 'America/Lima') - now()) / 3600;
  if b.status in ('confirmada','en_camino','llego') and horas < 24 then nivel := case when horas < 2 or b.status in ('en_camino','llego') then 'grave' else 'tardia' end; end if;
  update bookings set status = 'cancelada', cancel_reason = ocultar_contacto(trim(p_motivo)), cancelled_by = quien, cancel_user = auth.uid(), cancel_tardia = nullif(nivel, 'libre'),
    fee_status = case when fee_status = 'retenida' then case when nivel <> 'libre' and quien = 'proveedor' then 'penalidad' else 'devuelta' end else fee_status end where id = p_id;
  if b.fee_status = 'retenida' then
    update wallets set retenido = greatest(0, retenido - b.fee) where user_id = b.provider_id;
    if nivel = 'libre' or quien = 'cliente' then perform mover_saldo(b.provider_id, b.fee, 'devolucion', 'Devolución de retención · cita cancelada', b.id);
    else insert into wallet_movements (user_id, monto, tipo, txt, booking_id) values (b.provider_id, 0, 'cobro', 'Penalidad por cancelación tardía S/ ' || b.fee, b.id); end if;
  end if;
  perform set_config('saveday.sys', '1', true);
  if nivel <> 'libre' and quien = 'proveedor' then update profiles set penalizado_hasta = now() + interval '7 days' where id = b.provider_id; end if;
  if nivel <> 'libre' and quien = 'cliente' then
    select count(*) into n from bookings where cancel_user = b.client_id and cancel_tardia is not null and created_at > now() - interval '90 days';
    if n >= 3 then update profiles set sin_agendar_hasta = now() + interval '7 days' where id = b.client_id;
      insert into notifications (user_id, icon, title, body) values (b.client_id, 'shield', 'No podrás agendar por 7 días', '3 cancelaciones tardías en 90 días'); end if;
  end if;
  perform set_config('saveday.sys', '', true);
  perform aviso_cita(b, 'Cita cancelada por ' || case quien when 'proveedor' then 'quien ofrece el servicio' else 'el cliente' end || case when nivel <> 'libre' then ' (tardía)' else '' end || '. Motivo: ' || ocultar_contacto(trim(p_motivo)));
  insert into notifications (user_id, icon, title, body, chat_id) values (case when quien = 'proveedor' then b.client_id else b.provider_id end, 'x', 'Cita cancelada', ocultar_contacto(trim(p_motivo)), b.conversation_id);
  return jsonb_build_object('nivel', nivel, 'horas', round(horas, 1));
end $$;
-- Quien tiene castigo para agendar no puede crear citas
create or replace function public.puede_agendar() returns trigger language plpgsql security definer set search_path = public as $$
declare h timestamptz;
begin
  select sin_agendar_hasta into h from profiles where id = new.client_id;
  if h is not null and h > now() then raise exception 'Por cancelaciones tardías no puedes agendar hasta el %', to_char(h at time zone 'America/Lima', 'DD/MM/YYYY'); end if;
  return new;
end $$;
drop trigger if exists t_puede_agendar on public.bookings;
create trigger t_puede_agendar before insert on public.bookings for each row execute function public.puede_agendar();
-- No presentarse: al resolver "no vino" a favor del cliente, la comisión queda como penalidad
create or replace function public.penalidad_no_vino() returns trigger language plpgsql security definer set search_path = public as $$
declare b public.bookings;
begin
  if new.estado = 'a_favor_cliente' and old.estado = 'abierto' and new.motivo = 'no_vino' then
    select * into b from bookings where id = new.booking_id;
    if b.fee_status = 'devuelta' and b.fee > 0 then
      perform mover_saldo(b.provider_id, -b.fee, 'cobro', 'Penalidad por no presentarse', b.id);
      update bookings set fee_status = 'penalidad' where id = b.id;
    end if;
    perform set_config('saveday.sys', '1', true); update profiles set penalizado_hasta = now() + interval '14 days' where id = b.provider_id; perform set_config('saveday.sys', '', true);
  end if;
  return null;
end $$;
drop trigger if exists t_penalidad_no_vino on public.reclamos;
create trigger t_penalidad_no_vino after update of estado on public.reclamos for each row execute function public.penalidad_no_vino();
-- El usuario no puede quitarse los castigos
create or replace function public.guard_profile() returns trigger language plpgsql as $$
begin
  if current_setting('saveday.sys', true) = '1' or auth.uid() is null or auth.role() = 'service_role' or public.is_admin() then return new; end if;
  if new.role = 'admin' and old.role <> 'admin' then new.role := old.role; end if;
  new.is_verified := old.is_verified; new.oro_aprobado := old.oro_aprobado; new.formacion_verificada := old.formacion_verificada;
  new.dni_ult := old.dni_ult; new.suspended := old.suspended; new.motivo_suspension := old.motivo_suspension;
  new.tipo_cuenta := old.tipo_cuenta; new.advertencias := old.advertencias; new.eliminada_at := old.eliminada_at;
  new.penalizado_hasta := old.penalizado_hasta; new.sin_agendar_hasta := old.sin_agendar_hasta;
  return new;
end $$;

-- =====================================================================
-- v17: recompensas por completar el perfil, presentación revisada y Libro de Reclamaciones
-- =====================================================================
-- Cada recompensa se paga una sola vez por persona (llave = hash del DNI; si no hay DNI, el id).
create table if not exists public.recompensas (
  llave text not null, tipo text not null check (tipo in ('correo','identidad','cul','presentacion','perfil','ref3','ref10')),
  user_id uuid references public.profiles(id) on delete set null, monto numeric(8,2) not null, created_at timestamptz not null default now(),
  primary key (llave, tipo)
);
alter table public.recompensas enable row level security;
create policy "recompensas: las mías" on public.recompensas for select using (auth.uid() = user_id);

-- Montos (editar aquí y en config.js RECOMPENSAS)
create or replace function private.monto_recompensa(p_tipo text) returns numeric language sql immutable as $$
  select case p_tipo when 'correo' then 1 when 'identidad' then 5 when 'cul' then 5 when 'presentacion' then 3 when 'perfil' then 2 when 'ref3' then 5 when 'ref10' then 15 else 0 end::numeric $$;

-- Presentación del proveedor: video corto o 3–6 fotos, revisada por el equipo antes de mostrarse
create table if not exists public.presentaciones (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  video_path text, fotos text[] not null default '{}', estado text not null default 'pendiente' check (estado in ('pendiente','aprobado','rechazado')),
  nota text, revisado_por uuid references public.profiles(id), updated_at timestamptz not null default now(),
  check (video_path is not null or cardinality(fotos) between 3 and 6)
);
alter table public.presentaciones enable row level security;
create policy "presentación: la mía" on public.presentaciones for select using (auth.uid() = user_id or public.is_admin());
create policy "presentación: aprobadas" on public.presentaciones for select using (estado = 'aprobado');
insert into storage.buckets (id, name, public) values ('presentacion','presentacion', false) on conflict (id) do nothing;
create policy "presentación: subir lo mío" on storage.objects for insert
  with check (bucket_id = 'presentacion' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "presentación: ver" on storage.objects for select
  using (bucket_id = 'presentacion' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()
         or exists (select 1 from public.presentaciones p where p.user_id::text = (storage.foldername(name))[1] and p.estado = 'aprobado')));

create or replace function public.guardar_presentacion(p_video text, p_fotos text[]) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Ingresa primero'; end if;
  if p_video is not null and split_part(p_video, '/', 1) <> auth.uid()::text then raise exception 'Archivo no válido'; end if;
  if exists (select 1 from unnest(coalesce(p_fotos, '{}')) f where split_part(f, '/', 1) <> auth.uid()::text) then raise exception 'Archivo no válido'; end if;
  insert into presentaciones (user_id, video_path, fotos, estado, updated_at) values (auth.uid(), p_video, coalesce(p_fotos, '{}'), 'pendiente', now())
  on conflict (user_id) do update set video_path = excluded.video_path, fotos = excluded.fotos, estado = 'pendiente', nota = null, updated_at = now();
end $$;

create or replace function public.revisar_presentacion(p_user uuid, p_aprobar boolean, p_nota text default null) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Solo el equipo'; end if;
  update presentaciones set estado = case when p_aprobar then 'aprobado' else 'rechazado' end, nota = p_nota, revisado_por = auth.uid(), updated_at = now() where user_id = p_user;
  insert into notifications (user_id, icon, title, body)
  values (p_user, 'video', case when p_aprobar then 'Tu presentación fue aprobada' else 'Revisa tu presentación' end, coalesce(p_nota, case when p_aprobar then 'Ya se ve en tu anuncio' else 'No la pudimos aprobar' end));
end $$;

-- Revisa qué cumple quien llama, paga lo pendiente y devuelve la lista
create or replace function public.mis_recompensas() returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid(); k text; refs int; t text; nuevo numeric := 0;
  cumple jsonb;
begin
  if me is null then raise exception 'Ingresa primero'; end if;
  select coalesce((select dni_hash from identidades where user_id = me), me::text) into k;
  select count(*) into refs from referidos where invita_id = me and pagado_at is not null;
  cumple := jsonb_build_object(
    'identidad', exists (select 1 from verifications where user_id = me and kind = 'dni' and status = 'aprobado')
             and exists (select 1 from verifications where user_id = me and kind = 'selfie' and status = 'aprobado'),
    'cul', exists (select 1 from verifications where user_id = me and kind = 'cul' and status = 'aprobado'),
    'presentacion', exists (select 1 from presentaciones where user_id = me and estado = 'aprobado'),
    'perfil', exists (select 1 from services where provider_id = me and length(description) >= 60)
           and exists (select 1 from zonas_proveedor where provider_id = me) and exists (select 1 from disponibilidad where provider_id = me),
    'ref3', refs >= 3, 'ref10', refs >= 10);
  for t in select jsonb_object_keys(cumple) loop
    if (cumple ->> t)::boolean then
      insert into recompensas (llave, tipo, user_id, monto) values (k, t, me, private.monto_recompensa(t)) on conflict do nothing;
      if found then perform mover_saldo(me, private.monto_recompensa(t), 'bono', 'Recompensa: ' || t); nuevo := nuevo + private.monto_recompensa(t); end if;
    end if;
  end loop;
  return jsonb_build_object('nuevo', nuevo, 'refs', refs,
    'cobradas', coalesce((select jsonb_object_agg(tipo, extract(epoch from created_at) * 1000) from recompensas where llave = k), '{}'::jsonb),
    'presentacion', (select estado from presentaciones where user_id = me),
    'esProv', exists (select 1 from services where provider_id = me) or exists (select 1 from profiles where id = me and role = 'proveedor'));
end $$;
revoke execute on function public.mis_recompensas() from public, anon;
grant execute on function public.mis_recompensas() to authenticated;

-- Libro de Reclamaciones virtual (Código de Protección y Defensa del Consumidor, art. 150; D.S. 011-2011-PCM y modificatorias)
create sequence if not exists public.libro_seq;
create table if not exists public.libro_reclamaciones (
  id uuid primary key default gen_random_uuid(),
  numero text unique not null,
  user_id uuid references public.profiles(id) on delete set null,
  nombre text not null, documento text not null, domicilio text not null, telefono text, correo text not null, apoderado text,
  bien text not null default 'Servicio' check (bien in ('Servicio','Producto')), monto numeric(10,2), descripcion text, codigo_cita text,
  tipo text not null check (tipo in ('Reclamo','Queja')), detalle text not null, pedido text not null,
  estado text not null default 'abierto' check (estado in ('abierto','respondido')),
  respuesta text, respondido_at timestamptz, respondido_por uuid references public.profiles(id),
  vence_at timestamptz not null, created_at timestamptz not null default now()
);
alter table public.libro_reclamaciones enable row level security;
create policy "libro: las mías" on public.libro_reclamaciones for select using (auth.uid() = user_id or public.is_admin());

create or replace function private.dias_habiles(p_desde timestamptz, p_n int) returns timestamptz language plpgsql immutable as $$
declare d timestamptz := p_desde; k int := 0;
begin
  while k < p_n loop d := d + interval '1 day'; if extract(isodow from d) < 6 then k := k + 1; end if; end loop;
  return d;
end $$;

-- Abierto también sin cuenta (la ley no exige registrarse). Límite: 5 hojas por documento al día.
create or replace function public.registrar_libro(d jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r public.libro_reclamaciones;
begin
  if coalesce(trim(d->>'nombre'),'') = '' or coalesce(trim(d->>'domicilio'),'') = '' or coalesce(trim(d->>'detalle'),'') = '' or coalesce(trim(d->>'pedido'),'') = '' then
    raise exception 'Completa todos los campos obligatorios'; end if;
  if (d->>'documento') !~ '^\d{8,12}$' then raise exception 'Documento no válido'; end if;
  if (d->>'correo') !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Correo no válido'; end if;
  if (select count(*) from libro_reclamaciones where documento = d->>'documento' and created_at > now() - interval '1 day') >= 5 then
    raise exception 'Llegaste al límite de 5 registros por día'; end if;
  insert into libro_reclamaciones (numero, user_id, nombre, documento, domicilio, telefono, correo, apoderado, bien, monto, descripcion, codigo_cita, tipo, detalle, pedido, vence_at)
  values ('LR-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('libro_seq')::text, 6, '0'), auth.uid(),
    left(trim(d->>'nombre'), 100), d->>'documento', left(trim(d->>'domicilio'), 160), left(d->>'telefono', 15), lower(trim(d->>'correo')), left(d->>'apoderado', 100),
    coalesce(nullif(d->>'bien',''), 'Servicio'), nullif(regexp_replace(coalesce(d->>'monto',''), '[^0-9.]', '', 'g'), '')::numeric, left(d->>'descripcion', 200), left(d->>'codigoCita', 20),
    d->>'tipo', left(d->>'detalle', 2000), left(d->>'pedido', 1000), private.dias_habiles(now(), 15))
  returning * into r;
  -- copia obligatoria al correo del consumidor (aunque no tenga cuenta; no depende de preferencias)
  insert into correos_salida (user_id, para, tipo, datos) values (r.user_id, r.correo, 'libro', to_jsonb(r) || jsonb_build_object('nuevo', true, 'ts', extract(epoch from r.created_at) * 1000, 'vence', extract(epoch from r.vence_at) * 1000, 'codigoCita', r.codigo_cita));
  return jsonb_build_object('id', r.id, 'numero', r.numero, 'correo', r.correo, 'ts', extract(epoch from r.created_at) * 1000, 'vence', extract(epoch from r.vence_at) * 1000);
end $$;
grant execute on function public.registrar_libro(jsonb) to anon, authenticated;

create or replace function public.responder_libro(p_id uuid, p_respuesta text) returns void
language plpgsql security definer set search_path = public as $$
declare r public.libro_reclamaciones;
begin
  if not public.is_admin() then raise exception 'Solo el equipo'; end if;
  if coalesce(trim(p_respuesta), '') = '' then raise exception 'Escribe la respuesta'; end if;
  update libro_reclamaciones set respuesta = left(trim(p_respuesta), 4000), respondido_at = now(), respondido_por = auth.uid(), estado = 'respondido'
  where id = p_id returning * into r;
  insert into correos_salida (user_id, para, tipo, datos) values (r.user_id, r.correo, 'libro', to_jsonb(r) || jsonb_build_object('ts', extract(epoch from r.created_at) * 1000, 'vence', extract(epoch from r.vence_at) * 1000, 'respondido', extract(epoch from r.respondido_at) * 1000));
end $$;

-- v18: "egresado" se separa en técnico (instituto) y profesional (universidad)
alter table public.profiles drop constraint if exists profiles_formacion_check;
update public.profiles set formacion = case when coalesce(formacion_detalle,'') ~* '(instituto|senati|sencico|tecsup|cetpro|isil|ipad|cibertec|idat|toulouse|técnic|tecnic)' then 'tecnico' else 'profesional' end where formacion = 'egresado';
alter table public.profiles add constraint profiles_formacion_check check (formacion in ('independiente','tecnico','profesional','estudiante'));

-- v18: registro de ubicaciones de la cita (seguridad) y trabajos realizados
alter table public.bookings add column if not exists llegada_at timestamptz;

-- Bitácora de ubicaciones: salida, un punto por minuto en camino, llegada y SOS. Solo la ven las dos partes y el equipo.
create table if not exists public.cita_ubicaciones (
  id bigserial primary key, booking_id uuid not null references public.bookings(id) on delete cascade, user_id uuid references public.profiles(id) on delete set null,
  evento text not null check (evento in ('salida','posicion','llegada','fin','sos')),
  lat double precision, lng double precision, precision_m real, created_at timestamptz not null default now()
);
create index if not exists cita_ubicaciones_booking on public.cita_ubicaciones (booking_id, created_at);
alter table public.cita_ubicaciones enable row level security;
create policy "ubicaciones: partes y equipo" on public.cita_ubicaciones for select
  using (public.is_admin() or exists (select 1 from public.bookings b where b.id = booking_id and auth.uid() in (b.client_id, b.provider_id)));

drop function if exists public.viaje_cita(uuid, text);
create or replace function public.viaje_cita(p_id uuid, p_paso text, p_lat double precision default null, p_lng double precision default null, p_acc real default null) returns text
language plpgsql security definer set search_path = public as $$
declare b public.bookings;
begin
  select * into b from bookings where id = p_id;
  if b.provider_id is distinct from auth.uid() then raise exception 'No autorizado'; end if;
  if p_paso = 'camino' and b.status = 'confirmada' then
    update bookings set status = 'en_camino', trip_started_at = now() where id = p_id;
    insert into cita_ubicaciones (booking_id, user_id, evento, lat, lng, precision_m) values (p_id, auth.uid(), 'salida', p_lat, p_lng, p_acc);
    perform aviso_cita(b, 'Va en camino. Puedes seguir su llegada en el Panel › Citas.');
    insert into notifications (user_id, icon, title, body, chat_id) values (b.client_id, 'truck', 'Va en camino', 'Síguelo en tiempo real', b.conversation_id);
  elsif p_paso = 'llegue' and b.status in ('confirmada','en_camino') then
    -- al llegar se apaga la ubicación en vivo (lat/lng = null) y queda el registro de la llegada
    update bookings set status = 'llego', lat = null, lng = null, llegada_at = now() where id = p_id;
    insert into cita_ubicaciones (booking_id, user_id, evento, lat, lng, precision_m) values (p_id, auth.uid(), 'llegada', p_lat, p_lng, p_acc);
    perform aviso_cita(b, 'Llegó al lugar. Cuando terminen, cualquiera de los dos puede marcar "Trabajo terminado".');
    insert into notifications (user_id, icon, title, body, chat_id) values (b.client_id, 'pin', 'Llegó a tu domicilio', '', b.conversation_id);
  end if;
  return 'ok';
end $$;

drop function if exists public.ubicacion_cita(uuid, double precision, double precision);
create or replace function public.ubicacion_cita(p_id uuid, p_lat double precision, p_lng double precision, p_acc real default null) returns void
language plpgsql security definer set search_path = public as $$
begin
  update bookings set lat = p_lat, lng = p_lng, pos_at = now() where id = p_id and provider_id = auth.uid() and status = 'en_camino';
  if found and not exists (select 1 from cita_ubicaciones where booking_id = p_id and evento = 'posicion' and created_at > now() - interval '55 seconds') then
    insert into cita_ubicaciones (booking_id, user_id, evento, lat, lng, precision_m) values (p_id, auth.uid(), 'posicion', p_lat, p_lng, p_acc);
  end if;
end $$;

-- Al terminar o cancelar se borra la ubicación en vivo (la bitácora se queda)
create or replace function public.apagar_ubicacion() returns trigger language plpgsql as $$
begin
  if new.status in ('llego','terminada','cancelada','rechazada') then new.lat := null; new.lng := null; end if;
  return new;
end $$;
drop trigger if exists t_apagar_ubicacion on public.bookings;
create trigger t_apagar_ubicacion before update of status on public.bookings for each row execute function public.apagar_ubicacion();

-- Retención: la bitácora se borra a los 90 días, salvo que la cita tenga un reclamo abierto (programar con pg_cron cada día)
create or replace function public.purgar_ubicaciones() returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  delete from cita_ubicaciones u where u.created_at < now() - interval '90 days'
    and not exists (select 1 from reclamos r where r.booking_id = u.booking_id and r.estado = 'abierto');
  get diagnostics n = row_count; return n;
end $$;
revoke execute on function public.purgar_ubicaciones() from public, anon, authenticated;
-- select cron.schedule('purgar-ubicaciones', '15 4 * * *', 'select public.purgar_ubicaciones()');

-- v19: portada propia del anuncio (estilo o foto, con frase corta). Las fotos van a un bucket público; el equipo puede retirarlas.
alter table public.services add column if not exists portada jsonb check (portada is null or (jsonb_typeof(portada) = 'object' and char_length(coalesce(portada->>'lema','')) <= 60
  and (portada ? 'foto' or coalesce(portada->>'estilo','rubro') in ('rubro','sobrio','carbon','degradado','lineas'))));
insert into storage.buckets (id, name, public) values ('portadas','portadas', true) on conflict (id) do nothing;
create policy "portadas: subir lo mío" on storage.objects for insert with check (bucket_id = 'portadas' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "portadas: borrar lo mío o equipo" on storage.objects for delete using (bucket_id = 'portadas' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
-- La foto solo puede venir del bucket de portadas de este proyecto (nada de enlaces externos)
create or replace function public.portada_valida() returns trigger language plpgsql as $$
begin
  if new.portada ? 'foto' and (new.portada->>'foto') !~ ('/storage/v1/object/public/portadas/' || new.provider_id::text || '/') then
    raise exception 'La foto de portada debe subirse desde la app';
  end if;
  return new;
end $$;
drop trigger if exists t_portada_valida on public.services;
create trigger t_portada_valida before insert or update of portada on public.services for each row execute function public.portada_valida();

-- v22: mayoría de edad al registrarse, nombre fijo al verificarse y nuevas categorías
alter table public.profiles add column if not exists fecha_nacimiento date;
create or replace function public.edad_al_registrarse() returns trigger language plpgsql security definer set search_path = public as $$
declare n date;
begin
  -- Solo el registro con correo trae el DNI; el ingreso con Google pide la fecha al registrar el DNI
  if new.raw_user_meta_data ? 'dni' then
    begin n := (new.raw_user_meta_data->>'nacimiento')::date; exception when others then n := null; end;
    if n is null then raise exception 'Escribe tu fecha de nacimiento'; end if;
    if n > (current_date - interval '18 years')::date then raise exception 'Debes tener 18 años o más para usar SaveDay'; end if;
  end if;
  return new;
end $$;
drop trigger if exists t_edad_registro on auth.users;
create trigger t_edad_registro before insert on auth.users for each row execute function public.edad_al_registrarse();
create or replace function public.guardar_nacimiento() returns trigger language plpgsql security definer set search_path = public as $$
begin
  update profiles set fecha_nacimiento = (new.raw_user_meta_data->>'nacimiento')::date where id = new.id and new.raw_user_meta_data ? 'nacimiento';
  return new;
exception when others then return new;
end $$;
drop trigger if exists t_zzz_nacimiento on auth.users;
create trigger t_zzz_nacimiento after insert on auth.users for each row execute function public.guardar_nacimiento();

-- Con la identidad verificada, el nombre y la fecha de nacimiento ya no se pueden cambiar (solo el equipo)
create or replace function public.nombre_fijo() returns trigger language plpgsql as $$
begin
  if not public.is_admin() and old.is_verified and (new.full_name is distinct from old.full_name or new.fecha_nacimiento is distinct from old.fecha_nacimiento) then
    raise exception 'Tu cuenta ya está verificada: el nombre no se puede cambiar. Si hay un error, escríbenos a soporte.';
  end if;
  return new;
end $$;
drop trigger if exists t_nombre_fijo on public.profiles;
create trigger t_nombre_fijo before update on public.profiles for each row execute function public.nombre_fijo();

-- Categorías: "Transporte y carga" pasa a "Cargas" (sin reparto ni traslado); Gasfitería y Reparaciones pasan a Construcción y reparaciones
update public.categorias set nombre = 'Cargas' where id = 'transporte';
update public.subcategorias set categoria_id = 'construccion' where nombre in ('Gasfitería', 'Reparaciones y mantenimiento del hogar');
update public.subcategorias set activa = false where categoria_id = 'transporte' and nombre in ('Traslado de objetos', 'Reparto de encargos');

-- ==== v29: búsqueda urgente ====
-- Radio de búsqueda (8 km al inicio; el cliente puede ampliarlo a 15 km)
alter table public.needs add column if not exists radio_km smallint not null default 8;
alter table public.needs drop constraint if exists needs_radio_km_check;
alter table public.needs add constraint needs_radio_km_check check (radio_km between 1 and 30);

-- Estado de la búsqueda, solo para quien la pidió: cuántas personas verificadas y en línea del rubro fueron avisadas
create or replace function public.urgencia_estado(p_need uuid) returns json
language plpgsql stable security definer set search_path = public as $$
declare n public.needs;
begin
  select * into n from public.needs where id = p_need and client_id = auth.uid();
  if not found then raise exception 'No encontramos tu urgencia'; end if;
  return json_build_object(
    'avisados', (select count(distinct s.provider_id) from public.services s join public.profiles p on p.id = s.provider_id
                 where s.category = n.category and s.is_active and p.is_verified
                   and p.last_seen > now() - interval '10 minutes' and s.provider_id <> n.client_id),
    'respuestas', (select count(*) from public.conversations c where c.need_id = n.id
                   and exists (select 1 from public.messages m where m.conversation_id = c.id and m.kind = 'quote')),
    'radio', n.radio_km);
end $$;
revoke all on function public.urgencia_estado(uuid) from public;
grant execute on function public.urgencia_estado(uuid) to authenticated;

-- Solo personas verificadas pueden responder una urgencia "Ahora"
create or replace function public.urgencia_solo_verificados() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.kind = 'quote' and auth.uid() is not null
     and exists (select 1 from public.conversations c join public.needs n on n.id = c.need_id
                 where c.id = new.conversation_id and n.urgent and n.when_txt like 'Ahora%')
     and not coalesce((select is_verified from public.profiles where id = auth.uid()), false) then
    raise exception 'Solo personas verificadas pueden responder urgencias';
  end if;
  return new;
end $$;
drop trigger if exists t_urgencia_verificados on public.messages;
create trigger t_urgencia_verificados before insert on public.messages for each row execute function public.urgencia_solo_verificados();

-- ==== v31: direcciones guardadas (Casa, Trabajo…) ====
-- Dato personal (Ley 29733): solo las ve su dueño. A la persona elegida le llega la ubicación de la solicitud, no esta tabla.
create table if not exists public.direcciones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  etiqueta text not null check (char_length(trim(etiqueta)) between 1 and 30),
  referencia text check (char_length(referencia) <= 140),
  distrito text,
  lat double precision check (lat between -90 and 90),
  lng double precision check (lng between -180 and 180),
  predeterminada boolean not null default false,
  usos integer not null default 0,
  usada_at timestamptz,
  created_at timestamptz not null default now(),
  check (lat is not null or distrito is not null)
);
create index if not exists direcciones_user on public.direcciones(user_id);
create unique index if not exists direcciones_una_pred on public.direcciones(user_id) where predeterminada;
alter table public.direcciones enable row level security;
drop policy if exists "direcciones: solo dueño" on public.direcciones;
create policy "direcciones: solo dueño" on public.direcciones for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create or replace function public.direccion_antes() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.user_id := auth.uid(); new.usos := 0; new.usada_at := null;
    if (select count(*) from direcciones where user_id = new.user_id) >= 5 then raise exception 'Puedes guardar hasta 5 direcciones'; end if;
    if not exists (select 1 from direcciones where user_id = new.user_id) then new.predeterminada := true; end if;
  else
    new.user_id := old.user_id;
  end if;
  new.etiqueta := trim(new.etiqueta);
  new.referencia := nullif(trim(ocultar_en_direccion(coalesce(new.referencia, ''))), '');
  if new.predeterminada then update direcciones set predeterminada = false where user_id = new.user_id and id <> new.id and predeterminada; end if;
  return new;
end $$;
drop trigger if exists t_direccion_antes on public.direcciones;
create trigger t_direccion_antes before insert or update on public.direcciones for each row execute function public.direccion_antes();

-- Si se borra la predeterminada, pasa a la más usada
create or replace function public.direccion_borrada() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.predeterminada then
    update direcciones set predeterminada = true where id = (select id from direcciones where user_id = old.user_id order by usos desc, usada_at desc nulls last limit 1);
  end if; return old;
end $$;
drop trigger if exists t_direccion_borrada on public.direcciones;
create trigger t_direccion_borrada after delete on public.direcciones for each row execute function public.direccion_borrada();

create or replace function public.usar_direccion(p_id uuid) returns void language sql security invoker set search_path = public as $$
  update direcciones set usos = usos + 1, usada_at = now() where id = p_id and user_id = auth.uid();
$$;
grant execute on function public.usar_direccion(uuid) to authenticated;

-- =====================================================================
-- v34 · Archivos: las fotos, audios y documentos viven en Storage; las tablas solo guardan la ruta (texto).
-- 1) La nota de voz de la solicitud llega a quien cotiza. 2) Quien ya cotizó sigue viendo los archivos cuando se cierra.
-- 3) Cada bucket limita el tamaño y el tipo de archivo.
-- =====================================================================
create or replace function public.solicitudes_para_mi() returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(r order by (r->>'abierta')::boolean desc, (r->>'puede')::boolean desc, r->>'created_at' desc), '[]'::jsonb) from (
    select jsonb_build_object(
      'id', n.id, 'cat', n.category, 'sub', n.subcategory, 'desc', n.description, 'budget', n.budget, 'budget_amount', n.budget_amount, 'when', n.when_txt, 'slot', n.slot,
      'hora', n.hora, 'date', n.need_date, 'puede', puede_a_la_hora(auth.uid(), n.hora, n.need_date),
      'km', (select round(min(km(a.lat, a.lng, coalesce(n.lat, b.lat), coalesce(n.lng, b.lng)))::numeric, 1) from services s join distritos a on a.nombre = s.district left join distritos b on b.nombre = n.district where s.provider_id = auth.uid()),
      'urgent', n.urgent, 'dist', n.district, 'status', n.status, 'created_at', n.created_at, 'abierta', n.status = 'abierta',
      'photos', (select coalesce(array_agg(f.ruta order by f.orden), '{}') from solicitud_fotos f where f.need_id = n.id and not f.oculta), 'audio', n.audio_path, 'max', n.max_quotes,
      'client', jsonb_build_object('name', split_part(p.full_name, ' ', 1) || case when split_part(p.full_name, ' ', 2) <> '' then ' ' || left(split_part(p.full_name, ' ', 2), 1) || '.' else '' end, 'seed', p.avatar_seed, 'g', p.gender, 'birth_year', p.birth_year),
      'quotes', (select count(*) from cotizaciones q where q.need_id = n.id and q.estado <> 'reemplazada'),
      'nueva', n.created_at > (select needs_seen_at from profiles where id = auth.uid()),
      'chat', mc.id, 'chosen', n.chosen_conversation,
      'my_quote', (select m.data from messages m where m.conversation_id = mc.id and m.kind = 'quote' order by m.created_at desc limit 1),
      'my_counter', (select m.data from messages m where m.conversation_id = mc.id and m.kind = 'counter' and m.created_at > (select max(created_at) from messages x where x.conversation_id = mc.id and x.kind = 'quote') order by m.created_at desc limit 1)) r
    from needs n join profiles p on p.id = n.client_id
    left join conversations mc on mc.need_id = n.id and mc.provider_id = auth.uid()
    where n.client_id <> auth.uid()
      and exists (select 1 from services s where s.provider_id = auth.uid() and s.category = n.category)
      and not bloqueados_entre(n.client_id, auth.uid())
      and (mc.id is not null or (n.status = 'abierta' and atiende_en(auth.uid(), n.district)))
    limit 100) t;
$$;

create or replace function public.puede_ver_archivo_solicitud(p_ruta text) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from needs n
    where (n.photo_path = p_ruta or n.audio_path = p_ruta or p_ruta = any(n.photo_paths))
      and not bloqueados_entre(n.client_id, auth.uid())
      and not exists (select 1 from solicitud_fotos f where f.need_id = n.id and f.ruta = p_ruta and f.oculta)
      and ((n.status = 'abierta' and exists (select 1 from services s where s.provider_id = auth.uid() and s.category = n.category))
        or exists (select 1 from conversations c where c.need_id = n.id and c.provider_id = auth.uid())));
$$;
revoke all on function public.puede_ver_archivo_solicitud(text) from public;
grant execute on function public.puede_ver_archivo_solicitud(text) to authenticated;
drop policy if exists "solicitudes: ver fotos si cotizo" on storage.objects;
drop policy if exists "solicitudes: ver archivos si cotizo" on storage.objects;
create policy "solicitudes: ver archivos si cotizo" on storage.objects for select to authenticated
  using (bucket_id = 'solicitudes' and public.puede_ver_archivo_solicitud(name));

update storage.buckets b set file_size_limit = v.lim, allowed_mime_types = v.tipos from (values
  ('solicitudes',    8388608::bigint, array['image/jpeg','image/png','image/webp','image/heic','image/heif','audio/webm','audio/mp4','audio/mpeg','audio/ogg','audio/aac','audio/wav','audio/x-m4a','audio/3gpp','audio/amr']),
  ('trabajos',       5242880, array['image/jpeg','image/png','image/webp']),
  ('portadas',       5242880, array['image/jpeg','image/png','image/webp']),
  ('reclamos',       8388608, array['image/jpeg','image/png','image/webp','image/heic','image/heif']),
  ('verificaciones', 10485760, array['image/jpeg','image/png','image/webp','image/heic','image/heif','application/pdf']),
  ('empresas',       10485760, array['image/jpeg','image/png','image/webp','application/pdf']),
  ('presentacion',   52428800, array['image/jpeg','image/png','image/webp','video/mp4','video/webm','video/quicktime']),
  ('videos',         52428800, array['video/mp4','video/webm','video/quicktime'])
) as v(id, lim, tipos) where b.id = v.id;

-- ==================== v41: anuncio sin precio, varios servicios, horario libre y sin correos ====================
-- Un anuncio puede ofrecer varios servicios de su categoría; subcategory queda como el principal
alter table public.services add column if not exists subcategories text[] not null default '{}';
update public.services set subcategories = array[subcategory] where subcategories = '{}';
-- El precio ya no va en el anuncio: se acuerda en la cotización o en el chat
alter table public.services alter column price drop not null;
alter table public.services alter column unit drop not null;
-- Título sin mínimo ni máximo de letras (solo que no esté vacío)
alter table public.services drop constraint if exists services_title_check;
alter table public.services add constraint services_title_check check (char_length(trim(title)) > 0);
-- "Cualquier hora" puede repetirse el mismo día; una franja exacta, no
drop index if exists public.una_cita_por_franja;
create unique index una_cita_por_franja on public.bookings (provider_id, date, slot) where status in ('pendiente','confirmada','en_camino','llego') and slot <> 'Cualquier hora';
-- SaveDay ya no manda correos: los avisos quedan en la app (la recuperación de clave la hace Supabase Auth)
create or replace function public.encolar_correo(p_user uuid, p_tipo text, p_datos jsonb) returns void language sql security definer set search_path = public as $$ select $$;

-- ==================== v46: citas y saldo sin trampas ====================
-- Sin sesión, auth.uid() es null y "null not in (...)" no bloquea: por eso se pregunta primero si es null.

-- La app solo usa esta función para que el proveedor rechace una cita pendiente.
-- Confirmar, terminar y cancelar van por sus propias funciones, que son las que mueven la comisión.
create or replace function public.estado_reserva(p_id uuid, p_status text) returns void language plpgsql security definer set search_path = public as $$
declare b public.bookings;
begin
  select * into b from bookings where id = p_id for update;
  if auth.uid() is null or b.provider_id is distinct from auth.uid() then raise exception 'No autorizado'; end if;
  if p_status is distinct from 'rechazada' then raise exception 'Ese cambio no se hace por aquí'; end if;
  if b.status <> 'pendiente' then raise exception 'La cita ya no está pendiente'; end if;
  update bookings set status = 'rechazada' where id = p_id;
  perform aviso_cita(b, 'La reserva no se pudo atender. Elige otra fecha.');
  insert into notifications (user_id, icon, title, body, chat_id) values (b.client_id, 'cal', 'Reserva rechazada', b.date || ' · ' || b.slot, b.conversation_id);
end $$;

-- El cierre automático (p_auto) es solo del sistema (pg_cron) y del equipo al resolver reclamos
create or replace function public.terminar_cita(p_id uuid, p_auto boolean default false) returns void language plpgsql security definer set search_path = public as $$
declare b public.bookings; hechos int; m public.metas; rf public.referidos; mismo_equipo boolean;
begin
  select * into b from bookings where id = p_id for update;
  if b.id is null then raise exception 'La cita no existe'; end if;
  if p_auto then
    if coalesce(auth.role(), '') in ('anon', 'authenticated') and not public.is_admin() then raise exception 'No autorizado'; end if;
  elsif p_auto is null or auth.uid() is null or auth.uid() not in (b.client_id, b.provider_id) then raise exception 'No autorizado'; end if;
  if b.status not in ('confirmada','en_camino','llego') then return; end if;
  update bookings set status = 'terminada', finished_at = now(), auto_closed = p_auto, fee_status = case when fee_status = 'retenida' then 'cobrada' else fee_status end where id = p_id;
  if b.fee_status = 'retenida' then
    update wallets set retenido = greatest(0, retenido - b.fee) where user_id = b.provider_id;
    insert into wallet_movements (user_id, monto, tipo, txt, booking_id) values (b.provider_id, 0, 'cobro', 'Comisión cobrada S/ ' || b.fee || ' · trabajo terminado', b.id);
  end if;
  hechos := trabajos_validos(b.provider_id);
  for m in select * from metas where activa and tipo = 'trabajos_terminados' and cantidad <= hechos
           and id not in (select meta_id from logros where user_id = b.provider_id) loop
    insert into logros (user_id, meta_id) values (b.provider_id, m.id);
    perform mover_saldo(b.provider_id, m.bono, 'bono', 'Bono por ' || m.cantidad || ' trabajos terminados', b.id);
    insert into notifications (user_id, icon, title, body) values (b.provider_id, 'trophy', '¡Llegaste a ' || m.cantidad || ' trabajos terminados!', 'Te regalamos S/ ' || m.bono || ' de saldo');
  end loop;
  select * into rf from referidos where invitado_id = b.provider_id and pagado_at is null;
  if rf.invitado_id is not null and hechos >= 1 then
    select exists (select 1 from dispositivos a join dispositivos d on d.device_id = a.device_id where a.user_id = rf.invita_id and d.user_id = rf.invitado_id) into mismo_equipo;
    if mismo_equipo or b.client_id = rf.invita_id then
      insert into alertas_seguridad (tipo, user_id, detalle) values ('referido_sospechoso', rf.invita_id, 'Invitó a una cuenta de su mismo equipo o fue su cliente');
    else
      perform mover_saldo(rf.invita_id, rf.bono, 'bono', 'Bono por invitar a alguien que terminó su primer trabajo', b.id);
      update referidos set pagado_at = now() where invitado_id = b.provider_id;
    end if;
  end if;
  perform aviso_cita(b, case when p_auto then 'La cita se cerró sola como terminada (pasaron 2 días sin que nadie la cerrara).' else 'Trabajo terminado. ¡Califiquen la experiencia!' end);
end $$;

create or replace function public.cancelar_cita(p_id uuid, p_motivo text) returns jsonb language plpgsql security definer set search_path = public as $$
declare b public.bookings; quien text; horas numeric; nivel text := 'libre'; n int;
begin
  select * into b from bookings where id = p_id for update;
  if auth.uid() is null or b.id is null or auth.uid() not in (b.client_id, b.provider_id) then raise exception 'No autorizado'; end if;
  if b.status in ('terminada','cancelada','rechazada') then raise exception 'La cita ya está cerrada'; end if;
  if length(trim(coalesce(p_motivo, ''))) < 3 then raise exception 'Escribe el motivo de la cancelación'; end if;
  quien := case when auth.uid() = b.provider_id then 'proveedor' else 'cliente' end;
  horas := extract(epoch from ((b.date + inicio_franja(b.slot)) at time zone 'America/Lima') - now()) / 3600;
  if b.status in ('confirmada','en_camino','llego') and horas < 24 then nivel := case when horas < 2 or b.status in ('en_camino','llego') then 'grave' else 'tardia' end; end if;
  update bookings set status = 'cancelada', cancel_reason = ocultar_contacto(trim(p_motivo)), cancelled_by = quien, cancel_user = auth.uid(), cancel_tardia = nullif(nivel, 'libre'),
    fee_status = case when fee_status = 'retenida' then case when nivel <> 'libre' and quien = 'proveedor' then 'penalidad' else 'devuelta' end else fee_status end where id = p_id;
  if b.fee_status = 'retenida' then
    update wallets set retenido = greatest(0, retenido - b.fee) where user_id = b.provider_id;
    if nivel = 'libre' or quien = 'cliente' then perform mover_saldo(b.provider_id, b.fee, 'devolucion', 'Devolución de retención · cita cancelada', b.id);
    else insert into wallet_movements (user_id, monto, tipo, txt, booking_id) values (b.provider_id, 0, 'cobro', 'Penalidad por cancelación tardía S/ ' || b.fee, b.id); end if;
  end if;
  perform set_config('saveday.sys', '1', true);
  if nivel <> 'libre' and quien = 'proveedor' then update profiles set penalizado_hasta = now() + interval '7 days' where id = b.provider_id; end if;
  if nivel <> 'libre' and quien = 'cliente' then
    select count(*) into n from bookings where cancel_user = b.client_id and cancel_tardia is not null and created_at > now() - interval '90 days';
    if n >= 3 then update profiles set sin_agendar_hasta = now() + interval '7 days' where id = b.client_id;
      insert into notifications (user_id, icon, title, body) values (b.client_id, 'shield', 'No podrás agendar por 7 días', '3 cancelaciones tardías en 90 días'); end if;
  end if;
  perform set_config('saveday.sys', '', true);
  perform aviso_cita(b, 'Cita cancelada por ' || case quien when 'proveedor' then 'quien ofrece el servicio' else 'el cliente' end || case when nivel <> 'libre' then ' (tardía)' else '' end || '. Motivo: ' || ocultar_contacto(trim(p_motivo)));
  insert into notifications (user_id, icon, title, body, chat_id) values (case when quien = 'proveedor' then b.client_id else b.provider_id end, 'x', 'Cita cancelada', ocultar_contacto(trim(p_motivo)), b.conversation_id);
  return jsonb_build_object('nivel', nivel, 'horas', round(horas, 1));
end $$;

create or replace function public.abrir_reclamo(p_booking uuid, p_motivo text, p_detalle text, p_fotos text[] default '{}') returns uuid language plpgsql security definer set search_path = public as $$
declare b public.bookings; r uuid;
begin
  select * into b from bookings where id = p_booking;
  if auth.uid() is null or b.id is null or auth.uid() not in (b.client_id, b.provider_id) then raise exception 'No autorizado'; end if;
  if b.status in ('cancelada','rechazada') then raise exception 'La cita está cancelada'; end if;
  if b.status = 'terminada' and b.finished_at < now() - interval '72 hours' then raise exception 'Pasó el plazo para reclamar (72 horas)'; end if;
  insert into reclamos (booking_id, abierto_por, motivo, detalle, evidencias) values (p_booking, auth.uid(), p_motivo, ocultar_contacto(p_detalle), coalesce(p_fotos[1:3], '{}')) returning id into r;
  perform aviso_cita(b, 'Se abrió un reclamo sobre esta cita. El equipo de SaveDay lo revisará y la comisión queda congelada hasta resolverlo.');
  return r;
end $$;

create or replace function public.resolver_reclamo(p_id uuid, p_favor text, p_nota text, p_monto numeric default null, p_sancion text default 'ninguna', p_sancion_a text default 'proveedor') returns void language plpgsql security definer set search_path = public as $$
declare r public.reclamos; b public.bookings; nueva numeric; quien uuid; penal boolean;
begin
  if not public.is_admin() then raise exception 'Solo el equipo resuelve reclamos'; end if;
  if length(trim(coalesce(p_nota, ''))) < 5 then raise exception 'Escribe una nota para las partes'; end if;
  select * into r from reclamos where id = p_id; select * into b from bookings where id = r.booking_id for update;
  if r.estado <> 'abierto' then raise exception 'Este reclamo ya se resolvió'; end if;
  quien := case when p_sancion_a = 'cliente' then b.client_id else b.provider_id end;
  update reclamos set estado = case p_favor when 'cliente' then 'a_favor_cliente' when 'parcial' then 'parcial' else 'a_favor_proveedor' end, resuelto_por = auth.uid(), resolucion = p_nota, resuelto_at = now(),
    monto_ajustado = case when p_favor = 'parcial' then p_monto end, sancion = nullif(p_sancion, 'ninguna'), sancion_a = case when p_sancion <> 'ninguna' then quien end where id = p_id;
  penal := r.motivo = 'no_vino';   -- no presentarse: la comisión no se devuelve, queda como penalidad
  if p_favor = 'cliente' then
    if b.fee_status in ('retenida','cobrada') then
      update wallets set retenido = greatest(0, retenido - case when b.fee_status = 'retenida' then b.fee else 0 end) where user_id = b.provider_id;
      if penal then insert into wallet_movements (user_id, monto, tipo, txt, booking_id) values (b.provider_id, 0, 'cobro', 'Penalidad por no presentarse S/ ' || b.fee, b.id);
      else perform mover_saldo(b.provider_id, b.fee, 'devolucion', 'Devolución por reclamo resuelto', b.id); end if;
    end if;
    update bookings set status = 'cancelada', cancelled_by = 'proveedor', cancel_user = b.provider_id, cancel_reason = 'Reclamo: ' || p_nota,
      fee_status = case when fee_status in ('retenida','cobrada') then case when penal then 'penalidad' else 'devuelta' end else fee_status end where id = b.id;
  elsif p_favor = 'parcial' then
    if p_monto is null or p_monto <= 0 or p_monto >= b.total then raise exception 'El monto ajustado debe ser menor al acordado'; end if;
    nueva := round(p_monto * 0.07, 2);
    if b.fee_status in ('retenida','cobrada') and b.fee > nueva then perform mover_saldo(b.provider_id, b.fee - nueva, 'devolucion', 'Ajuste de comisión por reclamo', b.id);
      if b.fee_status = 'retenida' then update wallets set retenido = greatest(0, retenido - (b.fee - nueva)) where user_id = b.provider_id; end if; end if;
    update bookings set total = p_monto, fee = nueva where id = b.id;
    if b.status <> 'terminada' then perform terminar_cita(b.id, true); end if;
  elsif b.status <> 'terminada' then perform terminar_cita(b.id, true);
  end if;
  if p_sancion = 'advertencia' then
    perform set_config('saveday.sys', '1', true); update profiles set advertencias = advertencias + 1 where id = quien; perform set_config('saveday.sys', '', true);
    insert into notifications (user_id, icon, title, body) values (quien, 'shield', 'Recibiste una advertencia', p_nota);
  elsif p_sancion = 'suspension' then perform suspender_usuario(quien, true, 'Reclamo: ' || p_nota);
  end if;
end $$;

-- Al agendar, el cliente solo propone: la comisión, el estado del pago y los cierres los pone el sistema
create or replace function public.cita_limpia() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if coalesce(auth.role(), '') not in ('anon', 'authenticated') then return new; end if;
  if new.total is null or new.total <= 0 then raise exception 'Escribe el precio que acordaron'; end if;
  if new.client_id = new.provider_id then raise exception 'No puedes agendar contigo'; end if;
  new.fee := null; new.fee_status := null; new.cancel_reason := null; new.cancelled_by := null; new.cancel_user := null; new.cancel_tardia := null;
  new.finished_at := null; new.auto_closed := false; new.trip_started_at := null; new.llegada_at := null;
  new.lat := null; new.lng := null; new.pos_at := null; new.client_rated := false; new.provider_rated := false; new.created_at := now();
  return new;
end $$;
drop trigger if exists t_cita_limpia on public.bookings;
create trigger t_cita_limpia before insert on public.bookings for each row execute function public.cita_limpia();

-- Funciones internas: nadie las llama desde el navegador
revoke execute on function public.aviso_cita(public.bookings, text) from public, anon, authenticated;
revoke execute on function public.datos_cita(public.bookings, boolean) from public, anon, authenticated;

-- ==================== v47: reprogramar citas, avisos que faltaban y perfil privado ====================
alter table public.bookings add column if not exists repro_fecha date;
alter table public.bookings add column if not exists repro_slot text;
alter table public.bookings add column if not exists repro_por uuid references public.profiles(id) on delete set null;
alter table public.bookings add column if not exists repro_n int not null default 0;

-- Una parte propone fecha y hora; no cambia nada hasta que la otra acepta. La comisión retenida sigue igual.
create or replace function public.proponer_cambio(p_id uuid, p_fecha date, p_slot text) returns void language plpgsql security definer set search_path = public as $$
declare b public.bookings; otro uuid; quien text;
begin
  select * into b from bookings where id = p_id for update;
  if auth.uid() is null or b.id is null or auth.uid() not in (b.client_id, b.provider_id) then raise exception 'No autorizado'; end if;
  if b.status not in ('pendiente', 'confirmada') then raise exception 'Esta cita ya no se puede reprogramar'; end if;
  if exists (select 1 from reclamos where booking_id = b.id and estado = 'abierto') then raise exception 'La cita tiene un reclamo abierto'; end if;
  if b.repro_n >= 5 then raise exception 'Ya propusieron 5 cambios para esta cita'; end if;
  p_slot := trim(coalesce(p_slot, ''));
  if p_fecha is null or p_slot !~* '^(cualquier hora|[0-9: apm.–-]{3,40})$' or p_slot ~ '[0-9]{3,}' then raise exception 'Elige la fecha y la hora'; end if;
  if p_fecha > current_date + 180 then raise exception 'Elige una fecha más cercana'; end if;
  if p_fecha < (now() at time zone 'America/Lima')::date or (p_slot !~* '^cualquier' and (p_fecha + inicio_franja(p_slot)) at time zone 'America/Lima' <= now()) then raise exception 'Esa hora ya pasó'; end if;
  if p_fecha = b.date and p_slot = b.slot then raise exception 'Es la misma fecha y hora'; end if;
  if p_slot !~* '^cualquier' and exists (select 1 from bookings x where x.provider_id = b.provider_id and x.id <> b.id and x.date = p_fecha and x.slot = p_slot and x.status in ('pendiente','confirmada','en_camino','llego')) then raise exception 'Esa hora ya está ocupada'; end if;
  update bookings set repro_fecha = p_fecha, repro_slot = p_slot, repro_por = auth.uid(), repro_n = repro_n + 1 where id = p_id;
  otro := case when auth.uid() = b.client_id then b.provider_id else b.client_id end;
  select split_part(full_name, ' ', 1) into quien from profiles where id = auth.uid();
  perform aviso_cita(b, quien || ' propone cambiar la cita al ' || to_char(p_fecha, 'DD/MM') || ' · ' || p_slot || '. Respóndelo en Panel › Citas.');
  insert into notifications (user_id, icon, title, body, chat_id) values (otro, 'cal', quien || ' propone otra fecha', to_char(p_fecha, 'DD/MM') || ' · ' || p_slot, b.conversation_id);
end $$;

-- La otra parte acepta o rechaza; quien propuso también puede retirar su propuesta (p_ok = false)
create or replace function public.responder_cambio(p_id uuid, p_ok boolean) returns void language plpgsql security definer set search_path = public as $$
declare b public.bookings; otro uuid;
begin
  select * into b from bookings where id = p_id for update;
  if auth.uid() is null or b.id is null or auth.uid() not in (b.client_id, b.provider_id) then raise exception 'No autorizado'; end if;
  if b.repro_fecha is null then raise exception 'No hay un cambio pendiente'; end if;
  if b.status not in ('pendiente', 'confirmada') then raise exception 'Esta cita ya no se puede reprogramar'; end if;
  otro := case when auth.uid() = b.client_id then b.provider_id else b.client_id end;
  if coalesce(p_ok, false) then
    if b.repro_por is not distinct from auth.uid() then raise exception 'La otra persona tiene que aceptar el cambio'; end if;
    if b.repro_fecha < (now() at time zone 'America/Lima')::date or (b.repro_slot !~* '^cualquier' and (b.repro_fecha + inicio_franja(b.repro_slot)) at time zone 'America/Lima' <= now()) then raise exception 'Esa hora ya pasó. Propongan otra.'; end if;
    begin
      update bookings set date = b.repro_fecha, slot = b.repro_slot, repro_fecha = null, repro_slot = null, repro_por = null where id = p_id;
    exception when unique_violation then raise exception 'Esa hora ya está ocupada'; end;
    delete from recordatorios_enviados where clave like '%' || p_id::text || '%';   -- que el recordatorio salga para la fecha nueva
    insert into cita_eventos (booking_id, estado, por, nota) values (p_id, 'reprogramada', auth.uid(), to_char(b.date, 'DD/MM') || ' · ' || b.slot || ' → ' || to_char(b.repro_fecha, 'DD/MM') || ' · ' || b.repro_slot);
    perform aviso_cita(b, 'Cita reprogramada para el ' || to_char(b.repro_fecha, 'DD/MM') || ' · ' || b.repro_slot || '.');
    insert into notifications (user_id, icon, title, body, chat_id) values (otro, 'cal', 'Aceptaron el cambio de fecha', to_char(b.repro_fecha, 'DD/MM') || ' · ' || b.repro_slot, b.conversation_id);
  else
    update bookings set repro_fecha = null, repro_slot = null, repro_por = null where id = p_id;
    if b.repro_por is distinct from auth.uid() then
      perform aviso_cita(b, 'No se aceptó el cambio. La cita sigue el ' || to_char(b.date, 'DD/MM') || ' · ' || b.slot || '.');
      insert into notifications (user_id, icon, title, body, chat_id) values (otro, 'cal', 'No aceptaron el cambio de fecha', 'La cita sigue el ' || to_char(b.date, 'DD/MM') || ' · ' || b.slot, b.conversation_id);
    else perform aviso_cita(b, 'Se retiró la propuesta de cambio de fecha.'); end if;
  end if;
end $$;
revoke execute on function public.proponer_cambio(uuid, date, text) from public, anon;
revoke execute on function public.responder_cambio(uuid, boolean) from public, anon;

-- Avisos que faltaban: te eligieron, trabajo terminado, reclamos, reseñas y verificación
create or replace function public.avisos_v47() returns trigger language plpgsql security definer set search_path = public as $$
declare b public.bookings; r record;
begin
  if tg_table_name = 'needs' then
    insert into notifications (user_id, icon, title, body, chat_id) select c.provider_id, 'check', '¡Te eligieron!', coalesce(new.subcategory, new.category) || ' · coordinen la fecha', c.id from conversations c where c.id = new.chosen_conversation;
  elsif tg_table_name = 'bookings' then
    insert into notifications (user_id, icon, title, body, chat_id)
    select x, 'check', 'Trabajo terminado', 'Califica cómo te fue', new.conversation_id from unnest(array[new.client_id, new.provider_id]) x where new.auto_closed or x is distinct from auth.uid();
  elsif tg_table_name = 'reviews' then
    insert into notifications (user_id, icon, title, body) values (new.provider_id, 'star', 'Tienes una reseña nueva', new.rating || ' de 5 estrellas');
  elsif tg_table_name = 'profiles' then
    insert into notifications (user_id, icon, title, body) values (new.id, 'verified', 'Tu identidad fue verificada', 'Tu anuncio ya se puede ver');
  elsif tg_table_name = 'verifications' then
    if not exists (select 1 from notifications where user_id = new.user_id and title = 'Revisa tu verificación' and created_at > now() - interval '1 minute') then
      insert into notifications (user_id, icon, title, body) values (new.user_id, 'shield', 'Revisa tu verificación', left(coalesce(new.notes, 'Hay un dato que no pudimos aprobar'), 80)); end if;
  elsif tg_table_name = 'reclamos' then
    select * into b from bookings where id = new.booking_id;
    if tg_op = 'INSERT' then
      insert into notifications (user_id, icon, title, body, chat_id) values (case when new.abierto_por = b.client_id then b.provider_id else b.client_id end, 'shield', 'Abrieron un reclamo sobre tu cita', 'El equipo lo revisará', b.conversation_id);
      insert into notifications (user_id, icon, title, body) select id, 'shield', 'Reclamo nuevo', new.motivo || ' · prioridad ' || coalesce(new.prioridad, 'normal') from profiles where role = 'admin';
    else
      insert into notifications (user_id, icon, title, body, chat_id) select x, 'shield', 'Tu reclamo fue resuelto', case new.estado when 'a_favor_cliente' then 'A favor del cliente' when 'parcial' then 'Con un monto ajustado' else 'A favor de quien ofrece el servicio' end, b.conversation_id from unnest(array[b.client_id, b.provider_id]) x;
    end if;
  end if;
  return null;
end $$;
drop trigger if exists t_aviso_elegido on public.needs;
create trigger t_aviso_elegido after update of chosen_conversation on public.needs for each row when (new.chosen_conversation is not null and new.chosen_conversation is distinct from old.chosen_conversation) execute function public.avisos_v47();
drop trigger if exists t_aviso_terminada on public.bookings;
create trigger t_aviso_terminada after update of status on public.bookings for each row when (new.status = 'terminada' and old.status <> 'terminada') execute function public.avisos_v47();
drop trigger if exists t_aviso_resena on public.reviews;
create trigger t_aviso_resena after insert on public.reviews for each row execute function public.avisos_v47();
drop trigger if exists t_aviso_verificado on public.profiles;
create trigger t_aviso_verificado after update of is_verified on public.profiles for each row when (new.is_verified and not old.is_verified) execute function public.avisos_v47();
drop trigger if exists t_aviso_observado on public.verifications;
create trigger t_aviso_observado after update of status on public.verifications for each row when (new.status = 'rechazado' and old.status <> 'rechazado') execute function public.avisos_v47();
drop trigger if exists t_aviso_reclamo on public.reclamos;
create trigger t_aviso_reclamo after insert on public.reclamos for each row execute function public.avisos_v47();
drop trigger if exists t_aviso_resuelto on public.reclamos;
create trigger t_aviso_resuelto after update of estado on public.reclamos for each row when (old.estado = 'abierto' and new.estado <> 'abierto') execute function public.avisos_v47();

-- Los campos de reprogramar tampoco los puede poner el cliente al agendar
create or replace function public.cita_sin_repro() returns trigger language plpgsql set search_path = public as $$
begin new.repro_fecha := null; new.repro_slot := null; new.repro_por := null; new.repro_n := 0; return new; end $$;
drop trigger if exists t_cita_sin_repro on public.bookings;
create trigger t_cita_sin_repro before insert on public.bookings for each row execute function public.cita_sin_repro();

-- Perfil: la fecha de nacimiento, el final del DNI y el motivo de suspensión solo los ve su dueño
create or replace function public.mi_perfil() returns setof public.profiles language sql stable security definer set search_path = public as $$ select * from profiles where id = auth.uid() $$;
revoke execute on function public.mi_perfil() from public, anon;
revoke select on public.profiles from anon, authenticated;
do $$ begin
  execute (select 'grant select (' || string_agg(quote_ident(column_name), ', ' order by ordinal_position) || ') on public.profiles to anon, authenticated'
    from information_schema.columns where table_schema = 'public' and table_name = 'profiles' and column_name not in ('fecha_nacimiento', 'dni_ult', 'motivo_suspension'));
end $$;

-- ==================== v48: saldo mínimo para cotizar y calificaciones que cierran ====================
-- Sin saldo para la comisión no se puede ofrecer: antes solo lo revisaba la app, y en las urgencias no
create or replace function public.saldo_para_cotizar() returns trigger language plpgsql security definer set search_path = public as $$
declare monto numeric; tengo numeric;
begin
  if new.kind <> 'quote' or coalesce(auth.role(), '') not in ('anon', 'authenticated') then return new; end if;
  monto := nullif(new.data->>'amount', '')::numeric;
  if monto is null or monto <= 0 then raise exception 'Escribe un precio válido'; end if;
  select saldo into tengo from wallets where user_id = (select provider_id from conversations where id = new.conversation_id);
  if coalesce(tengo, 0) < round(monto * 0.07, 2) then raise exception 'Te falta saldo para la comisión (S/ %). Recarga para poder ofrecer.', round(monto * 0.07, 2); end if;
  return new;
end $$;
drop trigger if exists z_saldo_para_cotizar on public.messages;
create trigger z_saldo_para_cotizar before insert on public.messages for each row execute function public.saldo_para_cotizar();

-- Al calificar, la cita queda marcada (la app no tiene permiso para cambiar la cita directamente)
create or replace function public.marca_calificada() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_table_name = 'reviews' then update bookings set client_rated = true where id = new.booking_id;
  else update bookings set provider_rated = true where id = new.booking_id; end if;
  return null;
end $$;
drop trigger if exists t_marca_cliente on public.reviews;
create trigger t_marca_cliente after insert on public.reviews for each row execute function public.marca_calificada();
drop trigger if exists t_marca_proveedor on public.client_reviews;
create trigger t_marca_proveedor after insert on public.client_reviews for each row execute function public.marca_calificada();
update public.bookings b set client_rated = true where not client_rated and exists (select 1 from public.reviews r where r.booking_id = b.id);
update public.bookings b set provider_rated = true where not provider_rated and exists (select 1 from public.client_reviews r where r.booking_id = b.id);

-- ==================== v49: quien respondió un pedido se entera cuando se cierra ====================
create or replace function public.aviso_pedido_cerrado() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if coalesce(new.vencida, false) then return null; end if;
  insert into notifications (user_id, icon, title, body, chat_id)
  select distinct on (c.provider_id) c.provider_id, 'x', case when new.chosen_conversation is null then 'El cliente canceló su pedido' else 'El cliente eligió otra propuesta' end, coalesce(new.subcategory, new.category), c.id
  from conversations c where c.need_id = new.id and c.id is distinct from new.chosen_conversation and exists (select 1 from messages m where m.conversation_id = c.id and m.kind = 'quote');
  return null;
end $$;
drop trigger if exists t_aviso_pedido_cerrado on public.needs;
create trigger t_aviso_pedido_cerrado after update of status on public.needs for each row when (old.status = 'abierta' and new.status = 'cerrada') execute function public.aviso_pedido_cerrado();

-- ==================== v50: avisos en el celular aunque la app esté cerrada (Firebase) ====================
-- Cada aviso nuevo llama a la función enviar-push. Se configura en private.ajustes: push_url y push_secreto.
-- La clave de Firebase vive solo en el secreto FIREBASE_CUENTA de la función.
do $$ begin create extension if not exists pg_net; exception when others then raise notice 'Sin pg_net: no se enviarán avisos al celular'; end $$;
create table if not exists public.push_tokens (
  token text primary key check (length(token) between 20 and 4096),
  user_id uuid not null references public.profiles(id) on delete cascade,
  updated_at timestamptz not null default now());
create index if not exists push_tokens_user on public.push_tokens (user_id);
alter table public.push_tokens enable row level security;      -- sin políticas: solo las funciones de abajo
revoke all on public.push_tokens from anon, authenticated;

create or replace function public.guardar_push(p_token text) returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Inicia sesión'; end if;
  insert into push_tokens (token, user_id) values (p_token, auth.uid()) on conflict (token) do update set user_id = excluded.user_id, updated_at = now();
  delete from push_tokens where user_id = auth.uid() and token not in (select token from push_tokens where user_id = auth.uid() order by updated_at desc limit 10);
end $$;
create or replace function public.quitar_push(p_token text) returns void language sql security definer set search_path = public as $$
  delete from push_tokens where token = p_token and user_id = auth.uid() $$;
revoke execute on function public.guardar_push(text), public.quitar_push(text) from public, anon;
grant execute on function public.guardar_push(text), public.quitar_push(text) to authenticated;

-- Lo que necesita la función para enviar un aviso. Devuelve null si no hay a quién o no corresponde.
create or replace function public.push_datos(p_id uuid, p_secreto text) returns jsonb language plpgsql stable security definer set search_path = public, private as $$
declare a public.notifications; n public.needs; urg boolean := false; t jsonb;
begin
  if p_secreto is null or p_secreto is distinct from (select valor from private.ajustes where clave = 'push_secreto') then raise exception 'No autorizado'; end if;
  select * into a from notifications where id = p_id;
  if not found or a.read then return null; end if;
  select jsonb_agg(token) into t from push_tokens where user_id = a.user_id;
  if t is null then return null; end if;
  if a.need_id is not null and a.title like 'Nueva solicitud%' then
    select * into n from needs where id = a.need_id;
    if n.status <> 'abierta' then return null; end if;
    -- al celular solo llegan los pedidos de su especialidad; los demás del rubro quedan en la campana
    if n.subcategory is not null and not exists (select 1 from services s where s.provider_id = a.user_id and s.is_active and (s.subcategory = n.subcategory or n.subcategory = any (s.subcategories))) then return null; end if;
    urg := n.urgent and n.when_txt like 'Ahora%';
    a.title := case when urg then '⚡ Urgente: ' else 'Te piden: ' end || coalesce(n.subcategory, n.category);
    a.body := left(coalesce(nullif(trim(n.description), ''), 'Toca para verlo'), 90) || ' · ' || coalesce(n.district, '');
  end if;
  return jsonb_build_object('tokens', t, 'urgente', urg, 'titulo', a.title, 'cuerpo', coalesce(a.body, ''), 'chat', a.chat_id, 'need', a.need_id);
end $$;
create or replace function public.push_borrar(p_tokens text[], p_secreto text) returns void language plpgsql security definer set search_path = public, private as $$
begin
  if p_secreto is null or p_secreto is distinct from (select valor from private.ajustes where clave = 'push_secreto') then raise exception 'No autorizado'; end if;
  delete from push_tokens where token = any (p_tokens);
end $$;
revoke execute on function public.push_datos(uuid, text), public.push_borrar(text[], text) from public, anon, authenticated;
grant execute on function public.push_datos(uuid, text), public.push_borrar(text[], text) to service_role;

create or replace function public.enviar_push() returns trigger language plpgsql security definer set search_path = public, private as $$
declare u text; s text;
begin
  if not exists (select 1 from push_tokens where user_id = new.user_id) then return null; end if;
  select valor into u from private.ajustes where clave = 'push_url'; select valor into s from private.ajustes where clave = 'push_secreto';
  if u is null or s is null then return null; end if;
  execute 'select net.http_post(url := $1, body := $2, headers := $3, timeout_milliseconds := 8000)' using u, jsonb_build_object('id', new.id), jsonb_build_object('Content-Type', 'application/json', 'x-push-secreto', s);
  return null;
exception when others then return null;      -- un problema con los avisos nunca frena el pedido, el chat ni la cita
end $$;
revoke execute on function public.enviar_push() from public, anon, authenticated;
drop trigger if exists t_enviar_push on public.notifications;
create trigger t_enviar_push after insert on public.notifications for each row execute function public.enviar_push();

-- ==================== v51: avisos con marca, foto, botones y respuesta directa ====================
-- Fecha corta para los avisos: 2026-12-29 o 29/12 se leen "Hoy", "Mañana" o el día
create or replace function public.dia_aviso(p_dia date) returns text language sql stable set search_path = public as $$
  select case p_dia - (now() at time zone 'America/Lima')::date when 0 then 'Hoy' when 1 then 'Mañana'
    else (array['domingo','lunes','martes','miércoles','jueves','viernes','sábado'])[extract(dow from p_dia)::int + 1] || ' ' || to_char(p_dia, 'DD/MM') end $$;

-- Cuánto falta para llegar. Es un estimado: distancia en línea recta con 35 % más por las calles, a 20 km/h
create or replace function public.viaje_estimado(p_booking uuid) returns jsonb language plpgsql stable security definer set search_path = public as $$
declare b public.bookings; u public.solicitud_ubicacion; s public.cita_ubicaciones; d double precision; total double precision;
begin
  select * into b from bookings where id = p_booking;
  select su.* into u from solicitud_ubicacion su join conversations c on c.need_id = su.need_id where c.id = b.conversation_id;
  if b.status <> 'en_camino' or u.lat is null then return null; end if;
  select * into s from cita_ubicaciones where booking_id = b.id and evento = 'salida' order by created_at desc limit 1;
  d := km(coalesce(b.lat, s.lat), coalesce(b.lng, s.lng), u.lat, u.lng);
  if d is null then return null; end if;
  total := greatest(coalesce(km(s.lat, s.lng, u.lat, u.lng), d), d, 0.05);
  return jsonb_build_object('km', round(d::numeric, 1), 'min', greatest(1, ceil(d * 1.35 / 20 * 60))::int, 'avance', least(95, greatest(5, round((1 - d / total) * 100)))::int);
end $$;
revoke execute on function public.viaje_estimado(uuid) from public, anon, authenticated;

drop function if exists public.push_datos(uuid, text);
create or replace function public.push_datos(p_id uuid, p_secreto text, p_sigue boolean default false) returns jsonb language plpgsql stable security definer set search_path = public, private as $$
declare a public.notifications; n public.needs; c public.conversations; b public.bookings; m public.messages; p public.profiles; s public.services; t jsonb; v jsonb; d jsonb; quien text; k double precision; base numeric;
begin
  if p_secreto is null or p_secreto is distinct from (select valor from private.ajustes where clave = 'push_secreto') then raise exception 'No autorizado'; end if;
  select * into a from notifications where id = p_id;
  if not found or (a.read and not p_sigue) then return null; end if;
  select jsonb_agg(token) into t from push_tokens where user_id = a.user_id;
  if t is null then return null; end if;
  d := jsonb_build_object('tokens', t, 'tipo', 'general', 'canal', 'Aviso', 'titulo', a.title, 'cuerpo', coalesce(a.body, ''), 'chat', a.chat_id, 'need', a.need_id, 'etiqueta', a.id);

  -- Pedido nuevo para un proveedor
  if a.need_id is not null and a.title like 'Nueva solicitud%' then
    select * into n from needs where id = a.need_id;
    if n.status <> 'abierta' then return null; end if;
    -- al celular solo llegan los pedidos de su especialidad; los demás del rubro quedan en la campana
    select * into s from services x where x.provider_id = a.user_id and x.is_active and (n.subcategory is null or x.subcategory = n.subcategory or n.subcategory = any (x.subcategories)) order by (x.subcategory = n.subcategory) desc limit 1;
    if not found then return null; end if;
    if n.urgent and n.when_txt like 'Ahora%' then
      select km(x.lat, x.lng, coalesce(n.lat, y.lat), coalesce(n.lng, y.lng)) into k from distritos x left join distritos y on y.nombre = n.district where x.nombre = s.district;
      base := round(coalesce(nullif(case when s.unit::text like '%hora%' then s.price * 2 else s.price end, 0), 60));      -- lo mismo que sugiere la alerta de la app
      return d || jsonb_build_object('tipo', 'urgente', 'canal', 'Urgente', 'etiqueta', 'pedido-' || n.id,
        'titulo', coalesce(n.subcategory, n.category) || case when k is null then ' en ' || coalesce(n.district, 'tu zona') when k < 1 then ' a menos de 1 km' else ' a ' || round(k::numeric, 1) || ' km' end,
        'cuerpo', '“' || left(coalesce(nullif(trim(n.description), ''), 'Necesita ayuda ahora'), 90) || '”. Recibes S/ ' || round(round(base * 1.2) * 0.93) || '.');
    end if;
    return d || jsonb_build_object('tipo', 'pedido', 'canal', 'Pedido nuevo', 'etiqueta', 'pedido-' || n.id, 'titulo', 'Te piden ' || coalesce(n.subcategory, n.category),
      'cuerpo', left(coalesce(nullif(trim(n.description), ''), 'Toca para verlo'), 90) || ' · ' || coalesce(n.district, ''));
  end if;
  if a.chat_id is null then return d; end if;

  -- Avisos de una conversación: se muestra a la otra persona
  select * into c from conversations where id = a.chat_id;
  select * into p from profiles where id = case when c.client_id = a.user_id then c.provider_id else c.client_id end;
  quien := split_part(coalesce(p.full_name, ''), ' ', 1);
  if quien <> '' then d := d || jsonb_build_object('nombre', quien, 'seed', p.avatar_seed, 'g', p.gender, 'edad', extract(year from now())::int - p.birth_year); end if;
  select * into b from bookings where conversation_id = c.id and status not in ('cancelada', 'rechazada') order by created_at desc limit 1;
  if a.icon = 'chat' then
    select * into m from messages where conversation_id = c.id and kind = 'text' and sender_id = p.id and created_at <= a.created_at + interval '1 second' order by created_at desc limit 1;
    return d || jsonb_build_object('tipo', 'chat', 'canal', 'Mensajes', 'etiqueta', 'chat-' || c.id, 'titulo', quien, 'cuerpo', left(coalesce(m.body, a.body, ''), 300));
  elsif a.icon = 'img' then
    return d || jsonb_build_object('tipo', 'chat', 'canal', 'Mensajes', 'etiqueta', 'chat-' || c.id, 'titulo', quien, 'cuerpo', '📷 Te envió una foto');
  elsif a.icon = 'quote' and c.client_id = a.user_id and a.body like 'S/ %' then
    select * into m from messages where conversation_id = c.id and kind = 'quote' order by created_at desc limit 1;
    select * into n from needs where id = c.need_id;
    return d || jsonb_build_object('tipo', 'oferta', 'canal', case when a.title like '%nuevo precio%' then 'Nuevo precio' else 'Cotización' end, 'etiqueta', 'oferta-' || c.id, 'need', c.need_id,
      'titulo', quien || ' te ofrece ' || a.body, 'cuerpo', coalesce(nullif(left(m.data->>'detail', 110), ''), n.subcategory, 'Toca para verla'));
  elsif a.icon = 'truck' and b.id is not null then
    if b.status <> 'en_camino' then return null; end if;
    v := viaje_estimado(b.id);
    return d || jsonb_build_object('tipo', 'camino', 'canal', 'En camino', 'etiqueta', 'viaje-' || b.id, 'cita', b.id, 'sigue', p_sigue,
      'salio', to_char(b.trip_started_at at time zone 'America/Lima', 'HH24:MI'), 'avance', coalesce(v->'avance', '5'),
      'titulo', case when v is null then quien || ' va en camino' else quien || ' llega en unos ' || (v->>'min') || ' min' end,
      'cuerpo', case when v is null then 'Síguelo en el mapa' else 'Está a ' || case when (v->>'km')::numeric < 0.3 then 'menos de 300 m' else (v->>'km') || ' km' end end);
  elsif a.icon = 'pin' and b.id is not null then
    return d || jsonb_build_object('tipo', 'cita', 'canal', 'Llegó', 'etiqueta', 'viaje-' || b.id, 'cita', b.id, 'titulo', quien || ' ya llegó', 'cuerpo', 'Está en tu domicilio.');
  elsif a.title = 'Trabajo terminado' and b.id is not null and b.status = 'terminada' then
    if c.client_id = a.user_id and not b.client_rated then return d || jsonb_build_object('tipo', 'califica', 'canal', 'Terminado', 'etiqueta', 'viaje-' || b.id, 'cita', b.id, 'titulo', '¿Cómo te fue con ' || quien || '?', 'cuerpo', 'Califícalo sin abrir la app.'); end if;
    return d || jsonb_build_object('tipo', 'cita', 'canal', 'Terminado', 'etiqueta', 'viaje-' || b.id, 'cita', b.id, 'titulo', 'Trabajo terminado con ' || quien, 'cuerpo', 'Cuéntanos cómo te fue.');
  elsif a.icon = 'cal' or a.icon = 'x' then
    if b.id is not null and a.title = 'Cita confirmada' then d := d || jsonb_build_object('titulo', quien || ' confirmó tu cita', 'cuerpo', dia_aviso(b.date) || ' · ' || b.slot); end if;
    if b.id is not null and a.title like 'Nueva cita de%' then d := d || jsonb_build_object('titulo', quien || ' quiere una cita', 'cuerpo', dia_aviso(b.date) || ' · ' || b.slot || '. Falta que confirmes.'); end if;
    if a.title = 'Cita cancelada' then d := d || jsonb_build_object('titulo', quien || ' canceló la cita'); end if;
    return d || jsonb_build_object('tipo', case when a.icon = 'x' then 'general' else 'cita' end, 'canal', 'Cita', 'etiqueta', 'cita-' || c.id, 'cita', b.id);
  end if;
  return d;
end $$;
revoke execute on function public.push_datos(uuid, text, boolean) from public, anon, authenticated;
grant execute on function public.push_datos(uuid, text, boolean) to service_role;

-- Mientras viene en camino, el mismo aviso se actualiza con los minutos que faltan (un punto por minuto)
create or replace function public.actualizar_viaje() returns trigger language plpgsql security definer set search_path = public, private as $$
declare u text; s text; i uuid;
begin
  select n.id into i from notifications n join bookings b on b.conversation_id = n.chat_id and b.client_id = n.user_id
    where b.id = new.booking_id and n.icon = 'truck' and exists (select 1 from push_tokens t where t.user_id = n.user_id) order by n.created_at desc limit 1;
  select valor into u from private.ajustes where clave = 'push_url'; select valor into s from private.ajustes where clave = 'push_secreto';
  if i is null or u is null or s is null then return null; end if;
  execute 'select net.http_post(url := $1, body := $2, headers := $3, timeout_milliseconds := 8000)' using u, jsonb_build_object('id', i, 'sigue', true), jsonb_build_object('Content-Type', 'application/json', 'x-push-secreto', s);
  return null;
exception when others then return null;
end $$;
revoke execute on function public.actualizar_viaje() from public, anon, authenticated;
drop trigger if exists t_actualizar_viaje on public.cita_ubicaciones;
create trigger t_actualizar_viaje after insert on public.cita_ubicaciones for each row when (new.evento = 'posicion') execute function public.actualizar_viaje();

-- Responder un mensaje o calificar desde el aviso, sin abrir la app. Vale el celular registrado (su token) con un aviso suyo de los últimos 7 días.
-- Pasa por las mismas reglas que la app: oculta teléfonos, límite de mensajes, cuenta activa y una reseña por cita.
create or replace function public.accion_aviso(p_token text, p_id uuid, p_accion text, p_valor text) returns text language plpgsql security definer set search_path = public as $$
declare a public.notifications; c public.conversations; b public.bookings; e int;
begin
  select n.* into a from notifications n join push_tokens t on t.user_id = n.user_id where n.id = p_id and t.token = p_token and n.created_at > now() - interval '7 days';
  if not found then raise exception 'Este aviso ya no está disponible'; end if;
  perform set_config('request.jwt.claims', jsonb_build_object('sub', a.user_id, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', a.user_id::text, true);
  if not coalesce(estoy_activo(), false) then raise exception 'Tu cuenta no está activa'; end if;
  select * into c from conversations where id = a.chat_id and a.user_id in (client_id, provider_id);
  if not found then raise exception 'Este aviso no tiene conversación'; end if;
  if p_accion = 'responder' then
    if a.icon not in ('chat', 'img') then raise exception 'Este aviso no se puede responder'; end if;
    if length(trim(coalesce(p_valor, ''))) = 0 then raise exception 'Escribe un mensaje'; end if;
    insert into messages (conversation_id, sender_id, kind, body) values (c.id, a.user_id, 'text', left(trim(p_valor), 1000));
  elsif p_accion = 'calificar' then
    if a.title <> 'Trabajo terminado' then raise exception 'Este aviso no se puede calificar'; end if;
    if coalesce(p_valor, '') !~ '^[1-5]$' then raise exception 'Elige de 1 a 5 estrellas'; end if; e := p_valor::int;
    select * into b from bookings where conversation_id = c.id and client_id = a.user_id and status = 'terminada' order by finished_at desc nulls last limit 1;
    if not found then raise exception 'Esta cita aún no termina'; end if;
    if b.client_rated then raise exception 'Ya calificaste esta cita'; end if;
    insert into reviews (author_id, provider_id, booking_id, rating) values (a.user_id, b.provider_id, b.id, e);
    update bookings set client_rated = true where id = b.id;
  else raise exception 'Acción no válida'; end if;
  update notifications set read = true where id = a.id;
  return 'ok';
end $$;
revoke execute on function public.accion_aviso(text, uuid, text, text) from public;
grant execute on function public.accion_aviso(text, uuid, text, text) to anon, authenticated;

-- ==== v52: beta con datos reales (28 dic 2026) ====
-- 1) El desbloqueo de contactos era del modelo de cobro antiguo y dejaba leer la fila completa de provider_private (DNI incluido).
create or replace function public.has_unlocked(p_provider uuid) returns boolean language sql stable security definer set search_path = public as $$ select false $$;
revoke execute on function public.unlock_contact(uuid) from public, anon, authenticated;

-- 2) El DNI de la verificación tiene que ser el mismo del registro. Si la cuenta aún no tenía DNI, queda registrado aquí (único por persona).
create or replace function public.dni_de_verificacion() returns trigger language plpgsql security definer set search_path = public, private as $$
declare h text;
begin
  if new.dni is null then return new; end if;
  if tg_op = 'UPDATE' and new.dni is not distinct from old.dni then return new; end if;
  if trim(new.dni) !~ '^\d{8}$' then raise exception 'El DNI debe tener 8 dígitos'; end if;
  select dni_hash into h from identidades where user_id = new.user_id;
  if h is null then perform private.guardar_identidad(new.user_id, new.dni, '2026-12');
  elsif h <> private.hash_dni(new.dni) then raise exception 'Ese DNI no es el que usaste al registrarte'; end if;
  return new;
end $$;
revoke execute on function public.dni_de_verificacion() from public, anon, authenticated;
drop trigger if exists t_dni_verificacion on public.provider_private;
create trigger t_dni_verificacion before insert or update on public.provider_private for each row execute function public.dni_de_verificacion();

-- 3) Quien ya está verificado publica sus anuncios nuevos sin volver a esperar (Salud sigue pasando por el equipo).
create or replace function public.guard_service() returns trigger language plpgsql as $$
begin
  if current_setting('saveday.sys', true) = '1' then return new; end if;
  if auth.uid() is not null and not public.is_admin() and coalesce(auth.role(),'') <> 'service_role' then
    if tg_op = 'INSERT' then
      new.is_active := new.category <> 'salud' and coalesce((select is_verified from public.profiles where id = new.provider_id), false);
      new.featured_until := null; new.boosted_until := null; new.views := 0;
    else new.is_active := old.is_active and (new.category <> 'salud' or old.category = 'salud'); new.featured_until := old.featured_until;
         new.boosted_until := old.boosted_until; new.views := old.views; end if;
  end if;
  return new;
end $$;

-- 4) Pagos con Yape o Plin confirmados por una persona: un código de operación vale una sola vez, y se avisa a ambos lados.
update public.plans set price = 4.90 where id = 'boost';
update public.plans set price = 7.90 where id = 'destacado';
create unique index if not exists compra_operacion_unica on public.plan_purchases (method, operation_code) where channel = 'manual' and status <> 'rechazado' and operation_code is not null;
create or replace function public.avisos_v52() returns trigger language plpgsql security definer set search_path = public as $$
declare p text;
begin
  if tg_table_name = 'plan_purchases' then
    select name into p from plans where id = new.plan_id;
    if tg_op = 'INSERT' then
      if new.channel = 'manual' then
        insert into notifications (user_id, icon, title, body) select id, 'key', 'Pago por confirmar', p || ' · S/ ' || new.amount || ' · ' || initcap(new.method::text) || ' op. ' || coalesce(new.operation_code, 's/n') from profiles where role = 'admin'; end if;
    elsif new.status = 'pagado' and old.status is distinct from 'pagado' then
      insert into notifications (user_id, icon, title, body) values (new.user_id, 'key', 'Pago confirmado', p || ' ya está en tu cuenta');
    elsif new.status = 'rechazado' and old.status is distinct from 'rechazado' and new.channel = 'manual' then
      insert into notifications (user_id, icon, title, body) values (new.user_id, 'x', 'No encontramos tu pago', 'Revisa el código de operación ' || coalesce(new.operation_code, '') || ' y vuelve a enviarlo');
    end if;
  elsif new.kind = 'dni' then
    insert into notifications (user_id, icon, title, body) select a.id, 'idcard', 'Identidad por revisar', coalesce((select full_name from profiles where id = new.user_id), 'Una persona') || ' envió su DNI, selfie y CUL' from profiles a where a.role = 'admin';
  end if;
  return null;
end $$;
revoke execute on function public.avisos_v52() from public, anon, authenticated;
drop trigger if exists t_avisos_pago on public.plan_purchases;
create trigger t_avisos_pago after insert or update of status on public.plan_purchases for each row execute function public.avisos_v52();
drop trigger if exists t_avisos_identidad on public.verifications;
create trigger t_avisos_identidad after insert on public.verifications for each row execute function public.avisos_v52();
-- ==== /v52 ====

-- ==== v53: quien entra con Google confirma DNI, edad y términos antes de usar SaveDay (28 dic 2026) ====
create or replace function public.completar_registro(p_dni text, p_nacimiento date, p_rol text, p_acepta boolean) returns void language plpgsql security definer set search_path = public, private as $$
declare h text;
begin
  if auth.uid() is null then raise exception 'Inicia sesión'; end if;
  if not coalesce(p_acepta, false) then raise exception 'Lee y acepta los términos para continuar'; end if;
  if p_nacimiento is null or p_nacimiento < date '1920-01-01' then raise exception 'Escribe tu fecha de nacimiento'; end if;
  if p_nacimiento > (current_date - interval '18 years')::date then raise exception 'Debes tener 18 años o más para usar SaveDay'; end if;
  if exists (select 1 from profiles where id = auth.uid() and fecha_nacimiento is not null) and exists (select 1 from identidades where user_id = auth.uid()) then raise exception 'Tu registro ya está completo'; end if;
  select dni_hash into h from identidades where user_id = auth.uid();
  if h is null then perform private.guardar_identidad(auth.uid(), p_dni, '2026-12');
  elsif h <> private.hash_dni(p_dni) then raise exception 'Ese DNI no es el que registraste antes'; end if;
  perform set_config('saveday.sys', '1', true);
  update profiles set fecha_nacimiento = p_nacimiento, role = case when role = 'cliente' and p_rol = 'proveedor' then 'proveedor'::user_role else role end where id = auth.uid();
  perform set_config('saveday.sys', '', true);
end $$;
revoke execute on function public.completar_registro(text, date, text, boolean) from public, anon;
grant execute on function public.completar_registro(text, date, text, boolean) to authenticated;

create or replace function public.estoy_activo() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select not suspended and fecha_nacimiento <= (current_date - interval '18 years')::date from profiles where id = auth.uid()), false)
     and exists (select 1 from identidades where user_id = auth.uid());
$$;

create or replace function public.guard_profile() returns trigger language plpgsql as $$
begin
  if current_setting('saveday.sys', true) = '1' or auth.uid() is null or auth.role() = 'service_role' or public.is_admin() then return new; end if;
  if new.role = 'admin' and old.role <> 'admin' then new.role := old.role; end if;
  new.is_verified := old.is_verified; new.oro_aprobado := old.oro_aprobado; new.formacion_verificada := old.formacion_verificada;
  new.dni_ult := old.dni_ult; new.suspended := old.suspended; new.motivo_suspension := old.motivo_suspension;
  new.tipo_cuenta := old.tipo_cuenta; new.advertencias := old.advertencias; new.eliminada_at := old.eliminada_at;
  new.penalizado_hasta := old.penalizado_hasta; new.sin_agendar_hasta := old.sin_agendar_hasta; new.fecha_nacimiento := old.fecha_nacimiento;
  return new;
end $$;
-- ==== /v53 ====

-- ==== v57: cierre de brechas de seguridad (28 dic 2026) ====
-- 1) Empresas: nadie se aprueba solo. Desde la app solo se envían documentos; el estado final lo pone revisar_empresa().
create or replace function public.empresa_sin_trampa() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if coalesce(auth.role(), '') not in ('anon', 'authenticated') or is_admin() then return new; end if;
  if not ruc_valido(new.ruc) then raise exception 'RUC inválido'; end if;
  if tg_op = 'INSERT' then new.estado := 'sin_documentos'; new.nota := null; new.revisado_por := null; new.revisado_at := null;
  else
    new.user_id := old.user_id; new.revisado_por := old.revisado_por; new.revisado_at := old.revisado_at;
    if new.estado not in ('sin_documentos', 'pendiente') then new.estado := old.estado; end if;
    if new.nota is not null then new.nota := old.nota; end if;
  end if;
  if split_part(coalesce(new.ficha_ruc_path, new.user_id::text), '/', 1) <> new.user_id::text or split_part(coalesce(new.vigencia_poder_path, new.user_id::text), '/', 1) <> new.user_id::text then raise exception 'Archivo no válido'; end if;
  return new;
end $$;
drop trigger if exists t_empresa_sin_trampa on public.empresas;
create trigger t_empresa_sin_trampa before insert or update on public.empresas for each row execute function public.empresa_sin_trampa();

-- 2) Los pedidos, sus fotos y su audio solo los ve quien tiene un anuncio publicado (es decir, con identidad aprobada) en ese rubro.
create or replace function public.atiendo_rubro(p_cat text) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from services where provider_id = auth.uid() and category = p_cat and is_active) and estoy_activo();
$$;
drop policy if exists "needs: abiertas para proveedores" on public.needs;
create policy "needs: abiertas para proveedores" on public.needs for select to authenticated using (status = 'abierta' and atiendo_rubro(category));
drop policy if exists "fotos: proveedores del rubro" on public.solicitud_fotos;
create policy "fotos: proveedores del rubro" on public.solicitud_fotos for select to authenticated using (not oculta and exists (select 1 from needs n where n.id = solicitud_fotos.need_id and n.status = 'abierta' and atiendo_rubro(n.category)));
do $$ declare d text; n text; begin
  d := pg_get_functiondef('public.puede_ver_archivo_solicitud(text)'::regprocedure);
  n := replace(d, 'exists (select 1 from services s where s.provider_id = auth.uid() and s.category = n.category)', 'atiendo_rubro(n.category)');
  if n = d and d not like '%atiendo_rubro%' then raise exception 'no se encontró la regla en puede_ver_archivo_solicitud'; end if; execute n;
  d := pg_get_functiondef('public.solicitudes_para_mi()'::regprocedure);
  n := replace(d, 'exists (select 1 from services s where s.provider_id = auth.uid() and s.category = n.category)', '(mc.id is not null or atiendo_rubro(n.category))');
  if n = d and d not like '%atiendo_rubro%' then raise exception 'no se encontró la regla en solicitudes_para_mi'; end if; execute n;
end $$;

-- 3) DNI: solo queda cifrado en identidades. En la verificación se compara y no se guarda en texto.
create or replace function public.dni_de_verificacion() returns trigger language plpgsql security definer set search_path = public, private as $$
declare h text;
begin
  if new.dni is null then return new; end if;
  if trim(new.dni) !~ '^\d{8}$' then raise exception 'El DNI debe tener 8 dígitos'; end if;
  select dni_hash into h from identidades where user_id = new.user_id;
  if h is null then perform private.guardar_identidad(new.user_id, new.dni, '2026-12');
  elsif h <> private.hash_dni(new.dni) then raise exception 'Ese DNI no es el que usaste al registrarte'; end if;
  new.dni := null;
  return new;
end $$;
update public.provider_private set dni = null where dni is not null;
create or replace function public.ocr_sin_dni() returns trigger language plpgsql security definer set search_path = public, private as $$
begin
  if new.ocr_dni is null or new.ocr_dni in ('coincide', 'no coincide') then return new; end if;
  new.ocr_dni := case when exists (select 1 from identidades where user_id = new.user_id and dni_hash = private.hash_dni(new.ocr_dni)) then 'coincide' else 'no coincide' end;
  return new;
end $$;
drop trigger if exists t_ocr_sin_dni on public.verifications;
create trigger t_ocr_sin_dni before insert or update on public.verifications for each row execute function public.ocr_sin_dni();
update public.verifications set ocr_dni = ocr_dni where ocr_dni is not null;
create or replace function public.admin_dni(p_ids uuid[]) returns table (user_id uuid, dni text) language plpgsql stable security definer set search_path = public, private, extensions as $$
begin
  if not is_admin() then raise exception 'Solo el equipo'; end if;
  return query select i.user_id, pgp_sym_decrypt(i.dni_cifrado, (select valor from private.ajustes where clave = 'llave_dni')) from identidades i where i.user_id = any(p_ids[1:200]);
end $$;

-- Al eliminar la cuenta se borran también los datos de la verificación; los archivos los borra la app con la regla de abajo.
create or replace function public.eliminar_mi_cuenta(p_confirmacion text) returns void language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'Inicia sesión'; end if;
  if upper(trim(coalesce(p_confirmacion, ''))) <> 'ELIMINAR' then raise exception 'Escribe ELIMINAR para confirmar'; end if;
  if exists (select 1 from bookings where u in (client_id, provider_id) and status in ('pendiente','confirmada','en_camino','llego')) then raise exception 'Tienes citas activas. Termínalas o cancélalas antes.'; end if;
  perform encolar_correo(u, 'cuenta_eliminada', '{}');
  update services set is_active = false where provider_id = u;
  update needs set status = 'cerrada' where client_id = u and status = 'abierta';
  delete from provider_private where user_id = u; delete from verifications where user_id = u; delete from presentaciones where user_id = u; delete from empresas where user_id = u;
  delete from direcciones where user_id = u; delete from push_tokens where user_id = u;
  delete from identidades where user_id = u; delete from dispositivos where user_id = u; delete from solicitud_ubicacion where need_id in (select id from needs where client_id = u);
  perform set_config('saveday.sys', '1', true);
  update profiles set full_name = 'Cuenta eliminada', eliminada_at = now(), suspended = true, is_verified = false, district = null, fecha_nacimiento = null, birth_year = null, dni_ult = null, bio = null, formacion_detalle = null where id = u;
  perform set_config('saveday.sys', '', true);
  delete from auth.identities where user_id = u;
  update auth.users set email = 'eliminada+' || u || '@saveday.invalid', raw_user_meta_data = '{}' where id = u;
  insert into auditoria (por, accion, usuario, motivo) values (u, 'eliminar_cuenta', u, 'Pedido de la persona (Ley 29733)');
end $$;
create or replace function public.cuenta_ya_eliminada() returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from profiles where id = auth.uid() and eliminada_at is not null) $$;
drop policy if exists "borrar mis archivos al eliminar mi cuenta" on storage.objects;
create policy "borrar mis archivos al eliminar mi cuenta" on storage.objects for delete to authenticated using (
  bucket_id in ('verificaciones', 'empresas', 'presentacion', 'videos', 'solicitudes', 'trabajos', 'portadas', 'reclamos') and (storage.foldername(name))[1] = auth.uid()::text and cuenta_ya_eliminada());

-- 4) Chats y citas: las partes no se cambian, y solo se abren donde corresponde.
revoke update on public.conversations from anon, authenticated;
grant update (client_read_at, provider_read_at, urgent) on public.conversations to authenticated;
revoke update on public.notifications from anon, authenticated;
grant update (read) on public.notifications to authenticated;
create or replace function public.chat_valido() returns trigger language plpgsql security definer set search_path = public as $$
declare s public.services; n public.needs;
begin
  if coalesce(auth.role(), '') not in ('anon', 'authenticated') then return new; end if;
  if not estoy_activo() then raise exception 'Tu cuenta no está activa'; end if;
  if new.client_id = new.provider_id then raise exception 'No puedes escribirte a ti'; end if;
  select * into s from services where id = new.service_id;
  if s.id is null or s.provider_id <> new.provider_id or not s.is_active then raise exception 'Ese anuncio no está disponible'; end if;
  if new.need_id is not null then select * into n from needs where id = new.need_id; if n.id is null or n.client_id <> new.client_id then raise exception 'Ese pedido no corresponde'; end if; end if;
  if auth.uid() = new.provider_id and new.need_id is null then raise exception 'Solo puedes escribir a quien hizo un pedido'; end if;
  if auth.uid() = new.provider_id and n.category <> s.category then raise exception 'Ese pedido no es de tu rubro'; end if;
  return new;
end $$;
drop trigger if exists t_chat_valido on public.conversations;
create trigger t_chat_valido before insert on public.conversations for each row execute function public.chat_valido();
create or replace function public.cita_valida() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if coalesce(auth.role(), '') not in ('anon', 'authenticated') then return new; end if;
  if not exists (select 1 from services where id = new.service_id and provider_id = new.provider_id) then raise exception 'Ese anuncio no está disponible'; end if;
  if new.conversation_id is not null and not exists (select 1 from conversations where id = new.conversation_id and client_id = new.client_id and provider_id = new.provider_id) then raise exception 'Ese chat no corresponde a la cita'; end if;
  return new;
end $$;
drop trigger if exists t_cita_valida on public.bookings;
create trigger t_cita_valida before insert on public.bookings for each row execute function public.cita_valida();

-- 5) Perfiles: sin sesión solo se ve a quien publica un anuncio o firmó una reseña; el rol y las sanciones no los lee nadie desde la app.
drop policy if exists "perfiles públicos" on public.profiles;
drop policy if exists "perfiles: con sesión" on public.profiles;
drop policy if exists "perfiles: visitas" on public.profiles;
create policy "perfiles: con sesión" on public.profiles for select to authenticated using (true);
create policy "perfiles: visitas" on public.profiles for select to anon using (exists (select 1 from services s where s.provider_id = profiles.id and s.is_active) or exists (select 1 from reviews r where r.author_id = profiles.id));
drop policy if exists "reclamos: equipo" on public.reclamos;
create policy "reclamos: equipo" on public.reclamos for select using (is_admin());
revoke select on public.profiles from anon, authenticated;
do $$ declare c text; begin
  for c in select column_name from information_schema.columns where table_schema = 'public' and table_name = 'profiles' loop execute format('revoke select (%I) on public.profiles from anon, authenticated', c); end loop; end $$;
grant select (id, full_name, gender, birth_year, avatar_seed, is_verified, last_seen, formacion, formacion_detalle, formacion_verificada, penalizado_hasta) on public.profiles to anon;
grant select (id, full_name, gender, birth_year, district, bio, avatar_seed, is_verified, oro_aprobado, last_seen, created_at, formacion, formacion_detalle, formacion_verificada, penalizado_hasta, tipo_cuenta, needs_seen_at, quotes_seen_at, ref_code) on public.profiles to authenticated;

-- 6) Consultar si un DNI ya tiene cuenta: máximo 15 por hora y conexión.
create table if not exists private.consultas_dni (ip text not null, at timestamptz not null default now());
create index if not exists consultas_dni_ip on private.consultas_dni (ip, at);
create or replace function public.dni_disponible(p_dni text) returns boolean language plpgsql volatile security definer set search_path = public, private as $$
declare h json := nullif(current_setting('request.headers', true), '')::json; v text;
begin
  v := md5(coalesce(h->>'cf-connecting-ip', split_part(h->>'x-forwarded-for', ',', 1), 'sin-ip') || (select valor from private.ajustes where clave = 'pimienta_dni'));
  delete from private.consultas_dni where at < now() - interval '1 hour';
  if (select count(*) from private.consultas_dni where ip = v) >= 15 then raise exception 'Demasiados intentos. Espera una hora y vuelve a probar.'; end if;
  insert into private.consultas_dni (ip) values (v);
  return trim(p_dni) ~ '^\d{8}$' and not exists (select 1 from identidades where dni_hash = private.hash_dni(p_dni));
end $$;

-- 7) Refuerzo: sin sesión solo se pueden llamar las funciones que la web pública necesita.
do $$ declare f record; begin
  for f in select p.oid::regprocedure s, p.proname, p.prorettype = 'trigger'::regtype as trg from pg_proc p left join pg_depend d on d.objid = p.oid and d.deptype = 'e' where p.pronamespace = 'public'::regnamespace and p.prosecdef and d.objid is null loop
    if f.trg then execute format('revoke execute on function %s from public, anon, authenticated', f.s);
    elsif f.proname not in ('is_admin','has_unlocked','estoy_activo','soy_el_elegido','puede_ver_archivo_solicitud','bloqueados_entre','add_view','atiende_en','franjas_ocupadas','puede_a_la_hora','dni_disponible','registrar_libro','accion_aviso','atiendo_rubro','cuenta_ya_eliminada') then
      if has_function_privilege('authenticated', f.s::oid, 'execute') then execute format('grant execute on function %s to authenticated', f.s); end if;
      execute format('revoke execute on function %s from public, anon', f.s);
    end if;
  end loop; end $$;
revoke update on public.profiles from anon, authenticated;
grant update (last_seen, formacion, formacion_detalle, needs_seen_at, quotes_seen_at, district, full_name, bio, gender, avatar_seed) on public.profiles to authenticated;
-- ==== /v57 ====
