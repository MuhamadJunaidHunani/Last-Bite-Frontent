import { motion } from 'framer-motion';
import { Bike, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDistance, formatQuantity } from '../../Helpers/Format';
import useCart from '../../Helpers/UseCart';
import DealBadge from './DealBadge';
import FoodImage from './FoodImage';
import Price from './Price';
import TimeBadge from './TimeBadge';

// One line in a list, with a quick add button
const FoodRow = ({ listing, showShop = true }) => {
  const { _id, photo, category, title, description, seller, distanceKm, delivery, remaining, unit, availableFrom, availableUntil } = listing;
  const { add, quantityOf } = useCart();
  const inCart = quantityOf(_id);

  return (
    <motion.article whileHover={{ y: -2 }} className="softShadow relative flex gap-3 rounded-3xl bg-primary p-3">
      <Link to={`/food/${_id}`} className="relative shrink-0">
        <FoodImage photo={photo} type={category} alt={title} className="h-28 w-28 rounded-2xl" emojiClass="text-4xl" />
        <DealBadge listing={listing} className="absolute -top-1 -left-1" />
      </Link>

      <Link to={`/food/${_id}`} className="min-w-0 flex-1 pr-8">
        <h3 className="line-clamp-2 text-sm leading-snug font-extrabold">{title}</h3>
        <p className="truncate text-xs text-lText">{showShop ? [seller.name, formatDistance(distanceKm)].filter(Boolean).join(' · ') : description || formatQuantity(remaining, unit)}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <TimeBadge from={availableFrom} until={availableUntil} className="!bg-card" />
          {delivery && (
            <span className="flex items-center gap-1 text-[11px] text-lText">
              <Bike size={13} /> Delivers
            </span>
          )}
        </div>
        <div className="mt-1.5 flex items-center gap-2">
          <Price listing={listing} />
          {showShop && <span className="text-[11px] text-lText">· {formatQuantity(remaining, unit)} left</span>}
        </div>
      </Link>

      <motion.button
        type="button"
        whileTap={{ scale: 0.82 }}
        onClick={() => add(listing)}
        aria-label={`Add ${title}`}
        className="buttonSolid absolute right-3 bottom-3 flex h-9 min-w-9 items-center justify-center rounded-full px-2 text-sm font-extrabold text-primary cursor-pointer"
      >
        {inCart > 0 ? inCart : <Plus size={18} />}
      </motion.button>
    </motion.article>
  );
};

export default FoodRow;
