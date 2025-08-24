import { createClient } from "@/lib/supabase/server"
import { Navigation } from "@/components/navigation"
import { HeroSection } from "@/components/hero-section"
import { ItineraryCard } from "@/components/itinerary-card"

interface Itinerary {
  id: string
  title: string
  description: string
  cover_image_url: string
  created_at: string
}

const fallbackItineraries: Itinerary[] = [
  {
    id: "1",
    title: "Cultural Heritage Trail",
    description:
      "Explore Singapore's rich cultural heritage through Chinatown, Little India, and Kampong Glam. Discover traditional architecture, local cuisine, and vibrant street art.",
    cover_image_url: "/singapore-chinatown-buildings.png",
    created_at: new Date().toISOString(),
  },
  {
    id: "2",
    title: "Gardens & Nature Escape",
    description:
      "Immerse yourself in Singapore's green spaces from Gardens by the Bay to the Botanic Gardens. Experience the Cloud Forest, Flower Dome, and tropical biodiversity.",
    cover_image_url: "/singapore-supertrees-nature.png",
    created_at: new Date().toISOString(),
  },
  {
    id: "3",
    title: "Modern Marina Bay",
    description:
      "Experience Singapore's futuristic skyline around Marina Bay. Visit the iconic Marina Bay Sands, ArtScience Museum, and enjoy the spectacular light show.",
    cover_image_url: "/singapore-marina-bay-sands.png",
    created_at: new Date().toISOString(),
  },
  {
    id: "4",
    title: "Foodie Adventure",
    description:
      "Taste your way through Singapore's diverse culinary scene. From hawker centers to Michelin-starred restaurants, discover the flavors that define the Lion City.",
    cover_image_url: "/singapore-hawker-dishes.png",
    created_at: new Date().toISOString(),
  },
  {
    id: "5",
    title: "Island Getaway",
    description:
      "Escape to Sentosa Island for beaches, theme parks, and entertainment. Enjoy Universal Studios, S.E.A. Aquarium, and pristine sandy beaches.",
    cover_image_url: "/singapore-sentosa-beach.png",
    created_at: new Date().toISOString(),
  },
  {
    id: "6",
    title: "Shopping & Entertainment",
    description:
      "Shop till you drop on Orchard Road and explore Singapore's entertainment districts. From luxury malls to vibrant nightlife, experience the city's dynamic energy.",
    cover_image_url: "/placeholder-kwzee.png",
    created_at: new Date().toISOString(),
  },
]

export default async function HomePage() {
  const supabase = await createClient()
  let itineraries: Itinerary[] = []
  let usingFallback = false

  try {
    console.log("[v0] Attempting to fetch itineraries from database...")
    const { data, error } = await supabase.from("itineraries").select("*").order("created_at", { ascending: false })

    if (error) {
      console.log("[v0] Database error:", error.message)
      console.log("[v0] Using fallback data instead")
      itineraries = fallbackItineraries
      usingFallback = true
    } else {
      console.log("[v0] Successfully fetched", data?.length || 0, "itineraries from database")
      itineraries = data || []
      if (itineraries.length === 0) {
        console.log("[v0] Database returned no results, using fallback data")
        itineraries = fallbackItineraries
        usingFallback = true
      }
    }
  } catch (err) {
    console.log("[v0] Unexpected error:", err)
    itineraries = fallbackItineraries
    usingFallback = true
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <HeroSection />

      <main className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="font-heading font-bold text-4xl mb-4 text-foreground">Curated Singapore Itineraries</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Discover the perfect blend of culture, nature, and modern attractions with our expertly crafted travel
            experiences.
          </p>
          {usingFallback && (
            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg max-w-md mx-auto">
              <p className="text-sm text-amber-800">
                📋 Showing sample itineraries. Run the database setup script to load from Supabase.
              </p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {itineraries.map((itinerary: Itinerary) => (
            <ItineraryCard
              key={itinerary.id}
              id={itinerary.id}
              title={itinerary.title}
              description={itinerary.description || ""}
              coverImageUrl={itinerary.cover_image_url || ""}
              createdAt={itinerary.created_at}
            />
          ))}
        </div>
      </main>
    </div>
  )
}
