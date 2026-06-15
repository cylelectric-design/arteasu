-- ============================================================================
-- ARTEASU · Esquema de base de datos (Supabase / PostgreSQL)
-- Pega TODO esto en:  Supabase → SQL Editor → New query → Run
-- ============================================================================
-- Nota: usamos gen_random_uuid(), que ya viene integrado en Supabase.
-- (Tu script original usaba uuid_generate_v4(), que requiere una extensión
--  extra y suele dar error "function uuid_generate_v4() does not exist".)

-- ----------------------------------------------------------------------------
-- 1. TABLAS
-- ----------------------------------------------------------------------------

create table if not exists projects (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  description   text,
  before_images text[] default '{}',
  during_images text[] default '{}',
  after_images  text[] default '{}',
  published     boolean default true,
  created_at    timestamptz default now()
);

create table if not exists catalog (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  image       text,
  description text,
  price       numeric(10,2) default 0,
  published   boolean default true,
  created_at  timestamptz default now()
);

create table if not exists quotes (
  id         uuid primary key default gen_random_uuid(),
  client     text not null,
  email      text,
  phone      text,
  items      jsonb default '[]',
  message    text,
  total      numeric(10,2) default 0,
  status     text default 'pending',  -- pending | sent | paid | rejected
  created_at timestamptz default now()
);

create table if not exists clients (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  email      text,
  phone      text,
  status     text default 'lead',     -- lead | active | inactive
  notes      text,
  created_at timestamptz default now()
);

-- ----------------------------------------------------------------------------
-- 2. ROW LEVEL SECURITY
--    Sin esto, o no se puede leer nada, o queda todo abierto. Es el error #2
--    más común al desplegar. Activamos RLS y definimos políticas claras.
-- ----------------------------------------------------------------------------

alter table projects enable row level security;
alter table catalog  enable row level security;
alter table quotes   enable row level security;
alter table clients  enable row level security;

-- PROJECTS: cualquiera puede ver los publicados; el admin (autenticado) gestiona todo.
create policy "projects públicos: lectura"
  on projects for select
  using (published = true);

create policy "projects: gestión admin"
  on projects for all
  to authenticated
  using (true) with check (true);

-- CATALOG: igual que projects.
create policy "catalog público: lectura"
  on catalog for select
  using (published = true);

create policy "catalog: gestión admin"
  on catalog for all
  to authenticated
  using (true) with check (true);

-- QUOTES: un visitante anónimo PUEDE crear una solicitud de presupuesto,
-- pero solo el admin puede leerlas, editarlas o borrarlas.
create policy "quotes: crear (público)"
  on quotes for insert
  to anon, authenticated
  with check (true);

create policy "quotes: gestión admin"
  on quotes for select
  to authenticated using (true);

create policy "quotes: actualizar admin"
  on quotes for update
  to authenticated using (true) with check (true);

create policy "quotes: borrar admin"
  on quotes for delete
  to authenticated using (true);

-- CLIENTS: solo el admin.
create policy "clients: gestión admin"
  on clients for all
  to authenticated
  using (true) with check (true);

-- ----------------------------------------------------------------------------
-- 3. STORAGE (bucket de imágenes)
--    También puedes crearlo desde la UI: Storage → New bucket → projects-images
--    → marca "Public bucket". Estas políticas permiten subir solo a admins
--    autenticados y leer a todo el mundo.
-- ----------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('projects-images', 'projects-images', true)
on conflict (id) do nothing;

create policy "storage: lectura pública"
  on storage.objects for select
  using (bucket_id = 'projects-images');

create policy "storage: subida admin"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'projects-images');

create policy "storage: borrado admin"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'projects-images');

-- ----------------------------------------------------------------------------
-- 4. (OPCIONAL) Datos de ejemplo para ver la web con contenido desde el minuto 0
-- ----------------------------------------------------------------------------
insert into catalog (title, description, price) values
  ('Mural decorativo a medida', 'Diseño y ejecución de mural personalizado en pared interior.', 1200.00),
  ('Restauración de superficie', 'Recuperación de acabados originales y tratamiento de soporte.', 850.00),
  ('Acabado artesanal (estuco)', 'Estuco veneciano aplicado a mano, m² incluido.', 95.00)
on conflict do nothing;
