import { type NextRequest, NextResponse } from "next/server"

interface AIItineraryRequest {
  interests: string
  duration: string
  budget: string
  groupSize: string
  preferences: string
}

interface GeneratedItinerary {
  title: string
  description: string
  activities: string[]
  estimatedCost: string
  tips: string[]
}

export async function POST(request: NextRequest) {
  try {
    const body: AIItineraryRequest = await request.json()
    console.log("[v0] Received itinerary generation request:", body)

    const apiKey = process.env.GOOGLE_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_API_KEY

    if (!apiKey) {
      console.error("[v0] Google API key not found in environment variables")
      return NextResponse.json({ error: "API configuration error" }, { status: 500 })
    }

    console.log("[v0] Using API key (first 10 chars):", apiKey.substring(0, 10) + "...")

    const prompt = `Create a detailed Singapore travel itinerary based on these preferences:

Interests: ${body.interests}
Duration: ${body.duration}
Budget: ${body.budget}
Group size: ${body.groupSize || "Not specified"}
Additional preferences: ${body.preferences || "None"}

Please provide a response in this exact JSON format:
{
  "title": "A catchy title for the itinerary",
  "description": "A brief 2-3 sentence description",
  "activities": ["Activity 1 with location and brief description", "Activity 2...", "Activity 3..."],
  "estimatedCost": "Cost breakdown and total estimate",
  "tips": ["Practical tip 1", "Practical tip 2", "Practical tip 3"]
}

Focus on Singapore-specific attractions, local food, cultural experiences, and practical recommendations. Include specific locations, timing suggestions, and insider tips.`

    console.log("[v0] Making request to Google API...")
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
        }),
      },
    )

    console.log("[v0] Google API response status:", response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.error("[v0] Google API error:", response.status, response.statusText, errorText)
      throw new Error(`Google API error: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()
    console.log("[v0] Google API response:", data)

    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
      throw new Error("Invalid response from Google API")
    }

    const generatedText = data.candidates[0].content.parts[0].text
    console.log("[v0] Generated text:", generatedText)

    let parsedItinerary: GeneratedItinerary
    try {
      // Extract JSON from the response (in case it's wrapped in markdown)
      const jsonMatch = generatedText.match(/\{[\s\S]*\}/)
      const jsonString = jsonMatch ? jsonMatch[0] : generatedText
      parsedItinerary = JSON.parse(jsonString)
    } catch (parseError) {
      console.error("[v0] Error parsing AI response:", parseError)
      parsedItinerary = {
        title: "Custom Singapore Adventure",
        description:
          "A personalized itinerary based on your preferences, featuring the best of Singapore's attractions, food, and culture.",
        activities: [
          "Visit Marina Bay Sands and Gardens by the Bay for iconic Singapore views",
          "Explore Chinatown for authentic local food and cultural heritage",
          "Take a stroll through Little India for vibrant colors and spices",
          "Experience the Singapore Botanic Gardens, a UNESCO World Heritage site",
          "Enjoy hawker food at Maxwell Food Centre or Lau Pa Sat",
        ],
        estimatedCost: `Based on your ${body.budget} budget, expect to spend approximately $${body.budget === "budget" ? "30-50" : body.budget === "mid-range" ? "80-120" : "150-250"} per day including meals, attractions, and transport.`,
        tips: [
          "Use the EZ-Link card for convenient public transport",
          "Try local hawker centers for authentic and affordable meals",
          "Book popular attractions in advance to avoid queues",
          "Carry an umbrella - Singapore weather can be unpredictable",
        ],
      }
    }

    console.log("[v0] Parsed itinerary:", parsedItinerary)
    return NextResponse.json(parsedItinerary)
  } catch (error) {
    console.error("[v0] Error generating itinerary:", error)
    return NextResponse.json({ error: "Failed to generate itinerary. Please try again." }, { status: 500 })
  }
}
