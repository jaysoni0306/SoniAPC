import { Link } from "react-router-dom";
import { ArrowRight, Globe2, MapPinned, Star, Users } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

const featuredTours = [
  {
    id: "aurora",
    title: "Nordic Aurora Quest",
    description: "Chase the northern lights across Iceland's volcanic landscapes.",
    destination: "Iceland",
    duration: "7 nights",
    price: "$2,950",
    badge: "Limited spots"
  },
  {
    id: "santorini",
    title: "Santorini Sunset Escape",
    description: "Sail the Aegean and dine cliffside with unforgettable vistas.",
    destination: "Greece",
    duration: "5 nights",
    price: "$1,880",
    badge: "Most loved"
  },
  {
    id: "safari",
    title: "Serengeti Sky Safari",
    description: "Witness the great migration from luxury tented camps.",
    destination: "Tanzania",
    duration: "8 nights",
    price: "$3,720",
    badge: "Signature"
  }
];

const testimonials = [
  {
    name: "Amelia",
    role: "Photographer",
    quote: "Journeo curated the most breathtaking experiences. I never felt more cared for on a trip.",
    avatar: "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=facearea&w=160&h=160&q=80"
  },
  {
    name: "Rahul",
    role: "Product Designer",
    quote: "The itineraries were perfectly balanced. Smooth planning, stunning stays, effortless memories.",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=facearea&w=160&h=160&q=80"
  },
  {
    name: "Sofia",
    role: "Founder, Sol Studios",
    quote: "Journeo's concierge nailed every detail—from sunrise hikes to private wine tastings.",
    avatar: "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=facearea&w=160&h=160&q=80"
  }
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#f0f9ff,_#f8fafc_55%)] text-slate-900">
      <header className="relative isolate overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=80"
            alt="Snowy mountains and traveler"
            className="h-full w-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900/70 via-slate-900/40 to-transparent" />
        </div>
        <nav className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-8">
          <Link to="/" className="flex items-center gap-2 text-lg font-semibold text-white">
            <Globe2 className="h-6 w-6" />
            Journeo
          </Link>
          <div className="hidden items-center gap-6 text-sm font-medium text-slate-200 md:flex">
            <a className="transition hover:text-white" href="#explore">Destinations</a>
            <a className="transition hover:text-white" href="#experiences">Experiences</a>
            <a className="transition hover:text-white" href="#reviews">Travelers</a>
            <Button asChild variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white hover:text-slate-900">
              <Link to="/auth">Sign in</Link>
            </Button>
          </div>
        </nav>

        <div className="relative z-10 mx-auto flex max-w-4xl flex-col gap-10 px-6 pb-20 pt-16 text-white md:pt-24">
          <div className="flex flex-col gap-6 text-center">
            <Badge className="mx-auto bg-white/15 text-white backdrop-blur">Design your dream escape</Badge>
            <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-6xl">
              Journey beautifully with curated adventures tailored to your vibe
            </h1>
            <p className="text-lg text-slate-100 md:text-xl">
              Journeo blends data-driven recommendations with human travel artistry so every itinerary feels like it was made
              just for you.
            </p>
          </div>

          <div className="mx-auto w-full max-w-3xl rounded-xl border border-white/20 bg-white/10 p-6 backdrop-blur">
            <div className="grid gap-4 md:grid-cols-4">
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-slate-100">Where to?</label>
                <Input placeholder="e.g. Kyoto, Japan" className="border-white/30 bg-white/80 text-slate-900 placeholder:text-slate-500" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-100">From</label>
                <Input type="date" className="border-white/30 bg-white/80 text-slate-900 placeholder:text-slate-500" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-100">To</label>
                <Input type="date" className="border-white/30 bg-white/80 text-slate-900 placeholder:text-slate-500" />
              </div>
            </div>
            <Button asChild className="mt-6 w-full bg-primary text-primary-foreground hover:shadow-lg md:w-auto">
              <Link to="/tours">
                Find inspiration
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-24 px-6 py-24">
        <section id="explore" className="space-y-4 text-center">
          <Badge variant="secondary" className="mx-auto">Featured journeys</Badge>
          <h2 className="text-3xl font-semibold md:text-4xl">Handpicked packages travelers adore</h2>
          <p className="mx-auto max-w-2xl text-base text-muted-foreground">
            Explore immersive itineraries designed by Journeo curators. Every package is crafted with premium stays, local
            storytellers, and unforgettable moments.
          </p>
          <div className="grid gap-8 pt-8 md:grid-cols-3">
            {featuredTours.map((tour) => (
              <Card key={tour.id} className="relative overflow-hidden">
                <Badge variant="secondary" className="absolute right-6 top-6 bg-white/90 text-slate-900 shadow">
                  {tour.badge}
                </Badge>
                <CardHeader>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPinned className="h-4 w-4" />
                    {tour.destination} • {tour.duration}
                  </div>
                  <CardTitle>{tour.title}</CardTitle>
                  <CardDescription>{tour.description}</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 font-semibold">
                    <Star className="h-4 w-4 text-amber-500" />
                    4.9 rating
                  </div>
                  <span className="text-lg font-semibold">{tour.price}</span>
                </CardContent>
                <CardFooter className="justify-between">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Users className="h-4 w-4" />
                    Small group • Concierge host
                  </div>
                  <Button asChild variant="ghost" className="gap-2 text-primary">
                    <Link to="/tours">
                      View details
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>

        <section id="experiences" className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-sky-100 to-indigo-100 p-10">
          <div className="absolute inset-y-0 right-0 hidden w-1/2 bg-[url('https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80')] bg-cover bg-center opacity-40 md:block" />
          <div className="relative max-w-xl space-y-4">
            <Badge>Why Journeo</Badge>
            <h3 className="text-3xl font-semibold">Premium planning, soulful adventures</h3>
            <p className="text-base text-slate-600">
              Our experts blend data insights from millions of journeys with human storytelling to craft travel that feels
              effortless yet deeply personal.
            </p>
            <div className="grid gap-4 md:grid-cols-2">
              <Card className="border-none bg-white/80 shadow-sm">
                <CardHeader className="space-y-2">
                  <CardTitle className="text-xl">Curator concierge</CardTitle>
                  <CardDescription>
                    Dedicated specialists who refine every detail—from boutique stays to exclusive local hosts.
                  </CardDescription>
                </CardHeader>
              </Card>
              <Card className="border-none bg-white/80 shadow-sm">
                <CardHeader className="space-y-2">
                  <CardTitle className="text-xl">Adaptive itineraries</CardTitle>
                  <CardDescription>
                    Intelligent itineraries that flex with your energy, weather shifts, and spontaneous discoveries.
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>
            <Button size="lg" className="gap-2" asChild>
              <Link to="/tours">
                Meet your travel designer
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>

        <section id="reviews" className="space-y-4 text-center">
          <Badge variant="secondary" className="mx-auto">Loved by explorers worldwide</Badge>
          <h3 className="text-3xl font-semibold md:text-4xl">Hear from our traveler collective</h3>
          <p className="mx-auto max-w-2xl text-base text-muted-foreground">
            Thousands of discerning travelers trust Journeo to design their milestone journeys, elopements, wellness retreats,
            and once-in-a-lifetime adventures.
          </p>
          <div className="grid gap-6 pt-8 md:grid-cols-3">
            {testimonials.map((testimonial) => (
              <Card key={testimonial.name} className="border border-slate-200 bg-white/90 shadow-lg">
                <CardHeader className="items-center space-y-4">
                  <Avatar className="h-14 w-14">
                    <AvatarImage src={testimonial.avatar} alt={testimonial.name} />
                    <AvatarFallback>{testimonial.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="text-lg font-semibold">{testimonial.name}</div>
                  <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed text-slate-600">“{testimonial.quote}”</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <footer className="bg-slate-900 text-slate-200">
        <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-12 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-lg font-semibold">
              <Globe2 className="h-5 w-5" /> Journeo
            </div>
            <p className="text-sm text-slate-300">
              Crafted by travelers, perfected by technologists. Journeo is your partner for curated journeys powered by intelligent
              microservices.
            </p>
          </div>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-8">
            <div className="flex gap-6 text-sm text-slate-300">
              <a className="hover:text-white" href="#explore">
                Tours
              </a>
              <a className="hover:text-white" href="#experiences">
                Stories
              </a>
              <a className="hover:text-white" href="#reviews">
                Community
              </a>
            </div>
            <Separator orientation="vertical" className="hidden h-8 md:block" />
            <span className="text-xs text-slate-400">© {new Date().getFullYear()} Journeo. All rights reserved.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
