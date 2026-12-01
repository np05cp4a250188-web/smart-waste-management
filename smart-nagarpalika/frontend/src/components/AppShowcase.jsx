import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Camera, BellRing, ClipboardCheck, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import PhoneDemo from '@/components/PhoneDemo';

const points = [
  { icon: CalendarDays, title: 'Collection schedule', text: 'See the days and waste type for your ward and tole.' },
  { icon: Camera, title: 'Submit a complaint', text: 'Report a missed pickup with a photo and follow its status.' },
  { icon: BellRing, title: 'Pickup reminders', text: 'Get a reminder the day before the truck comes.' },
  { icon: ClipboardCheck, title: 'Made for the road', text: 'Drivers tick off each street block from their phone.' },
];

// Smart Nagarpalika is a responsive web app: it runs in the phone's browser, there is nothing to install.
export default function AppShowcase() {
  return (
    <section className="overflow-hidden border-t bg-gradient-to-br from-green-50 via-background to-green-50">
      <div className="container grid items-center gap-10 pt-16 lg:grid-cols-2">
        <div className="pb-4 lg:pb-16">
          <Badge variant="success" className="mb-3 gap-1.5"><Smartphone className="h-3 w-3" /> On your phone</Badge>
          <h2 className="text-3xl font-bold tracking-tight">Smart Nagarpalika in your pocket</h2>
          <p className="mt-3 max-w-lg text-muted-foreground">
            Open it in the browser on any phone. There is no app to install, and every page is built to work on a small screen.
          </p>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2">
            {points.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold">{title}</h3>
                  <p className="mt-0.5 text-sm text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <Button asChild size="lg" className="mt-8">
            <Link to="/register">Get started <ArrowRight /></Link>
          </Button>
        </div>

        <div className="relative mx-auto w-full max-w-sm self-end lg:max-w-md">
          <div className="absolute left-[8%] top-[12%] -z-0 aspect-square w-[78%] rounded-full bg-green-200/60 blur-2xl" />
          <PhoneDemo />
        </div>
      </div>
    </section>
  );
}
