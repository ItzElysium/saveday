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
          coalesce((new.raw_user_meta_data->>'role')::user_role, 'cliente'));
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
  select * into n from needs where id = new.need_id;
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
