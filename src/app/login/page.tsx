'use client';

import { useState, useMemo, useCallback, memo } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loginUser, clearAuthError } from '@/store/slices/authSlice';
import { addNotification } from '@/store/slices/uiSlice';
import { FiMail, FiLock, FiArrowRight, FiEye, FiEyeOff } from 'react-icons/fi';

const presets = [
  { label: 'Admin', email: 'admin@lms.io', password: 'admin123' },
  { label: 'Student (Aarav)', email: 'aarav@lms.io', password: 'student123' },
  { label: 'Student (Priya)', email: 'priya@lms.io', password: 'student123' },
];

// memoized preset buttons to avoid re-renders
const PresetButton = memo(function PresetButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="px-3 py-1.5 text-xs font-medium rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 text-muted hover:text-primary transition-all"
    >
      {label}
    </button>
  );
});

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { loading, error } = useAppSelector((s) => s.auth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(clearAuthError());
    console.log('[LoginPage] submitting login for:', email);
    const result = await dispatch(loginUser({ email, password }));
    if (loginUser.fulfilled.match(result)) {
      console.log('[LoginPage] redirecting to', result.payload.user.role, 'portal');
      dispatch(addNotification({ message: `Welcome back, ${result.payload.user.name}!`, type: 'success' }));
      if (result.payload.user.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/student/dashboard');
      }
    }
  }, [dispatch, email, password, router]);

  const quickLogin = useCallback((preset: typeof presets[0]) => {
    console.log('[LoginPage] quick fill:', preset.label);
    setEmail(preset.email);
    setPassword(preset.password);
  }, []);

  // validation state
  const isValid = useMemo(() => email.includes('@') && password.length >= 4, [email, password]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8 animate-fadeIn">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-2xl mx-auto mb-4 shadow-lg shadow-primary/25">
            L
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-light to-accent bg-clip-text text-transparent">
            MiniLMS
          </h1>
          <p className="text-muted mt-2">Sign in to your learning portal</p>
        </div>

        {/* Card */}
        <div className="glass rounded-2xl p-6 shadow-2xl animate-fadeIn" style={{ animationDelay: '0.1s' }}>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium mb-1.5">Email</label>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted w-4 h-4" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  aria-label="Email address"
                  className="w-full pl-10 pr-4 py-2.5 bg-input-bg border border-input-border rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="login-password" className="block text-sm font-medium mb-1.5">Password</label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted w-4 h-4" />
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  aria-label="Password"
                  className="w-full pl-10 pr-10 py-2.5 bg-input-bg border border-input-border rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="px-3 py-2 bg-danger/10 border border-danger/20 rounded-lg text-sm text-danger" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !isValid}
              className="w-full py-2.5 bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary rounded-xl text-sm font-semibold text-white transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-primary/25 hover:shadow-primary/40"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Sign In <FiArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick login presets */}
          <div className="mt-6 pt-4 border-t border-border">
            <p className="text-xs text-muted text-center mb-3">Quick Login (Demo Accounts)</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {presets.map((p) => (
                <PresetButton key={p.email} label={p.label} onClick={() => quickLogin(p)} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
