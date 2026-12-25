import clsx from 'clsx';
import { Clock } from 'lucide-react';
import { formatClock, formatDay } from '../../Helpers/Format';
import useNow from '../../Helpers/UseNow';

const label = (milliseconds) => {
  const minutes = Math.ceil(milliseconds / 60000);
  if (minutes < 60) return `${minutes} min left`;
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)}h ${minutes % 60}m left`;
  return `${Math.ceil(minutes / 1440)} days left`;
};

// How long this can still be collected. Turns amber in the last two hours.
const TimeBadge = ({ from, until, className = '' }) => {
  const now = useNow(15000);
  const left = new Date(until) - now;
  const later = from && new Date(from) > now + 60000;
  const urgent = !later && left > 0 && left < 2 * 3600000;

  return (
    <span className={clsx('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-extrabold whitespace-nowrap', urgent ? 'bg-highlight text-[#1b1d17]' : 'bg-primary/92 text-secondary', className)}>
      <Clock size={11} strokeWidth={3} />
      {left <= 0 ? 'Ended' : later ? `${formatDay(from, now) === 'Today' ? '' : `${formatDay(from, now)} `}from ${formatClock(from)}` : label(left)}
    </span>
  );
};

export default TimeBadge;
