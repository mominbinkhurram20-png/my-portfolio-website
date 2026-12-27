'use client';

import { useActionState, useEffect, useRef } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { submitContactMessage, type ContactActionState } from '@/app/actions/contact';

const initialState: ContactActionState = {
  status: 'idle',
  message: '',
};

export function ContactForm() {
  const [state, formAction, isPending] = useActionState(submitContactMessage, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === 'success') {
      formRef.current?.reset();
    }
  }, [state.status]);

  return (
    <form ref={formRef} action={formAction} className="space-y-6">
      {/* Honeypot anti-spam field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label
            htmlFor="name"
            className="mb-2 block text-xs uppercase tracking-[0.18em] text-[#A3A7B0]"
          >
            Full Name *
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            placeholder="Your name"
            className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#090B10] px-4 py-3 text-sm text-[#F5F4EF] placeholder:text-[#A3A7B0]/45 focus:border-[#C6FF00] focus:outline-none"
          />
          {state.fieldErrors?.name && (
            <p className="mt-1.5 text-xs text-rose-400">{state.fieldErrors.name[0]}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-xs uppercase tracking-[0.18em] text-[#A3A7B0]"
          >
            Email Address *
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            placeholder="you@company.com"
            className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#090B10] px-4 py-3 text-sm text-[#F5F4EF] placeholder:text-[#A3A7B0]/45 focus:border-[#C6FF00] focus:outline-none"
          />
          {state.fieldErrors?.email && (
            <p className="mt-1.5 text-xs text-rose-400">{state.fieldErrors.email[0]}</p>
          )}
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label
            htmlFor="phone"
            className="mb-2 block text-xs uppercase tracking-[0.18em] text-[#A3A7B0]"
          >
            Phone (Optional)
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            placeholder="+92 ..."
            className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#090B10] px-4 py-3 text-sm text-[#F5F4EF] placeholder:text-[#A3A7B0]/45 focus:border-[#C6FF00] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="subject"
            className="mb-2 block text-xs uppercase tracking-[0.18em] text-[#A3A7B0]"
          >
            Subject *
          </label>
          <input
            id="subject"
            name="subject"
            type="text"
            required
            placeholder="Social media campaign, branding, etc."
            className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#090B10] px-4 py-3 text-sm text-[#F5F4EF] placeholder:text-[#A3A7B0]/45 focus:border-[#C6FF00] focus:outline-none"
          />
          {state.fieldErrors?.subject && (
            <p className="mt-1.5 text-xs text-rose-400">{state.fieldErrors.subject[0]}</p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="message"
          className="mb-2 block text-xs uppercase tracking-[0.18em] text-[#A3A7B0]"
        >
          Project Details *
        </label>
        <textarea
          id="message"
          name="message"
          rows={6}
          required
          placeholder="Tell me about your brand, scope, timeline, and goals..."
          className="w-full resize-none rounded-md border border-[#F5F4EF]/12 bg-[#090B10] px-4 py-3 text-sm text-[#F5F4EF] placeholder:text-[#A3A7B0]/45 focus:border-[#C6FF00] focus:outline-none"
        />
        {state.fieldErrors?.message && (
          <p className="mt-1.5 text-xs text-rose-400">{state.fieldErrors.message[0]}</p>
        )}
      </div>

      {state.status === 'success' && (
        <div className="flex items-start gap-3 rounded-md border border-[#C6FF00]/30 bg-[#C6FF00]/10 px-4 py-3 text-sm text-[#C6FF00]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{state.message}</span>
        </div>
      )}

      {state.status === 'error' && (
        <div className="rounded-md border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {state.message}
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C6FF00] px-8 py-3.5 font-display text-xs font-semibold uppercase tracking-[0.16em] text-[#090B10] transition-all hover:bg-[#D4FF3D] disabled:opacity-60"
      >
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending...
          </>
        ) : (
          <>
            Send Message
            <Send className="h-3.5 w-3.5" />
          </>
        )}
      </button>
    </form>
  );
}
