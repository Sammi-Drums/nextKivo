'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@supabase/ssr';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );

    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    // Successful login — redirect to dashboard
    router.push('/');
    router.refresh(); // Force middleware to re-evaluate
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5 bg-bg">
      <div className="bg-s1 border border-br rounded-rl p-10 w-full max-w-md">
        <div className="flex items-center gap-3 mb-8 justify-center">
          <div className="w-12 h-12 bg-primary rounded-r flex items-center justify-center font-display font-extrabold text-black">
            KR
          </div>
          <div className="font-display font-extrabold text-xl">
            Kivo <span className="text-primary">Rides</span>
          </div>
        </div>

        <h1 className="text-xl font-extrabold mb-2 text-center">Admin Login</h1>
        <p className="text-t2 text-sm mb-8 text-center">
          Sign in to manage the platform
        </p>

        {error && (
          <div className="bg-danger-faint border border-danger/25 text-danger text-sm px-4 py-3 rounded-r mb-5">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="grid gap-4">
          <div>
            <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
              Email
            </label>
            <input
              className="input"
              type="email"
              placeholder="admin@kivorides.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
              Password
            </label>
            <input
              className="input"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary mt-2 justify-center"
            disabled={loading}
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
