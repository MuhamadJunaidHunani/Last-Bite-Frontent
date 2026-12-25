import clsx from 'clsx';
import { motion } from 'framer-motion';
import { Bell, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getMyListings } from '../../Apis/Listing';
import { getStats, updateProfile } from '../../Apis/User';
import Avatar from '../../Components/Cards/Avatar';
import ListingCard from '../../Components/Cards/ListingCard';
import Rating from '../../Components/Cards/Rating';
import SellerOrderCard from '../../Components/Cards/SellerOrderCard';
import IconButton from '../../Components/Controls/IconButton';
import Switch from '../../Components/Controls/Switch';
import ThemeToggle from '../../Components/Controls/ThemeToggle';
import { RowSkeletons } from '../../Components/Loaders/Skeleton';
import EndListingSheet from '../../Components/Popups/EndListingSheet';
import { businessType } from '../../Enums/BusinessTypes';
import { OPEN_STATUSES } from '../../Enums/OrderStatus';
import { formatPrice } from '../../Helpers/Format';
import getErrorMessage from '../../Helpers/GetErrorMessage';
import { listingState } from '../../Helpers/Listing';
import useLiveData from '../../Helpers/UseLiveData';
import useNow from '../../Helpers/UseNow';
import { setUser } from '../../Redux/Slices/UserSlice';
import { lift } from '../../Utils/Motion';
import Icon8 from '../../Components/Cards/Icon8';

const MotionLink = motion.create(Link);

const quickActions = [
  { to: '/seller/new?type=surprise', icon8: 'gift', title: 'Surprise bag', text: 'Closing soon? 30 seconds', className: 'buttonSolid text-primary' },
  { to: '/seller/new?type=donate', icon8: 'donate', title: 'Donate', text: 'Share leftovers free', className: 'bg-card' },
  { to: '/seller/new', icon8: 'plus', title: 'Sell food', text: 'Any item, any amount', className: 'bg-primary card' },
];

