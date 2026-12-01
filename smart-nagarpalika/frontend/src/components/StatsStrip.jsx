import { useEffect, useState } from 'react';
import { CalendarDays, Truck, Users, Leaf } from 'lucide-react';
import api from '@/lib/api';
import skyline from '@/assets/images/skyline.webp';

const items = [
  { key: 'wards', icon: CalendarDays, one: 'Ward Managed', many: 'Wards Managed' },
  { key: 'routes', icon: Truck, one: 'Collection Route', many: 'Collection Routes' },
  { key: 'citizens', icon: Users, one: 'Registered Citizen', many: 'Registered Citizens' },
];

// Live totals from GET /api/stats/public. Shows a placeholder while loading and a dash if the API is unreachable.
export default function StatsStrip() {
  const [stats, setStats] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    api
      .get('/stats/public')
      .then((r) => setStats(r.data))
      .catch(() => setFailed(true));
  }, []);

  return (
    <section aria-label="Smart Nagarpalika in numbers" className="border-y bg-green-50">
      <div className="container flex flex-wrap items-center gap-x-10 gap-y-5 py-5">
        <dl className="grid flex-1 grid-cols-2 gap-x-8 gap-y-5 md:grid-cols-4">
          {items.map(({ key, icon: Icon, one, many }) => (
            <div key={key} className="flex items-center gap-3">
              <Icon className="h-7 w-7 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <dd className="text-xl font-bold leading-tight">
                  {stats ? (
                    stats[key].toLocaleString()
                  ) : failed ? (
                    '—'
                  ) : (
                    <span className="inline-block h-5 w-10 animate-pulse rounded bg-primary/15 align-middle" />
                  )}
                </dd>
                <dt className="text-xs text-muted-foreground">{stats?.[key] === 1 ? one : many}</dt>
              </div>
            </div>
          ))}
          <div className="flex items-center gap-3">
            <Leaf className="h-7 w-7 shrink-0 text-primary" aria-hidden="true" />
            <div>
              <p className="text-xl font-bold leading-tight text-primary">Cleaner</p>
              <p className="text-xs text-muted-foreground">&amp; Healthier City</p>
            </div>
          </div>
        </dl>
        <img src={skyline} alt="" width={2000} height={446} loading="lazy" className="hidden w-64 select-none opacity-70 lg:block" />
      </div>
    </section>
  );
}
