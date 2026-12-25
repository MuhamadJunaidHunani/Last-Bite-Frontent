import clsx from 'clsx';
import { Clock } from 'lucide-react';
import { isUrgent, urgencyLabel } from '../../Helpers/Format';
import useNow from '../../Helpers/UseNow';

// How long is left to rescue this. Turns amber in the last two hours.
const Urgency = ({ listing, className = '' }) => {
  const now = useNow(15000);
  const started = !listing.availableFrom || new Date(listing.availableFrom) <= now + 60000;
  const urgent = started && isUrgent(listing.availableUntil, now);

  return (
    <span className={clsx('inline-flex shrink-0 items-center gap-1 text-[11px] font-bold whitespace-nowrap', urgent ? 'rounded-full bg-highlight px-2 py-0.5 text-[#1b1d17]' : 'text-lText', className)}>
      <Clock size={11} strokeWidth={2.6} />
      {urgencyLabel(listing, now)}
    </span>
  );
};

export default Urgency;
