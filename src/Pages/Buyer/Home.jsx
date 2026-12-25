import clsx from 'clsx';
import { motion } from 'framer-motion';
import { Bell, ChevronDown, ChevronRight, MapPin, Search, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { getListings } from '../../Apis/Listing';
import { getOrders } from '../../Apis/Order';
import EmptyState from '../../Components/Cards/EmptyState';
import FoodCard from '../../Components/Cards/FoodCard';
import Rail from '../../Components/Cards/Rail';
import ShopCard from '../../Components/Cards/ShopCard';
import Button from '../../Components/Controls/Button';
import IconButton from '../../Components/Controls/IconButton';
import ThemeToggle from '../../Components/Controls/ThemeToggle';
import Chips from '../../Components/Forms/Chips';
import { CardSkeletons } from '../../Components/Loaders/Skeleton';
import FilterSheet from '../../Components/Popups/FilterSheet';
import LocationSheet from '../../Components/Popups/LocationSheet';
import { CATEGORIES } from '../../Enums/Categories';
import { OPEN_STATUSES, STATUS } from '../../Enums/OrderStatus';
import { parseFilters, toQuery } from '../../Helpers/Filters';
import useLiveData from '../../Helpers/UseLiveData';
import useNow from '../../Helpers/UseNow';
import { itemVariants, lift, listVariants } from '../../Utils/Motion';

const fetchListings = () => getListings();
const MotionLink = motion.create(Link);

const quickChoices = [
  { value: 'all', label: 'All' },
  { value: 'now', label: 'Pick up now', emoji: '⚡' },
  { value: 'free', label: 'Free', emoji: '🤲' },
  { value: 'delivery', label: 'Delivery', emoji: '🛵' },
  { value: 'halal', label: 'Halal', emoji: '☪️' },
  { value: 'cheap', label: 'Under Rs 300', emoji: '💸' },
];

const matches = {
  all: () => true,
  now: (item, now) => new Date(item.availableFrom) <= now,
  free: (item) => item.price === 0,
  delivery: (item) => item.delivery,
  halal: (item) => item.tags.includes('halal'),
  cheap: (item) => item.price <= 300,
};

const banners = [
  { to: '/browse?mode=donate', emoji: '🤲', title: 'Free food near you', text: 'From halls, homes and kitchens', className: 'bg-card' },
  { to: '/browse?category=surprise', emoji: '🎁', title: 'Surprise bags', text: 'Bakery and restaurant picks for much less', className: 'buttonSolid text-primary' },
  { to: '/browse?endsWithin=60&sort=ending', emoji: '⏰', title: 'Last hour deals', text: 'Collect before closing time', className: 'bg-highlight text-[#1b1d17]' },
];

// The most useful thing first: an order that still needs collecting
const ActiveOrder = ({ order }) => (
  <MotionLink {...lift} to={`/orders/${order._id}`} className="softShadow mt-4 flex items-center gap-3 rounded-3xl border-2 border-accent bg-primary p-3">
    <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-2xl bg-card text-2xl">
      {STATUS[order.status].emoji}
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
  return [...shops.values()];
};

const Home = () => {
  const user = useSelector((state) => state.user.user);
  const { unread } = useOutletContext();
  const navigate = useNavigate();
  const now = useNow(30000);
  const [locationOpen, setLocationOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [quick, setQuick] = useState('all');

  const { data: listings, reload } = useLiveData(fetchListings, 30000, `home:${user._id}`);
  const { data: orders } = useLiveData(getOrders, 15000, `orders:${user._id}`);
  const activeOrder = orders?.find((order) => OPEN_STATUSES.includes(order.status));

  const place = user.location?.address || user.location?.city;
  const ending = (listings ?? []).filter((item) => new Date(item.availableFrom) <= now && new Date(item.availableUntil) - now < 6 * 3600000).sort((a, b) => new Date(a.availableUntil) - new Date(b.availableUntil));
  const rails = [
    { title: '⏳ Ending soon', subtitle: 'Save these before they are gone', to: '/browse?sort=ending', items: ending },
    { title: '🤲 Free to collect', subtitle: 'Shared, no payment needed', to: '/browse?mode=donate', items: (listings ?? []).filter((item) => item.mode === 'donate') },
    { title: '🎁 Surprise bags', subtitle: 'A mix of today’s unsold favourites', to: '/browse?category=surprise', items: (listings ?? []).filter((item) => item.category === 'surprise') },
    { title: '🔥 Half price or better', to: '/browse?minDiscount=50&mode=sell&sort=discount', items: (listings ?? []).filter((item) => item.mode === 'sell' && item.discount >= 50) },
  ];
  const shops = shopsFrom(listings ?? []);
  const grid = (listings ?? []).filter((item) => matches[quick](item, now));

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <header className="flex items-center gap-3 pt-4 lg:pt-6">
        <button type="button" onClick={() => setLocationOpen(true)} className="min-w-0 flex-1 text-left cursor-pointer">
          <span className="flex items-center gap-1 text-[11px] font-bold tracking-wide text-lText uppercase">
            Food near <ChevronDown size={13} />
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
        Rescue good food
        <br />
        <span className="text-accent">before it’s gone.</span>
      </h1>

      <div className="mt-4 flex gap-2">
        <Link to="/browse?focus=1" className="softShadow flex h-13 flex-1 items-center gap-3 rounded-2xl bg-primary px-4 text-sm text-lText">
          <Search size={19} />
          Search biryani, bread, milk, shops...
        </Link>
        <motion.button type="button" whileTap={{ scale: 0.92 }} onClick={() => setFiltersOpen(true)} aria-label="Filters" className="buttonSolid flex h-13 w-13 items-center justify-center rounded-2xl text-primary cursor-pointer">
          <SlidersHorizontal size={20} />
        </motion.button>
      </div>

      {activeOrder && <ActiveOrder order={activeOrder} />}

      <nav aria-label="Food types" className="noScrollbar -mx-4 mt-5 flex gap-3 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6">
        {CATEGORIES.filter((item) => item.value !== 'other').map((item) => (
          <MotionLink key={item.value} {...lift} to={`/browse?category=${item.value}`} className="flex w-[4.5rem] shrink-0 flex-col items-center gap-1.5">
            <span aria-hidden="true" className="softShadow flex h-16 w-16 items-center justify-center rounded-full bg-primary text-3xl">
              {item.emoji}
            </span>
            <span className="text-center text-[11px] leading-tight font-bold">{item.label}</span>
          </MotionLink>
        ))}
      </nav>

      <div className="noScrollbar -mx-4 mt-5 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:grid lg:grid-cols-3 lg:overflow-visible">
        {banners.map((banner) => (
          <MotionLink key={banner.to} {...lift} to={banner.to} className={clsx('flex w-[82%] shrink-0 snap-start items-center justify-between gap-3 rounded-3xl p-5 sm:w-80 lg:w-auto', banner.className)}>
            <span>
              <span className="block text-lg leading-tight font-extrabold">{banner.title}</span>
              <span className="mt-0.5 block text-xs opacity-80">{banner.text}</span>
              <span className="mt-3 inline-flex items-center gap-0.5 text-xs font-extrabold">
                Explore <ChevronRight size={14} />
              </span>
            </span>
            <span aria-hidden="true" className="text-5xl">
              {banner.emoji}
            </span>
          </MotionLink>
        ))}
      </div>

      {!listings && (
        <div className="mt-8">
          <CardSkeletons />
        </div>
      )}

      {listings?.length === 0 && (
        <EmptyState
          emoji="🍽️"
          title="Nothing near you right now"
          text="Food is posted through the day, especially around closing time. Check again soon or try another area."
          action={
            <>
              <Button size="medium" label="Change location" action={() => setLocationOpen(true)} />
              <Button size="medium" variant="outline" label="Check again" action={reload} />
            </>
          }
        />
      )}

      {rails.map(
        (rail) =>
          rail.items.length > 0 && (
            <Rail key={rail.title} title={rail.title} subtitle={rail.subtitle} to={rail.to}>
              {rail.items.slice(0, 10).map((item) => (
                <FoodCard key={item._id} listing={item} className="w-60 shrink-0 snap-start" />
              ))}
            </Rail>
          )
      )}

      {shops.length > 0 && (
        <Rail title="🏪 Shops near you">
          {shops.slice(0, 12).map((entry) => (
            <ShopCard key={entry.shop._id} shop={entry.shop} distanceKm={entry.distanceKm} items={entry.items} className="w-64 shrink-0 snap-start" />
          ))}
        </Rail>
      )}

      {listings?.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-3 text-lg font-extrabold">All food near you</h2>
          <Chips label="Quick filters" hideLabel scroll options={quickChoices} value={quick} onChange={setQuick} />
          {grid.length === 0 ? (
            <p className="py-10 text-center text-sm text-lText">Nothing matches this right now.</p>
          ) : (
            <motion.div key={quick} variants={listVariants} initial="hidden" animate="visible" className="mt-4 grid grid-cols-1 gap-4 min-[430px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {grid.map((item) => (
                <motion.div key={item._id} variants={itemVariants}>
                  <FoodCard listing={item} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </section>
      )}

      <LocationSheet open={locationOpen} onClose={() => setLocationOpen(false)} onSaved={reload} />
      <FilterSheet open={filtersOpen} onClose={() => setFiltersOpen(false)} filters={parseFilters(new URLSearchParams())} onApply={(filters) => navigate(`/browse?${toQuery(filters)}`)} />
    </div>
  );
};

export default Home;
