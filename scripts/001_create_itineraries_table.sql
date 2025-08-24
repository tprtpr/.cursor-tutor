-- Create itineraries table for storing curated Singapore travel itineraries
create table if not exists public.itineraries (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  cover_image_url text,
  created_at timestamp default now()
);

-- Insert sample Singapore itineraries
insert into public.itineraries (title, description, cover_image_url) values
(
  'Cultural Heritage Trail',
  'Explore Singapore''s rich cultural heritage through Chinatown, Little India, and Kampong Glam. Discover traditional architecture, local cuisine, and vibrant street art.',
  '/placeholder.svg?height=300&width=400'
),
(
  'Gardens & Nature Escape',
  'Immerse yourself in Singapore''s green spaces from Gardens by the Bay to the Botanic Gardens. Experience the Cloud Forest, Flower Dome, and tropical biodiversity.',
  '/placeholder.svg?height=300&width=400'
),
(
  'Modern Marina Bay',
  'Experience Singapore''s futuristic skyline around Marina Bay. Visit the iconic Marina Bay Sands, ArtScience Museum, and enjoy the spectacular light show.',
  '/placeholder.svg?height=300&width=400'
),
(
  'Foodie Adventure',
  'Taste your way through Singapore''s diverse culinary scene. From hawker centers to Michelin-starred restaurants, discover the flavors that define the Lion City.',
  '/placeholder.svg?height=300&width=400'
),
(
  'Island Getaway',
  'Escape to Sentosa Island for beaches, theme parks, and entertainment. Enjoy Universal Studios, S.E.A. Aquarium, and pristine sandy beaches.',
  '/placeholder.svg?height=300&width=400'
),
(
  'Shopping & Entertainment',
  'Shop till you drop on Orchard Road and explore Singapore''s entertainment districts. From luxury malls to vibrant nightlife, experience the city''s dynamic energy.',
  '/placeholder.svg?height=300&width=400'
);
