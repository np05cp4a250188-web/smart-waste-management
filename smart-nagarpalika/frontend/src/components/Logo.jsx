import { Link } from 'react-router-dom';
import logoMark from '@/assets/images/logo-mark.webp';
import logoFull from '@/assets/images/logo-full.webp';

// `full` shows the complete logo with wordmark and tagline (sign-in and register pages).
export default function Logo({ to = '/', full = false }) {
  if (full) {
    return (
      <Link to={to} aria-label="Smart Nagarpalika home">
        <img src={logoFull} alt="Smart Nagarpalika: Ward & Route-Wise Waste Management System" width={900} height={546} className="h-auto w-56" />
      </Link>
    );
  }
  return (
    <Link to={to} className="flex items-center gap-2 font-semibold tracking-tight">
      <img src={logoMark} alt="" width={360} height={320} className="h-9 w-auto" />
      <span className="whitespace-nowrap">
        Smart <span className="text-primary">Nagarpalika</span>
      </span>
    </Link>
  );
}
