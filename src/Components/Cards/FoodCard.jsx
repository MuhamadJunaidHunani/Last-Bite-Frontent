import clsx from 'clsx';
import { motion } from 'framer-motion';
import { Bike } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDistance, formatQuantity } from '../../Helpers/Format';
import { lift } from '../../Utils/Motion';
import DealBadge from './DealBadge';
import FoodImage from './FoodImage';
import Price from './Price';
import Rating from './Rating';
import TimeBadge from './TimeBadge';

const MotionLink = motion.create(Link);

const FoodCard = ({ listing, className = '' }) => {
  const { _id, photo, category, title, seller, distanceKm, delivery, remaining, unit, availableFrom, availableUntil } = listing;

  return (
    <MotionLink {...lift} to={`/food/${_id}`} className={clsx('softShadow block overflow-hidden rounded-3xl bg-primary', className)}>
      <div className="relative">
        <FoodImage photo={photo} type={category} alt={title} className="aspect-[4/3] w-full" />
        <DealBadge listing={listing} className="absolute top-2 left-2" />
        {remaining <= 3 && <span className="absolute top-2 right-2 rounded-full bg-black/65 px-2 py-0.5 text-[11px] font-bold text-white">{formatQuantity(remaining, unit)} left</span>}
        <TimeBadge from={availableFrom} until={availableUntil} className="absolute bottom-2 left-2" />
      </div>

      <div className="p-3">
        <h3 className="truncate text-sm font-extrabold">{title}</h3>
        <p className="mt-0.5 flex items-center gap-1 text-xs text-lText">
          <span className="truncate">{seller.name}</span>
          <span aria-hidden="true">·</span>
          <Rating value={seller.rating} />
        </p>
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <Price listing={listing} />
          <span className="flex shrink-0 items-center gap-1 text-[11px] text-lText">
            {delivery && <Bike size={14} aria-label="Delivers" />}
            {formatDistance(distanceKm) ?? (delivery && 'Delivery')}
          </span>
        </div>
      </div>
    </MotionLink>
  );
};

export default FoodCard;
