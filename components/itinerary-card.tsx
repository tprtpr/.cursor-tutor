import { Card, CardContent } from "@/components/ui/card"
import { Clock } from "lucide-react"
import Image from "next/image"

interface ItineraryCardProps {
  id: string
  title: string
  description: string
  coverImageUrl: string
  createdAt: string
}

export function ItineraryCard({ title, description, coverImageUrl }: ItineraryCardProps) {
  return (
    <Card className="group overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-accent cursor-pointer">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={coverImageUrl || "/placeholder.svg"}
          alt={title}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <CardContent className="p-6">
        <div className="flex items-center gap-2 mb-3">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">3-4 days</span>
        </div>
        <h3 className="font-heading font-bold text-xl mb-3 text-card-foreground group-hover:text-primary transition-colors">
          {title}
        </h3>
        <p className="text-muted-foreground leading-relaxed">{description}</p>
      </CardContent>
    </Card>
  )
}
