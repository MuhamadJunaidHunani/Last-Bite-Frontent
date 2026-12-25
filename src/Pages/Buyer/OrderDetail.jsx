import clsx from 'clsx';
import { motion } from 'framer-motion';
import { Check, Navigation, Phone } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getOrder, rateOrder, updateOrderStatus } from '../../Apis/Order';
import Avatar from '../../Components/Cards/Avatar';
import EmptyState from '../../Components/Cards/EmptyState';
import Button from '../../Components/Controls/Button';
import StarRating from '../../Components/Controls/StarRating';
import Chips from '../../Components/Forms/Chips';
import Field from '../../Components/Forms/Field';
import ScreenHeader from '../../Components/Layout/ScreenHeader';
import { Block } from '../../Components/Loaders/Skeleton';
import MiniMap from '../../Components/Map/MiniMap';
import Sheet from '../../Components/Popups/Sheet';
import { businessType } from '../../Enums/BusinessTypes';
import { OPEN_STATUSES, STATUS, STEPS } from '../../Enums/OrderStatus';
import { formatClock, formatPrice, formatQuantity, timeLeft } from '../../Helpers/Format';
import getErrorMessage from '../../Helpers/GetErrorMessage';
import { directionsUrl } from '../../Helpers/Location';
import useLiveData from '../../Helpers/UseLiveData';
import useNow from '../../Helpers/UseNow';
import { spring } from '../../Utils/Motion';
import Icon8 from '../../Components/Cards/Icon8';
import Stars from '../../Components/Cards/Stars';

const reasons = ['Changed my mind', 'I cannot get there in time', 'Ordered by mistake'];

const messages = {
  placed: 'The shop will confirm your order soon.',
  accepted: 'Your food is set aside. Show your code when you collect it.',
  ready: 'Head over now and show your code at the counter.',
  on_the_way: 'Keep your phone close. Give the code to the person delivering.',
  completed: 'Thank you for saving good food from the bin.',
  rejected: 'Nothing was charged. Other shops nearby may have what you need.',
  cancelled: 'This order was cancelled and the food is back on offer.',
  expired: 'The pickup time passed before the shop confirmed this order.',
};

const messageFor = ({ status, fulfillment }) => (status === 'accepted' && fulfillment === 'delivery' ? 'Your food is set aside. Give your code to the person delivering.' : messages[status]);

