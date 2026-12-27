import Link from 'next/link';
import {
  ArrowUpRight,
  FileEdit,
  FolderKanban,
  Images,
  Inbox,
  Layers,
  Plus,
  Sparkles,
} from 'lucide-react';
import { requireAdminUser } from '@/lib/supabase/server';
import type { ActivityLog } from '@/lib/types';
import { formatRelativeDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  const { supabase } = await requireAdminUser();
  if (!supabase) return null;

  const [
    totalProjRes,
    publishedProjRes,
    draftProjRes,
    totalCatRes,
    mediaRes,
    unreadMsgRes,
    logsRes,
  ] = await Promise.all([
    supabase.from('projects').select('id', { count: 'exact', head: true }),
    supabase.from('projects').select('id', { count: 'exact', head: true }).eq('status', 'published'),
    supabase.from('projects').select('id', { count: 'exact', head: true }).eq('status', 'draft'),
    supabase.from('categories').select('id', { count: 'exact', head: true }),
    supabase.from('media_assets').select('id', { count: 'exact', head: true }),
    supabase
      .from('contact_messages')
      .select('id', { count: 'exact', head: true })
      .eq('is_read', false)
      .eq('is_archived', false),
    supabase.from('activity_logs').select('*').order('created_at', { ascending: false }).limit(8),
  ]);

  const stats = [
    {
      label: 'Total Projects',
      value: totalProjRes.count ?? 0,
      icon: FolderKanban,
      href: '/admin/projects',
      accent: false,
    },
    {
      label: 'Published Projects',
      value: publishedProjRes.count ?? 0,
      icon: Sparkles,
      href: '/admin/projects?status=published',
      accent: true,
    },
    {
      label: 'Draft Projects',
      value: draftProjRes.count ?? 0,
      icon: FileEdit,
      href: '/admin/projects?status=draft',
      accent: false,
    },
    {
      label: 'Total Categories',
      value: totalCatRes.count ?? 0,
      icon: Layers,
      href: '/admin/categories',
      accent: false,
    },
  ];

  const logs = (logsRes.data ?? []) as ActivityLog[];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#F5F4EF]/10 pb-6">
        <div>
          <p className="font-display text-xs uppercase tracking-[0.22em] text-[#C6FF00]">
            Dashboard Overview
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F5F4EF]">
            Welcome back, Momin.
          </h1>
          <p className="mt-1 text-sm text-[#A3A7B0]">
            Manage categories, drafts, published projects, media assets, and your live profile.
          </p>
        </div>

        <Link
          href="/admin/projects/new"
          className="inline-flex items-center gap-2 rounded-full bg-[#C6FF00] px-5 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.14em] text-[#090B10] transition-colors hover:bg-[#D4FF3D]"
        >
          <Plus className="h-4 w-4" />
          New Project
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className="group rounded-lg border border-[#F5F4EF]/10 bg-[#121620] p-5 transition-colors hover:border-[#C6FF00]/50"
            >
              <div className="flex items-center justify-between">
                <Icon
                  className={`h-5 w-5 ${item.accent ? 'text-[#C6FF00]' : 'text-[#A3A7B0]'}`}
                />
                <ArrowUpRight className="h-4 w-4 text-[#A3A7B0]/50 transition-colors group-hover:text-[#C6FF00]" />
              </div>
              <p
                className={`mt-4 font-editorial text-5xl leading-none ${
                  item.accent ? 'text-[#C6FF00]' : 'text-[#F5F4EF]'
                }`}
              >
                {item.value}
              </p>
              <p className="mt-2 text-xs uppercase tracking-[0.16em] text-[#A3A7B0]">
                {item.label}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Secondary Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recent Updates */}
        <div className="rounded-lg border border-[#F5F4EF]/10 bg-[#121620] p-6 lg:col-span-8">
          <h2 className="font-display text-lg font-semibold text-[#F5F4EF]">
            Recent Content Updates
          </h2>
          {logs.length === 0 ? (
            <p className="mt-6 text-sm text-[#A3A7B0]">
              No activity logged yet. Start by creating a project, uploading media, or updating your profile.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[#F5F4EF]/8">
              {logs.map((log) => (
                <li
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <div>
                    <span className="font-medium text-[#F5F4EF]">{log.entity_title}</span>
                    <span className="ml-2 text-xs text-[#A3A7B0]">
                      — {log.action} ({log.entity_type})
                    </span>
                  </div>
                  <span className="text-xs text-[#A3A7B0]">
                    {formatRelativeDate(log.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Quick Links */}
        <div className="space-y-4 lg:col-span-4">
          <Link
            href="/admin/media"
            className="flex items-center justify-between rounded-lg border border-[#F5F4EF]/10 bg-[#121620] p-5 transition-colors hover:border-[#C6FF00]/50"
          >
            <div className="flex items-center gap-3">
              <Images className="h-5 w-5 text-[#C6FF00]" />
              <div>
                <p className="font-display text-sm font-semibold text-[#F5F4EF]">
                  Media Library
                </p>
                <p className="text-xs text-[#A3A7B0]">{mediaRes.count ?? 0} uploaded assets</p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-[#A3A7B0]" />
          </Link>

          <Link
            href="/admin/messages"
            className="flex items-center justify-between rounded-lg border border-[#F5F4EF]/10 bg-[#121620] p-5 transition-colors hover:border-[#C6FF00]/50"
          >
            <div className="flex items-center gap-3">
              <Inbox className="h-5 w-5 text-[#C6FF00]" />
              <div>
                <p className="font-display text-sm font-semibold text-[#F5F4EF]">
                  Contact Inbox
                </p>
                <p className="text-xs text-[#A3A7B0]">
                  {unreadMsgRes.count ?? 0} unread inquiries
                </p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-[#A3A7B0]" />
          </Link>

          <Link
            href="/admin/categories"
            className="flex items-center justify-between rounded-lg border border-[#F5F4EF]/10 bg-[#121620] p-5 transition-colors hover:border-[#C6FF00]/50"
          >
            <div className="flex items-center gap-3">
              <Layers className="h-5 w-5 text-[#C6FF00]" />
              <div>
                <p className="font-display text-sm font-semibold text-[#F5F4EF]">
                  Organize Folders
                </p>
                <p className="text-xs text-[#A3A7B0]">Categories & subcategories</p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-[#A3A7B0]" />
          </Link>
        </div>
      </div>
    </div>
  );
}
