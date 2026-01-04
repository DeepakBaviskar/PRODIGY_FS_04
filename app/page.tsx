import { Button } from "@/components/ui/button"
import Link from "next/link"
import { MessageSquare, Users, Zap } from "lucide-react"

export default function HomePage() {
  return (
    <div className="flex min-h-svh flex-col">
      {/* Hero Section */}
      <section className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center bg-gradient-to-br from-background via-background to-muted">
        <div className="mx-auto max-w-3xl space-y-8">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
            <MessageSquare className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-balance text-5xl font-bold tracking-tight sm:text-6xl">Real-time Chat for Everyone</h1>
          <p className="text-balance text-lg text-muted-foreground leading-relaxed">
            Connect instantly with people around the world. Join public chat rooms or send private messages in
            real-time.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="text-base">
              <Link href="/auth/sign-up">Get Started</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="text-base bg-transparent">
              <Link href="/auth/login">Sign In</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-t bg-muted/50 px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-3xl font-bold mb-12">Key Features</h2>
          <div className="grid gap-8 md:grid-cols-3">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <MessageSquare className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Public Chat Rooms</h3>
              <p className="text-muted-foreground leading-relaxed">
                Join topic-based rooms and chat with the community in real-time
              </p>
            </div>
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Private Messaging</h3>
              <p className="text-muted-foreground leading-relaxed">
                Send direct messages to any user privately and securely
              </p>
            </div>
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Online Presence</h3>
              <p className="text-muted-foreground leading-relaxed">
                See who's online and available to chat in real-time
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
