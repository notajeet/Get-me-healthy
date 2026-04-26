-- =====================================================================
-- Get Me Healthy — Supabase schema
-- Run this once in your Supabase project: SQL Editor -> New query -> Paste -> Run.
-- =====================================================================

-- Extensions ----------------------------------------------------------
create extension if not exists "pgcrypto";

-- =====================================================================
-- Roles + profile
-- =====================================================================

create type user_role as enum ('coach', 'client');

create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  role user_role not null default 'client',
  full_name text,
  avatar_color text default '#22d3a5',
  instagram_handle text,
  phone text,
  created_at timestamptz default now()
);

-- =====================================================================
-- Coach <-> Client relationship
-- =====================================================================

create table if not exists coach_clients (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references profiles(id) on delete cascade,
  client_id uuid not null references profiles(id) on delete cascade,
  status text not null default 'active', -- active | paused | ended
  started_at timestamptz default now(),
  unique (coach_id, client_id)
);

create index if not exists idx_coach_clients_coach on coach_clients(coach_id);
create index if not exists idx_coach_clients_client on coach_clients(client_id);

-- =====================================================================
-- Foods (the master food DB — coach-editable, client-readable)
-- =====================================================================

create table if not exists foods (
  id text primary key,                 -- 'chicken_breast'
  name text not null,                  -- 'Chicken Breast'
  per numeric not null,                -- 100
  unit text not null,                  -- 'g' | 'ml' | 'pc' | 'slice' | 'scoop'
  protein_g numeric not null,
  carbs_g numeric not null,
  fat_g numeric not null,
  kcal numeric not null,
  category text not null,              -- 'protein' | 'carb' | 'veg' | 'fruit' | 'fat'
  created_by uuid references profiles(id),
  created_at timestamptz default now()
);

-- =====================================================================
-- Plans (coach builds a plan, assigns to a client)
-- =====================================================================

create table if not exists plans (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references profiles(id) on delete cascade,
  client_id uuid not null references profiles(id) on delete cascade,
  name text not null default 'Plan',
  status text not null default 'active', -- active | archived
  -- targets
  kcal_target int not null,
  protein_target int not null,
  carbs_target int,
  fat_target int,
  steps_target int default 8000,
  water_ml_target int default 4000,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_plans_client on plans(client_id);
create index if not exists idx_plans_coach on plans(coach_id);

-- Plan -> Meals (Breakfast / Lunch / Snack / Dinner)
create table if not exists plan_meals (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references plans(id) on delete cascade,
  slot text not null,                   -- 'breakfast' | 'lunch' | 'snack' | 'dinner'
  display_name text not null,
  time_label text,                      -- '8-9 AM'
  icon text,
  position int not null
);

-- Plan -> Meal -> Options (multiple meal options the client picks from)
create table if not exists plan_meal_options (
  id uuid primary key default gen_random_uuid(),
  plan_meal_id uuid not null references plan_meals(id) on delete cascade,
  name text not null,
  position int not null
);

-- Plan -> Meal -> Option -> Items (the actual foods)
create table if not exists plan_meal_items (
  id uuid primary key default gen_random_uuid(),
  plan_meal_option_id uuid not null references plan_meal_options(id) on delete cascade,
  food_id text not null references foods(id),
  qty numeric not null,
  position int not null
);

-- Plan -> Supplements
create table if not exists plan_supplements (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references plans(id) on delete cascade,
  name text not null,
  emoji text default '💊',
  position int not null
);

-- =====================================================================
-- Daily logs — what the client actually did
-- =====================================================================

create table if not exists daily_logs (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  log_date date not null,
  water_ml int default 0,
  steps int default 0,
  weight_kg numeric,
  mood text,
  note text,
  unique (client_id, log_date)
);

create index if not exists idx_daily_logs_client_date on daily_logs(client_id, log_date desc);

-- Each meal tick (which meal, which option, completed?)
create table if not exists meal_logs (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  log_date date not null,
  plan_meal_id uuid not null references plan_meals(id) on delete cascade,
  chosen_option_id uuid references plan_meal_options(id),
  done boolean not null default false,
  done_at timestamptz,
  unique (client_id, log_date, plan_meal_id)
);

-- Item-level swaps (overrides from the plan)
create table if not exists meal_item_swaps (
  id uuid primary key default gen_random_uuid(),
  meal_log_id uuid not null references meal_logs(id) on delete cascade,
  original_item_id uuid not null references plan_meal_items(id),
  new_food_id text not null references foods(id),
  new_qty numeric not null
);

-- Supplement ticks
create table if not exists supp_logs (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  log_date date not null,
  plan_supplement_id uuid not null references plan_supplements(id) on delete cascade,
  taken boolean default false,
  unique (client_id, log_date, plan_supplement_id)
);

-- =====================================================================
-- Exercises (master library) + Workouts (templates) + Logs
-- =====================================================================

create table if not exists exercises (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  body_part text,                       -- 'back' | 'chest' | 'legs' | etc
  equipment text,
  video_url text,
  thumbnail_url text,
  description text,
  created_by uuid references profiles(id),
  created_at timestamptz default now()
);

create table if not exists workouts (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references plans(id) on delete cascade,
  name text not null,                   -- 'Full body A'
  day_label text,                       -- 'Mon' or 'Day 1'
  position int not null
);

create table if not exists workout_exercises (
  id uuid primary key default gen_random_uuid(),
  workout_id uuid not null references workouts(id) on delete cascade,
  exercise_id uuid not null references exercises(id),
  sets int not null,
  rep_low int,
  rep_high int,
  rest_sec int,
  position int not null,
  notes text
);

create table if not exists workout_logs (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  workout_id uuid not null references workouts(id),
  log_date date not null,
  completed_at timestamptz
);

create table if not exists set_logs (
  id uuid primary key default gen_random_uuid(),
  workout_log_id uuid not null references workout_logs(id) on delete cascade,
  workout_exercise_id uuid not null references workout_exercises(id),
  set_number int not null,
  reps int,
  weight_kg numeric,
  rpe numeric
);

-- =====================================================================
-- Progress photos + check-ins + messages
-- =====================================================================

create table if not exists progress_photos (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  taken_at date not null default current_date,
  storage_path text not null,           -- bucket path
  pose text,                            -- 'front' | 'side' | 'back'
  weight_kg numeric,
  created_at timestamptz default now()
);

create table if not exists check_ins (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  coach_id uuid not null references profiles(id),
  week_start date not null,
  client_note text,
  coach_note text,
  metrics jsonb,                        -- snapshot of weekly averages
  created_at timestamptz default now()
);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  thread_key text not null,             -- coach_id || ':' || client_id
  sender_id uuid not null references profiles(id),
  body text,
  voice_storage_path text,
  read_at timestamptz,
  created_at timestamptz default now()
);

