import clsx from 'clsx';
import { motion } from 'framer-motion';
import { AlarmClock, Bell, Bike, ChevronDown, HandHeart, Leaf, MapPin, Navigation, Search, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { getListings } from '../../Apis/Listing';
import { getOrders } from '../../Apis/Order';
import { getStats } from '../../Apis/User';
import EmptyState from '../../Components/Cards/EmptyState';
import FoodRow from '../../Components/Cards/FoodRow';
import Rail from '../../Components/Cards/Rail';
import ShopCard from '../../Components/Cards/ShopCard';
import Button from '../../Components/Controls/Button';
import IconButton from '../../Components/Controls/IconButton';
import ThemeToggle from '../../Components/Controls/ThemeToggle';
import Chips from '../../Components/Forms/Chips';
import { RowSkeletons } from '../../Components/Loaders/Skeleton';
import FilterSheet from '../../Components/Popups/FilterSheet';
import LocationSheet from '../../Components/Popups/LocationSheet';
import { OPEN_STATUSES, STATUS } from '../../Enums/OrderStatus';
import { REASONS } from '../../Enums/Reasons';
import { parseFilters, toQuery } from '../../Helpers/Filters';
import { formatPrice } from '../../Helpers/Format';
import useLiveData from '../../Helpers/UseLiveData';
import useNow from '../../Helpers/UseNow';
import { itemVariants, lift, listVariants } from '../../Utils/Motion';
import Icon8 from '../../Components/Cards/Icon8';

const fetchListings = () => getListings();
const MotionLink = motion.create(Link);
const NEAR_KM = 3;

const quickChoices = [
  { value: 'all', label: 'All' },
  { value: 'near', label: 'Near me', icon: Navigation },
  { value: 'expiring', label: 'Expiring soon', icon: AlarmClock },
  { value: 'free', label: 'Free', icon: HandHeart },
  { value: 'delivery', label: 'Delivery', icon: Bike },
];

const matches = {
  all: () => true,
  near: (item) => item.distanceKm != null && item.distanceKm <= NEAR_KM,
  // Within a day, whether that is closing time or the date on the pack
  expiring: (item, now) => new Date(item.availableUntil) - now <= 24 * 3600000,
  free: (item) => item.price === 0,
  delivery: (item) => item.delivery,
};

// The most useful thing first: an order that still needs collecting
const ActiveOrder = ({ order }) => (
  <MotionLink {...lift} to={`/orders/${order._id}`} className="mt-4 flex items-center gap-3 rounded-2xl border-2 border-accent bg-primary p-3">
    <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-xl bg-card text-2xl">
      <Icon8 name={STATUS[order.status].icon8} size={26} />
    </span>
    <span className="min-w-0 flex-1">
      <span className="block text-sm font-extrabold">{STATUS[order.status].buyer}</span>
      <span className="block truncate text-xs text-lText">
        {order.seller.name} · {order.number}
      </span>
    </span>
    <span className="rounded-xl bg-card px-2.5 py-1 text-center text-[10px] font-bold text-lText">
      CODE
      <span className="block text-base leading-tight font-extrabold tracking-widest text-secondary">{order.code}</span>
    </span>
  </MotionLink>
);

const shopsFrom = (listings) => {
  const shops = new Map();
  for (const item of listings) {
    const entry = shops.get(item.seller._id) ?? { shop: item.seller, distanceKm: item.distanceKm, items: 0 };
    entry.items += 1;
    shops.set(item.seller._id, entry);
  }
  return [...shops.values()].sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
};

const Home = () => {
  const user = useSelector((state) => state.user.user);
  const { unread } = useOutletContext();
  const navigate = useNavigate();
  const now = useNow(30000);
  const [locationOpen, setLocationOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [quick, setQuick] = useState('all');
  const [reason, setReason] = useState('');

  const { data: listings, reload } = useLiveData(fetchListings, 30000, `home:${user._id}`);
  const { data: orders } = useLiveData(getOrders, 15000, `orders:${user._id}`);
  const { data: stats } = useLiveData(getStats, 60000, `stats:${user._id}`);
  const activeOrder = orders?.find((order) => OPEN_STATUSES.includes(order.status));

  const place = user.location?.address || user.location?.city;
  const reasons = REASONS.map((item) => ({ ...item, count: (listings ?? []).filter((food) => food.reason === item.value).length })).filter((item) => item.count > 0);
  const shown = (listings ?? [])
    .filter((item) => matches[quick](item, now) && (!reason || item.reason === reason))
    .sort((a, b) => (quick === 'near' ? a.distanceKm - b.distanceKm : new Date(a.availableUntil) - new Date(b.availableUntil)));
  const shops = shopsFrom(listings ?? []);
  const needsPin = quick === 'near' && user.location?.lat == null;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <header className="flex items-center gap-3 pt-4 lg:pt-6">
        <button type="button" onClick={() => setLocationOpen(true)} className="min-w-0 flex-1 text-left cursor-pointer">
          <span className="flex items-center gap-1 text-[11px] font-bold tracking-wide text-lText uppercase">
            Rescuing near <ChevronDown size={13} />
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin size={17} className="shrink-0 text-accent" />
            <span className="truncate text-base font-extrabold">{place || 'Set your location'}</span>
          </span>
        </button>
        <div className="flex gap-2 lg:hidden">
          <ThemeToggle className="!h-11 !w-11 !rounded-2xl" />
          <IconButton label="Notifications" count={unread} onClick={() => navigate('/notifications')}>
            <Bell size={19} />
          </IconButton>
        </div>
      </header>

      <h1 className="mt-5 text-[1.9rem] leading-[1.15] font-extrabold sm:text-4xl">
        Food that needs
        <br />
        <span className="text-accent">a home today.</span>
      </h1>
      <p className="mt-1.5 text-sm text-lText">Leftover, unsold and near-expiry food around you, before it is thrown away.</p>

      <div className="mt-4 flex gap-2">
        <Link to="/browse?focus=1" className="card flex h-13 flex-1 items-center gap-3 rounded-2xl bg-primary px-4 text-sm text-lText">
          <Search size={19} />
          Search roti, biryani, milk, places...
        </Link>
        <motion.button type="button" whileTap={{ scale: 0.92 }} onClick={() => setFiltersOpen(true)} aria-label="Filters" className="buttonSolid flex h-13 w-13 items-center justify-center rounded-2xl text-primary cursor-pointer">
          <SlidersHorizontal size={20} />
        </motion.button>
      </div>

      {activeOrder && <ActiveOrder order={activeOrder} />}

      {stats?.meals > 0 && (
        <Link to="/profile" className="mt-4 flex items-center gap-2.5 rounded-2xl bg-card px-4 py-3 text-sm">
          <Leaf size={18} className="shrink-0 text-accent" />
          <span>
            You have saved <strong>{stats.meals} items</strong> from the bin and <strong className="whitespace-nowrap">{formatPrice(stats.saved)}</strong>.
          </span>
        </Link>
      )}

      {reasons.length > 0 && (
        <section className="mt-5">
          <h2 className="text-sm font-extrabold">Why is it going cheap?</h2>
          <div className="noScrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6">
            {reasons.map(({ value, chip, count, Icon }) => (
              <motion.button
                key={value}
                type="button"
                whileTap={{ scale: 0.95 }}
                aria-pressed={reason === value}
                onClick={() => setReason((current) => (current === value ? '' : value))}
                className={clsx('flex w-[7.25rem] shrink-0 flex-col items-start gap-2 rounded-2xl border p-3 text-left cursor-pointer', reason === value ? 'border-secondary bg-secondary text-primary' : 'border-border bg-primary')}
              >
                <Icon size={20} className={reason === value ? '' : 'text-accent'} />
                <span className="text-xs leading-tight font-extrabold">{chip}</span>
                <span className="mt-auto text-[11px] opacity-70">
                  {count} {count === 1 ? 'post' : 'posts'}
                </span>
              </motion.button>
            ))}
          </div>
        </section>
      )}

      <section className="mt-5">
        <Chips label="Quick filters" hideLabel scroll options={quickChoices} value={quick} onChange={setQuick} />

        <div className="mt-4 mb-3 flex items-baseline justify-between gap-3">
          <h2 className="text-lg font-extrabold">{quick === 'near' ? `Within ${NEAR_KM} km of you` : 'Rescue these first'}</h2>
          {listings && <span className="shrink-0 text-xs text-lText">{quick === 'near' ? 'Nearest first' : 'Least time left first'}</span>}
        </div>

        {!listings && <RowSkeletons />}

        {listings?.length === 0 && (
          <EmptyState
            icon8="restaurant"
            title="Nothing to rescue near you right now"
            text="Food is posted through the day, especially around closing time. Check again soon or try another area."
            action={
              <>
                <Button size="medium" label="Change location" action={() => setLocationOpen(true)} />
                <Button size="medium" variant="outline" label="Check again" action={reload} />
              </>
            }
          />
        )}

        {needsPin ? (
          <div className="rounded-2xl border border-border bg-primary p-5 text-center">
            <p className="text-sm">Add your exact location to see what is near you.</p>
            <Button size="medium" label="Set my location" action={() => setLocationOpen(true)} className="mt-3" />
          </div>
        ) : (
          listings?.length > 0 && shown.length === 0 && <p className="py-10 text-center text-sm text-lText">Nothing matches this right now.</p>
        )}

        {!needsPin && shown.length > 0 && (
          <motion.div key={`${quick}-${reason}`} variants={listVariants} initial="hidden" animate="visible" className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {shown.map((item) => (
              <motion.div key={item._id} variants={itemVariants}>
                <FoodRow listing={item} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>

      {shops.length > 0 && (
        <Rail title="Places sharing near you">
          {shops.slice(0, 12).map((entry) => (
            <ShopCard key={entry.shop._id} shop={entry.shop} distanceKm={entry.distanceKm} items={entry.items} className="w-64 shrink-0 snap-start" />
          ))}
        </Rail>
      )}

      <LocationSheet open={locationOpen} onClose={() => setLocationOpen(false)} onSaved={reload} />
      <FilterSheet open={filtersOpen} onClose={() => setFiltersOpen(false)} filters={parseFilters(new URLSearchParams())} onApply={(filters) => navigate(`/browse?${toQuery(filters)}`)} />
    </div>
  );
};

export default Home;
