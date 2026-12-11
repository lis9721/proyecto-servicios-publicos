-- Esquema del microservicio de autenticación (Supabase / PostgreSQL)
create schema if not exists authentication;

create table if not exists authentication.cuenta (
  id          serial primary key,
  correo      varchar(255) not null unique,
  nombre      varchar(150),
  foto_url    varchar(500),
  google_sub  varchar(100) unique,
  creado_en   timestamptz not null default now()
);

-- state anti-CSRF (se consume una sola vez)
create table if not exists authentication.oauth_state (
  state     varchar(64) primary key,
  expira_en timestamptz not null
);

-- Migra instalaciones anteriores que llamaban `expira` a esta columna.
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'authentication'
      and table_name = 'oauth_state'
      and column_name = 'expira'
  ) and not exists (
    select 1 from information_schema.columns
    where table_schema = 'authentication'
      and table_name = 'oauth_state'
      and column_name = 'expira_en'
  ) then
    alter table authentication.oauth_state rename column expira to expira_en;
  end if;
end
$$;

-- código de un solo uso que el frontend cambia por el JWT
create table if not exists authentication.codigo_unico (
  codigo    varchar(64) primary key,
  cuenta_id int not null references authentication.cuenta(id) on delete cascade,
  expira_en timestamptz not null,
  usado     boolean not null default false
);

-- Evita exposición por la Data API de Supabase
alter table authentication.cuenta       enable row level security;
alter table authentication.oauth_state  enable row level security;
alter table authentication.codigo_unico enable row level security;
revoke all on schema authentication from anon, authenticated;