create index if not exists idx_messages_thread on messages(thread_key, created_at desc);

-- =====================================================================
-- Adherence helper view (used by coach dashboard)
-- =====================================================================

create or replace view client_adherence_7d as
select
  cc.coach_id,
  cc.client_id,
  count(distinct ml.log_date) filter (where ml.done) as meals_logged_7d,
  (count(*) filter (where ml.log_date >= current_date - 6))::int as meals_planned_7d,
  case
    when count(*) filter (where ml.log_date >= current_date - 6) = 0 then 0
    else round(
      100.0 * count(*) filter (where ml.done and ml.log_date >= current_date - 6)
      / count(*) filter (where ml.log_date >= current_date - 6)
    )
  end as adherence_pct
from coach_clients cc
left join meal_logs ml on ml.client_id = cc.client_id
where cc.status = 'active'
group by cc.coach_id, cc.client_id;

-- =====================================================================
-- Row Level Security
-- =====================================================================

alter table profiles            enable row level security;
alter table coach_clients       enable row level security;
alter table foods               enable row level security;
alter table plans               enable row level security;
alter table plan_meals          enable row level security;
alter table plan_meal_options   enable row level security;
alter table plan_meal_items     enable row level security;
alter table plan_supplements    enable row level security;
alter table daily_logs          enable row level security;
alter table meal_logs           enable row level security;
alter table meal_item_swaps     enable row level security;
alter table supp_logs           enable row level security;
alter table exercises           enable row level security;
alter table workouts            enable row level security;
alter table workout_exercises   enable row level security;
alter table workout_logs        enable row level security;
alter table set_logs            enable row level security;
alter table progress_photos     enable row level security;
alter table check_ins           enable row level security;
alter table messages            enable row level security;

-- Helper: is `auth.uid()` the coach assigned to this client?
create or replace function is_coach_of(p_client uuid)
returns boolean language sql stable as $$
  select exists (
    select 1 from coach_clients
    where coach_id = auth.uid() and client_id = p_client and status = 'active'
  );
$$;

-- Profiles -- everyone reads their own, coach reads assigned clients
create policy "profiles self read"   on profiles for select using (id = auth.uid());
create policy "profiles coach read"  on profiles for select using (is_coach_of(id));
create policy "profiles self update" on profiles for update using (id = auth.uid());

-- coach_clients -- coach manages
create policy "coach_clients coach all" on coach_clients for all
  using (coach_id = auth.uid()) with check (coach_id = auth.uid());
create policy "coach_clients client read" on coach_clients for select using (client_id = auth.uid());

-- foods -- everyone reads, only authenticated can insert
create policy "foods read" on foods for select using (true);
create policy "foods coach insert" on foods for insert with check (auth.uid() is not null);

-- plans -- coach owns, client reads their own
create policy "plans coach all" on plans for all
  using (coach_id = auth.uid()) with check (coach_id = auth.uid());
create policy "plans client read" on plans for select using (client_id = auth.uid());

