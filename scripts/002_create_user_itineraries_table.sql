-- Create user_itineraries table for custom user-created itineraries
-- Added public schema prefix for consistency with other tables
create table public.user_itineraries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade,
  title text not null,
  start_date date,
  end_date date,
  pax integer check (pax > 0),
  created_at timestamp default now()
);

-- Enable Row Level Security
-- Updated table reference to include public schema
alter table public.user_itineraries enable row level security;

-- Create policy so users can only see their own itineraries
-- Updated table reference to include public schema
create policy "Users can view their own itineraries" on public.user_itineraries
  for select using (auth.uid() = user_id);

-- Create policy so users can insert their own itineraries
-- Updated table reference to include public schema
create policy "Users can create their own itineraries" on public.user_itineraries
  for insert with check (auth.uid() = user_id);

-- Create policy so users can update their own itineraries
-- Updated table reference to include public schema
create policy "Users can update their own itineraries" on public.user_itineraries
  for update using (auth.uid() = user_id);

-- Create policy so users can delete their own itineraries
-- Updated table reference to include public schema
create policy "Users can delete their own itineraries" on public.user_itineraries
  for delete using (auth.uid() = user_id);
