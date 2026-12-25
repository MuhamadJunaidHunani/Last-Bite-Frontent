import { motion } from 'framer-motion';
import { ChevronRight, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { businessType } from '../../Enums/BusinessTypes';
import { OPEN_STATUSES } from '../../Enums/OrderStatus';
import { formatClock, formatDateTime, formatDay, formatPrice } from '../../Helpers/Format';
import { lift } from '../../Utils/Motion';
import Avatar from './Avatar';
import StatusBadge from './StatusBadge';
import Stars from './Stars';

const MotionLink = motion.create(Link);

// An order as the buyer sees it in the list
const OrderCard = ({ order }) => {
  const open = OPEN_STATUSES.includes(order.status);
  const summary = order.items.map((item) => `${item.quantity} × ${item.title}`).join(', ');

  return (
    <MotionLink {...lift} to={`/orders/${order._id}`} className="card block rounded-3xl bg-primary p-4">
      <div className="flex items-center gap-3">
        <Avatar photo={order.seller.logo} name={order.seller.name} icon8={businessType(order.seller.category).icon8} className="h-12 w-12 text-2xl" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-extrabold">{order.seller.name}</p>
          <p className="truncate text-xs text-lText">{summary}</p>
        </div>
        <ChevronRight size={20} className="shrink-0 text-lText" />
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <StatusBadge status={order.status} fulfillment={order.fulfillment} />
        <span className="text-sm font-extrabold">{order.total === 0 ? 'Free' : formatPrice(order.total)}</span>
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 border-t border-border pt-2 text-xs text-lText">
        {open ? (
          <>
            <span>
              {order.fulfillment === 'delivery' ? 'Delivery' : 'Collect by'} {order.fulfillment === 'delivery' ? '' : `${formatDay(order.collectBy) === 'Today' ? '' : `${formatDay(order.collectBy)} `}${formatClock(order.collectBy)}`}
            </span>
            <span className="rounded-lg bg-card px-2 py-1 font-extrabold text-secondary">Code {order.code}</span>
          </>
        ) : (
          <>
            <span>{formatDateTime(order.createdAt)}</span>
            {order.status === 'completed' && !order.rating && (
              <span className="flex items-center gap-1 font-extrabold text-accent">
                <Star size={13} /> Rate it
              </span>
            )}
            {order.rating && <Stars count={order.rating.stars} label={`You gave ${order.rating.stars} stars`} />}
          </>
        )}
      </div>
    </MotionLink>
  );
};

export default OrderCard;
