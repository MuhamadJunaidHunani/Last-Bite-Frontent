import { AnimatePresence, motion } from 'framer-motion';
import { AlarmClock, Bike, HandHeart, LocateFixed, X } from 'lucide-react';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getListings } from '../../Apis/Listing';
import FoodCard from '../../Components/Cards/FoodCard';
import Rating from '../../Components/Cards/Rating';
import IconButton from '../../Components/Controls/IconButton';
import Chips from '../../Components/Forms/Chips';
import ShopsMap from '../../Components/Map/ShopsMap';
import { formatDistance, formatPrice } from '../../Helpers/Format';
import { getCurrentPosition } from '../../Helpers/Location';
import useLiveData from '../../Helpers/UseLiveData';
import useNow from '../../Helpers/UseNow';
import { spring } from '../../Utils/Motion';

const fetchNearby = () => getListings({ sort: 'nearest' });

const options = [
  { value: 'all', label: 'All' },
  { value: 'free', label: 'Free', icon: HandHeart },
  { value: 'ending', label: 'Expiring soon', icon: AlarmClock },
  { value: 'delivery', label: 'Delivery', icon: Bike },
];

// One bubble per shop, showing its cheapest food
const groupByShop = (listings) => {
  const groups = new Map();
  for (const item of listings) {
    if (item.place?.lat == null) continue;
    const group = groups.get(item.seller._id) ?? { shop: item.seller, place: item.place, distanceKm: item.distanceKm, items: [] };
    group.items.push(item);
    groups.set(item.seller._id, group);
  }
  return [...groups.values()].map((group) => {
    const cheapest = Math.min(...group.items.map((item) => item.price));
    return { ...group, label: cheapest === 0 ? 'Free' : formatPrice(cheapest) };
  });
};

const Explore = () => {
  const user = useSelector((state) => state.user.user);
  const now = useNow(60000);
  const home = user.location?.lat != null ? { lat: user.location.lat, lng: user.location.lng } : null;
  const [me, setMe] = useState(home);
  const [focus, setFocus] = useState(null);
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const { data } = useLiveData(fetchNearby, 30000, `explore:${user._id}`);

  const shown = (data ?? []).filter((item) => {
    if (filter === 'free') return item.price === 0;
    if (filter === 'ending') return new Date(item.availableUntil) - now <= 24 * 3600000;
    if (filter === 'delivery') return item.delivery;
    return true;
  });
  const shops = groupByShop(shown);
  const active = shops.find((group) => group.shop._id === selected);

  const locate = async () => {
    try {
      const point = await getCurrentPosition();
      setMe(point);
      setFocus({ ...point });
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="relative isolate h-[calc(100dvh-4.5rem)] lg:h-[calc(100dvh-4rem)]">
      <div className="absolute inset-0 z-0">
        <ShopsMap shops={shops} selected={selected} onSelect={setSelected} me={me} focus={focus} />
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-3 z-10 px-4">
        <div className="pointer-events-auto mx-auto max-w-xl rounded-full">
          <Chips label="Show on map" hideLabel scroll options={options} value={filter} onChange={(value) => { setFilter(value); setSelected(null); }} />
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-7 z-10 flex flex-col items-center gap-3 px-3">
        <div className="flex w-full max-w-xl justify-end">
          <IconButton label="Show my location" onClick={locate} className="pointer-events-auto !rounded-full">
            <LocateFixed size={20} />
          </IconButton>
        </div>

        <AnimatePresence mode="wait">
          {active ? (
            <motion.div key={active.shop._id} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={spring} className="card pointer-events-auto w-full max-w-xl rounded-3xl bg-background p-3">
              <div className="flex items-center justify-between gap-2 px-1">
                <Link to={`/shop/${active.shop._id}`} className="min-w-0">
                  <h2 className="truncate font-extrabold">{active.shop.name}</h2>
                  <p className="flex items-center gap-1 text-xs text-lText">
                    <Rating value={active.shop.rating} />
                    <span>· {[formatDistance(active.distanceKm), 'View shop'].filter(Boolean).join(' · ')}</span>
                  </p>
                </Link>
                <button type="button" aria-label="Close" onClick={() => setSelected(null)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-card cursor-pointer">
                  <X size={16} />
                </button>
              </div>
              <div className="noScrollbar mt-2 flex gap-3 overflow-x-auto pb-1">
                {active.items.map((item) => (
                  <FoodCard key={item._id} listing={item} className="w-48 shrink-0" />
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.p key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="card pointer-events-auto rounded-full bg-primary px-4 py-2 text-xs font-bold">
              {!data ? 'Looking for food...' : shops.length ? `${shops.length} place${shops.length === 1 ? '' : 's'} with food. Tap one.` : 'No food here right now'}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Explore;
