import { useEffect, useState } from 'react';
import { Leaf } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import processCenter from '@/assets/images/process-center.webp';
import waste from '@/assets/images/process/waste.webp';
import disposal from '@/assets/images/process/disposal.webp';
import truck from '@/assets/images/process/truck.webp';
import collection from '@/assets/images/process/collection.webp';
import segregation from '@/assets/images/process/segregation.webp';
import monitor from '@/assets/images/process/monitor.webp';
import reports from '@/assets/images/process/reports.webp';
import notify from '@/assets/images/process/notify.webp';
import clean from '@/assets/images/process/clean.webp';

const steps = [
  { img: waste, title: 'Generate Waste', text: 'Households and businesses produce waste daily.' },
  { img: disposal, title: 'Proper Disposal', text: 'Citizens put out the right waste type on its collection day.' },
  { img: truck, title: 'Collection Vehicle', text: 'Municipal trucks are assigned to each ward route.' },
  { img: collection, title: 'Waste Collection', text: 'Drivers follow their route and tick off each street block.' },
  { img: segregation, title: 'Segregation & Processing', text: 'Organic and dry waste are collected separately for processing.' },
  { img: monitor, title: 'Management & Monitoring', text: 'The ward office tracks routes, tasks and complaints.' },
  { img: reports, title: 'Reports & Dashboard', text: 'Completion and complaint figures guide better planning.' },
  { img: notify, title: 'Track & Notify', text: 'Citizens view schedules, get reminders and report problems.' },
  { img: clean, title: 'Cleaner City', text: 'Reliable collection leads to a cleaner, healthier Nagarpalika.' },
];

const STEP_MS = 2500;

// The collection cycle as an orbit: step icons circle the bin while the steps highlight one after another.
export default function HowItWorks() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setInterval(() => setActive((i) => (i + 1) % steps.length), STEP_MS);
    return () => clearInterval(t);
  }, [paused]);

  return (
    <section id="how" className="container py-16">
      <div className="mx-auto max-w-2xl text-center">
        <Badge variant="success" className="mb-3 gap-1.5"><Leaf className="h-3 w-3" /> Simple Process</Badge>
        <h2 className="text-3xl font-bold tracking-tight">How it works</h2>
        <p className="mt-2 text-muted-foreground">From the household bin to a cleaner city, one connected cycle</p>
      </div>

      <div
        className="mt-12 grid items-center gap-12 lg:grid-cols-2"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className={cn('orbit relative mx-auto aspect-square w-full max-w-[19rem] sm:max-w-[30rem]', paused && 'orbit-paused')}>
          <div className="absolute inset-[8%] rounded-full border-2 border-dashed border-primary/30" />
          <div className="absolute inset-[23%] overflow-hidden rounded-full border-4 border-background bg-green-50 shadow-lg ring-1 ring-primary/20">
            <img src={processCenter} alt="A green recycling bin in front of the town" width={640} height={640} loading="lazy" className="h-full w-full object-cover" />
          </div>

          {steps.map(({ img, title }, i) => (
            // One animation moves the node round the ring and keeps it upright (see .orbit-node in index.css)
            <div key={title} className="orbit-node absolute left-1/2 top-1/2" style={{ '--angle': `${(i / steps.length) * 360}deg` }}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Step ${i + 1}: ${title}`}
                aria-pressed={active === i}
                className={cn(
                  'relative block h-12 w-12 rounded-full border-2 bg-white shadow-sm transition-all duration-300 sm:h-[4.5rem] sm:w-[4.5rem]',
                  active === i ? 'scale-125 border-primary shadow-lg ring-4 ring-primary/20' : 'border-primary/25 hover:border-primary'
                )}
              >
                <img src={img} alt="" width={200} height={200} loading="lazy" className="h-full w-full rounded-full object-cover p-1.5" />
                <span
                  className={cn(
                    'absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ring-2 ring-background',
                    active === i ? 'bg-foreground text-background' : 'bg-primary text-primary-foreground'
                  )}
                >
                  {i + 1}
                </span>
              </button>
            </div>
          ))}
        </div>

        <ol className="grid gap-2 sm:grid-cols-2">
          {steps.map(({ img, title, text }, i) => (
            <li key={title} className={i === steps.length - 1 ? 'sm:col-span-2' : undefined}>
              <button
                type="button"
                onClick={() => setActive(i)}
                className={cn(
                  'flex h-full w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors duration-300',
                  active === i ? 'border-primary/40 bg-green-50' : 'border-transparent hover:bg-muted/50'
                )}
              >
                <span
                  className={cn(
                    'h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 bg-white transition-colors duration-300',
                    active === i ? 'border-primary' : 'border-primary/20'
                  )}
                >
                  <img src={img} alt="" width={200} height={200} loading="lazy" className="h-full w-full object-cover p-1" />
                </span>
                <span>
                  <span className="block text-sm font-semibold">
                    <span className="mr-1.5 text-xs font-bold text-primary">{String(i + 1).padStart(2, '0')}</span>
                    {title}
                  </span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">{text}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
