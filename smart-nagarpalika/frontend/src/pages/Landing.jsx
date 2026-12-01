import { Link } from 'react-router-dom';
import {
  ArrowRight, CalendarDays, Camera, Leaf, Bell, BarChart3,
  Building2, Truck, Home,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Logo from '@/components/Logo';
import SiteFooter from '@/components/SiteFooter';
import StatsStrip from '@/components/StatsStrip';
import HowItWorks from '@/components/HowItWorks';
import AppShowcase from '@/components/AppShowcase';
import heroTruck from '@/assets/images/hero-truck.webp';
import { useAuth } from '@/context/AuthContext';

const features = [
  { icon: CalendarDays, title: 'Ward-wise Schedule', text: 'View the collection schedule for your ward and street.', card: 'bg-green-50 border-green-100', tile: 'bg-green-600' },
  { icon: Camera, title: 'Submit Complaints', text: 'Report a missed collection with a photo and follow its status.', card: 'bg-blue-50 border-blue-100', tile: 'bg-blue-600' },
  { icon: Truck, title: 'Route Management', text: 'Manage routes, drivers and vehicles, and track block-by-block progress.', card: 'bg-amber-50 border-amber-100', tile: 'bg-amber-500' },
  { icon: Bell, title: 'Pickup Notifications', text: 'Reminders before collection day and updates on your complaints.', card: 'bg-red-50 border-red-100', tile: 'bg-red-500' },
  { icon: BarChart3, title: 'Reports & Dashboard', text: 'See complaints and collection progress for every ward.', card: 'bg-violet-50 border-violet-100', tile: 'bg-violet-600' },
];

const roles = [
  { icon: Building2, title: 'Ward administrators', text: 'Manage wards, routes, users and complaints from the dashboard.' },
  { icon: Truck, title: 'Collection drivers', text: 'See the routes assigned to you, with streets, days and start time.' },
  { icon: Home, title: 'Residents', text: 'Look up your schedule and report uncollected waste with a photo.' },
];

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <Logo />
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#how" className="hover:text-foreground">How it works</a>
            <a href="#who" className="hover:text-foreground">Who it's for</a>
          </nav>
          <div className="flex items-center gap-2">
            {user ? (
              <Button asChild size="sm"><Link to="/dashboard">Open dashboard</Link></Button>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm"><Link to="/login">Sign in</Link></Button>
                <Button asChild size="sm"><Link to="/register">Get started</Link></Button>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="container grid items-center gap-12 py-16 md:grid-cols-2 md:py-24">
        <div>
          <Badge variant="outline" className="mb-4">Municipal waste management</Badge>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Know when the waste truck is coming.
          </h1>
          <p className="mt-4 max-w-lg text-lg text-muted-foreground">
            Smart Nagarpalika puts ward and street-level collection schedules, driver routes and
            citizen complaints on one shared platform, replacing horns, paper registers and phone calls.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link to="/register">Check my ward schedule <ArrowRight /></Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/login">Sign in</Link></Button>
          </div>
        </div>

        <div className="relative">
          <div className="absolute inset-x-6 bottom-2 top-10 -z-10 rounded-[2rem] bg-green-100/70" />
          <img
            src={heroTruck}
            alt="Green and white waste collection truck with a recycling symbol"
            width={1200}
            height={596}
            className="w-full drop-shadow-xl"
          />
          <div className="absolute -bottom-4 left-4 rounded-lg border bg-background px-4 py-3 text-sm shadow-md sm:left-8">
            <p className="font-medium">Ward 1 · Bazaar</p>
            <div className="mt-1 flex items-center gap-2 text-muted-foreground">
              Sun, Wed · 07:00 <Badge variant="success">Organic</Badge>
            </div>
          </div>
        </div>
      </section>

      <StatsStrip />

      <section id="features" className="border-b py-16">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="success" className="mb-3 gap-1.5"><Leaf className="h-3 w-3" /> Core Features</Badge>
            <h2 className="text-3xl font-bold tracking-tight">Key Features</h2>
            <p className="mt-2 text-muted-foreground">Everything you need for a smarter waste management system</p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {features.map(({ icon: Icon, title, text, card, tile }) => (
              <div key={title} className={`rounded-xl border p-6 text-center transition-shadow hover:shadow-md ${card}`}>
                <span className={`mx-auto flex h-12 w-12 items-center justify-center rounded-xl text-white ${tile}`}>
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <HowItWorks />

      <section id="who" className="border-t bg-muted/30 py-16">
        <div className="container">
          <h2 className="text-2xl font-semibold tracking-tight">Built for three groups</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {roles.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-lg border bg-background p-6">
                <Icon className="mb-3 h-5 w-5 text-primary" />
                <h3 className="font-medium">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <AppShowcase />

      <section className="container py-16">
        <div className="flex flex-col items-start justify-between gap-4 rounded-xl border p-8 md:flex-row md:items-center">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Ready to look up your schedule?</h2>
            <p className="mt-1 text-sm text-muted-foreground">Create a resident account in under a minute.</p>
          </div>
          <Button asChild size="lg"><Link to="/register">Create account</Link></Button>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
