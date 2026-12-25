import { motion } from 'framer-motion';
import { Bell, Heart, KeyRound, LogOut, MapPin, Moon, Receipt, Salad, Store, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useOutletContext } from 'react-router-dom';
import { getStats } from '../../Apis/User';
import Avatar from '../../Components/Cards/Avatar';
import MenuRow from '../../Components/Cards/MenuRow';
import ThemeToggle from '../../Components/Controls/ThemeToggle';
import ScreenHeader from '../../Components/Layout/ScreenHeader';
import DetailsSheet from '../../Components/Popups/DetailsSheet';
import LocationSheet from '../../Components/Popups/LocationSheet';
import PasswordSheet from '../../Components/Popups/PasswordSheet';
import PreferencesSheet from '../../Components/Popups/PreferencesSheet';
import { category } from '../../Enums/Categories';
import { tagLabel } from '../../Enums/Tags';
import { formatPrice } from '../../Helpers/Format';
import useLiveData from '../../Helpers/UseLiveData';
import { CART_KEY } from '../../Redux/Slices/CartSlice';
import { setLogout } from '../../Redux/Slices/UserSlice';
import Icon8 from '../../Components/Cards/Icon8';
import IconCredit from '../../Components/Cards/IconCredit';

const Profile = () => {
  const user = useSelector((state) => state.user.user);
  const { unread } = useOutletContext();
  const dispatch = useDispatch();
  const [sheet, setSheet] = useState(null);
  const { data: stats } = useLiveData(getStats, 60000, `stats:${user._id}`);
  const close = () => setSheet(null);

  const tastes = [...(user.preferences?.diet ?? []).map((tag) => tagLabel(tag)?.label), ...(user.preferences?.categories ?? []).map((value) => category(value).label)].filter(Boolean).join(', ');

  const tiles = [
    { label: 'Items rescued', value: stats?.meals ?? '–', icon8: 'takeaway' },
    { label: 'Money saved', value: stats ? formatPrice(stats.saved) : '–', icon8: 'wallet' },
    { label: 'Orders', value: stats?.orders ?? '–', icon8: 'receipt' },
  ];

  // Signs out with a full page load, so the sign-in guard cannot redirect on the way
  const sell = () => {
    localStorage.removeItem('JWT_TOKEN');
    localStorage.removeItem(CART_KEY);
    window.location.assign('/sell');
  };

  return (
    <div className="pb-4">
      <ScreenHeader title="Profile" back={false} />

      <div className="mx-auto max-w-2xl space-y-3 px-4 sm:px-6">
        <section className="flex items-center gap-4 rounded-3xl bg-card p-4">
          <Avatar name={user.name} className="h-16 w-16 !bg-primary text-xl" />
          <div className="min-w-0">
            <h2 className="truncate text-xl font-extrabold">{user.name}</h2>
            <p className="truncate text-sm text-lText">{user.email}</p>
          </div>
        </section>

        <section aria-label="Your impact" className="grid grid-cols-3 gap-2">
          {tiles.map((tile, index) => (
            <motion.div key={tile.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.07 }} className="card rounded-3xl bg-primary p-3 text-center">
              <Icon8 name={tile.icon8} size={30} />
              <p className="mt-1 truncate text-lg font-extrabold">{tile.value}</p>
              <p className="text-[11px] text-lText">{tile.label}</p>
            </motion.div>
          ))}
        </section>

        <section className="card divide-y divide-border rounded-3xl bg-primary">
          <MenuRow icon={Receipt} label="My orders" detail="Active and past" to="/orders" />
          <MenuRow icon={Heart} label="Saved shops" detail="Your favourite places" to="/saved" />
          <MenuRow icon={Bell} label="Notifications" detail={unread ? `${unread} new` : 'Order updates'} to="/notifications" />
        </section>

        <section className="card divide-y divide-border rounded-3xl bg-primary">
          <MenuRow icon={UserRound} label="Personal details" detail={[user.name, user.phone].filter(Boolean).join(' · ')} onClick={() => setSheet('details')} />
          <MenuRow icon={MapPin} label="Address" detail={[user.location?.address, user.location?.city].filter(Boolean).join(', ') || 'Not set yet'} onClick={() => setSheet('location')} />
          <MenuRow icon={Salad} label="Food preferences" detail={tastes || 'Not set yet'} onClick={() => setSheet('preferences')} />
          <MenuRow icon={KeyRound} label="Change password" onClick={() => setSheet('password')} />
          <MenuRow icon={Moon} label="Dark mode" trailing={<ThemeToggle />} />
        </section>

        <section className="card divide-y divide-border rounded-3xl bg-primary">
          <MenuRow icon={Store} label="Share food as a business" detail="Sign out and register your shop" onClick={sell} />
          <MenuRow icon={LogOut} label="Log out" danger onClick={() => dispatch(setLogout())} />
        </section>
      </div>

      <IconCredit />

      <DetailsSheet open={sheet === 'details'} onClose={close} />
      <LocationSheet open={sheet === 'location'} onClose={close} />
      <PreferencesSheet open={sheet === 'preferences'} onClose={close} />
      <PasswordSheet open={sheet === 'password'} onClose={close} />
    </div>
  );
};

export default Profile;
