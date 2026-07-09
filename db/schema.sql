-- Construction work tracker — Postgres / Neon schema
-- Hierarchy: project (site) -> floor -> flat -> room -> task
-- A task is simply "done" or "not done" (left).

create table if not exists projects (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  created_at timestamptz not null default now()
);

create table if not exists floors (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  name       text not null,
  position   int  not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists flats (
  id         uuid primary key default gen_random_uuid(),
  floor_id   uuid not null references floors(id) on delete cascade,
  name       text not null,
  position   int  not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists rooms (
  id         uuid primary key default gen_random_uuid(),
  flat_id    uuid not null references flats(id) on delete cascade,
  name       text not null,
  position   int  not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists tasks (
  id         uuid primary key default gen_random_uuid(),
  room_id    uuid not null references rooms(id) on delete cascade,
  name       text not null,
  done       boolean not null default false,
  note       text,
  position   int  not null default 0,
  created_at timestamptz not null default now()
);

-- add the note column to databases created before notes existed (idempotent)
alter table tasks add column if not exists note text;

create index if not exists idx_floors_project on floors(project_id);
create index if not exists idx_flats_floor    on flats(floor_id);
create index if not exists idx_rooms_flat     on rooms(flat_id);
create index if not exists idx_tasks_room     on tasks(room_id);
