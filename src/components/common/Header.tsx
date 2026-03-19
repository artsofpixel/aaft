'use client';

import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { toggleSidebar, toggleTheme } from '@/store/slices/uiSlice';
import { logout } from '@/store/slices/authSlice';
import { useRouter } from 'next/navigation';
import { FiMenu, FiSun, FiMoon, FiLogOut, FiBell } from 'react-icons/fi';

export default function Header() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const user = useAppSelector((s) => s.auth.user);
  const theme = useAppSelector((s) => s.ui.theme);
  const notifications = useAppSelector((s) => s.ui.notifications);

  const handleLogout = () => {
    dispatch(logout());
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-20 h-16 bg-surface/80 backdrop-blur-md border-b border-border flex items-center justify-between px-4 lg:px-6">
      <button
        onClick={() => dispatch(toggleSidebar())}
        className="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg hover:bg-surface-hover transition-colors text-muted"
        aria-label="Toggle menu"
      >
        <FiMenu className="w-5 h-5" />
      </button>

      <div className="flex-1" />

      <div className="flex items-center gap-2">
        {/* Theme toggle */}
        <button
          onClick={() => dispatch(toggleTheme())}
          className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-surface-hover transition-colors text-muted hover:text-foreground"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <FiSun className="w-4 h-4" /> : <FiMoon className="w-4 h-4" />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-surface-hover transition-colors text-muted hover:text-foreground">
            <FiBell className="w-4 h-4" />
          </button>
          {notifications.length > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-danger animate-pulse" />
          )}
        </div>

        {/* User */}
        {user && (
          <div className="flex items-center gap-3 ml-2 pl-3 border-l border-border">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium">{user.name}</p>
              <p className="text-xs text-muted capitalize">{user.role}</p>
            </div>
            <button
              onClick={handleLogout}
              className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-danger/10 text-muted hover:text-danger transition-colors"
              aria-label="Logout"
            >
              <FiLogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