-- plan_meals / options / items / supplements follow plan ownership
create policy "plan_meals via plan" on plan_meals for all
  using (exists (select 1 from plans p where p.id = plan_id and (p.coach_id = auth.uid() or p.client_id = auth.uid())))
  with check (exists (select 1 from plans p where p.id = plan_id and p.coach_id = auth.uid()));

create policy "plan_meal_options via meal" on plan_meal_options for all
  using (exists (select 1 from plan_meals pm join plans p on p.id = pm.plan_id
                 where pm.id = plan_meal_id and (p.coach_id = auth.uid() or p.client_id = auth.uid())))
  with check (exists (select 1 from plan_meals pm join plans p on p.id = pm.plan_id
                      where pm.id = plan_meal_id and p.coach_id = auth.uid()));

create policy "plan_meal_items via option" on plan_meal_items for all
  using (exists (select 1 from plan_meal_options o join plan_meals pm on pm.id = o.plan_meal_id
                 join plans p on p.id = pm.plan_id
                 where o.id = plan_meal_option_id and (p.coach_id = auth.uid() or p.client_id = auth.uid())))
  with check (exists (select 1 from plan_meal_options o join plan_meals pm on pm.id = o.plan_meal_id
                      join plans p on p.id = pm.plan_id
                      where o.id = plan_meal_option_id and p.coach_id = auth.uid()));

create policy "plan_supplements via plan" on plan_supplements for all
  using (exists (select 1 from plans p where p.id = plan_id and (p.coach_id = auth.uid() or p.client_id = auth.uid())))
  with check (exists (select 1 from plans p where p.id = plan_id and p.coach_id = auth.uid()));

-- Logs -- client owns, coach reads
create policy "daily_logs client all" on daily_logs for all
  using (client_id = auth.uid()) with check (client_id = auth.uid());
create policy "daily_logs coach read" on daily_logs for select using (is_coach_of(client_id));

create policy "meal_logs client all" on meal_logs for all
  using (client_id = auth.uid()) with check (client_id = auth.uid());
create policy "meal_logs coach read" on meal_logs for select using (is_coach_of(client_id));

create policy "supp_logs client all" on supp_logs for all
  using (client_id = auth.uid()) with check (client_id = auth.uid());
create policy "supp_logs coach read" on supp_logs for select using (is_coach_of(client_id));

create policy "meal_item_swaps via meal_log" on meal_item_swaps for all
  using (exists (select 1 from meal_logs ml where ml.id = meal_log_id and (ml.client_id = auth.uid() or is_coach_of(ml.client_id))))
  with check (exists (select 1 from meal_logs ml where ml.id = meal_log_id and ml.client_id = auth.uid()));

-- Exercises read-all, coach writes
create policy "exercises read" on exercises for select using (true);
create policy "exercises coach write" on exercises for insert with check (auth.uid() = created_by);
create policy "exercises coach update" on exercises for update using (auth.uid() = created_by);

-- Workouts via plan
create policy "workouts via plan" on workouts for all
  using (exists (select 1 from plans p where p.id = plan_id and (p.coach_id = auth.uid() or p.client_id = auth.uid())))
  with check (exists (select 1 from plans p where p.id = plan_id and p.coach_id = auth.uid()));

create policy "workout_exercises via workout" on workout_exercises for all
  using (exists (select 1 from workouts w join plans p on p.id = w.plan_id
                 where w.id = workout_id and (p.coach_id = auth.uid() or p.client_id = auth.uid())))
  with check (exists (select 1 from workouts w join plans p on p.id = w.plan_id
                      where w.id = workout_id and p.coach_id = auth.uid()));

create policy "workout_logs client all" on workout_logs for all
  using (client_id = auth.uid()) with check (client_id = auth.uid());
create policy "workout_logs coach read" on workout_logs for select using (is_coach_of(client_id));

create policy "set_logs via workout_log" on set_logs for all
  using (exists (select 1 from workout_logs wl where wl.id = workout_log_id and (wl.client_id = auth.uid() or is_coach_of(wl.client_id))))
  with check (exists (select 1 from workout_logs wl where wl.id = workout_log_id and wl.client_id = auth.uid()));

-- Photos & check-ins
create policy "photos client all" on progress_photos for all
  using (client_id = auth.uid()) with check (client_id = auth.uid());
create policy "photos coach read" on progress_photos for select using (is_coach_of(client_id));

create policy "check_ins both" on check_ins for all
  using (client_id = auth.uid() or coach_id = auth.uid())
  with check (client_id = auth.uid() or coach_id = auth.uid());

-- Messages -- both parties
create policy "messages thread access" on messages for all
  using (
    exists (
      select 1 from coach_clients cc
      where (cc.coach_id = auth.uid() or cc.client_id = auth.uid())
        and thread_key = cc.coach_id || ':' || cc.client_id
    )
  )
  with check (sender_id = auth.uid());

-- =====================================================================
-- Trigger: auto-create profile on signup
-- =====================================================================

create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, role, full_name)
  values (new.id, 'client', new.raw_user_meta_data->>'full_name');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
