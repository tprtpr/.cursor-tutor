-- Complete database setup for Singapore Itinerary App
-- This script creates all required tables and sample data
-- Run this script to set up the entire database schema

-- 1. Create itineraries table for storing curated Singapore travel itineraries
create table if not exists public.itineraries (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  cover_image_url text,
  created_at timestamp default now()
);

-- 2. Create user_itineraries table for custom user-created itineraries
create table if not exists public.user_itineraries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade,
  title text not null,
  start_date date,
  end_date date,
  pax integer check (pax > 0),
  created_at timestamp default now()
);

-- 3. Enable Row Level Security for user_itineraries
alter table public.user_itineraries enable row level security;

-- 4. Create RLS policies for user_itineraries
create policy "Users can view their own itineraries" on public.user_itineraries
  for select using (auth.uid() = user_id);

create policy "Users can create their own itineraries" on public.user_itineraries
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own itineraries" on public.user_itineraries
  for update using (auth.uid() = user_id);

create policy "Users can delete their own itineraries" on public.user_itineraries
  for delete using (auth.uid() = user_id);

-- 5. Insert sample Singapore itineraries
insert into public.itineraries (title, description, cover_image_url) values
(
  'Cultural Heritage Trail',
  'Explore Singapore''s rich cultural heritage through Chinatown, Little India, and Kampong Glam. Discover traditional architecture, local cuisine, and vibrant street art.',
  '/singapore-chinatown-buildings.png'
),
(
  'Gardens & Nature Escape',
  'Immerse yourself in Singapore''s green spaces from Gardens by the Bay to the Botanic Gardens. Experience the Cloud Forest, Flower Dome, and tropical biodiversity.',
  '/singapore-supertrees-nature.png'
),
(
  'Modern Marina Bay',
  'Experience Singapore''s futuristic skyline around Marina Bay. Visit the iconic Marina Bay Sands, ArtScience Museum, and enjoy the spectacular light show.',
  '/singapore-marina-bay-sands.png'
),
(
  'Foodie Adventure',
  'Taste your way through Singapore''s diverse culinary scene. From hawker centers to Michelin-starred restaurants, discover the flavors that define the Lion City.',
  '/singapore-hawker-dishes.png'
),
(
  'Island Getaway',
  'Escape to Sentosa Island for beaches, theme parks, and entertainment. Enjoy Universal Studios, S.E.A. Aquarium, and pristine sandy beaches.',
  '/singapore-sentosa-beach.png'
),
(
  'Shopping & Entertainment',
  'Shop till you drop on Orchard Road and explore Singapore''s entertainment districts. From luxury malls to vibrant nightlife, experience the city''s dynamic energy.',
  '/placeholder-kwzee.png'
)
on conflict (id) do nothing;

-- Database setup complete!
-- Both tables are now ready for the Singapore Itinerary App
