'use server';

import { contactFormSchema } from '@/lib/validators';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export interface ContactActionState {
  status: 'idle' | 'success' | 'error';
  message: string;
  fieldErrors?: Record<string, string[] | undefined>;
}

export async function submitContactMessage(
  _prevState: ContactActionState,
  formData: FormData
): Promise<ContactActionState> {
  const raw = {
    name: String(formData.get('name') ?? ''),
    email: String(formData.get('email') ?? ''),
    phone: String(formData.get('phone') ?? ''),
    subject: String(formData.get('subject') ?? ''),
    message: String(formData.get('message') ?? ''),
    website: String(formData.get('website') ?? ''),
  };

  // Honeypot silent drop for bots
  if (raw.website) {
    return { status: 'success', message: 'Thank you! Your message has been received.' };
  }

  const parsed = contactFormSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Please review the highlighted fields below.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      status: 'error',
      message:
        'Database connection is not configured yet. Please reach out directly via email until Supabase credentials are added to .env.local.',
    };
  }

  const { error } = await supabase.from('contact_messages').insert({
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone || null,
    subject: parsed.data.subject,
    message: parsed.data.message,
  });

  if (error) {
    return {
      status: 'error',
      message: 'Unable to send your message right now. Please try again or email directly.',
    };
  }

  return {
    status: 'success',
    message: 'Thank you for reaching out! Your message has been saved and I will respond shortly.',
  };
}
