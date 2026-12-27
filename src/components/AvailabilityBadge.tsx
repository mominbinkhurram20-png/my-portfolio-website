import { cn } from '@/lib/utils';
import type { AvailabilityKind } from '@/lib/types';

interface AvailabilityBadgeProps {
  status: AvailabilityKind;
  text: string;
  className?: string;
}

export function AvailabilityBadge({ status, text, className }: AvailabilityBadgeProps) {
  const dotColor =
    status === 'available'
      ? 'bg-[#C6FF00]'
      : status === 'limited'
        ? 'bg-amber-400'
        : 'bg-rose-400';

  const pingColor =
    status === 'available'
      ? 'bg-[#C6FF00]/70'
      : status === 'limited'
        ? 'bg-amber-400/70'
        : 'bg-rose-400/60';

  return (
    <div
      className={cn(
        'inline-flex items-center gap-2.5 rounded-full border border-[#F5F4EF]/12 bg-[#121620]/90 px-3.5 py-1.5 text-xs font-medium tracking-wide text-[#F5F4EF] backdrop-blur-md',
        className
      )}
    >
      <span className="relative flex h-2 w-2">
        {status !== 'booked' && (
          <span
            className={cn(
              'absolute inline-flex h-full w-full animate-ping rounded-full opacity-75',
              pingColor
            )}
          />
        )}
        <span className={cn('relative inline-flex h-2 w-2 rounded-full', dotColor)} />
      </span>
      <span>{text}</span>
    </div>
  );
}
