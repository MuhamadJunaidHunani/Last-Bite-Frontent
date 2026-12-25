import clsx from 'clsx';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { formatDistance, formatQuantity } from '../../Helpers/Format';
import { lift } from '../../Utils/Motion';
import FoodImage from './FoodImage';
import Price from './Price';
import { ReasonLine } from './ReasonTag';
import Urgency from './Urgency';

const MotionLink = motion.create(Link);

// The tall version of the post card, for rows that scroll sideways
const FoodCard = ({ listing, className = '' }) => {
  const { _id, photo, category, title, seller, distanceKm, remaining, unit } = listing;

  return (
    <MotionLink {...lift} to={`/food/${_id}`} className={clsx('card block overflow-hidden rounded-2xl bg-primary', className)}>
      <FoodImage photo={photo} type={category} alt={title} className="aspect-[4/3] w-full" />

      <div className="p-3">
        <ReasonLine listing={listing} />
        <h3 className="mt-1 truncate text-sm font-extrabold">{title}</h3>
        <p className="truncate text-xs text-lText">{[seller.name, formatDistance(distanceKm)].filter(Boolean).join(' · ')}</p>
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <Price listing={listing} />
          <span className="shrink-0 text-[11px] text-lText">{formatQuantity(remaining, unit)} left</span>
        </div>
        <Urgency listing={listing} className="mt-1.5" />
      </div>
    </MotionLink>
  );
};

export default FoodCard;
