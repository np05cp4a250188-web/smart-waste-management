import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, MapPinned, Route, MessageSquareWarning, CalendarDays, ClipboardCheck, UserCog, Globe, LogOut } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Logo from '@/components/Logo';
import { cn } from '@/lib/utils';

const NAV = {
  admin: [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/dashboard/users', label: 'Users', icon: Users },
    { to: '/dashboard/wards', label: 'Wards', icon: MapPinned },
    { to: '/dashboard/routes', label: 'Routes', icon: Route },
    { to: '/dashboard/tasks', label: 'Tasks', icon: ClipboardCheck },
    { to: '/dashboard/complaints', label: 'Complaints', icon: MessageSquareWarning },
    { to: '/dashboard/profile', label: 'Profile', icon: UserCog },
  ],
  driver: [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/dashboard/tasks', label: "Today's tasks", icon: ClipboardCheck },
    { to: '/dashboard/routes', label: 'My routes', icon: Route },
    { to: '/dashboard/profile', label: 'Profile', icon: UserCog },
  ],
  citizen: [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/dashboard/routes', label: 'Schedule', icon: CalendarDays },
    { to: '/dashboard/complaints', label: 'My complaints', icon: MessageSquareWarning },
    { to: '/dashboard/profile', label: 'Profile', icon: UserCog },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const items = NAV[user.role];

  const onLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen md:grid md:grid-cols-[240px_1fr]">
      <aside className="sticky top-0 hidden h-screen flex-col self-start border-r bg-muted/30 md:flex">
        <div className="flex h-16 items-center border-b px-4">
          <Logo to="/dashboard" />
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground',
                  isActive && 'bg-accent text-foreground'
                )
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t p-3">
          <div className="mb-2 px-2">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            <Badge variant="secondary" className="mt-2 capitalize">{user.role}</Badge>
          </div>
          <Button asChild variant="ghost" className="w-full justify-start">
            <Link to="/"><Globe /> View site</Link>
          </Button>
          <Button variant="ghost" className="w-full justify-start" onClick={onLogout}>
            <LogOut /> Sign out
          </Button>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-col">
        <header className="flex h-14 items-center justify-between border-b px-4 md:hidden">
          <Logo to="/dashboard" />
          <div className="flex items-center gap-1">
            <Button asChild variant="ghost" size="icon" aria-label="View site">
              <Link to="/"><Globe /></Link>
            </Button>
            <Button variant="ghost" size="icon" onClick={onLogout} aria-label="Sign out">
              <LogOut />
            </Button>
          </div>
        </header>
        <nav className="flex gap-1 overflow-x-auto border-b px-3 py-2 md:hidden">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex shrink-0 items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground',
                  isActive && 'bg-accent text-foreground'
                )
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <main className="flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
