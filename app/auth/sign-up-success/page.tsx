import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { CheckCircle } from "lucide-react"

export default function SignUpSuccessPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-emerald-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <Card className="shadow-xl border-0 text-center">
          <CardHeader className="pb-6">
            <div className="mx-auto w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="w-8 h-8 text-emerald-600" />
            </div>
            <CardTitle className="text-2xl font-heading text-gray-900">Welcome to Singapore Itineraries!</CardTitle>
            <CardDescription className="text-base">Check your email to confirm your account</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-600">
              We've sent you a confirmation email. Please check your inbox and click the verification link to activate
              your account.
            </p>
            <div className="pt-4">
              <Button asChild className="w-full bg-cyan-600 hover:bg-cyan-700">
                <Link href="/auth/login">Continue to Sign In</Link>
              </Button>
            </div>
            <div className="pt-2">
              <Link href="/" className="text-sm text-gray-500 hover:text-gray-700 underline underline-offset-4">
                ← Back to home
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
