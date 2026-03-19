'use client';

import { useAppSelector } from '@/store/hooks';
import NotificationToast from './NotificationToast';

export default function ThemeWrapper({ children }: { children: React.ReactNode }) {
  const theme = useAppSelector((s) => s.ui.theme);

  return (
    <div data-theme={theme} className="min-h-screen bg-background text-foreground">
      {children}
      <NotificationToast />
    </div>
  );
}
