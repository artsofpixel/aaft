'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { toggleSidebar } from '@/store/slices/uiSlice';
import {
  FiHome, FiUsers, FiBook, FiLink, FiBarChart2,
  FiPlay, FiGrid, FiChevronLeft,
} from 'react-icons/fi';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

const adminNav: NavItem[] = [
  { label: 'Dashboard', href: '/admin', icon: <FiHome /> },
  { label: 'Students', href: '/admin/students', icon: <FiUsers /> },
  { label: 'Courses', href: '/admin/courses', icon: <FiBook /> },
  { label: 'Assignments', href: '/admin/assignments', icon: <FiLink /> },
  { label: 'Reports', href: '/admin/reports', icon: <FiBarChart2 /> },
];

const studentNav: NavItem[] = [
  { label: 'Dashboard', href: '/student/dashboard', icon: <FiGrid /> },
  { label: 'My Courses', href: '/student/courses', icon: <FiBook /> },
];

export default function Sidebar({ role }: { role: 'admin' | 'student' }) {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const sidebarOpen = useAppSelector((s) => s.ui.sidebarOpen);
  const user = useAppSelector((s) => s.auth.user);
  const navItems = role === 'admin' ? adminNav : studentNav;

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => dispatch(toggleSidebar())}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-full z-40 bg-sidebar-bg border-r border-border flex flex-col transition-all duration-300 ${
          sidebarOpen ? 'w-64' : 'w-0 lg:w-16'
        } overflow-hidden`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 h-16 border-b border-border shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-sm shrink-0">
            L
          </div>
          {sidebarOpen && (
            <span className="text-lg font-bold bg-gradient-to-r from-primary-light to-accent bg-clip-text text-transparent whitespace-nowrap">
              MiniLMS
            </span>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/admin' && item.href !== '/student/dashboard' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-primary/15 text-primary-light shadow-sm'
                    : 'text-muted hover:text-foreground hover:bg-sidebar-hover'
                } ${!sidebarOpen ? 'justify-center' : ''}`}
              >
                <span className="text-lg shrink-0">{item.icon}</span>
                {sidebarOpen && <span className="whitespace-nowrap">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User info */}
        {sidebarOpen && user && (
          <div className="px-4 py-3 border-t border-border">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xs font-bold text-white shrink-0">
                {user.name[0]}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{user.name}</p>
                <p className="text-xs text-muted truncate">{user.role}</p>
              </div>
            </div>
          </div>
        )}

        {/* Collapse */}
        <button
          onClick={() => dispatch(toggleSidebar())}
          className="hidden lg:flex items-center justify-center h-10 border-t border-border text-muted hover:text-foreground transition-colors"
        >
          <FiChevronLeft className={`transition-transform ${!sidebarOpen ? 'rotate-180' : ''}`} />
        </button>
      </aside>
    </>
  );
}
