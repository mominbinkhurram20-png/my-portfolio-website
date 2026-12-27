import Link from 'next/link';
import { Database, ArrowLeft, Terminal } from 'lucide-react';

export function AdminSetupBanner() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#090B10] px-6 py-16 text-[#F5F4EF]">
      <div className="w-full max-w-2xl rounded-xl border border-[#F5F4EF]/12 bg-[#121620] p-8 md:p-10">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg border border-[#C6FF00]/30 bg-[#C6FF00]/10 text-[#C6FF00]">
          <Database className="h-6 w-6" />
        </div>

        <h1 className="mt-6 font-display text-3xl font-bold tracking-tight">
          Connect Supabase to Enable Admin
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#A3A7B0]">
          Authentication and CRUD operations are strictly real and never simulated. Add your Supabase project credentials to unlock the private admin dashboard, database persistence, and media library storage.
        </p>

        <ol className="mt-7 space-y-4 text-sm text-[#F5F4EF]/90">
          <li className="flex items-start gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C6FF00] font-display text-xs font-bold text-[#090B10]">
              1
            </span>
            <div>
              <p className="font-medium">Create a Supabase project &amp; run SQL scripts</p>
              <p className="mt-1 text-xs text-[#A3A7B0]">
                Open the Supabase SQL Editor and run <code className="rounded bg-[#090B10] px-1.5 py-0.5 text-[#C6FF00]">supabase/schema.sql</code> followed by <code className="rounded bg-[#090B10] px-1.5 py-0.5 text-[#C6FF00]">supabase/seed.sql</code>.
              </p>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C6FF00] font-display text-xs font-bold text-[#090B10]">
              2
            </span>
            <div>
              <p className="font-medium">Create your admin user &amp; allowlist it</p>
              <p className="mt-1 text-xs text-[#A3A7B0]">
                In Authentication → Users, add your email &amp; password (disable public signups in Auth settings). Then run:
              </p>
              <pre className="mt-2 overflow-x-auto rounded-md border border-[#F5F4EF]/10 bg-[#090B10] p-3 text-[11px] text-[#C6FF00]">
{`INSERT INTO public.admin_users (user_id, email)
VALUES ('YOUR-AUTH-USER-UUID', 'mominbinkhurram20@gmail.com');`}
              </pre>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C6FF00] font-display text-xs font-bold text-[#090B10]">
              3
            </span>
            <div>
              <p className="font-medium">Add environment variables to <code className="text-[#C6FF00]">.env.local</code></p>
              <div className="mt-2 flex items-start gap-2 rounded-md border border-[#F5F4EF]/10 bg-[#090B10] p-3 text-[11px] text-[#A3A7B0]">
                <Terminal className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C6FF00]" />
                <pre className="overflow-x-auto">
{`NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000`}
                </pre>
              </div>
            </div>
          </li>
        </ol>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#F5F4EF]/10 pt-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#A3A7B0] hover:text-[#C6FF00]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Public Site
          </Link>
          <span className="text-xs text-[#A3A7B0]">See README.md for full deployment guide</span>
        </div>
      </div>
    </div>
  );
}
