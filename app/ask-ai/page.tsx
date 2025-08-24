"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sparkles, Users, CalendarDays, DollarSign, ArrowLeft, Loader2, MapPin } from "lucide-react"
import Link from "next/link"
import type { User } from "@supabase/supabase-js"

interface AIItineraryRequest {
  interests: string
  duration: string
  budget: string
  groupSize: string
  preferences: string
}

interface Activity {
  time: string
  location: string
  description: string
}

interface GeneratedItinerary {
  title: string
  description: string
  activities: Activity[] // Changed from string[] to Activity[]
  estimatedCost: string
  tips: string[]
}

export default function AskAIPage() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [generatedItinerary, setGeneratedItinerary] = useState<GeneratedItinerary | null>(null)
  const [formData, setFormData] = useState<AIItineraryRequest>({
    interests: "",
    duration: "",
    budget: "",
    groupSize: "",
    preferences: "",
  })
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      setUser(user)
      setLoading(false)

      if (!user) {
        router.push("/auth/login")
      }
    }
    getUser()
  }, [supabase.auth, router])

  const handleInputChange = (field: keyof AIItineraryRequest, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const generateItinerary = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setGenerating(true)
    setError(null)

    try {
      console.log("[v0] Generating AI itinerary with data:", formData)

      const response = await fetch("/api/generate-itinerary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        throw new Error(`Failed to generate itinerary: ${response.statusText}`)
      }

      const result = await response.json()
      console.log("[v0] Generated itinerary:", result)
      setGeneratedItinerary(result)
    } catch (error) {
      console.error("[v0] Error generating itinerary:", error)
      setError("Failed to generate itinerary. Please try again.")
    } finally {
      setGenerating(false)
    }
  }

  const saveItinerary = async () => {
    if (!user || !generatedItinerary) return

    setSaving(true)
    setError(null)

    try {
      console.log("[v0] Saving AI-generated itinerary to database")

      const { error } = await supabase.from("user_itineraries").insert({
        user_id: user.id,
        title: generatedItinerary.title,
        start_date: null, // AI itineraries don't have specific dates initially
        end_date: null,
        pax: formData.groupSize ? Number.parseInt(formData.groupSize) : null,
      })

      if (error) {
        console.error("[v0] Error saving itinerary:", error)
        if (error.message.includes("Could not find the table") || error.message.includes("user_itineraries")) {
          setError("Database setup required. Please run the script: scripts/002_create_user_itineraries_table.sql")
        } else {
          setError("Failed to save itinerary. Please try again.")
        }
      } else {
        console.log("[v0] AI itinerary saved successfully")
        router.push("/my-itineraries")
      }
    } catch (error) {
      console.error("[v0] Unexpected error saving itinerary:", error)
      setError("An unexpected error occurred. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-green-50 flex items-center justify-center">
        <div className="animate-pulse text-lg">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return null // Will redirect to login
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
            <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
              <Sparkles className="h-8 w-8 text-cyan-600" />
              Ask AI for Itinerary
            </h1>
            <p className="text-gray-600">Let AI create a personalized Singapore itinerary just for you</p>
          </div>

          {error && (
            <Card className="mb-6 border-red-200 bg-red-50">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <div className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0">⚠️</div>
                  <div>
                    <h3 className="font-medium text-red-800 mb-1">Error</h3>
                    <p className="text-red-700 text-sm">{error}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Input Form */}
            <Card className="shadow-lg border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-cyan-600" />
                  Tell AI About Your Preferences
                </CardTitle>
                <CardDescription>The more details you provide, the better your personalized itinerary</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={generateItinerary} className="space-y-6">
                  {/* Interests */}
                  <div className="space-y-2">
                    <Label htmlFor="interests">What are you interested in? *</Label>
                    <Textarea
                      id="interests"
                      placeholder="e.g., food, culture, shopping, nature, nightlife, history..."
                      value={formData.interests}
                      onChange={(e) => handleInputChange("interests", e.target.value)}
                      required
                      className="min-h-[80px]"
                    />
                  </div>

                  {/* Duration */}
                  <div className="space-y-2">
                    <Label htmlFor="duration" className="flex items-center gap-2">
                      <CalendarDays className="h-4 w-4" />
                      How long is your trip? *
                    </Label>
                    <Select value={formData.duration} onValueChange={(value) => handleInputChange("duration", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select duration" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="half-day">Half day (4 hours)</SelectItem>
                        <SelectItem value="full-day">Full day (8 hours)</SelectItem>
                        <SelectItem value="2-days">2 days</SelectItem>
                        <SelectItem value="3-days">3 days</SelectItem>
                        <SelectItem value="week">1 week</SelectItem>
                        <SelectItem value="custom">Custom duration</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Budget */}
                  <div className="space-y-2">
                    <Label htmlFor="budget" className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4" />
                      What's your budget range? *
                    </Label>
                    <Select value={formData.budget} onValueChange={(value) => handleInputChange("budget", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select budget range" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="budget">Budget (Under $50/day)</SelectItem>
                        <SelectItem value="mid-range">Mid-range ($50-150/day)</SelectItem>
                        <SelectItem value="luxury">Luxury ($150+/day)</SelectItem>
                        <SelectItem value="no-limit">No specific limit</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Group Size */}
                  <div className="space-y-2">
                    <Label htmlFor="groupSize" className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Group size
                    </Label>
                    <Input
                      id="groupSize"
                      type="number"
                      min="1"
                      max="20"
                      placeholder="e.g., 2"
                      value={formData.groupSize}
                      onChange={(e) => handleInputChange("groupSize", e.target.value)}
                    />
                  </div>

                  {/* Additional Preferences */}
                  <div className="space-y-2">
                    <Label htmlFor="preferences">Any specific preferences or requirements?</Label>
                    <Textarea
                      id="preferences"
                      placeholder="e.g., vegetarian food, accessible locations, avoid crowds, family-friendly..."
                      value={formData.preferences}
                      onChange={(e) => handleInputChange("preferences", e.target.value)}
                      className="min-h-[80px]"
                    />
                  </div>

                  {/* Generate Button */}
                  <Button
                    type="submit"
                    disabled={generating || !formData.interests.trim() || !formData.duration || !formData.budget}
                    className="w-full bg-gradient-to-r from-cyan-600 to-green-600 hover:from-cyan-700 hover:to-green-700"
                  >
                    {generating ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Generating Your Itinerary...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        Generate AI Itinerary
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Generated Itinerary */}
            <Card className="shadow-lg border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-green-600" />
                  Your AI-Generated Itinerary
                </CardTitle>
                <CardDescription>
                  {generatedItinerary
                    ? "Here's your personalized Singapore adventure!"
                    : "Fill out the form to generate your itinerary"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {!generatedItinerary ? (
                  <div className="text-center py-12 text-gray-500">
                    <Sparkles className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>Your AI-generated itinerary will appear here</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-semibold text-lg mb-2">{generatedItinerary.title}</h3>
                      <p className="text-gray-600 text-sm">{generatedItinerary.description}</p>
                    </div>

                    <div>
                      <h4 className="font-medium mb-3">Recommended Activities:</h4>
                      <div className="space-y-4">
                        {generatedItinerary.activities.map((activity, index) => (
                          <div key={index} className="border-l-2 border-cyan-200 pl-4 py-2">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs font-medium text-cyan-600 bg-cyan-50 px-2 py-1 rounded">
                                {activity.time}
                              </span>
                            </div>
                            <h5 className="font-medium text-sm text-gray-900 mb-1">{activity.location}</h5>
                            <p className="text-sm text-gray-600">{activity.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">Estimated Cost:</h4>
                      <p className="text-sm text-gray-600">{generatedItinerary.estimatedCost}</p>
                    </div>

                    <div>
                      <h4 className="font-medium mb-3">Pro Tips:</h4>
                      <ul className="space-y-2">
                        {generatedItinerary.tips.map((tip, index) => (
                          <li key={index} className="flex items-start gap-2 text-sm">
                            <span className="text-green-600 mt-1">💡</span>
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-4 border-t">
                      <Button
                        onClick={saveItinerary}
                        disabled={saving}
                        className="w-full bg-green-600 hover:bg-green-700"
                      >
                        {saving ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Saving...
                          </>
                        ) : (
                          "Save to My Itineraries"
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
