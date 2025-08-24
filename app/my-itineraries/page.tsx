"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CalendarDays, Users, MapPin, Plus, ArrowLeft, AlertCircle } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import type { User } from "@supabase/supabase-js"

interface UserItinerary {
  id: string
  title: string
  start_date: string | null
  end_date: string | null
  pax: number | null
  created_at: string
}

export default function MyItinerariesPage() {
  const [user, setUser] = useState<User | null>(null)
  const [itineraries, setItineraries] = useState<UserItinerary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isDatabaseSetup, setIsDatabaseSetup] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      console.log("[v0] Starting to fetch user and itineraries")
      const {
        data: { user },
      } = await supabase.auth.getUser()
      setUser(user)

      if (!user) {
        console.log("[v0] No user found, redirecting to login")
        router.push("/auth/login")
        return
      }

      console.log("[v0] User found, fetching itineraries")
      const { data: itineraries, error } = await supabase
        .from("user_itineraries")
        .select("*")
        .order("created_at", { ascending: false })

      if (error) {
        console.error("[v0] Error fetching itineraries:", error)
        if (
          error.message.includes("Could not find the table") ||
          error.message.includes("relation") ||
          error.message.includes("does not exist")
        ) {
          console.log("[v0] Database table not found, showing setup message")
          setIsDatabaseSetup(false)
          setError("Database setup required. Please run the user_itineraries table creation script.")
        } else {
          setError(`Failed to load itineraries: ${error.message}`)
        }
      } else {
        console.log("[v0] Successfully fetched itineraries:", itineraries?.length || 0)
        setItineraries(itineraries || [])
        setIsDatabaseSetup(true)
      }

      setLoading(false)
    }

    getUser()
  }, [supabase, router])

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Not set"
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-green-50 flex items-center justify-center">
        <div className="animate-pulse text-lg">Loading your itineraries...</div>
      </div>
    )
  }

  if (!user) {
    return null // Will redirect to login
  }

  if (!isDatabaseSetup) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-green-50">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <Link href="/" className="inline-flex items-center gap-2 text-cyan-600 hover:text-cyan-700 mb-4">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>

            <Card className="text-center py-12 border-orange-200 bg-orange-50">
              <CardContent>
                <AlertCircle className="h-12 w-12 text-orange-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Database Setup Required</h3>
                <p className="text-gray-600 mb-4">
                  The user itineraries table hasn't been created yet. Please run the database setup script to enable
                  custom itinerary creation.
                </p>
                <div className="bg-gray-100 p-4 rounded-lg text-left text-sm font-mono mb-6">
                  scripts/002_create_user_itineraries_table.sql
                </div>
                <p className="text-sm text-gray-500">
                  Once the script is executed, refresh this page to start creating your custom itineraries.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  if (error && isDatabaseSetup) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-green-50">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <Link href="/" className="inline-flex items-center gap-2 text-cyan-600 hover:text-cyan-700 mb-4">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>

            <Card className="text-center py-12 border-red-200 bg-red-50">
              <CardContent>
                <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Itineraries</h3>
                <p className="text-gray-600 mb-4">{error}</p>
                <Button onClick={() => window.location.reload()} className="bg-cyan-600 hover:bg-cyan-700">
                  Try Again
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-green-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <Link href="/" className="inline-flex items-center gap-2 text-cyan-600 hover:text-cyan-700 mb-4">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">My Itineraries</h1>
                <p className="text-gray-600">Manage your custom Singapore travel plans</p>
              </div>
              <Button asChild className="bg-cyan-600 hover:bg-cyan-700">
                <Link href="/create-itinerary" className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Create New
                </Link>
              </Button>
            </div>
          </div>

          {/* Itineraries Grid */}
          {itineraries.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No itineraries yet</h3>
                <p className="text-gray-600 mb-6">Create your first custom Singapore itinerary to get started</p>
                <Button asChild className="bg-cyan-600 hover:bg-cyan-700">
                  <Link href="/create-itinerary" className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Create Your First Itinerary
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {itineraries.map((itinerary) => (
                <Card key={itinerary.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="text-lg">{itinerary.title}</CardTitle>
                    <CardDescription>Created {formatDate(itinerary.created_at)}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <CalendarDays className="h-4 w-4" />
                        <span>
                          {formatDate(itinerary.start_date)} - {formatDate(itinerary.end_date)}
                        </span>
                      </div>
                      {itinerary.pax && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Users className="h-4 w-4" />
                          <span>
                            {itinerary.pax} {itinerary.pax === 1 ? "person" : "people"}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="mt-4 pt-4 border-t">
                      <Button variant="outline" size="sm" className="w-full bg-transparent">
                        View Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
