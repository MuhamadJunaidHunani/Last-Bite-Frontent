import clsx from 'clsx';
import { motion } from 'framer-motion';
import { Navigation, Phone } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { updateOrderStatus } from '../../Apis/Order';
import { formatClock, formatDay, formatPrice, relativeTime } from '../../Helpers/Format';
import getErrorMessage from '../../Helpers/GetErrorMessage';
import { directionsUrl } from '../../Helpers/Location';
import useNow from '../../Helpers/UseNow';
import Button from '../Controls/Button';
import Chips from '../Forms/Chips';
import CodeSheet from '../Popups/CodeSheet';
import Sheet from '../Popups/Sheet';
import Avatar from './Avatar';
import StatusBadge from './StatusBadge';
import Icon8 from './Icon8';
import Stars from './Stars';

const reasons = {
  rejected: ['Sold out in the shop', 'We are closing early', 'Cannot prepare it in time'],
  cancelled: ['Customer did not come', 'Food is no longer good', 'We cannot deliver'],
};

// An order as the shop sees it, with the next step one tap away
const SellerOrderCard = ({ order, onChanged, highlighted = false }) => {
  const now = useNow(30000);
  const [busy, setBusy] = useState(null);
  const [codeOpen, setCodeOpen] = useState(false);
  // "rejected" or "cancelled" while asking for the reason
  const [asking, setAsking] = useState(null);
  const [reason, setReason] = useState('');

  const delivery = order.fulfillment === 'delivery';
  const { status } = order;

  const move = async (next, extra = {}) => {
    try {
      setBusy(next);
      const response = await updateOrderStatus(order._id, { status: next, ...extra });
      toast.success(response.message);
      setCodeOpen(false);
      setAsking(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusy(null);
      onChanged();
    }
  };

  const ask = (kind) => {
    setReason(reasons[kind][0]);
    setAsking(kind);
  };

  return (
    <motion.article layout id={`order-${order._id}`} className={clsx('card rounded-3xl bg-primary p-4', highlighted && 'ring-2 ring-highlight')}>
      <header className="flex items-center gap-3">
        <Avatar name={order.buyer.name} className="h-11 w-11 text-sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-extrabold">{order.buyer.name}</p>
          <p className="text-xs text-lText">
            {order.number} · {relativeTime(order.createdAt, now)}
          </p>
        </div>
        <StatusBadge status={status} role="seller" fulfillment={order.fulfillment} />
      </header>

      <ul className="mt-3 space-y-1 rounded-2xl bg-card p-3 text-sm">
        {order.items.map((item) => (
          <li key={item.listing} className="flex justify-between gap-3">
            <span>
              <strong>{item.quantity} ×</strong> {item.title}
            </span>
            <span>{item.price === 0 ? 'Free' : formatPrice(item.price * item.quantity)}</span>
          </li>
        ))}
        {order.deliveryFee > 0 && (
          <li className="flex justify-between gap-3 text-lText">
            <span>Delivery</span>
            <span>{formatPrice(order.deliveryFee)}</span>
          </li>
        )}
        <li className="flex justify-between gap-3 border-t border-border pt-1 font-extrabold">
          <span>{order.total === 0 ? 'Donation' : 'Collect in cash'}</span>
          <span>{order.total === 0 ? 'Free' : formatPrice(order.total)}</span>
        </li>
      </ul>

      <div className="mt-3 space-y-1 text-sm">
        <p className="font-bold">
          <Icon8 name={delivery ? 'scooter' : 'walking'} size={18} /> {delivery ? `Deliver to ${order.address?.address}, ${order.address?.city}` : `Pickup by ${formatDay(order.collectBy) === 'Today' ? '' : `${formatDay(order.collectBy)} `}${formatClock(order.collectBy)}`}
        </p>
        {order.note && <p className="text-lText">“{order.note}”</p>}
        {order.reason && <p className="text-xs text-red-500">Reason: {order.reason}</p>}
        {order.rating && (
          <p className="text-xs">
            <Stars count={order.rating.stars} /> {order.rating.comment}
          </p>
        )}
      </div>

      {['placed', 'accepted', 'ready', 'on_the_way'].includes(status) && (
        <>
          <div className="mt-3 flex gap-2">
            <a href={`tel:${order.phone}`} className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-border text-sm font-bold">
              <Phone size={15} /> Call
            </a>
            {delivery && (
              <a href={directionsUrl(order.address)} target="_blank" rel="noreferrer" className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-border text-sm font-bold">
                <Navigation size={15} /> Route
              </a>
            )}
          </div>

          <div className="mt-2 flex gap-2">
            {status === 'placed' && (
              <>
                <Button variant="danger" size="medium" label="Decline" action={() => ask('rejected')} className="flex-1" />
                <Button size="medium" label="Accept order" loading={busy === 'accepted'} action={() => move('accepted')} className="flex-[2]" />
              </>
            )}
            {status === 'accepted' && !delivery && <Button variant="soft" size="medium" label="Mark ready" loading={busy === 'ready'} action={() => move('ready')} className="flex-1" />}
            {status === 'accepted' && delivery && <Button variant="soft" size="medium" label="Send out" loading={busy === 'on_the_way'} action={() => move('on_the_way')} className="flex-1" />}
            {status !== 'placed' && <Button size="medium" label="Enter code" action={() => setCodeOpen(true)} className="flex-1" />}
          </div>

          {status !== 'placed' && (
            <button type="button" onClick={() => ask('cancelled')} className="mt-2 w-full text-center text-xs font-bold text-lText cursor-pointer hover:text-red-500">
              Cancel this order
            </button>
          )}
        </>
      )}

      <CodeSheet open={codeOpen} onClose={() => setCodeOpen(false)} customer={order.buyer.name} loading={busy === 'completed'} onConfirm={(code) => move('completed', { code })} />

      <Sheet
        open={Boolean(asking)}
        onClose={() => setAsking(null)}
        title={asking === 'rejected' ? 'Decline this order?' : 'Cancel this order?'}
        subtitle="The customer is told, and the food goes back on offer."
        size="small"
        footer={<Button variant="danger" label={asking === 'rejected' ? 'Decline order' : 'Cancel order'} loading={busy === asking} action={() => move(asking, { reason })} />}
      >
        {asking && <Chips label="Reason" options={reasons[asking].map((value) => ({ value, label: value }))} value={reason} onChange={setReason} />}
      </Sheet>
    </motion.article>
  );
};

export default SellerOrderCard;
