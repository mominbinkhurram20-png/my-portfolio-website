'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ExternalLink,
  FolderKanban,
  Images,
  Inbox,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  UserCircle,
  X,
} from 'lucide-react';
import { signOutAdmin } from '@/app/actions/admin';
import { cn } from '@/lib/utils';

const ADMIN_NAV = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/admin/categories', label: 'Categories', icon: Layers },
  { href: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { href: '/admin/media', label: 'Media Library', icon: Images },
  { href: '/admin/profile', label: 'Profile & CV', icon: UserCircle },
  { href: '/admin/messages', label: 'Inbox', icon: Inbox },
];

interface AdminSidebarProps {
  adminEmail: string;
  unreadCount?: number;
}

export function AdminSidebar({ adminEmail, unreadCount = 0 }: AdminSidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-[#F5F4EF]/10 px-5 py-5">
          <Link href="/admin" className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-[#C6FF00] font-editorial text-lg text-[#090B10]">
              M
            </span>
            <div>
              <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[#F5F4EF]">
                Studio CMS
              </p>
              <p className="text-[10px] text-[#A3A7B0]">Private Admin</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="text-[#A3A7B0] lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-4 space-y-1 px-3">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'flex items-center justify-between rounded-md px-3.5 py-2.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-[#C6FF00] text-[#090B10]'
                    : 'text-[#A3A7B0] hover:bg-[#121620] hover:text-[#F5F4EF]'
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.href === '/admin/messages' && unreadCount > 0 && (
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-[10px] font-bold',
                      active
                        ? 'bg-[#090B10] text-[#C6FF00]'
                        : 'bg-[#C6FF00]/15 text-[#C6FF00]'
                    )}
                  >
                    {unreadCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-[#F5F4EF]/10 p-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between rounded-md border border-[#F5F4EF]/10 bg-[#121620] px-3.5 py-2 text-xs text-[#F5F4EF] transition-colors hover:border-[#C6FF00]/50 hover:text-[#C6FF00]"
        >
          <span>View Live Site</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>

        <div className="px-2 pt-2">
          <p className="truncate text-[11px] text-[#A3A7B0]" title={adminEmail}>
            {adminEmail}
          </p>
        </div>

        <form action={signOutAdmin}>
          <button
            type="submit"
            className="flex w-full items-center gap-2 rounded-md px-3.5 py-2 text-xs text-rose-300 transition-colors hover:bg-rose-500/10"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[#F5F4EF]/10 bg-[#090B10]/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-sm bg-[#C6FF00] font-editorial text-base text-[#090B10]">
            M
          </span>
          <span className="font-display text-xs font-semibold uppercase tracking-[0.16em]">
            Studio CMS
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="flex h-9 w-9 items-center justify-center rounded-md border border-[#F5F4EF]/12 bg-[#121620]"
          aria-label="Open menu"
        >
          <Menu className="h-4 w-4" />
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/70 lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="h-full w-64 border-r border-[#F5F4EF]/10 bg-[#090B10]"
            onClick={(e) => e.stopPropagation()}
          >
            {navContent}
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden h-screen w-64 shrink-0 border-r border-[#F5F4EF]/10 bg-[#0D0F13] lg:sticky lg:top-0 lg:block">
        {navContent}
      </aside>
    </>
  );
}
