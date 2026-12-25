import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDistance, formatQuantity, relativeTime } from '../../Helpers/Format';
import useCart from '../../Helpers/UseCart';
import FoodImage from './FoodImage';
import Price from './Price';
import { ReasonLine } from './ReasonTag';
import Urgency from './Urgency';

// The post card: why it is here and how long is left on top, the food underneath
const FoodRow = ({ listing, showShop = true, preview = false }) => {
  const { _id, photo, category, title, seller, distanceKm, remaining, unit, reasonNote, preparedAt } = listing;
  // The preview on the seller's side has no bag around it
  const cart = useCart();
  const inCart = preview ? 0 : cart.quantityOf(_id);
  const to = `/food/${_id}`;
  const story = reasonNote ? `“${reasonNote}”` : preparedAt ? `Cooked ${relativeTime(preparedAt).toLowerCase()}` : '';

  return (
    <motion.article whileHover={preview ? undefined : { y: -2 }} className="card flex h-full flex-col rounded-2xl bg-primary">
      <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2">
        <ReasonLine listing={listing} />
        <Urgency listing={listing} />
      </div>

      <div className="flex flex-1 gap-3 p-3">
        <Link to={to} tabIndex={-1} aria-hidden="true" className="shrink-0">
          <FoodImage photo={photo} type={category} alt="" className="h-24 w-24 rounded-xl" emojiClass="text-4xl" />
        </Link>

        <div className="flex min-w-0 flex-1 flex-col">
          <Link to={to} className="min-w-0">
            <h3 className="line-clamp-2 text-sm leading-snug font-extrabold">{title}</h3>
            <p className="truncate text-xs text-lText">{[showShop && seller.name, formatDistance(distanceKm), !showShop && formatQuantity(remaining, unit)].filter(Boolean).join(' · ')}</p>
            {story && <p className="mt-0.5 truncate text-xs italic">{story}</p>}
          </Link>

          <div className="mt-auto flex items-end justify-between gap-2 pt-1.5">
            <Link to={to} className="min-w-0">
              <Price listing={listing} />
              {showShop && <span className="block text-[11px] text-lText">{formatQuantity(remaining, unit)} left</span>}
            </Link>
            {!preview && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => cart.add(listing)}
                aria-label={`Reserve ${title}`}
                className="flex h-9 shrink-0 items-center gap-1 rounded-xl border border-secondary px-3 text-xs font-extrabold cursor-pointer hover:bg-card"
              >
                {inCart > 0 ? (
                  <>
                    <Check size={14} /> {inCart} in bag
                  </>
                ) : (
                  'Reserve'
                )}
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
};

export default FoodRow;
