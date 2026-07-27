-- =========================================================
-- ESQUEMA DE BASE DE DATOS - GIMNASIO DIGITAL
-- Ejecutar esto en el SQL Editor de tu proyecto de Supabase
-- =========================================================

-- Extensión necesaria para generar IDs únicos
create extension if not exists "uuid-ossp";

-- ---------------------------------------------------------
-- 1. PERFILES DE USUARIO (extiende la tabla auth.users de Supabase)
-- ---------------------------------------------------------
create table public.perfiles (
  id uuid references auth.users(id) on delete cascade primary key,
  nombre text not null,
  rol text not null default 'alumno' check (rol in ('alumno', 'admin')),
  avatar_url text,
  suscripcion_activa boolean not null default false,
  suscripcion_id text, -- id de la suscripción en Stripe
  creado_en timestamp with time zone default now()
);

-- ---------------------------------------------------------
-- 2. AULAS (categorías por grupo muscular)
-- ---------------------------------------------------------
create table public.aulas (
  id uuid primary key default uuid_generate_v4(),
  nombre text not null,          -- Ej: "Piernas"
  slug text not null unique,     -- Ej: "piernas"
  descripcion text,
  icono text,                    -- nombre de ícono o emoji
  orden integer default 0,
  creado_en timestamp with time zone default now()
);

-- Datos iniciales: las aulas por grupo muscular
insert into public.aulas (nombre, slug, descripcion, icono, orden) values
  ('Piernas', 'piernas', 'Entrenamientos enfocados en cuádriceps, isquiotibiales, glúteos y pantorrillas.', '🦵', 1),
  ('Brazos', 'brazos', 'Bíceps, tríceps y antebrazos.', '💪', 2),
  ('Espalda', 'espalda', 'Dorsales, trapecios y zona lumbar.', '🏋️', 3),
  ('Abdominales', 'abdominales', 'Core, oblicuos y zona media.', '🔥', 4),
  ('Pecho', 'pecho', 'Entrenamientos de pectorales.', '🎯', 5),
  ('Hombros', 'hombros', 'Deltoides y estabilidad de hombro.', '⚡', 6);

-- ---------------------------------------------------------
-- 3. VIDEOS de entrenamiento (dentro de cada aula)
-- ---------------------------------------------------------
create table public.videos (
  id uuid primary key default uuid_generate_v4(),
  aula_id uuid references public.aulas(id) on delete cascade not null,
  titulo text not null,
  descripcion text,
  video_url text not null,       -- URL en Supabase Storage
  miniatura_url text,            -- imagen de portada del video
  duracion_segundos integer,
  nivel text default 'principiante' check (nivel in ('principiante', 'intermedio', 'avanzado')),
  orden integer default 0,
  publicado boolean default true,
  creado_por uuid references public.perfiles(id),
  creado_en timestamp with time zone default now()
);

-- ---------------------------------------------------------
-- 4. PROGRESO del alumno (qué videos ha completado)
-- ---------------------------------------------------------
create table public.progreso (
  id uuid primary key default uuid_generate_v4(),
  usuario_id uuid references public.perfiles(id) on delete cascade not null,
  video_id uuid references public.videos(id) on delete cascade not null,
  completado boolean default false,
  segundos_vistos integer default 0,
  ultima_vez timestamp with time zone default now(),
  unique(usuario_id, video_id)
);

-- =========================================================
-- SEGURIDAD (Row Level Security) - CRÍTICO, no lo omitas
-- =========================================================

alter table public.perfiles enable row level security;
alter table public.aulas enable row level security;
alter table public.videos enable row level security;
alter table public.progreso enable row level security;

-- Perfiles: cada quien ve y edita el suyo; los admin ven todos
create policy "Ver propio perfil" on public.perfiles
  for select using (auth.uid() = id);

create policy "Editar propio perfil" on public.perfiles
  for update using (auth.uid() = id);

create policy "Admin ve todos los perfiles" on public.perfiles
  for select using (
    exists (select 1 from public.perfiles p where p.id = auth.uid() and p.rol = 'admin')
  );

-- Aulas: cualquier usuario autenticado puede verlas
create policy "Todos ven las aulas" on public.aulas
  for select using (auth.role() = 'authenticated');

create policy "Solo admin modifica aulas" on public.aulas
  for all using (
    exists (select 1 from public.perfiles p where p.id = auth.uid() and p.rol = 'admin')
  );

-- Videos: solo alumnos con suscripción activa (o admin) ven videos publicados
create policy "Alumnos con suscripción ven videos" on public.videos
  for select using (
    publicado = true and (
      exists (
        select 1 from public.perfiles p
        where p.id = auth.uid()
        and (p.suscripcion_activa = true or p.rol = 'admin')
      )
    )
  );

create policy "Solo admin sube/edita videos" on public.videos
  for insert with check (
    exists (select 1 from public.perfiles p where p.id = auth.uid() and p.rol = 'admin')
  );

create policy "Solo admin actualiza videos" on public.videos
  for update using (
    exists (select 1 from public.perfiles p where p.id = auth.uid() and p.rol = 'admin')
  );

create policy "Solo admin borra videos" on public.videos
  for delete using (
    exists (select 1 from public.perfiles p where p.id = auth.uid() and p.rol = 'admin')
  );

-- Progreso: cada alumno ve y edita solo su propio progreso
create policy "Ver propio progreso" on public.progreso
  for select using (auth.uid() = usuario_id);

create policy "Insertar propio progreso" on public.progreso
  for insert with check (auth.uid() = usuario_id);

create policy "Actualizar propio progreso" on public.progreso
  for update using (auth.uid() = usuario_id);

-- =========================================================
-- TRIGGER: crear perfil automáticamente al registrarse
-- =========================================================
create function public.crear_perfil_automatico()
returns trigger as $$
begin
  insert into public.perfiles (id, nombre, rol)
  values (new.id, coalesce(new.raw_user_meta_data->>'nombre', 'Nuevo Alumno'), 'alumno');
  return new;
end;
$$ language plpgsql security definer;

create trigger al_registrarse_crear_perfil
  after insert on auth.users
  for each row execute procedure public.crear_perfil_automatico();
