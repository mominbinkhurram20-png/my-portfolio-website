'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Archive, CheckCircle2, Mail, Trash2 } from 'lucide-react';
import { deleteMessageAction, updateMessageAction } from '@/app/actions/admin';
import type { ContactMessage } from '@/lib/types';
import { cn, formatRelativeDate } from '@/lib/utils';

export function MessagesInbox({ initialMessages }: { initialMessages: ContactMessage[] }) {
  const router = useRouter();
  const [messages, setMessages] = useState(initialMessages);
  const [selected, setSelected] = useState<ContactMessage | null>(initialMessages[0] ?? null);
  const [isPending, startTransition] = useTransition();

  const toggleRead = (msg: ContactMessage) => {
    startTransition(async () => {
      await updateMessageAction(msg.id, { is_read: !msg.is_read });
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, is_read: !m.is_read } : m))
      );
      if (selected?.id === msg.id) {
        setSelected({ ...msg, is_read: !msg.is_read });
      }
      router.refresh();
    });
  };

  const toggleArchive = (msg: ContactMessage) => {
    startTransition(async () => {
      await updateMessageAction(msg.id, { is_archived: !msg.is_archived });
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, is_archived: !m.is_archived } : m))
      );
      router.refresh();
    });
  };

  const handleDelete = (msg: ContactMessage) => {
    if (!window.confirm('Delete this inquiry permanently?')) return;
    startTransition(async () => {
      await deleteMessageAction(msg.id);
      const next = messages.filter((m) => m.id !== msg.id);
      setMessages(next);
      setSelected(next[0] ?? null);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-display text-xs uppercase tracking-[0.22em] text-[#B7F36B]">
          Client Inquiries
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-[#F5F4EF]">Inbox</h1>
      </div>

      {messages.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#F5F4EF]/15 py-20 text-center">
          <Mail className="mx-auto h-7 w-7 text-[#A3A7B0]" />
          <p className="mt-3 font-display text-base text-[#F5F4EF]">No messages yet</p>
          <p className="mt-1 text-xs text-[#A3A7B0]">
            Submissions from the public contact form will appear here securely.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-5">
            {messages.map((msg) => (
              <button
                key={msg.id}
                type="button"
                onClick={() => setSelected(msg)}
                className={cn(
                  'w-full rounded-lg border p-4 text-left transition-colors',
                  selected?.id === msg.id
                    ? 'border-[#B7F36B] bg-[#191D24]'
                    : 'border-[#F5F4EF]/10 bg-[#191D24]/60 hover:border-[#F5F4EF]/25'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {!msg.is_read && <span className="h-2 w-2 rounded-full bg-[#B7F36B]" />}
                    <span className="font-display text-sm font-semibold text-[#F5F4EF]">
                      {msg.name}
                    </span>
                  </div>
                  <span className="text-[10px] text-[#A3A7B0]">
                    {formatRelativeDate(msg.created_at)}
                  </span>
                </div>
                <p className="mt-1 truncate text-xs font-medium text-[#B7F36B]">{msg.subject}</p>
                <p className="mt-1 line-clamp-2 text-xs text-[#A3A7B0]">{msg.message}</p>
              </button>
            ))}
          </div>

          <div className="lg:col-span-7">
            {selected && (
              <div className="rounded-lg border border-[#F5F4EF]/10 bg-[#191D24] p-6 md:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F5F4EF]/10 pb-5">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[#F5F4EF]">
                      {selected.subject}
                    </h2>
                    <p className="mt-1 text-sm text-[#A3A7B0]">
                      From <span className="text-[#F5F4EF]">{selected.name}</span> ·{' '}
                      <a href={`mailto:${selected.email}`} className="text-[#B7F36B] hover:underline">
                        {selected.email}
                      </a>
                      {selected.phone ? ` · ${selected.phone}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => toggleRead(selected)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F4EF]/15 px-3 py-1.5 text-xs hover:border-[#B7F36B]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#B7F36B]" />
                      {selected.is_read ? 'Mark Unread' : 'Mark Read'}
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => toggleArchive(selected)}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#F5F4EF]/15 text-[#A3A7B0]"
                      title="Archive"
                    >
                      <Archive className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleDelete(selected)}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#F5F4EF]/15 text-rose-400"
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-6 whitespace-pre-line text-sm leading-relaxed text-[#F5F4EF]/90">
                  {selected.message}
                </div>

                <div className="mt-8 border-t border-[#F5F4EF]/10 pt-5">
                  <a
                    href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject)}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#B7F36B] px-5 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.14em] text-[#111318]"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Reply via Email
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
