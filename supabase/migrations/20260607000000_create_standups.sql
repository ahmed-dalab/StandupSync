-- Create standups table
create table public.standups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null,
  did_today text not null,
  will_do text not null,
  blockers text,
  is_draft boolean default false,
  created_at timestamptz default now(),
  unique(user_id, date)
);

-- Enable Row Level Security
alter table public.standups enable row level security;

-- Policies
create policy "Users can select their own standups"
  on public.standups for select
  using (auth.uid() = user_id);

create policy "Users can insert their own standups"
  on public.standups for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own standups"
  on public.standups for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own standups"
  on public.standups for delete
  using (auth.uid() = user_id);
