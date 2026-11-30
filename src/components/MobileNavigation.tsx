import { NavLink } from 'react-router-dom';
import { House, ListChecks, StickyNote, CalendarRange, Orbit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const destinations = [
  { to: '/', label: 'Início', icon: House },
  { to: '/activities', label: 'Atividades', icon: ListChecks },
  { to: '/notes', label: 'Notas', icon: StickyNote },
  { to: '/timeline', label: 'Timeline', icon: CalendarRange },
  { to: '/orbit', label: 'Órbita', icon: Orbit },
];

export function MobileNavigation() {
  return (
    <nav aria-label="Navegação principal" className="mobile-navigation fixed inset-x-0 bottom-0 z-40 border-t border-primary/20 bg-card/95 backdrop-blur-xl md:hidden">
      <div className="mx-auto grid h-16 max-w-md grid-cols-5 items-center px-2">
        {destinations.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'}>
            {({ isActive }) => (
              <Button asChild variant="ghost" className={cn('h-14 w-full flex-col gap-1 rounded-md px-0 text-[10px] font-body hover:bg-primary/10 hover:text-primary [&_svg]:size-5', isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground')}>
                <span><Icon aria-hidden="true" /><span>{label}</span></span>
              </Button>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}