import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Fuel, Wrench, Receipt } from 'lucide-react';

const tabs = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/fuel', icon: Fuel, label: 'Fuel' },
  { to: '/service', icon: Wrench, label: 'Service' },
  { to: '/expenses', icon: Receipt, label: 'Expenses' },
];

export function BottomNav() {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 glass border-t border-border safe-bottom">
      <div className="flex items-center justify-around px-2 pt-2 pb-1 max-w-lg mx-auto">
        {tabs.map(({ to, icon: Icon, label }) => {
          const isActive = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);

          return (
            <NavLink
              key={to}
              to={to}
              className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-200 min-w-[64px]"
            >
              <div
                className={`p-1.5 rounded-xl transition-all duration-300 ${
                  isActive
                    ? 'gradient-accent shadow-lg shadow-accent/25'
                    : 'text-text-muted'
                }`}
              >
                <Icon size={20} className={isActive ? 'text-white' : ''} />
              </div>
              <span
                className={`text-[10px] font-medium transition-colors duration-200 ${
                  isActive ? 'text-accent' : 'text-text-muted'
                }`}
              >
                {label}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
