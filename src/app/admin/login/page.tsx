'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { AdminSetupBanner } from '@/components/admin/AdminSetupBanner';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isSupabaseConfigured()) {
    return <AdminSetupBanner />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const { data, error: signInErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInErr || !data.user) {
        setError(signInErr?.message || 'Invalid credentials.');
        setLoading(false);
        return;
      }

      // Verify explicit admin allowlist membership
      const { data: adminRow } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', data.user.id)
        .maybeSingle();

      if (!adminRow) {
        await supabase.auth.signOut();
        setError('This account is not authorized to access the admin dashboard.');
        setLoading(false);
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.');
      setLoading(false);
    }
  };

  return (
    <div className="editorial-grid flex min-h-screen items-center justify-center bg-[#090B10] px-6 py-12 text-[#F5F4EF]">
      <div className="w-full max-w-md rounded-xl border border-[#F5F4EF]/12 bg-[#121620] p-8 md:p-10">
        <div className="flex items-center justify-between">
          <span className="flex h-10 w-10 items-center justify-center rounded-sm bg-[#C6FF00] font-editorial text-2xl text-[#090B10]">
            M
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C6FF00]/30 bg-[#C6FF00]/10 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#C6FF00]">
            <ShieldCheck className="h-3 w-3" />
            Protected
          </span>
        </div>

        <h1 className="mt-6 font-display text-3xl font-bold tracking-tight">
          Admin Sign In
        </h1>
        <p className="mt-2 text-sm text-[#A3A7B0]">
          Private content studio for Momin bin Khurram. Public registration is disabled.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-xs uppercase tracking-[0.16em] text-[#A3A7B0]"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="mominbinkhurram20@gmail.com"
              className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#090B10] px-4 py-3 text-sm text-[#F5F4EF] placeholder:text-[#A3A7B0]/45 focus:border-[#C6FF00] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-xs uppercase tracking-[0.16em] text-[#A3A7B0]"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#090B10] px-4 py-3 text-sm text-[#F5F4EF] placeholder:text-[#A3A7B0]/45 focus:border-[#C6FF00] focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-md border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C6FF00] px-6 py-3.5 font-display text-xs font-semibold uppercase tracking-[0.16em] text-[#090B10] transition-colors hover:bg-[#D4FF3D] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Verifying...
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5" />
                Enter Dashboard
              </>
            )}
          </button>
        </form>

        <div className="mt-8 border-t border-[#F5F4EF]/10 pt-5 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#A3A7B0] hover:text-[#C6FF00]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Portfolio
          </Link>
        </div>
      </div>
    </div>
  );
}