const Dashboard = () => {
  const user = useSelector((state) => state.user.user);
  const { orders, reloadOrders, unread } = useOutletContext();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const now = useNow(30000);
  const { data: stats } = useLiveData(getStats, 20000, `stats:${user._id}`);
  const { data: listings, reload } = useLiveData(getMyListings, 20000, `mine:${user._id}`);
  const [switching, setSwitching] = useState(false);
  const [ending, setEnding] = useState(null);

  const { business } = user;
  const type = businessType(business.category);
  const rating = business.ratingCount ? Math.round((business.ratingSum / business.ratingCount) * 10) / 10 : null;
  const waiting = (orders ?? []).filter((order) => OPEN_STATUSES.includes(order.status));
  const live = (listings ?? []).filter((listing) => listingState(listing, now) === 'live');

  const setTaking = async (taking) => {
    try {
      setSwitching(true);
      const response = await updateProfile({ business: { paused: !taking } });
      dispatch(setUser(response.data));
      toast.success(taking ? 'You are taking orders again' : 'Your food is hidden for now');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSwitching(false);
    }
  };

  const tiles = [
    { label: 'Live posts', value: live.length, icon8: 'megaphone', to: '/seller/listings' },
    { label: 'Open orders', value: waiting.length, icon8: 'receipt', to: '/seller/orders' },
    { label: 'Items rescued', value: stats?.meals ?? '–', icon8: 'takeaway' },
    { label: 'Earned', value: stats ? formatPrice(stats.earned) : '–', icon8: 'wallet' },
    { label: 'Donated', value: stats?.donated ?? '–', icon8: 'donate' },
    { label: 'Rating', value: rating ? rating.toFixed(1) : 'New', icon8: 'star' },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 pb-4 sm:px-6">
      <header className="flex items-center gap-3 pt-4 lg:pt-6">
        <Link to="/seller/shop">
          <Avatar photo={business.logo} name={business.name} icon8={type.icon8} className="h-13 w-13 text-2xl" />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-extrabold">{business.name}</h1>
          <p className="flex items-center gap-1.5 text-xs text-lText">
            {type.label} · {user.location?.city} · <Rating value={rating} />
          </p>
        </div>
        <div className="flex gap-2 lg:hidden">
          <ThemeToggle className="!h-11 !w-11 !rounded-2xl" />
          <IconButton label="Notifications" count={unread} onClick={() => navigate('/seller/notifications')}>
            <Bell size={19} />
          </IconButton>
        </div>
      </header>

      <motion.section layout className={clsx('mt-4 rounded-3xl border-2 p-4', business.paused ? 'border-red-400/60 bg-red-500/5' : 'border-accent/40 bg-primary')}>
        <Switch checked={!business.paused} onChange={setTaking} disabled={switching} label={
            <>
              <Icon8 name={business.paused ? 'pause' : 'done'} size={18} /> {business.paused ? 'Paused: buyers cannot order' : 'Open: taking orders'}
            </>
          } description={business.paused ? 'Switch on when you are ready.' : 'Switch off when you are busy or closed.'} />
      </motion.section>

      <section aria-label="Share something" className="mt-4 grid grid-cols-3 gap-2">
        {quickActions.map((action) => (
          <MotionLink key={action.to} {...lift} to={action.to} className={clsx('rounded-3xl p-3 sm:p-4', action.className)}>
            <Icon8 name={action.icon8} size={34} />
            <span className="mt-2 block text-sm leading-tight font-extrabold">{action.title}</span>
            <span className="block text-[11px] leading-tight opacity-75">{action.text}</span>
          </MotionLink>
        ))}
      </section>

      <section aria-label="Numbers" className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {tiles.map((tile) => {
          const content = (
            <>
              <Icon8 name={tile.icon8} size={22} />
              <span className="mt-1 block truncate text-lg leading-tight font-extrabold">{tile.value}</span>
              <span className="block text-[11px] text-lText">{tile.label}</span>
            </>
          );
          return tile.to ? (
            <Link key={tile.label} to={tile.to} className="card rounded-2xl bg-primary p-3">
              {content}
            </Link>
          ) : (
            <div key={tile.label} className="card rounded-2xl bg-primary p-3">
              {content}
            </div>
          );
        })}
      </section>

      {waiting.length > 0 && (
        <section className="mt-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-extrabold">Orders waiting for you</h2>
            <Link to="/seller/orders" className="flex items-center text-sm font-bold text-accent">
              All <ChevronRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {waiting.slice(0, 4).map((order) => (
              <SellerOrderCard key={order._id} order={order} onChanged={reloadOrders} />
            ))}
          </div>
        </section>
      )}

      <section className="mt-6">
        <h2 className="mb-3 text-lg font-extrabold">Live now</h2>
        {!listings && <RowSkeletons count={2} />}
        {listings && live.length === 0 && (
          <div className="rounded-3xl border-2 border-dashed border-border p-6 text-center">
            <Icon8 name="clock" size={36} />
            <p className="mt-2 font-extrabold">Nothing on offer right now</p>
            <p className="text-sm text-lText">{listings.length ? 'Post again from My food with two taps.' : 'Your first post takes about a minute.'}</p>
            <Link to={listings.length ? '/seller/listings' : '/seller/new'} className="buttonSolid mt-3 inline-flex h-11 items-center rounded-2xl px-6 text-sm font-extrabold text-primary">
              {listings.length ? 'Open My food' : 'Share your first food'}
            </Link>
          </div>
        )}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {live.map((listing) => (
            <ListingCard key={listing._id} listing={listing} now={now} onEnd={setEnding} />
          ))}
        </div>
      </section>

      <EndListingSheet listing={ending} onClose={() => setEnding(null)} onEnded={reload} />
    </div>
  );
};

export default Dashboard;
