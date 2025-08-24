"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CalendarDays, Users, MapPin, ArrowLeft, AlertCircle } from "lucide-react"
import Link from "next/link"
import { useEffect } from "react"
import type { User } from "@supabase/supabase-js"

export default function CreateItineraryPage() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    title: "",
    startDate: "",
    endDate: "",
    pax: "",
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setSubmitting(true)
    setError(null)

    try {
      console.log("[v0] Attempting to create itinerary for user:", user.id)

      const { error } = await supabase.from("user_itineraries").insert({
        user_id: user.id,
        title: formData.title,
        start_date: formData.startDate || null,
        end_date: formData.endDate || null,
        pax: formData.pax ? Number.parseInt(formData.pax) : null,
      })

      if (error) {
        console.error("[v0] Error creating itinerary:", error)

        if (error.message.includes("Could not find the table") || error.message.includes("user_itineraries")) {
          setError("Database setup required. Please run the script: scripts/002_create_user_itineraries_table.sql")
        } else {
          setError("Failed to create itinerary. Please try again.")
        }
      } else {
        console.log("[v0] Itinerary created successfully")
        router.push("/my-itineraries")
      }
    } catch (error) {
      console.error("[v0] Unexpected error:", error)
      setError("An unexpected error occurred. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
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
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <Link href="/" className="inline-flex items-center gap-2 text-cyan-600 hover:text-cyan-700 mb-4">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Your Itinerary</h1>
            <p className="text-gray-600">Plan your perfect Singapore adventure</p>
          </div>

          {error && (
            <Card className="mb-6 border-red-200 bg-red-50">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="font-medium text-red-800 mb-1">Setup Required</h3>
                    <p className="text-red-700 text-sm">{error}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Form Card */}
          <Card className="shadow-lg border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-cyan-600" />
                Itinerary Details
              </CardTitle>
              <CardDescription>Fill in the basic information for your custom itinerary</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Title */}
                <div className="space-y-2">
                  <Label htmlFor="title">Itinerary Title *</Label>
                  <Input
                    id="title"
                    type="text"
                    placeholder="e.g., Weekend Singapore Adventure"
                    value={formData.title}
                    onChange={(e) => handleInputChange("title", e.target.value)}
                    required
                    className="w-full"
                  />
                </div>

                {/* Date Range */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="startDate" className="flex items-center gap-2">
                      <CalendarDays className="h-4 w-4" />
                      Start Date
                    </Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => handleInputChange("startDate", e.target.value)}
                      className="w-full"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="endDate" className="flex items-center gap-2">
                      <CalendarDays className="h-4 w-4" />
                      End Date
                    </Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => handleInputChange("endDate", e.target.value)}
                      min={formData.startDate}
                      className="w-full"
                    />
                  </div>
                </div>

                {/* Number of People */}
                <div className="space-y-2">
                  <Label htmlFor="pax" className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Number of People
                  </Label>
                  <Input
                    id="pax"
                    type="number"
                    min="1"
                    max="50"
                    placeholder="e.g., 2"
                    value={formData.pax}
                    onChange={(e) => handleInputChange("pax", e.target.value)}
                    className="w-full"
                  />
                </div>

                {/* Submit Button */}
                <div className="flex gap-4 pt-4">
                  <Button type="button" variant="outline" onClick={() => router.back()} className="flex-1">
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={submitting || !formData.title.trim()}
                    className="flex-1 bg-cyan-600 hover:bg-cyan-700"
                  >
                    {submitting ? "Creating..." : "Create Itinerary"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
