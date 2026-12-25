import clsx from 'clsx';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, ChevronRight, Compass, House, Receipt, ShoppingBag, UserRound } from 'lucide-react';
import { Suspense, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link, NavLink, Outlet, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { formatPrice } from '../../Helpers/Format';
import useNotifications from '../../Helpers/UseNotifications';
import { selectCartCount, selectCartTotal } from '../../Redux/Slices/CartSlice';
import { pageVariants, spring } from '../../Utils/Motion';
import Avatar from '../Cards/Avatar';
import IconButton from '../Controls/IconButton';
import ThemeToggle from '../Controls/ThemeToggle';
import Loader from '../Loaders/Loader';
import Brand from './Brand';
import CartProvider from './CartProvider';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/browse', label: 'Browse' },
  { to: '/explore', label: 'Map' },
  { to: '/orders', label: 'My orders' },
];

const tabs = [
  { to: '/', label: 'Home', Icon: House, end: true },
  { to: '/explore', label: 'Map', Icon: Compass },
  { to: '/cart', label: 'Bag', Icon: ShoppingBag, main: true },
  { to: '/orders', label: 'Orders', Icon: Receipt },
  { to: '/profile', label: 'Profile', Icon: UserRound },
];

const TopNav = ({ unread, count }) => {
  const user = useSelector((state) => state.user.user);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 hidden h-16 border-b border-border bg-primary lg:block">
      <div className="mx-auto flex h-full max-w-6xl items-center gap-8 px-6">
        <Link to="/">
          <Brand small />
        </Link>
        <nav aria-label="Main" className="flex gap-1">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className="relative rounded-full px-4 py-2 text-sm font-bold">
              {({ isActive }) => (
                <>
                  {isActive && <motion.span layoutId="topnav" transition={spring} className="absolute inset-0 rounded-full bg-card" />}
                  <span className={clsx('relative', !isActive && 'text-lText')}>{link.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <IconButton label="Notifications" count={unread} onClick={() => navigate('/notifications')}>
            <Bell size={19} />
          </IconButton>
          <IconButton label="Your bag" count={count} onClick={() => navigate('/cart')}>
            <ShoppingBag size={19} />
          </IconButton>
          <ThemeToggle className="!h-11 !w-11 !rounded-2xl" />
          <Link to="/profile" aria-label="Profile">
            <Avatar name={user.name} className="h-11 w-11 text-sm" />
          </Link>
        </div>
      </div>
    </header>
  );
};

const TabBar = ({ count }) => (
  <nav aria-label="Main" className="barLine fixed inset-x-0 bottom-0 z-30 flex h-[4.5rem] items-center justify-around rounded-t-[1.75rem] bg-primary px-2 lg:hidden">
    {tabs.map(({ to, label, Icon, end, main }) => (
      <NavLink key={to} to={to} end={end} aria-label={label} className="relative flex min-w-14 flex-col items-center">
        {({ isActive }) =>
          main ? (
            <motion.span whileTap={{ scale: 0.88 }} className="buttonSolid relative -mt-7 flex h-15 w-15 items-center justify-center rounded-full border-4 border-background text-primary">
              <Icon size={24} />
              {count > 0 && (
                <motion.span key={count} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={spring} className="absolute -top-1 -right-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-highlight px-1 text-xs font-extrabold text-[#1b1d17]">
                  {count}
                </motion.span>
              )}
            </motion.span>
          ) : (
            <motion.span whileTap={{ scale: 0.88 }} className={clsx('flex flex-col items-center gap-0.5 text-[10px] font-bold', isActive ? 'text-accent' : 'text-lText')}>
              <Icon size={22} strokeWidth={isActive ? 2.6 : 2} />
              {label}
            </motion.span>
          )
        }
      </NavLink>
    ))}
  </nav>
);

// "Your rescue bag" strip, the fastest way to checkout
const BagBar = ({ count, total, lifted }) => (
  <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} transition={spring} className={clsx('pointer-events-none fixed inset-x-0 z-20 px-4 lg:bottom-6', lifted ? 'bottom-24' : 'bottom-4')}>
    <Link to="/cart" className="buttonSolid pointer-events-auto mx-auto flex h-14 max-w-md items-center gap-3 rounded-2xl px-4 text-sm font-extrabold text-primary">
      <span className="flex h-8 min-w-8 items-center justify-center rounded-xl bg-highlight px-2 text-[#1b1d17]">{count}</span>
      Your rescue bag
      <span className="ml-auto">{total === 0 ? 'Free' : formatPrice(total)}</span>
      <ChevronRight size={18} />
    </Link>
  </motion.div>
);

const BuyerLayout = () => {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const news = useNotifications();
  const count = useSelector(selectCartCount);
  const total = useSelector(selectCartTotal);

  // Screens with their own button at the bottom hide the tab bar
  const focused = pathname === '/cart' || pathname.startsWith('/food/') || pathname.startsWith('/shop/');
  const bagVisible = count > 0 && (['/', '/browse', '/saved'].includes(pathname) || pathname.startsWith('/shop/'));

  useEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return (
    <CartProvider>
      <TopNav unread={news.unread} count={count} />

      <div className={clsx('lg:[--top:4rem]', pathname !== '/explore' && !focused && 'pb-24 lg:pb-10', bagVisible && '!pb-40 lg:!pb-28')}>
        <motion.main key={pathname} variants={pageVariants} initial="hidden" animate="visible">
          <Suspense fallback={<Loader />}>
            <Outlet context={news} />
          </Suspense>
        </motion.main>
      </div>

      <AnimatePresence>{bagVisible && <BagBar count={count} total={total} lifted={!focused} />}</AnimatePresence>
      {!focused && <TabBar count={count} />}
    </CartProvider>
  );
};

export default BuyerLayout;
