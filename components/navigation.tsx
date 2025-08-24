"use client"

import { Search, Menu, Plus, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AuthButton } from "@/components/auth-button"
import Link from "next/link"
import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import type { User } from "@supabase/supabase-js"

export function Navigation() {
  const [user, setUser] = useState<User | null>(null)
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      setUser(user)
    }
    getUser()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [supabase.auth])

  return (
    <nav className="sticky top-0 z-50 bg-sidebar border-b border-sidebar-border">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link
              href="/"
              className="font-heading font-bold text-xl text-sidebar-foreground hover:text-sidebar-accent transition-colors"
            >
              SG Explorer
            </Link>
            <div className="hidden md:flex items-center gap-6">
              <Link href="/" className="text-sidebar-foreground hover:text-sidebar-accent transition-colors">
                Home
              </Link>
              <Link
                href="/#itineraries"
                className="text-sidebar-foreground hover:text-sidebar-accent transition-colors"
              >
                Curated Itineraries
              </Link>
              {user && (
                <>
                  <Link
                    href="/my-itineraries"
                    className="text-sidebar-foreground hover:text-sidebar-accent transition-colors"
                  >
                    My Itineraries
                  </Link>
                  <Link
                    href="/ask-ai"
                    className="text-sidebar-foreground hover:text-sidebar-accent transition-colors flex items-center gap-1"
                  >
                    <Sparkles className="h-4 w-4" />
                    Ask AI
                  </Link>
                </>
              )}
              <a href="#" className="text-sidebar-foreground hover:text-sidebar-accent transition-colors">
                About
              </a>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center relative">
              <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search itineraries..."
                className="pl-10 w-64 bg-background/10 border-sidebar-border text-sidebar-foreground placeholder:text-sidebar-foreground/60"
              />
            </div>
            {user && (
              <Button asChild size="sm" className="hidden md:flex bg-cyan-600 hover:bg-cyan-700 text-white">
                <Link href="/create-itinerary" className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Create
                </Link>
              </Button>
            )}
            <AuthButton />
            <Button variant="ghost" size="icon" className="md:hidden text-sidebar-foreground">
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </nav>
  )
}
