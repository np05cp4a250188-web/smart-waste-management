import { useEffect, useRef, useState } from 'react';
import { Signal, Wifi, BatteryFull } from 'lucide-react';
import { cn } from '@/lib/utils';
import showcase from '@/assets/images/app-showcase.webp';
import landing from '@/assets/images/screens/landing.webp';
import login from '@/assets/images/screens/login.webp';
import loginFilled from '@/assets/images/screens/login-filled.webp';
import overview from '@/assets/images/screens/overview.webp';
import schedule from '@/assets/images/screens/schedule.webp';
import complaints from '@/assets/images/screens/complaints.webp';
import tasks from '@/assets/images/screens/tasks.webp';

// Real screens captured from the app at phone width, played in order like someone using it.
// `ms` is how long a screen stays; screens taller than the display scroll during that time.
const screens = [
  { src: landing, ms: 6500 },
  { src: login, ms: 1300 },
  { src: loginFilled, ms: 1500 },
  { src: overview, ms: 3800 },
  { src: schedule, ms: 2600 },
  { src: complaints, ms: 2600 },
  { src: tasks, ms: 3000 },
];

// The photo is 900 x 955. The flat 300 x 682 screen below is mapped onto the phone's display in that photo
// with a perspective transform fitted to the four corners of the display.
const PHOTO_W = 900;
const PHOTO_H = 955;
const SCREEN_W = 300;
const SCREEN_H = 682;
const STATUS_H = 26;
const TO_DISPLAY =
  'matrix3d(1.22244, -0.182888, 0, 3.26291e-05, 0.226649, 1.18597, 0, -4.17995e-05, 0, 0, 1, 0, 40.225, 64.5874, 0, 1)';
const FADE = { maskImage: 'linear-gradient(to right, black 80%, transparent 99%)', WebkitMaskImage: 'linear-gradient(to right, black 80%, transparent 99%)' };

export default function PhoneDemo() {
  const box = useRef(null);
  const [scale, setScale] = useState(0);
  const [index, setIndex] = useState(0);
  const [still] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // Keep the overlay the same size as the responsive photo
  useEffect(() => {
    const el = box.current;
    const fit = () => setScale(el.clientWidth / PHOTO_W);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (still) return undefined;
    const t = setTimeout(() => setIndex((i) => (i + 1) % screens.length), screens[index].ms);
    return () => clearTimeout(t);
  }, [index, still]);

  const shown = still ? 3 : index; // reduced motion: a still dashboard

  return (
    <div ref={box} className="relative w-full" style={{ aspectRatio: `${PHOTO_W} / ${PHOTO_H}` }}>
      <img
        src={showcase}
        alt="A hand holding a phone that is running Smart Nagarpalika"
        width={PHOTO_W}
        height={PHOTO_H}
        loading="lazy"
        className="absolute inset-0 block h-full w-full"
        style={FADE}
      />
      {scale > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 origin-top-left"
          style={{ width: PHOTO_W, height: PHOTO_H, transform: `scale(${scale})` }}
        >
          <div
            className="absolute left-0 top-0 origin-top-left overflow-hidden rounded-[44px] bg-white"
            style={{ width: SCREEN_W, height: SCREEN_H, transform: TO_DISPLAY }}
          >
            <div className="relative z-10 flex items-center justify-between bg-white px-6 text-[11px] font-semibold" style={{ height: STATUS_H }}>
              <span>9:41</span>
              <span className="absolute left-1/2 top-1.5 h-[18px] w-20 -translate-x-1/2 rounded-full bg-black" />
              <span className="flex items-center gap-1">
                <Signal className="h-3 w-3" />
                <Wifi className="h-3 w-3" />
                <BatteryFull className="h-3.5 w-3.5" />
              </span>
            </div>
            <div className="relative overflow-hidden" style={{ height: SCREEN_H - STATUS_H }}>
              {screens.map(({ src, ms }, i) => (
                <img
                  key={src}
                  src={src}
                  alt=""
                  loading="lazy"
                  className={cn('screen-frame absolute left-0 top-0 w-full transition-opacity duration-500', shown === i ? 'opacity-100' : 'opacity-0')}
                  style={
                    shown === i && !still
                      ? { animation: `screen-scroll ${ms}ms ease-in-out both`, '--view': `${SCREEN_H - STATUS_H}px` }
                      : undefined
                  }
                />
              ))}
            </div>
            <span className="absolute bottom-1.5 left-1/2 h-1 w-24 -translate-x-1/2 rounded-full bg-black/80" />
          </div>
        </div>
      )}
    </div>
  );
}
