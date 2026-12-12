import type { ReactNode } from 'react';
import { cn } from '@/lib/format';

export function SectionTitle({
  kicker,
  title,
  description,
  align = 'left',
  action,
  className,
}: {
  kicker?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'mb-8 flex flex-col gap-4 sm:mb-10',
        align === 'center' ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between sm:gap-6',
        className,
      )}
      data-reveal
    >
      <div className={cn('max-w-2xl', align === 'center' && 'mx-auto')}>
        {kicker && (
          <p className="mb-2.5 flex items-center gap-2.5 text-xs font-bold uppercase leading-tight tracking-[0.18em] text-cam-600">
            <span className="inline-block h-px w-6 shrink-0 bg-cam-600/60" aria-hidden="true" />
            {kicker}
          </p>
        )}
        <h2 className="text-2xl leading-[1.2] sm:text-3xl">{title}</h2>
        {description && <p className="mt-2.5 max-w-2xl text-sm leading-[1.7] text-ink/65 sm:text-[15px]">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
