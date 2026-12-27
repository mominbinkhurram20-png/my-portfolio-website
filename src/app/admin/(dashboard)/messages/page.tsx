import { requireAdminUser } from '@/lib/supabase/server';
import { MessagesInbox } from '@/components/admin/MessagesInbox';
import type { ContactMessage } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminMessagesPage() {
  const { supabase } = await requireAdminUser();
  if (!supabase) return null;

  const { data } = await supabase
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <div className="mx-auto max-w-6xl">
      <MessagesInbox initialMessages={(data ?? []) as ContactMessage[]} />
    </div>
  );
}
