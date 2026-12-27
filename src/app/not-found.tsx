import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#090B10] px-6 text-center text-[#F5F4EF]">
      <p className="font-editorial text-8xl leading-none text-[#C6FF00]">404</p>
      <h1 className="mt-4 font-display text-3xl font-semibold">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-[#A3A7B0]">
        The requested page or draft item is not available publicly.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#C6FF00] px-6 py-3 font-display text-xs font-semibold uppercase tracking-[0.15em] text-[#090B10]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back Home
      </Link>
    </div>
  );
}
