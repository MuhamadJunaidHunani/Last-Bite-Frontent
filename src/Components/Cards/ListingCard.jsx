import { motion } from 'framer-motion';
import { Pencil, RotateCcw, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDateTime, formatQuantity } from '../../Helpers/Format';
import { listingState } from '../../Helpers/Listing';
import Badge from './Badge';
import FoodImage from './FoodImage';
import Price from './Price';
import TimeBadge from './TimeBadge';

const labels = { soldout: ['Sold out 🎉', 'good'], ended: ['Ended', 'plain'], closed: ['Taken down', 'plain'] };

// A shop's own post, with how much has gone and what can be done with it
const ListingCard = ({ listing, now, onEnd }) => {
  const state = listingState(listing, now);
  const taken = listing.quantity - listing.remaining;
  const editable = state === 'live' || state === 'soldout';

  return (
    <motion.article layout className="softShadow rounded-3xl bg-primary p-3">
      <div className="flex gap-3">
        <FoodImage photo={listing.photo} type={listing.category} alt={listing.title} className="h-20 w-20 shrink-0 rounded-2xl" emojiClass="text-3xl" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-extrabold">{listing.title}</h3>
          <Price listing={listing} />
          <div className="mt-1">
            {state === 'live' ? <TimeBadge from={listing.availableFrom} until={listing.availableUntil} className="!bg-card" /> : <Badge tone={labels[state][1]}>{labels[state][0]}</Badge>}
          </div>
        </div>
      </div>

      <div className="mt-3">
        <div className="h-2 overflow-hidden rounded-full bg-border">
          <motion.div className="h-full rounded-full bg-accent" initial={{ width: 0 }} animate={{ width: `${(taken / listing.quantity) * 100}%` }} />
        </div>
        <p className="mt-1 flex justify-between text-xs text-lText">
          <span>
            <strong className="text-secondary">{taken}</strong> ordered of {formatQuantity(listing.quantity, listing.unit)}
          </span>
          <span>{state === 'live' ? `${listing.remaining} left` : formatDateTime(listing.availableUntil)}</span>
        </p>
      </div>

      <div className="mt-3 flex gap-2 text-xs font-extrabold">
        {editable && (
          <Link to={`/seller/listings/${listing._id}/edit`} className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl border border-border">
            <Pencil size={14} /> Edit
          </Link>
        )}
        {editable && onEnd && (
          <button type="button" onClick={() => onEnd(listing)} className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl border border-border cursor-pointer hover:border-red-400 hover:text-red-500">
            <XCircle size={14} /> Take down
          </button>
        )}
        <Link to={`/seller/new?from=${listing._id}`} className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-card">
          <RotateCcw size={14} /> Post again
        </Link>
      </div>
    </motion.article>
  );
};

export default ListingCard;