// Where the order is, step by step
const Timeline = ({ order }) => {
  const steps = STEPS[order.fulfillment];
  const current = order.status === 'completed' ? steps.length - 1 : steps.findIndex((step) => step.status === order.status);

  return (
    <ol className="mt-5">
      {steps.map((step, index) => {
        const done = index <= current;
        const at = order.history.find((entry) => entry.status === step.status)?.at;
        return (
          <li key={step.status} className="relative flex gap-3 pb-5 last:pb-0">
            {index < steps.length - 1 && <span className={clsx('absolute top-7 left-3.5 h-[calc(100%-1.75rem)] w-0.5 -translate-x-1/2', index < current ? 'bg-accent' : 'bg-border')} />}
            <motion.span initial={{ scale: 0.6 }} animate={{ scale: index === current ? [1, 1.18, 1] : 1 }} transition={index === current && order.status !== 'completed' ? { duration: 1.6, repeat: Infinity } : spring} className={clsx('flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold', done ? 'bg-accent text-primary' : 'bg-border text-lText')}>
              {done ? <Check size={15} strokeWidth={3} /> : index + 1}
            </motion.span>
            <span className={clsx('flex-1 pt-1 text-sm', done ? 'font-extrabold' : 'text-lText')}>{step.label}</span>
            {done && at && <span className="pt-1 text-xs text-lText">{formatClock(at)}</span>}
          </li>
        );
      })}
    </ol>
  );
};

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const now = useNow(1000);
  const fetcher = useCallback(() => getOrder(id), [id]);
  const { data: order, status, reload } = useLiveData(fetcher, 8000, `order:${id}`);

  const [cancelOpen, setCancelOpen] = useState(false);
  const [reason, setReason] = useState(reasons[0]);
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);

  if (status === 404) {
    return <EmptyState icon8="receipt" title="Order not found" action={<Button size="medium" label="My orders" action={() => navigate('/orders')} />} />;
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-2xl space-y-3 px-4 pt-4">
        <Block className="h-56 w-full" />
        <Block className="h-28 w-full" />
      </div>
    );
  }

  const open = OPEN_STATUSES.includes(order.status);
  const delivery = order.fulfillment === 'delivery';
  const info = STATUS[order.status];
  const shop = order.seller;
  const timeUp = new Date(order.collectBy) <= now;

  const run = async (action) => {
    try {
      setBusy(true);
      const response = await action();
      toast.success(response.message);
      reload();
    } catch (error) {
      toast.error(getErrorMessage(error));
      reload();
    } finally {
      setBusy(false);
      setCancelOpen(false);
    }
  };

  return (
    <div className="pb-4">
      <ScreenHeader title={order.number} subtitle={shop.name} fallback="/orders" />

      <div className="mx-auto max-w-2xl space-y-3 px-4 sm:px-6">
        {searchParams.has('new') && open && (
          <motion.p initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring} className="rounded-3xl bg-emerald-600 p-4 text-center font-extrabold text-white">
            Order placed! You are saving food from going to waste.
          </motion.p>
        )}

        <section className="card rounded-3xl bg-primary p-5">
          <div className="text-center">
            <motion.span key={order.status} initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={spring} aria-hidden="true" className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-card text-4xl">
              <Icon8 name={info.icon8} size={44} />
            </motion.span>
            <h2 className="mt-3 text-xl font-extrabold">{order.status === 'completed' && delivery ? 'Delivered' : info.buyer}</h2>
            <p className="mx-auto mt-1 max-w-xs text-sm text-lText">{messageFor(order)}</p>
            {order.reason && <p className="mt-1 text-xs font-bold text-red-500">Reason: {order.reason}</p>}
          </div>

          {open && (
            <div className="mt-4 rounded-2xl bg-card p-4 text-center">
              <p className="text-[11px] font-extrabold tracking-[0.2em] text-lText">{delivery ? 'YOUR DELIVERY CODE' : 'YOUR PICKUP CODE'}</p>
              <p className="mt-1 flex justify-center gap-2" aria-label={`Code ${order.code.split('').join(' ')}`}>
                {order.code.split('').map((digit, index) => (
                  <span key={index} className="flex h-14 w-11 items-center justify-center rounded-xl bg-primary text-3xl font-extrabold">
                    {digit}
                  </span>
                ))}
              </p>
              {!delivery && <p className="mt-2 text-xs font-bold">{timeUp ? 'The pickup time has passed. Call the shop.' : `Collect within ${timeLeft(order.collectBy, now)} (by ${formatClock(order.collectBy)})`}</p>}
              {delivery && <p className="mt-2 text-xs font-bold">Delivering to {order.address?.address}</p>}
            </div>
          )}

          {(open || order.status === 'completed') && <Timeline order={order} />}
        </section>

        {order.status === 'completed' && !order.rating && (
          <section className="card rounded-3xl bg-primary p-5 text-center">
            <h2 className="font-extrabold">How was it?</h2>
            <p className="mb-2 text-xs text-lText">Your rating helps others trust good shops.</p>
            <StarRating value={stars} onChange={setStars} />
            {stars > 0 && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="overflow-hidden text-left">
                <Field name="comment" label="Anything to add? (optional)" maxLength={300} value={comment} onChange={(event) => setComment(event.target.value)} className="mt-3 mb-3" />
                <Button label="Send rating" loading={busy} action={() => run(() => rateOrder(order._id, { stars, comment }))} />
              </motion.div>
            )}
          </section>
        )}

        {order.rating && (
          <p className="rounded-3xl bg-primary p-4 text-center text-sm font-bold">
            You rated this <Stars count={order.rating.stars} />
          </p>
        )}

        <section className="card rounded-3xl bg-primary p-4">
          <div className="flex items-center gap-3">
            <Avatar photo={shop.logo} name={shop.name} icon8={businessType(shop.category).icon8} className="h-12 w-12 text-2xl" />
            <Link to={`/shop/${shop._id}`} className="min-w-0 flex-1">
              <p className="truncate font-extrabold">{shop.name}</p>
              <p className="truncate text-xs text-lText">{[shop.place?.address, shop.place?.city].filter(Boolean).join(', ')}</p>
            </Link>
            {shop.phone && (
              <a href={`tel:${shop.phone}`} aria-label={`Call ${shop.name}`} className="flex h-11 w-11 items-center justify-center rounded-2xl bg-card">
                <Phone size={19} />
              </a>
            )}
          </div>
          {!delivery && open && (
            <>
              {shop.pickupNote && <p className="mt-3 rounded-2xl bg-card p-3 text-xs"><Icon8 name="note" size={16} /> {shop.pickupNote}</p>}
              <MiniMap place={shop.place} className="mt-3 h-36" />
              <a href={directionsUrl(shop.place)} target="_blank" rel="noreferrer" className="buttonSolid mt-3 flex h-12 items-center justify-center gap-2 rounded-2xl text-sm font-extrabold text-primary">
                <Navigation size={17} /> Get directions
              </a>
            </>
          )}
        </section>

        <section className="card rounded-3xl bg-primary p-4 text-sm">
          <h2 className="mb-2 font-extrabold">Your order</h2>
          <ul className="space-y-1.5">
            {order.items.map((item) => (
              <li key={item.listing} className="flex justify-between gap-3">
                <span>
                  {item.title} <span className="text-lText">({formatQuantity(item.quantity, item.unit)})</span>
                </span>
                <span className="font-bold">{item.price === 0 ? 'Free' : formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
            {order.deliveryFee > 0 && (
              <li className="flex justify-between gap-3">
                <span>Delivery</span>
                <span className="font-bold">{formatPrice(order.deliveryFee)}</span>
              </li>
            )}
          </ul>
          <div className="mt-2 flex justify-between border-t border-border pt-2 text-base font-extrabold">
            <span>{order.total === 0 ? 'Total' : 'Total (cash)'}</span>
            <span>{order.total === 0 ? 'Free' : formatPrice(order.total)}</span>
          </div>
          {order.savings > 0 && <p className="mt-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">You saved {formatPrice(order.savings)}</p>}
          {order.note && <p className="mt-2 text-xs text-lText">Your note: {order.note}</p>}
        </section>

        {['placed', 'accepted'].includes(order.status) && <Button variant="danger" size="medium" label="Cancel order" action={() => setCancelOpen(true)} className="w-full" />}
      </div>

      <Sheet
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Cancel this order?"
        subtitle="The food goes back for someone else."
        size="small"
        footer={
          <div className="flex gap-2">
            <Button variant="outline" label="Keep it" action={() => setCancelOpen(false)} />
            <Button variant="danger" label="Cancel order" loading={busy} action={() => run(() => updateOrderStatus(order._id, { status: 'cancelled', reason }))} />
          </div>
        }
      >
        <Chips label="Why?" options={reasons.map((value) => ({ value, label: value }))} value={reason} onChange={setReason} />
      </Sheet>
    </div>
  );
};

export default OrderDetail;
