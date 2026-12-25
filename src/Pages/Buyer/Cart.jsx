import { motion } from 'framer-motion';
import { Banknote, MessageSquare, Navigation, Phone, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { placeOrder } from '../../Apis/Order';
import { getShop } from '../../Apis/Shop';
import { updateProfile } from '../../Apis/User';
import EmptyState from '../../Components/Cards/EmptyState';
import FoodImage from '../../Components/Cards/FoodImage';
import Button from '../../Components/Controls/Button';
import Segmented from '../../Components/Controls/Segmented';
import Stepper from '../../Components/Controls/Stepper';
import Field from '../../Components/Forms/Field';
import LocationFields from '../../Components/Forms/LocationFields';
import ScreenHeader from '../../Components/Layout/ScreenHeader';
import Loader from '../../Components/Loaders/Loader';
import { clockAndDay, formatPrice, priceLabel, timeLeft } from '../../Helpers/Format';
import getErrorMessage from '../../Helpers/GetErrorMessage';
import { directionsUrl, toLocation } from '../../Helpers/Location';
import useNow from '../../Helpers/UseNow';
import { isPhone, validateLocation } from '../../Helpers/Validate';
import { clearCart, selectCartTotal, setCartQuantity, syncCart } from '../../Redux/Slices/CartSlice';
import { setUser } from '../../Redux/Slices/UserSlice';
import { store } from '../../Redux/Store';
import Icon8 from '../../Components/Cards/Icon8';

const noteIdeas = ['Call me when it is ready', 'Please pack it well', 'I may be 10 minutes late'];

const Card = ({ title, children }) => (
  <section className="card rounded-3xl bg-primary p-4">
    {title && <h2 className="mb-3 text-sm font-extrabold">{title}</h2>}
    {children}
  </section>
);

const Line = ({ label, value, strong, good }) => (
  <div className={`flex justify-between gap-3 ${strong ? 'text-base font-extrabold' : 'text-sm'} ${good ? 'font-bold text-emerald-700 dark:text-emerald-300' : ''}`}>
    <span className={strong || good ? '' : 'text-lText'}>{label}</span>
    <span>{value}</span>
  </div>
);

const Cart = () => {
  const user = useSelector((state) => state.user.user);
  const { shop, items } = useSelector((state) => state.cart);
  const subtotal = useSelector(selectCartTotal);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [details, setDetails] = useState(null);
  const [fulfillment, setFulfillment] = useState('pickup');
  const [address, setAddress] = useState(() => ({ address: '', city: '', lat: null, lng: null, ...user.location }));
  const [phone, setPhone] = useState(user.phone ?? '');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState({});
  const [placing, setPlacing] = useState(false);
  const [done, setDone] = useState(false);
  const now = useNow(30000);
  const shopId = shop?._id;

  // Brings the bag up to date: prices, stock and anything that has gone
  useEffect(() => {
    if (!shopId) return;
    let active = true;

    getShop(shopId)
      .then(({ data }) => {
        if (!active) return;
        setDetails(data);
        // A closed shop may open again, so its food stays in the bag
        if (data.paused) return;
        const gone = store.getState().cart.items.filter((item) => !data.listings.some((entry) => entry._id === item.listing._id));
        if (gone.length) toast.info(`${gone[0].listing.title} is no longer available`);
        dispatch(syncCart(data.listings));
      })
      .catch((error) => active && toast.error(getErrorMessage(error)));

    return () => {
      active = false;
    };
  }, [shopId, dispatch]);

  if (done) return <Loader />;

  if (!items.length) {
    return (
      <>
        <ScreenHeader title="Your rescue bag" />
        <EmptyState icon8="bag" title="Nothing in your bag yet" text="Reserve some food and it will wait here until you confirm." action={<Button size="medium" label="Find food" action={() => navigate('/browse')} />} />
      </>
    );
  }

  const canDeliver = Boolean(details?.delivery?.enabled) && items.every((item) => item.listing.delivery);
  const delivering = fulfillment === 'delivery' && canDeliver;
  const fee = delivering ? details.delivery.fee : 0;
  const savings = items.reduce((total, { listing, quantity }) => total + Math.max((listing.originalPrice ?? listing.price) - listing.price, 0) * quantity, 0);
  const total = subtotal + fee;
  const readyFrom = new Date(Math.max(...items.map((item) => new Date(item.listing.availableFrom))));
  const collectBy = new Date(Math.min(...items.map((item) => new Date(item.listing.availableUntil))));
  const later = readyFrom > now;

  const setField = (name, value) => {
    setAddress((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const order = async () => {
    const found = delivering ? validateLocation(address, { needsAddress: true }) : {};
    if (!isPhone(phone)) found.phone = 'Enter a phone number the shop can call';
    setErrors(found);
    if (Object.keys(found).length) return toast.info('Please check the highlighted fields', { toastId: 'checkout' });

    try {
      setPlacing(true);
      const response = await placeOrder({
        items: items.map(({ listing, quantity }) => ({ listing: listing._id, quantity })),
        fulfillment: delivering ? 'delivery' : 'pickup',
        phone,
        note,
        ...(delivering && { address: toLocation(address) }),
      });
      // Remember the number for next time
      if (!user.phone) updateProfile({ phone }).then((saved) => dispatch(setUser(saved.data))).catch(() => {});
      setDone(true);
      dispatch(clearCart());
      navigate(`/orders/${response.data._id}?new=1`, { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
      setPlacing(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col lg:min-h-[calc(100vh-4rem)]">
      <ScreenHeader title="Your rescue bag" subtitle={shop.name} className="max-w-5xl" />

      {details?.paused && <p className="mx-4 mb-3 rounded-2xl bg-red-500/10 p-3 text-center text-sm font-bold text-red-600 sm:mx-6"><Icon8 name="pause" size={16} /> {shop.name} is not taking orders right now. Your bag is kept.</p>}

      <div className="mx-auto w-full max-w-5xl flex-1 space-y-3 px-4 pb-6 sm:px-6 lg:grid lg:grid-cols-[1.3fr_1fr] lg:items-start lg:gap-4 lg:space-y-0">
        <div className="space-y-3">
          <Card>
            <ul className="divide-y divide-border">
              {items.map(({ listing, quantity }) => (
                <motion.li layout key={listing._id} className="flex gap-3 py-3 first:pt-0">
                  <FoodImage photo={listing.photo} type={listing.category} alt={listing.title} className="h-16 w-16 shrink-0 rounded-2xl" iconSize={36} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold">{listing.title}</p>
                    <p className="text-xs text-lText">{priceLabel(listing)} each</p>
                    <div className="mt-2 flex items-center justify-between">
                      <Stepper value={quantity} min={0} max={Math.min(listing.maxPerOrder, listing.remaining)} onChange={(value) => value !== '' && dispatch(setCartQuantity({ id: listing._id, quantity: Number(value) }))} />
                      <span className="text-sm font-extrabold">{listing.price === 0 ? 'Free' : formatPrice(listing.price * quantity)}</span>
                    </div>
                  </div>
                  <button type="button" aria-label={`Remove ${listing.title}`} onClick={() => dispatch(setCartQuantity({ id: listing._id, quantity: 0 }))} className="h-8 w-8 shrink-0 text-lText cursor-pointer hover:text-red-500">
                    <Trash2 size={17} />
                  </button>
                </motion.li>
              ))}
            </ul>
            <Link to={`/shop/${shop._id}`} className="mt-2 flex items-center gap-1.5 text-sm font-bold text-accent">
              <Plus size={16} /> Add more from {shop.name}
            </Link>
          </Card>

          <Card title="How do you want it?">
            <Segmented label="Pickup or delivery" value={delivering ? 'delivery' : 'pickup'} onChange={setFulfillment} options={[{ value: 'pickup', label: <><Icon8 name="walking" size={18} /> Pick it up</> }, { value: 'delivery', label: <><Icon8 name="scooter" size={18} /> Delivery</>, disabled: !canDeliver }]} />
            {!canDeliver && details && <p className="mt-2 text-xs text-lText">{details.delivery?.enabled ? 'Something in your bag can only be picked up, or you are too far for delivery.' : 'This shop does not deliver.'}</p>}

            <div className="mt-3 rounded-2xl bg-card p-3 text-sm">
              <p className="font-extrabold">
                {delivering ? 'Delivery' : 'Collect'} {later ? `from ${clockAndDay(readyFrom, now)}` : `by ${clockAndDay(collectBy, now)}`}
              </p>
              <p className="text-xs text-lText">{later ? `Until ${clockAndDay(collectBy, now)}` : `That is ${timeLeft(collectBy, now)} from now`}</p>
              {!delivering && details?.place && (
                <>
                  <p className="mt-2 text-xs">{details.place.approximate ? `${details.place.city}. The exact address appears once you order.` : [details.place.address, details.place.city].filter(Boolean).join(', ')}</p>
                  {!details.place.approximate && (
                    <a href={directionsUrl(details.place)} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-accent">
                      <Navigation size={13} /> Directions
                    </a>
                  )}
                </>
              )}
            </div>

            {delivering && (
              <div className="mt-4 space-y-4">
                <LocationFields value={address} onChange={setField} errors={errors} addressLabel="Delivery address" mapClass="h-40" />
              </div>
            )}
          </Card>

          <Card title="Contact and notes">
            <div className="space-y-3">
              <Field name="phone" type="tel" label="Your phone" autoComplete="tel" prefix={<Phone size={17} />} value={phone} onChange={(event) => { setPhone(event.target.value); setErrors((current) => ({ ...current, phone: undefined })); }} error={errors.phone} />
              <Field name="note" label="Note to the shop (optional)" prefix={<MessageSquare size={17} />} maxLength={300} value={note} onChange={(event) => setNote(event.target.value)} />
              <div className="flex flex-wrap gap-1.5">
                {noteIdeas.map((idea) => (
                  <button key={idea} type="button" onClick={() => setNote(idea)} className="rounded-full border border-border px-2.5 py-1 text-xs cursor-pointer hover:bg-card">
                    {idea}
                  </button>
                ))}
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-3 lg:sticky lg:top-36">
          <Card title="Payment">
            <div className="flex items-center gap-3 rounded-2xl border-2 border-accent p-3">
              <Banknote size={22} className="text-accent" />
              <div>
                <p className="text-sm font-extrabold">{total === 0 ? 'Nothing to pay' : `Cash on ${delivering ? 'delivery' : 'pickup'}`}</p>
                <p className="text-xs text-lText">{total === 0 ? 'This food is shared for free.' : 'Pay the shop when you get your food.'}</p>
              </div>
            </div>
          </Card>

          <Card title="Summary">
            <div className="space-y-1.5">
              <Line label="Food" value={subtotal === 0 ? 'Free' : formatPrice(subtotal)} />
              {delivering && <Line label="Delivery" value={fee ? formatPrice(fee) : 'Free'} />}
              {savings > 0 && <Line good label="You save" value={formatPrice(savings)} />}
              <div className="border-t border-border pt-2">
                <Line strong label="Total" value={total === 0 ? 'Free' : formatPrice(total)} />
              </div>
            </div>
          </Card>
        </div>
      </div>

      <div className="barLine sticky bottom-0 z-20 bg-primary px-4 py-3">
        <div className="mx-auto max-w-5xl lg:max-w-xl">
          <Button label={total === 0 ? 'Reserve free food' : `Place order · ${formatPrice(total)}`} action={order} loading={placing} disabled={details?.paused} />
        </div>
      </div>
    </div>
  );
};

export default Cart;
