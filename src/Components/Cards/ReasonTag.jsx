import clsx from 'clsx';
import { HeartHandshake, Tag } from 'lucide-react';
import { reasonOf } from '../../Enums/Reasons';
import { priceTag } from '../../Helpers/Format';

// The first thing on every post: why this food is cheap or free
export const ReasonLine = ({ listing, className = '' }) => {
  const info = reasonOf(listing.reason);
  const Icon = info?.Icon ?? Tag;

  return (
    <p className={clsx('flex min-w-0 items-center gap-1.5 text-[11px] font-extrabold tracking-wide uppercase', listing.price === 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-reason', className)}>
      <Icon size={13} strokeWidth={2.4} className="shrink-0" />
      <span className="truncate">{info?.chip ?? 'Surplus food'}</span>
    </p>
  );
};

// The same answer in full, on the food's own page
export const ReasonBlock = ({ listing, className = '' }) => {
  const info = reasonOf(listing.reason);
  const free = listing.price === 0;
  const Icon = info?.Icon ?? (free ? HeartHandshake : Tag);

  return (
    <section aria-label="Why it is cheap" className={clsx('rounded-2xl border p-4', free ? 'border-emerald-600/35 bg-emerald-600/8' : 'border-reason/35 bg-reason/8', className)}>
      <p className={clsx('text-[11px] font-extrabold tracking-wide uppercase', free ? 'text-emerald-700 dark:text-emerald-300' : 'text-reason')}>Why it is {priceTag(listing)}</p>
      <div className="mt-2 flex gap-3">
        <Icon size={22} className={clsx('mt-0.5 shrink-0', free ? 'text-emerald-700 dark:text-emerald-300' : 'text-reason')} />
        <div className="min-w-0">
          <h2 className="text-base leading-snug font-extrabold">{info?.label ?? 'Surplus food'}</h2>
          <p className="mt-0.5 text-sm text-lText">{info?.explain ?? 'This is food the shop will not be able to sell in time.'}</p>
          {listing.reasonNote && <p className="mt-2 border-l-2 border-border pl-2.5 text-sm font-semibold">“{listing.reasonNote}”</p>}
        </div>
      </div>
    </section>
  );
};
