import clsx from 'clsx';
import { formatPrice, priceLabel } from '../../Helpers/Format';

// Price now, and the usual price crossed out
const Price = ({ listing, className = '', big = false }) => (
  <span className={clsx('flex flex-wrap items-baseline gap-x-1.5', className)}>
    <span className={clsx('font-extrabold', big ? 'text-2xl' : 'text-[15px]', listing.price === 0 && 'text-emerald-700 dark:text-emerald-300')}>{priceLabel(listing)}</span>
    {listing.originalPrice > listing.price && <span className={clsx('text-lText line-through', big ? 'text-base' : 'text-xs')}>{formatPrice(listing.originalPrice)}</span>}
  </span>
);

export default Price;
