import { Outlet } from 'react-router-dom';
import { BottomNav } from './BottomNav';
import { useAuth } from '../hooks/useAuth';
import { LogOut, Settings } from 'lucide-react';

export function Layout() {
  const { signOut, user } = useAuth();

  return (
    <div className="min-h-dvh flex flex-col bg-grid-pattern">
      {/* Top Bar */}
      <header className="safe-top sticky top-0 z-30 glass-light border-b border-border">
        <div className="flex items-center justify-between px-5 py-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg gradient-accent flex items-center justify-center">
              <span className="text-white font-black text-sm">M</span>
            </div>
            <h1 className="text-lg font-bold gradient-accent-text">MotoLog</h1>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={signOut}
              className="p-2 rounded-xl hover:bg-surface transition-colors text-text-muted hover:text-text-primary"
              title="Sign out"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>

      {/* Bottom Nav Spacer */}
      <div className="bottom-nav-spacer" />

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
}
