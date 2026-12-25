import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { businessType } from '../../Enums/BusinessTypes';
import { formatDistance } from '../../Helpers/Format';
import { pictureSource } from '../../Helpers/Images';
import { lift } from '../../Utils/Motion';
import Avatar from './Avatar';
import Rating from './Rating';
import Icon8 from './Icon8';

const MotionLink = motion.create(Link);

const ShopCard = ({ shop, items, distanceKm, className = '' }) => {
  const type = businessType(shop.category);

  return (
    <MotionLink {...lift} to={`/shop/${shop._id}`} className={`card block overflow-hidden rounded-3xl bg-primary ${className}`}>
      {shop.cover ? <img src={pictureSource(shop.cover)} alt="" loading="lazy" className="h-24 w-full object-cover" /> : <div className="flex h-24 w-full items-center justify-center bg-card"><Icon8 name={type.icon8} size={44} /></div>}
      <div className="flex items-center gap-2.5 p-3">
        <Avatar photo={shop.logo} name={shop.name} icon8={type.icon8} className="h-11 w-11 text-xl" />
        <div className="min-w-0">
          <h3 className="truncate text-sm font-extrabold">{shop.name}</h3>
          <p className="flex items-center gap-1 text-xs text-lText">
            <Rating value={shop.rating} />
            <span aria-hidden="true">·</span>
            <span className="truncate">{[type.label, formatDistance(distanceKm)].filter(Boolean).join(' · ')}</span>
          </p>
          {items != null && <p className="text-[11px] font-bold text-accent">{items === 0 ? 'Nothing right now' : `${items} available`}</p>}
        </div>
      </div>
    </MotionLink>
  );
};

export default ShopCard;
