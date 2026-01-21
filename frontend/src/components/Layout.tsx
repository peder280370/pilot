import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { UserMenu } from '@/components/UserMenu';

const navItems = [
  { path: '/', label: 'Requests' },
  { path: '/requests/new', label: 'New Request' },
  { path: '/ports', label: 'Ports' },
  { path: '/ports/new', label: 'New Port' },
];

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation();

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-64 flex-col border-r bg-muted/30 p-4">
        <h1 className="mb-6 text-xl font-bold">Pilot Service</h1>
        <nav className="flex-1 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                'block rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent',
                location.pathname === item.path
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground'
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="border-t pt-4">
          <UserMenu />
        </div>
      </aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
