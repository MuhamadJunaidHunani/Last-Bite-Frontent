import clsx from 'clsx';
import { motion } from 'framer-motion';
import { Bell, Boxes, ClipboardList, LayoutDashboard, LogOut, Plus, Store } from 'lucide-react';
import { Suspense, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { getOrders } from '../../Apis/Order';
import { businessType } from '../../Enums/BusinessTypes';
import { OPEN_STATUSES } from '../../Enums/OrderStatus';
import useLiveData from '../../Helpers/UseLiveData';
import useNotifications from '../../Helpers/UseNotifications';
import { setLogout } from '../../Redux/Slices/UserSlice';
import { pageVariants, spring } from '../../Utils/Motion';
import Avatar from '../Cards/Avatar';
import ThemeToggle from '../Controls/ThemeToggle';
import Loader from '../Loaders/Loader';
import Brand from './Brand';

const links = [
  { to: '/seller', label: 'Home', long: 'Dashboard', Icon: LayoutDashboard, end: true },
  { to: '/seller/orders', label: 'Orders', Icon: ClipboardList, orders: true },
  { to: '/seller/listings', label: 'My food', Icon: Boxes },
  { to: '/seller/shop', label: 'Shop', long: 'Shop settings', Icon: Store },
];

const Count = ({ value, className }) =>
  value > 0 && (
    <motion.span key={value} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={spring} className={clsx('flex h-5 min-w-5 items-center justify-center rounded-full bg-highlight px-1 text-[11px] font-extrabold text-[#1b1d17]', className)}>
      {value}
    </motion.span>
  );

const Sidebar = ({ openOrders, unread }) => {
  const user = useSelector((state) => state.user.user);
  const dispatch = useDispatch();

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border bg-primary p-4 lg:flex">
      <Link to="/seller" className="px-2 py-1">
        <Brand small />
      </Link>

      <Link to="/seller/new" className="buttonSolid mt-6 flex h-12 items-center justify-center gap-2 rounded-2xl text-sm font-extrabold text-primary">
        <Plus size={18} /> Share food
      </Link>

      <nav aria-label="Main" className="mt-5 space-y-1">
        {links.map(({ to, label, long, Icon, end, orders }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => clsx('flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-bold', isActive ? 'bg-card' : 'text-lText hover:bg-card/60')}>
            <Icon size={19} />
            {long ?? label}
            {orders && <Count value={openOrders} className="ml-auto" />}
          </NavLink>
        ))}
        <NavLink to="/seller/notifications" className={({ isActive }) => clsx('flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-bold', isActive ? 'bg-card' : 'text-lText hover:bg-card/60')}>
          <Bell size={19} />
          Notifications
          <Count value={unread} className="ml-auto" />
        </NavLink>
      </nav>

      <div className="mt-auto flex items-center gap-3 rounded-2xl bg-card p-3">
        <Avatar photo={user.business.logo} name={user.business.name} emoji={businessType(user.business.category).emoji} className="h-10 w-10 !bg-primary text-xl" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-extrabold">{user.business.name}</p>
          <p className="truncate text-xs text-lText">{user.name}</p>
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between">
        <button type="button" onClick={() => dispatch(setLogout())} className="flex items-center gap-2 rounded-xl px-2 py-2 text-sm font-bold text-lText cursor-pointer hover:text-red-500">
          <LogOut size={17} /> Log out
        </button>
        <ThemeToggle />
      </div>
    </aside>
  );
};

const TabBar = ({ openOrders }) => {
  const tab = ({ to, label, Icon, end, orders }) => (
    <NavLink key={to} to={to} end={end} className={({ isActive }) => clsx('relative flex min-w-14 flex-col items-center gap-0.5 text-[10px] font-bold', isActive ? 'text-accent' : 'text-lText')}>
      <Icon size={22} />
      {label}
      {orders && <Count value={openOrders} className="absolute -top-2 right-1" />}
    </NavLink>
  );

  return (
    <nav aria-label="Main" className="barShadow fixed inset-x-0 bottom-0 z-30 flex h-[4.5rem] items-center justify-around rounded-t-[1.75rem] bg-primary px-2 lg:hidden">
      {links.slice(0, 2).map(tab)}
      <Link to="/seller/new" aria-label="Share food" className="buttonSolid relative -mt-7 flex h-15 w-15 items-center justify-center rounded-full border-4 border-background text-primary">
        <Plus size={28} />
      </Link>
      {links.slice(2).map(tab)}
    </nav>
  );
};

const SellerLayout = () => {
  const user = useSelector((state) => state.user.user);
  const { pathname } = useLocation();
  const news = useNotifications();
  const { data: orders, reload: reloadOrders } = useLiveData(getOrders, 10000, `orders:${user._id}`);
  const openOrders = (orders ?? []).filter((order) => OPEN_STATUSES.includes(order.status)).length;
  // Forms have their own button at the bottom
  const focused = pathname === '/seller/new' || pathname.endsWith('/edit');
  const latestNews = news.items?.[0]?._id;

  // A new message usually means an order changed
  useEffect(() => {
    if (latestNews) reloadOrders();
  }, [latestNews, reloadOrders]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="lg:flex">
      <Sidebar openOrders={openOrders} unread={news.unread} />
      <div className={clsx('min-w-0 flex-1', !focused && 'pb-24 lg:pb-8')}>
        <motion.main key={pathname} variants={pageVariants} initial="hidden" animate="visible">
          <Suspense fallback={<Loader />}>
            <Outlet context={{ ...news, orders, reloadOrders }} />
          </Suspense>
        </motion.main>
      </div>
      {!focused && <TabBar openOrders={openOrders} />}
    </div>
  );
};

export default SellerLayout;
