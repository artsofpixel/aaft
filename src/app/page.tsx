'use client';

import { redirect } from 'next/navigation';
import { useAppSelector } from '@/store/hooks';
import { useEffect, useState } from 'react';

export default function HomePage() {
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);
  const user = useAppSelector((s) => s.auth.user);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (mounted) {
      if (!isAuthenticated) {
        redirect('/login');
      } else if (user?.role === 'admin') {
        redirect('/admin');
      } else {
        redirect('/student/dashboard');
      }
    }
  }, [mounted, isAuthenticated, user]);

  return null;
}
