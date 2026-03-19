'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loginUser, logout, clearAuthError } from '@/store/slices/authSlice';
import { addNotification } from '@/store/slices/uiSlice';
import type { LoginPayload } from '@/types';

/**
 * Custom hook that wraps auth-related logic.
 * Keeps login/logout/redirect logic out of components.
 */
export function useAuth() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const user = useAppSelector((s) => s.auth.user);
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);
  const loading = useAppSelector((s) => s.auth.loading);
  const error = useAppSelector((s) => s.auth.error);

  const handleLogin = useCallback(
    async (payload: LoginPayload) => {
      dispatch(clearAuthError());
      console.log('[useAuth] attempting login for', payload.email);
      const result = await dispatch(loginUser(payload));
      if (loginUser.fulfilled.match(result)) {
        console.log('[useAuth] login success, role:', result.payload.user.role);
        dispatch(
          addNotification({ message: `Welcome back, ${result.payload.user.name}!`, type: 'success' })
        );
        if (result.payload.user.role === 'admin') {
          router.push('/admin');
        } else {
          router.push('/student/dashboard');
        }
        return true;
      }
      console.warn('[useAuth] login failed');
      return false;
    },
    [dispatch, router]
  );

  const handleLogout = useCallback(() => {
    console.log('[useAuth] logging out');
    dispatch(logout());
    router.push('/login');
  }, [dispatch, router]);

  return { user, isAuthenticated, loading, error, handleLogin, handleLogout };
}
