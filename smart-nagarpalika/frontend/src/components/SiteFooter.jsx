import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Youtube } from 'lucide-react';
import skyline from '@/assets/images/skyline.webp';
import ecoTruck from '@/assets/images/eco-truck.webp';
import logoMark from '@/assets/images/logo-mark.webp';

const quickLinks = [
  { label: 'Home', href: '/' },
  { label: 'Features', href: '/#features' },
  { label: 'How it works', href: '/#how' },
  { label: "Who it's for", href: '/#who' },
];

const support = [
  { label: 'Sign in', to: '/login' },
  { label: 'Create account', to: '/register' },
  { label: 'Check my schedule', to: '/dashboard/routes' },
  { label: 'Report a problem', to: '/dashboard/complaints' },
];

// Replace "#" with the municipality's real pages when they exist.
const social = [
  { label: 'Facebook', icon: Facebook, href: '#' },
  { label: 'Instagram', icon: Instagram, href: '#' },
  { label: 'X (Twitter)', icon: Twitter, href: '#' },
  { label: 'YouTube', icon: Youtube, href: '#' },
];

const linkClass = 'text-sm text-muted-foreground transition-colors hover:text-foreground';

// Landing page footer: site links, then the copyright line beside a small skyline with the truck driving past.
export default function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="bg-muted/30">
        <div className="container grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Link to="/" className="flex items-center gap-3">
              <img src={logoMark} alt="" width={360} height={320} className="h-12 w-auto" />
              <span className="text-lg font-semibold leading-tight tracking-tight">
                Smart <span className="text-primary">Nagarpalika</span>
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">Ward &amp; Route-Wise Waste Management System</p>
          </div>

          <nav aria-label="Quick links">
            <h3 className="text-sm font-semibold">Quick Links</h3>
            <ul className="mt-3 space-y-2">
              {quickLinks.map((l) => (
                <li key={l.label}><a href={l.href} className={linkClass}>{l.label}</a></li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Support">
            <h3 className="text-sm font-semibold">Support</h3>
            <ul className="mt-3 space-y-2">
              {support.map((l) => (
                <li key={l.label}><Link to={l.to} className={linkClass}>{l.label}</Link></li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="text-sm font-semibold">Follow Us</h3>
            <div className="mt-3 flex gap-2">
              {social.map(({ label, icon: Icon, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border bg-background text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
            <p className="mt-4 text-sm text-muted-foreground">Second Year Project · Itahari International College</p>
          </div>
        </div>

        <div className="border-t">
          <div className="container flex flex-wrap items-end justify-between gap-x-6 gap-y-3 py-4">
            <p className="pb-1 text-xs text-muted-foreground">© 2026 Smart Nagarpalika. All rights reserved.</p>
            {/* Small town skyline with the collection truck driving past */}
            <div className="relative w-56 overflow-hidden sm:w-64" aria-hidden="true">
              <img src={skyline} alt="" width={2000} height={446} loading="lazy" className="block w-full select-none opacity-70" />
              <div className="truck-drive absolute bottom-0 w-10">
                <img src={ecoTruck} alt="" width={320} height={131} loading="lazy" className="block w-full select-none" />
              </div>
            </div>
          </div>
        </div>
      </div>

    </footer>
  );
}
